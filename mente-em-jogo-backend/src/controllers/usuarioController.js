// Importa o modelo de Usuário do Sequelize (para interagir com a tabela Tb_Usuario no PostgreSQL)
const { Usuario } = require("../models");
// Importa o bcryptjs para encriptar (fazer o hash) e validar senhas de forma segura
const bcrypt = require("bcryptjs");
// Importa o jsonwebtoken para gerar tokens de autenticação (JWT)
const jwt = require("jsonwebtoken");
const { createHash, randomBytes, randomInt } = require("crypto");
const { Op } = require("sequelize");
const { OAuth2Client } = require("google-auth-library");
const {
  criarTransportadorEmail,
  enviarEmailRedefinicao,
  enviarEmailCodigoLogin,
} = require("../services/emailService");

const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);
const LOGIN_OTP_TTL_MS = 10 * 60 * 1000;
const LOGIN_OTP_MAX_ATTEMPTS = 5;

const CAMPOS_PRIVADOS_USUARIO = [
  "senha",
  "resetPasswordTokenHash",
  "resetPasswordExpiresAt",
  "loginOtpChallengeHash",
  "loginOtpHash",
  "loginOtpExpiresAt",
  "loginOtpAttempts",
];

function criarDadosSessao(usuario) {
  const token = jwt.sign(
    { id: usuario.id, tipoUsuario: usuario.tipoUsuario },
    process.env.JWT_SECRET || "mente_em_jogo_secret_key_2026",
    { expiresIn: "7d" }
  );
  const usuarioSemSenha = usuario.toJSON();
  CAMPOS_PRIVADOS_USUARIO.forEach((campo) => delete usuarioSemSenha[campo]);
  return { usuario: usuarioSemSenha, token };
}

function limparCodigoLogin() {
  return {
    loginOtpChallengeHash: null,
    loginOtpHash: null,
    loginOtpExpiresAt: null,
    loginOtpAttempts: 0,
  };
}

module.exports = {
  // 1. CRIAR / CADASTRAR NOVO USUÁRIO
  async criar(req, res) {
    try {
      // Recebe os dados enviados no corpo da requisição (JSON/FormData)
      const { nome, email, senha, tipoUsuario } = req.body;

      // Verifica se já existe algum usuário cadastrado com o mesmo e-mail
      const usuarioExiste = await Usuario.findOne({ where: { email } });
      if (usuarioExiste) {
        return res.status(400).json({ erro: "E-mail já cadastrado." });
      }

      // Transforma a senha em um hash criptografado com custo 10 (nunca salvamos senha pura)
      const senhaHash = await bcrypt.hash(senha, 10);
      // Verifica se foi enviada uma foto de perfil através de upload (Multer)
      const fotoPath = req.file ? req.file.filename : null;

      // Cria o registro do novo usuário no banco de dados PostgreSQL
      const usuario = await Usuario.create({
        nome,
        email,
        senha: senhaHash,
        foto: fotoPath,
        tipoUsuario: tipoUsuario || 2, // Define padrão como 2 caso o tipo não seja enviado
      });

      // Converte o objeto do Sequelize em JSON e remove a senha antes de retornar ao front-end
      const usuarioSemSenha = usuario.toJSON();
      CAMPOS_PRIVADOS_USUARIO.forEach((campo) => delete usuarioSemSenha[campo]);

      // Retorna status 201 (Criado) com os dados do usuário (sem a senha)
      return res.status(201).json(usuarioSemSenha);
    } catch (erro) {
      return res.status(500).json({ erro: "Erro ao criar usuário: " + erro.message });
    }
  },

  // 2. VALIDAR SENHA E ENVIAR CÓDIGO DE LOGIN
  async login(req, res) {
    try {
      const email = typeof req.body?.email === "string" ? req.body.email.trim().toLowerCase() : "";
      const senha = typeof req.body?.senha === "string" ? req.body.senha : "";

      if (!email || !senha) {
        return res.status(400).json({ erro: "Informe o e-mail e a senha." });
      }

      // Busca o usuário no banco pelo e-mail informado
      const usuario = await Usuario.findOne({ where: { email } });
      // Compara a senha digitada com o hash encriptado salvo no banco de dados
      const senhaValida = usuario?.senha
        ? await bcrypt.compare(senha, usuario.senha)
        : false;
      if (!usuario || !senhaValida) {
        return res.status(401).json({ erro: "E-mail ou senha inválidos." });
      }

      let transportador;
      try {
        transportador = criarTransportadorEmail();
      } catch (erroEmail) {
        if (erroEmail.code === "EMAIL_NOT_CONFIGURED") {
          return res.status(503).json({ erro: "O envio de e-mail não está configurado no servidor." });
        }
        throw erroEmail;
      }

      const codigo = randomInt(0, 1000000).toString().padStart(6, "0");
      const challengeToken = randomBytes(32).toString("hex");
      const challengeHash = createHash("sha256").update(challengeToken).digest("hex");
      await usuario.update({
        loginOtpChallengeHash: challengeHash,
        loginOtpHash: await bcrypt.hash(codigo, 10),
        loginOtpExpiresAt: new Date(Date.now() + LOGIN_OTP_TTL_MS),
        loginOtpAttempts: 0,
      });

      try {
        await enviarEmailCodigoLogin(transportador, usuario.email, codigo);
      } catch (erroEnvio) {
        try {
          await Usuario.update(limparCodigoLogin(), {
            where: { id: usuario.id, loginOtpChallengeHash: challengeHash },
          });
        } catch (erroLimpeza) {
          console.error("Não foi possível invalidar o código após falha no envio do e-mail:", erroLimpeza);
        }
        if (erroEnvio.code === "EMAIL_NOT_CONFIGURED") {
          return res.status(503).json({ erro: "O envio de e-mail não está configurado no servidor." });
        }
        throw erroEnvio;
      }

      return res.json({
        codigoEnviado: true,
        challengeToken,
        mensagem: "Enviamos um código de acesso para o seu e-mail.",
      });
    } catch (erro) {
      console.error("Erro ao iniciar login:", erro);
      return res.status(500).json({ erro: "Não foi possível iniciar o login." });
    }
  },

  async verificarCodigoLogin(req, res) {
    const { challengeToken, codigo } = req.body || {};
    if (
      typeof challengeToken !== "string" ||
      !/^[a-f0-9]{64}$/.test(challengeToken) ||
      typeof codigo !== "string" ||
      !/^\d{6}$/.test(codigo)
    ) {
      return res.status(400).json({ erro: "Informe o código de seis dígitos enviado por e-mail." });
    }

    try {
      const challengeHash = createHash("sha256").update(challengeToken).digest("hex");
      const resultado = await Usuario.sequelize.transaction(async (transaction) => {
        const usuario = await Usuario.findOne({
          where: { loginOtpChallengeHash: challengeHash },
          transaction,
          lock: transaction.LOCK.UPDATE,
        });

        if (!usuario) return null;

        const expirado =
          !usuario.loginOtpExpiresAt ||
          new Date(usuario.loginOtpExpiresAt).getTime() <= Date.now();
        if (expirado || usuario.loginOtpAttempts >= LOGIN_OTP_MAX_ATTEMPTS) {
          await usuario.update(limparCodigoLogin(), { transaction });
          return null;
        }

        const codigoValido = usuario.loginOtpHash
          ? await bcrypt.compare(codigo, usuario.loginOtpHash)
          : false;

        if (!codigoValido) {
          const tentativas = usuario.loginOtpAttempts + 1;
          await usuario.update(
            tentativas >= LOGIN_OTP_MAX_ATTEMPTS
              ? limparCodigoLogin()
              : { loginOtpAttempts: tentativas },
            { transaction }
          );
          return null;
        }

        await usuario.update(limparCodigoLogin(), { transaction });
        return usuario;
      });

      if (!resultado) {
        return res.status(401).json({ erro: "Código inválido ou expirado. Faça login novamente." });
      }

      return res.json(criarDadosSessao(resultado));
    } catch (erro) {
      console.error("Erro ao verificar código de login:", erro);
      return res.status(500).json({ erro: "Não foi possível verificar o código de login." });
    }
  },

  async solicitarRedefinicaoSenha(req, res) {
    const email = typeof req.body?.email === "string"
      ? req.body.email.trim().toLowerCase()
      : "";

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ erro: "Informe um e-mail válido." });
    }

    try {
      const transportador = criarTransportadorEmail();
      const usuario = await Usuario.findOne({ where: { email } });

      if (!usuario) {
        return res.json({
          mensagem: "Se o e-mail estiver cadastrado, enviaremos um link para redefinir a senha.",
        });
      }

      const token = randomBytes(32).toString("hex");
      const tokenHash = createHash("sha256").update(token).digest("hex");
      const expiracao = new Date(Date.now() + 30 * 60 * 1000);
      const frontendBase = (process.env.FRONTEND_URL || "http://localhost:8081").replace(/\/+$/, "");
      const webLink = new URL(`${frontendBase}/redefinir-senha`);
      if (!["http:", "https:"].includes(webLink.protocol)) {
        throw new Error("FRONTEND_URL deve usar HTTP ou HTTPS.");
      }
      webLink.searchParams.set("token", token);

      const mobileLink = new URL(
        process.env.PASSWORD_RESET_URL || "menteemacao://redefinir-senha"
      );
      mobileLink.searchParams.set("token", token);

      await usuario.update({
        resetPasswordTokenHash: tokenHash,
        resetPasswordExpiresAt: expiracao,
      });

      try {
        await enviarEmailRedefinicao(
          transportador,
          usuario.email,
          webLink.toString(),
          mobileLink.toString()
        );
      } catch (erroEnvio) {
        try {
          await Usuario.update(
            { resetPasswordTokenHash: null, resetPasswordExpiresAt: null },
            { where: { id: usuario.id, resetPasswordTokenHash: tokenHash } }
          );
        } catch (erroLimpeza) {
          console.error("Não foi possível invalidar o token após falha no envio do e-mail:", erroLimpeza);
        }
        throw erroEnvio;
      }

      return res.json({
        mensagem: "Se o e-mail estiver cadastrado, enviaremos um link para redefinir a senha.",
      });
    } catch (erro) {
      if (erro.code === "EMAIL_NOT_CONFIGURED") {
        console.error("Redefinição de senha indisponível:", erro.message);
        return res.status(503).json({ erro: "O envio de e-mail não está configurado no servidor." });
      }

      console.error("Erro ao solicitar redefinição de senha:", erro);
      return res.status(500).json({ erro: "Não foi possível enviar o e-mail de redefinição." });
    }
  },

  async redefinirSenha(req, res) {
    const { token, novaSenha } = req.body || {};

    if (
      typeof token !== "string" ||
      !/^[a-f0-9]{64}$/.test(token) ||
      typeof novaSenha !== "string" ||
      novaSenha.length < 8
    ) {
      return res.status(400).json({
        erro: "O link é inválido ou expirou, ou a senha tem menos de 8 caracteres.",
      });
    }

    try {
      const tokenHash = createHash("sha256").update(token).digest("hex");
      const senhaHash = await bcrypt.hash(novaSenha, 10);
      const [usuariosAtualizados] = await Usuario.update(
        {
          senha: senhaHash,
          resetPasswordTokenHash: null,
          resetPasswordExpiresAt: null,
        },
        {
          where: {
            resetPasswordTokenHash: tokenHash,
            resetPasswordExpiresAt: { [Op.gt]: new Date() },
          },
        }
      );

      if (usuariosAtualizados === 0) {
        return res.status(400).json({ erro: "O link é inválido ou expirou. Solicite outro." });
      }

      return res.json({ mensagem: "Senha redefinida com sucesso. Faça login com a nova senha." });
    } catch (erro) {
      console.error("Erro ao redefinir senha:", erro);
      return res.status(500).json({ erro: "Não foi possível redefinir a senha." });
    }
  },

  // Login ou cadastro usando uma credencial de identidade do Google
  async loginGoogle(req, res) {
    try {
      const { idToken } = req.body || {};
      const googleClientId = process.env.GOOGLE_CLIENT_ID;

      if (typeof idToken !== "string" || !idToken.trim()) {
        return res.status(400).json({ erro: "idToken não informado." });
      }

      if (!googleClientId) {
        return res.status(503).json({ erro: "Login do Google não configurado no servidor." });
      }

      let ticket;
      try {
        ticket = await googleClient.verifyIdToken({
          idToken,
          audience: googleClientId,
        });
      } catch {
        return res.status(401).json({ erro: "Token do Google inválido." });
      }

      const dadosGoogle = ticket.getPayload();

      if (
        !dadosGoogle?.sub ||
        !dadosGoogle.email ||
        dadosGoogle.email_verified !== true ||
        !dadosGoogle.name?.trim()
      ) {
        return res.status(401).json({ erro: "A conta do Google não possui os dados de identidade necessários." });
      }

      const sequelize = Usuario.sequelize;
      let usuario;
      try {
        usuario = await sequelize.transaction(async (transaction) => {
          const contaGoogle = await Usuario.findOne({
            where: { googleSub: dadosGoogle.sub },
            transaction,
            lock: transaction.LOCK.UPDATE,
          });
          if (contaGoogle) return contaGoogle;

          const contaEmail = await Usuario.findOne({
            where: { email: dadosGoogle.email },
            transaction,
            lock: transaction.LOCK.UPDATE,
          });
          if (contaEmail) {
            const conflito = new Error("EMAIL_ALREADY_REGISTERED");
            conflito.code = "EMAIL_ALREADY_REGISTERED";
            throw conflito;
          }

          return Usuario.create(
            {
              nome: dadosGoogle.name.trim(),
              email: dadosGoogle.email,
              googleSub: dadosGoogle.sub,
              foto: dadosGoogle.picture || null,
              senha: null,
            },
            { transaction }
          );
        });
      } catch (erroBanco) {
        if (erroBanco.code === "EMAIL_ALREADY_REGISTERED") {
          return res.status(409).json({ erro: "Este e-mail já possui uma conta. Entre pelo método cadastrado para vinculá-la." });
        }
        if (erroBanco.name === "SequelizeUniqueConstraintError" || erroBanco.original?.code === "23505") {
          // Outra requisição pode ter criado a mesma identidade simultaneamente.
          usuario = await Usuario.findOne({ where: { googleSub: dadosGoogle.sub } });
          if (!usuario) {
            return res.status(409).json({ erro: "Não foi possível concluir o login com Google. Tente novamente." });
          }
        } else {
          throw erroBanco;
        }
      }

      return res.json(criarDadosSessao(usuario));
    } catch (erro) {
      return res.status(500).json({ erro: "Erro interno ao realizar login com Google." });
    }
  },

  // 3. LISTAR TODOS OS USUÁRIOS
  async listar(req, res) {
    try {
      // Busca todos os registros, mas oculta o campo "senha" de todos eles por segurança
      const usuarios = await Usuario.findAll({
        attributes: { exclude: CAMPOS_PRIVADOS_USUARIO },
      });
      return res.json(usuarios);
    } catch (erro) {
      return res.status(500).json({ erro: "Erro ao listar usuários: " + erro.message });
    }
  },

  // 4. BUSCAR USUÁRIO ESPECÍFICO POR ID (Primary Key)
  async buscarPorId(req, res) {
    try {
      const { id } = req.params;
      const usuario = await Usuario.findByPk(id, {
        attributes: { exclude: CAMPOS_PRIVADOS_USUARIO },
      });

      if (!usuario) {
        return res.status(404).json({ erro: "Usuário não encontrado." });
      }

      return res.json(usuario);
    } catch (erro) {
      return res.status(500).json({ erro: "Erro ao buscar usuário: " + erro.message });
    }
  },

  // 5. ATUALIZAR DADOS DO USUÁRIO
  async atualizar(req, res) {
    try {
      const { id } = req.params;
      const { nome, email, senha, tipoUsuario } = req.body;

      // Verifica se o usuário existe antes de atualizar
      const usuario = await Usuario.findByPk(id);
      if (!usuario) {
        return res.status(404).json({ erro: "Usuário não encontrado." });
      }

      // Prepara o objeto com os campos básicos que podem ser alterados
      let dadosAtualizados = { nome, email, tipoUsuario };

      // Se o usuário informou uma nova senha, gera um novo hash para ela
      if (senha) {
        dadosAtualizados.senha = await bcrypt.hash(senha, 10);
      }

      // Se enviou uma nova foto de perfil, atualiza o caminho do arquivo
      if (req.file) {
        dadosAtualizados.foto = req.file.filename;
      }

      // Executa a atualização no banco de dados
      await usuario.update(dadosAtualizados);

      // Remove a senha antes de retornar o objeto atualizado
      const usuarioSemSenha = usuario.toJSON();
      CAMPOS_PRIVADOS_USUARIO.forEach((campo) => delete usuarioSemSenha[campo]);

      return res.json(usuarioSemSenha);
    } catch (erro) {
      return res.status(500).json({ erro: "Erro ao atualizar usuário: " + erro.message });
    }
  },

  // 6. DELETAR USUÁRIO
  async deletar(req, res) {
    try {
      const { id } = req.params;
      const usuario = await Usuario.findByPk(id);

      if (!usuario) {
        return res.status(404).json({ erro: "Usuário não encontrado." });
      }

      // Remove o registro da tabela
      await usuario.destroy();
      return res.json({ mensagem: "Usuário removido com sucesso." });
    } catch (erro) {
      return res.status(500).json({ erro: "Erro ao deletar usuário: " + erro.message });
    }
  },
};

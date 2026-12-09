const test = require("node:test");
const assert = require("node:assert/strict");
const bcrypt = require("bcryptjs");
const { createHash } = require("crypto");

process.env.DB_NAME = process.env.DB_NAME || "mente_em_jogo_test";
process.env.DB_USER = process.env.DB_USER || "test";
process.env.DB_PASS = process.env.DB_PASS || "test";
process.env.DB_HOST = process.env.DB_HOST || "localhost";
process.env.DB_PORT = process.env.DB_PORT || "5432";
process.env.JWT_SECRET = "test-jwt-secret";

const emailServicePath = require.resolve("../src/services/emailService");
const emailState = { sent: [] };
require.cache[emailServicePath] = {
  id: emailServicePath,
  filename: emailServicePath,
  loaded: true,
  exports: {
    criarTransportadorEmail: () => ({}),
    enviarEmailRedefinicao: async () => {},
    enviarEmailCodigoLogin: async (_transportador, email, codigo) => {
      emailState.sent.push({ email, codigo });
    },
  },
};

const { Usuario } = require("../src/models");
const controller = require("../src/controllers/usuarioController");
const originalFindOne = Usuario.findOne;
const originalUpdate = Usuario.update;
const originalTransaction = Usuario.sequelize.transaction;

function criarResposta() {
  return {
    statusCode: 200,
    body: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(body) {
      this.body = body;
      return this;
    },
  };
}

async function criarUsuarioTeste() {
  const usuario = {
    id: 17,
    nome: "Pessoa Teste",
    email: "pessoa@example.com",
    senha: await bcrypt.hash("SenhaValida123", 4),
    tipoUsuario: 2,
    loginOtpAttempts: 0,
    async update(dados) {
      Object.assign(this, dados);
      return this;
    },
    toJSON() {
      return {
        id: this.id,
        nome: this.nome,
        email: this.email,
        senha: this.senha,
        tipoUsuario: this.tipoUsuario,
        loginOtpChallengeHash: this.loginOtpChallengeHash,
        loginOtpHash: this.loginOtpHash,
        loginOtpExpiresAt: this.loginOtpExpiresAt,
        loginOtpAttempts: this.loginOtpAttempts,
      };
    },
  };

  Usuario.findOne = async ({ where }) => {
    if (where.email) return where.email === usuario.email ? usuario : null;
    if (where.loginOtpChallengeHash) {
      return where.loginOtpChallengeHash === usuario.loginOtpChallengeHash ? usuario : null;
    }
    return null;
  };
  Usuario.update = async (dados, { where }) => {
    if (where.id === usuario.id && where.loginOtpChallengeHash === usuario.loginOtpChallengeHash) {
      await usuario.update(dados);
      return [1];
    }
    return [0];
  };
  Usuario.sequelize.transaction = async (callback) =>
    callback({ LOCK: { UPDATE: "UPDATE" } });

  return usuario;
}

test.afterEach(() => {
  Usuario.findOne = originalFindOne;
  Usuario.update = originalUpdate;
  Usuario.sequelize.transaction = originalTransaction;
  emailState.sent = [];
});

test("só inicia sessão após validar o código e consome o código após o uso", async () => {
  const usuario = await criarUsuarioTeste();
  const inicio = criarResposta();

  await controller.login(
    { body: { email: " PESSOA@EXAMPLE.COM ", senha: "SenhaValida123" } },
    inicio
  );

  assert.equal(inicio.statusCode, 200);
  assert.equal(inicio.body.codigoEnviado, true);
  assert.equal(inicio.body.token, undefined);
  assert.match(emailState.sent[0].codigo, /^\d{6}$/);
  assert.equal(emailState.sent[0].email, usuario.email);

  const challengeToken = inicio.body.challengeToken;
  assert.equal(
    usuario.loginOtpChallengeHash,
    createHash("sha256").update(challengeToken).digest("hex")
  );

  const verificacao = criarResposta();
  await controller.verificarCodigoLogin(
    { body: { challengeToken, codigo: emailState.sent[0].codigo } },
    verificacao
  );

  assert.equal(verificacao.statusCode, 200);
  assert.ok(verificacao.body.token);
  assert.equal(verificacao.body.usuario.senha, undefined);
  assert.equal(verificacao.body.usuario.loginOtpHash, undefined);
  assert.equal(usuario.loginOtpHash, null);

  const reutilizacao = criarResposta();
  await controller.verificarCodigoLogin(
    { body: { challengeToken, codigo: emailState.sent[0].codigo } },
    reutilizacao
  );
  assert.equal(reutilizacao.statusCode, 401);
});

test("invalida o código depois de cinco tentativas incorretas", async () => {
  const usuario = await criarUsuarioTeste();
  const inicio = criarResposta();
  await controller.login(
    { body: { email: usuario.email, senha: "SenhaValida123" } },
    inicio
  );

  for (let tentativa = 0; tentativa < 5; tentativa += 1) {
    const resposta = criarResposta();
    const codigoIncorreto = emailState.sent[0].codigo === "000000" ? "000001" : "000000";
    await controller.verificarCodigoLogin(
      { body: { challengeToken: inicio.body.challengeToken, codigo: codigoIncorreto } },
      resposta
    );
    assert.equal(resposta.statusCode, 401);
  }

  assert.equal(usuario.loginOtpChallengeHash, null);
  assert.equal(usuario.loginOtpHash, null);
});

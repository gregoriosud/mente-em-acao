const test = require("node:test");
const assert = require("node:assert/strict");
const { createHash } = require("crypto");

process.env.DB_NAME = process.env.DB_NAME || "mente_em_jogo_test";
process.env.DB_USER = process.env.DB_USER || "test";
process.env.DB_PASS = process.env.DB_PASS || "test";
process.env.DB_HOST = process.env.DB_HOST || "localhost";
process.env.DB_PORT = process.env.DB_PORT || "5432";
delete process.env.PASSWORD_RESET_URL;
delete process.env.FRONTEND_URL;

const emailServicePath = require.resolve("../src/services/emailService");
const emailState = { sent: null, fail: false };
require.cache[emailServicePath] = {
  id: emailServicePath,
  filename: emailServicePath,
  loaded: true,
  exports: {
    criarTransportadorEmail: () => ({}),
    enviarEmailRedefinicao: async (_transportador, email, webLink, mobileLink) => {
      if (emailState.fail) throw new Error("SMTP indisponível");
      emailState.sent = { email, webLink, mobileLink };
    },
  },
};

const { Usuario } = require("../src/models");
const controller = require("../src/controllers/usuarioController");
const originalFindOne = Usuario.findOne;
const originalUpdate = Usuario.update;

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

test.afterEach(() => {
  Usuario.findOne = originalFindOne;
  Usuario.update = originalUpdate;
  delete process.env.PASSWORD_RESET_URL;
  delete process.env.FRONTEND_URL;
  emailState.sent = null;
  emailState.fail = false;
});

test("responde da mesma forma quando o e-mail não está cadastrado", async () => {
  Usuario.findOne = async () => null;
  const resposta = criarResposta();

  await controller.solicitarRedefinicaoSenha(
    { body: { email: "desconhecido@example.com" } },
    resposta
  );

  assert.equal(resposta.statusCode, 200);
  assert.match(resposta.body.mensagem, /Se o e-mail estiver cadastrado/);
  assert.equal(emailState.sent, null);
});

test("solicita link para e-mail cadastrado usando token aleatório e validade de 30 minutos", async () => {
  let atualizacao;
  Usuario.findOne = async () => ({
    id: 8,
    email: "pessoa@example.com",
    update: async (dados) => {
      atualizacao = dados;
    },
  });

  const resposta = criarResposta();
  await controller.solicitarRedefinicaoSenha(
    { body: { email: " PESSOA@EXAMPLE.COM " } },
    resposta
  );

  assert.equal(resposta.statusCode, 200);
  assert.equal(emailState.sent.email, "pessoa@example.com");
  assert.match(emailState.sent.webLink, /^http:\/\/localhost:8081\/redefinir-senha\?token=/);
  assert.match(emailState.sent.mobileLink, /^menteemacao:\/\/redefinir-senha\?token=/);

  const token = new URL(emailState.sent.webLink).searchParams.get("token");
  assert.match(token, /^[a-f0-9]{64}$/);
  assert.equal(new URL(emailState.sent.mobileLink).searchParams.get("token"), token);
  assert.equal(
    atualizacao.resetPasswordTokenHash,
    createHash("sha256").update(token).digest("hex")
  );
  assert.ok(atualizacao.resetPasswordExpiresAt instanceof Date);
  assert.ok(atualizacao.resetPasswordExpiresAt.getTime() > Date.now());
  assert.ok(atualizacao.resetPasswordExpiresAt.getTime() <= Date.now() + 30 * 60 * 1000);
});

test("usa FRONTEND_URL configurada para o link HTTP da redefinição", async () => {
  process.env.FRONTEND_URL = "https://app.example.com/";
  Usuario.findOne = async () => ({
    id: 8,
    email: "pessoa@example.com",
    update: async () => {},
  });

  const resposta = criarResposta();
  await controller.solicitarRedefinicaoSenha(
    { body: { email: "pessoa@example.com" } },
    resposta
  );

  assert.equal(resposta.statusCode, 200);
  assert.match(emailState.sent.webLink, /^https:\/\/app\.example\.com\/redefinir-senha\?token=/);
});

test("redefine a senha e invalida o token após o primeiro uso", async () => {
  const { Op } = require("sequelize");
  const token = "a".repeat(64);
  const expectedTokenHash = createHash("sha256").update(token).digest("hex");
  const atualizacoes = [];
  Usuario.update = async (dados, opcoes) => {
    atualizacoes.push({ dados, opcoes });
    return [atualizacoes.length === 1 ? 1 : 0];
  };

  const primeiraResposta = criarResposta();
  await controller.redefinirSenha(
    { body: { token, novaSenha: "novaSenhaSegura" } },
    primeiraResposta
  );

  assert.equal(primeiraResposta.statusCode, 200);
  assert.equal(atualizacoes[0].opcoes.where.resetPasswordTokenHash, expectedTokenHash);
  assert.ok(atualizacoes[0].opcoes.where.resetPasswordExpiresAt[Op.gt] instanceof Date);
  assert.equal(atualizacoes[0].dados.resetPasswordTokenHash, null);
  assert.equal(atualizacoes[0].dados.resetPasswordExpiresAt, null);
  assert.ok(await require("bcryptjs").compare("novaSenhaSegura", atualizacoes[0].dados.senha));

  const segundaResposta = criarResposta();
  await controller.redefinirSenha(
    { body: { token, novaSenha: "outraSenhaSegura" } },
    segundaResposta
  );
  assert.equal(segundaResposta.statusCode, 400);
});

test("rejeita senha curta sem consultar nem alterar o banco", async () => {
  Usuario.update = async () => {
    assert.fail("Não deveria atualizar o banco para uma senha curta.");
  };

  const resposta = criarResposta();
  await controller.redefinirSenha(
    { body: { token: "b".repeat(64), novaSenha: "curta" } },
    resposta
  );

  assert.equal(resposta.statusCode, 400);
});

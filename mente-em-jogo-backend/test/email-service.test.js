const test = require("node:test");
const assert = require("node:assert/strict");
const { enviarEmailRedefinicao } = require("../src/services/emailService");

test("inclui a URL completa em texto e HTML e escapa o link HTML", async () => {
  const webLink = "https://app.example.com/redefinir-senha?token=abc123&source=email";
  const mobileLink = "menteemacao://redefinir-senha?token=abc123&source=email";
  let emailEnviado;

  await enviarEmailRedefinicao(
    {
      sendMail: async (email) => {
        emailEnviado = email;
      },
    },
    "pessoa@example.com",
    webLink,
    mobileLink
  );

  assert.ok(emailEnviado.text.includes(webLink));
  assert.ok(emailEnviado.text.includes(mobileLink));
  assert.ok(emailEnviado.html.includes(`<a href="${webLink.replace("&", "&amp;")}">Criar nova senha</a>`));
  assert.ok(emailEnviado.html.includes(`<a href="${mobileLink.replace("&", "&amp;")}">${mobileLink.replace("&", "&amp;")}</a>`));
});

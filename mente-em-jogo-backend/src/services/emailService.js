const nodemailer = require("nodemailer");

function escaparHtml(valor) {
  return valor.replace(/[&<>"']/g, (caractere) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  })[caractere]);
}

function criarTransportadorEmail() {
  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, SMTP_FROM } = process.env;
  const port = Number(SMTP_PORT);

  if (!SMTP_HOST || !Number.isInteger(port) || port <= 0 || !SMTP_FROM) {
    const erro = new Error("O envio de e-mail não está configurado no servidor.");
    erro.code = "EMAIL_NOT_CONFIGURED";
    throw erro;
  }

  if (Boolean(SMTP_USER) !== Boolean(SMTP_PASS)) {
    const erro = new Error("As credenciais SMTP estão incompletas.");
    erro.code = "EMAIL_NOT_CONFIGURED";
    throw erro;
  }

  return nodemailer.createTransport({
    host: SMTP_HOST,
    port,
    secure: process.env.SMTP_SECURE === "true" || (!process.env.SMTP_SECURE && port === 465),
    ...(SMTP_USER && SMTP_PASS ? { auth: { user: SMTP_USER, pass: SMTP_PASS } } : {}),
  });
}

async function enviarEmailRedefinicao(transportador, email, webLink, mobileLink) {
  const webLinkHtml = escaparHtml(webLink);
  const mobileLinkHtml = escaparHtml(mobileLink);

  await transportador.sendMail({
    from: process.env.SMTP_FROM,
    to: email,
    subject: "Redefinição de senha - Mente em Jogo",
    text: `Para criar uma nova senha, abra este link (válido por 30 minutos): ${webLink}\n\nLink para abrir pelo aplicativo: ${mobileLink}`,
    html: `<p>Recebemos um pedido para redefinir sua senha.</p><p><a href="${webLinkHtml}">Criar nova senha</a></p><p>Se o botão não funcionar, copie e cole este link:</p><p><a href="${webLinkHtml}">${webLinkHtml}</a></p><p>Link para abrir pelo aplicativo:</p><p><a href="${mobileLinkHtml}">${mobileLinkHtml}</a></p><p>O link expira em 30 minutos. Se você não fez esse pedido, ignore este e-mail.</p>`,
  });
}

async function enviarEmailCodigoLogin(transportador, email, codigo) {
  await transportador.sendMail({
    from: process.env.SMTP_FROM,
    to: email,
    subject: "Código de acesso - Mente em Ação",
    text: `Seu código de acesso é ${codigo}. Ele expira em 10 minutos. Se você não tentou entrar, ignore este e-mail.`,
    html: `<p>Use este código para concluir seu login:</p><p style="font-size:28px;font-weight:bold;letter-spacing:6px">${codigo}</p><p>O código expira em 10 minutos. Se você não tentou entrar, ignore este e-mail.</p>`,
  });
}

module.exports = { criarTransportadorEmail, enviarEmailRedefinicao, enviarEmailCodigoLogin };

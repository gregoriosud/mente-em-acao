const path = require("path");

// Use the backend's .env even when the server is launched from another folder
// (for example, by VS Code Code Runner).
require("dotenv").config({ path: path.resolve(__dirname, "../.env") });

const app = require("./app");
const sequelize = require("./config/database");

// Carrega os models e relacionamentos
require("./models");

const PORT = process.env.PORT || 3000;

async function iniciarServidor() {
  try {
    // Sincroniza as tabelas com o PostgreSQL automaticamente
    await sequelize.sync({ force: false });
    // Atualiza bancos existentes e garante unicidade do identificador do Google.
    await sequelize.query('ALTER TABLE "Tb_Usuario" ALTER COLUMN senha DROP NOT NULL');
    await sequelize.query('ALTER TABLE "Tb_Usuario" ADD COLUMN IF NOT EXISTS google_sub VARCHAR(255)');
    await sequelize.query('CREATE UNIQUE INDEX IF NOT EXISTS "Tb_Usuario_google_sub_unique" ON "Tb_Usuario" (google_sub)');
    await sequelize.query('ALTER TABLE "Tb_Usuario" ADD COLUMN IF NOT EXISTS reset_password_token_hash VARCHAR(64)');
    await sequelize.query('ALTER TABLE "Tb_Usuario" ADD COLUMN IF NOT EXISTS reset_password_expires_at TIMESTAMP WITH TIME ZONE');
    await sequelize.query('ALTER TABLE "Tb_Usuario" ADD COLUMN IF NOT EXISTS login_otp_challenge_hash VARCHAR(64)');
    await sequelize.query('ALTER TABLE "Tb_Usuario" ADD COLUMN IF NOT EXISTS login_otp_hash VARCHAR(64)');
    await sequelize.query('ALTER TABLE "Tb_Usuario" ADD COLUMN IF NOT EXISTS login_otp_expires_at TIMESTAMP WITH TIME ZONE');
    await sequelize.query('ALTER TABLE "Tb_Usuario" ADD COLUMN IF NOT EXISTS login_otp_attempts INTEGER NOT NULL DEFAULT 0');
    await sequelize.query('CREATE UNIQUE INDEX IF NOT EXISTS "Tb_Usuario_login_otp_challenge_hash_unique" ON "Tb_Usuario" (login_otp_challenge_hash)');
    console.log("Banco de dados sincronizado e conectado com sucesso!");

    app.listen(PORT, "0.0.0.0", () => {
      console.log(`Servidor rodando em 0.0.0.0:${PORT}`);
    });
  } catch (erro) {
    console.error("Erro ao conectar no banco de dados:", erro);
  }
}

iniciarServidor();

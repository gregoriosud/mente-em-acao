const { Sequelize } = require("sequelize");

const requiredDatabaseVariables = ["DB_NAME", "DB_USER", "DB_PASS", "DB_HOST"];
const missingDatabaseVariables = requiredDatabaseVariables.filter(
  (variable) => typeof process.env[variable] !== "string" || !process.env[variable].trim()
);

if (missingDatabaseVariables.length > 0) {
  throw new Error(
    `Variáveis de banco ausentes ou vazias: ${missingDatabaseVariables.join(", ")}. ` +
      "Verifique o arquivo mente-em-jogo-backend/.env."
  );
}

const sequelize = new Sequelize(
  process.env.DB_NAME,
  process.env.DB_USER,
  process.env.DB_PASS,
  {
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    dialect: "postgres",
    logging: false,
    define: {
      timestamps: true,
      underscored: true,
    },
  }
);

module.exports = sequelize;

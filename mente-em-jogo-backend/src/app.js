// Importa o framework Express para criação da API
const express = require("express");
// Importa o CORS para permitir que aplicações frontend (como o React Native) comuniquem com o backend
const cors = require("cors");
// Importa o módulo nativo "path" para lidar com caminhos de diretórios e arquivos de forma segura
const path = require("path");

// Importa os arquivos de rotas específicos da aplicação
const usuarioRoutes = require("./routes/usuarioRoutes");
const authRoutes = require("./routes/authRoutes");
const desafioRoutes = require("./routes/desafioRoutes");

// Inicializa a aplicação Express
const app = express();

// Permite o frontend local e origens da rede privada na porta 8081.
const corsOptions = {
  origin(origin, callback) {
    // Requisições sem Origin (por exemplo, clientes nativos) não usam CORS.
    if (!origin) return callback(null, true);

    let url;
    try {
      url = new URL(origin);
    } catch {
      return callback(null, false);
    }

    const hostname = url.hostname.replace(/^\[|\]$/g, "");
    const isLocalhost = hostname === "localhost" || hostname === "127.0.0.1";
    const octets = hostname.split(".").map(Number);
    const isPrivateIpv4 =
      octets.length === 4 &&
      octets.every((octet) => Number.isInteger(octet) && octet >= 0 && octet <= 255) &&
      (octets[0] === 10 ||
        (octets[0] === 172 && octets[1] >= 16 && octets[1] <= 31) ||
        (octets[0] === 192 && octets[1] === 168));

    callback(null, url.protocol === "http:" && url.port === "8081" && (isLocalhost || isPrivateIpv4));
  },
  methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
};

// O middleware CORS também responde às requisições preflight OPTIONS.
app.use(cors(corsOptions));
// Habilita o Express para ler e interpretar requisições enviadas no formato JSON
app.use(express.json());
// Habilita o Express para decodificar dados vindos de formulários URL-encoded
app.use(express.urlencoded({ extended: true }));

// SERVIÇO DE ARQUIVOS ESTÁTICOS (Uploads)
// Torna a pasta "uploads" acessível publicamente via URL (ex: http://localhost:3000/uploads/foto.jpg)
app.use("/uploads", express.static(path.join(__dirname, "..", "uploads")));

// REGISTRO DAS ROTAS DA API
// Todas as rotas iniciadas com "/usuarios" serão direcionadas para o arquivo de rotas de usuário
app.use("/usuarios", usuarioRoutes);
app.use("/auth", authRoutes);
// Todas as rotas iniciadas com "/desafios" serão direcionadas para o arquivo de rotas de desafios/sessões
app.use("/desafios", desafioRoutes);

// Exporta a aplicação configurada para ser iniciada no arquivo de entrada principal (ex: server.js)
module.exports = app;

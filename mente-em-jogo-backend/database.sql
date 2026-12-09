-- Execute com psql. Altere "mente_em_jogo" aqui e no comando \connect
-- se o valor usado em DB_NAME no arquivo .env for diferente.
SELECT format('CREATE DATABASE %I WITH ENCODING ''UTF8''', 'mente_em_jogo')
WHERE NOT EXISTS (
  SELECT 1 FROM pg_database WHERE datname = 'mente_em_jogo'
)
\gexec

\connect mente_em_jogo

CREATE TABLE IF NOT EXISTS "Tb_Usuario" (
  id SERIAL PRIMARY KEY,
  nome VARCHAR(255) NOT NULL,
  email VARCHAR(255) NOT NULL UNIQUE,
  senha VARCHAR(255),
  reset_password_token_hash VARCHAR(64),
  reset_password_expires_at TIMESTAMP WITH TIME ZONE,
  login_otp_challenge_hash VARCHAR(64),
  login_otp_hash VARCHAR(64),
  login_otp_expires_at TIMESTAMP WITH TIME ZONE,
  login_otp_attempts INTEGER NOT NULL DEFAULT 0,
  google_sub VARCHAR(255) UNIQUE,
  foto VARCHAR(255),
  tipo_usuario INTEGER DEFAULT 2,
  pontos INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL,
  CONSTRAINT "Tb_Usuario_login_otp_challenge_hash_unique"
    UNIQUE (login_otp_challenge_hash)
);

CREATE TABLE IF NOT EXISTS desafios_memoria (
  id SERIAL PRIMARY KEY,
  usuario_id INTEGER NOT NULL,
  nivel VARCHAR(255) NOT NULL,
  tempo_segundos INTEGER NOT NULL,
  tentativas INTEGER NOT NULL,
  acertos INTEGER NOT NULL,
  erros INTEGER NOT NULL,
  pontuacao INTEGER NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL,
  CONSTRAINT desafios_memoria_usuario_id_fkey
    FOREIGN KEY (usuario_id) REFERENCES "Tb_Usuario" (id)
    ON UPDATE CASCADE ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS desafios_raciocinio (
  id SERIAL PRIMARY KEY,
  usuario_id INTEGER NOT NULL,
  nivel VARCHAR(255) NOT NULL,
  tempo_segundos INTEGER NOT NULL,
  questoes_respondidas INTEGER NOT NULL,
  acertos INTEGER NOT NULL,
  erros INTEGER NOT NULL,
  pontuacao INTEGER NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL,
  CONSTRAINT desafios_raciocinio_usuario_id_fkey
    FOREIGN KEY (usuario_id) REFERENCES "Tb_Usuario" (id)
    ON UPDATE CASCADE ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS desafios_terapeuticos (
  id SERIAL PRIMARY KEY,
  usuario_id INTEGER NOT NULL,
  nome_exercicio VARCHAR(255) NOT NULL,
  tempo_duracao_segundos INTEGER NOT NULL,
  nivel_estresse_autorreferido INTEGER,
  observacao_terapeuta TEXT,
  concluido BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL,
  CONSTRAINT desafios_terapeuticos_usuario_id_fkey
    FOREIGN KEY (usuario_id) REFERENCES "Tb_Usuario" (id)
    ON UPDATE CASCADE ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS sessoes_exercicio (
  id SERIAL PRIMARY KEY,
  usuario_id INTEGER NOT NULL,
  data_inicio TIMESTAMP WITH TIME ZONE NOT NULL,
  data_fim TIMESTAMP WITH TIME ZONE NOT NULL,
  total_cards_executados INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL,
  CONSTRAINT sessoes_exercicio_usuario_id_fkey
    FOREIGN KEY (usuario_id) REFERENCES "Tb_Usuario" (id)
    ON UPDATE CASCADE ON DELETE CASCADE
);

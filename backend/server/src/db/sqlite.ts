import Database from "better-sqlite3";
import path from "path";

const dbPath = path.resolve(__dirname, "../../financas.db");
export const db = new Database(dbPath);

db.exec(`
  CREATE TABLE IF NOT EXISTS transacoes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    descricao TEXT NOT NULL,
    valor REAL NOT NULL,
    tipo TEXT NOT NULL CHECK (tipo IN ('entrada', 'saida')),
    categoria TEXT NOT NULL,
    origem_ia INTEGER NOT NULL DEFAULT 0,
    data_iso TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS metas (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    titulo TEXT NOT NULL,
    tipo TEXT NOT NULL CHECK (tipo IN ('reserva', 'divida', 'teto_categoria')),
    categoria TEXT,
    valor_alvo REAL NOT NULL,
    valor_atual REAL NOT NULL DEFAULT 0,
    prazo_iso TEXT
  );

  CREATE TABLE IF NOT EXISTS alertas (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    mensagem TEXT NOT NULL,
    severidade TEXT NOT NULL CHECK (severidade IN ('info', 'atencao', 'critico')),
    criado_em TEXT NOT NULL
  );
`);
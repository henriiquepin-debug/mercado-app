process.emitWarning = () => {};
const { DatabaseSync } = require('node:sqlite');
const path = require('path');

const db = new DatabaseSync(path.join(__dirname, 'mercado.db'));

db.exec(`
  CREATE TABLE IF NOT EXISTS lojas (
    id       INTEGER PRIMARY KEY AUTOINCREMENT,
    nome     TEXT NOT NULL,
    cnpj     TEXT NOT NULL,
    endereco TEXT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS produtos (
    id        INTEGER PRIMARY KEY AUTOINCREMENT,
    nome      TEXT    NOT NULL,
    preco     REAL    NOT NULL,
    estoque   INTEGER NOT NULL DEFAULT 0,
    categoria TEXT    DEFAULT 'Geral',
    status    TEXT    DEFAULT 'estoque',
    loja_id   INTEGER,
    criado_em TEXT    DEFAULT (datetime('now','localtime'))
  );
`);

module.exports = db;

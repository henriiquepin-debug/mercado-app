process.emitWarning = () => {};
const express = require('express');
const cors    = require('cors');
const path    = require('path');
const db      = require('./database');

const app = express();
app.use(cors());
app.use(express.json());

// Servir o frontend
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

// ── PRODUTOS ──────────────────────────────────────────────────
app.get('/produtos', (req, res) => {
  const rows = db.prepare(`
    SELECT p.*, l.nome AS loja_nome
    FROM produtos p
    LEFT JOIN lojas l ON l.id = p.loja_id
    ORDER BY p.id DESC
  `).all();
  res.json(rows);
});

app.post('/produtos', (req, res) => {
  const { nome, preco, estoque = 0, categoria = 'Geral', status = 'estoque', loja_id = null } = req.body;
  if (!nome || preco == null) return res.status(400).json({ erro: 'nome e preco obrigatorios' });
  const r = db.prepare(
    'INSERT INTO produtos (nome, preco, estoque, categoria, status, loja_id) VALUES (?,?,?,?,?,?)'
  ).run(nome, preco, estoque, categoria, status, loja_id);
  res.status(201).json(db.prepare('SELECT * FROM produtos WHERE id=?').get(r.lastInsertRowid));
});

app.patch('/produtos/:id/status', (req, res) => {
  db.prepare('UPDATE produtos SET status=? WHERE id=?').run(req.body.status, req.params.id);
  res.json({ ok: true });
});

app.delete('/produtos/:id', (req, res) => {
  db.prepare('DELETE FROM produtos WHERE id=?').run(req.params.id);
  res.json({ ok: true });
});

// ── LOJAS ─────────────────────────────────────────────────────
app.get('/lojas', (req, res) => {
  res.json(db.prepare('SELECT * FROM lojas ORDER BY id DESC').all());
});

app.post('/lojas', (req, res) => {
  const { nome, cnpj, endereco } = req.body;
  if (!nome || !cnpj || !endereco) return res.status(400).json({ erro: 'Campos obrigatorios' });
  const r = db.prepare('INSERT INTO lojas (nome, cnpj, endereco) VALUES (?,?,?)').run(nome, cnpj, endereco);
  res.status(201).json(db.prepare('SELECT * FROM lojas WHERE id=?').get(r.lastInsertRowid));
});

app.delete('/lojas/:id', (req, res) => {
  db.prepare('DELETE FROM lojas WHERE id=?').run(req.params.id);
  res.json({ ok: true });
});

// ── START ──────────────────────────────────────────────────────
app.listen(3000, () => {
  console.log('\n  Servidor rodando!');
  console.log('  Abra no navegador: http://localhost:3000\n');
});

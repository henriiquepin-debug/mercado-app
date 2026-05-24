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

// ── PEDIDOS ───────────────────────────────────────────────────
// Finaliza a compra: valida estoque, debita e registra pedido
app.post('/pedidos', (req, res) => {
  const { itens, pagamento } = req.body;
  // itens: [{ produto_id, quantidade }]
  if (!itens || !itens.length) return res.status(400).json({ erro: 'Carrinho vazio' });
  if (!pagamento) return res.status(400).json({ erro: 'Forma de pagamento obrigatória' });

  // Valida estoque de todos os itens antes de qualquer débito
  for (const item of itens) {
    const prod = db.prepare('SELECT * FROM produtos WHERE id=?').get(item.produto_id);
    if (!prod) return res.status(404).json({ erro: `Produto #${item.produto_id} não encontrado` });
    if (prod.estoque < item.quantidade) {
      return res.status(409).json({
        erro: `Estoque insuficiente para "${prod.nome}". Disponível: ${prod.estoque}`
      });
    }
  }

  // Calcula total e debita estoque
  let total = 0;
  const itensSalvos = [];

  for (const item of itens) {
    const prod = db.prepare('SELECT * FROM produtos WHERE id=?').get(item.produto_id);
    const novoEstoque = prod.estoque - item.quantidade;
    const novoStatus  = novoEstoque === 0 ? 'zerado' : novoEstoque <= 10 ? 'baixo' : prod.status === 'zerado' || prod.status === 'baixo' ? 'estoque' : prod.status;

    db.prepare('UPDATE produtos SET estoque=?, status=? WHERE id=?')
      .run(novoEstoque, novoStatus, prod.id);

    total += prod.preco * item.quantidade;
    itensSalvos.push({ produto_id: prod.id, nome_prod: prod.nome, preco_unit: prod.preco, quantidade: item.quantidade });
  }

  // Registra pedido
  const pedidoRes = db.prepare(
    'INSERT INTO pedidos (total, pagamento, status) VALUES (?,?,?)'
  ).run(total, pagamento, 'pago');

  const pedidoId = pedidoRes.lastInsertRowid;

  for (const it of itensSalvos) {
    db.prepare(
      'INSERT INTO pedido_itens (pedido_id, produto_id, nome_prod, preco_unit, quantidade) VALUES (?,?,?,?,?)'
    ).run(pedidoId, it.produto_id, it.nome_prod, it.preco_unit, it.quantidade);
  }

  res.status(201).json({
    pedido_id: pedidoId,
    total,
    pagamento,
    itens: itensSalvos,
  });
});

// Lista histórico de pedidos
app.get('/pedidos', (req, res) => {
  const pedidos = db.prepare('SELECT * FROM pedidos ORDER BY id DESC').all();
  const result = pedidos.map(p => ({
    ...p,
    itens: db.prepare('SELECT * FROM pedido_itens WHERE pedido_id=?').all(p.id),
  }));
  res.json(result);
});

// ── START ──────────────────────────────────────────────────────
app.listen(3000, () => {
  console.log('\n  Servidor rodando!');
  console.log('  Abra no navegador: http://localhost:3000\n');
});

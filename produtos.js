const express = require('express');
const router = express.Router();
const db = require('./database');

router.get('/', (req, res) => {
    db.all('SELECT * FROM produtos', [], (err, rows) => {
        res.json(rows);
    });
});

router.post('/', (req, res) => {
    const { nome, preco, estoque } = req.body;

    db.run(
        'INSERT INTO produtos (nome, preco, estoque) VALUES (?, ?, ?)',
        [nome, preco, estoque],
        function () {
            res.json({ id: this.lastID });
        }
    );
});

router.put('/:id', (req, res) => {
    const { id } = req.params;
    const { nome, preco, estoque } = req.body;

    db.run(
        'UPDATE produtos SET nome=?, preco=?, estoque=? WHERE id=?',
        [nome, preco, estoque, id],
        () => res.json({ message: 'Atualizado' })
    );
});

router.delete('/:id', (req, res) => {
    const { id } = req.params;

    db.run('DELETE FROM produtos WHERE id=?', [id], () => {
        res.json({ message: 'Deletado' });
    });
});

module.exports = router;

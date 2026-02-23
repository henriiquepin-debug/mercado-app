const express = require('express');
const router = express.Router();
const pool = require('../db');

router.post('/', async (req, res) => {
    const { nome, cnpj, endereco } = req.body;
    const novaLoja = await pool.query(
        'INSERT INTO loja (nome, cnpj, endereco) VALUES ($1, $2, $3) RETURNING *',
        [nome, cnpj, endereco]
    );
    res.json(novaLoja.rows[0]);
});

router.get('/', async (req, res) => {
    const lojas = await pool.query('SELECT * FROM loja');
    res.json(lojas.rows);
});

router.put('/:id', async (req, res) => {
    const { id } = req.params;
    const { nome, cnpj, endereco } = req.body;

    await pool.query(
        'UPDATE loja SET nome=$1, cnpj=$2, endereco=$3 WHERE id=$4',
        [nome, cnpj, endereco, id]
    );

    res.json("Loja atualizada");
});

router.delete('/:id', async (req, res) => {
    const { id } = req.params;
    await pool.query('DELETE FROM loja WHERE id=$1', [id]);
    res.json("Loja deletada");
});

module.exports = router;
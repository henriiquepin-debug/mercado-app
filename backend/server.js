const express = require('express');
const cors = require('cors');
const lojaRoutes = require('./routes/lojaRoutes');

const app = express();

app.use(cors());
app.use(express.json());

app.use('/loja', lojaRoutes);

app.listen(3000, () => {
    console.log("Servidor rodando na porta 3000");
});
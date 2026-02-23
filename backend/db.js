const { Pool } = require('pg');

const pool = new Pool({
    user: 'postgres',
    host: 'localhost',
    database: 'mercado',
    password: 'comando3d',
    port: 5432,
});

module.exports = pool;
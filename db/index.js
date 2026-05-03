const { Pool } = require("pg");
require("dotenv").config();

// =========================
// POSTGRES CONNECTION POOL
// =========================
const pool = new Pool({
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT),
  database: process.env.DB_NAME,
});

// (Opcional pero útil) para ver errores reales de conexión
pool.on("error", (err) => {
  console.error("❌ Error inesperado en PostgreSQL:", err);
});

module.exports = pool;

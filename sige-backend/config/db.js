// config/db.js
const mysql = require("mysql2/promise");
require("dotenv").config();

const pool = mysql.createPool({
  host: process.env.DB_HOST || "localhost",
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD || "",
  database: process.env.DB_NAME || "sige",
  waitForConnections: true,
  connectionLimit: 10,
  charset: "utf8mb4_general_ci",
});

pool.on("connection", (connection) => {
  connection.execute("SET NAMES utf8mb4;");
  connection.execute("SET CHARACTER SET utf8mb4;");
  connection.execute("SET SESSION collation_connection = 'utf8mb4_general_ci';");
  console.log("🌍 Conexão MySQL configurada com UTF-8 ativa");
});

(async () => {
  try {
    const conn = await pool.getConnection();
    console.log("📘 Conectado ao MySQL com sucesso (UTF-8 total)");
    conn.release();
  } catch (err) {
    console.error("❌ Erro ao conectar ao MySQL:", err.message);
  }
})();

module.exports = pool;

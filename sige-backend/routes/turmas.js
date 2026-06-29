const express = require("express");
const pool = require("../config/db"); // importa o pool do MySQL
const router = express.Router();

router.get("/", async (req, res) => {
  try {
    // Consulta simples só na tabela turmas
    const [rows] = await pool.query("SELECT id, nome FROM turmas");
    res.json(rows);
  } catch (err) {
    console.error("Erro ao buscar turmas:", err);
    res.status(500).json({ error: "Erro ao buscar turmas" });
  }
});

module.exports = router;

const db = require('../config/db');
const bcrypt = require('bcryptjs');

// ===== CRUD Disciplinas =====
const getDisciplinas = async (req, res) => {
  try {
    const [rows] = await db.query("SELECT * FROM disciplinas");
    res.json(rows);
  } catch (err) {
    res.status(500).json(err);
  }
};

const addDisciplina = async (req, res) => {
  const { nome } = req.body;
  if (!nome) return res.status(400).json({ message: "Nome da disciplina é obrigatório" });

  try {
    const [result] = await db.query("INSERT INTO disciplinas (nome) VALUES (?)", [nome]);
    res.json({ id: result.insertId, nome });
  } catch (err) {
    res.status(500).json(err);
  }
};

const updateDisciplina = async (req, res) => {
  const { id } = req.params;
  const { nome } = req.body;
  if (!nome) return res.status(400).json({ message: "Nome da disciplina é obrigatório" });

  try {
    const [result] = await db.query("UPDATE disciplinas SET nome=? WHERE id=?", [nome, id]);
    if (result.affectedRows === 0)
      return res.status(404).json({ message: "Disciplina não encontrada" });
    res.json({ message: "Disciplina atualizada!" });
  } catch (err) {
    res.status(500).json(err);
  }
};

const deleteDisciplina = async (req, res) => {
  const { id } = req.params;
  try {
    const [result] = await db.query("DELETE FROM disciplinas WHERE id=?", [id]);
    if (result.affectedRows === 0)
      return res.status(404).json({ message: "Disciplina não encontrada" });
    res.json({ message: "Disciplina removida!" });
  } catch (err) {
    res.status(500).json(err);
  }
};

module.exports = { getDisciplinas, addDisciplina, updateDisciplina, deleteDisciplina};


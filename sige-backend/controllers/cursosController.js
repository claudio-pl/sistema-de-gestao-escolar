// controllers/cursosController.js
const db = require("../config/db");

// ✅ Listar cursos
exports.listarCursos = async (req, res) => {
  try {
    const [rows] = await db.query("SELECT * FROM cursos");
    res.json(rows);
  } catch (err) {
    console.error("❌ Erro ao listar cursos:", err);
    res.status(500).json({ error: "Erro ao listar cursos" });
  }
};

// ✅ Criar curso
exports.criarCurso = async (req, res) => {
  try {
    const { nome, area } = req.body;

    if (!nome || !area) {
      return res.status(400).json({ error: "Nome e área são obrigatórios" });
    }

    const [result] = await db.query(
      "INSERT INTO cursos (nome, area) VALUES (?, ?)",
      [nome, area]
    );

    res.status(201).json({ id: result.insertId, nome, area });
  } catch (err) {
    console.error("❌ Erro ao criar curso:", err);
    res.status(500).json({ error: err.message });
  }
};

// ✅ Atualizar curso
exports.atualizarCurso = async (req, res) => {
  try {
    const { id } = req.params;
    const { nome, area } = req.body;

    await db.query("UPDATE cursos SET nome = ?, area = ? WHERE id = ?", [
      nome,
      area,
      id,
    ]);
    res.json({ message: "Curso atualizado com sucesso" });
  } catch (err) {
    console.error("❌ Erro ao atualizar curso:", err);
    res.status(500).json({ error: "Erro ao atualizar curso" });
  }
};

// ✅ Excluir curso
exports.excluirCurso = async (req, res) => {
  try {
    const { id } = req.params;
    await db.query("DELETE FROM cursos WHERE id = ?", [id]);
    res.json({ message: "Curso excluído com sucesso" });
  } catch (err) {
    console.error("❌ Erro ao excluir curso:", err);
    res.status(500).json({ error: "Erro ao excluir curso" });
  }
};

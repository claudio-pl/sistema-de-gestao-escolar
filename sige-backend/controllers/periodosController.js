const db = require("../config/db");

// ============================
// LISTAR TODOS OS PERÍODOS
// ============================
exports.listarPeriodos = async (req, res) => {
  try {
    const [rows] = await db.query("SELECT * FROM periodos ORDER BY nome ASC");
    res.json(rows);
  } catch (error) {
    console.error("Erro ao listar períodos:", error);
    res.status(500).json({ error: "Erro ao listar períodos" });
  }
};

// ============================
// CRIAR PERÍODO
// ============================
exports.criarPeriodo = async (req, res) => {
  try {
    const { nome } = req.body;
    if (!nome) {
      return res.status(400).json({ error: "O campo nome é obrigatório." });
    }

    const [result] = await db.query(
      "INSERT INTO periodos (nome) VALUES (?)",
      [nome]
    );

    res.status(201).json({
      message: "Período criado com sucesso!",
      id: result.insertId,
    });
  } catch (error) {
    console.error("Erro ao criar período:", error);
    res.status(500).json({ error: "Erro ao criar período" });
  }
};

// ============================
// ATUALIZAR PERÍODO
// ============================
exports.atualizarPeriodo = async (req, res) => {
  try {
    const { id } = req.params;
    const { nome } = req.body;

    const [result] = await db.query(
      "UPDATE periodos SET nome=? WHERE id=?",
      [nome, id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: "Período não encontrado" });
    }

    res.json({ message: "Período atualizado com sucesso!" });
  } catch (error) {
    console.error("Erro ao atualizar período:", error);
    res.status(500).json({ error: "Erro ao atualizar período" });
  }
};

// ============================
// EXCLUIR PERÍODO
// ============================
exports.excluirPeriodo = async (req, res) => {
  try {
    const { id } = req.params;

    const [result] = await db.query("DELETE FROM periodos WHERE id=?", [id]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: "Período não encontrado" });
    }

    res.json({ message: "Período excluído com sucesso!" });
  } catch (error) {
    console.error("Erro ao excluir período:", error);
    res.status(500).json({ error: "Erro ao excluir período" });
  }
};

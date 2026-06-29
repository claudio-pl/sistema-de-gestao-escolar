const db = require("../config/db");

// ============================
// LISTAR TODAS AS CLASSES
// ============================
exports.listarClasses = async (req, res) => {
  try {
    const [rows] = await db.query("SELECT * FROM classes ORDER BY nome ASC");
    res.json(rows);
  } catch (error) {
    console.error("Erro ao listar classes:", error);
    res.status(500).json({ error: "Erro ao listar classes" });
  }
};

// ============================
// CRIAR CLASSE
// ============================
exports.criarClasse = async (req, res) => {
  try {
    const { nome } = req.body;
    if (!nome) {
      return res.status(400).json({ error: "O campo nome é obrigatório." });
    }

    const [result] = await db.query(
      "INSERT INTO classes (nome) VALUES (?)",
      [nome]
    );

    res.status(201).json({
      message: "Classe criada com sucesso!",
      id: result.insertId,
    });
  } catch (error) {
    console.error("Erro ao criar classe:", error);
    res.status(500).json({ error: "Erro ao criar classe" });
  }
};

// ============================
// ATUALIZAR CLASSE
// ============================
exports.atualizarClasse = async (req, res) => {
  try {
    const { id } = req.params;
    const { nome } = req.body;

    const [result] = await db.query(
      "UPDATE classes SET nome=? WHERE id=?",
      [nome, id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: "Classe não encontrada" });
    }

    res.json({ message: "Classe atualizada com sucesso!" });
  } catch (error) {
    console.error("Erro ao atualizar classe:", error);
    res.status(500).json({ error: "Erro ao atualizar classe" });
  }
};

// ============================
// EXCLUIR CLASSE
// ============================
exports.excluirClasse = async (req, res) => {
  try {
    const { id } = req.params;

    const [result] = await db.query("DELETE FROM classes WHERE id=?", [id]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: "Classe não encontrada" });
    }

    res.json({ message: "Classe excluída com sucesso!" });
  } catch (error) {
    console.error("Erro ao excluir classe:", error);
    res.status(500).json({ error: "Erro ao excluir classe" });
  }
};

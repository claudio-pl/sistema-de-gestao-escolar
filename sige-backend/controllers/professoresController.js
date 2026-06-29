const db = require("../config/db");

// ===============================
// LISTAR TODOS OS PROFESSORES
// ===============================
exports.listarProfessores = async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT p.*, u.email AS usuario_email, u.tipo AS tipo_usuario
       FROM professores p
       LEFT JOIN usuarios u ON p.usuario_id = u.id`
    );
    res.json(rows);
  } catch (error) {
    console.error("Erro ao listar professores:", error);
    res.status(500).json({ error: "Erro ao listar professores" });
  }
};

// ===============================
// CRIAR PROFESSOR
// ===============================
exports.criarProfessor = async (req, res) => {
  try {
    const { usuario_id, nome, email, contacto } = req.body;

    if (!nome) {
      return res.status(400).json({ error: "O campo nome é obrigatório." });
    }

    const [result] = await db.query(
      `INSERT INTO professores (usuario_id, nome, email, contacto)
       VALUES (?, ?, ?, ?)`,
      [usuario_id || null, nome, email || null, contacto || null]
    );

    res.status(201).json({ message: "Professor criado com sucesso!", id: result.insertId });
  } catch (error) {
    console.error("Erro ao criar professor:", error);
    res.status(500).json({ error: "Erro ao criar professor" });
  }
};

// ===============================
// ATUALIZAR PROFESSOR
// ===============================
exports.atualizarProfessor = async (req, res) => {
  try {
    const { id } = req.params;
    const { usuario_id, nome, email, contacto } = req.body;

    const [result] = await db.query(
      `UPDATE professores
       SET usuario_id=?, nome=?, email=?, contacto=?
       WHERE id=?`,
      [usuario_id || null, nome, email || null, contacto || null, id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: "Professor não encontrado" });
    }

    res.json({ message: "Professor atualizado com sucesso!" });
  } catch (error) {
    console.error("Erro ao atualizar professor:", error);
    res.status(500).json({ error: "Erro ao atualizar professor" });
  }
};

// ===============================
// EXCLUIR PROFESSOR
// ===============================
exports.excluirProfessor = async (req, res) => {
  try {
    const { id } = req.params;
    const [result] = await db.query("DELETE FROM professores WHERE id=?", [id]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: "Professor não encontrado" });
    }

    res.json({ message: "Professor excluído com sucesso!" });
  } catch (error) {
    console.error("Erro ao excluir professor:", error);
    res.status(500).json({ error: "Erro ao excluir professor" });
  }
};

// ===============================
// OBTER PROFESSOR AUTENTICADO
// ===============================
exports.obterProfessorAutenticado = async (req, res) => {
  try {
    const usuarioId = req.user.id; // vem do JWT
    const [professorRows] = await db.query(
      `SELECT id, nome, email, contacto
       FROM professores
       WHERE usuario_id = ?`,
      [usuarioId]
    );

    if (!professorRows.length) {
      return res.status(404).json({ message: "Professor não encontrado" });
    }

    const professor = professorRows[0];

    // Buscar planos lectivos atribuídos a este professor
    const [planos] = await db.query(
      `SELECT pl.*, 
              d.nome AS disciplina_nome,
              c.nome AS curso_nome,
              t.nome AS turma_nome,
              cl.nome AS classe_nome,
              pe.nome AS periodo_nome
       FROM plano_lectivo pl
       LEFT JOIN disciplinas d ON pl.disciplina_id = d.id
       LEFT JOIN cursos c ON pl.curso_id = c.id
       LEFT JOIN turmas t ON pl.turma_id = t.id
       LEFT JOIN classes cl ON pl.classe_id = cl.id
       LEFT JOIN periodos pe ON pl.periodo_id = pe.id
       WHERE pl.professor_id = ?`,
      [professor.id]
    );

    res.json({
      ...professor,
      planos_lectivos: planos,
    });
  } catch (error) {
    console.error("Erro ao buscar professor autenticado:", error);
    res.status(500).json({ message: "Erro ao buscar professor autenticado" });
  }
};

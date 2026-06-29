const db = require("../config/db");

// ================================
// LISTAR PLANO LECTIVO (Admin)
// ================================
exports.listarPlanoLectivo = async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT pl.*, 
             t.nome AS turma_nome, 
             d.nome AS disciplina_nome,
             p.nome AS professor_nome,
             c.nome AS curso_nome,
             cl.nome AS classe_nome,
             pe.nome AS periodo_nome
      FROM plano_lectivo pl
      LEFT JOIN turmas t ON pl.turma_id = t.id
      LEFT JOIN disciplinas d ON pl.disciplina_id = d.id
      LEFT JOIN professores p ON pl.professor_id = p.id
      LEFT JOIN cursos c ON pl.curso_id = c.id
      LEFT JOIN classes cl ON pl.classe_id = cl.id
      LEFT JOIN periodos pe ON pl.periodo_id = pe.id
      ORDER BY pl.ano_lectivo DESC, pl.id ASC
    `);
    res.json(rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Erro ao listar plano lectivo" });
  }
};

// ================================
// LISTAR PLANO LECTIVO DO PROFESSOR LOGADO
// ================================
exports.listarPlanoProfessor = async (req, res) => {
  try {
    // O usuário logado tem seu usuario_id no token JWT
    const usuarioId = req.user.id;

    // Pega o professor_id vinculado ao usuário
    const [profRows] = await db.query(
      "SELECT id FROM professores WHERE usuario_id = ?",
      [usuarioId]
    );

    if (profRows.length === 0) {
      return res.status(404).json({ error: "Professor não encontrado" });
    }

    const professorId = profRows[0].id;

    // Retorna apenas o plano lectivo do professor logado
    const [rows] = await db.query(`
      SELECT pl.*, 
             t.nome AS turma_nome, 
             d.nome AS disciplina_nome,
             c.nome AS curso_nome,
             cl.nome AS classe_nome,
             pe.nome AS periodo_nome
      FROM plano_lectivo pl
      LEFT JOIN turmas t ON pl.turma_id = t.id
      LEFT JOIN disciplinas d ON pl.disciplina_id = d.id
      LEFT JOIN cursos c ON pl.curso_id = c.id
      LEFT JOIN classes cl ON pl.classe_id = cl.id
      LEFT JOIN periodos pe ON pl.periodo_id = pe.id
      WHERE pl.professor_id = ?
      ORDER BY pl.ano_lectivo DESC, pl.id ASC
    `, [professorId]);

    res.json(rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Erro ao listar plano lectivo do professor" });
  }
};

// ================================
// LISTAR ALUNOS DO PROFESSOR (Com base nos filtros selecionados no frontend)
// ================================
exports.listarAlunosDoProfessor = async (req, res) => {
  try {
    const usuarioId = req.user.id;
    const { curso_id, turma_id, classe_id, periodo_id, ano_lectivo } = req.query;

    // Encontrar professor vinculado ao usuário
    const [profRows] = await db.query("SELECT id FROM professores WHERE usuario_id = ?", [usuarioId]);
    if (profRows.length === 0) {
      return res.status(404).json({ error: "Professor não encontrado" });
    }

    const professorId = profRows[0].id;

    // Validar se o professor realmente leciona a turma e curso informados
    const [planoRows] = await db.query(
      `SELECT * FROM plano_lectivo 
       WHERE professor_id = ? 
       AND curso_id = ? 
       AND turma_id = ? 
       AND classe_id = ? 
       AND periodo_id = ?
       AND ano_lectivo = ?`,
      [professorId, curso_id, turma_id, classe_id, periodo_id, ano_lectivo]
    );

    if (planoRows.length === 0) {
      return res.status(403).json({ error: "Você não leciona nesta turma/disciplina." });
    }

    // Buscar alunos dessa turma e curso
    const [alunos] = await db.query(
      `SELECT a.*, c.nome AS curso_nome, t.nome AS turma_nome, cl.nome AS classe_nome, p.nome AS periodo_nome
       FROM alunos a
       LEFT JOIN cursos c ON a.curso_id = c.id
       LEFT JOIN turmas t ON a.turma_id = t.id
       LEFT JOIN classes cl ON a.classe_id = cl.id
       LEFT JOIN periodos p ON a.periodo_id = p.id
       WHERE a.curso_id = ? 
       AND a.turma_id = ? 
       AND a.classe_id = ? 
       AND a.periodo_id = ?
       AND a.ano_letivo = ?`,
      [curso_id, turma_id, classe_id, periodo_id, ano_lectivo]
    );

    res.json(alunos);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Erro ao listar alunos do professor" });
  }
};

// ================================
// CRIAR PLANO LECTIVO
// ================================
exports.criarPlanoLectivo = async (req, res) => {
  try {
    const { turma_id, disciplina_id, professor_id, curso_id, classe_id, periodo_id, ano_lectivo } = req.body;

    const [result] = await db.query(
      `INSERT INTO plano_lectivo 
       (turma_id, disciplina_id, professor_id, curso_id, classe_id, periodo_id, ano_lectivo)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [turma_id || null, disciplina_id || null, professor_id || null, curso_id || null, classe_id || null, periodo_id || null, ano_lectivo || null]
    );

    res.status(201).json({ message: "Plano lectivo criado com sucesso!", id: result.insertId });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Erro ao criar plano lectivo" });
  }
};

// ================================
// ATUALIZAR PLANO LECTIVO
// ================================
exports.atualizarPlanoLectivo = async (req, res) => {
  try {
    const { id } = req.params;
    const { turma_id, disciplina_id, professor_id, curso_id, classe_id, periodo_id, ano_lectivo } = req.body;

    const [result] = await db.query(
      `UPDATE plano_lectivo 
       SET turma_id=?, disciplina_id=?, professor_id=?, curso_id=?, classe_id=?, periodo_id=?, ano_lectivo=? 
       WHERE id=?`,
      [turma_id || null, disciplina_id || null, professor_id || null, curso_id || null, classe_id || null, periodo_id || null, ano_lectivo || null, id]
    );

    if (result.affectedRows === 0) return res.status(404).json({ error: "Plano lectivo não encontrado" });

    res.json({ message: "Plano lectivo atualizado com sucesso!" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Erro ao atualizar plano lectivo" });
  }
};

// ================================
// EXCLUIR PLANO LECTIVO
// ================================
exports.excluirPlanoLectivo = async (req, res) => {
  try {
    const { id } = req.params;
    const [result] = await db.query("DELETE FROM plano_lectivo WHERE id=?", [id]);

    if (result.affectedRows === 0) return res.status(404).json({ error: "Plano lectivo não encontrado" });

    res.json({ message: "Plano lectivo excluído com sucesso!" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Erro ao excluir plano lectivo" });
  }
};

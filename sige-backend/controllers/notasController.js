const db = require("../config/db");

// ============================
// LISTAR NOTAS DE UM ALUNO
// ============================
exports.listarNotasAluno = async (req, res) => {
  try {
    const alunoId = req.params.alunoId;
    const usuarioId = req.user.id;

    const [profRows] = await db.query(
      "SELECT id FROM professores WHERE usuario_id = ?",
      [usuarioId]
    );

    if (profRows.length === 0)
      return res.status(404).json({ message: "Professor não encontrado." });

    const professorId = profRows[0].id;

    const [rows] = await db.query(
      `SELECT n.id, n.trimestre, n.MAC, n.NPP, n.NPT, n.MT,
              d.nome AS disciplina, c.nome AS curso, n.classe
       FROM notas n
       LEFT JOIN disciplinas d ON n.disciplina_id = d.id
       LEFT JOIN cursos c ON n.curso_id = c.id
       WHERE n.aluno_id = ? AND n.professor_id = ?`,
      [alunoId, professorId]
    );

    res.json(rows);
  } catch (error) {
    console.error("Erro ao listar notas:", error);
    res.status(500).json({ message: "Erro ao listar notas" });
  }
};

// ============================
// LANÇAR NOTA
// ============================
exports.lancarNota = async (req, res) => {
  try {
    const usuarioId = req.user.id;
    const {
      aluno_id,
      disciplina_id,
      curso_id,
      classe,
      trimestre,
      MAC,
      NPP,
      NPT,
      ano_lectivo,
      periodo_id,
    } = req.body;

    // validação
    if (!aluno_id || !disciplina_id || !trimestre)
      return res.status(400).json({ error: "Campos obrigatórios faltando." });

    const [profRows] = await db.query(
      "SELECT id FROM professores WHERE usuario_id = ?",
      [usuarioId]
    );
    if (profRows.length === 0)
      return res.status(404).json({ message: "Professor não encontrado." });

    const professorId = profRows[0].id;

    // ✅ cálculo correto com parênteses
    const macNum = Number(MAC) || 0;
    const nppNum = Number(NPP) || 0;
    const nptNum = Number(NPT) || 0;
    const MT = ((macNum + nppNum + nptNum) / 3).toFixed(2);

    // inserir nota
    const [result] = await db.query(
      `INSERT INTO notas
       (aluno_id, disciplina_id, curso_id, classe, trimestre, MAC, NPP, NPT, MT, ano_lectivo, periodo_id, professor_id)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        aluno_id,
        disciplina_id,
        curso_id,
        classe,
        trimestre,
        MAC || null,
        NPP || null,
        NPT || null,
        MT,
        ano_lectivo || null,
        periodo_id || null,
        professorId,
      ]
    );

    res
      .status(201)
      .json({ message: "Nota lançada com sucesso!", id: result.insertId });
  } catch (error) {
    console.error("Erro ao lançar nota:", error);
    res.status(500).json({ message: "Erro ao lançar nota" });
  }
};

// ============================
// ATUALIZAR NOTA
// ============================
exports.atualizarNota = async (req, res) => {
  try {
    const usuarioId = req.user.id;
    const notaId = req.params.id;
    const { MAC, NPP, NPT, trimestre } = req.body;

    if (!trimestre)
      return res.status(400).json({ error: "Trimestre é obrigatório" });

    const [profRows] = await db.query(
      "SELECT id FROM professores WHERE usuario_id = ?",
      [usuarioId]
    );
    if (profRows.length === 0)
      return res.status(404).json({ message: "Professor não encontrado." });

    const professorId = profRows[0].id;

    // ✅ cálculo corrigido
    const macNum = Number(MAC) || 0;
    const nppNum = Number(NPP) || 0;
    const nptNum = Number(NPT) || 0;
    const MT = ((macNum + nppNum + nptNum) / 3).toFixed(2);

    const [result] = await db.query(
      `UPDATE notas
       SET MAC=?, NPP=?, NPT=?, MT=?, trimestre=?
       WHERE id=? AND professor_id=?`,
      [MAC || null, NPP || null, NPT || null, MT, trimestre, notaId, professorId]
    );

    if (result.affectedRows === 0)
      return res
        .status(404)
        .json({ error: "Nota não encontrada ou sem permissão" });

    res.json({ message: "Nota atualizada com sucesso!" });
  } catch (error) {
    console.error("Erro ao atualizar nota:", error);
    res.status(500).json({ message: "Erro ao atualizar nota" });
  }
};

// ============================
// EXCLUIR NOTA
// ============================
exports.excluirNota = async (req, res) => {
  try {
    const usuarioId = req.user.id;
    const notaId = req.params.id;

    const [profRows] = await db.query(
      "SELECT id FROM professores WHERE usuario_id = ?",
      [usuarioId]
    );
    if (profRows.length === 0)
      return res.status(404).json({ message: "Professor não encontrado." });

    const professorId = profRows[0].id;

    const [result] = await db.query(
      `DELETE FROM notas WHERE id=? AND professor_id=?`,
      [notaId, professorId]
    );

    if (result.affectedRows === 0)
      return res
        .status(404)
        .json({ error: "Nota não encontrada ou sem permissão" });

    res.json({ message: "Nota excluída com sucesso!" });
  } catch (error) {
    console.error("Erro ao excluir nota:", error);
    res.status(500).json({ message: "Erro ao excluir nota" });
  }
};

// ============================
// LISTAR TODAS AS NOTAS DO PROFESSOR
// ============================
exports.listarNotasDoProfessor = async (req, res) => {
  try {
    const usuarioId = req.user.id;

    const [profRows] = await db.query(
      "SELECT id FROM professores WHERE usuario_id = ?",
      [usuarioId]
    );
    if (profRows.length === 0)
      return res.status(404).json({ message: "Professor não encontrado." });

    const professorId = profRows[0].id;

    const [rows] = await db.query(
      `SELECT n.*, a.nome_completo AS aluno_nome, d.nome AS disciplina_nome, c.nome AS curso_nome
       FROM notas n
       LEFT JOIN alunos a ON n.aluno_id = a.id
       LEFT JOIN disciplinas d ON n.disciplina_id = d.id
       LEFT JOIN cursos c ON n.curso_id = c.id
       WHERE n.professor_id = ?
       ORDER BY n.trimestre ASC`,
      [professorId]
    );

    res.json(rows);
  } catch (error) {
    console.error("Erro ao listar notas do professor:", error);
    res.status(500).json({ message: "Erro ao listar notas do professor" });
  }
};

// ============================
// LISTAR NOTAS POR TURMA (COM ESTATÍSTICAS)
// ============================
exports.listarNotasTurma = async (req, res) => {
  try {
    const usuarioId = req.user.id;
    const { curso_id, turma_id, classe_id, periodo_id, ano_lectivo, disciplina_id } =
      req.query;

    if (!curso_id || !turma_id || !classe_id || !periodo_id || !ano_lectivo)
      return res
        .status(400)
        .json({ message: "Parâmetros obrigatórios faltando." });

    const [profRows] = await db.query(
      "SELECT id FROM professores WHERE usuario_id = ?",
      [usuarioId]
    );
    if (profRows.length === 0)
      return res.status(404).json({ message: "Professor não encontrado." });

    const professorId = profRows[0].id;

    // Buscar alunos da turma
    const [alunosRows] = await db.query(
      `SELECT id AS aluno_id, nome_completo, genero
       FROM alunos
       WHERE curso_id=? AND turma_id=? AND classe_id=? 
       AND periodo_id=? AND ano_lectivo=?
       ORDER BY nome_completo`,
      [curso_id, turma_id, classe_id, periodo_id, ano_lectivo]
    );

    if (alunosRows.length === 0)
      return res.json({ alunos: [], estatisticas: {} });

    // Buscar notas
    let sqlNotas = `SELECT n.aluno_id, n.trimestre, n.MT
                    FROM notas n
                    INNER JOIN alunos a ON n.aluno_id = a.id
                    WHERE a.turma_id=? AND n.curso_id=? 
                      AND a.classe_id=? AND n.periodo_id=? 
                      AND n.ano_lectivo=? AND n.professor_id=?`;
    const paramsNotas = [
      turma_id,
      curso_id,
      classe_id,
      periodo_id,
      ano_lectivo,
      professorId,
    ];

    if (disciplina_id) {
      sqlNotas += " AND n.disciplina_id=?";
      paramsNotas.push(disciplina_id);
    }

    const [notasRows] = await db.query(sqlNotas, paramsNotas);

    // Montar notas e médias
    const alunosComNotas = alunosRows.map((a) => {
      const notasAluno = notasRows.filter((n) => n.aluno_id === a.aluno_id);
      const MT1 = notasAluno.find((n) => n.trimestre === 1)?.MT ?? null;
      const MT2 = notasAluno.find((n) => n.trimestre === 2)?.MT ?? null;
      const MT3 = notasAluno.find((n) => n.trimestre === 3)?.MT ?? null;
      const MFD = ((Number(MT1 || 0) + Number(MT2 || 0) + Number(MT3 || 0)) / 3).toFixed(2);
      const OBS = MFD >= 10 ? "Transita" : "Não transita";
      return { ...a, MT1, MT2, MT3, MFD, OBS };
    });

    // Estatísticas
    const total = alunosComNotas.length;
    const totalTransita = alunosComNotas.filter((a) => a.OBS === "Transita").length;
    const totalNaoTransita = total - totalTransita;
    const masculinoTransita = alunosComNotas.filter(
      (a) => a.OBS === "Transita" && a.genero === "Masculino"
    ).length;
    const femininoTransita = alunosComNotas.filter(
      (a) => a.OBS === "Transita" && a.genero === "Feminino"
    ).length;
    const masculinoNaoTransita = alunosComNotas.filter(
      (a) => a.OBS === "Não transita" && a.genero === "Masculino"
    ).length;
    const femininoNaoTransita = alunosComNotas.filter(
      (a) => a.OBS === "Não transita" && a.genero === "Feminino"
    ).length;

    res.json({
      alunos: alunosComNotas,
      estatisticas: {
        total,
        totalTransita,
        totalNaoTransita,
        masculinoTransita,
        femininoTransita,
        masculinoNaoTransita,
        femininoNaoTransita,
      },
    });
  } catch (error) {
    console.error("Erro ao listar notas da turma:", error);
    res.status(500).json({ message: "Erro ao listar notas da turma" });
  }
};

// controllers/alunosController.js
const pool = require('../config/db'); // mysql2/promise

// LISTAR ALUNOS COM FILTROS (para professores e administrativo)
exports.listarAlunos = async (req, res) => {
  try {
    const { curso_id, turma_id, periodo_id, ano_lectivo, classe_id } = req.query;

    let sql = `
      SELECT 
        a.id, 
        a.nome_completo, 
        a.genero, 
        a.numero_bi, 
        a.filiacao,
        a.curso_id,
        c.nome AS curso,
        c.area AS area,
        a.classe_id,
        cl.nome AS classe,
        a.periodo_id,
        p.nome AS periodo,
        a.turma_id,
        t.nome AS turma,
        a.ano_lectivo,
        a.contacto
      FROM alunos a
      LEFT JOIN cursos c ON a.curso_id = c.id
      LEFT JOIN turmas t ON a.turma_id = t.id
      LEFT JOIN classes cl ON a.classe_id = cl.id
      LEFT JOIN periodos p ON a.periodo_id = p.id
      WHERE 1=1
    `;

    const params = [];
    if (curso_id) { sql += " AND a.curso_id = ?"; params.push(curso_id); }
    if (turma_id) { sql += " AND a.turma_id = ?"; params.push(turma_id); }
    if (periodo_id) { sql += " AND a.periodo_id = ?"; params.push(periodo_id); }
    if (ano_lectivo) { sql += " AND a.ano_lectivo = ?"; params.push(ano_lectivo); }
    if (classe_id) { sql += " AND a.classe_id = ?"; params.push(classe_id); }

    sql += " ORDER BY a.nome_completo ASC";

    const [rows] = await pool.query(sql, params);
    res.json(rows);
  } catch (err) {
    console.error('Erro ao listar alunos:', err);
    res.status(500).json({ error: 'Erro ao listar alunos' });
  }
};

// BUSCAR UM ALUNO PELO ID
exports.buscarAlunoPorId = async (req, res) => {
  const { id } = req.params;
  try {
    const [rows] = await pool.query(`
      SELECT 
        a.id, 
        a.nome_completo, 
        a.genero, 
        a.numero_bi, 
        a.filiacao,
        a.curso_id,
        c.nome AS curso,
        c.area AS area,
        a.classe_id,
        cl.nome AS classe,
        a.periodo_id,
        p.nome AS periodo,
        a.turma_id,
        t.nome AS turma,
        a.ano_lectivo,
        a.contacto
      FROM alunos a
      LEFT JOIN cursos c ON a.curso_id = c.id
      LEFT JOIN turmas t ON a.turma_id = t.id
      LEFT JOIN classes cl ON a.classe_id = cl.id
      LEFT JOIN periodos p ON a.periodo_id = p.id
      WHERE a.id = ?
    `, [id]);

    if (rows.length === 0) return res.status(404).json({ error: 'Aluno não encontrado' });
    res.json(rows[0]);
  } catch (err) {
    console.error('Erro ao buscar aluno:', err);
    res.status(500).json({ error: 'Erro ao buscar aluno' });
  }
};

// CRIAR NOVO ALUNO (com limite de 45 por turma)
exports.criarAluno = async (req, res) => {
  const {
    nome_completo, genero, numero_bi, filiacao,
    curso_id, classe_id, periodo_id, turma_id,
    ano_lectivo, contacto
  } = req.body;

  try {
    // 🔒 Verificar se já existem 45 alunos na mesma combinação
    const [countRows] = await pool.query(`
      SELECT COUNT(*) AS total 
      FROM alunos 
      WHERE curso_id = ? 
        AND classe_id = ? 
        AND periodo_id = ? 
        AND turma_id = ? 
        AND ano_lectivo = ?
    `, [curso_id, classe_id, periodo_id, turma_id, ano_lectivo]);

    if (countRows[0].total >= 45) {
      return res.status(400).json({
        error: 'Turma cheia — limite de 45 alunos atingido para este curso, classe, período e ano lectivo.'
      });
    }

    // Inserir novo aluno
    const [result] = await pool.query(`
      INSERT INTO alunos 
      (nome_completo, genero, numero_bi, filiacao, curso_id, classe_id, periodo_id, turma_id, ano_lectivo, contacto)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `, [nome_completo, genero, numero_bi, filiacao, curso_id, classe_id, periodo_id, turma_id, ano_lectivo, contacto]);

    const novoAlunoId = result.insertId;
    const [novoAluno] = await pool.query(`
      SELECT 
        a.id, 
        a.nome_completo, 
        a.genero, 
        a.numero_bi, 
        a.filiacao,
        a.curso_id,
        c.nome AS curso,
        c.area AS area,
        a.classe_id,
        cl.nome AS classe,
        a.periodo_id,
        p.nome AS periodo,
        a.turma_id,
        t.nome AS turma,
        a.ano_lectivo,
        a.contacto
      FROM alunos a
      LEFT JOIN cursos c ON a.curso_id = c.id
      LEFT JOIN turmas t ON a.turma_id = t.id
      LEFT JOIN classes cl ON a.classe_id = cl.id
      LEFT JOIN periodos p ON a.periodo_id = p.id
      WHERE a.id = ?
    `, [novoAlunoId]);

    res.status(201).json(novoAluno[0]);
  } catch (err) {
    console.error('Erro ao criar aluno:', err);
    res.status(500).json({ error: 'Erro ao criar aluno' });
  }
};

// ATUALIZAR ALUNO (também com verificação do limite)
exports.atualizarAluno = async (req, res) => {
  const { id } = req.params;
  const {
    nome_completo, genero, numero_bi, filiacao,
    curso_id, classe_id, periodo_id, turma_id,
    ano_lectivo, contacto
  } = req.body;

  try {
    // 🔍 Verificar se a nova combinação de turma já atingiu o limite de 45 alunos
    const [countRows] = await pool.query(`
      SELECT COUNT(*) AS total 
      FROM alunos 
      WHERE curso_id = ? 
        AND classe_id = ? 
        AND periodo_id = ? 
        AND turma_id = ? 
        AND ano_lectivo = ?
        AND id != ?
    `, [curso_id, classe_id, periodo_id, turma_id, ano_lectivo, id]);

    if (countRows[0].total >= 45) {
      return res.status(400).json({
        error: 'Turma cheia — não é possível mover o aluno, pois já existem 45 alunos nesta turma.'
      });
    }

    // Atualizar aluno
    await pool.query(`
      UPDATE alunos SET
        nome_completo = ?, genero = ?, numero_bi = ?, filiacao = ?,
        curso_id = ?, classe_id = ?, periodo_id = ?, turma_id = ?, ano_lectivo = ?, contacto = ?
      WHERE id = ?
    `, [nome_completo, genero, numero_bi, filiacao, curso_id, classe_id, periodo_id, turma_id, ano_lectivo, contacto, id]);

    const [alunoAtualizado] = await pool.query(`
      SELECT 
        a.id, 
        a.nome_completo, 
        a.genero, 
        a.numero_bi, 
        a.filiacao,
        a.curso_id,
        c.nome AS curso,
        c.area AS area,
        a.classe_id,
        cl.nome AS classe,
        a.periodo_id,
        p.nome AS periodo,
        a.turma_id,
        t.nome AS turma,
        a.ano_lectivo,
        a.contacto
      FROM alunos a
      LEFT JOIN cursos c ON a.curso_id = c.id
      LEFT JOIN turmas t ON a.turma_id = t.id
      LEFT JOIN classes cl ON a.classe_id = cl.id
      LEFT JOIN periodos p ON a.periodo_id = p.id
      WHERE a.id = ?
    `, [id]);

    res.json(alunoAtualizado[0]);
  } catch (err) {
    console.error('Erro ao atualizar aluno:', err);
    res.status(500).json({ error: 'Erro ao atualizar aluno' });
  }
};

// EXCLUIR ALUNO
exports.excluirAluno = async (req, res) => {
  const { id } = req.params;
  try {
    await pool.query(`DELETE FROM alunos WHERE id = ?`, [id]);
    res.json({ msg: 'Aluno excluído com sucesso' });
  } catch (err) {
    console.error('Erro ao excluir aluno:', err);
    res.status(500).json({ error: 'Erro ao excluir aluno' });
  }
};

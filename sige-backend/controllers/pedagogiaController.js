const db = require("../config/db");

// --- RELATÓRIO DE ALUNOS ---
async function relatorioAlunos(req, res) {
  try {
    const { turma_id, curso_id, classe_id, periodo_id, genero, ano_lectivo } = req.query;

    let sql = `
      SELECT t.nome AS turma, COUNT(a.id) AS total
      FROM alunos a
      JOIN turmas t ON a.turma_id = t.id
      LEFT JOIN cursos c ON a.curso_id = c.id
      LEFT JOIN classes cl ON a.classe_id = cl.id
      LEFT JOIN periodos p ON a.periodo_id = p.id
      WHERE 1=1
    `;
    const params = [];
    if (turma_id) sql += " AND a.turma_id=?", params.push(turma_id);
    if (curso_id) sql += " AND a.curso_id=?", params.push(curso_id);
    if (classe_id) sql += " AND a.classe_id=?", params.push(classe_id);
    if (periodo_id) sql += " AND a.periodo_id=?", params.push(periodo_id);
    if (genero) sql += " AND a.genero=?", params.push(genero);
    if (ano_lectivo) sql += " AND a.ano_lectivo=?", params.push(ano_lectivo);

    sql += " GROUP BY t.nome ORDER BY t.nome";

    const [porTurma] = await db.query(sql, params);
    const total = porTurma.reduce((s, t) => s + Number(t.total || 0), 0);

    res.json({ total, porTurma });
  } catch (err) {
    console.error("Erro relatorioAlunos:", err);
    res.status(500).json({ message: "Erro ao gerar relatório de alunos" });
  }
}

// --- RELATÓRIO DE PAGAMENTOS ---
async function relatorioPagamentos(req, res) {
  try {
    const { tipo, estado, forma_de_pagamento, data_inicio, data_fim } = req.query;

    let sql = `
      SELECT p.*, a.nome_completo AS aluno_nome
      FROM pagamentos p
      JOIN alunos a ON a.id = p.aluno_id
      WHERE 1=1
    `;
    const params = [];
    if (tipo) sql += " AND p.tipo=?", params.push(tipo);
    if (estado) sql += " AND p.estado=?", params.push(estado);
    if (forma_de_pagamento) sql += " AND p.forma_de_pagamento=?", params.push(forma_de_pagamento);
    if (data_inicio && data_fim) {
      sql += " AND p.data_pagamento BETWEEN ? AND ?";
      params.push(data_inicio, data_fim);
    }

    const [lista] = await db.query(sql, params);
    const total_valor = lista.reduce((s, x) => s + Number(x.valor_total || 0), 0);
    const total_pago = lista.reduce((s, x) => s + Number(x.valor_pago || 0), 0);
    const total_pendente = total_valor - total_pago;

    res.json({ lista, total_valor, total_pago, total_pendente });
  } catch (err) {
    console.error("Erro relatorioPagamentos:", err);
    res.status(500).json({ message: "Erro ao gerar relatório de pagamentos" });
  }
}

// --- RELATÓRIO DE PROFESSORES ---
async function relatorioProfessores(req, res) {
  try {
    const { turma_id, curso_id, classe_id, periodo_id, ano_lectivo } = req.query;
    let sql = `
      SELECT 
        pl.id,
        prof.nome AS professor_nome,
        d.nome AS disciplina_nome,
        t.nome AS turma_nome,
        c.nome AS curso_nome,
        cl.nome AS classe_nome,
        p.nome AS periodo_nome,
        pl.ano_lectivo
      FROM plano_lectivo pl
      JOIN professores prof ON prof.id = pl.professor_id
      JOIN disciplinas d ON d.id = pl.disciplina_id
      JOIN turmas t ON t.id = pl.turma_id
      JOIN cursos c ON c.id = pl.curso_id
      JOIN classes cl ON cl.id = pl.classe_id
      JOIN periodos p ON p.id = pl.periodo_id
      WHERE 1=1
    `;
    const params = [];
    if (turma_id) sql += " AND pl.turma_id=?", params.push(turma_id);
    if (curso_id) sql += " AND pl.curso_id=?", params.push(curso_id);
    if (classe_id) sql += " AND pl.classe_id=?", params.push(classe_id);
    if (periodo_id) sql += " AND pl.periodo_id=?", params.push(periodo_id);
    if (ano_lectivo) sql += " AND pl.ano_lectivo=?", params.push(ano_lectivo);

    const [rows] = await db.query(sql, params);
    res.json(rows);
  } catch (err) {
    console.error("Erro relatorioProfessores:", err);
    res.status(500).json({ message: "Erro ao gerar relatório de professores" });
  }
}

// --- RELATÓRIO DE PAUTAS ---
async function relatorioPautas(req, res) {
  try {
    const { turma_id, curso_id, classe, periodo_id, ano_lectivo } = req.query;

    const [disciplinas] = await db.query(`
      SELECT DISTINCT d.id, d.nome
      FROM notas n
      JOIN disciplinas d ON d.id = n.disciplina_id
      JOIN alunos a ON a.id = n.aluno_id
      WHERE (a.turma_id=? OR ? IS NULL)
        AND (n.curso_id=? OR ? IS NULL)
        AND (n.classe=? OR ? IS NULL)
        AND (n.periodo_id=? OR ? IS NULL)
        AND (n.ano_lectivo=? OR ? IS NULL)
    `, [turma_id, turma_id, curso_id, curso_id, classe, classe, periodo_id, periodo_id, ano_lectivo, ano_lectivo]);

    const [notas] = await db.query(`
      SELECT 
        n.aluno_id, a.nome_completo, a.genero,
        n.disciplina_id, n.trimestre,
        n.MAC, n.NPP, n.NPT, n.MT
      FROM notas n
      JOIN alunos a ON a.id = n.aluno_id
      WHERE (a.turma_id=? OR ? IS NULL)
        AND (n.curso_id=? OR ? IS NULL)
        AND (n.classe=? OR ? IS NULL)
        AND (n.periodo_id=? OR ? IS NULL)
        AND (n.ano_lectivo=? OR ? IS NULL)
    `, [turma_id, turma_id, curso_id, curso_id, classe, classe, periodo_id, periodo_id, ano_lectivo, ano_lectivo]);

    res.json({ disciplinas, notas });
  } catch (err) {
    console.error("Erro relatorioPautas:", err);
    res.status(500).json({ message: "Erro ao gerar relatório de pautas" });
  }
}

// --- FUNÇÕES DE APOIO ---
async function getProfessoresPorFiltros(filtros) {
  const { turma_id, curso_id, classe_id, periodo_id, ano_lectivo } = filtros;
  let sql = `
    SELECT 
      pl.id,
      prof.nome AS professor_nome,
      d.nome AS disciplina_nome,
      t.nome AS turma_nome,
      c.nome AS curso_nome,
      cl.nome AS classe_nome,
      p.nome AS periodo_nome,
      pl.ano_lectivo
    FROM plano_lectivo pl
    JOIN professores prof ON prof.id = pl.professor_id
    JOIN disciplinas d ON d.id = pl.disciplina_id
    JOIN turmas t ON t.id = pl.turma_id
    JOIN cursos c ON c.id = pl.curso_id
    JOIN classes cl ON cl.id = pl.classe_id
    JOIN periodos p ON p.id = pl.periodo_id
    WHERE 1=1
  `;
  const params = [];
  if (turma_id) sql += " AND pl.turma_id=?", params.push(turma_id);
  if (curso_id) sql += " AND pl.curso_id=?", params.push(curso_id);
  if (classe_id) sql += " AND pl.classe_id=?", params.push(classe_id);
  if (periodo_id) sql += " AND pl.periodo_id=?", params.push(periodo_id);
  if (ano_lectivo) sql += " AND pl.ano_lectivo=?", params.push(ano_lectivo);

  const [rows] = await db.query(sql, params);
  return rows;
}

async function getPautasPorFiltros(filtros) {
  const { turma_id, curso_id, classe, periodo_id, ano_lectivo } = filtros;
  const [disciplinas] = await db.query(`
    SELECT DISTINCT d.id, d.nome
    FROM notas n
    JOIN disciplinas d ON d.id = n.disciplina_id
    JOIN alunos a ON a.id = n.aluno_id
    WHERE (a.turma_id=? OR ? IS NULL)
      AND (n.curso_id=? OR ? IS NULL)
      AND (n.classe=? OR ? IS NULL)
      AND (n.periodo_id=? OR ? IS NULL)
      AND (n.ano_lectivo=? OR ? IS NULL)
  `, [turma_id, turma_id, curso_id, curso_id, classe, classe, periodo_id, periodo_id, ano_lectivo, ano_lectivo]);

  const [notas] = await db.query(`
    SELECT 
      n.aluno_id, a.nome_completo, a.genero,
      n.disciplina_id, n.trimestre,
      n.MAC, n.NPP, n.NPT, n.MT
    FROM notas n
    JOIN alunos a ON a.id = n.aluno_id
    WHERE (a.turma_id=? OR ? IS NULL)
      AND (n.curso_id=? OR ? IS NULL)
      AND (n.classe=? OR ? IS NULL)
      AND (n.periodo_id=? OR ? IS NULL)
      AND (n.ano_lectivo=? OR ? IS NULL)
  `, [turma_id, turma_id, curso_id, curso_id, classe, classe, periodo_id, periodo_id, ano_lectivo, ano_lectivo]);

  return { disciplinas, notas };
}

// --- EXPORTAÇÃO FINAL CORRETA ---
module.exports = {
  relatorioProfessores,
  relatorioPautas,
  relatorioAlunos,
  relatorioPagamentos,
  getProfessoresPorFiltros,
  getPautasPorFiltros,
};

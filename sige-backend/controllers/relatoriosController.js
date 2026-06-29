const db = require("../config/db");

/* ==========================================================
   RELATÓRIO DE ALUNOS COM FILTROS
========================================================== */
exports.relatorioAlunos = async (req, res) => {
  try {
    const {
      turma_id,
      curso_id,
      classe_id,
      periodo_id,
      genero,
      ano_lectivo,
    } = req.query;

    let where = [];
    let params = [];

    if (turma_id) {
      where.push("alunos.turma_id = ?");
      params.push(turma_id);
    }
    if (curso_id) {
      where.push("alunos.curso_id = ?");
      params.push(curso_id);
    }
    if (classe_id) {
      where.push("alunos.classe_id = ?");
      params.push(classe_id);
    }
    if (periodo_id) {
      where.push("alunos.periodo_id = ?");
      params.push(periodo_id);
    }
    if (genero) {
      where.push("alunos.genero = ?");
      params.push(genero);
    }
    if (ano_lectivo) {
      where.push("alunos.ano_lectivo = ?");
      params.push(ano_lectivo);
    }

    const whereClause = where.length > 0 ? `WHERE ${where.join(" AND ")}` : "";

    // Total de alunos
    const [totalAlunos] = await db.query(
      `SELECT COUNT(*) AS total FROM alunos ${whereClause}`,
      params
    );

    // Total por turma
    const [porTurma] = await db.query(
      `SELECT turmas.nome AS turma, COUNT(alunos.id) AS total
       FROM alunos
       JOIN turmas ON alunos.turma_id = turmas.id
       ${whereClause}
       GROUP BY turmas.nome`,
      params
    );

    res.json({
      total: totalAlunos[0]?.total || 0,
      porTurma,
    });
  } catch (err) {
    console.error("Erro no relatório de alunos:", err);
    res.status(500).json({ error: "Erro ao gerar relatório de alunos" });
  }
};

/* ==========================================================
   RELATÓRIO DE PAGAMENTOS COM FILTROS
========================================================== */
exports.relatorioPagamentos = async (req, res) => {
  try {
    const {
      tipo,
      estado,
      forma_de_pagamento,
      data_inicio,
      data_fim,
    } = req.query;

    let where = [];
    let params = [];

    if (tipo) {
      where.push("tipo = ?");
      params.push(tipo);
    }
    if (estado) {
      where.push("estado = ?");
      params.push(estado);
    }
    if (forma_de_pagamento) {
      where.push("forma_de_pagamento = ?");
      params.push(forma_de_pagamento);
    }
    if (data_inicio) {
      where.push("data_hora_pagamento >= ?");
      params.push(data_inicio);
    }
    if (data_fim) {
      where.push("data_hora_pagamento <= ?");
      params.push(data_fim + " 23:59:59");
    }

    const whereClause = where.length > 0 ? `WHERE ${where.join(" AND ")}` : "";

    // Lista de pagamentos filtrados
    const [lista] = await db.query(
      `SELECT * FROM pagamentos ${whereClause} ORDER BY data_hora_pagamento DESC`,
      params
    );

    // Totais
    const [totais] = await db.query(
      `SELECT 
         SUM(valor) AS total_valor,
         SUM(pago) AS total_pago,
         SUM(CASE WHEN estado='pendente' THEN valor-pago ELSE 0 END) AS total_pendente
       FROM pagamentos
       ${whereClause}`,
      params
    );

    res.json({
      lista,
      total_valor: Number(totais[0]?.total_valor) || 0,
      total_pago: Number(totais[0]?.total_pago) || 0,
      total_pendente: Number(totais[0]?.total_pendente) || 0,
    });
  } catch (err) {
    console.error("Erro no relatório de pagamentos:", err);
    res.status(500).json({ error: "Erro ao gerar relatório de pagamentos" });
  }
};

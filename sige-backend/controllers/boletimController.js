// controllers/boletimController.js
const pool = require("../config/db");

// ============================
// GERAR BOLETIM FILTRADO
// ============================
exports.gerarBoletim = async (req, res) => {
  try {
    const { curso_id, turma_id, classe_id, periodo_id, ano_lectivo, aluno_id, trimestre } = req.query;

    if (!curso_id || !turma_id || !classe_id || !periodo_id || !ano_lectivo)
      return res.status(400).json({ msg: "Faltam parâmetros de filtro." });

    let sql = `
      SELECT 
        a.id AS aluno_id,
        a.nome_completo,
        c.nome AS curso,
        t.nome AS turma,
        cl.nome AS classe,
        p.nome AS periodo,
        a.ano_lectivo,
        d.nome AS disciplina,
        n.mac,
        n.npp,
        n.npt,
        n.mt,
        n.trimestre
      FROM notas n
      JOIN alunos a ON n.aluno_id = a.id
      JOIN disciplinas d ON n.disciplina_id = d.id
      JOIN cursos c ON a.curso_id = c.id
      JOIN turmas t ON a.turma_id = t.id
      JOIN classes cl ON a.classe_id = cl.id
      JOIN periodos p ON a.periodo_id = p.id
      WHERE a.curso_id = ? 
        AND a.turma_id = ?
        AND a.classe_id = ?
        AND a.periodo_id = ?
        AND a.ano_lectivo = ?
    `;

    const params = [curso_id, turma_id, classe_id, periodo_id, ano_lectivo];

    if (aluno_id) {
      sql += " AND a.id = ?";
      params.push(aluno_id);
    }

    if (trimestre) {
      sql += " AND n.trimestre = ?";
      params.push(trimestre);
    }

    sql += " ORDER BY a.nome_completo, d.nome";

    const [rows] = await pool.query(sql, params);

    if (rows.length === 0) return res.json([]);

    // Organiza por aluno
    const boletim = {};
    for (const r of rows) {
      if (!boletim[r.aluno_id]) {
        boletim[r.aluno_id] = {
          aluno_id: r.aluno_id,
          nome_completo: r.nome_completo,
          curso: r.curso,
          turma: r.turma,
          classe: r.classe,
          periodo: r.periodo,
          ano_lectivo: r.ano_lectivo,
          notas: [],
        };
      }
      boletim[r.aluno_id].notas.push({
        disciplina: r.disciplina,
        mac: r.mac,
        npp: r.npp,
        npt: r.npt,
        mt: r.mt,
        trimestre: r.trimestre,
      });
    }

    res.json(Object.values(boletim));
  } catch (err) {
    console.error("Erro ao gerar boletim:", err);
    res.status(500).json({ msg: "Erro interno ao gerar boletim." });
  }
};

// controllers/pagamentosController.js
const pool = require('../config/db');

// ==========================================================
// LISTAS OFICIAIS DE VALORES VÁLIDOS
// ==========================================================
const tiposPermitidos = [
  'Matrícula',
  'Mensalidade',
  'Bata',
  'Túnica',
  'Confirmação',
  'Cartão de propina',
  'Cartão de estudante',
  'Folhas de prova',
  'Exames práticos'
];

const formasPermitidas = ['tpa', 'transferência IBAN', 'express'];

// ==========================================================
// LISTAR PAGAMENTOS  (com contacto e nº do BI do aluno)
// ==========================================================
exports.listarPagamentos = async (req, res) => {
  try {
    const { bi, dataInicio, dataFim } = req.query; // 🔍 filtros opcionais

    let sql = `
      SELECT 
        p.id,
        p.aluno_id,
        a.nome_completo AS aluno,
        a.numero_bi,
        a.contacto AS telefone,
        p.tipo,
        p.valor,
        p.mes,
        p.pago,
        p.forma_de_pagamento,
        CASE 
          WHEN p.valor = p.pago THEN 'regularizado'
          WHEN p.tipo='Mensalidade' 
               AND p.pago < p.valor 
               AND DAY(CURDATE()) > 10 
               AND MONTH(CURDATE()) = MONTH(STR_TO_DATE(p.mes,'%M')) THEN 'em atraso'
          ELSE 'pendente'
        END AS estado,
        p.data_hora_pagamento
      FROM pagamentos p
      LEFT JOIN alunos a ON p.aluno_id = a.id
    `;

    const conditions = [];
    const params = [];

    if (bi) {
      conditions.push(`a.numero_bi LIKE ?`);
      params.push(`%${bi}%`);
    }

    if (dataInicio) {
      conditions.push(`p.data_hora_pagamento >= ?`);
      params.push(dataInicio);
    }

    if (dataFim) {
      conditions.push(`p.data_hora_pagamento <= ?`);
      params.push(dataFim);
    }

    if (conditions.length > 0) {
      sql += ` WHERE ` + conditions.join(" AND ");
    }

    sql += ` ORDER BY p.data_hora_pagamento DESC`;

    const [rows] = await pool.query(sql, params);
    res.json(rows);
  } catch (err) {
    console.error("❌ Erro ao buscar pagamentos:", err);
    res.status(500).json({ msg: 'Erro ao buscar pagamentos', erro: err.message });
  }
};

// ==========================================================
// FUNÇÃO AUXILIAR: Calcular valor automático conforme tipo e área
// ==========================================================
async function calcularValor(tipo, aluno_id) {
  let valor = 0;
  if (!aluno_id) return valor;

  const [dados] = await pool.query(`
    SELECT c.area
    FROM alunos a
    LEFT JOIN cursos c ON a.curso_id = c.id
    WHERE a.id = ?
  `, [aluno_id]);

  const area = dados[0]?.area?.trim() || "";

  switch (tipo) {
    case "Matrícula": valor = 9500; break;
    case "Mensalidade":
      if (area === "Saúde") valor = 15000;
      else if (["Industriais", "Administração e serviços"].includes(area)) valor = 13500;
      else valor = 13500;
      break;
    case "Bata": valor = 21500; break;
    case "Túnica": valor = 28500; break;
    case "Confirmação": valor = 12500; break;
    case "Cartão de propina":
    case "Cartão de estudante": valor = 3500; break;
    case "Folhas de prova": valor = 150; break;
    case "Exames práticos": valor = 2000; break;
  }

  return valor;
}

// ==========================================================
// CRIAR PAGAMENTO
// ==========================================================
exports.criarPagamento = async (req, res) => {
  try {
    const { tipo, aluno_id, valor, mes, pago, data_hora_pagamento, forma_de_pagamento } = req.body;

    if (!tipo || !aluno_id || !mes) {
      return res.status(400).json({ msg: 'Campos obrigatórios ausentes: tipo, aluno_id e mês são exigidos.' });
    }

    if (!tiposPermitidos.includes(tipo)) {
      return res.status(400).json({ msg: `Tipo de pagamento inválido: '${tipo}'.` });
    }

    if (!formasPermitidas.includes(forma_de_pagamento)) {
      return res.status(400).json({ msg: `Forma de pagamento inválida: '${forma_de_pagamento}'.` });
    }

    let valorFinal = Number(valor);
    if (!valorFinal || valorFinal <= 0) {
      valorFinal = await calcularValor(tipo, aluno_id);
    }

    const pagoFinal = Number(pago) || 0;

    let estado = 'pendente';
    if (pagoFinal >= valorFinal) estado = 'regularizado';
    else if (tipo === 'Mensalidade') {
      const hoje = new Date();
      const mesPagamento = new Date(`1 ${mes} ${hoje.getFullYear()}`);
      if (hoje > new Date(mesPagamento.getFullYear(), mesPagamento.getMonth(), 10) && pagoFinal < valorFinal) {
        estado = 'em atraso';
      }
    }

    const [result] = await pool.query(`
      INSERT INTO pagamentos 
        (tipo, aluno_id, valor, mes, pago, estado, forma_de_pagamento, data_hora_pagamento)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `, [tipo, aluno_id, valorFinal, mes, pagoFinal, estado, forma_de_pagamento, data_hora_pagamento || new Date()]);

    res.json({ msg: '✅ Pagamento registrado com sucesso', id: result.insertId, valorFinal });
  } catch (err) {
    console.error("❌ Erro ao criar pagamento:", err);
    res.status(500).json({ msg: 'Erro ao criar pagamento', erro: err.message });
  }
};

// ==========================================================
// ATUALIZAR PAGAMENTO
// ==========================================================
exports.atualizarPagamento = async (req, res) => {
  try {
    const { id } = req.params;
    const { tipo, aluno_id, valor, mes, pago, forma_de_pagamento } = req.body;

    if (tipo && !tiposPermitidos.includes(tipo)) {
      return res.status(400).json({ msg: `Tipo de pagamento inválido: '${tipo}'.` });
    }

    if (forma_de_pagamento && !formasPermitidas.includes(forma_de_pagamento)) {
      return res.status(400).json({ msg: `Forma de pagamento inválida: '${forma_de_pagamento}'.` });
    }

    let valorFinal = Number(valor);
    if (!valorFinal || valorFinal <= 0) {
      valorFinal = await calcularValor(tipo, aluno_id);
    }

    const pagoFinal = Number(pago) || 0;

    let estado = 'pendente';
    if (pagoFinal >= valorFinal) estado = 'regularizado';
    else if (tipo === 'Mensalidade') {
      const hoje = new Date();
      const mesPagamento = new Date(`1 ${mes} ${hoje.getFullYear()}`);
      if (hoje > new Date(mesPagamento.getFullYear(), mesPagamento.getMonth(), 10) && pagoFinal < valorFinal) {
        estado = 'em atraso';
      }
    }

    const [result] = await pool.query(`
      UPDATE pagamentos
      SET tipo=?, aluno_id=?, valor=?, mes=?, pago=?, estado=?, forma_de_pagamento=?
      WHERE id=?
    `, [tipo, aluno_id, valorFinal, mes, pagoFinal, estado, forma_de_pagamento, id]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ msg: 'Pagamento não encontrado.' });
    }

    res.json({ msg: '✅ Pagamento atualizado com sucesso.', valorFinal });
  } catch (err) {
    console.error("❌ Erro ao atualizar pagamento:", err);
    res.status(500).json({ msg: 'Erro ao atualizar pagamento', erro: err.message });
  }
};

// ==========================================================
// REGISTRAR MENSALIDADES AUTOMÁTICAS EM ATRASO
// ==========================================================
exports.registrarMensalidadesPendentes = async () => {
  try {
    const hoje = new Date();
    const diaAtual = hoje.getDate();
    if (diaAtual < 10) return; // só executa a partir do dia 10

    const anoAtual = hoje.getFullYear();
    const mesAtual = hoje.getMonth(); // 0-11

    // Buscar alunos matriculados no ano corrente
    const [alunos] = await pool.query(`
      SELECT id, curso_id
      FROM alunos
      WHERE ano_lectivo = ?
    `, [anoAtual]);

    if (!alunos.length) return;

    const meses = [
      "Janeiro","Fevereiro","Março","Abril","Maio","Junho",
      "Julho","Agosto","Setembro","Outubro","Novembro","Dezembro"
    ];
    const mesNome = meses[mesAtual];

    for (const aluno of alunos) {
      // Verifica se já existe pagamento de mensalidade do mês
      const [pagamentosExistentes] = await pool.query(`
        SELECT id FROM pagamentos
        WHERE aluno_id = ? AND tipo='Mensalidade' AND mes=?
      `, [aluno.id, mesNome]);

      if (!pagamentosExistentes.length) {
        const valor = await calcularValor('Mensalidade', aluno.id);

        await pool.query(`
          INSERT INTO pagamentos 
            (tipo, aluno_id, valor, mes, pago, estado, forma_de_pagamento, data_hora_pagamento)
          VALUES ('Mensalidade', ?, ?, ?, 0, 'em atraso', 'tpa', NOW())
        `, [aluno.id, valor, mesNome]);

        console.log(`✅ Mensalidade automática registrada para aluno ${aluno.id} - ${mesNome}`);
      }
    }
  } catch (err) {
    console.error("❌ Erro ao registrar mensalidades pendentes:", err);
  }
};

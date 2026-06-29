// seed.js
const pool = require('./config/db');

async function seedAlunos() {
  const alunos = [];
  const nomesMasculinos = ['Lucas', 'Tiago', 'Ricardo', 'Bruno', 'Hugo', 'Nuno', 'Vítor', 'Fernando', 'Dinis', 'Marcelo'];
const nomesFemininos = ['Inês', 'Cláudia', 'Tatiana', 'Vanessa', 'Raquel', 'Daniela', 'Lara', 'Cátia', 'Marta', 'Sara'];
const apelidos = ['Mendes', 'Lopes', 'Ribeiro', 'Cardoso', 'Nogueira', 'Barros', 'Sousa', 'Teixeira', 'Figueiredo', 'Cunha'];

  // IDs reais do banco
  const curso_id = 13;    // Informática
  const classe_id = 4;    // Classe 10ª
  const periodo_id = 5;   // Manhã
  const turma_id = 5;     // Turma A
  const ano_lectivo = '2025';

  for (let i = 1; i <= 45; i++) {
    const genero = Math.random() > 0.5 ? 'Masculino' : 'Feminino';
    const nomeBase = genero === 'Masculino'
      ? nomesMasculinos[Math.floor(Math.random() * nomesMasculinos.length)]
      : nomesFemininos[Math.floor(Math.random() * nomesFemininos.length)];
    const apelido = apelidos[Math.floor(Math.random() * apelidos.length)];
    const nomeCompleto = `${nomeBase} ${apelido}`;
    const numero_bi = `BI${String(i).padStart(4, '0')}WXY`;
    const filiacao = genero === 'Masculino'
      ? `Filho de ${apelidos[Math.floor(Math.random() * apelidos.length)]} e ${apelidos[Math.floor(Math.random() * apelidos.length)]}`
      : `Filha de ${apelidos[Math.floor(Math.random() * apelidos.length)]} e ${apelidos[Math.floor(Math.random() * apelidos.length)]}`;
    const contacto = `923${Math.floor(100000 + Math.random() * 899999)}`;

    alunos.push([
      nomeCompleto,
      genero,
      numero_bi,
      filiacao,
      curso_id,
      classe_id,
      periodo_id,
      turma_id,
      ano_lectivo,
      contacto
    ]);
  }

  try {
    const connection = await pool.getConnection();

    console.log('📦 Inserindo 45 alunos (sem apagar dados existentes)...');
    const sql = `
      INSERT INTO alunos (
        nome_completo,
        genero,
        numero_bi,
        filiacao,
        curso_id,
        classe_id,
        periodo_id,
        turma_id,
        ano_lectivo,
        contacto
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;

    for (const aluno of alunos) {
      await connection.query(sql, aluno);
    }

    console.log('✅ 45 alunos de Informática (Turma A, Manhã, 2025) adicionados com sucesso!');
    connection.release();
    process.exit(0);
  } catch (error) {
    console.error('❌ Erro ao inserir alunos:', error);
    process.exit(1);
  }
}

seedAlunos();

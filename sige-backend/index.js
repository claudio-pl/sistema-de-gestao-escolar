// index.js
const express = require('express');
const cors = require('cors');
require('dotenv').config();
const cron = require('node-cron');
const path = require('path');
const axios = require('axios');


// Rotas
const authRoutes = require('./routes/auth');
const alunosRoutes = require('./routes/alunos');
const pagamentosRoutes = require('./routes/pagamentos');
const relatoriosRoutes = require('./routes/relatorios');
const notasRoutes = require('./routes/notas');
const disciplinasRoutes = require('./routes/disciplinas');
const cursosRoutes = require('./routes/cursos');
const turmasRoutes = require('./routes/turmas');
const usuariosRoutes = require('./routes/usuarios');
const professoresRoutes = require('./routes/professores');
const classesRoutes = require('./routes/classes');
const periodosRoutes = require('./routes/periodos');
const planoLectivoRoutes = require('./routes/planoLectivo');
const pedagogiaRoutes = require('./routes/pedagogia');
const boletimRoutes = require("./routes/boletimRoutes");

const app = express();

// Middlewares globais

app.use(cors());
app.use(express.json());

// Prefixos de rotas

app.use('/api/auth', authRoutes);
app.use('/api/alunos', alunosRoutes);
app.use('/api/pagamentos', pagamentosRoutes);
app.use('/api/relatorios', relatoriosRoutes);
app.use('/api/notas', notasRoutes);
app.use('/api/disciplinas', disciplinasRoutes);
app.use('/api/cursos', cursosRoutes);
app.use('/api/turmas', turmasRoutes);
app.use('/api/usuarios', usuariosRoutes);
app.use('/api/professores', professoresRoutes);
app.use('/api/classes', classesRoutes);
app.use('/api/periodos', periodosRoutes);
app.use('/api/plano-lectivo', planoLectivoRoutes);
app.use('/api/pedagogia', pedagogiaRoutes);
app.use("/api/relatorios/pedagogia", pedagogiaRoutes);
app.use("/api/boletim", boletimRoutes);

// ======================
// 🛠 Middleware de erro global
// ======================
app.use((err, req, res, next) => {
  console.error("Erro capturado no middleware global:", err);
  res.status(500).json({ error: "Erro interno do servidor" });
});


// Servir os arquivos estáticos da pasta 'dist'
app.use(express.static(path.join(__dirname, 'dist')));

// Rota coringa: se não achar nenhuma rota da API, envia o index.html
app.get(/.*/, (req, res) => {
  res.sendFile(path.join(__dirname, 'dist', 'index.html'));
});


// ======================
// Tarefa automática mensal
// ======================
// Executa no dia 11 de cada mês às 02:00 da manhã
// (Verifica mensalidades e cria as em atraso automaticamente)
cron.schedule('0 2 11 * *', async () => {
  try {
    console.log('Executando rotina automática de mensalidades em atraso...');
    await axios.post('http://localhost:5000/api/pagamentos/registrar-mensalidades');
    console.log('Mensalidades em atraso registradas automaticamente.');
  } catch (err) {
    console.error('Erro ao executar rotina automática:', err.message);
  }
});


//  Inicialização do servidor

const PORT = process.env.PORT || 5000;
app.listen(PORT, "0.0.0.0", () => {
  console.log(`Servidor rodando em http://localhost:${PORT}`);
});

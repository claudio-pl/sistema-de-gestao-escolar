// routes/alunos.js
const express = require("express");
const router = express.Router();
const db = require("../config/db");
const {
  listarAlunos,
  criarAluno,
  atualizarAluno,
  excluirAluno
} = require("../controllers/alunosController");
const { verifyToken, authorizeRoles } = require("../middleware/authMiddleware");

// ================= CRUD ALUNOS =================

// Listar todos os alunos (acesso: administrativo_financeiro e professor)
router.get(
  "/",
  verifyToken,
  authorizeRoles("administrativo_financeiro", "professor", "direcao"),
  listarAlunos
);

// Criar novo aluno (somente administrativo_financeiro)
router.post(
  "/",
  verifyToken,
  authorizeRoles("administrativo_financeiro", "admin_sistema"),
  criarAluno
);

// Atualizar aluno por ID (somente administrativo_financeiro)
router.put(
  "/:id",
  verifyToken,
  authorizeRoles("administrativo_financeiro"),
  atualizarAluno
);

// Excluir aluno por ID (somente administrativo_financeiro)
router.delete(
  "/:id",
  verifyToken,
  authorizeRoles("administrativo_financeiro"),
  excluirAluno
);

// ================= FILTROS EXTRA (anos, classes, cursos, turmas, períodos) =================

// ✅ anos letivos distintos
router.get("/anos", verifyToken, async (req, res) => {
  try {
    const [rows] = await db.query(
      "SELECT DISTINCT ano_letivo FROM alunos ORDER BY ano_letivo DESC"
    );
    res.json(rows.map((r) => r.ano_letivo));
  } catch (err) {
    console.error("Erro ao buscar anos:", err);
    res.status(500).json({ error: "Erro ao buscar anos" });
  }
});

// ✅ classes distintas
router.get("/classes", verifyToken, async (req, res) => {
  try {
    const [rows] = await db.query(
      "SELECT DISTINCT classe FROM alunos ORDER BY classe"
    );
    res.json(rows.map((r) => r.classe));
  } catch (err) {
    console.error("Erro ao buscar classes:", err);
    res.status(500).json({ error: "Erro ao buscar classes" });
  }
});

// ✅ cursos distintos
router.get("/cursos", verifyToken, async (req, res) => {
  try {
    const [rows] = await db.query(
      "SELECT DISTINCT c.id, c.nome FROM alunos a JOIN cursos c ON a.curso_id = c.id"
    );
    res.json(rows);
  } catch (err) {
    console.error("Erro ao buscar cursos:", err);
    res.status(500).json({ error: "Erro ao buscar cursos" });
  }
});

// ✅ turmas distintas
router.get("/turmas", verifyToken, async (req, res) => {
  try {
    const [rows] = await db.query(
      "SELECT DISTINCT t.id, t.nome FROM alunos a JOIN turmas t ON a.turma_id = t.id"
    );
    res.json(rows);
  } catch (err) {
    console.error("Erro ao buscar turmas:", err);
    res.status(500).json({ error: "Erro ao buscar turmas" });
  }
});

// ✅ períodos distintos
router.get("/periodos", verifyToken, async (req, res) => {
  try {
    const [rows] = await db.query(
      "SELECT DISTINCT periodo FROM alunos ORDER BY periodo"
    );
    res.json(rows.map((r) => r.periodo));
  } catch (err) {
    console.error("Erro ao buscar períodos:", err);
    res.status(500).json({ error: "Erro ao buscar períodos" });
  }
});

module.exports = router;

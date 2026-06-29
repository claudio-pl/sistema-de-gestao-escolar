const express = require("express");
const router = express.Router();
const {
  relatorioAlunos,
  relatorioPagamentos,
  relatorioProfessores,
  relatorioPautas,
} = require("../controllers/pedagogiaController");

const { verifyToken, authorizeRoles } = require("../middleware/authMiddleware");

// --- RELATÓRIO DE ALUNOS ---
// Acesso: administrativo_financeiro ou professor
router.get(
  "/alunos",
  verifyToken,
  authorizeRoles("administrativo_financeiro", "professor","direcao"),
  relatorioAlunos
);

// --- RELATÓRIO DE PAGAMENTOS ---
// Acesso: administrativo_financeiro
router.get(
  "/pagamentos",
  verifyToken,
  authorizeRoles("administrativo_financeiro","direcao"),
  relatorioPagamentos
);

// --- RELATÓRIO DE PROFESSORES / PLANO LECTIVO ---
// Acesso: professor
router.get(
  "/professores",
  verifyToken,
  authorizeRoles("professor","administrativo_financeiro","direcao"),
  relatorioProfessores
);

// --- RELATÓRIO DE PAUTAS / NOTAS ---
// Acesso: professor
router.get(
  "/pautas",
  verifyToken,
  authorizeRoles("professor","administrativo_financeiro","direcao"),
  relatorioPautas
);

module.exports = router;

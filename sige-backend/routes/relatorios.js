const express = require("express");
const router = express.Router();
const {
  relatorioAlunos,
  relatorioPagamentos,
} = require("../controllers/relatoriosController");

const { verifyToken, authorizeRoles } = require("../middleware/authMiddleware");

// Relatório de Alunos com filtros
router.get(
  "/alunos",
  verifyToken,
  authorizeRoles("administrativo_financeiro", "direcao"),
  relatorioAlunos
);

// Relatório de Pagamentos com filtros
router.get(
  "/pagamentos",
  verifyToken,
  authorizeRoles("administrativo_financeiro", "direcao"),
  relatorioPagamentos
);

module.exports = router;

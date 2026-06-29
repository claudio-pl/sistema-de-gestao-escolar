const express = require("express");
const router = express.Router();
const {
  listarPeriodos,
  criarPeriodo,
  atualizarPeriodo,
  excluirPeriodo,
} = require("../controllers/periodosController");

const { verifyToken, authorizeRoles } = require("../middleware/authMiddleware");

// Rotas protegidas (admin e direção)
router.get("/", verifyToken, authorizeRoles("administrativo_financeiro","admin_sistema", "direcao", "professor"), listarPeriodos);
router.post("/", verifyToken, authorizeRoles("admin_sistema", "direcao"), criarPeriodo);
router.put("/:id", verifyToken, authorizeRoles("admin_sistema", "direcao"), atualizarPeriodo);
router.delete("/:id", verifyToken, authorizeRoles("admin_sistema", "direcao"), excluirPeriodo);

module.exports = router;

const express = require("express");
const router = express.Router();
const {
  listarClasses,
  criarClasse,
  atualizarClasse,
  excluirClasse,
} = require("../controllers/classesController");

const { verifyToken, authorizeRoles } = require("../middleware/authMiddleware");

// Rotas protegidas (admin e direção)
router.get("/", verifyToken, authorizeRoles("administrativo_financeiro","admin_sistema", "direcao", "professor"), listarClasses);
router.post("/", verifyToken, authorizeRoles("admin_sistema", "direcao"), criarClasse);
router.put("/:id", verifyToken, authorizeRoles("admin_sistema", "direcao"), atualizarClasse);
router.delete("/:id", verifyToken, authorizeRoles("admin_sistema", "direcao"), excluirClasse);

module.exports = router;

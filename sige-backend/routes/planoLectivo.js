const express = require("express");
const router = express.Router();
const { verifyToken, authorizeRoles } = require("../middleware/authMiddleware");
const {
  listarPlanoLectivo,
  listarPlanoProfessor,
  listarAlunosDoProfessor,
  criarPlanoLectivo,
  atualizarPlanoLectivo,
  excluirPlanoLectivo,
} = require("../controllers/planoLectivoController");

// Rotas para administradores
router.get("/", verifyToken, authorizeRoles("direcao", "admin_sistema"), listarPlanoLectivo);
router.post("/", verifyToken, authorizeRoles("direcao", "admin_sistema"), criarPlanoLectivo);
router.put("/:id", verifyToken, authorizeRoles("direcao", "admin_sistema"), atualizarPlanoLectivo);
router.delete("/:id", verifyToken, authorizeRoles("direcao", "admin_sistema"), excluirPlanoLectivo);

// Rotas específicas para professores
router.get("/me", verifyToken, authorizeRoles("professor"), listarPlanoProfessor);
router.get("/me/alunos", verifyToken, authorizeRoles("professor"), listarAlunosDoProfessor);

module.exports = router;

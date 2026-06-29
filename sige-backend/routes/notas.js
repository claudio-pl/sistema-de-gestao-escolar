const express = require("express"); 
const router = express.Router();
const { verifyToken, authorizeRoles } = require("../middleware/authMiddleware");
const {
  listarNotasAluno,
  listarNotasDoProfessor,
  listarNotasTurma, // ✅ importar a nova função
  lancarNota,
  atualizarNota,
  excluirNota,
} = require("../controllers/notasController");

// Rotas para professores
router.get("/me", verifyToken, authorizeRoles("professor"), listarNotasDoProfessor);
router.get("/aluno/:alunoId", verifyToken, authorizeRoles("professor"), listarNotasAluno);

// ============================
// NOVA ROTA: Listar notas de uma turma
// ============================
router.get("/turma", verifyToken, authorizeRoles("professor"), listarNotasTurma);

// Lançar, atualizar e excluir nota
router.post("/", verifyToken, authorizeRoles("professor"), lancarNota);
router.put("/:id", verifyToken, authorizeRoles("professor"), atualizarNota);
router.delete("/:id", verifyToken, authorizeRoles("professor"), excluirNota);

module.exports = router;

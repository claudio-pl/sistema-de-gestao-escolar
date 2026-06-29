const express = require("express");
const router = express.Router();
const professoresController = require("../controllers/professoresController");
const { verifyToken } = require("../middleware/authMiddleware");

router.get("/", verifyToken, professoresController.listarProfessores);
router.post("/", verifyToken, professoresController.criarProfessor);
router.put("/:id", verifyToken, professoresController.atualizarProfessor);
router.delete("/:id", verifyToken, professoresController.excluirProfessor);
router.get("/me", verifyToken, professoresController.obterProfessorAutenticado);
router.get("/me", verifyToken, professoresController.listarProfessores);
module.exports = router;

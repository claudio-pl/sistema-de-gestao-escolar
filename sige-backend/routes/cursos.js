// routes/cursos.js
const express = require("express");
const router = express.Router();
const {
  listarCursos,
  criarCurso,
  atualizarCurso,
  excluirCurso
} = require("../controllers/cursosController");

// ⚠️ SEM autenticação, apenas para testes
router.get("/", listarCursos);
router.post("/", criarCurso);
router.put("/:id", atualizarCurso);
router.delete("/:id", excluirCurso);

module.exports = router;

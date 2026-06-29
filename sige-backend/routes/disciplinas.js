const express = require('express');
const router = express.Router();
const {
  getDisciplinas, addDisciplina, updateDisciplina, deleteDisciplina
} = require('../controllers/disciplinasController');

router.get("/", getDisciplinas);
router.post("/", addDisciplina);
router.put("/:id", updateDisciplina);
router.delete("/:id", deleteDisciplina);

module.exports = router;
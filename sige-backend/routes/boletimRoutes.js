const express = require("express");
const router = express.Router();
const { gerarBoletim } = require("../controllers/boletimController");

// Nenhum middleware de autenticação (pois o backend de pagamentos não usa)
router.get("/", gerarBoletim);

module.exports = router;

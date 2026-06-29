// auth.js
const express = require('express');
const router = express.Router();
const { login, register, getUsuarioAutenticado } = require('../controllers/authController');
const { verifyToken } = require('../middleware/authMiddleware');

// Rota de login
router.post('/login', login);

// Rota de registro (opcional)
router.post('/register', register);

// Rota para obter usuário logado
router.get('/me', verifyToken, getUsuarioAutenticado);

module.exports = router;

const express = require('express');
const router = express.Router();
const usuariosController = require('../controllers/usuariosController');

// Rotas de gestão de usuários
router.get('/', usuariosController.getUsuarios);
router.post('/', usuariosController.addUsuario);
router.post('/login', usuariosController.loginUsuario);
router.put('/:id', usuariosController.updateUsuario);
router.delete('/:id', usuariosController.deleteUsuario);

module.exports = router;

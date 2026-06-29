// routes/pagamentosRoutes.js
const express = require('express');
const router = express.Router();
const {
  listarPagamentos,
  criarPagamento,
  atualizarPagamento,
  registrarMensalidadesPendentes
} = require('../controllers/pagamentosController');
const { verifyToken, authorizeRoles } = require('../middleware/authMiddleware');

/* ==========================================================
   ROTAS DE PAGAMENTOS
   ========================================================== */

// 📋 Listar todos os pagamentos
// Acesso permitido: administrativo_financeiro, direção
router.get(
  '/',
  verifyToken,
  authorizeRoles('administrativo_financeiro', 'direcao'),
  listarPagamentos
);

// ➕ Criar novo pagamento
// Acesso permitido: administrativo_financeiro
router.post(
  '/',
  verifyToken,
  authorizeRoles('administrativo_financeiro'),
  criarPagamento
);

// ✏️ Atualizar pagamento existente
// Acesso permitido: administrativo_financeiro
router.put(
  '/:id',
  verifyToken,
  authorizeRoles('administrativo_financeiro'),
  atualizarPagamento
);

// 🕒 Registrar mensalidades pendentes automaticamente
// Acesso permitido: administrativo_financeiro
// Pode ser chamado via cron job ou manualmente
router.post(
  '/registrar-mensalidades',
  verifyToken,
  authorizeRoles('administrativo_financeiro'),
  registrarMensalidadesPendentes
);

module.exports = router;

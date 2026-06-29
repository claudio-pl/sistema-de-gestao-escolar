// authController.js
const db = require('../config/db');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

// ============================
// REGISTRAR USUÁRIO
// ============================
exports.register = async (req, res) => {
  const { nome, email, senha, tipo, contacto } = req.body;

  if (!nome || !email || !senha || !tipo) {
    return res.status(400).json({ msg: 'Preencha todos os campos obrigatórios' });
  }

  try {
    // Verifica se o usuário já existe
    const [existing] = await db.query('SELECT id FROM usuarios WHERE email = ?', [email]);
    if (existing.length > 0) {
      return res.status(400).json({ msg: 'Usuário já existe com esse email' });
    }

    // Criptografa a senha
    const hashedSenha = await bcrypt.hash(senha, 10);

    // Inserir usuário
    const [result] = await db.query(
      'INSERT INTO usuarios (nome, email, senha, tipo, contacto) VALUES (?, ?, ?, ?, ?)',
      [nome, email, hashedSenha, tipo, contacto || null]
    );

    res.status(201).json({ msg: 'Usuário registrado com sucesso!', id: result.insertId });
  } catch (err) {
    console.error('Erro no registro:', err);
    res.status(500).json({ msg: 'Erro ao registrar usuário' });
  }
};

// ============================
// LOGIN
// ============================
exports.login = async (req, res) => {
  const { email, senha } = req.body;

  if (!email || !senha) {
    return res.status(400).json({ msg: 'Preencha todos os campos' });
  }

  try {
    const [results] = await db.query('SELECT * FROM usuarios WHERE email = ?', [email]);
    if (results.length === 0) {
      return res.status(400).json({ msg: 'Usuário não encontrado' });
    }

    const user = results[0];
    const match = await bcrypt.compare(senha, user.senha);
    if (!match) return res.status(400).json({ msg: 'Senha incorreta' });

    const token = jwt.sign(
      { id: user.id, tipo: user.tipo, nome: user.nome },
      process.env.JWT_SECRET,
      { expiresIn: '8h' }
    );

    res.json({ token, tipo: user.tipo, nome: user.nome });
  } catch (err) {
    console.error('Erro no login:', err);
    res.status(500).json({ msg: 'Erro no login' });
  }
};

// ============================
// OBTER USUÁRIO AUTENTICADO
// ============================
exports.getUsuarioAutenticado = async (req, res) => {
  try {
    const usuarioId = req.user.id;
    const [rows] = await db.query(
      'SELECT id, nome, email, tipo, contacto FROM usuarios WHERE id = ?',
      [usuarioId]
    );

    if (rows.length === 0) return res.status(404).json({ msg: 'Usuário não encontrado' });

    res.json(rows[0]);
  } catch (err) {
    console.error('Erro ao buscar usuário autenticado:', err);
    res.status(500).json({ msg: 'Erro ao buscar usuário autenticado' });
  }
};

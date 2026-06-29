const db = require('../config/db');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

exports.login = async (req, res) => {
  const { email, senha } = req.body;

  if (!email || !senha) {
    return res.status(400).json({ msg: 'Preencha todos os campos' });
  }

  try {
    const query = 'SELECT * FROM usuarios WHERE email = ?';
    const [results] = await db.query(query, [email]);

    if (results.length === 0) {
      return res.status(400).json({ msg: 'Usuário não encontrado' });
    }

    const user = results[0];
    const match = await bcrypt.compare(senha, user.senha);

    if (!match) {
      return res.status(400).json({ msg: 'Senha incorreta' });
    }

    const token = jwt.sign(
      { id: user.id, tipo: user.tipo, nome: user.nome },
      process.env.JWT_SECRET,
      { expiresIn: '8h' }
    );

    res.json({ token, tipo: user.tipo, nome: user.nome });
  } catch (err) {
    res.status(500).json({ msg: 'Erro no login', err });
  }
};

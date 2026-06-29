const jwt = require('jsonwebtoken');

const verifyToken = (req, res, next) => {
  const token = req.headers['authorization']?.split(' ')[1]; // Bearer TOKEN
  if (!token) return res.status(401).json({ msg: 'Acesso negado. Token ausente.' });

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded; // id, tipo, nome
    next();
  } catch (err) {
    return res.status(401).json({ msg: 'Token inválido.' });
  }
};

// Middleware para verificar tipo de usuário
const authorizeRoles = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.tipo)) {
      return res.status(403).json({ msg: 'Acesso negado. Permissão insuficiente.' });
    }
    next();
  };
};

module.exports = { verifyToken, authorizeRoles };

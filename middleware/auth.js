const jwt = require('jsonwebtoken');

function auth(required = true) {
  return (req, res, next) => {
    const token = req.cookies?.token;
    if (!token) {
      if (required) return res.status(401).json({ error: 'No autenticado' });
      req.user = null;
      return next();
    }
    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      req.user = decoded;
      next();
    } catch (err) {
      if (required) return res.status(401).json({ error: 'Token inválido' });
      req.user = null;
      next();
    }
  };
}

function requireRole(role) {
  return (req, res, next) => {
    if (!req.user) return res.status(401).json({ error: 'No autenticado' });
    if (req.user.rol !== role) return res.status(403).json({ error: 'No autorizado' });
    next();
  };
}

module.exports = { auth, requireRole };

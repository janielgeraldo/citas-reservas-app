const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { body, validationResult } = require('express-validator');
const pool = require('../db');
const { auth } = require('../middleware/auth');

const router = express.Router();

router.post('/register',
  body('nombre').trim().isLength({ min: 2 }).withMessage('Nombre muy corto'),
  body('correo').isEmail().withMessage('Correo inválido').normalizeEmail(),
  body('password').isStrongPassword({ minLength: 8, minSymbols: 0 }).withMessage('Contraseña débil (min 8, mayús/minús/número)'),
  body('rol').optional().isIn(['cliente','admin']).withMessage('Rol inválido'),
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    const { nombre, correo, password, rol } = req.body;
    try {
      const [existing] = await pool.query('SELECT id FROM usuarios WHERE correo = ?', [correo]);
      if (existing.length) return res.status(409).json({ error: 'Correo ya registrado' });

      const hash = await bcrypt.hash(password, 10);
      const [result] = await pool.query('INSERT INTO usuarios (nombre, correo, password_hash, rol) VALUES (?,?,?,?)', [nombre, correo, hash, rol || 'cliente']);
      res.status(201).json({ id: result.insertId, nombre, correo, rol: rol || 'cliente' });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: 'Error de servidor' });
    }
  }
);

router.post('/login',
  body('correo').isEmail().withMessage('Correo inválido').normalizeEmail(),
  body('password').isLength({ min: 1 }).withMessage('Contraseña requerida'),
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    const { correo, password } = req.body;
    try {
      const [rows] = await pool.query('SELECT id, nombre, correo, password_hash, rol FROM usuarios WHERE correo = ?', [correo]);
      if (!rows.length) return res.status(401).json({ error: 'Credenciales inválidas' });
      const user = rows[0];
      const match = await bcrypt.compare(password, user.password_hash);
      if (!match) return res.status(401).json({ error: 'Credenciales inválidas' });

      const token = jwt.sign({ id: user.id, nombre: user.nombre, correo: user.correo, rol: user.rol }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES || '2h' });
      const cookieSecure = (process.env.COOKIE_SECURE || 'false') === 'true';
      res.cookie('token', token, {
        httpOnly: true,
        secure: cookieSecure,
        sameSite: 'lax',
        maxAge: 1000 * 60 * 60 * 2
      });
      res.json({ message: 'Login exitoso', user: { id: user.id, nombre: user.nombre, correo: user.correo, rol: user.rol } });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: 'Error de servidor' });
    }
  }
);

router.post('/logout', (req, res) => {
  res.clearCookie('token');
  res.json({ message: 'Logout OK' });
});

router.get('/me', auth(false), (req, res) => {
  res.json({ user: req.user || null });
});

module.exports = router;

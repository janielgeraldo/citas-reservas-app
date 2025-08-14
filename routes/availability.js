const express = require('express');
const { body, query, validationResult } = require('express-validator');
const pool = require('../db');
const { auth, requireRole } = require('../middleware/auth');

const router = express.Router();

// Admin: crear slots de disponibilidad en bloque
router.post('/bulk',
  auth(true), requireRole('admin'),
  body('fecha').isISO8601().toDate().withMessage('Fecha inválida'),
  body('horas').isArray({ min: 1 }).withMessage('Horas requeridas'),
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
    const { fecha, horas } = req.body;
    try {
      const conn = await pool.getConnection();
      try {
        await conn.beginTransaction();
        for (const h of horas) {
          await conn.query(
            'INSERT IGNORE INTO disponibilidad (fecha, hora, estado) VALUES (?,?,"libre")',
            [fecha, h]
          );
        }
        await conn.commit();
        res.json({ message: 'Disponibilidad creada/actualizada' });
      } catch (e) {
        await conn.rollback();
        throw e;
      } finally {
        conn.release();
      }
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: 'Error de servidor' });
    }
  }
);

// Consultar disponibilidad por fecha
router.get('/',
  query('fecha').isISO8601().withMessage('Fecha inválida'),
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
    const { fecha } = req.query;
    try {
      const [rows] = await pool.query('SELECT id, fecha, hora, estado FROM disponibilidad WHERE fecha = ? ORDER BY hora', [fecha]);
      res.json(rows);
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: 'Error de servidor' });
    }
  }
);

module.exports = router;

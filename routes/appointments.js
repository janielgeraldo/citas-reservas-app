const express = require('express');
const { body, param, validationResult } = require('express-validator');
const pool = require('../db');
const { auth, requireRole } = require('../middleware/auth');

const router = express.Router();

// Crear cita (cliente)
router.post('/',
  auth(true),
  body('disponibilidad_id').isInt({ min: 1 }).withMessage('Slot inválido'),
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
    const { disponibilidad_id } = req.body;
    const userId = req.user.id;
    try {
      const conn = await pool.getConnection();
      try {
        await conn.beginTransaction();
        // Marcar slot como ocupado si estaba libre
        const [upd] = await conn.query('UPDATE disponibilidad SET estado = "ocupado" WHERE id = ? AND estado = "libre"', [disponibilidad_id]);
        if (upd.affectedRows === 0) {
          await conn.rollback();
          return res.status(409).json({ error: 'El horario ya no está disponible' });
        }
        const [ins] = await conn.query('INSERT INTO citas (usuario_id, disponibilidad_id) VALUES (?,?)', [userId, disponibilidad_id]);
        await conn.commit();
        res.status(201).json({ id: ins.insertId, usuario_id: userId, disponibilidad_id, estado: 'pendiente' });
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

// Listar mis citas (cliente) o todas (admin)
router.get('/',
  auth(true),
  async (req, res) => {
    try {
      let rows;
      if (req.user.rol === 'admin') {
        [rows] = await pool.query(`
          SELECT c.id, u.nombre AS cliente, u.correo, d.fecha, d.hora, c.estado, c.creado_en
          FROM citas c
          JOIN usuarios u ON u.id = c.usuario_id
          JOIN disponibilidad d ON d.id = c.disponibilidad_id
          ORDER BY d.fecha DESC, d.hora DESC
        `);
      } else {
        [rows] = await pool.query(`
          SELECT c.id, d.fecha, d.hora, c.estado, c.creado_en
          FROM citas c
          JOIN disponibilidad d ON d.id = c.disponibilidad_id
          WHERE c.usuario_id = ?
          ORDER BY d.fecha DESC, d.hora DESC
        `, [req.user.id]);
      }
      res.json(rows);
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: 'Error de servidor' });
    }
  }
);

// Cancelar cita
router.delete('/:id',
  auth(true),
  param('id').isInt({ min: 1 }).withMessage('ID inválido'),
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
    const { id } = req.params;
    try {
      const conn = await pool.getConnection();
      try {
        await conn.beginTransaction();
        // Buscar cita y validar propiedad o admin
        const [rows] = await conn.query('SELECT usuario_id, disponibilidad_id FROM citas WHERE id = ?', [id]);
        if (!rows.length) {
          await conn.rollback();
          return res.status(404).json({ error: 'Cita no encontrada' });
        }
        const cita = rows[0];
        if (req.user.rol !== 'admin' && cita.usuario_id !== req.user.id) {
          await conn.rollback();
          return res.status(403).json({ error: 'No autorizado' });
        }
        // Marcar disponibilidad libre y cancelar cita
        await conn.query('UPDATE disponibilidad SET estado = "libre" WHERE id = ?', [cita.disponibilidad_id]);
        await conn.query('UPDATE citas SET estado = "cancelada" WHERE id = ?', [id]);
        await conn.commit();
        res.json({ message: 'Cita cancelada' });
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

module.exports = router;

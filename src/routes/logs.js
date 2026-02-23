const express = require('express');
const { db } = require('../config/database');

const router = express.Router();

// GET /api/logs/commands - Логи команд
router.get('/commands', (req, res) => {
  const limit = parseInt(req.query.limit) || 100;
  const logs = db.prepare(
    'SELECT * FROM command_history ORDER BY executed_at DESC LIMIT ?'
  ).all(limit);

  res.json(logs);
});

// GET /api/logs/server - Логи сервера (сохранённые)
router.get('/server', (req, res) => {
  const limit = parseInt(req.query.limit) || 100;
  const logs = db.prepare(
    'SELECT * FROM server_logs ORDER BY created_at DESC LIMIT ?'
  ).all(limit);

  res.json(logs);
});

// POST /api/logs/server - Добавить запись в лог сервера
router.post('/server', (req, res) => {
  const { log_type, message } = req.body;

  if (!log_type || !message) {
    return res.status(400).json({ error: 'log_type и message обязательны' });
  }

  const result = db.prepare(
    'INSERT INTO server_logs (log_type, message) VALUES (?, ?)'
  ).run(log_type, message);

  res.json({ id: result.lastInsertRowid, log_type, message });
});

// DELETE /api/logs/clear - Очистить логи
router.delete('/clear', (req, res) => {
  const { type } = req.query;

  if (type === 'commands') {
    db.exec('DELETE FROM command_history');
  } else if (type === 'server') {
    db.exec('DELETE FROM server_logs');
  } else {
    db.exec('DELETE FROM command_history; DELETE FROM server_logs');
  }

  res.json({ message: 'Логи очищены' });
});

module.exports = router;

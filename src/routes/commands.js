const express = require('express');
const { sendCommand } = require('../services/rcon').default;
const { db } = require('../config/database');

const router = express.Router();

// POST /api/commands - Выполнить команду
router.post('/', async (req, res) => {
  const { command } = req.body;

  if (!command) {
    return res.status(400).json({ error: 'Команда обязательна' });
  }

  try {
    const response = await sendCommand(command);
    
    // Сохраняем в историю
    db.prepare(
      'INSERT INTO command_history (command, response, executed_by) VALUES (?, ?, ?)'
    ).run(command, response, req.user.username);

    res.json({ command, response });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/commands/history - История команд
router.get('/history', (req, res) => {
  const limit = parseInt(req.query.limit) || 50;
  const history = db.prepare(
    'SELECT * FROM command_history ORDER BY executed_at DESC LIMIT ?'
  ).all(limit);

  res.json(history);
});

module.exports = router;

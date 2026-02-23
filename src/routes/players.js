const express = require('express');
const { sendCommand } = require('../services/rcon').default;

const router = express.Router();

// GET /api/players - Список игроков
router.get('/', async (req, res) => {
  try {
    const response = await sendCommand('list');
    const players = parsePlayerList(response);
    res.json({ players, raw: response });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/players/:name/kick - Кикнуть игрока
router.post('/:name/kick', async (req, res) => {
  const { name } = req.params;
  const { reason } = req.body;

  try {
    const command = reason ? `kick ${name} ${reason}` : `kick ${name}`;
    const response = await sendCommand(command);
    res.json({ action: 'kick', player: name, response });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/players/:name/ban - Забанить игрока
router.post('/:name/ban', async (req, res) => {
  const { name } = req.params;
  const { reason } = req.body;

  try {
    const command = reason ? `ban ${name} ${reason}` : `ban ${name}`;
    const response = await sendCommand(command);
    res.json({ action: 'ban', player: name, response });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE /api/players/:name/unban - Разбанить игрока
router.delete('/:name/unban', async (req, res) => {
  const { name } = req.params;

  try {
    const response = await sendCommand(`pardon ${name}`);
    res.json({ action: 'unban', player: name, response });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/players/:name/op - Выдать операторские права
router.post('/:name/op', async (req, res) => {
  const { name } = req.params;

  try {
    const response = await sendCommand(`op ${name}`);
    res.json({ action: 'op', player: name, response });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/players/:name/deop - Снять операторские права
router.post('/:name/deop', async (req, res) => {
  const { name } = req.params;

  try {
    const response = await sendCommand(`deop ${name}`);
    res.json({ action: 'deop', player: name, response });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/players/:name/whitelist - Добавить в whitelist
router.post('/:name/whitelist', async (req, res) => {
  const { name } = req.params;

  try {
    await sendCommand(`whitelist add ${name}`);
    res.json({ action: 'whitelist_add', player: name });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE /api/players/:name/whitelist - Удалить из whitelist
router.delete('/:name/whitelist', async (req, res) => {
  const { name } = req.params;

  try {
    await sendCommand(`whitelist remove ${name}`);
    res.json({ action: 'whitelist_remove', player: name });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Парсинг ответа команды /list
function parsePlayerList(response) {
  if (!response) return [];
  
  // Формат: "There are 2/20 players online: Player1, Player2"
  const match = response.match(/players? online[:\s]*(.*)/i);
  if (!match || !match[1]) return [];
  
  const playersStr = match[1].trim();
  if (!playersStr) return [];
  
  return playersStr.split(',').map(p => p.trim()).filter(p => p);
}

module.exports = router;

const express = require('express');
const { sendCommand } = require('../services/rcon').default;
const { db } = require('../config/database');

const router = express.Router();

// GET /api/status - Статус сервера
router.get('/', async (req, res) => {
  try {
    const [tpsResponse, uptimeResponse, playersResponse] = await Promise.all([
      sendCommand('tps').catch(() => null),
      sendCommand('uptime').catch(() => null),
      sendCommand('list').catch(() => null),
    ]);

    const tps = parseTPS(tpsResponse);
    const players = parsePlayerCount(playersResponse);

    res.json({
      online: true,
      tps,
      players,
      uptime: uptimeResponse || null,
      raw: { tps: tpsResponse, uptime: uptimeResponse, players: playersResponse },
    });
  } catch (err) {
    res.status(500).json({ error: err.message, online: false });
  }
});

// GET /api/status/world - Информация о мире
router.get('/world', async (req, res) => {
  try {
    const [timeResponse, weatherResponse] = await Promise.all([
      sendCommand('time query day').catch(() => null),
      sendCommand('weather query').catch(() => null),
    ]);

    res.json({
      time: timeResponse,
      weather: weatherResponse,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/status/save - Сохранить мир
router.post('/save', async (req, res) => {
  try {
    const response = await sendCommand('save-all');
    res.json({ message: 'Мир сохранён', response });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Парсинг TPS
function parseTPS(response) {
  if (!response) return null;
  // Формат: "TPS from 1m ago: 20.0, from 5m ago: 19.8, from 15m ago: 19.5"
  const match = response.match(/1m ago[:\s]*([0-9.]+)/i);
  return match ? parseFloat(match[1]) : null;
}

// Парсинг количества игроков
function parsePlayerCount(response) {
  if (!response) return { online: 0, max: 0 };
  // Формат: "There are 2/20 players online"
  const match = response.match(/([0-9]+)\/([0-9]+)/);
  if (match) {
    return { online: parseInt(match[1]), max: parseInt(match[2]) };
  }
  return { online: 0, max: 0 };
}

module.exports = router;

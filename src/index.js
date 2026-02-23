import express, { json } from 'express';
import cors from 'cors';
import { join } from 'path';
import { existsSync, mkdirSync } from 'fs';
import 'dotenv/config'

import { connectRCON, disconnectRCON } from './services/rcon';
import authMiddleware from './middleware/auth';

// Роуты
import authRoutes from './routes/auth';
import commandsRoutes from './routes/commands';
import playersRoutes from './routes/players';
import statusRoutes from './routes/status';
import logsRoutes from './routes/logs';

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(json());

// Создание директории для БД
const dataDir = join(__dirname, '../data');
if (!existsSync(dataDir)) {
  mkdirSync(dataDir, { recursive: true });
}

// Подключение к RCON при старте
connectRCON().catch(err => {
  console.warn('[RCON] Не удалось подключиться при старте:', err.message);
});

// API роуты
app.use('/api/auth', authRoutes);
app.use('/api/commands', authMiddleware, commandsRoutes);
app.use('/api/players', authMiddleware, playersRoutes);
app.use('/api/status', authMiddleware, statusRoutes);
app.use('/api/logs', authMiddleware, logsRoutes);

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Обработка 404
app.use((req, res) => {
  res.status(404).json({ error: 'Endpoint не найден' });
});

// Глобальная обработка ошибок
app.use((err, req, res, next) => {
  console.error('[ERROR]', err);
  res.status(500).json({ error: 'Внутренняя ошибка сервера' });
});

// Закрытие соединения при остановке
process.on('SIGINT', async () => {
  console.log('\n[SERVER] Остановка...');
  await disconnectRCON();
  process.exit(0);
});

process.on('SIGTERM', async () => {
  console.log('\n[SERVER] Остановка...');
  await disconnectRCON();
  process.exit(0);
});

app.listen(PORT, () => {
  console.log(`[SERVER] Запущен на порту ${PORT}`);
  console.log(`[SERVER] API: http://localhost:${PORT}/api`);
  console.log(`[SERVER] Health: http://localhost:${PORT}/health`);
});

import { RCON } from 'rcon-client';

let rconClient = null;

async function connectRCON() {
  if (rconClient) {
    try {
      await rconClient.end();
    } catch (e) {}
  }

  try {
    rconClient = new RCON({
      host: process.env.RCON_HOST,
      port: parseInt(process.env.RCON_PORT),
      password: process.env.RCON_PASSWORD,
      timeout: 5000,
    });

    await rconClient.connect();
    console.log('[RCON] Подключено к Minecraft серверу');
    return rconClient;
  } catch (err) {
    console.error('[RCON] Ошибка подключения:', err.message);
    throw err;
  }
}

async function sendCommand(command) {
  if (!rconClient) {
    await connectRCON();
  }

  try {
    const response = await rconClient.send(command);
    return response;
  } catch (err) {
    console.error('[RCON] Ошибка выполнения команды:', err.message);
    // Пробуем переподключиться
    try {
      await connectRCON();
      const response = await rconClient.send(command);
      return response;
    } catch (retryErr) {
      throw retryErr;
    }
  }
}

async function disconnectRCON() {
  if (rconClient) {
    try {
      await rconClient.end();
      console.log('[RCON] Отключено');
    } catch (e) {}
    rconClient = null;
  }
}

export default { connectRCON, sendCommand, disconnectRCON };

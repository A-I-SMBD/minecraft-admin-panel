# Minecraft Admin Panel (Backend)

Бэкенд админ-панели для управления Minecraft сервером через RCON.

## Установка

```bash
npm install
```

## Настройка

1. Скопируйте `.env.example` в `.env`:
```bash
cp .env.example .env
```

2. Отредактируйте `.env`:
- `RCON_HOST` - хост Minecraft сервера (по умолчанию localhost)
- `RCON_PORT` - порт RCON (по умолчанию 25575)
- `RCON_PASSWORD` - пароль RCON (должен совпадать с `rcon.password` в server.properties)
- `JWT_SECRET` - секретный ключ для JWT
- `ADMIN_PASSWORD` - пароль администратора по умолчанию

3. В `server.properties` Minecraft сервера убедитесь:
```properties
enable-rcon=true
rcon.port=25575
rcon.password=your_rcon_password
```

## Запуск

```bash
# Обычный запуск
npm start

# Режим разработки (с авто-перезагрузкой)
npm run dev
```

## API Endpoints

### Аутентификация

| Метод | Endpoint | Описание |
|-------|----------|----------|
| POST | `/api/auth/login` | Вход (получение токена) |
| POST | `/api/auth/change-password` | Смена пароля |

**Пример входа:**
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"admin123"}'
```

### Команды

| Метод | Endpoint | Описание |
|-------|----------|----------|
| POST | `/api/commands` | Выполнить команду |
| GET | `/api/commands/history` | История команд |

**Пример:**
```bash
curl -X POST http://localhost:3000/api/commands \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{"command":"give @s diamond 64"}'
```

### Игроки

| Метод | Endpoint | Описание |
|-------|----------|----------|
| GET | `/api/players` | Список игроков онлайн |
| POST | `/api/players/:name/kick` | Кикнуть игрока |
| POST | `/api/players/:name/ban` | Забанить игрока |
| DELETE | `/api/players/:name/unban` | Разбанить игрока |
| POST | `/api/players/:name/op` | Выдать операторские права |
| POST | `/api/players/:name/deop` | Снять операторские права |
| POST | `/api/players/:name/whitelist` | Добавить в whitelist |
| DELETE | `/api/players/:name/whitelist` | Удалить из whitelist |

### Статус сервера

| Метод | Endpoint | Описание |
|-------|----------|----------|
| GET | `/api/status` | Общая информация (TPS, игроки, uptime) |
| GET | `/api/status/world` | Информация о мире (время, погода) |
| POST | `/api/status/save` | Сохранить мир |

### Логи

| Метод | Endpoint | Описание |
|-------|----------|----------|
| GET | `/api/logs/commands` | Логи выполненных команд |
| GET | `/api/logs/server` | Логи сервера |
| POST | `/api/logs/server` | Добавить запись в лог |
| DELETE | `/api/logs/clear` | Очистить логи |

## Структура проекта

```
src/
├── config/
│   └── database.js      # SQLite конфигурация
├── middleware/
│   └── auth.js          # JWT аутентификация
├── routes/
│   ├── auth.js          # Роуты аутентификации
│   ├── commands.js      # Роуты команд
│   ├── players.js       # Роуты игроков
│   ├── status.js        # Роуты статуса
│   └── logs.js          # Роуты логов
├── services/
│   └── rcon.js          # RCON сервис
└── index.js             # Главный файл
```

## Примеры использования

### Получение токена
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"admin123"}'
```

### Проверка статуса сервера
```bash
curl http://localhost:3000/api/status \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### Кик игрока
```bash
curl -X POST http://localhost:3000/api/players/Notch/kick \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{"reason":"Нарушение правил"}'
```

### Выполнение команды
```bash
curl -X POST http://localhost:3000/api/commands \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{"command":"weather clear"}'
```

## Лицензия

ISC

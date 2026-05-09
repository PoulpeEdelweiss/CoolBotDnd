/**
 * @file bot.js
 * @description Telegram Bot для D&D 5e SRD с использованием вебхуков
 * @library node-telegram-bot-api
 */

require('dotenv').config();
const express = require('express');
const TelegramBot = require('node-telegram-bot-api');
const path = require('path');

// Импорт модулей
const { fetchDnDResource, fetchDnDItemDetails } = require('./src/api/dnd5e');
const { getMainKeyboard, getDiceKeyboard, getPaginationKeyboard } = require('./src/keyboards/main');
const { handleStart, handleSpellSearch } = require('./src/handlers/commands');
const { handleCallbackQuery } = require('./src/handlers/callbacks');

// Конфигурация
const TOKEN = process.env.BOT_TOKEN;
const WEBHOOK_URL = process.env.WEBHOOK_URL;
const PORT = process.env.PORT || 3000;

// Инициализация бота (без polling, т.к. используем вебхуки)
const bot = new TelegramBot(TOKEN, { polling: false });

// Express-сервер для обработки вебхуков
const app = express();
app.use(express.json());

// Endpoint для вебхука Telegram
app.post(`/webhook/${TOKEN}`, (req, res) => {
    bot.processUpdate(req.body);
    res.sendStatus(200);
});

// Health check
app.get('/health', (req, res) => {
    res.status(200).json({ status: 'ok', timestamp: new Date().toISOString() });
});

// ==================== ОБРАБОТЧИКИ СОБЫТИЙ ====================

// Команда /start
bot.onText(/\/start/, async (msg) => {
    await handleStart(bot, msg);
});

// Команда /spell <название> — поиск заклинаний
bot.onText(/\/spell\s+(.+)/, async (msg, match) => {
    const query = match[1].trim();
    await handleSpellSearch(bot, msg, query);
});

// Обработка callback_query (кнопки)
bot.on('callback_query', async (callbackQuery) => {
    await handleCallbackQuery(bot, callbackQuery, {
        fetchDnDResource,
        fetchDnDItemDetails
    });
});

// ==================== ЗАПУСК СЕРВЕРА ====================

async function startBot() {
    try {
        // Установка вебхука
        await bot.setWebHook(`${WEBHOOK_URL}/webhook/${TOKEN}`);
        console.log(`✓ Webhook установлен: ${WEBHOOK_URL}/webhook/${TOKEN}`);
        
        // Запуск Express-сервера
        app.listen(PORT, () => {
            console.log(`✓ Express-сервер запущен на порту ${PORT}`);
            console.log(`✓ Бот готов к работе. Отправьте /start в чате с @${bot.options.username}`);
        });
    } catch (error) {
        console.error('✗ Ошибка при запуске бота:', error);
        process.exit(1);
    }
}

startBot();

// Graceful shutdown
process.on('SIGINT', async () => {
    console.log('\n⚠ Завершение работы...');
    await bot.deleteWebHook();
    process.exit(0);
});
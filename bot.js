require('dotenv').config();
const TelegramBot = require('node-telegram-bot-api');
const { rollDice, keyboards } = require('./modules/dice'); // Импорт модуля

const TOKEN = process.env.BOT_TOKEN;
const PORT = parseInt(process.env.PORT) || 8443;
const WEBHOOK_HOST = process.env.WEBHOOK_HOST;

// Простое хранение состояния (для продакшена использовать Redis)
const userState = {};

// Инициализация бота
const bot = new TelegramBot(TOKEN, { webHook: { port: PORT } });

// Установка вебхука
bot.setWebHook(`${WEBHOOK_HOST}/bot${TOKEN}`)
  .then(() => console.log('✅ Webhook set'))
  .catch(err => console.error('❌ Webhook error:', err));

// --- Обработчики ---

bot.onText(/\/start/, (msg) => {
  bot.sendMessage(msg.chat.id, 'Привет! Выбери действие:', {
    reply_markup: keyboards.main
  });
});

bot.on('callback_query', async (cq) => {
  const chatId = cq.message?.chat.id;
  const msgId = cq.message?.message_id;
  const data = cq.data;
  
  if (!chatId || !msgId) return;

  // Инициализация стейта
  if (!userState[chatId]) userState[chatId] = { step: 'idle' };
  const state = userState[chatId];

  try {
    // 1. Старт выбора
    if (data === 'start_dice') {
      state.step = 'count';
      await bot.editMessageText('🔢 Сколько кубиков?', {
        chat_id: chatId, message_id: msgId, reply_markup: keyboards.count
      });
    } 
    // 2. Выбор количества
    else if (state.step === 'count') {
      const match = data.match(/^count:(\d+)$/);
      if (!match) throw new Error('Bad count data');
      
      state.count = parseInt(match[1]);
      state.step = 'sides';
      
      await bot.editMessageText(`✅ ${state.count} кубиков.\n📐 Выбери грань:`, {
        chat_id: chatId, message_id: msgId, reply_markup: keyboards.sides
      });
    } 
    // 3. Финальный бросок
    else if (state.step === 'sides') {
      const match = data.match(/^sides:(\d+)$/);
      if (!match) throw new Error('Bad sides data');
      
      const sides = parseInt(match[1]);
      const results = rollDice(state.count, sides); // Вызов чистой функции
      const sum = results.reduce((a, b) => a + b, 0);
      
      state.step = 'idle';
      
      await bot.editMessageText(`🎲 ${state.count}d${sides}:\n${results.join(', ')}\n📊 Сумма: ${sum}`, {
        chat_id: chatId, message_id: msgId, reply_markup: keyboards.main
      });
    }
  } catch (err) {
    // Игнорируем ошибки "message is not modified" (код 400)
    if (err.response?.error_code !== 400) {
      console.error('Error:', err);
      bot.sendMessage(chatId, 'Произошла ошибка. Попробуйте /start');
    }
  } finally {
    await bot.answerCallbackQuery(cq.id);
  }
});

process.on('unhandledRejection', err => console.error('Unhandled:', err));
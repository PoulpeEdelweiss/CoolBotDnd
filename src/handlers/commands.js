/**
 * @file src/handlers/commands.js
 * @description Обработчики текстовых команд бота
 */

const { getMainKeyboard } = require('../keyboards/main');

/**
 * Обработка команды /start
 */
async function handleStart(bot, msg) {
    const chatId = msg.chat.id;
    
    await bot.sendMessage(
        chatId,
        '🐉 **Добро пожаловать в D&D 5e Reference Bot!**\n\n' +
        'Выберите функцию из меню ниже:\n' +
        '• 🎲 Бросайте кубики для проверок и урона\n' +
        '• ✨ Изучайте заклинания, классы и расы\n' +
        '• 👹 Просматривайте бестиарий и магические предметы\n' +
        '• 🔍 Ищите заклинания по названию через `/spell <название>`',
        {
            parse_mode: 'Markdown',
            ...getMainKeyboard()
        }
    );
}

/**
 * Обработка поиска заклинаний: /spell <query>
 */
async function handleSpellSearch(bot, msg, query) {
    const chatId = msg.chat.id;
    
    try {
        // Отправка статуса "печатает..."
        await bot.sendChatAction(chatId, 'typing');
        
        const { searchSpells } = require('../api/dnd5e');
        const results = await searchSpells(query);
        
        if (results.length === 0) {
            await bot.sendMessage(
                chatId,
                `❌ Заклинания «${query}» не найдено.\n` +
                'Попробуйте ввести название на английском языке.',
                { parse_mode: 'Markdown' }
            );
            return;
        }
        
        // Отображение первых 12 результатов
        const displayItems = results.slice(0, 12);
        const message = `🔍 Найдено заклинаний: ${results.length}\n\n` +
            displayItems.map((spell, i) => `${i + 1}. ${spell.name}`).join('\n');
        
        await bot.sendMessage(chatId, message, {
            parse_mode: 'Markdown',
            reply_markup: {
                inline_keyboard: displayItems.map(spell => [
                    {
                        text: `📄 ${spell.name}`,
                        callback_data: `item:spells:${spell.index}`
                    }
                ])
            }
        });
        
        if (results.length > 12) {
            await bot.sendMessage(
                chatId,
                `... и ещё ${results.length - 12} результатов. ` +
                'Уточните запрос для более точного поиска.',
                { parse_mode: 'Markdown' }
            );
        }
        
    } catch (error) {
        console.error('Search error:', error);
        await bot.sendMessage(
            chatId,
            '❌ Ошибка при поиске. Попробуйте позже.',
            { parse_mode: 'Markdown' }
        );
    }
}

module.exports = {
    handleStart,
    handleSpellSearch
};
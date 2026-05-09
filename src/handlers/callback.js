/**
 * @file src/handlers/callbacks.js
 * @description Обработчики нажатий на inline-кнопки
 */

const { 
    getDiceKeyboard, 
    getPaginationKeyboard, 
    getItemListKeyboard 
} = require('../keyboards/main');

/**
 * Бросок кубиков
 */
function rollDice(count, sides) {
    const rolls = Array.from({ length: count }, () => 
        Math.floor(Math.random() * sides) + 1
    );
    const total = rolls.reduce((a, b) => a + b, 0);
    
    return {
        rolls,
        total,
        description: `${count}d${sides}: [${rolls.join(', ')}] = **${total}**`
    };
}

/**
 * Форматирование детальной информации об элементе
 */
function formatItemDetails(item, resourceType) {
    let text = `*${item.name}*\n`;
    
    // Специфичные поля для разных типов ресурсов
    if (resourceType === 'spells') {
        text += `📚 Уровень: ${item.level}\n`;
        text += `🔮 Школа: ${item.school?.name || 'N/A'}\n`;
        text += `⏱ Время накладывания: ${item.casting_time}\n`;
        text += `📏 Дистанция: ${item.range}\n`;
        if (item.duration) text += `⌛ Длительность: ${item.duration}\n`;
        if (item.components) text += `🧪 Компоненты: ${item.components.join(', ')}\n`;
        text += `\n📝 _Описание:_\n${item.desc?.[0] || 'Нет описания'}`;
    }
    else if (resourceType === 'classes') {
        if (item.hit_die) text += `❤️ Кость здоровья: 1d${item.hit_die}\n`;
        if (item.proficiency_choices) {
            text += `🎓 Навыки: ${item.proficiency_choices[0]?.desc || 'N/A'}\n`;
        }
        text += `\n📝 _Описание:_\n${item.desc?.[0]?.substring(0, 1000) || 'Нет описания'}...`;
    }
    else if (resourceType === 'races') {
        if (item.speed) text += `🏃 Скорость: ${item.speed.walk} ft.\n`;
        if (item.traits) text += `✨ Особенности: ${item.traits.length} шт.\n`;
        text += `\n📝 _Описание:_\n${item.desc?.[0]?.substring(0, 1000) || 'Нет описания'}...`;
    }
    else if (resourceType === 'monsters') {
        text += `⚔️ CR: ${item.challenge_rating}\n`;
        text += `❤️ HP: ${item.hit_points} (${item.hit_dice})\n`;
        text += `🛡 AC: ${item.armor_class}\n`;
        text += `💪 Силы: STR ${item.strength}, DEX ${item.dexterity}, CON ${item.constitution}\n`;
        text += `🧠 Интеллект: INT ${item.intelligence}, WIS ${item.wisdom}, CHA ${item.charisma}\n`;
        text += `\n📝 _Описание:_\n${item.desc?.[0]?.substring(0, 1000) || 'Нет описания'}...`;
    }
    else if (resourceType === 'magic-items') {
        if (item.rarity) text += `💎 Редкость: ${item.rarity.name}\n`;
        if (item.requires_attunement) text += `🔐 Требуется настройка: ${item.requires_attunement ? 'Да' : 'Нет'}\n`;
        text += `\n📝 _Описание:_\n${item.desc?.[0]?.substring(0, 1000) || 'Нет описания'}...`;
    }
    
    return text;
}

/**
 * Главный обработчик callback_query
 */
async function handleCallbackQuery(bot, callbackQuery, api) {
    const { fetchDnDResource, fetchDnDItemDetails } = api;
    const chatId = callbackQuery.message.chat.id;
    const messageId = callbackQuery.message.message_id;
    const data = callbackQuery.data;
    
    // Убираем индикатор "часов" у кнопки
    await bot.answerCallbackQuery(callbackQuery.id);
    
    try {
        // === НАВИГАЦИЯ ===
        if (data === 'nav:main_menu') {
            const { getMainKeyboard } = require('../keyboards/main');
            await bot.editMessageText(
                '🐉 **D&D 5e Reference Bot**\nВыберите функцию:',
                {
                    chat_id: chatId,
                    message_id: messageId,
                    parse_mode: 'Markdown',
                    ...getMainKeyboard()
                }
            );
            return;
        }
        
        // === БРОСОК КУБИКОВ ===
        if (data.startsWith('dice:')) {
            const [, count, sides] = data.split(':');
            const result = rollDice(parseInt(count), parseInt(sides));
            
            await bot.editMessageText(
                `🎲 Результат броска:\n${result.description}`,
                {
                    chat_id: chatId,
                    message_id: messageId,
                    parse_mode: 'Markdown',
                    ...getDiceKeyboard()
                }
            );
            return;
        }
        
        if (data === 'action:dice') {
            await bot.editMessageText(
                '🎲 Выберите тип броска:',
                {
                    chat_id: chatId,
                    message_id: messageId,
                    ...getDiceKeyboard()
                }
            );
            return;
        }
        
        if (data === 'action:search_hint') {
            await bot.sendMessage(
                chatId,
                '🔍 Для поиска заклинаний используйте команду:\n' +
                '`/spell <название>`\n\n' +
                'Пример: `/spell fireball`',
                { parse_mode: 'Markdown' }
            );
            return;
        }
        
        // === СПИСКИ РЕСУРСОВ ===
        if (data.startsWith('list:')) {
            const [, resourceType] = data.split(':');
            const offset = 0;
            const limit = 12;
            
            await bot.editMessageText(
                `📚 Загрузка списка: ${resourceType}...`,
                { chat_id: chatId, message_id: messageId }
            );
            
            const response = await fetchDnDResource(resourceType, { limit, offset });
            const items = response.results;
            
            await bot.editMessageText(
                `📋 ${resourceType.toUpperCase()} (показано ${items.length} из ${response.count}):\n\n` +
                items.map((item, i) => `${i + 1}. ${item.name}`).join('\n'),
                {
                    chat_id: chatId,
                    message_id: messageId,
                    parse_mode: 'Markdown',
                    ...getItemListKeyboard(items, resourceType),
                    ...getPaginationKeyboard(offset, response.count, resourceType, limit)
                }
            );
            return;
        }
        
        // === ПАГИНАЦИЯ ===
        if (data.startsWith('page:')) {
            const [, resourceType, offsetStr] = data.split(':');
            const offset = parseInt(offsetStr);
            const limit = 12;
            
            await bot.answerCallbackQuery(callbackQuery.id, { text: 'Загрузка...' });
            
            const response = await fetchDnDResource(resourceType, { limit, offset });
            const items = response.results;
            
            await bot.editMessageText(
                `📋 ${resourceType.toUpperCase()} (показано ${items.length} из ${response.count}):\n\n` +
                items.map((item, i) => `${i + 1}. ${item.name}`).join('\n'),
                {
                    chat_id: chatId,
                    message_id: messageId,
                    parse_mode: 'Markdown',
                    ...getItemListKeyboard(items, resourceType),
                    ...getPaginationKeyboard(offset, response.count, resourceType, limit)
                }
            );
            return;
        }
        
        // === ДЕТАЛИ ЭЛЕМЕНТА ===
        if (data.startsWith('item:')) {
            const [, resourceType, index] = data.split(':');
            
            await bot.answerCallbackQuery(callbackQuery.id, { text: 'Загрузка детали...' });
            
            const item = await fetchDnDItemDetails(resourceType, index);
            const text = formatItemDetails(item, resourceType);
            
            await bot.sendMessage(chatId, text, {
                parse_mode: 'Markdown',
                disable_web_page_preview: true
            });
            return;
        }
        
    } catch (error) {
        console.error('Callback error:', error);
        await bot.answerCallbackQuery(callbackQuery.id, {
            text: '❌ Ошибка при обработке запроса',
            show_alert: true
        });
    }
}

module.exports = {
    handleCallbackQuery
};
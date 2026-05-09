/**
 * @file src/keyboards/main.js
 * @description Фабрика клавиатур для бота
 */

/**
 * Основная клавиатура с функциями
 */
function getMainKeyboard() {
    return {
        reply_markup: {
            inline_keyboard: [
                [
                    { text: '🎲 Бросить дайсы', callback_data: 'action:dice' }
                ],
                [
                    { text: '✨ Заклинания', callback_data: 'list:spells' },
                    { text: '⚔️ Классы', callback_data: 'list:classes' }
                ],
                [
                    { text: '🧬 Расы', callback_data: 'list:races' },
                    { text: '👹 Бестиарий', callback_data: 'list:monsters' }
                ],
                [
                    { text: '💎 Маг. предметы', callback_data: 'list:magic-items' }
                ],
                [
                    { text: '🔍 Поиск заклинаний', callback_data: 'action:search_hint' }
                ]
            ]
        }
    };
}

/**
 * Клавиатура для выбора параметров броска кубиков
 */
function getDiceKeyboard() {
    return {
        reply_markup: {
            inline_keyboard: [
                [
                    { text: '1d4', callback_data: 'dice:1:4' },
                    { text: '1d6', callback_data: 'dice:1:6' },
                    { text: '1d8', callback_data: 'dice:1:8' }
                ],
                [
                    { text: '1d10', callback_data: 'dice:1:10' },
                    { text: '1d12', callback_data: 'dice:1:12' },
                    { text: '1d20', callback_data: 'dice:1:20' }
                ],
                [
                    { text: '2d6', callback_data: 'dice:2:6' },
                    { text: '3d6', callback_data: 'dice:3:6' },
                    { text: '4d6', callback_data: 'dice:4:6' }
                ],
                [
                    { text: '🔙 Назад', callback_data: 'nav:main_menu' }
                ]
            ]
        }
    };
}

/**
 * Клавиатура пагинации для списков
 * @param {number} offset - текущее смещение
 * @param {number} total - общее количество элементов
 * @param {string} resourceType - тип ресурса для обратного вызова
 * @param {number} limit - элементов на странице (по умолчанию 12)
 */
function getPaginationKeyboard(offset, total, resourceType, limit = 12) {
    const buttons = [];
    const hasPrev = offset > 0;
    const hasNext = offset + limit < total;
    
    if (hasPrev || hasNext) {
        const row = [];
        if (hasPrev) {
            row.push({ 
                text: '◀️ Назад', 
                callback_data: `page:${resourceType}:${Math.max(0, offset - limit)}` 
            });
        }
        if (hasNext) {
            row.push({ 
                text: 'Вперёд ▶️', 
                callback_data: `page:${resourceType}:${offset + limit}` 
            });
        }
        buttons.push(row);
    }
    
    buttons.push([
        { text: '🔙 В меню', callback_data: 'nav:main_menu' }
    ]);
    
    return { reply_markup: { inline_keyboard: buttons } };
}

/**
 * Формирование inline-кнопок для списка элементов
 * @param {Array} items - массив объектов { index, name, url }
 * @param {string} resourceType - тип ресурса
 */
function getItemListKeyboard(items, resourceType) {
    return {
        reply_markup: {
            inline_keyboard: items.map(item => [
                {
                    text: `📄 ${item.name}`,
                    callback_data: `item:${resourceType}:${item.index}`
                }
            ])
        }
    };
}

module.exports = {
    getMainKeyboard,
    getDiceKeyboard,
    getPaginationKeyboard,
    getItemListKeyboard
};
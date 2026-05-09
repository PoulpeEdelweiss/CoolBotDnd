/**
 * Генерация случайных чисел для кубиков
 * @param {number} count - количество кубиков
 * @param {number} sides - количество граней
 * @returns {number[]} массив результатов
 */
function rollDice(count, sides) {
  if (!Number.isInteger(count) || count <= 0) throw new Error('Invalid count');
  if (!Number.isInteger(sides) || sides <= 0) throw new Error('Invalid sides');
  
  return Array.from({ length: count }, () => Math.floor(Math.random() * sides) + 1);
}

/**
 * Фабрика клавиатур (возвращает чистые объекты для Telegram API)
 */
const keyboards = {
  main: {
    inline_keyboard: [[{ text: "🎲 Бросить дайсы", callback_data: "start_dice" }]]
  },
  count: {
    inline_keyboard: [
      [{ text: "1", callback_data: "count:1" }, { text: "2", callback_data: "count:2" }, { text: "3", callback_data: "count:3" }],
      [{ text: "4", callback_data: "count:4" }, { text: "5", callback_data: "count:5" }]
    ]
  },
  sides: {
    inline_keyboard: [
      [{ text: "4", callback_data: "sides:4" }, { text: "6", callback_data: "sides:6" }, { text: "8", callback_data: "sides:8" }],
      [{ text: "10", callback_data: "sides:10" }, { text: "12", callback_data: "sides:12" }, { text: "20", callback_data: "sides:20" }]
    ]
  }
};

module.exports = { rollDice, keyboards };
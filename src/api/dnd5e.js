/**
 * @file src/api/dnd5e.js
 * @description Модуль для взаимодействия с D&D 5e SRD API
 * @see https://5e-bits.github.io/docs/introduction
 */

const API_BASE = process.env.API_BASE_URL || 'https://www.dnd5eapi.co/api/2014';

/**
 * Получение списка ресурсов по типу
 * @param {string} resourceType - spells|classes|races|monsters|magic-items
 * @param {Object} params - опциональные параметры запроса
 * @returns {Promise<Object>}
 */
async function fetchDnDResource(resourceType, params = {}) {
    const url = new URL(`${API_BASE}/${resourceType}`);
    
    // Добавление query-параметров
    Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined) {
            url.searchParams.append(key, value);
        }
    });
    
    const response = await fetch(url.toString(), {
        headers: { 'Accept': 'application/json' }
    });
    
    if (!response.ok) {
        throw new Error(`API error: ${response.status} ${response.statusText}`);
    }
    
    return await response.json();
}

/**
 * Получение детальной информации по конкретному элементу
 * @param {string} resourceType - тип ресурса
 * @param {string} index - индекс элемента (из url)
 * @returns {Promise<Object>}
 */
async function fetchDnDItemDetails(resourceType, index) {
    const url = `${API_BASE}/${resourceType}/${index}`;
    
    const response = await fetch(url, {
        headers: { 'Accept': 'application/json' }
    });
    
    if (!response.ok) {
        throw new Error(`API error: ${response.status} ${response.statusText}`);
    }
    
    return await response.json();
}

/**
 * Поиск заклинаний по названию (через фильтрацию API)
 * @param {string} query - поисковый запрос
 * @returns {Promise<Array>}
 */
async function searchSpells(query) {
    // API не поддерживает full-text search, поэтому получаем все и фильтруем локально
    // Для продакшена лучше использовать GraphQL endpoint или кэширование
    const data = await fetchDnDResource('spells');
    
    const normalizedQuery = query.toLowerCase();
    return data.results.filter(spell => 
        spell.name.toLowerCase().includes(normalizedQuery)
    );
}

module.exports = {
    fetchDnDResource,
    fetchDnDItemDetails,
    searchSpells
};
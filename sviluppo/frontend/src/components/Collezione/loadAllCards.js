import { api } from '../../api.js';

/**
 * Carica tutte le voci di una collezione a pagine (GET /me/cards o GET /users/{userId}/cards), 100
 * per volta, il massimo che il backend accetta.
 * @param {string} path - il percorso dell'API
 * @returns {Promise<object[]>} tutte le voci
 * @throws {ApiError} se una chiamata non riesce
 */
export async function loadAllCards(path) {
  const items = [];
  for (let page = 0; ; page += 1) {
    const data = await api(`${path}?page=${page}&size=100`);
    items.push(...data.items);
    if (page + 1 >= data.totalPages) return items;
  }
}

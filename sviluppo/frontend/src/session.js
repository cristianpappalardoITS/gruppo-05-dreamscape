// Chi è collegato e con che ruolo: main.jsx chiama initSession() all'avvio, l'header legge getRole()
import { api, isLoggedIn } from './api.js';

let currentUser = null;
let role = 'VISITOR';

/**
 * Ricava il ruolo dai dati dell'utente.
 * @param {object|null} user - l'utente di GET /me
 * @returns {'VISITOR'|'PLAYER'|'ADMIN'} il ruolo
 */
function normalizeRole(user) {
  if (!user) return 'VISITOR';
  const raw = String(user.role || '').toUpperCase();
  if (raw === 'ADMIN' || user.isAdmin) return 'ADMIN';
  return 'PLAYER';
}

/**
 * Carica l'utente collegato e il suo ruolo. Senza accesso, o se la chiamata non riesce, il ruolo è
 * VISITOR.
 * @returns {Promise<{user: object|null, role: string}>} l'utente e il ruolo
 */
export async function initSession() {
  if (!isLoggedIn()) {
    currentUser = null;
    role = 'VISITOR';
    return { user: null, role };
  }

  try {
    const me = await api('/me');
    currentUser = me;
    role = normalizeRole(me);
  } catch {
    currentUser = null;
    role = 'VISITOR';
  }

  return { user: currentUser, role };
}

/**
 * Restituisce l'utente collegato.
 * @returns {object|null} l'utente, oppure null per un visitatore
 */
export function getCurrentUser() {
  return currentUser;
}

/**
 * Restituisce il ruolo di chi guarda la pagina.
 * @returns {'VISITOR'|'PLAYER'|'ADMIN'} il ruolo
 */
export function getRole() {
  return role;
}

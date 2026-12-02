// Chi è collegato e con che ruolo: main.jsx chiama initSession() all'avvio, l'header legge getRole()
import { api, isLoggedIn } from './api.js';

let currentUser = null;
let role = 'VISITOR';

function normalizeRole(user) {
  if (!user) return 'VISITOR';
  const raw = String(user.role || '').toUpperCase();
  if (raw === 'ADMIN' || user.isAdmin) return 'ADMIN';
  return 'PLAYER';
}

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

export function getCurrentUser() {
  return currentUser;
}

export function getRole() {
  return role;
}

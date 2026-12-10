// api.js: l'unico file che parla con il backend.
// Il token di accesso resta in memoria; il refresh token è nel cookie HttpOnly.

const API_BASE = '/api/v1';
// Pagina di accesso: cambiatela se il percorso è un altro
const LOGIN_PAGE = '/login';

let accessToken = null;
// Rinnovo del token in corso: tutte le chiamate che lo aspettano usano lo stesso
let refreshing = null;

/**
 * Errore delle API: stessi campi della risposta del backend.
 */
export class ApiError extends Error {
  /**
   * Crea l'errore dai dati della risposta.
   * @param {object} data - i campi della risposta del backend
   * @param {number} data.status - il codice HTTP, 0 se il server non risponde
   * @param {string} data.code - il codice dell'errore
   * @param {string} data.message - il messaggio per l'utente
   * @param {Array<{field: string, message: string}>} [data.fieldErrors] - gli errori dei singoli campi
   * @param {Array} [data.problems] - l'elenco dei problemi, per esempio di un mazzo non valido
   */
  constructor({ status, code, message, fieldErrors, problems }) {
    super(message);
    this.status = status;
    this.code = code;
    this.fieldErrors = fieldErrors ?? [];
    // Solo negli errori con un elenco di problemi (es. INVALID_DECK)
    this.problems = problems ?? [];
  }
}

// Errore senza risposta del backend (spento, rete assente)
const NETWORK_ERROR = {
  status: 0,
  code: 'NETWORK_ERROR',
  message: 'Il server non risponde. Riprova tra poco.',
};

/**
 * Manda una richiesta al backend con il token di accesso, se c'è. Il corpo è JSON, oppure un
 * FormData per i file: in quel caso il Content-Type lo mette il browser, con il separatore delle
 * parti.
 * @param {string} path - il percorso dopo /api/v1
 * @param {string} method - il metodo HTTP
 * @param {object|FormData} [body] - il corpo della richiesta
 * @returns {Promise<Response>} la risposta del backend
 */
function send(path, method, body) {
  const headers = {};
  const isForm = body instanceof FormData;
  if (body !== undefined && !isForm) headers['Content-Type'] = 'application/json';
  if (accessToken) headers.Authorization = `Bearer ${accessToken}`;
  return fetch(API_BASE + path, {
    method,
    headers,
    body: body === undefined || isForm ? body : JSON.stringify(body),
    credentials: 'same-origin', // manda il cookie del refresh token
  });
}

/**
 * Chiede un token di accesso nuovo con il cookie. Restituisce true se l'utente è collegato.
 * Mai due rinnovi insieme: il backend cambia il cookie a ogni rinnovo, e se riceve due volte
 * lo stesso cookie scollega l'utente da tutti i dispositivi.
 * @returns {Promise<boolean>} true se l'utente è collegato
 */
export function refresh() {
  if (!refreshing) {
    refreshing = fetch(API_BASE + '/auth/refresh', { method: 'POST', credentials: 'same-origin' })
      .then(async (response) => {
        accessToken = response.ok ? (await response.json()).accessToken : null;
        return accessToken !== null;
      })
      .catch(() => false)
      .finally(() => {
        refreshing = null;
      });
  }
  return refreshing;
}

/**
 * Chiamata alle API. Esempi:
 *   await api('/packs')
 *   await api(`/packs/${packId}/open`, { method: 'POST' })
 *   await api('/me', { method: 'PUT', body: { email } })
 *   await api('/admin/images', { method: 'POST', body: formData })   (FormData con il file)
 * Restituisce i dati della risposta, oppure null se la risposta è vuota (202, 204).
 * Se qualcosa va storto lancia un ApiError.
 * @param {string} path - il percorso dopo /api/v1
 * @param {object} [options] - le opzioni della chiamata
 * @param {string} [options.method='GET'] - il metodo HTTP
 * @param {object|FormData} [options.body] - il corpo della richiesta
 * @param {number} [options.expectedStatus] - il codice HTTP atteso: con un altro si lancia un errore
 * @returns {Promise<object|Array|null>} i dati della risposta, oppure null se è vuota
 * @throws {ApiError} se il backend risponde con un errore o non risponde
 */
export async function api(path, { method = 'GET', body, expectedStatus } = {}) {
  const isAuthCall = path.startsWith('/auth/');
  let response;
  try {
    response = await send(path, method, body);
    if (response.status === 401 && !isAuthCall && (await refresh())) {
      response = await send(path, method, body); // riprova una volta con il token nuovo
    }
  } catch {
    throw new ApiError(NETWORK_ERROR);
  }

  if (response.status === 401 && !isAuthCall) {
    window.location.href = LOGIN_PAGE; // sessione finita: si torna all'accesso
    return new Promise(() => {}); // la pagina sta cambiando: non continua
  }
  if (response.status === 202 || response.status === 204) {
    if (expectedStatus !== undefined && response.status !== expectedStatus) {
      throw new ApiError({
        status: response.status,
        code: 'UNEXPECTED_STATUS',
        message: `Risposta inattesa dal server (HTTP ${response.status}).`,
      });
    }
    return null;
  }

  const data = await response.json().catch(() => null);
  if (!response.ok) throw new ApiError(data ?? { ...NETWORK_ERROR, status: response.status });
  if (expectedStatus !== undefined && response.status !== expectedStatus) {
    throw new ApiError({
      status: response.status,
      code: 'UNEXPECTED_STATUS',
      message: `Risposta inattesa dal server (HTTP ${response.status}).`,
    });
  }
  return data;
}

/**
 * Dice se c'è un token di accesso: all'avvio main.jsx lo chiede con refresh().
 * @returns {boolean} true se l'utente è collegato
 */
export function isLoggedIn() {
  return accessToken !== null;
}

/**
 * Esegue l'accesso con username o email.
 * @param {string} loginName - lo username o l'email
 * @param {string} password - la password
 * @returns {Promise<object>} l'utente: id, username, role e credits
 * @throws {ApiError} se le credenziali non sono giuste
 */
export async function login(loginName, password) {
  const data = await api('/auth/login', { method: 'POST', body: { login: loginName, password } });
  accessToken = data.accessToken;
  return data.user;
}

/**
 * Uscita: il backend cancella il cookie, qui si dimentica il token.
 * @returns {Promise<void>}
 */
export async function logout() {
  try {
    await api('/auth/logout', { method: 'POST' });
  } finally {
    accessToken = null;
  }
}

/**
 * Trasforma fieldErrors in un oggetto { nomeCampo: messaggio }, comodo nei form.
 * @param {ApiError|null} error - l'errore delle API
 * @returns {Object<string, string>} un messaggio per ogni campo sbagliato
 */
export function errorsByField(error) {
  return Object.fromEntries((error?.fieldErrors ?? []).map((item) => [item.field, item.message]));
}

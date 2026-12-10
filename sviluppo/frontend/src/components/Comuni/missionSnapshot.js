const STORAGE_KEY = 'dreamscape.missions-before-match';

/**
 * Salva lo stato delle missioni prima di una partita, per capire dopo quali si sono completate.
 * @param {Array<{code: string, isCompleted: boolean}>} missions - le missioni del giocatore
 * @returns {void}
 */
export function saveMissionSnapshot(missions) {
  const snapshot = missions.map(({ code, isCompleted }) => ({ code, isCompleted }));
  sessionStorage.setItem(STORAGE_KEY, JSON.stringify(snapshot));
}

/**
 * Legge lo stato salvato delle missioni e lo cancella.
 * @returns {Array<{code: string, isCompleted: boolean}>|null} lo stato salvato, oppure null se non c'è
 * @throws {Error} se i dati salvati non sono validi
 */
export function takeMissionSnapshot() {
  const stored = sessionStorage.getItem(STORAGE_KEY);
  if (stored === null) return null;

  sessionStorage.removeItem(STORAGE_KEY);
  const snapshot = JSON.parse(stored);
  if (!Array.isArray(snapshot) || snapshot.some((mission) => (
    !mission || typeof mission.code !== 'string' || typeof mission.isCompleted !== 'boolean'
  ))) {
    throw new Error('Lo stato precedente delle missioni non è valido.');
  }

  return snapshot;
}

/**
 * Cancella lo stato salvato delle missioni.
 * @returns {void}
 */
export function clearMissionSnapshot() {
  sessionStorage.removeItem(STORAGE_KEY);
}

const STORAGE_KEY = 'dreamscape.missions-before-match';

export function saveMissionSnapshot(missions) {
  const snapshot = missions.map(({ code, isCompleted }) => ({ code, isCompleted }));
  sessionStorage.setItem(STORAGE_KEY, JSON.stringify(snapshot));
}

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

export function clearMissionSnapshot() {
  sessionStorage.removeItem(STORAGE_KEY);
}

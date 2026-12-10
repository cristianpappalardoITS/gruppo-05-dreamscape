import { api } from '../../api.js';

// Quanti pacchetti si comprano con "x10"
export const BULK_COUNT = 10;

/**
 * Compra i pacchetti uno dopo l'altro.
 * Se un acquisto fallisce, conserva gli ID già ottenuti e restituisce l'errore.
 * @param {{id: string}} pack - il pacchetto da comprare
 * @param {number} count - quanti comprarne
 * @param {function(number): void} [onProgress] - riceve quanti ne sono stati comprati finora
 * @returns {Promise<{openingIds: string[], error: Error|null, requestedCount: number, completedCount: number}>} l'esito degli acquisti
 */
export async function buyPacks(pack, count, onProgress) {
  const openingIds = [];

  for (let bought = 0; bought < count; bought += 1) {
    try {
      const opening = await api(`/packs/${pack.id}/open`, {
        method: 'POST',
      });

      openingIds.push(opening.openingId);
      onProgress?.(openingIds.length);
    } catch (error) {
      return {
        openingIds,
        error,
        requestedCount: count,
        completedCount: openingIds.length,
      };
    }
  }

  return {
    openingIds,
    error: null,
    requestedCount: count,
    completedCount: openingIds.length,
  };
}

/**
 * Pagina dell'apertura: con più pacchetti la serie va nell'indirizzo (?serie=id1,id2,...),
 * così ogni pacchetto si apre nella sua pagina e alla fine c'è il riepilogo.
 * @param {string[]} openingIds - gli id delle aperture
 * @returns {string} l'indirizzo della prima apertura
 */
export function openingUrl(openingIds) {
  const [first] = openingIds;

  return openingIds.length > 1
    ? `/negozio/apertura/${first}?serie=${openingIds.join(',')}`
    : `/negozio/apertura/${first}`;
}

/**
 * Restituisce l'indirizzo del riepilogo di più pacchetti.
 * @param {string[]} openingIds - gli id delle aperture
 * @returns {string} l'indirizzo del riepilogo
 */
export function seriesSummaryUrl(openingIds) {
  return `/negozio/riepilogo?serie=${openingIds.join(',')}`;
}

/**
 * Legge la serie dall'indirizzo.
 * @returns {string[]} gli id delle aperture, vuoto se non c'è una serie
 */
export function seriesFromLocation() {
  const value = new URLSearchParams(window.location.search).get('serie');
  return value ? value.split(',').filter(Boolean) : [];
}

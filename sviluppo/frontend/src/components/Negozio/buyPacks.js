
import { api } from '../../api.js';

// Quanti pacchetti si comprano con "x10"
export const BULK_COUNT = 10;

// Compra i pacchetti uno dopo l'altro.
// Se un acquisto fallisce, conserva gli ID già ottenuti e restituisce l'errore.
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

// Pagina dell'apertura
export function openingUrl(openingIds) {
  const [first] = openingIds;

  return openingIds.length > 1
    ? `/negozio/apertura/${first}?serie=${openingIds.join(',')}`
    : `/negozio/apertura/${first}?serie=${first}`;
}

export function seriesSummaryUrl(openingIds) {
  return `/negozio/riepilogo?serie=${openingIds.join(',')}`;
}

// Legge la serie dall'indirizzo
export function seriesFromLocation() {
  const value = new URLSearchParams(window.location.search).get('serie');
  return value ? value.split(',').filter(Boolean) : [];
}

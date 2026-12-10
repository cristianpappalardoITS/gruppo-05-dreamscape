import { useSyncExternalStore } from 'react';
import { isMuted, subscribeMuted } from './soundEngine.js';

/**
 * Muto comune del gioco: tutti i pulsanti del suono della pagina restano allineati.
 * @returns {boolean} true se l'audio è spento
 */
export default function useMuted() {
  return useSyncExternalStore(subscribeMuted, isMuted, () => true);
}

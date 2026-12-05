import { useSyncExternalStore } from 'react';
import { isMuted, subscribeMuted } from './soundEngine.js';

// Muto comune del gioco: tutti i pulsanti del suono della pagina restano allineati
export default function useMuted() {
  return useSyncExternalStore(subscribeMuted, isMuted, () => true);
}

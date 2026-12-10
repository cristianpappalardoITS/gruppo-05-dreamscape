// Suoni della partita, a tema sogno come quelli dei pacchetti: ogni momento del round ha il suo
// (pescata, attacco, effetto, danno al giocatore, carta negli scarti) e la fine ha un tema diverso
// per vittoria, sconfitta e pareggio. La partita suona da sola: se il browser non ha ancora
// sbloccato l'audio (serve un clic sulla pagina) il suono si salta, per non arrivare in ritardo.
// Il motore (muto, sblocco dell'audio, campanelli e soffi) è in Comuni/soundEngine.js.

import { NOTES, bell, pad, sparkle, thump, whoosh, withAudio } from '../Comuni/soundEngine.js';

export { isMuted, setMuted, unlock, unlockOnFirstGesture } from '../Comuni/soundEngine.js';

const { C4, G4, A4, C5, D5, E5, G5, A5, C6, E6, G6 } = NOTES;
const E4 = 329.63;

/**
 * Suona solo se l'audio è già pronto.
 * @param {function(AudioContext): void} sound - la funzione che suona
 * @returns {void}
 */
const play = (sound) => withAudio(sound, { waitForUnlock: false });

/**
 * Inizio della partita: un colpo lontano, un accordo che si apre e tre campanelli che salgono.
 * @returns {void}
 */
export function playMatchStart() {
  play((ctx) => {
    thump(ctx, 0, 70, 0.35, 0.8);
    pad(ctx, [C4, G4, C5], 0, 1.6, 0.04);
    [C5, G5, C6].forEach((note, position) => bell(ctx, note, 0.15 + position * 0.12, 1.2, 0.08));
  });
}

/**
 * Pescata: la carta scivola dal mazzo (soffio) e si gira (fruscio con un campanello leggero)
 * @returns {void}
 */
export function playCardDraw() {
  play((ctx) => {
    whoosh(ctx, 0, 0.35, 600, 2500, 0.08);
    whoosh(ctx, 0.4, 0.15, 3000, 1200, 0.07);
    bell(ctx, E6, 0.45, 0.5, 0.05);
  });
}

/**
 * Attacco: un fendente d'aria veloce e il colpo sulla carta.
 * @returns {void}
 */
export function playAttack() {
  play((ctx) => {
    whoosh(ctx, 0, 0.18, 4000, 700, 0.14);
    thump(ctx, 0.16, 160, 0.32, 0.25);
    whoosh(ctx, 0.16, 0.12, 1800, 500, 0.1);
  });
}

/**
 * Effetto di una carta: scintillio che sale, come la magia che si accende.
 * @returns {void}
 */
export function playEffect() {
  play((ctx) => {
    whoosh(ctx, 0, 0.6, 800, 6000, 0.05);
    [E5, A5, E6].forEach((note, position) => bell(ctx, note, position * 0.06, 0.9, 0.07));
    sparkle(ctx, 0.15, 6, 0.035);
  });
}

/**
 * Il giocatore perde punti vita: un colpo grave e dei rintocchi che scendono mentre i punti
 * calano (al massimo 8, anche se il danno è più grande). delay: secondi di attesa prima del colpo.
 * @param {number} amount - i punti vita persi
 * @param {number} [delay=0] - i secondi di attesa
 * @returns {void}
 */
export function playPlayerDamage(amount, delay = 0) {
  play((ctx) => {
    thump(ctx, delay, 65, 0.45, 0.6);
    whoosh(ctx, delay, 0.5, 400, 90, 0.08);
    const ticks = Math.min(Math.max(amount, 1), 8);
    for (let tick = 0; tick < ticks; tick += 1) {
      bell(ctx, A5 * (1 - tick * 0.04), delay + 0.08 + tick * (0.55 / ticks), 0.25, 0.04);
    }
  });
}

/**
 * Carta eliminata: vola via verso gli scarti e si posa sul mucchio.
 * @returns {void}
 */
export function playDiscard() {
  play((ctx) => {
    whoosh(ctx, 0, 0.45, 1600, 300, 0.09);
    thump(ctx, 0.45, 220, 0.12, 0.15);
  });
}

/**
 * Vittoria: scala che sale, accordo pieno e scintillio.
 * @returns {void}
 */
export function playVictory() {
  play((ctx) => {
    [C5, E5, G5, C6].forEach((note, position) => bell(ctx, note, position * 0.13, 1.4, 0.12));
    pad(ctx, [C4, G4, C5, E5], 0.5, 2.8, 0.05);
    bell(ctx, G6, 0.75, 2.2, 0.1);
    sparkle(ctx, 0.7, 14);
  });
}

/**
 * Sconfitta: tre note che scendono piano su un accordo malinconico.
 * @returns {void}
 */
export function playDefeat() {
  play((ctx) => {
    [A4, E4, C4].forEach((note, position) => bell(ctx, note, position * 0.32, 1.6, 0.11));
    pad(ctx, [A4 / 2, C4, E4], 0.2, 2.6, 0.045);
  });
}

/**
 * Pareggio: due note sospese, né allegre né tristi.
 * @returns {void}
 */
export function playTie() {
  play((ctx) => {
    bell(ctx, G4, 0, 1.6, 0.11);
    bell(ctx, D5, 0.3, 1.8, 0.1);
    pad(ctx, [G4 / 2, D5 / 2, G4], 0.1, 2.4, 0.04);
  });
}

// Suoni dell'apertura dei pacchetti, a tema sogno: campanelli, carillon e un'eco morbida.
// L'apertura è un soffio con una scala che sale; ogni carta è un fruscio più un suono che cresce
// con la rarità, fino all'accordo delle Leggendarie; la full art aggiunge uno scintillio in alto.
// Il motore (muto, sblocco dell'audio al clic, campanelli e soffi) è in Comuni/soundEngine.js.

import { NOTES, bell, pad, sparkle, whoosh, withAudio } from '../Comuni/soundEngine.js';

export { isMuted, setMuted, unlock } from '../Comuni/soundEngine.js';

const { C5, D5, E5, G5, A5, C6, D6, E6, G6, C7 } = NOTES;

/**
 * Apertura del pacchetto: un soffio che sale e una scala di campanelli.
 * @returns {void}
 */
export function playOpen() {
  withAudio((ctx) => {
    whoosh(ctx, 0, 0.9, 300, 4000, 0.1);
    [C5, D5, E5, G5, A5, C6].forEach((note, position) => {
      bell(ctx, note, 0.25 + position * 0.07, 1.0, 0.08);
    });
  });
}

/**
 * Suono di una carta appena uscita: rarity è il codice (COMMON, RARE, EPIC, LEGENDARY)
 * @param {string} rarity - il codice della rarità
 * @param {boolean} [fullArt=false] - true per una full art
 * @returns {void}
 */
export function playReveal(rarity, fullArt = false) {
  withAudio((ctx) => revealSound(ctx, rarity, fullArt));
}

/**
 * Compone il suono di una carta, più ricco con la rarità.
 * @param {AudioContext} ctx - il contesto audio
 * @param {string} rarity - il codice della rarità
 * @param {boolean} fullArt - true per una full art
 * @returns {void}
 */
function revealSound(ctx, rarity, fullArt) {
  // Fruscio della carta che si gira
  whoosh(ctx, 0, 0.18, 2500, 900, 0.07);
  const start = 0.08;

  if (rarity === 'RARE') {
    bell(ctx, E5, start, 1.0, 0.11);
    bell(ctx, A5, start + 0.1, 1.2, 0.11);
  } else if (rarity === 'EPIC') {
    [E5, G5, C6, E6].forEach((note, position) => bell(ctx, note, start + position * 0.08, 1.3, 0.1));
    pad(ctx, [C5, E5, G5], start, 1.6, 0.035);
    sparkle(ctx, start + 0.35, 5);
  } else if (rarity === 'LEGENDARY') {
    // Arpa che sale, poi un accordo pieno che resta sospeso
    [C5, E5, G5, C6, E6, G6].forEach((note, position) => bell(ctx, note, start + position * 0.07, 1.6, 0.1));
    whoosh(ctx, start + 0.2, 1.4, 400, 6000, 0.05);
    pad(ctx, [C5 / 2, G5 / 2, C5, E5], start + 0.3, 2.6, 0.05);
    bell(ctx, C6, start + 0.55, 2.2, 0.14);
    sparkle(ctx, start + 0.6, 12);
  } else {
    bell(ctx, [C6, D6, E6][Math.floor(Math.random() * 3)], start, 0.8, 0.14);
  }

  // Full art: un ultimo scintillio molto in alto, come una stella che si accende
  if (fullArt) {
    bell(ctx, C7, start + 1.1, 2.0, 0.08);
    bell(ctx, G6 * 2, start + 1.25, 1.6, 0.05);
    sparkle(ctx, start + 1.2, 8, 0.03);
  }
}

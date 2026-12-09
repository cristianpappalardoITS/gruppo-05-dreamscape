// Motore dei suoni del gioco, fatto con la Web Audio API (nessun file audio): un solo contesto audio,
// un'uscita comune con un'eco morbida e i "mattoni" con cui sono fatti i suoni (campanello, accordo,
// soffio, scintillio, colpo). Lo usano i suoni dell'apertura dei pacchetti e della partita.
// Il muto vale per tutto il gioco (suoni e musiche) e si ricorda nel browser; di base l'audio è spento.
// I browser fanno partire l'audio solo dopo un clic: per questo unlock() va chiamato da un clic.

const MUTE_KEY = 'dreamscape-suono-muto';
// Evento mandato a ogni cambio del muto: lo ascoltano i pulsanti del suono e le musiche
const MUTE_EVENT = 'dreamscape-suono-muto';

// Scala pentatonica di Do (in Hz): le note stanno sempre bene insieme
export const NOTES = {
  C4: 261.63,
  G4: 392,
  A4: 440,
  C5: 523.25,
  D5: 587.33,
  E5: 659.25,
  G5: 783.99,
  A5: 880,
  C6: 1046.5,
  D6: 1174.66,
  E6: 1318.51,
  G6: 1567.98,
  C7: 2093,
};

let context = null;
let output = null;

/**
 * Restituisce il contesto audio, creandolo la prima volta.
 * @returns {AudioContext|null} il contesto, oppure null se il browser non lo ha
 */
function audio() {
  if (!context) {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return null;
    context = new AudioContext();
  }
  return context;
}

/**
 * Contesto audio comune (lo usano anche le musiche, in Comuni/music.js)
 * @returns {AudioContext|null} il contesto, oppure null se il browser non lo ha
 */
export function getAudioContext() {
  return audio();
}

/**
 * Uscita comune: volume generale, un'eco morbida (riverbero) e un compressore che evita i picchi.
 * @param {AudioContext} ctx - il contesto audio
 * @returns {AudioNode} il nodo a cui collegare i suoni
 */
function destination(ctx) {
  if (output) return output;

  const master = ctx.createGain();
  master.gain.value = 1.6;

  const compressor = ctx.createDynamicsCompressor();
  compressor.threshold.value = -10;
  compressor.ratio.value = 4;

  const reverb = ctx.createConvolver();
  reverb.buffer = reverbImpulse(ctx, 2.2);
  const wet = ctx.createGain();
  wet.gain.value = 0.35;

  master.connect(compressor);
  master.connect(reverb);
  reverb.connect(wet).connect(compressor);
  compressor.connect(ctx.destination);

  output = master;
  return output;
}

/**
 * Coda del riverbero: rumore che si spegne piano, in stereo.
 * @param {AudioContext} ctx - il contesto audio
 * @param {number} seconds - la durata della coda
 * @returns {AudioBuffer} il rumore da usare per il riverbero
 */
function reverbImpulse(ctx, seconds) {
  const length = Math.floor(ctx.sampleRate * seconds);
  const impulse = ctx.createBuffer(2, length, ctx.sampleRate);
  for (let channel = 0; channel < 2; channel += 1) {
    const data = impulse.getChannelData(channel);
    for (let i = 0; i < length; i += 1) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / length) ** 3;
    }
  }
  return impulse;
}

/**
 * Dice se l'audio del gioco è spento. Di base lo è.
 * @returns {boolean} true se è spento
 */
export function isMuted() {
  try {
    const preference = window.localStorage.getItem(MUTE_KEY);
    return preference === null || preference === '1';
  } catch {
    return true;
  }
}

/**
 * Accende o spegne l'audio del gioco e avvisa chi ascolta.
 * @param {boolean} muted - true per spegnerlo
 * @returns {void}
 */
export function setMuted(muted) {
  try {
    window.localStorage.setItem(MUTE_KEY, muted ? '1' : '0');
  } catch {
    // Senza localStorage il muto vale solo per questa pagina
  }
  window.dispatchEvent(new Event(MUTE_EVENT));
}

/**
 * Chiama onChange a ogni cambio del muto. Restituisce la funzione che toglie l'ascolto.
 * @param {Function} onChange - la funzione da chiamare
 * @returns {Function} la funzione che toglie l'ascolto
 */
export function subscribeMuted(onChange) {
  window.addEventListener(MUTE_EVENT, onChange);
  return () => window.removeEventListener(MUTE_EVENT, onChange);
}

/**
 * Da chiamare dentro un clic: sblocca l'audio del browser
 * (Safari vuole anche un suono partito dentro il clic: si suona un campione muto)
 * @returns {void}
 */
export function unlock() {
  const ctx = audio();
  if (!ctx) return;
  if (ctx.state !== 'running') ctx.resume().catch(() => {});
  const silence = ctx.createBufferSource();
  silence.buffer = ctx.createBuffer(1, 1, ctx.sampleRate);
  silence.connect(ctx.destination);
  silence.start();
}

/**
 * Con l'audio acceso, sblocca l'audio al primo clic o tasto sulla pagina (per le pagine che
 * suonano da sole, come la partita). Restituisce la funzione che toglie l'ascolto.
 * @returns {Function} la funzione che toglie l'ascolto
 */
export function unlockOnFirstGesture() {
  const onGesture = () => {
    if (!isMuted()) unlock();
    window.removeEventListener('pointerdown', onGesture);
    window.removeEventListener('keydown', onGesture);
  };
  window.addEventListener('pointerdown', onGesture);
  window.addEventListener('keydown', onGesture);
  return () => {
    window.removeEventListener('pointerdown', onGesture);
    window.removeEventListener('keydown', onGesture);
  };
}

/**
 * Suona solo con l'audio acceso. Se l'audio non è ancora pronto (il browser lo sta riprendendo o
 * aspetta un clic): con waitForUnlock il suono parte appena è pronto (come nell'apertura dei
 * pacchetti), altrimenti solo se è pronto entro un attimo (nella partita un suono in ritardo
 * cadrebbe su un altro momento)
 * @param {function(AudioContext): void} play - la funzione che suona
 * @param {object} [options] - le opzioni
 * @param {boolean} [options.waitForUnlock=true] - true per aspettare che l'audio sia pronto
 * @returns {void}
 */
export function withAudio(play, { waitForUnlock = true } = {}) {
  if (isMuted()) return;
  const ctx = audio();
  if (!ctx) return;
  if (ctx.state === 'running') {
    play(ctx);
    return;
  }
  const asked = performance.now();
  ctx.resume()
    .then(() => {
      if (waitForUnlock || performance.now() - asked < 250) play(ctx);
    })
    .catch(() => {});
}

/**
 * Campanello: una nota con le armoniche "di metallo" (come una celesta), che si spegne piano.
 * @param {AudioContext} ctx - il contesto audio
 * @param {number} frequency - la frequenza in Hz
 * @param {number} start - tra quanti secondi parte
 * @param {number} [duration=1.2] - la durata in secondi
 * @param {number} [volume=0.12] - il volume
 * @returns {void}
 */
export function bell(ctx, frequency, start, duration = 1.2, volume = 0.12) {
  const at = ctx.currentTime + start;
  const partials = [
    [1, 1],
    [2.76, 0.35],
    [5.4, 0.12],
  ];
  partials.forEach(([ratio, level]) => {
    const oscillator = ctx.createOscillator();
    const gain = ctx.createGain();
    const length = duration / ratio ** 0.5;
    oscillator.type = 'sine';
    oscillator.frequency.setValueAtTime(frequency * ratio, at);
    gain.gain.setValueAtTime(0.0001, at);
    gain.gain.exponentialRampToValueAtTime(volume * level, at + 0.005);
    gain.gain.exponentialRampToValueAtTime(0.0001, at + length);
    oscillator.connect(gain).connect(destination(ctx));
    oscillator.start(at);
    oscillator.stop(at + length + 0.05);
  });
}

/**
 * Accordo tenuto e morbido (come un coro lontano): entra piano e sfuma.
 * @param {AudioContext} ctx - il contesto audio
 * @param {number[]} frequencies - le frequenze dell'accordo in Hz
 * @param {number} start - tra quanti secondi parte
 * @param {number} duration - la durata in secondi
 * @param {number} [volume=0.05] - il volume
 * @returns {void}
 */
export function pad(ctx, frequencies, start, duration, volume = 0.05) {
  const at = ctx.currentTime + start;
  frequencies.forEach((frequency) => {
    [-4, 4].forEach((detune) => {
      const oscillator = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();
      oscillator.type = 'triangle';
      oscillator.frequency.setValueAtTime(frequency, at);
      oscillator.detune.setValueAtTime(detune, at);
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(1800, at);
      gain.gain.setValueAtTime(0.0001, at);
      gain.gain.exponentialRampToValueAtTime(volume, at + duration * 0.3);
      gain.gain.exponentialRampToValueAtTime(0.0001, at + duration);
      oscillator.connect(filter).connect(gain).connect(destination(ctx));
      oscillator.start(at);
      oscillator.stop(at + duration + 0.05);
    });
  });
}

/**
 * Soffio d'aria: rumore filtrato che si sposta da una frequenza all'altra (verso l'alto o il basso)
 * @param {AudioContext} ctx - il contesto audio
 * @param {number} start - tra quanti secondi parte
 * @param {number} duration - la durata in secondi
 * @param {number} from - la frequenza di partenza in Hz
 * @param {number} to - la frequenza di arrivo in Hz
 * @param {number} [volume=0.12] - il volume
 * @returns {void}
 */
export function whoosh(ctx, start, duration, from, to, volume = 0.12) {
  const at = ctx.currentTime + start;
  const length = Math.floor(ctx.sampleRate * duration);
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i += 1) data[i] = Math.random() * 2 - 1;

  const noise = ctx.createBufferSource();
  const filter = ctx.createBiquadFilter();
  const gain = ctx.createGain();
  noise.buffer = buffer;
  filter.type = 'bandpass';
  filter.Q.value = 1.2;
  filter.frequency.setValueAtTime(from, at);
  filter.frequency.exponentialRampToValueAtTime(to, at + duration);
  gain.gain.setValueAtTime(0.0001, at);
  gain.gain.exponentialRampToValueAtTime(volume, at + duration * 0.4);
  gain.gain.exponentialRampToValueAtTime(0.0001, at + duration);
  noise.connect(filter).connect(gain).connect(destination(ctx));
  noise.start(at);
  noise.stop(at + duration + 0.05);
}

/**
 * Scintillio: note acute e leggere a caso, come polvere di stelle.
 * @param {AudioContext} ctx - il contesto audio
 * @param {number} start - tra quanti secondi parte
 * @param {number} count - quante note
 * @param {number} [volume=0.04] - il volume
 * @returns {void}
 */
export function sparkle(ctx, start, count, volume = 0.04) {
  const notes = [NOTES.C6, NOTES.D6, NOTES.E6, NOTES.G6, NOTES.C7];
  for (let i = 0; i < count; i += 1) {
    const note = notes[Math.floor(Math.random() * notes.length)];
    bell(ctx, note * 2, start + i * 0.07 + Math.random() * 0.04, 0.5, volume);
  }
}

/**
 * Colpo sordo e morbido (come un tamburo lontano): una nota grave che scende subito.
 * @param {AudioContext} ctx - il contesto audio
 * @param {number} start - tra quanti secondi parte
 * @param {number} [frequency=110] - la frequenza di partenza in Hz
 * @param {number} [volume=0.3] - il volume
 * @param {number} [duration=0.35] - la durata in secondi
 * @returns {void}
 */
export function thump(ctx, start, frequency = 110, volume = 0.3, duration = 0.35) {
  const at = ctx.currentTime + start;
  const oscillator = ctx.createOscillator();
  const gain = ctx.createGain();
  oscillator.type = 'sine';
  oscillator.frequency.setValueAtTime(frequency, at);
  oscillator.frequency.exponentialRampToValueAtTime(frequency * 0.45, at + duration);
  gain.gain.setValueAtTime(0.0001, at);
  gain.gain.exponentialRampToValueAtTime(volume, at + 0.008);
  gain.gain.exponentialRampToValueAtTime(0.0001, at + duration);
  oscillator.connect(gain).connect(destination(ctx));
  oscillator.start(at);
  oscillator.stop(at + duration + 0.05);
}

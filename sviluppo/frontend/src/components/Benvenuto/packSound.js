// Suoni dell'apertura dei pacchetti, fatti con la Web Audio API (nessun file audio).
// Tema dei sogni: campanelli, carillon e un'eco morbida. L'apertura è un soffio con una scala
// che sale; ogni carta è un fruscio più un suono che cresce con la rarità, fino all'accordo
// delle Leggendarie; la full art aggiunge uno scintillio in alto. Il muto si ricorda nel browser.
// I browser fanno partire l'audio solo dopo un clic: per questo unlock() va chiamato da un clic
// (es. "Apri il pacchetto").

const MUTE_KEY = 'dreamscape-suono-muto';

// Scala pentatonica di Do (in Hz): le note stanno sempre bene insieme
const C5 = 523.25;
const D5 = 587.33;
const E5 = 659.25;
const G5 = 783.99;
const A5 = 880;
const C6 = 1046.5;
const D6 = 1174.66;
const E6 = 1318.51;
const G6 = 1567.98;
const C7 = 2093;

let context = null;
let output = null;

function audio() {
  if (!context) {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return null;
    context = new AudioContext();
  }
  return context;
}

// Uscita comune: volume generale, un'eco morbida (riverbero) e un compressore che evita i picchi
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

// Coda del riverbero: rumore che si spegne piano, in stereo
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

export function isMuted() {
  try {
    const preference = window.localStorage.getItem(MUTE_KEY);
    return preference === null || preference === '1';
  } catch {
    return true;
  }
}

export function setMuted(muted) {
  try {
    window.localStorage.setItem(MUTE_KEY, muted ? '1' : '0');
  } catch {
    // Senza localStorage il muto vale solo per questa pagina
  }
}

// Da chiamare dentro un clic: sblocca l'audio del browser
export function unlock() {
  const ctx = audio();
  if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {});
}

// Suona solo con l'audio sbloccato (dopo un clic); se è ancora sospeso prova a riprenderlo
function withAudio(play) {
  if (isMuted()) return;
  const ctx = audio();
  if (!ctx) return;
  if (ctx.state === 'running') play(ctx);
  else ctx.resume().then(() => play(ctx)).catch(() => {});
}

// Campanello: una nota con le armoniche "di metallo" (come una celesta), che si spegne piano
function bell(ctx, frequency, start, duration = 1.2, volume = 0.12) {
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

// Accordo tenuto e morbido (come un coro lontano): entra piano e sfuma
function pad(ctx, frequencies, start, duration, volume = 0.05) {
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

// Soffio d'aria: rumore filtrato che si sposta da grave ad acuto (o al contrario)
function whoosh(ctx, start, duration, from, to, volume = 0.12) {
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

// Scintillio: note acute e leggere a caso, come polvere di stelle
function sparkle(ctx, start, count, volume = 0.04) {
  const notes = [C6, D6, E6, G6, C7];
  for (let i = 0; i < count; i += 1) {
    const note = notes[Math.floor(Math.random() * notes.length)];
    bell(ctx, note * 2, start + i * 0.07 + Math.random() * 0.04, 0.5, volume);
  }
}

// Apertura del pacchetto: un soffio che sale e una scala di campanelli
export function playOpen() {
  withAudio((ctx) => {
    whoosh(ctx, 0, 0.9, 300, 4000, 0.1);
    [C5, D5, E5, G5, A5, C6].forEach((note, position) => {
      bell(ctx, note, 0.25 + position * 0.07, 1.0, 0.08);
    });
  });
}

// Suono di una carta appena uscita: rarity è il codice (COMMON, RARE, EPIC, LEGENDARY)
export function playReveal(rarity, fullArt = false) {
  withAudio((ctx) => revealSound(ctx, rarity, fullArt));
}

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

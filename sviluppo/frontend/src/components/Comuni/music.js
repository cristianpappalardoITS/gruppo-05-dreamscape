// Musiche del gioco: due brani in mp3 (public/audio) che girano a ripetizione.
// "menu" nelle pagine del giocatore, "battaglia" nella partita. Seguono il muto comune dei suoni
// (Comuni/soundEngine.js): con l'audio spento non partono.
// I browser fanno partire l'audio solo dopo un clic o un tasto: la musica parte al primo gesto
// sulla pagina. Ogni cambio di pagina ricarica il gioco: il punto del brano si salva in
// sessionStorage e la musica riprende da lì.

import { getAudioContext, isMuted, subscribeMuted } from './soundEngine.js';

const TRACKS = {
  menu: { src: '/audio/musica-menu.mp3', volume: 0.3 },
  battaglia: { src: '/audio/musica-battaglia.mp3', volume: 0.3 },
};

const POSITION_KEY = 'dreamscape-musica-';
const FADE_SECONDS = 1.2;

// Brano in corso: { name, element, gain, volume }
let current = null;
let listening = false;

function savedPosition(name) {
  try {
    return Number(window.sessionStorage.getItem(POSITION_KEY + name)) || 0;
  } catch {
    return 0;
  }
}

function savePosition() {
  if (!current) return;
  try {
    window.sessionStorage.setItem(POSITION_KEY + current.name, String(current.element.currentTime));
  } catch {
    // Senza sessionStorage la musica riparte dall'inizio a ogni pagina
  }
}

// Volume del brano: con la Web Audio API (su iPhone il volume dell'elemento audio non si cambia)
function setVolume(value, seconds) {
  if (!current) return;
  if (!current.gain) {
    current.element.volume = value;
    return;
  }
  const { gain } = current;
  const now = gain.context.currentTime;
  gain.gain.cancelScheduledValues(now);
  gain.gain.setValueAtTime(gain.gain.value, now);
  gain.gain.linearRampToValueAtTime(value, now + seconds);
}

function load(name) {
  const track = TRACKS[name];
  const element = new Audio(track.src);
  element.loop = true;
  element.preload = 'auto';

  const position = savedPosition(name);
  if (position > 0) {
    element.addEventListener('loadedmetadata', () => {
      if (element.currentTime < 1 && position < element.duration) element.currentTime = position;
    }, { once: true });
  }

  let gain = null;
  const ctx = getAudioContext();
  if (ctx) {
    gain = ctx.createGain();
    gain.gain.value = 0;
    ctx.createMediaElementSource(element).connect(gain).connect(ctx.destination);
  } else {
    element.volume = 0;
  }
  return { name, element, gain, volume: track.volume, pausing: false };
}

// Prova a far suonare la musica: se il browser aspetta un clic, riprova al primo gesto
function tryPlay() {
  if (!current || isMuted() || document.hidden) return;
  const ctx = getAudioContext();
  if (ctx && ctx.state !== 'running') ctx.resume().catch(() => {});
  if (!current.element.paused) {
    // Riacceso mentre si stava spegnendo: torna su
    if (current.pausing) {
      current.pausing = false;
      setVolume(current.volume, FADE_SECONDS);
    }
    return;
  }
  const playing = current;
  playing.element.play()
    .then(() => {
      if (current === playing) setVolume(playing.volume, FADE_SECONDS);
    })
    .catch(() => {});
}

function pause() {
  if (!current || current.element.paused) return;
  savePosition();
  setVolume(0, 0.3);
  const paused = current;
  paused.pausing = true;
  setTimeout(() => {
    if (current === paused && paused.pausing) {
      paused.pausing = false;
      paused.element.pause();
    }
  }, 350);
}

function listen() {
  if (listening) return;
  listening = true;
  subscribeMuted(() => (isMuted() ? pause() : tryPlay()));
  window.addEventListener('pointerdown', tryPlay, true);
  window.addEventListener('keydown', tryPlay, true);
  document.addEventListener('visibilitychange', () => (document.hidden ? pause() : tryPlay()));
  window.addEventListener('pagehide', savePosition);
}

// Fa partire (o continua) il brano "menu" o "battaglia"
export function startMusic(name) {
  if (!TRACKS[name] || current?.name === name) return;
  listen();
  if (current) {
    savePosition();
    current.element.pause();
  }
  current = load(name);
  tryPlay();
}

// Abbassa la musica per qualche secondo (sotto i temi di fine partita), poi la riporta su
export function duckMusic(seconds) {
  if (!current || current.element.paused || current.pausing) return;
  const ducked = current;
  setVolume(ducked.volume * 0.2, 0.4);
  setTimeout(() => {
    if (current === ducked && !ducked.pausing && !ducked.element.paused) setVolume(ducked.volume, 1.5);
  }, seconds * 1000);
}

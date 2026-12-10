import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { api } from '../api.js';
import HomeHeader from '../components/home/HomeHeader';
import Card from '../components/Carta/Card';
import CardZoom from '../components/Carta/CardZoom';
import { CARD_BACK_URL } from '../components/Carta/cardBack';
import { takeMissionSnapshot } from '../components/Comuni/missionSnapshot.js';
import { duckMusic } from '../components/Comuni/music.js';
import SoundIcon from '../components/Comuni/SoundIcon';
import useMuted from '../components/Comuni/useMuted.js';
import FullscreenButton from '../components/SchermoIntero/FullscreenButton';
import useFullscreen from '../components/SchermoIntero/useFullscreen';
import { buildNames, combatCards, describeRound, discardPiles, endReasonNames, sideNumbers, startFields } from '../components/Partita/matchLog.js';
import {
  playAttack, playCardDraw, playDefeat, playDiscard, playEffect, playMatchStart, playPlayerDamage,
  playTie, playVictory, setMuted, unlock, unlockOnFirstGesture,
} from '../components/Partita/matchSound.js';
import '../styles/home.css';
import '../components/Collezione/Collezione.css';
import '../components/Mazzi/Mazzi.css';
import '../components/Dashboard/Dashboard.css';
import '../components/Partita/Partita.css';

// Momenti di un round mostrato con le animazioni, in ordine, con quanto dura ognuno:
// pescata (la carta vola dal mazzo e si gira), scontro (danni e punti vita), carta eliminata che
// va negli scarti, fine. Un momento senza niente da mostrare si salta.
const ROUND_STEPS = { draw: 700, combat: 1200, discard: 650 };
// Pausa a round finito, prima del round dopo nella riproduzione automatica
const PLAY_PAUSE_MS = 600;

/**
 * Con "riduci movimento" nelle impostazioni del sistema i round si mostrano già finiti.
 * @returns {boolean} true se è attivo
 */
const prefersReducedMotion = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;

const phaseNames = { START: 'Inizio', COMBAT: 'Combattimento', END: 'Fine' };

/**
 * Carta sul campo o negli scarti: la carta montata se i dati completi sono arrivati
 * (GET /cards/{cardId}), altrimenti un segnaposto con il nome dalla copia del mazzo.
 * @param {object} props - le proprietà del componente
 * @param {object} [props.card] - la carta completa
 * @param {object} [props.snapshot] - la copia della carta nel mazzo
 * @returns {JSX.Element}
 */
function FieldCard({ card, snapshot }) {
  if (card) return <Card card={card} />;
  return (
    <div className="arena-placeholder">
      <span>{snapshot?.name ?? 'Carta'}</span>
    </div>
  );
}

/**
 * Mazzo coperto: il retro delle carte con le carte che restano. Sotto la carta in cima, uno o due
 * retro sfalsati fanno lo spessore del mazzo (finché ci sono abbastanza carte)
 * @param {object} props - le proprietà del componente
 * @param {number} props.count - le carte che restano
 * @param {React.Ref<HTMLDivElement>} props.ref - il riferimento al mazzo
 * @returns {JSX.Element}
 */
function DeckPile({ count, ref }) {
  return (
    <div className={`arena-pile${count === 0 ? ' is-empty' : ''}`} ref={ref}>
      {count > 2 && <img className="arena-pile__under arena-pile__under--far" src={CARD_BACK_URL} alt="" />}
      {count > 1 && <img className="arena-pile__under" src={CARD_BACK_URL} alt="" />}
      {count > 0 ? <img className="arena-pile__top" src={CARD_BACK_URL} alt="" /> : <span className="arena-pile__empty">Mazzo finito</span>}
      <span className="arena-pile__count">Mazzo {count}</span>
    </div>
  );
}

/**
 * Inclinazione fissa di una carta negli scarti, ricavata dal suo id: tra -9 e +9 gradi, sempre
 * la stessa per quella carta, così il mucchio sembra appoggiato a mano e non cambia tra un round e l'altro.
 * @param {string} cardId - l'id della carta
 * @returns {number} l'inclinazione in gradi
 */
function discardTilt(cardId) {
  let hash = 0;
  for (const char of cardId) hash = (hash * 31 + char.charCodeAt(0)) % 997;
  return (hash % 19) - 9;
}

/**
 * Numero che passa dal valore di prima a quello nuovo contando, in poco più di mezzo secondo
 * (subito con "riduci movimento")
 * @param {number} value - il valore da raggiungere
 * @returns {number} il valore da mostrare adesso
 */
function useCountTo(value) {
  const [shown, setShown] = useState(value);
  const fromRef = useRef(value);
  useEffect(() => {
    const from = fromRef.current;
    fromRef.current = value;
    const duration = from === value || prefersReducedMotion() ? 0 : 600;
    const start = performance.now();
    let frame;
    const tick = (now) => {
      const progress = duration === 0 ? 1 : Math.min((now - start) / duration, 1);
      setShown(Math.round(from + (value - from) * progress));
      if (progress < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [value]);
  return shown;
}

/**
 * Nome e punti vita del giocatore, con la variazione del round. isHit: in questo momento il
 * giocatore perde punti vita (la targhetta trema e si colora di rosso)
 * @param {object} props - le proprietà del componente
 * @param {string} props.name - lo username
 * @param {number} props.life - i punti vita
 * @param {number} props.startingLifePoints - i punti vita iniziali
 * @param {number} props.lifeDelta - la variazione del round
 * @param {boolean} props.isWinner - true se ha vinto
 * @param {boolean} props.isHit - true se sta perdendo punti vita
 * @returns {JSX.Element}
 */
function PlayerPlate({ name, life, startingLifePoints, lifeDelta, isWinner, isHit }) {
  const shownLife = useCountTo(life);
  return (
    <div className={`arena-player${isWinner ? ' is-winner' : ''}${isHit ? ' is-hit' : ''}`}>
      <div className="arena-player__head">
        <span className="arena-avatar" aria-hidden="true">{name.charAt(0).toUpperCase()}</span>
        <strong>{name}</strong>
      </div>
      <div className="arena-life">
        <strong>{shownLife}</strong>
        <span>PV</span>
        {lifeDelta !== 0 && (
          <em className={lifeDelta < 0 ? 'is-loss' : 'is-gain'}>{lifeDelta > 0 ? '+' : ''}{lifeDelta}</em>
        )}
      </div>
      <div className="arena-lifebar" aria-hidden="true">
        {/* Gli effetti possono portare i punti vita sopra quelli iniziali: la barra si ferma al pieno */}
        <span style={{ width: `${Math.min(life / startingLifePoints, 1) * 100}%` }} />
      </div>
    </div>
  );
}

/**
 * Una metà del campo, come nel mockup dell'Arena: mazzo coperto, carta in gioco al centro e scarti
 * con l'ultima carta girata di lato. L'avversario sta in alto, chi guarda in basso, a specchio.
 * step è il momento del round (vedi ROUND_STEPS): la carta pescata vola dal mazzo al campo e si gira,
 * la carta eliminata vola sul mucchio degli scarti. A round finito la carta eliminata è negli scarti.
 * @param {object} props - le proprietà del componente
 * @param {'top'|'bottom'} props.position - la posizione sul tavolo
 * @param {string} props.name - lo username
 * @param {object} props.state - lo stato del lato a fine round
 * @param {number} props.startingLifePoints - i punti vita iniziali
 * @param {number} props.lifeBefore - i punti vita a inizio round
 * @param {string|null} props.cardId - l'id della carta in campo
 * @param {object} [props.card] - la carta completa
 * @param {object} [props.snapshot] - la copia della carta nel mazzo
 * @param {object|null} props.numbers - i numeri di sideNumbers
 * @param {boolean} props.isWinner - true se ha vinto
 * @param {Array} props.discard - gli scarti a fine round
 * @param {Array} props.discardBefore - gli scarti a inizio round
 * @param {boolean} props.drew - true se ha pescato nel round
 * @param {boolean} props.attacked - true se ha attaccato nel round
 * @param {boolean} props.usedEffect - true se ha usato un effetto nel round
 * @param {'draw'|'combat'|'discard'|'done'} props.step - il momento del round
 * @param {function(object): void} props.onZoom - ingrandisce una carta
 * @returns {JSX.Element}
 */
function Side({ position, name, state, startingLifePoints, lifeBefore, cardId, card, snapshot, numbers, isWinner, discard, discardBefore, drew, attacked, usedEffect, step, onZoom }) {
  const eliminated = cardId && !state.cardId;
  const revealed = step !== 'draw';
  const drawing = drew && step === 'draw';
  const dying = eliminated && step === 'discard';
  const gone = eliminated && step === 'done';
  // Nello scontro: la carta che attacca scatta in avanti, quella colpita trema, quella con un
  // effetto si illumina; il giocatore che perde punti vita trema
  const fighting = step === 'combat';
  const hit = fighting && numbers?.damageTaken > 0;
  const playerHit = fighting && (numbers?.lifeDelta ?? 0) < 0;
  const life = Math.max(revealed ? state.lifePoints : lifeBefore, 0);
  const deckRef = useRef(null);
  const activeRef = useRef(null);
  const discardRef = useRef(null);

  // Da dove parte e dove arriva la carta che vola: si misura il mazzo, il campo e gli scarti sulla
  // pagina e si passano le distanze all'animazione CSS (prima che la carta si veda)
  useLayoutEffect(() => {
    const element = activeRef.current;
    if (!element || (!drawing && !dying)) return;
    const from = element.getBoundingClientRect();
    const target = (drawing ? deckRef : discardRef).current?.getBoundingClientRect();
    if (!target) return;
    const dx = target.left + target.width / 2 - (from.left + from.width / 2);
    const dy = target.top + target.height / 2 - (from.top + from.height / 2);
    // Negli scarti la carta è larga quanto il riquadro è alto, meno il margine di 24 px
    const scale = drawing ? target.width / from.width : (target.height - 24) / from.width;
    const turn = (position === 'top' ? 90 : -90) + (cardId ? discardTilt(cardId) : 0);
    element.style.setProperty('--fly-x', `${dx}px`);
    element.style.setProperty('--fly-y', `${dy}px`);
    element.style.setProperty('--fly-s', String(scale));
    element.style.setProperty('--fly-r', `${turn}deg`);
  }, [drawing, dying, position, cardId]);

  const deck = (
    <div className="arena-slot arena-slot--deck">
      <DeckPile count={state.cardsInDeck} ref={deckRef} />
      <PlayerPlate
        name={name}
        life={life}
        startingLifePoints={startingLifePoints}
        lifeDelta={revealed ? numbers?.lifeDelta ?? 0 : 0}
        isWinner={isWinner}
        isHit={playerHit}
      />
    </div>
  );

  // Scarti: le ultime carte appoggiate di lato una sull'altra; si ingrandisce quella in cima.
  // Finché la carta eliminata non è arrivata, il mucchio resta quello di prima
  const pile = eliminated && step !== 'done' ? discardBefore : discard;
  const top = pile[pile.length - 1];
  const discardSlot = (
    <div className="arena-slot arena-slot--discard">
      <div className={`arena-discard${top ? '' : ' is-empty'}`} ref={discardRef}>
        {pile.slice(0, -1).map((item, index, under) => (
          <div
            key={item.cardId}
            className="arena-discard__card arena-discard__card--under"
            style={{ '--tilt': `${discardTilt(item.cardId)}deg`, '--depth': under.length - index }}
            aria-hidden="true"
          >
            <FieldCard card={item.card} snapshot={item.snapshot} />
          </div>
        ))}
        {top ? (
          <button
            type="button"
            key={top.cardId}
            className="arena-discard__card"
            style={{ '--tilt': `${discardTilt(top.cardId)}deg` }}
            onClick={() => onZoom({ cardId: top.cardId, from: position, label: `Scartata da ${name}` })}
            aria-label={`Ultima carta negli scarti di ${name}: ${top.snapshot?.name ?? 'carta'}. Ingrandisci`}
          >
            <FieldCard card={top.card} snapshot={top.snapshot} />
          </button>
        ) : (
          <span className="arena-discard__empty">Scarti</span>
        )}
      </div>
      <span className="arena-discard__count">Scarti {pile === discard ? state.cardsInDiscard : state.cardsInDiscard - 1}</span>
    </div>
  );

  const activeClass = [
    'arena-active',
    eliminated && revealed && 'is-eliminated',
    drawing && 'is-drawing',
    dying && 'is-dying',
    fighting && attacked && 'is-attacking',
    hit && 'is-hit',
    (fighting || drawing) && usedEffect && 'has-effect',
  ]
    .filter(Boolean).join(' ');
  const active = (
    <div className="arena-slot arena-slot--active">
      {cardId ? (
        <>
          {gone ? (
            // La carta eliminata è già negli scarti: resta il posto vuoto
            <div className="arena-active arena-active--gone">
              <span>Eliminata</span>
            </div>
          ) : (
            <button
              type="button"
              key={cardId}
              ref={activeRef}
              className={activeClass}
              onClick={() => onZoom({ cardId, from: position, label: `In campo per ${name}`, numbers })}
              aria-label={`Carta in campo di ${name}: ${snapshot?.name ?? card?.name ?? 'carta'}${eliminated ? ', eliminata' : ''}. Ingrandisci`}
            >
              <FieldCard card={card} snapshot={snapshot} />
              {drawing && <img className="arena-active__back" src={CARD_BACK_URL} alt="" />}
              {eliminated && revealed && <span className="arena-active__stamp">Eliminata</span>}
              {revealed && numbers?.damageTaken > 0 && <span className="arena-active__damage">-{numbers.damageTaken}</span>}
            </button>
          )}
          <div className={`arena-numbers${revealed ? '' : ' is-waiting'}`} aria-label="Attacco e difesa in questo round">
            <span className="arena-number arena-number--attack"><small>ATT</small>{numbers?.attack ?? '-'}</span>
            <span className="arena-number arena-number--defense"><small>DIF</small>{numbers?.defense ?? '-'}</span>
          </div>
        </>
      ) : (
        <div className="arena-active arena-active--none">Nessuna carta in campo</div>
      )}
    </div>
  );

  // In alto: mazzo, carta, scarti. In basso, a specchio: scarti, carta, mazzo.
  return (
    <div className={`arena-row arena-row--${position}`}>
      {position === 'top' ? <>{deck}{active}{discardSlot}</> : <>{discardSlot}{active}{deck}</>}
    </div>
  );
}

/**
 * Riga sotto la carta ingrandita: ATT e DIF del round, se gli effetti li hanno cambiati.
 * @param {object} zoom - la carta ingrandita
 * @param {object} [card] - la carta completa
 * @returns {string|null} il testo, oppure null se i numeri non sono cambiati
 */
function zoomNote(zoom, card) {
  const { numbers } = zoom;
  if (!numbers || !card || (numbers.attack === card.attack && numbers.defense === card.defense)) return null;
  return `In questo round: ATT ${numbers.attack ?? '-'} · DIF ${numbers.defense ?? '-'}`;
}

// Icone dei comandi della riproduzione
const controlIcons = {
  start: 'M6 5v14M19 5 9 12l10 7z',
  back: 'M11 5 4 12l7 7M20 5l-7 7 7 7',
  play: 'M7 4.5v15l13-7.5z',
  pause: 'M7 5h3.5v14H7zM13.5 5H17v14h-3.5z',
  forward: 'M13 5l7 7-7 7M4 5l7 7-7 7',
  end: 'M18 5v14M5 5l10 7-10 7z',
  log: 'M5 6h14M5 12h14M5 18h9',
};

/**
 * Icona di un comando della riproduzione.
 * @param {object} props - le proprietà del componente
 * @param {string} props.name - il nome dell'icona
 * @returns {JSX.Element}
 */
function ControlIcon({ name }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d={controlIcons[name]} />
    </svg>
  );
}

/**
 * Risultato e cronaca di una partita: /partite/{matchId} legge GET /matches/{matchId}.
 * Ricaricare la pagina non fa giocare un'altra partita. Tutto sta in uno schermo: campo, comandi e
 * risultato al centro del tavolo, cronaca in un pannello laterale; c'è anche lo schermo intero.
 * @param {object} props - le proprietà del componente
 * @param {string} props.matchId - l'id della partita
 * @returns {JSX.Element}
 */
export default function MatchPage({ matchId }) {
  const [match, setMatch] = useState(null);
  const [me, setMe] = useState(null);
  // Le carte complete (illustrazione ed effetto), da GET /cards/{cardId}
  const [cardsById, setCardsById] = useState({});
  const [roundIndex, setRoundIndex] = useState(0);
  // Momento del round mostrato: 'draw', 'combat', 'discard' o 'done' (round finito, senza animazioni)
  const [step, setStep] = useState(() => (prefersReducedMotion() ? 'done' : 'draw'));
  // Diventa vero quando si arriva all'ultimo round: solo da lì si vede la barra dei round.
  // Prima la barra (e il totale dei round) toglierebbe la sorpresa su quanto dura la partita
  const [seenEnd, setSeenEnd] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [logOpen, setLogOpen] = useState(false);
  // Carta ingrandita: { cardId, from: 'top' | 'bottom', label, numbers }
  const [zoom, setZoom] = useState(null);
  const [error, setError] = useState(null);
  const [completedMissions, setCompletedMissions] = useState([]);
  const [missionCheckError, setMissionCheckError] = useState(null);
  const muted = useMuted();
  // Ultimo momento che ha già suonato ("round-momento"): ogni momento suona una volta sola
  const soundedRef = useRef(null);
  const fullscreen = useFullscreen();

  useEffect(() => {
    Promise.resolve()
      .then(() => takeMissionSnapshot())
      .then((previousMissions) => {
        if (!previousMissions) return undefined;
        return api('/me/summary').then((summary) => {
          const previousByCode = new Map(previousMissions.map(({ code, isCompleted }) => [code, isCompleted]));
          setCompletedMissions((summary.missions ?? [])
            .filter((mission) => previousByCode.get(mission.code) === false && mission.isCompleted)
            .map(({ code, rewardCredits }) => ({ code, rewardCredits })));
        });
      })
      .catch(setMissionCheckError);

    api(`/matches/${matchId}`)
      .then((data) => {
        setMatch(data);
        // Illustrazioni ed effetti delle carte dei due mazzi (le copie dei mazzi hanno solo i dati di gioco)
        const ids = new Set([...(data.decks?.challenger?.cards ?? []), ...(data.decks?.opponent?.cards ?? [])].map((card) => card.cardId));
        ids.forEach((cardId) => {
          api(`/cards/${cardId}`)
            .then((card) => setCardsById((current) => ({ ...current, [cardId]: card })))
            .catch(() => {});
        });
      })
      .catch(setError);
    api('/me').then(setMe).catch(() => {});
  }, [matchId]);

  const rounds = useMemo(() => match?.rounds ?? [], [match]);
  const names = useMemo(() => (match ? buildNames(match) : null), [match]);
  const fields = useMemo(() => startFields(rounds), [rounds]);
  const discards = useMemo(() => discardPiles(rounds), [rounds]);
  const lastIndex = rounds.length - 1;

  // Mostra un round: con animate parte dalla pescata, altrimenti (barra, primo e ultimo round)
  // si vede subito com'è a round finito
  const showRound = (index, animate) => {
    const next = Math.min(Math.max(index, 0), lastIndex);
    setRoundIndex(next);
    setStep(animate && !prefersReducedMotion() ? 'draw' : 'done');
    if (next >= lastIndex) setSeenEnd(true);
  };

  // I momenti del round uno dopo l'altro; quelli senza niente da mostrare durano zero
  useEffect(() => {
    const round = rounds[roundIndex];
    if (!round || step === 'done') return undefined;
    const drew = round.events.some((event) => event.type === 'CARD_PLAYED');
    const died = round.events.some((event) => event.type === 'CARD_DIED');
    const next = { draw: 'combat', combat: died ? 'discard' : 'done', discard: 'done' }[step];
    const timer = setTimeout(() => setStep(next), step === 'draw' && !drew ? 0 : ROUND_STEPS[step]);
    return () => clearTimeout(timer);
  }, [step, roundIndex, rounds]);

  // L'audio si sblocca al primo clic o tasto sulla pagina (la partita parte da sola, senza clic)
  useEffect(() => unlockOnFirstGesture(), []);

  // Suoni dei momenti del round: pescata, scontro (attacco, effetti, punti vita persi), scarti e,
  // all'ultimo round finito, il tema della vittoria, della sconfitta o del pareggio
  useEffect(() => {
    const round = rounds[roundIndex];
    const key = `${roundIndex}-${step}`;
    if (!round || soundedRef.current === key) return;
    soundedRef.current = key;
    const has = (type) => round.events.some((event) => event.type === type);

    if (step === 'draw') {
      if (roundIndex === 0) playMatchStart();
      if (has('CARD_PLAYED')) playCardDraw();
    } else if (step === 'combat') {
      if (has('EFFECT')) playEffect();
      if (has('ATTACK')) playAttack();
      const damage = round.events
        .filter((event) => event.type === 'PLAYER_DAMAGE')
        .reduce((total, event) => total + (event.amount ?? 0), 0);
      if (damage > 0) playPlayerDamage(damage, 0.35);
    } else if (step === 'discard') {
      playDiscard();
    } else if (step === 'done' && roundIndex === lastIndex && match) {
      // Chi guarda e non ha vinto sente la sconfitta; chi non ha giocato sente la vittoria.
      // Sotto il tema la musica della battaglia si abbassa per qualche secondo
      duckMusic(4);
      const playedByMe = me && (me.id === match.challenger.id || me.id === match.opponent.id);
      if (!match.winnerId) playTie();
      else if (playedByMe && match.winnerId !== me.id) playDefeat();
      else playVictory();
    }
  }, [step, roundIndex, rounds, lastIndex, match, me]);

  const toggleSound = () => {
    unlock();
    setMuted(!muted);
  };

  // Riproduzione automatica: a round finito, dopo una pausa, il round dopo fino all'ultimo
  useEffect(() => {
    if (!playing || step !== 'done') return undefined;
    const timer = setTimeout(() => {
      if (roundIndex < lastIndex) showRound(roundIndex + 1, true);
      else setPlaying(false);
    }, PLAY_PAUSE_MS);
    return () => clearTimeout(timer);
    // showRound cambia a ogni render ma usa solo lastIndex, già tra le dipendenze
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playing, step, roundIndex, lastIndex]);

  const goTo = (index, animate = false) => {
    setPlaying(false);
    showRound(index, animate);
  };

  const togglePlay = () => {
    if (!playing && roundIndex >= lastIndex) showRound(0, true);
    setPlaying((current) => !current);
  };

  // Tasti: spazio riproduce o mette in pausa, frecce per i round, Fine e Inizio per gli estremi.
  // Non quando si scrive o si usa un comando (lì i tasti fanno già il loro lavoro) o con la carta ingrandita.
  useEffect(() => {
    const onKey = (event) => {
      if (zoom || ['INPUT', 'BUTTON', 'SELECT', 'TEXTAREA', 'A'].includes(event.target.tagName)) return;
      if (event.key === ' ') { event.preventDefault(); togglePlay(); }
      else if (event.key === 'ArrowRight') goTo(roundIndex + 1, true);
      else if (event.key === 'ArrowLeft') goTo(roundIndex - 1);
      else if (event.key === 'End') goTo(lastIndex);
      else if (event.key === 'Home') goTo(0);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  if (error) {
    return (
      <div className="match-page match-page--message">
        <HomeHeader compact />
        <main className="decks-content">
          <p className="collection-message" role="alert">
            {error.code === 'MATCH_NOT_FOUND' || error.code === 'MALFORMED_REQUEST' ? 'Partita non trovata.' : error.message}
            {' '}<a href="/arena">Torna all'Arena</a>
          </p>
        </main>
      </div>
    );
  }

  if (!match || !names) {
    return (
      <div className="match-page match-page--message">
        <HomeHeader compact />
        <main className="decks-content"><p className="collection-message">Caricamento...</p></main>
      </div>
    );
  }

  const mySide = me?.id === match.challenger.id ? 'challenger' : me?.id === match.opponent.id ? 'opponent' : null;
  const myId = mySide ? match[mySide].id : null;
  let title = 'Pareggio';
  if (match.winnerId) {
    if (myId) title = match.winnerId === myId ? 'Hai vinto!' : 'Hai perso';
    else title = `Vince ${match.winnerId === match.challenger.id ? match.challenger.username : match.opponent.username}`;
  }

  const round = rounds[roundIndex];
  // Il risultato si scopre solo all'ultimo round, come alla fine di una partita vera, e solo
  // quando le animazioni del round sono finite
  const isFinished = roundIndex === lastIndex;
  const showResult = isFinished && step === 'done';
  const lines = round ? describeRound(round, names, fields[roundIndex]) : [];
  const fighters = round ? combatCards(round, fields[roundIndex]) : {};
  const previous = roundIndex > 0 ? rounds[roundIndex - 1].afterRound : null;

  // Chi guarda sta in basso, l'altro in alto (se non si sa chi guarda, lo sfidante in basso)
  const bottomKey = mySide ?? 'challenger';
  const topKey = bottomKey === 'challenger' ? 'opponent' : 'challenger';

  const sideProps = (key, position) => {
    const side = key === 'challenger' ? 'CHALLENGER' : 'OPPONENT';
    const discardIds = discards[roundIndex]?.[side] ?? [];
    const discardIdsBefore = roundIndex > 0 ? discards[roundIndex - 1][side] : [];
    const toDiscard = (ids) => ids.map((id) => ({ cardId: id, card: cardsById[id], snapshot: names.cardData(id) }));
    return {
      position,
      name: match[key].username,
      state: round.afterRound[key],
      startingLifePoints: match.startingLifePoints,
      lifeBefore: previous ? previous[key].lifePoints : match.startingLifePoints,
      cardId: fighters[side],
      card: cardsById[fighters[side]],
      snapshot: names.cardData(fighters[side]),
      numbers: sideNumbers(round, side, fighters[side], previous ? previous[key].lifePoints : match.startingLifePoints, previous ? previous[key] : null),
      isWinner: showResult && match.winnerId === match[key].id,
      discard: toDiscard(discardIds),
      discardBefore: toDiscard(discardIdsBefore),
      drew: round.events.some((event) => event.type === 'CARD_PLAYED' && event.side === side),
      attacked: round.events.some((event) => event.type === 'ATTACK' && event.side === side),
      usedEffect: round.events.some((event) => event.type === 'EFFECT' && event.cardId === fighters[side]),
      step,
      onZoom: setZoom,
    };
  };

  const rewards = (match.ratingChange && mySide) || match.creditsEarned > 0 || match.leagueReached;
  const outcome = !match.winnerId ? 'draw' : match.winnerId === myId ? 'win' : 'loss';

  return (
    <div className={`match-page${fullscreen.isFullscreen ? ' is-fullscreen' : ''}`}>
      <HomeHeader compact />

      <main className="match-stage">
        {round ? (
          <section
            className={`arena-table${step === 'combat' && round.events.some((event) => event.type === 'PLAYER_DAMAGE' && event.amount > 0) ? ' is-shaking' : ''}`}
            aria-labelledby="match-title"
          >
            <div className="arena-corner">
              <button
                type="button"
                className="match-sound-toggle"
                onClick={toggleSound}
                aria-pressed={!muted}
                aria-label={muted ? 'Attiva il suono' : 'Togli il suono'}
                title={muted ? 'Attiva il suono' : 'Togli il suono'}
              >
                <SoundIcon muted={muted} />
              </button>
              <button
                type="button"
                className={`match-log-toggle${logOpen ? ' is-active' : ''}`}
                onClick={() => setLogOpen(!logOpen)}
                aria-expanded={logOpen}
                aria-controls="match-log"
              >
                <ControlIcon name="log" />
                <span>Cronaca</span>
              </button>
              <FullscreenButton fullscreen={fullscreen} />
            </div>

            <Side {...sideProps(topKey, 'top')} />

            {/* A partita finita il risultato prende il posto del titolo (che resta per i lettori di schermo) */}
            <div className={`arena-center${showResult ? ' is-finished' : ''}`}>
              <span className="dashboard-eyebrow">{match.matchType === 'RANKED' ? 'Partita classificata' : 'Partita rapida'}</span>
              <h1 id="match-title">{match[bottomKey].username} <span>contro</span> {match[topKey].username}</h1>

              {showResult ? (
                <div className={`match-result match-result--${outcome}`} aria-live="polite">
                  <h2>{title}</h2>
                  <p>
                    {match.challenger.username} {match.finalLifePoints.challenger} PV · {match.opponent.username} {match.finalLifePoints.opponent} PV
                    {' · '}{match.totalRounds} round · {endReasonNames[match.endReason] ?? match.endReason}
                  </p>
                  {rewards && (
                    <p className="match-rewards">
                      {[
                        match.ratingChange && mySide && `Punteggio ${match.ratingChange[mySide] > 0 ? '+' : ''}${match.ratingChange[mySide]}`,
                        match.creditsEarned > 0 && `+${match.creditsEarned} DC`,
                        match.leagueReached && `Nuova lega: ${match.leagueReached.name}`,
                      ].filter(Boolean).join(' · ')}
                    </p>
                  )}
                  {completedMissions.map((mission) => (
                    <p className="match-rewards" role="status" key={mission.code}>
                      Missione completata: +{mission.rewardCredits} DC
                    </p>
                  ))}
                  {missionCheckError && (
                    <p className="match-rewards" role="alert">
                      Non è stato possibile verificare il premio missione: {missionCheckError.message}
                    </p>
                  )}
                  <div className="match-result__actions">
                    <a className="match-result__primary" href="/arena">Gioca ancora</a>
                    <button type="button" onClick={() => { showRound(0, true); setPlaying(true); }}>Rivedi</button>
                    <a href="/dashboard">Home</a>
                  </div>
                </div>
              ) : (
                <p className="arena-center__round" key={roundIndex}>Round {round.round} · scontro {round.clash}</p>
              )}

              <div className="match-controls" role="group" aria-label="Riproduzione della partita">
                <button type="button" onClick={() => goTo(0)} disabled={roundIndex === 0} aria-label="Primo round" title="Primo round">
                  <ControlIcon name="start" />
                </button>
                <button type="button" onClick={() => goTo(roundIndex - 1)} disabled={roundIndex === 0} aria-label="Round precedente" title="Round precedente (freccia sinistra)">
                  <ControlIcon name="back" />
                </button>
                <button type="button" className="match-controls__play" onClick={togglePlay} aria-label={playing ? 'Pausa' : 'Riproduci'} title={`${playing ? 'Pausa' : 'Riproduci'} (spazio)`}>
                  <ControlIcon name={playing ? 'pause' : 'play'} />
                </button>
                <button type="button" onClick={() => goTo(roundIndex + 1, true)} disabled={isFinished} aria-label="Round successivo" title="Round successivo (freccia destra)">
                  <ControlIcon name="forward" />
                </button>
                <button type="button" onClick={() => goTo(lastIndex)} disabled={isFinished} aria-label="Vai alla fine" title="Vai alla fine">
                  <ControlIcon name="end" />
                </button>
              </div>
              {/* Fino all'ultimo round la barra resta al suo posto ma invisibile: così la pagina non salta */}
              <input
                className={`match-slider${seenEnd || isFinished ? '' : ' is-hidden'}`}
                type="range"
                min={0}
                max={lastIndex}
                value={roundIndex}
                onChange={(event) => goTo(Number(event.target.value))}
                aria-label={`Round ${round.round} di ${rounds.length}`}
                aria-hidden={!(seenEnd || isFinished)}
                tabIndex={seenEnd || isFinished ? 0 : -1}
                disabled={!(seenEnd || isFinished)}
              />
            </div>

            <Side {...sideProps(bottomKey, 'bottom')} />
          </section>
        ) : (
          <section className="decks-content">
            <h1 id="match-title">{match.challenger.username} contro {match.opponent.username}</h1>
          </section>
        )}

        {round && (
          <aside id="match-log" className={`match-drawer${logOpen ? ' is-open' : ''}`} aria-label="Cronaca della partita" aria-hidden={!logOpen}>
            <div className="match-drawer__head">
              <h2>Cronaca del round {round.round}</h2>
              <button type="button" onClick={() => setLogOpen(false)} aria-label="Chiudi la cronaca" tabIndex={logOpen ? 0 : -1}>×</button>
            </div>
            <ol className="match-log">
              {lines.map((line, position) => (
                <li key={position} className={`match-log__line match-log__line--${line.type.toLowerCase()}`}>
                  <span>{phaseNames[line.phase] ?? line.phase}</span>
                  {line.text}
                </li>
              ))}
            </ol>
            <div className="match-drawer__links">
              <a href="/dashboard" tabIndex={logOpen ? 0 : -1}>Home</a>
              <a href="/arena" tabIndex={logOpen ? 0 : -1}>Torna all'Arena</a>
              <a href="/mazzi" tabIndex={logOpen ? 0 : -1}>I tuoi mazzi</a>
            </div>
          </aside>
        )}
      </main>

      {zoom && (
        <CardZoom
          key={`${zoom.cardId}-${zoom.from}`}
          card={cardsById[zoom.cardId]}
          fallback={<FieldCard snapshot={names.cardData(zoom.cardId)} />}
          from={zoom.from}
          label={zoom.label}
          note={zoomNote(zoom, cardsById[zoom.cardId])}
          onClose={() => setZoom(null)}
        />
      )}
    </div>
  );
}

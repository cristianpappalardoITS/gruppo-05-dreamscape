import { useCallback, useEffect, useState } from 'react';
import { api } from '../api.js';
import HomeHeader from '../components/home/HomeHeader';
import PackOpening from '../components/Benvenuto/PackOpening';
import { playOpen, playReveal, setMuted, unlock } from '../components/Benvenuto/packSound.js';
import { CARD_BACK_URL } from '../components/Carta/cardBack';
import { BULK_COUNT, buyPacks, openingUrl, seriesFromLocation, seriesSummaryUrl } from '../components/Negozio/buyPacks.js';
import FullscreenButton from '../components/SchermoIntero/FullscreenButton';
import SoundIcon from '../components/Comuni/SoundIcon';
import useMuted from '../components/Comuni/useMuted.js';
import useFullscreen from '../components/SchermoIntero/useFullscreen';
import '../styles/home.css';
import '../components/Collezione/Collezione.css';
import '../components/Benvenuto/Benvenuto.css';

/**
 * Scrive un numero di Dream Credits, con il punto delle migliaia.
 * @param {number} value - i crediti
 * @returns {string} il testo
 */
const credits = (value) => `${String(value).replace(/\B(?=(\d{3})+(?!\d))/g, '.')} DC`;

/**
 * Apertura di un pacchetto comprato.
 * Con più pacchetti comprati insieme, alla fine si passa al successivo
 * e, dopo l'ultimo, al riepilogo.
 * @param {object} props - le proprietà del componente
 * @param {string} props.openingId - l'id dell'apertura
 * @returns {JSX.Element}
 */
export default function PackOpeningPage({ openingId }) {
  const [opening, setOpening] = useState(null);
  const [error, setError] = useState(null);
  const [pack, setPack] = useState(null);
  const [balance, setBalance] = useState(null);
  const [started, setStarted] = useState(false);
  const muted = useMuted();
  const fullscreen = useFullscreen();

  const series = seriesFromLocation();
  const position = series.indexOf(openingId);
  const inSeries = series.length > 1 && position >= 0;
  const nextId = inSeries ? series[position + 1] : null;

  const params = new URLSearchParams(window.location.search);
  const completedCount = Number(params.get('completati'));
  const requestedCount = Number(params.get('richiesti'));

  const partialPurchase = completedCount > 0
    && requestedCount > completedCount;

  // Mantiene le informazioni sull'acquisto parziale durante la navigazione.
  const partialQuery = partialPurchase
    ? `&completati=${completedCount}&richiesti=${requestedCount}`
    : '';

  useEffect(() => {
    api(`/pack-openings/${openingId}`)
      .then(setOpening)
      .catch(setError);

    api('/me/summary')
      .then((summary) => setBalance(summary.credits))
      .catch(() => {});
  }, [openingId]);

  // Cerca il pacchetto tra quelli in vendita per permettere la ricompra.
  useEffect(() => {
    if (!opening) return;

    api('/packs')
      .then((packs) => {
        setPack(packs.find((item) => item.name === opening.packName) ?? null);
      })
      .catch(() => {});
  }, [opening]);

  const onReveal = useCallback(
    (card) => playReveal(card.rarity.code, card.variantType === 'FULL_ART'),
    []
  );

  const open = () => {
    unlock();
    playOpen();
    setStarted(true);
  };

  const toggleSound = () => {
    unlock();
    setMuted(!muted);
  };

  let nextLabel = 'Torna al negozio';
  let nextUrl = '/negozio';

  if (nextId) {
    nextLabel = `Pacchetto successivo (${position + 2} di ${series.length})`;
    nextUrl = `/negozio/apertura/${nextId}?serie=${series.join(',')}${partialQuery}`;
  } else if (inSeries) {
    nextLabel = `Riepilogo dei ${series.length} pacchetti`;
    nextUrl = `${seriesSummaryUrl(series)}${partialQuery}`;
  }

  const summaryUrl = inSeries
    ? `${seriesSummaryUrl(series)}${partialQuery}`
    : null;

  return (
    <div className={`opening-page${fullscreen.isFullscreen ? ' is-fullscreen' : ''}`}>
      <HomeHeader compact />

      <main className="opening-stage">
        {partialPurchase && (
          <p className="collection-message" role="alert">
            Acquisto parziale: comprati {completedCount} su {requestedCount} pacchetti
            {' '}(il resto non è stato addebitato).
          </p>
        )}

        <div className="opening-corner">
          <button
            type="button"
            className="sound-toggle"
            onClick={toggleSound}
            aria-pressed={!muted}
            aria-label={muted ? 'Attiva il suono' : 'Togli il suono'}
            title={muted ? 'Attiva il suono' : 'Togli il suono'}
          >
            <SoundIcon muted={muted} />
          </button>

          <FullscreenButton fullscreen={fullscreen} />
        </div>

        {error && (
          <p className="collection-message" role="alert">
            {error.code === 'PACK_OPENING_NOT_FOUND' || error.code === 'MALFORMED_REQUEST'
              ? 'Apertura non trovata.'
              : error.message}
            {' '}<a href="/negozio">Torna al negozio</a>
          </p>
        )}

        {!error && !opening && (
          <p className="collection-message">Caricamento...</p>
        )}

        {opening && !started && (
          <SealedPack
            name={opening.packName}
            image={pack?.imageUrl ?? CARD_BACK_URL}
            counter={inSeries ? `Pacchetto ${position + 1} di ${series.length}` : null}
            summaryUrl={summaryUrl}
            onOpen={open}
          />
        )}

        {opening && started && (
          <PackOpening
            opening={opening}
            nextLabel={nextLabel}
            onDone={() => window.location.assign(nextUrl)}
            onReveal={onReveal}
            extraActions={pack && !nextId && (
              <BuyAgain pack={pack} balance={balance} />
            )}
          />
        )}
      </main>
    </div>
  );
}

/**
 * Pacchetto ancora chiuso: si apre con un clic o un tocco.
 * @param {object} props - le proprietà del componente
 * @param {string} props.name - il nome del pacchetto
 * @param {string} props.image - l'indirizzo dell'immagine
 * @param {string|null} props.counter - a che pacchetto si è, se sono più di uno
 * @param {string} [props.summaryUrl] - l'indirizzo del riepilogo
 * @param {Function} props.onOpen - apre il pacchetto
 * @returns {JSX.Element}
 */
function SealedPack({ name, image, counter, summaryUrl, onOpen }) {
  return (
    <section className="sealed-pack" aria-labelledby="sealed-pack-title">
      {counter && (
        <span className="welcome-eyebrow">{counter}</span>
      )}

      <h1 id="sealed-pack-title">{name}</h1>

      <button
        type="button"
        className="sealed-pack__pack"
        onClick={onOpen}
        aria-label={`Apri il ${name}`}
      >
        <img src={image} alt="" />
      </button>

      <button
        type="button"
        className="home-button home-button--filled"
        onClick={onOpen}
      >
        Apri il pacchetto
      </button>

      {summaryUrl && (
        <a className="sealed-pack__skip" href={summaryUrl}>
          Salta e guarda tutte le carte
        </a>
      )}
    </section>
  );
}

/**
 * Ricompra lo stesso pacchetto, uno o dieci, con conferma.
 * @param {object} props - le proprietà del componente
 * @param {object} props.pack - il pacchetto
 * @param {number|null} props.balance - il saldo, null se non si conosce ancora
 * @returns {JSX.Element}
 */
function BuyAgain({ pack, balance }) {
  const [confirmCount, setConfirmCount] = useState(0);
  const [progress, setProgress] = useState(null);
  const [error, setError] = useState(null);

  const canBuy = (count) =>
    balance === null || balance >= pack.priceCredits * count;

  const buy = async () => {
    const count = confirmCount;

    setProgress(0);
    setError(null);

    const {
      openingIds,
      error: buyError,
      completedCount,
      requestedCount,
    } = await buyPacks(pack, count, setProgress);

    if (openingIds.length > 0) {
      let destination = openingUrl(openingIds);

      if (buyError) {
        const separator = destination.includes('?') ? '&' : '?';
        destination += `${separator}completati=${completedCount}&richiesti=${requestedCount}`;
      }

      window.location.assign(destination);
      return;
    }

    setError(buyError);
    setProgress(null);
    setConfirmCount(0);
  };

  if (!canBuy(1)) {
    return (
      <button
        type="button"
        className="home-button home-button--filled"
        disabled
        title={`Ti restano ${credits(balance)}`}
      >
        Crediti insufficienti per un altro {pack.name}
      </button>
    );
  }

  const buying = progress !== null;

  return (
    <div className="buy-again">
      {confirmCount > 0 ? (
        <>
          <button
            type="button"
            className="home-button home-button--filled"
            onClick={buy}
            disabled={buying}
          >
            {buying
              ? (confirmCount > 1
                ? `Apertura ${progress + 1} di ${confirmCount}...`
                : 'Apertura...')
              : `Conferma ${confirmCount > 1 ? `${confirmCount} × ` : ''}· ${credits(pack.priceCredits * confirmCount)}`}
          </button>

          <button
            type="button"
            className="buy-again__cancel"
            onClick={() => setConfirmCount(0)}
            disabled={buying}
          >
            Annulla
          </button>
        </>
      ) : (
        <>
          <button
            type="button"
            className="home-button home-button--filled"
            onClick={() => setConfirmCount(1)}
          >
            Apri un altro {pack.name} · {credits(pack.priceCredits)}
          </button>

          <button
            type="button"
            className="home-button home-button--outlined buy-again__bulk"
            onClick={() => setConfirmCount(BULK_COUNT)}
            disabled={!canBuy(BULK_COUNT)}
            title={
              canBuy(BULK_COUNT)
                ? `${BULK_COUNT} pacchetti · ${credits(pack.priceCredits * BULK_COUNT)}`
                : 'Crediti insufficienti'
            }
          >
            × {BULK_COUNT}
          </button>
        </>
      )}

      {balance !== null && (
        <span className="buy-again__balance">
          Ti restano {credits(balance)}
        </span>
      )}

      {error && (
        <span className="buy-again__error" role="alert">
          {error.message}
        </span>
      )}
    </div>
  );
}

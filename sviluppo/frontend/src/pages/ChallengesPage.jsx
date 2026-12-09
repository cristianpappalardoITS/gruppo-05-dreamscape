import { useEffect, useState } from 'react';
import { api } from '../api.js';
import HomeHeader from '../components/home/HomeHeader';
import { clearMissionSnapshot, saveMissionSnapshot } from '../components/Comuni/missionSnapshot.js';
import '../styles/home.css';
import '../components/Collezione/Collezione.css';
import '../components/Mazzi/Mazzi.css';
import '../components/Dashboard/Dashboard.css';
import '../components/Scambi/Scambi.css';
import '../components/Partita/Partita.css';

const pendingPairMessage = 'Esiste già una sfida in attesa tra voi due.';
const engineUnavailableMessage = 'Partita non disponibile, riprova tra poco';

/**
 * Sceglie il messaggio da mostrare per un errore delle sfide.
 * @param {ApiError} error - l'errore delle API
 * @returns {string} il messaggio
 */
function errorMessage(error) {
  if (error.code === 'ENGINE_UNAVAILABLE') return engineUnavailableMessage;
  if (error.code === 'CHALLENGER_DECK_INVALID') {
    return error.message || 'Il mazzo dello sfidante non è più valido. La sfida è ancora in attesa.';
  }
  if (error.status === 409 && error.code === 'CHALLENGE_ALREADY_PENDING') {
    return error.message || pendingPairMessage;
  }
  // In INVALID_DECK il messaggio è il primo dei problemi, che sono già elencati sotto
  if (error.code === 'INVALID_DECK' && error.problems?.length > 0) return 'Il mazzo non è valido:';
  return error.message || 'Si è verificato un errore. Riprova.';
}

/**
 * Sfide tra amici: lancia una sfida (POST /challenges), sfide ricevute da accettare con un proprio
 * mazzo (POST /challenges/{id}/accept, poi /partite/{matchId}) o rifiutare, sfide inviate da annullare.
 * @returns {JSX.Element}
 */
export default function ChallengesPage() {
  const [friends, setFriends] = useState(null);
  const [decks, setDecks] = useState(null);
  const [received, setReceived] = useState([]);
  const [sent, setSent] = useState([]);
  const [opponentId, setOpponentId] = useState(new URLSearchParams(window.location.search).get('amico') ?? '');
  const [deckId, setDeckId] = useState('');
  const [acceptDecks, setAcceptDecks] = useState({});
  const [loading, setLoading] = useState(true);
  // Azione in corso (es. "reject-<id>"): blocca tutti i pulsanti, ma "Attendi…" compare solo su quello cliccato
  const [pending, setPending] = useState(null);
  const [message, setMessage] = useState(null);
  const [error, setError] = useState(null);
  const busy = pending !== null;

  const loadChallenges = async () => {
    const [nextReceived, nextSent] = await Promise.all([
      api('/challenges?box=received'),
      api('/challenges?box=sent'),
    ]);
    setReceived(nextReceived);
    setSent(nextSent);
  };

  useEffect(() => {
    let active = true;
    Promise.all([
      api('/friends'),
      api('/decks'),
      api('/challenges?box=received'),
      api('/challenges?box=sent'),
    ])
      .then(([nextFriends, nextDecks, nextReceived, nextSent]) => {
        if (!active) return;
        setFriends(nextFriends);
        setDecks(nextDecks);
        setReceived(nextReceived);
        setSent(nextSent);
      })
      .catch((loadError) => {
        if (active) setError(loadError);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, []);

  const validDecks = (decks ?? []).filter((deck) => deck.isValid);
  const chosenDeckId = deckId || validDecks[0]?.id || '';

  const refreshChallenges = async () => {
    try {
      await loadChallenges();
    } catch (loadError) {
      setError(loadError);
    }
  };

  const run = async (key, action, successText) => {
    setPending(key);
    setMessage(null);
    setError(null);
    try {
      await action();
      setMessage(successText);
      await refreshChallenges();
    } catch (actionError) {
      setError(actionError);
      await refreshChallenges();
    } finally {
      setPending(null);
    }
  };

  const challenge = () => {
    const friend = friends?.find((item) => item.user.id === opponentId);
    return run(
      'challenge',
      () => api('/challenges', { method: 'POST', body: { opponentId, deckId: chosenDeckId } }),
      `Sfida lanciata a ${friend?.user.username ?? 'il tuo amico'}: ora deve accettarla.`,
    );
  };

  const accept = async (item) => {
    setPending(`accept-${item.id}`);
    setMessage(null);
    setError(null);
    try {
      const beforeMatch = await api('/me/summary');
      saveMissionSnapshot(beforeMatch.missions ?? []);
      const result = await api(`/challenges/${item.id}/accept`, {
        method: 'POST',
        body: { deckId: acceptDecks[item.id] || validDecks[0]?.id },
      });
      window.location.assign(`/partite/${result.matchId}`);
    } catch (acceptError) {
      clearMissionSnapshot();
      setError(acceptError);
      await refreshChallenges();
      setPending(null);
    }
  };

  const errorText = error ? errorMessage(error) : '';
  const hasFieldErrors = Boolean(error?.fieldErrors?.length);

  return (
    <div className="decks-page">
      <HomeHeader />

      <main className="decks-content social-content" aria-busy={loading || busy}>
        <div className="collection-title-row">
          <h1>Sfide</h1>
          <a className="home-button home-button--outlined decks-new" href="/amici">Amici</a>
        </div>

        {loading && <p className="collection-message" role="status">Caricamento sfide, amici e mazzi…</p>}
        {message && <p className="social-message" role="status">{message}</p>}
        {error && (
          <div className="collection-message shop-error" role="alert">
            {errorText}
            {error.problems?.length > 0 && <ul>{error.problems.map((problem, index) => <li key={`${problem}-${index}`}>{problem}</li>)}</ul>}
            {hasFieldErrors && <ul>{error.fieldErrors.map((fieldError, index) => (
              <li key={`${fieldError.field ?? 'campo'}-${index}`}>
                {fieldError.field ? `${fieldError.field}: ` : ''}{fieldError.message ?? fieldError.messageKey}
              </li>
            ))}</ul>}
          </div>
        )}

        {!loading && friends && decks && (
          <>
            <section className="dashboard-panel challenge-new" aria-labelledby="challenge-title">
              <h2 id="challenge-title">Sfida un amico</h2>
              {friends.length === 0 && <p className="collection-message">Si sfidano solo gli amici: <a href="/amici">aggiungi un amico</a>.</p>}
              {friends.length > 0 && validDecks.length === 0 && <p className="collection-message">Serve un mazzo valido: <a href="/mazzi/editor">componi un mazzo</a>.</p>}
              {friends.length > 0 && validDecks.length > 0 && (
                <div className="challenge-form">
                  <label className="deck-name">
                    <span>Amico</span>
                    <select value={opponentId} onChange={(event) => setOpponentId(event.target.value)} disabled={busy}>
                      <option value="">Scegli un amico</option>
                      {friends.map((friend) => <option key={friend.user.id} value={friend.user.id}>{friend.user.username}</option>)}
                    </select>
                  </label>
                  <label className="deck-name">
                    <span>Il tuo mazzo valido</span>
                    <select value={chosenDeckId} onChange={(event) => setDeckId(event.target.value)} disabled={busy}>
                      {validDecks.map((deck) => <option key={deck.id} value={deck.id}>{deck.name}</option>)}
                    </select>
                  </label>
                  <button type="button" className="home-button home-button--filled challenge-button" onClick={challenge} disabled={!opponentId || !chosenDeckId || busy}>
                    {pending === 'challenge' ? 'Attendi…' : 'Lancia la sfida'}
                  </button>
                </div>
              )}
            </section>

            <div className="social-columns">
              <section className="dashboard-panel" aria-labelledby="received-title">
                <h2 id="received-title">Sfide ricevute</h2>
                {received.length === 0 && <p className="collection-message">Nessuna sfida da accettare.</p>}
                <ul className="social-list challenge-list">
                  {received.map((item) => (
                    <li key={item.id}>
                      <div>
                        <strong>{item.challenger.username}</strong> ti sfida
                        {item.challengerDeckName && <small>con il mazzo {item.challengerDeckName}</small>}
                        {!item.challengerDeckValid && (
                          <p className="challenge-warning">
                            Il mazzo di {item.challenger.username} non è più valido: aspetta che lo sistemi o rifiuta la sfida.
                          </p>
                        )}
                      </div>
                      <div className="social-buttons">
                        {validDecks.length > 0 ? (
                          <>
                            <label className="visually-hidden" htmlFor={`accept-deck-${item.id}`}>Mazzo con cui giocare contro {item.challenger.username}</label>
                            <select
                              id={`accept-deck-${item.id}`}
                              className="challenge-deck"
                              value={acceptDecks[item.id] || validDecks[0].id}
                              onChange={(event) => setAcceptDecks((current) => ({ ...current, [item.id]: event.target.value }))}
                              disabled={busy}
                            >
                              {validDecks.map((deck) => <option key={deck.id} value={deck.id}>{deck.name}</option>)}
                            </select>
                            <button type="button" className="social-action" onClick={() => accept(item)} disabled={busy || !item.challengerDeckValid}>
                              {pending === `accept-${item.id}` ? 'Attendi…' : 'Accetta e gioca'}
                            </button>
                          </>
                        ) : (
                          <a className="social-action" href="/mazzi/editor">Componi un mazzo</a>
                        )}
                        <button
                          type="button"
                          className="social-action social-action--quiet"
                          onClick={() => run(`reject-${item.id}`, () => api(`/challenges/${item.id}/reject`, { method: 'POST' }), 'Sfida rifiutata.')}
                          disabled={busy}
                        >
                          {pending === `reject-${item.id}` ? 'Attendi…' : 'Rifiuta'}
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              </section>

              <section className="dashboard-panel" aria-labelledby="sent-title">
                <h2 id="sent-title">Sfide inviate</h2>
                {sent.length === 0 && <p className="collection-message">Nessuna sfida in attesa.</p>}
                <ul className="social-list challenge-list">
                  {sent.map((item) => (
                    <li key={item.id}>
                      <div>
                        Hai sfidato <strong>{item.opponent.username}</strong>
                        {item.challengerDeckName && <small>con il mazzo {item.challengerDeckName}</small>}
                        {!item.challengerDeckValid && (
                          <div className="challenge-warning">
                            {item.challengerDeckName
                              ? <>Il tuo mazzo {item.challengerDeckName} non è più valido: <a href={`/mazzi/editor?id=${item.challengerDeckId}`}>sistemalo</a>.</>
                              : 'Il mazzo della sfida è stato cancellato.'}
                            {item.challengerDeckProblems?.length > 0 && (
                              <ul>{item.challengerDeckProblems.map((problem, index) => <li key={`${problem}-${index}`}>{problem}</li>)}</ul>
                            )}
                          </div>
                        )}
                      </div>
                      <button
                        type="button"
                        className="social-action social-action--quiet"
                        onClick={() => run(`cancel-${item.id}`, () => api(`/challenges/${item.id}/cancel`, { method: 'POST' }), 'Sfida annullata.')}
                        disabled={busy}
                      >
                        {pending === `cancel-${item.id}` ? 'Attendi…' : 'Annulla'}
                      </button>
                    </li>
                  ))}
                </ul>
              </section>
            </div>
          </>
        )}
      </main>
    </div>
  );
}

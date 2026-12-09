import { useEffect, useState } from 'react';
import { api } from '../api.js';
import HomeHeader from '../components/home/HomeHeader';
import CardGridItem from '../components/Collezione/CardGridItem';
import LeagueProgress from '../components/Comuni/LeagueProgress';
import MatchResult from '../components/Comuni/MatchResult';
import '../styles/home.css';
import '../components/Collezione/Collezione.css';
import '../components/Dashboard/Dashboard.css';

/**
 * Migliaia sempre con il punto.
 * @param {number} value - il numero
 * @returns {string} il numero con i punti
 */
const formatNumber = (value) => String(value).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
/**
 * Scrive quando si azzera una missione, in ora italiana.
 * @param {string} iso - la data del backend
 * @returns {string} il testo
 */
const formatMissionReset = (iso) => new Date(iso).toLocaleString('it-IT', {
  timeZone: 'Europe/Rome',
  weekday: 'long',
  hour: '2-digit',
  minute: '2-digit',
});
/**
 * Scrive giorno e mese nel formato italiano.
 * @param {string} iso - la data del backend
 * @returns {string} il testo
 */
const formatDate = (iso) => new Date(iso).toLocaleDateString('it-IT', { day: 'numeric', month: 'short' });
const matchTypeNames = { RANKED: 'Classificata', CASUAL: 'Rapida', CHALLENGE: 'Sfida' };
const factionNames = { DREAMS: 'Dreams', NIGHTMARES: 'Nightmares', MEMORIES: 'Memories' };

/**
 * Dashboard del Dreamweaver (GET /me/summary): crediti, punteggio e lega, missioni,
 * cose in attesa, ultime partite e le carte dell'ultima apertura. Se la fazione non è ancora
 * scelta (GET /me/welcome) invita ad andare al Benvenuto.
 * @returns {JSX.Element}
 */
export default function DashboardPage() {
  const [summary, setSummary] = useState(null);
  const [welcomeClaimed, setWelcomeClaimed] = useState(true);
  const [faction, setFaction] = useState(null);
  const [error, setError] = useState(null);
  const [recentMatches, setRecentMatches] = useState(null);
  const [matchesError, setMatchesError] = useState(null);
  const [topPlayers, setTopPlayers] = useState(null);
  const [leaderboardError, setLeaderboardError] = useState(null);

  useEffect(() => {
    api('/me/summary').then(setSummary).catch(setError);
    api('/me/welcome')
      .then((welcome) => {
        setWelcomeClaimed(welcome.starterFaction !== null);
        setFaction(welcome.starterFaction);
      })
      .catch(() => {});
    api('/me/matches?page=0&size=5')
      .then((data) => setRecentMatches(data.items))
      .catch(setMatchesError);
    api('/leaderboard?page=0&size=5')
      .then((data) => {
        if (!Array.isArray(data?.items)) {
          throw new Error('Il server ha restituito una classifica non valida.');
        }
        setTopPlayers(data.items);
      })
      .catch(setLeaderboardError);
  }, []);

  return (
    <div className="dashboard-page">
      <HomeHeader />

      <main className="decks-content dashboard-content">
        {error && <p className="collection-message" role="alert">{error.message}</p>}
        {!error && !summary && <p className="collection-message">Caricamento...</p>}

        {summary && (
          <>
            <div className={`dashboard-hello${faction ? ` dashboard-hello--${faction.toLowerCase()}` : ''}`}>
              <span className="dashboard-eyebrow">Bentornato</span>
              <h1>{summary.username}</h1>
              {faction && <p className="dashboard-hello__faction">Fazione {factionNames[faction]}</p>}
            </div>

            {!welcomeClaimed && (
              <div className="dashboard-banner">
                <p>Non hai ancora scelto la tua fazione: ricevi il set iniziale e apri i pacchetti di benvenuto.</p>
                <a className="home-button home-button--filled" href="/benvenuto">Scegli la fazione</a>
              </div>
            )}

            <div className="dashboard-stats">
              <section className="dashboard-stat">
                <span>Dream Credits</span>
                <strong>{formatNumber(summary.credits)} DC</strong>
                <a href="/negozio">Vai al negozio</a>
              </section>
              <section className="dashboard-stat">
                <span>Lega</span>
                <strong>{summary.league.name}</strong>
                <p>{formatNumber(summary.rating)} punti</p>
                <LeagueProgress rating={summary.rating} league={summary.league} />
              </section>
              <section className="dashboard-stat">
                <span>In attesa</span>
                <ul className="dashboard-pending">
                  <li><strong>{summary.pendingFriendRequests}</strong> richieste di amicizia</li>
                  <li><strong>{summary.pendingTrades}</strong> scambi</li>
                  <li><strong>{summary.pendingChallenges}</strong> sfide</li>
                </ul>
              </section>
            </div>

            {/* Senza mazzo classificato nessuno può sceglierti come avversario (hasRankedDeck) */}
            {welcomeClaimed && !summary.hasRankedDeck && (
              <div className="dashboard-banner">
                <p>Scegli il tuo mazzo classificato: è quello con cui giochi quando un altro giocatore ti sfida in classificata.</p>
                <a className="home-button home-button--filled" href="/arena">Vai all'Arena</a>
              </div>
            )}

            <div className="dashboard-columns">
              <section className="dashboard-panel" aria-labelledby="missions-title">
                <h2 id="missions-title">Missioni</h2>
                {summary.missions.length === 0 ? (
                  <p className="collection-message">Le missioni giornaliere e settimanali arriveranno presto.</p>
                ) : (
                  <ul className="dashboard-missions">
                    {summary.missions.map((mission) => (
                      <li key={mission.code} className={mission.isCompleted ? 'is-done' : ''}>
                        <div>
                          <strong>{mission.name}</strong>
                          <p>{mission.description}</p>
                        </div>
                        <span>
                          {mission.progress}/{mission.goalCount} · {mission.isCompleted
                            ? `Completata: +${mission.rewardCredits} DC`
                            : `Premio: ${mission.rewardCredits} DC`}
                        </span>
                        <progress value={mission.progress} max={mission.goalCount} />
                        <small>Si azzera {formatMissionReset(mission.resetsAt)}</small>
                      </li>
                    ))}
                  </ul>
                )}
              </section>

              <section className="dashboard-panel" aria-labelledby="links-title">
                <h2 id="links-title">Vai a</h2>
                <nav className="dashboard-links">
                  <a href="/arena">Arena</a>
                  <a href="/classifica">Classifica</a>
                  <a href="/collezione">Collezione</a>
                  <a href="/mazzi">Mazzi</a>
                  <a href="/mazzi/editor">Nuovo mazzo</a>
                  <a href="/negozio">Negozio</a>
                </nav>
              </section>
            </div>

            <section className="dashboard-panel dashboard-leaderboard" aria-labelledby="dashboard-leaderboard-title">
              <div className="dashboard-recent__heading">
                <h2 id="dashboard-leaderboard-title">Classifica</h2>
                <span className="dashboard-leaderboard__top">Top 5</span>
              </div>

              {leaderboardError && (
                <p className="collection-message" role="alert">{leaderboardError.message}</p>
              )}
              {!leaderboardError && !topPlayers && (
                <p className="collection-message" role="status">Caricamento classifica...</p>
              )}
              {topPlayers && topPlayers.length === 0 && (
                <p className="collection-message">Non ci sono ancora giocatori in classifica.</p>
              )}
              {topPlayers && topPlayers.length > 0 && (
                <ol className="dashboard-leaderboard__list" aria-label="Primi cinque giocatori">
                  {topPlayers.map((entry) => (
                    <li className="dashboard-leaderboard__row" key={entry.user.id}>
                      <span className="dashboard-leaderboard__position" aria-label={`Posizione ${entry.position}`}>
                        {entry.position}
                      </span>
                      <strong className="dashboard-leaderboard__username">{entry.user.username}</strong>
                      <span className="dashboard-leaderboard__rating">
                        {formatNumber(entry.rating)} <small>punti</small>
                      </span>
                      <span className="dashboard-leaderboard__league">{entry.league.name}</span>
                    </li>
                  ))}
                </ol>
              )}

              <a className="dashboard-leaderboard__all" href="/classifica">Vedi tutta</a>
            </section>

            <section className="dashboard-panel dashboard-recent" aria-labelledby="recent-matches-title">
              <div className="dashboard-recent__heading">
                <h2 id="recent-matches-title">Ultime partite</h2>
                <a href="/storico">Vedi tutte</a>
              </div>
              {matchesError && <p className="collection-message" role="alert">{matchesError.message}</p>}
              {!matchesError && !recentMatches && <p className="collection-message">Caricamento...</p>}
              {recentMatches && recentMatches.length === 0 && (
                <p className="collection-message">Non hai ancora giocato: la prima partita ti aspetta.</p>
              )}
              {recentMatches && recentMatches.length > 0 && (
                <ul className="dashboard-recent__list">
                  {recentMatches.map((match) => (
                    <li key={match.id}>
                      <a href={`/partite/${match.id}`} className="dashboard-recent__link">
                        <MatchResult result={match.result} />
                        <span className="dashboard-recent__info">
                          <strong className="dashboard-recent__opponent">{match.opponent.username}</strong>
                          <small>
                            {matchTypeNames[match.matchType] ?? match.matchType} · {match.totalRounds} round · {formatDate(match.playedAt)}
                          </small>
                        </span>
                        {match.ratingChange !== null && (
                          <span
                            className={`dashboard-recent__points${match.ratingChange < 0 ? ' dashboard-recent__points--lost' : ''}`}
                          >
                            {match.ratingChange > 0 ? '+' : ''}{match.ratingChange}
                          </span>
                        )}
                      </a>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            <section className="dashboard-panel dashboard-latest" aria-labelledby="latest-title">
              <h2 id="latest-title">Le tue ultime carte</h2>
              {summary.latestCards.length === 0 ? (
                <p className="collection-message">Non hai ancora aperto pacchetti.</p>
              ) : (
                <div className="collection-grid">
                  {summary.latestCards.map(({ card }, position) => (
                    <CardGridItem key={`${card.id}-${position}`} entry={{ card }} isSelected={false} onSelect={() => window.location.assign('/collezione')} />
                  ))}
                </div>
              )}
            </section>
          </>
        )}
      </main>
    </div>
  );
}

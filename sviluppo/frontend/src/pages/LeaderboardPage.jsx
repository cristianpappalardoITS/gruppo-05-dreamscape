import { useEffect, useState } from 'react';
import { api } from '../api.js';
import HomeHeader from '../components/home/HomeHeader';
import '../styles/home.css';
import './Leaderboard.css';

/**
 * Punto delle migliaia anche con 4 cifre (1.532), come nella Dashboard.
 * @param {number} value - il numero
 * @returns {string} il numero con i punti
 */
const formatNumber = (value) => String(value).replace(/\B(?=(\d{3})+(?!\d))/g, '.');

/**
 * Classifica dei giocatori e leghe.
 * @returns {JSX.Element}
 */
export default function LeaderboardPage() {
  const [leaderboard, setLeaderboard] = useState(null);
  const [leaderboardError, setLeaderboardError] = useState(null);
  const [leagues, setLeagues] = useState(null);
  const [leaguesError, setLeaguesError] = useState(null);

  useEffect(() => {
    let active = true;

    api('/leaderboard?page=0&size=20')
      .then((data) => {
        if (!Array.isArray(data?.items)) {
          throw new Error('Il server ha restituito una classifica non valida.');
        }
        if (active) setLeaderboard(data);
      })
      .catch((error) => {
        if (active) setLeaderboardError(error);
      });

    api('/leagues')
      .then((data) => {
        if (!Array.isArray(data)) {
          throw new Error('Il server ha restituito un elenco di leghe non valido.');
        }
        if (active) setLeagues(data);
      })
      .catch((error) => {
        if (active) setLeaguesError(error);
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="leaderboard-page">
      <HomeHeader />

      <main className="decks-content leaderboard-content">
        <header className="leaderboard-heading">
          <span className="leaderboard-eyebrow">Il rank dei giocatori</span>
          <h1>Classifica</h1>
          <p>Conquista punti nelle partite classificate e scala le leghe.</p>
        </header>

        <section className="leaderboard-panel" aria-labelledby="leagues-title">
          <div className="leaderboard-panel__heading">
            <div>
              <h2 id="leagues-title">Le leghe</h2>
            </div>
          </div>

          {leaguesError && (
            <p className="leaderboard-message leaderboard-message--error" role="alert">
              {leaguesError.message}
            </p>
          )}
          {!leaguesError && !leagues && (
            <p className="leaderboard-message" role="status">Caricamento leghe...</p>
          )}
          {leagues && leagues.length === 0 && (
            <p className="leaderboard-message">Al momento non ci sono leghe disponibili.</p>
          )}
          {leagues && leagues.length > 0 && (
            <ol className="leaderboard-leagues">
              {leagues.map((league) => (
                <li className="leaderboard-league" key={league.code}>
                  <strong>{league.name}</strong>
                  <span>Da {formatNumber(league.minRating)} punti</span>
                  <span className="leaderboard-league__reward">
                    {league.rewardCredits > 0 ? `Premio: ${formatNumber(league.rewardCredits)} DC` : 'Nessun premio'}
                  </span>
                </li>
              ))}
            </ol>
          )}
        </section>

        <section className="leaderboard-panel" aria-labelledby="leaderboard-title">
          <div className="leaderboard-panel__heading">
            <div>
              <h2 id="leaderboard-title">Migliori 20 giocatori</h2>
            </div>
            {leaderboard && (
              <span className="leaderboard-count">
                {formatNumber(leaderboard.totalItems)} {leaderboard.totalItems === 1 ? 'giocatore' : 'giocatori'}
              </span>
            )}
          </div>

          {leaderboardError && (
            <p className="leaderboard-message leaderboard-message--error" role="alert">
              {leaderboardError.message}
            </p>
          )}
          {!leaderboardError && !leaderboard && (
            <p className="leaderboard-message" role="status">Caricamento classifica...</p>
          )}
          {leaderboard && leaderboard.items.length === 0 && (
            <p className="leaderboard-message leaderboard-empty">
              Non ci sono ancora giocatori in classifica. Quando inizieranno le partite classificate, i primi compariranno qui.
            </p>
          )}
          {leaderboard && leaderboard.items.length > 0 && (
            <ol className="leaderboard-list" aria-label="Classifica dei giocatori">
              {leaderboard.items.map((entry) => (
                <li className="leaderboard-row" key={entry.user.id}>
                  <span className="leaderboard-position" aria-label={`Posizione ${entry.position}`}>
                    {entry.position}
                  </span>
                  <strong className="leaderboard-username">{entry.user.username}</strong>
                  <span className="leaderboard-rating">
                    {formatNumber(entry.rating)} <small>punti</small>
                  </span>
                  <span className="leaderboard-row__league">{entry.league.name}</span>
                </li>
              ))}
            </ol>
          )}
        </section>

      </main>
    </div>
  );
}

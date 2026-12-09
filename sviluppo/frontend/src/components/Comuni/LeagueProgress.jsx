import { useEffect, useState } from 'react';
import { api } from '../../api.js';
import './LeagueProgress.css';

/**
 * Scrive il punteggio nel formato italiano.
 * @param {number} rating - il punteggio
 * @returns {string} il testo
 */
const formatRating = (rating) => rating.toLocaleString('it-IT');

/**
 * Mostra quanto manca alla lega successiva (GET /leagues).
 * @param {object} props - le proprietà del componente
 * @param {number} props.rating - il punteggio del giocatore
 * @param {object} props.league - la lega del giocatore
 * @returns {JSX.Element|null}
 */
export default function LeagueProgress({ rating, league }) {
  const [leagues, setLeagues] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    let active = true;

    api('/leagues')
      .then((data) => {
        if (!Array.isArray(data)) {
          throw new Error('Il server ha restituito un elenco di leghe non valido.');
        }
        if (active) setLeagues(data);
      })
      .catch((loadError) => {
        if (active) setError(loadError);
      });

    return () => {
      active = false;
    };
  }, []);

  if (error) {
    return <p className="league-progress__message" role="alert">{error.message}</p>;
  }

  if (!leagues) {
    return <p className="league-progress__message" role="status">Caricamento leghe...</p>;
  }

  if (!Number.isFinite(rating) || !league) {
    return <p className="league-progress__message" role="alert">Punteggio o lega non disponibili.</p>;
  }

  const currentLeague = leagues.find((item) => item.code === league.code);
  if (!currentLeague || !Number.isFinite(currentLeague.minRating)) {
    return <p className="league-progress__message" role="alert">Dati della lega non disponibili.</p>;
  }

  if (league.nextLeagueMinRating === null) {
    return <p className="league-progress__message">Sei nella lega più alta.</p>;
  }

  const nextRating = league.nextLeagueMinRating;

  if (
    !Number.isFinite(nextRating)
    || nextRating <= currentLeague.minRating
    || !league.nextLeagueName
  ) {
    return <p className="league-progress__message" role="alert">Dati per l'avanzamento di lega non disponibili.</p>;
  }

  const range = nextRating - currentLeague.minRating;
  const progress = Math.min(Math.max(rating - currentLeague.minRating, 0), range);
  const missing = Math.max(nextRating - rating, 0);

  return (
    <div className="league-progress">
      <progress
        className="league-progress__bar"
        max={range}
        value={progress}
        aria-label={`Verso la lega ${league.nextLeagueName}`}
      />
      <p className="league-progress__message">
        Mancano {formatRating(missing)} punti per {league.nextLeagueName}
      </p>
    </div>
  );
}

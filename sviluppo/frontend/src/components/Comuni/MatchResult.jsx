import './MatchResult.css';

const RESULT_LABELS = {
  WIN: 'Vittoria',
  LOSS: 'Sconfitta',
  DRAW: 'Pareggio',
  PENDING: 'In attesa',
};

const RESULT_STYLES = {
  WIN: 'win',
  LOSS: 'loss',
  DRAW: 'draw',
  PENDING: 'pending',
};

/**
 * Esito di una partita, con parola e colore.
 * @param {object} props - le proprietà del componente
 * @param {string} props.result - il codice dell'esito
 * @returns {JSX.Element}
 */
export default function MatchResult({ result }) {
  const isKnownResult = Object.hasOwn(RESULT_LABELS, result);
  const style = isKnownResult ? RESULT_STYLES[result] : 'unknown';
  const label = isKnownResult ? RESULT_LABELS[result] : (result || 'Esito non disponibile');

  return <span className={`shared-match-result shared-match-result--${style}`}>{label}</span>;
}

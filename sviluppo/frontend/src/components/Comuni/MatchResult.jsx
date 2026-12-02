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

export default function MatchResult({ result }) {
  const isKnownResult = Object.hasOwn(RESULT_LABELS, result);
  const style = isKnownResult ? RESULT_STYLES[result] : 'unknown';
  const label = isKnownResult ? RESULT_LABELS[result] : (result || 'Esito non disponibile');

  return <span className={`shared-match-result shared-match-result--${style}`}>{label}</span>;
}

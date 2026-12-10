// Pezzi in comune tra la pagina Scambi e il Nuovo scambio
import Card from '../Carta/Card';

/**
 * Carte di un lato dello scambio: [{ card, quantity }], come piccole carte con le copie.
 * @param {object} props - le proprietà del componente
 * @param {Array<{card: object, quantity: number}>} props.entries - le carte
 * @param {string} [props.emptyText='Nessuna carta'] - il testo se non ci sono carte
 * @returns {JSX.Element}
 */
export function TradeCards({ entries, emptyText = 'Nessuna carta' }) {
  if (entries.length === 0) return <p className="collection-message">{emptyText}</p>;
  return (
    <ul className="trade-cards">
      {entries.map(({ card, quantity }) => (
        <li key={card.id}>
          <Card card={card} />
          {quantity > 1 && <span className="grid-card__quantity">x{quantity}</span>}
        </li>
      ))}
    </ul>
  );
}

/**
 * Come funziona uno scambio, in tre passi: in Scambi e Nuovo scambio quando non c'è ancora niente.
 * @returns {JSX.Element}
 */
export function TradeSteps() {
  return (
    <ol className="trade-steps">
      <li>
        <strong>Scegli un amico</strong>
        <span>Si scambia solo con gli amici: li trovi e li aggiungi nella pagina Amici.</span>
      </li>
      <li>
        <strong>Offri e chiedi</strong>
        <span>Scegli le carte che dai e quelle che vuoi. Le copie che offri restano bloccate finché lo scambio è aperto.</span>
      </li>
      <li>
        <strong>L'amico decide</strong>
        <span>Se accetta, le carte passano subito nelle due collezioni; se rifiuta, le tue tornano libere.</span>
      </li>
    </ol>
  );
}

/**
 * Avvisi su mazzi e ultime copie (POST /trades/preview, GET /trades/{tradeId}/deck-warnings)
 * @param {object} props - le proprietà del componente
 * @param {{deckWarnings: Array, lastCopyWarnings: Array}} props.warnings - gli avvisi
 * @returns {JSX.Element|null}
 */
export function TradeWarnings({ warnings }) {
  const { deckWarnings, lastCopyWarnings } = warnings;
  if (deckWarnings.length === 0 && lastCopyWarnings.length === 0) return null;
  return (
    <ul className="trade-warnings">
      {deckWarnings.map((warning) => (
        <li key={`${warning.deckId}-${warning.cardName}`}>
          {warning.outcome === 'NORMAL_VERSION'
            ? `Il mazzo ${warning.deckName} userà la versione normale di ${warning.cardName}.`
            : `Il mazzo ${warning.deckName} diventerà non valido${warning.isRanked ? ' (è il tuo mazzo classificato)' : ''}.`}
        </li>
      ))}
      {lastCopyWarnings.map((warning) => (
        <li key={warning.cardId}>Dopo lo scambio non avrai più {warning.cardName}.</li>
      ))}
    </ul>
  );
}


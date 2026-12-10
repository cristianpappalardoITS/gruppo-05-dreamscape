import Card from '../Carta/Card';

/**
 * Una carta nella griglia: la carta montata e, se quantity c'è, il numero di copie.
 * badge sostituisce il testo dell'etichetta (es. "1/2" nell'editor del mazzo),
 * label il testo letto dai lettori di schermo (es. "Togli una copia di ...").
 * @param {object} props - le proprietà del componente
 * @param {{card: object, quantity: number}} props.entry - la carta e le sue copie
 * @param {boolean} [props.isSelected] - true se è selezionata
 * @param {Function} props.onSelect - chiamata quando si preme la carta
 * @param {string} [props.badge] - il testo dell'etichetta
 * @param {string} [props.label] - il testo per i lettori di schermo
 * @returns {JSX.Element}
 */
export default function CardGridItem({ entry, isSelected, onSelect, badge, label }) {
  const { card, quantity } = entry;
  const isFullArt = card.variantType === 'FULL_ART';
  const badgeText = badge ?? (quantity !== undefined ? `x${quantity}` : null);
  const ariaLabel = label ?? `${card.name}${isFullArt ? ', full art' : ''}${quantity !== undefined ? `, ${quantity} copie` : ''}`;

  return (
    <button
      type="button"
      className={`grid-card grid-card--${card.rarity.code.toLowerCase()}${isSelected ? ' is-selected' : ''}`}
      onClick={() => onSelect(entry)}
      aria-pressed={isSelected}
      aria-label={ariaLabel}
    >
      <Card card={card} />
      {badgeText && <span className="grid-card__quantity">{badgeText}</span>}
    </button>
  );
}

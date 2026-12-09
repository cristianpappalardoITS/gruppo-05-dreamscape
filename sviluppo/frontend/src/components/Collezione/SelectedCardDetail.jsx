import { useState } from 'react';
import Card from '../Carta/Card';
import CardZoom from '../Carta/CardZoom';

/**
 * Mostra la carta grande e le sue informazioni principali.
 * Premendo la carta si può ingrandire e girare per vedere il retro.
 * @param {object} props - le proprietà del componente
 * @param {{card: object, quantity: number}|null} props.entry - la carta scelta
 * @returns {JSX.Element}
 */
export default function SelectedCardDetail({ entry }) {
  const [zoomed, setZoomed] = useState(false);

  if (!entry) {
    return (
      <div className="card-detail card-detail--empty">
        <p>Seleziona una carta per vedere i dettagli.</p>
      </div>
    );
  }

  const { card, quantity, availableForTrade } = entry;
  const isFullArt = card.variantType === 'FULL_ART';

  return (
    <article className="card-detail" aria-labelledby="card-detail-title">
      <h2 id="card-detail-title" className="visually-hidden">
        {card.name}
      </h2>

      <button
        type="button"
        className="card-detail__zoom"
        onClick={() => setZoomed(true)}
        aria-label={`${card.name}: ingrandisci e gira`}
      >
        <Card card={card} size="large" />
      </button>

      <div className="card-detail__description">
        <h3>{card.name}</h3>

        <p className="card-detail__faction">
          {card.faction.name} · {card.rarity.name}
          {isFullArt && ' · Full art'}
        </p>

        <dl className="card-detail__stats">
          <div>
            <dt>Attacco</dt>
            <dd>{card.attack}</dd>
          </div>
          <div>
            <dt>Difesa</dt>
            <dd>{card.defense}</dd>
          </div>
        </dl>

        {card.lordTitle && (
          <p className="card-detail__lord">
            {card.lordTitle}
          </p>
        )}

        {card.effect && (
          <div className="card-detail__effect">
            <h4>{card.effect.name}</h4>
            <p>{card.effect.text}</p>
          </div>
        )}

        {card.description && (
          <p className="card-detail__flavour">
            {card.description}
          </p>
        )}
      </div>

      <dl className="card-detail__info">
        <div>
          <dt>Codice</dt>
          <dd>{card.code}</dd>
        </div>

        {quantity !== undefined && (
          <div>
            <dt>Copie</dt>
            <dd>
              {quantity}
              {availableForTrade !== undefined
                && ` · ${availableForTrade} libere per gli scambi`}
            </dd>
          </div>
        )}
      </dl>

      {zoomed && (
        <CardZoom
          card={card}
          label={card.rarity.name}
          onClose={() => setZoomed(false)}
        />
      )}
    </article>
  );
}

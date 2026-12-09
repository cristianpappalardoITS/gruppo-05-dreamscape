
import { useEffect, useState } from 'react';
import { api } from '../api.js';
import HomeHeader from '../components/home/HomeHeader';
import ConfirmDialog from '../components/Comuni/ConfirmDialog';
import '../styles/home.css';
import '../components/Mazzi/Mazzi.css';

/**
 * Elenco dei mazzi (GET /decks): validità, problemi, modifica ed eliminazione.
 * @returns {JSX.Element}
 */
export default function DecksPage() {
  const [decks, setDecks] = useState(null);
  const [error, setError] = useState(null);
  const [deckToDelete, setDeckToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [rankedBusy, setRankedBusy] = useState(null);

  const rarityOrder = {
    LEGENDARY: 0,
    EPIC: 1,
    RARE: 2,
    COMMON: 3,
  };

  useEffect(() => {
    api('/decks').then(setDecks).catch(setError);
  }, []);

  const makeRanked = async (deck) => {
    setRankedBusy(deck.id);
    setError(null);
    try {
      await api('/me/ranked-deck', {
        method: 'PUT',
        body: { deckId: deck.isRanked ? null : deck.id },
      });
      setDecks(await api('/decks'));
    } catch (err) {
      setError(err);
    } finally {
      setRankedBusy(null);
    }
  };

  const deleteDeck = async () => {
    if (!deckToDelete || deleting) return;

    setDeleting(true);

    try {
      await api(`/decks/${deckToDelete.id}`, {
        method: 'DELETE',
      });

      setDecks((current) =>
        current.filter((item) => item.id !== deckToDelete.id)
      );

      setDeckToDelete(null);
    } catch (err) {
      setError(err);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="decks-page">
      <HomeHeader />

      <main className="decks-content">
        <div className="collection-title-row">
          <h1>I tuoi mazzi</h1>
          <a
            className="home-button home-button--filled decks-new"
            href="/mazzi/editor"
          >
            Nuovo mazzo
          </a>
        </div>

        {error && (
          <p className="collection-message" role="alert">
            {error.message}
          </p>
        )}

        {!error && !decks && (
          <p className="collection-message">Caricamento mazzi...</p>
        )}

        {decks && decks.length === 0 && (
          <p className="collection-message">
            Non hai ancora mazzi.{' '}
            <a href="/mazzi/editor">Componi il tuo primo mazzo</a>:
            servono 20 carte della tua collezione.
          </p>
        )}

        {decks && decks.length > 0 && (
          <ul className="decks-list">
            {decks.map((deck) => (
              <li
                key={deck.id}
                className={`deck-row${deck.isValid ? '' : ' deck-row--invalid'}`}
              >
                <div className="deck-row__cards" aria-hidden="true">
                  {[...deck.cards]
                    .sort((a, b) =>
                      (rarityOrder[a.card.rarity.code] ?? 4)
                      - (rarityOrder[b.card.rarity.code] ?? 4)
                    )
                    .slice(0, 5)
                    .map(({ card }) =>
                    card.illustrationThumbUrl ? (
                      <img
                        key={card.id}
                        src={card.illustrationThumbUrl}
                        alt=""
                        style={{
                          objectPosition: `center ${card.illustrationFocusY * 100}%`,
                        }}
                      />
                    ) : (
                      <span key={card.id} />
                    )
                  )}
                </div>

                <div className="deck-row__info">
                  <h2>{deck.name}</h2>
                  <p>
                    {deck.totalCards} carte
                    {deck.isRanked && ' · Mazzo classificato'}
                  </p>

                  {deck.isValid ? (
                    <span className="deck-badge deck-badge--valid">
                      Valido
                    </span>
                  ) : (
                    <>
                      <span className="deck-badge deck-badge--invalid">
                        Non valido
                      </span>
                      <ul className="deck-problems">
                        {deck.problems.map((problem) => (
                          <li key={problem}>{problem}</li>
                        ))}
                      </ul>
                    </>
                  )}
                </div>

                <div className="deck-row__actions">
                  {/* Un mazzo classificato diventato non valido (scambio o carte tolte) si può sempre togliere */}
                  {(deck.isValid || deck.isRanked) && (
                    <button
                      type="button"
                      className="deck-ranked"
                      onClick={() => makeRanked(deck)}
                      disabled={rankedBusy === deck.id}
                    >
                      {rankedBusy === deck.id
                        ? 'Aggiornamento...'
                        : deck.isRanked
                          ? 'Togli dalle classificate'
                          : 'Usa nelle classificate'}
                    </button>
                  )}

                  <a
                    className="home-button home-button--outlined"
                    href={`/mazzi/editor?id=${deck.id}`}
                  >
                    Modifica
                  </a>

                  <button
                    type="button"
                    className="deck-delete"
                    onClick={() => setDeckToDelete(deck)}
                  >
                    Elimina
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </main>


      <ConfirmDialog
        open={Boolean(deckToDelete)}
        title={deckToDelete ? `Eliminare "${deckToDelete.name}"?` : 'Eliminare il mazzo?'}
        message={
          deckToDelete
            ? deckToDelete.isRanked
              ? 'È il tuo mazzo delle classificate: finché non ne scegli un altro, nessuno potrà sfidarti.'
              : 'Il mazzo sparisce. Le carte restano nella tua collezione.'
            : ''
        }
        confirmLabel={deleting ? 'Eliminazione...' : 'Elimina'}
        danger
        loading={deleting}
        onConfirm={deleteDeck}
        onCancel={() => {
          if (!deleting) setDeckToDelete(null);
        }}
      />

    </div>
  );
}

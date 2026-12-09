import { useEffect, useRef, useState } from 'react';
import { api } from '../api.js';
import HomeHeader from '../components/home/HomeHeader';
import CardGridItem from '../components/Collezione/CardGridItem';
import SelectedCardDetail from '../components/Collezione/SelectedCardDetail';
import CardZoom from '../components/Carta/CardZoom';
import { compareCards, compareEntries } from '../components/Collezione/cardOrder.js';
import '../styles/home.css';
import '../components/Collezione/Collezione.css';

// 4 colonne come nel mockup: 6 righe per pagina
const PAGE_SIZE = 24;

const factionOptions = [
  { code: '', name: 'Tutte le fazioni' },
  { code: 'DREAMS', name: 'Dreams' },
  { code: 'NIGHTMARES', name: 'Nightmares' },
  { code: 'MEMORIES', name: 'Memories' },
];

const rarityOptions = [
  { code: '', name: 'Tutte le rarità' },
  { code: 'COMMON', name: 'Comune' },
  { code: 'RARE', name: 'Rara' },
  { code: 'EPIC', name: 'Epica' },
  { code: 'LEGENDARY', name: 'Leggendaria' },
];

const EMPTY_FILTERS = { faction: '', rarity: '', search: '' };

/**
 * Collezione dell'utente (GET /me/cards), come nel mockup: carta grande a sinistra, a destra
 * il pulsante dei filtri, quante carte del catalogo si possiedono e la griglia a pagine.
 * @returns {JSX.Element}
 */
export default function CollectionPage() {
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [onlyMine, setOnlyMine] = useState(false);
  const [page, setPage] = useState(0);
  const [catalog, setCatalog] = useState(null);
  const [owned, setOwned] = useState(new Map());
  const [fullArtEntries, setFullArtEntries] = useState([]);
  const [selectedEntry, setSelectedEntry] = useState(null);
  const [zoomCard, setZoomCard] = useState(null);
  const [error, setError] = useState(null);
  const detailRef = useRef(null);

  // Catalogo completo e collezione personale: entrambi possono essere paginati dal backend.
  useEffect(() => {
    let ignore = false;
    async function load() {
      try {
        const normalCards = [];
        for (let catalogPage = 0; ; catalogPage += 1) {
          const data = await api(`/cards?page=${catalogPage}&size=100`);
          normalCards.push(...data.items.filter((card) => card.variantType !== 'FULL_ART'));
          if (catalogPage + 1 >= data.totalPages) break;
        }

        const ownedCards = new Map();
        for (let minePage = 0; ; minePage += 1) {
          const data = await api(`/me/cards?fullArt=false&page=${minePage}&size=100`);
          data.items.forEach((entry) => ownedCards.set(entry.card.id, entry));
          if (minePage + 1 >= data.totalPages) break;
        }

        const fullArtCards = [];
        for (let fullArtPage = 0; ; fullArtPage += 1) {
          const data = await api(`/me/cards?fullArt=true&page=${fullArtPage}&size=100`);
          fullArtCards.push(...data.items);
          if (fullArtPage + 1 >= data.totalPages) break;
        }

        // Il backend le manda in ordine di codice: qui per fazione e rarità
        normalCards.sort(compareCards);
        fullArtCards.sort(compareEntries);

        if (!ignore) {
          // Con ?carta=CODICE nell'indirizzo si parte da quella carta, già ingrandita
          const code = new URLSearchParams(window.location.search).get('carta');
          const urlCard = code ? normalCards.find((card) => card.code === code) : undefined;
          const urlEntry = (urlCard && (ownedCards.get(urlCard.id) ?? { card: urlCard }))
            ?? (code ? fullArtCards.find((entry) => entry.card.code === code) : undefined);
          const firstEntry = normalCards[0]
            ? ownedCards.get(normalCards[0].id) ?? { card: normalCards[0] }
            : null;

          setCatalog(normalCards);
          setOwned(ownedCards);
          setFullArtEntries(fullArtCards);
          setSelectedEntry(urlEntry ?? firstEntry);
          setZoomCard(urlEntry?.card ?? null);
          setError(null);
        }
      } catch (err) {
        if (!ignore) setError(err);
      }
    }
    load();
    return () => {
      ignore = true;
    };
  }, []);

  // Un filtro nuovo riparte dalla prima pagina
  const changeFilter = (name) => (event) => {
    setFilters((current) => ({ ...current, [name]: event.target.value }));
    setPage(0);
  };

  const activeFilters = Object.values(filters).filter((value) => value.trim()).length + (onlyMine ? 1 : 0);
  const collected = catalog ? catalog.filter((card) => owned.has(card.id)).length : 0;

  const visibleCards = (catalog ?? []).filter((card) => (
    (!onlyMine || owned.has(card.id))
    && (!filters.faction || card.faction.code === filters.faction)
    && (!filters.rarity || card.rarity.code === filters.rarity)
    && (!filters.search.trim() || card.name.toLowerCase().includes(filters.search.trim().toLowerCase()))
  ));
  const totalPages = Math.max(1, Math.ceil(visibleCards.length / PAGE_SIZE));
  const visiblePage = visibleCards.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE);

  // Sul telefono la carta grande è sopra la griglia: dopo la scelta si torna a vederla
  const selectEntry = (entry) => {
    setSelectedEntry(entry);
    setZoomCard(entry.card);
    if (window.matchMedia('(max-width: 800px)').matches) {
      detailRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="collection-page">
      <HomeHeader />

      <main className="collection-content">
        <h1 className="visually-hidden">La tua collezione</h1>

        {error && <p className="collection-message" role="alert">{error.message}</p>}
        {!error && !catalog && <p className="collection-message">Caricamento collezione...</p>}

        {!error && catalog && (
          <div className="collection-columns">
            <aside className="collection-detail-column" aria-label="Carta scelta" ref={detailRef}>
              <SelectedCardDetail entry={selectedEntry} />
            </aside>

            <section className="collection-grid-column" aria-label="Catalogo delle carte">
              <div className="collection-toolbar">
                <button
                  type="button"
                  className={`collection-filter-toggle${filtersOpen ? ' is-open' : ''}`}
                  aria-expanded={filtersOpen}
                  aria-controls="collection-filters"
                  onClick={() => setFiltersOpen(!filtersOpen)}
                >
                  Filtro{activeFilters > 0 && <span className="collection-filter-count">{activeFilters}</span>}
                </button>

                <p className="collection-owned">
                  Collezionate <strong>{collected}/{catalog.length}</strong>
                </p>
              </div>

              {filtersOpen && (
                <form id="collection-filters" className="collection-filters" onSubmit={(event) => event.preventDefault()}>
                  <label>
                    <span>Fazione</span>
                    <select value={filters.faction} onChange={changeFilter('faction')}>
                      {factionOptions.map(({ code, name }) => <option key={code} value={code}>{name}</option>)}
                    </select>
                  </label>
                  <label>
                    <span>Rarità</span>
                    <select value={filters.rarity} onChange={changeFilter('rarity')}>
                      {rarityOptions.map(({ code, name }) => <option key={code} value={code}>{name}</option>)}
                    </select>
                  </label>
                  <label className="collection-search">
                    <span>Nome</span>
                    <input type="search" value={filters.search} onChange={changeFilter('search')} maxLength={80} placeholder="Cerca una carta" />
                  </label>
                  <label className="collection-only-mine">
                    <input
                      type="checkbox"
                      checked={onlyMine}
                      onChange={(event) => { setOnlyMine(event.target.checked); setPage(0); }}
                    />
                    <span>Solo le mie</span>
                  </label>
                  {activeFilters > 0 && (
                    <button type="button" className="collection-filters-reset" onClick={() => { setFilters(EMPTY_FILTERS); setOnlyMine(false); setPage(0); }}>
                      Togli i filtri
                    </button>
                  )}
                </form>
              )}

              {visibleCards.length === 0 ? (
                <p className="collection-message">
                  Nessuna carta trovata.
                </p>
              ) : (
                <ul className="collection-grid">
                  {visiblePage.map((card) => {
                    const entry = owned.get(card.id) ?? { card };
                    return (
                      <li
                        key={card.id}
                        className={owned.has(card.id) ? '' : 'is-missing'}
                      >
                        <CardGridItem
                          entry={entry}
                          isSelected={selectedEntry?.card.id === card.id}
                          onSelect={selectEntry}
                          label={`${card.name}${owned.has(card.id) ? `, ${owned.get(card.id).quantity} copie` : ', non ancora trovata'}`}
                        />
                      </li>
                    );
                  })}
                </ul>
              )}

              {visibleCards.length > 0 && totalPages > 1 && (
                <nav className="collection-pagination" aria-label="Pagine della collezione">
                  <button type="button" disabled={page === 0} onClick={() => setPage(page - 1)}>Indietro</button>
                  <span>Pagina {page + 1} di {totalPages}</span>
                  <button type="button" disabled={page + 1 >= totalPages} onClick={() => setPage(page + 1)}>Avanti</button>
                </nav>
              )}

              {fullArtEntries.length > 0 && (
                <section className="collection-full-art" aria-labelledby="full-art-title">
                  <h2 id="full-art-title">Full art possedute</h2>
                  <ul className="collection-grid collection-grid--full-art">
                    {fullArtEntries.map((entry) => (
                      <li key={entry.card.id}>
                        <CardGridItem
                          entry={entry}
                          isSelected={selectedEntry?.card.id === entry.card.id}
                          onSelect={selectEntry}
                        />
                      </li>
                    ))}
                  </ul>
                </section>
              )}
            </section>
          </div>
        )}
      </main>
      {zoomCard && (
        <CardZoom
          card={zoomCard}
          label={zoomCard.rarity.name}
          onClose={() => setZoomCard(null)}
        />
      )}
    </div>
  );
}

# Frontend di riserva

Il frontend completo, pagine del gioco e backoffice, com'era su `develop` il 30/11 (dopo la PR #191). **Qui non si sviluppa:** il frontend della consegna è [`sviluppo/frontend`](../frontend/README.md). Questa copia serve come guida per chi riscrive una pagina e come riserva: se una pagina nuova non è pronta, si riporta questa.

Con i container, dalla cartella `sviluppo`, si accende insieme al resto su `http://localhost:8001`:

```bash
docker compose --profile riserva up --build
```

Per riportare una pagina: si copia il file da `frontend-riserva/src/pages` a `frontend/src/pages`, insieme ai componenti e agli stili che importa, e si controlla la sua riga in `frontend/src/main.jsx`.

Come parlare con il backend è spiegato nella [guida per il frontend](../../docs/api/guida-frontend.md).

## Avvio

Serve il backend acceso su `http://localhost:8080` (vedi la guida, capitolo 3). Con i container è su `http://localhost:8000`: metti `BACKEND_URL=http://localhost:8000` in un file `.env.local` in questa cartella. Poi, da questa cartella:

```bash
npm install
npm run dev
```

Su Windows, se PowerShell blocca `npm`, si usa `npm.cmd` al suo posto.

Apri `http://localhost:5174/`. In sviluppo Vite passa al backend tutto quello che inizia con `/api` e `/images`.

## Pagine

| Percorso | Pagina | Dati |
|----------|--------|------|
| `/` | Home | `GET /factions`, `GET /rules`, `GET /cards?featured=true` |
| `/login` | Accesso | `POST /auth/login` |
| `/register` | Registrazione, poi accesso e passaggio al Benvenuto | `POST /auth/register` |
| `/dashboard` | Riepilogo: crediti, lega, cose in attesa, missioni e ultime carte (serve l'accesso) | `GET /me/summary`, `GET /me/welcome` |
| `/benvenuto` | Scelta della fazione, set iniziale e pacchetti di benvenuto (serve l'accesso) | `GET/POST /me/welcome`, `GET /factions`, `GET /cards/{cardId}` |
| `/collezione` | Collezione con filtri e dettaglio della carta (serve l'accesso) | `GET /me/cards` |
| `/mazzi` | I mazzi, con validità e problemi; eliminazione (serve l'accesso) | `GET /decks`, `DELETE /decks/{deckId}` |
| `/negozio` | Pacchetti in vendita con il saldo e l'acquisto (serve l'accesso) | `GET /packs`, `GET /me/summary`, `POST /packs/{packId}/open` |
| `/negozio/apertura/{openingId}` | Apertura del pacchetto comprato, una carta alla volta (serve l'accesso) | `GET /pack-openings/{openingId}` |
| `/amici` | Cerca un Dreamweaver, richieste ricevute e inviate, amici (serve l'accesso) | `GET /users`, `GET/POST /friend-requests`, `GET /friends`, `DELETE /friends/{userId}` |
| `/scambi` | Scambi ricevuti, inviati e storico; accetta (con gli avvisi), rifiuta, annulla (serve l'accesso) | `GET /trades`, `GET /trades/{tradeId}/deck-warnings`, `POST /trades/{tradeId}/accept`, `/reject`, `/cancel` |
| `/scambi/nuovo` | Proposta di scambio a un amico, anche `?amico=` (serve l'accesso) | `GET /me/cards`, `GET /users/{userId}/cards`, `POST /trades/preview`, `POST /trades` |
| `/sfide` | Sfida un amico con un mazzo valido, accetta e gioca (con il tuo mazzo), rifiuta, annulla; anche `?amico=` (serve l'accesso) | `GET /friends`, `GET /decks`, `GET /challenges`, `POST /challenges`, `POST /challenges/{challengeId}/accept`, `/reject`, `/cancel` |
| `/partite/{matchId}` | Risultato della partita e cronaca round per round, con riproduzione (serve l'accesso) | `GET /matches/{matchId}`, `GET /me`, `GET /cards/{cardId}` |
| `/mazzi/editor` | Nuovo mazzo, o modifica con `?id=` (serve l'accesso): contatori in diretta con i numeri del regolamento | `GET /rules`, `GET /me/cards`, `GET /decks/{deckId}`, `POST /decks`, `PUT /decks/{deckId}` |

### Backoffice (solo `role: ADMIN`)

Le pagine usano `AdminLayout` (`components/Admin/`): menu del backoffice e controllo del ruolo con `GET /me`; un giocatore torna alla Dashboard. Nella demo con Docker (`sviluppo/compose.yaml`) c'è l'admin di prova `admin` / `una-password-lunga`.

| Percorso | Pagina | Dati |
|----------|--------|------|
| `/admin` | Dashboard admin: giocatori, carte, pacchetti, partite e Dream Credits | `GET /admin/stats` |
| `/admin/carte` | Tutte le carte con filtri; nuova carta, nuova full art, modifica, illustrazione e ritaglio, disattivazione (con conferma se è nei mazzi) | `GET/POST /admin/cards`, `PUT /admin/cards/{cardId}`, `POST /admin/images`, `GET /admin/effects`, `GET /admin/card-sets`, `GET /admin/rarities`, `GET /factions` |
| `/admin/pacchetti` | Tutti i pacchetti; nuovo e modifica con slot e probabilità, copertine, immagine e periodo di vendita | `GET/POST /admin/packs`, `PUT /admin/packs/{packId}`, `POST /admin/images` |
| `/admin/configurazione` | Fazioni e vantaggi, limiti delle rarità, punti vita e round, soglie e premi delle leghe | `GET/PUT /admin/factions`, `/admin/rarities`, `/admin/game-modes`, `GET/PUT /admin/leagues`, `GET /rules` |
| `/admin/messaggi` | Messaggi del form Contatti con stato e filtri | `GET /admin/contact-messages`, `PUT /admin/contact-messages/{id}` |

I percorsi che non esistono mostrano la home. Dopo l'accesso il giocatore va alla Dashboard, l'admin a `/admin`.

In sviluppo usate Chrome o Firefox: Safari non salva il cookie del refresh token su `http://localhost` e a ogni cambio pagina si perde l'accesso (guida per il frontend, 4.2).

## Organizzazione

```text
public/
  artwork/                  Immagini usate dalle pagine
src/
  components/
    branding/               Simboli riutilizzati del marchio
    Admin/                  Cornice, campi, schede di carte e pacchetti e stili del backoffice
    Benvenuto/              Apertura dei pacchetti e stili della pagina Benvenuto
    Collezione/             Carta nella griglia e dettaglio della carta
    Dashboard/              Stili della dashboard
    home/                   Intestazione, footer e icone della home
    Mazzi/                  Regole del mazzo per l'editor e stili dei mazzi
    Negozio/                Stili del negozio
    Partita/                Frasi della cronaca (matchLog.js) e stili di sfide e partita
    Scambi/                 Carte e avvisi degli scambi, stili di amici e scambi
    Login/                  Campi e componenti dei form di accesso
  pages/                    HomePage, LoginPage, RegisterPage, DashboardPage, WelcomePage, CollectionPage, DecksPage, DeckEditorPage, ShopPage, PackOpeningPage, FriendsPage, TradesPage, NewTradePage, ChallengesPage, MatchPage
  styles/                   Palette e stili della home
  api.js                    L'unico file che parla con il backend (dalla guida)
  main.jsx                  Pagina in base al percorso e rinnovo del token all'avvio
```

Il percorso `/images` è riservato alle immagini delle carte che arrivano dal backend, quindi le immagini del frontend stanno in `/artwork`.

## Verifica

```bash
npm run lint
npm run build
```

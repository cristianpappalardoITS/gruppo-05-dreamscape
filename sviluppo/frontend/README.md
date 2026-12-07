# Frontend Dreamscape

Frontend del progetto Dreamscape con Vite: pagine pubbliche in HTML, gioco e backoffice in React (decisione [005](../../docs/decisioni/005-frontend-componenti-react.md)). Come parlare con il backend è spiegato nella [guida per il frontend](../../docs/api/guida-frontend.md).

## Avvio

Serve il backend acceso su `http://localhost:8080` (vedi la guida, capitolo 3). Con i container è su `http://localhost:8000`: metti `BACKEND_URL=http://localhost:8000` in un file `.env.local` in questa cartella. Poi, da questa cartella:

```bash
npm install
npm run dev
```

Su Windows, se PowerShell blocca `npm`, si usa `npm.cmd` al suo posto.

Apri `http://localhost:5173/`. In sviluppo Vite passa al backend tutto quello che inizia con `/api` e `/images`.

## Pagine pubbliche in HTML

Ogni file `.html` in questa cartella è una pagina: `index.html` è la home (`/`), `faq.html` si apre con `/faq`, `il-gioco.html` con `/il-gioco`. Per aggiungerne una basta creare il file e riavviare Vite: non serve cambiare la configurazione.

Le pagine di oggi sono sei: `index.html` (home), `il-gioco.html`, `regolamento.html`, `glossario.html`, `chi-siamo.html` e `faq.html`. I loro stili sono in `css/`, gli script in `js/` e le immagini in `assets/images/`.

- `app.html` non è una pagina pubblica: accende il gioco e il backoffice (`src/main.jsx`). Si apre per tutti gli indirizzi che non hanno un file HTML. Non va cancellato né rinominato.
- Senza `index.html`, in `/` si vedrebbe la home in React (`HomePage`).
- Nei link si usa l'indirizzo senza `.html` (`href="/faq"`, `href="/login"`); per CSS, JavaScript e immagini il percorso che inizia con `/` (`href="/css/main.css"`).
- Non si chiama una pagina HTML come un percorso del gioco (per esempio `collezione.html`): coprirebbe quella in React.
- Per i dati, uno script della pagina può importare `api.js`: `import { api } from '/src/api.js'` dentro `<script type="module">`.

## Pagine del gioco

| Percorso | Pagina | Dati |
|----------|--------|------|
| `/` | Home in React: si vede solo se manca `index.html` (oggi c'è la home in HTML) | `GET /factions`, `GET /rules` |
| `/login` | Accesso | `POST /auth/login` |
| `/register` | Registrazione, poi accesso e passaggio al Benvenuto | `POST /auth/register` |
| `/password-dimenticata` | Richiesta del link per una password nuova | `POST /auth/password-reset-requests` |
| `/nuova-password` | Password nuova dal link dell'email (`?token=`) | `POST /auth/password-resets` |
| `/contatti` | Form Contatti, anche senza accesso | `POST /contact-messages` |
| `/privacy`, `/termini`, `/cookie` | Pagine legali (solo testo) | — |
| `/dashboard` | Riepilogo: crediti, lega, cose in attesa, missioni, ultime partite, classifica (top 5) e ultime carte (serve l'accesso) | `GET /me/summary`, `GET /me/welcome`, `GET /me/matches`, `GET /leaderboard` |
| `/profilo` | Dati dell'account, cambio email e password, uscita e cancellazione dell'account (serve l'accesso) | `GET/PUT/DELETE /me`, `PUT /me/password`, `GET /me/welcome`, `POST /auth/logout` |
| `/storico` | Partite giocate (tutte, classificate, rapide) e movimenti dei Dream Credits, anche `?scheda=crediti` (serve l'accesso) | `GET /me/matches`, `GET /me/credit-transactions`, `GET /me/summary` |
| `/classifica` | Le leghe con soglie e premi e i migliori 20 giocatori (serve l'accesso) | `GET /leagues`, `GET /leaderboard` |
| `/arena` | Scelta del mazzo e del mazzo classificato, partita classificata o rapida, ultime partite (serve l'accesso) | `GET /decks`, `GET /me/summary`, `GET /leagues`, `GET /me/matches`, `PUT /me/ranked-deck`, `POST /matches/ranked`, `POST /matches/casual` |
| `/benvenuto` | Scelta della fazione, set iniziale e pacchetti di benvenuto (serve l'accesso) | `GET/POST /me/welcome`, `GET /factions`, `GET /cards/{cardId}` |
| `/collezione` | Collezione con filtri e dettaglio della carta (serve l'accesso) | `GET /me/cards` |
| `/mazzi` | I mazzi, con validità e problemi; eliminazione (serve l'accesso) | `GET /decks`, `DELETE /decks/{deckId}` |
| `/negozio` | Pacchetti in vendita con il saldo e l'acquisto (serve l'accesso) | `GET /packs`, `GET /me/summary`, `POST /packs/{packId}/open` |
| `/negozio/apertura/{openingId}` | Apertura del pacchetto comprato, una carta alla volta (serve l'accesso) | `GET /pack-openings/{openingId}` |
| `/negozio/riepilogo` | Riepilogo di più pacchetti comprati insieme (`?serie=` con gli id delle aperture), prima le carte più rare (serve l'accesso) | `GET /pack-openings/{openingId}` |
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
| `/admin/messaggi` | Messaggi del form Contatti, per stato (da leggere, letti, archiviati) e a pagine; si segnano come letti o si archiviano, non si cancellano | `GET /admin/contact-messages`, `PUT /admin/contact-messages/{messageId}` |

I percorsi che non esistono mostrano la pagina 404 (`NotFoundPage`). Dopo l'accesso il giocatore va alla Dashboard, l'admin a `/admin`.

In sviluppo usate Chrome o Firefox: Safari non salva il cookie del refresh token su `http://localhost` e a ogni cambio pagina si perde l'accesso (guida per il frontend, 4.2).

## Organizzazione

```text
app.html                    Accende il gioco (src/main.jsx)
*.html                      Pagine pubbliche
css/, js/, assets/images/   Stili, script e immagini delle pagine pubbliche
public/
  artwork/                  Immagini usate dalle pagine del gioco
  audio/                    Musiche del menu e della partita
  cards/                    Retro e cornici delle carte
src/
  components/
    branding/               Simboli riutilizzati del marchio
    AccountAvatar/          Iniziale del giocatore con il colore della fazione, nell'intestazione
    Admin/                  Cornice, campi, schede di carte e pacchetti e stili del backoffice
    Arena/                  Stili dell'Arena
    Benvenuto/              Apertura dei pacchetti, suoni dell'apertura e stili della pagina Benvenuto
    Button/                 Pulsante comune
    Carta/                  Carta, ingrandimento della carta e retro
    Collezione/             Carta nella griglia e dettaglio della carta
    Comuni/                 Finestra di conferma, avanzamento della lega, esito della partita, campo della password, missioni, musica e suoni
    Dashboard/              Stili della dashboard
    home/                   Intestazione, footer e icone della home
    Layout/                 Cornice comune delle pagine (PageLayout)
    Login/                  Campi e componenti dei form di accesso
    Mazzi/                  Regole del mazzo per l'editor e stili dei mazzi
    Negozio/                Acquisto di più pacchetti e stili del negozio
    Partita/                Frasi della cronaca (matchLog.js), suoni della partita e stili di sfide e partita
    Profilo/                Stili del profilo
    Scambi/                 Carte e avvisi degli scambi, stili di amici e scambi
    SchermoIntero/          Pulsante dello schermo intero
    Storico/                Stili dello storico
  pages/                    Una pagina per percorso (vedi le tabelle sopra), più le cinque del backoffice
  styles/                   Design tokens, palette e stili della home
  api.js                    L'unico file che parla con il backend (dalla guida)
  main.jsx                  Pagina in base al percorso e rinnovo del token all'avvio
```

Il percorso `/images` è riservato alle immagini delle carte che arrivano dal backend, quindi le immagini del frontend stanno in `/artwork`.

## Verifica

```bash
npm run lint
npm run build
```

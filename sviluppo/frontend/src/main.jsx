/**
 * @file Avvio del gioco: sceglie la pagina dall'indirizzo, carica la sessione e mostra la pagina.
 */
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { refresh } from './api.js'
import { initSession } from './session.js'
import LoginPage from './pages/LoginPage.jsx'
import RegisterPage from './pages/RegisterPage.jsx'
import HomePage from './pages/HomePage.jsx'
import CollectionPage from './pages/CollectionPage.jsx'
import WelcomePage from './pages/WelcomePage.jsx'
import DecksPage from './pages/DecksPage.jsx'
import DeckEditorPage from './pages/DeckEditorPage.jsx'
import ShopPage from './pages/ShopPage.jsx'
import PackOpeningPage from './pages/PackOpeningPage.jsx'
import DashboardPage from './pages/DashboardPage.jsx'
import FriendsPage from './pages/FriendsPage.jsx'
import TradesPage from './pages/TradesPage.jsx'
import NewTradePage from './pages/NewTradePage.jsx'
import ChallengesPage from './pages/ChallengesPage.jsx'
import MatchPage from './pages/MatchPage.jsx'
import ProfilePage from './pages/ProfilePage.jsx'
import ArenaPage from './pages/ArenaPage.jsx'
import ForgotPasswordPage from './pages/ForgotPasswordPage.jsx'
import ResetPasswordPage from './pages/ResetPasswordPage.jsx'
import HistoryPage from './pages/HistoryPage.jsx'
import LeaderboardPage from './pages/LeaderboardPage.jsx'
import PackSeriesPage from './pages/PackSeriesPage.jsx'
import AdminDashboardPage from './pages/AdminDashboardPage.jsx'
import AdminCardsPage from './pages/AdminCardsPage.jsx'
import AdminPacksPage from './pages/AdminPacksPage.jsx'
import AdminConfigPage from './pages/AdminConfigPage.jsx'
import AdminMessagesPage from './pages/AdminMessagesPage.jsx'
import ContactPage from './pages/ContactPage.jsx'
import PrivacyPage from './pages/PrivacyPage.jsx'
import TermsPage from './pages/TermsPage.jsx'
import CookiePage from './pages/CookiePage.jsx'
import NotFoundPage from './pages/NotFoundPage.jsx'
import './styles/variables.css'

// Pagine per percorso
const pages = {
  '/': { title: 'Home', render: () => <HomePage /> },
  '/login': { title: 'Accedi', render: () => <LoginPage /> },
  '/register': { title: 'Registrati', render: () => <RegisterPage /> },
  '/password-dimenticata': { title: 'Password dimenticata', render: () => <ForgotPasswordPage /> },
  // Link dell'email per la password nuova (dreamscape.mail.password-reset-url nel backend)
  '/nuova-password': { title: 'Nuova password', render: () => <ResetPasswordPage /> },
  '/contatti': { title: 'Contatti', render: () => <ContactPage /> },
  '/privacy': { title: 'Privacy', render: () => <PrivacyPage /> },
  '/termini': { title: 'Termini di servizio', render: () => <TermsPage /> },
  '/cookie': { title: 'Cookie', render: () => <CookiePage /> },
  '/dashboard': { title: 'Dashboard', render: () => <DashboardPage /> },
  '/profilo': { title: 'Profilo', render: () => <ProfilePage /> },
  '/storico': { title: 'Storico', render: () => <HistoryPage /> },
  '/classifica': { title: 'Classifica', render: () => <LeaderboardPage /> },
  '/benvenuto': { title: 'Benvenuto', render: () => <WelcomePage /> },
  '/collezione': { title: 'Collezione', render: () => <CollectionPage /> },
  '/mazzi': { title: 'Mazzi', render: () => <DecksPage /> },
  '/mazzi/editor': { title: 'Editor del mazzo', render: () => <DeckEditorPage /> },
  '/negozio': { title: 'Negozio', render: () => <ShopPage /> },
  '/negozio/riepilogo': { title: 'Pacchetti aperti', render: () => <PackSeriesPage /> },
  '/amici': { title: 'Amici', render: () => <FriendsPage /> },
  '/scambi': { title: 'Scambi', render: () => <TradesPage /> },
  '/scambi/nuovo': { title: 'Nuovo scambio', render: () => <NewTradePage /> },
  '/arena': { title: 'Arena', render: () => <ArenaPage /> },
  '/sfide': { title: 'Sfide', render: () => <ChallengesPage /> },
  // Backoffice, solo per role ADMIN (lo controlla AdminLayout)
  '/admin': { title: 'Dashboard admin', render: () => <AdminDashboardPage /> },
  '/admin/carte': { title: 'Backoffice: carte', render: () => <AdminCardsPage /> },
  '/admin/pacchetti': { title: 'Backoffice: pacchetti', render: () => <AdminPacksPage /> },
  '/admin/configurazione': { title: 'Backoffice: configurazione', render: () => <AdminConfigPage /> },
  '/admin/messaggi': { title: 'Backoffice: messaggi', render: () => <AdminMessagesPage /> },
}

const pathname = window.location.pathname.replace(/\/$/, '') || '/'
// Pagine con l'id nell'indirizzo: /negozio/apertura/{openingId} e /partite/{matchId}
const openingMatch = pathname.match(/^\/negozio\/apertura\/([^/]+)$/)
const matchMatch = pathname.match(/^\/partite\/([^/]+)$/)
let page = pages[pathname] ?? { title: 'Pagina non trovata', render: () => <NotFoundPage /> }
if (openingMatch) page = { title: 'Apertura del pacchetto', render: () => <PackOpeningPage openingId={openingMatch[1]} /> }
if (matchMatch) page = { title: 'Partita', render: () => <MatchPage matchId={matchMatch[1]} /> }
document.title = `Dreamscape | ${page.title}`

// All'avvio si chiede un token nuovo con il cookie e si carica la sessione prima del render
refresh()
  .then(() => initSession())
  .finally(() => {
    createRoot(document.getElementById('root')).render(
      <StrictMode>
        {page.render()}
      </StrictMode>,
    )
  })

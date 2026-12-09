import PageLayout from '../components/Layout/PageLayout.jsx';
import './LegalPages.css';

/**
 * Pagina con i termini di servizio.
 * @returns {JSX.Element}
 */
export default function TermsPage() {
  return (
    <PageLayout mainClassName="legal-layout-main">
      <article className="legal-page" aria-labelledby="terms-title">
        <header className="legal-page__header">
          <p className="legal-page__eyebrow">Informazioni legali</p>
          <h1 id="terms-title">Termini di servizio</h1>
          <p className="legal-page__notice">
            Testo provvisorio: sarà sostituito con la versione definitiva fornita da Sara.
          </p>
        </header>

        <section className="legal-page__section" aria-labelledby="terms-account-title">
          <h2 id="terms-account-title">Account</h2>
          <p>
            Per utilizzare le funzionalità riservate del gioco è necessario accedere
            al proprio account. L’utente è responsabile delle attività svolte tramite
            il proprio account e deve mantenere aggiornate le informazioni associate.
          </p>
        </section>

        <section className="legal-page__section" aria-labelledby="terms-behavior-title">
          <h2 id="terms-behavior-title">Comportamento degli utenti</h2>
          <p>
            Gli utenti sono tenuti a interagire con gli altri giocatori in modo
            rispettoso e a non utilizzare la piattaforma per arrecare disturbo o danno.
          </p>
        </section>

        <section className="legal-page__section" aria-labelledby="terms-features-title">
          <h2 id="terms-features-title">Utilizzo delle funzionalità</h2>
          <p>
            Le funzionalità di Dreamscape, tra cui partite, carte, mazzi e crediti,
            devono essere utilizzate attraverso le modalità offerte dal gioco.
          </p>
        </section>

        <section className="legal-page__section" aria-labelledby="terms-platform-title">
          <h2 id="terms-platform-title">Uso corretto della piattaforma</h2>
          <p>
            L’utente si impegna a utilizzare Dreamscape in modo lecito e a non
            compromettere il funzionamento della piattaforma o l’esperienza degli altri.
          </p>
        </section>
      </article>
    </PageLayout>
  );
}

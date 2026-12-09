import PageLayout from '../components/Layout/PageLayout.jsx';
import './LegalPages.css';

/**
 * Pagina con l'informativa sulla privacy.
 * @returns {JSX.Element}
 */
export default function PrivacyPage() {
  return (
    <PageLayout mainClassName="legal-layout-main">
      <article className="legal-page" aria-labelledby="privacy-title">
        <header className="legal-page__header">
          <p className="legal-page__eyebrow">Informazioni legali</p>
          <h1 id="privacy-title">Privacy</h1>
          <p className="legal-page__notice">
            Testo provvisorio: sarà sostituito con la versione definitiva fornita da Sara.
          </p>
        </header>

        <section className="legal-page__section" aria-labelledby="privacy-data-title">
          <h2 id="privacy-data-title">Quali dati vengono conservati</h2>
          <p>
            Dreamscape conserva i dati necessari all’utilizzo del gioco: username,
            email, partite giocate, carte e movimenti dei crediti.
          </p>
        </section>

        <section className="legal-page__section" aria-labelledby="privacy-account-title">
          <h2 id="privacy-account-title">Cancellazione dell’account</h2>
          <p>
            Quando l’account viene cancellato, i dati dell’utente vengono resi anonimi.
          </p>
        </section>
      </article>
    </PageLayout>
  );
}

import PageLayout from '../components/Layout/PageLayout.jsx';
import './LegalPages.css';

/**
 * Pagina con le informazioni sui cookie.
 * @returns {JSX.Element}
 */
export default function CookiePage() {
  return (
    <PageLayout mainClassName="legal-layout-main">
      <article className="legal-page" aria-labelledby="cookie-title">
        <header className="legal-page__header">
          <p className="legal-page__eyebrow">Informazioni legali</p>
          <h1 id="cookie-title">Cookie</h1>
          <p className="legal-page__notice">
            Testo provvisorio: sarà sostituito con la versione definitiva fornita da Sara.
          </p>
        </header>

        <section className="legal-page__section" aria-labelledby="cookie-technical-title">
          <h2 id="cookie-technical-title">Cookie tecnico</h2>
          <p>
            Dreamscape utilizza il cookie tecnico <code>dreamscape_refresh</code>
            {' '}per mantenere l’utente collegato.
          </p>
        </section>

        <section className="legal-page__section" aria-labelledby="cookie-profiling-title">
          <h2 id="cookie-profiling-title">Cookie di profilazione</h2>
          <p>Dreamscape non utilizza cookie di profilazione.</p>
        </section>
      </article>
    </PageLayout>
  );
}

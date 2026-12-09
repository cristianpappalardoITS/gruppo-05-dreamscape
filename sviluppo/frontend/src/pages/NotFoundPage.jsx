import { isLoggedIn } from '../api.js';
import PageLayout from '../components/Layout/PageLayout.jsx';
import './LegalPages.css';

/**
 * Pagina mostrata quando l'indirizzo non esiste.
 * @returns {JSX.Element}
 */
export default function NotFoundPage() {
  return (
    <PageLayout mainClassName="legal-layout-main">
      <article className="legal-page" aria-labelledby="not-found-title">
        <header className="legal-page__header">
          <p className="legal-page__eyebrow">Errore 404</p>
          <h1 id="not-found-title">Questa pagina non esiste</h1>
        </header>

        <section className="legal-page__section">
          <p>Il percorso che hai aperto non è disponibile.</p>
          <nav className="home-button-row" aria-label="Dove vuoi andare">
            <a className="home-button home-button--filled" href="/">
              Torna alla Home
            </a>
            {isLoggedIn() && (
              <a className="home-button home-button--outlined" href="/dashboard">
                Vai alla Dashboard
              </a>
            )}
          </nav>
        </section>
      </article>
    </PageLayout>
  );
}

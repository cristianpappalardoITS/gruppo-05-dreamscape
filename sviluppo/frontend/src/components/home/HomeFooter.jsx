import "../../styles/home.css";

/**
 * Piè di pagina comune: ora c'è nella home in React; le altre pagine lo prendono con PageLayout.
 * @returns {JSX.Element}
 */
export default function SiteFooter() {
  return (
    <footer className="home-footer">
      <a
        className="home-footer__brand"
        href="/"
        aria-label="Dreamscape, torna alla home"
      >
        <span className="home-footer__logo" aria-hidden="true" />
      </a>
      <p>
        EVERY DREAM HAS A DARK SIDE. QUALE PARTE DELLA TUA MENTE SCENDERÀ IN
        CAMPO?
      </p>
      <nav aria-label="Link informativi e legali">
        <a href="/chi-siamo">Chi siamo</a>
        {" · "}
        <a href="/faq">FAQ</a>
        {" · "}
        <a href="/contatti">Contatti</a>
        {" · "}
        <a href="/privacy">Privacy</a>
        {" · "}
        <a href="/termini">Termini</a>
        {" · "}
        <a href="/cookie">Cookie</a>
      </nav>
      <div className="home-footer__social" aria-label="Social Dreamscape">
        <a
          href="https://instagram.com"
          target="_blank"
          rel="noreferrer"
          aria-label="Instagram"
        >
          <svg
            viewBox="0 0 24 24"
            width="20"
            height="20"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
            <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
            <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
          </svg>
        </a>
        <a
          href="https://facebook.com"
          target="_blank"
          rel="noreferrer"
          aria-label="Facebook"
        >
          <svg
            viewBox="0 0 24 24"
            width="20"
            height="20"
            fill="currentColor"
            aria-hidden="true"
          >
            <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
          </svg>
        </a>
        <a
          href="https://youtube.com"
          target="_blank"
          rel="noreferrer"
          aria-label="YouTube"
        >
          <svg
            viewBox="0 0 24 24"
            width="22"
            height="22"
            fill="currentColor"
            aria-hidden="true"
          >
            <path d="M22.54 6.42a2.78 2.78 0 0 0-1.94-1.96C18.88 4 12 4 12 4s-6.88 0-8.6.46a2.78 2.78 0 0 0-1.94 1.96A29 29 0 0 0 1 11.75a29 29 0 0 0 .46 5.33A2.78 2.78 0 0 0 3.4 19c1.72.46 8.6.46 8.6.46s6.88 0 8.6-.46a2.78 2.78 0 0 0 1.94-1.96 29 29 0 0 0 .46-5.25 29 29 0 0 0-.46-5.37z" />
            <polygon
              points="9.75 15.02 15.5 11.75 9.75 8.48 9.75 15.02"
              fill="var(--bg-dark, #111522)"
            />
          </svg>
        </a>
      </div>
      <p className="home-footer__contact">
        Email:{" "}
        <a href="mailto:support@dreamscape-tcg.it">support@dreamscape-tcg.it</a>
      </p>
      <small>© 2026 Dreamscape TCG. Tutti i diritti riservati.</small>
    </footer>
  );
}

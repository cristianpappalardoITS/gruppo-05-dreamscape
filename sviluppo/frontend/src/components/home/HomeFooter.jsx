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
          href="https://www.instagram.com/dreamscapeofficial2026/?hl=it"
          target="_blank"
          rel="noreferrer"
          aria-label="Instagram (si apre in una nuova scheda)"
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
          href="https://www.tiktok.com"
          target="_blank"
          rel="noreferrer"
          aria-label="TikTok (si apre in una nuova scheda)"
        >
          <svg
            viewBox="0 0 24 24"
            width="20"
            height="20"
            fill="currentColor"
            aria-hidden="true"
          >
            <path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z" />
          </svg>
        </a>
        <a
          href="https://www.youtube.com"
          target="_blank"
          rel="noreferrer"
          aria-label="YouTube (si apre in una nuova scheda)"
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

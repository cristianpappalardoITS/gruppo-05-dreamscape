/**
 * Link che riporta alla home.
 * @returns {JSX.Element}
 */
export default function BackToHomeLink() {
  return (
    <a className="auth-back-home" href="/" aria-label="Torna alla home" title="Torna alla home">
      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path d="m14 5-7 7 7 7M7 12h14" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </a>
  );
}

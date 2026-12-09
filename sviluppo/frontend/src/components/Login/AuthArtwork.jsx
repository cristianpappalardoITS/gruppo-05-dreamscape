
/**
 * Parte illustrata delle pagine di accesso e registrazione.
 * @returns {JSX.Element}
 */
const AuthArtwork = () => (
  <aside className="auth-artwork" aria-label="Dreamscape, il confine tra sogno e realtà">
    <div className="artwork-brand">
      <div className="artwork-wordmark">DREAMSCAPE</div>
      <div className="artwork-tagline">IL CONFINE TRA SOGNO E REALTÀ</div>
    </div>

    <span className="artwork-symbol auth-official-logo" role="img" aria-label="Logo Dreamscape" />

    <div className="artwork-copy">
      <p className="artwork-headline">OGNI SOGNO<br />NASCONDE UNA PORTA.</p>
      <p className="artwork-description">Crea il tuo account, esplora mondi sconosciuti e<br className="artwork-wide-break" /> continua la tua storia.</p>
    </div>
    <p className="artwork-footer">IL TUO VIAGGIO INIZIA QUI&nbsp; · &nbsp;DREAMSCAPE</p>
  </aside>
);

export default AuthArtwork;

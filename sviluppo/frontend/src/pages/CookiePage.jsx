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
          <p className="legal-page__intro">
            Dreamscape usa un solo cookie, che serve per farti restare collegato. Non usa cookie
            pubblicitari o di profilazione, quindi non ti chiediamo il consenso.
          </p>
          <p className="legal-page__updated">Ultimo aggiornamento: 10 dicembre 2026</p>
        </header>

        <section className="legal-page__section" aria-labelledby="cookie-technical-title">
          <h2 id="cookie-technical-title">Il cookie tecnico</h2>
          <p>
            Un cookie è un piccolo file che il sito salva nel tuo browser. Il nostro si chiama{' '}
            <code>dreamscape_refresh</code> e contiene un codice casuale che riconosce il tuo
            accesso.
          </p>
          <ul>
            <li>
              <strong>Quando arriva:</strong> quando accedi con il tuo account. Chi visita il sito
              senza accedere non lo riceve.
            </li>
            <li>
              <strong>Quanto dura:</strong> sette giorni, che ripartono quando torni a usare il
              sito.
            </li>
            <li><strong>Quando sparisce:</strong> quando esci dall’account.</li>
            <li>
              <strong>Chi lo legge:</strong> solo Dreamscape. Gli script della pagina non possono
              leggerlo.
            </li>
          </ul>
        </section>

        <section className="legal-page__section" aria-labelledby="cookie-storage-title">
          <h2 id="cookie-storage-title">Altri dati salvati nel browser</h2>
          <p>
            Alcune preferenze restano nella memoria del tuo browser e non vengono inviate al server:
          </p>
          <ul>
            <li>
              <code>dreamscape-suono-muto</code>: se hai spento musica e suoni. Resta finché non
              cancelli i dati del sito.
            </li>
            <li>
              <code>dreamscape-musica-…</code>: il punto a cui è arrivata la musica. Si cancella
              quando chiudi la scheda.
            </li>
            <li>
              <code>dreamscape.missions-before-match</code>: lo stato delle missioni prima di una
              partita, per mostrarti quelle appena completate. Si cancella al più tardi quando
              chiudi la scheda.
            </li>
          </ul>
        </section>

        <section className="legal-page__section" aria-labelledby="cookie-profiling-title">
          <h2 id="cookie-profiling-title">Cookie di profilazione e statistiche</h2>
          <p>
            Dreamscape non usa cookie di profilazione, pubblicità o strumenti che misurano le
            visite.
          </p>
        </section>

        <section className="legal-page__section" aria-labelledby="cookie-third-parties-title">
          <h2 id="cookie-third-parties-title">Servizi esterni</h2>
          <p>
            Caratteri e icone arrivano da Google Fonts e cdnjs (Cloudflare), come spiegato nella{' '}
            <a href="/privacy">Privacy</a>. Non ci servono per riconoscerti o seguirti.
          </p>
        </section>

        <section className="legal-page__section" aria-labelledby="cookie-manage-title">
          <h2 id="cookie-manage-title">Come gestire i cookie</h2>
          <p>
            Puoi cancellare o bloccare i cookie dalle impostazioni del browser. Senza il cookie
            tecnico puoi leggere le pagine pubbliche, ma per giocare dovrai accedere di nuovo ogni
            volta che ricarichi la pagina.
          </p>
        </section>
      </article>
    </PageLayout>
  );
}

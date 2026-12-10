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
          <p className="legal-page__intro">
            Qui spieghiamo quali dati raccoglie Dreamscape, perché li usa e cosa puoi chiederci.
            Chiediamo solo quello che serve per giocare.
          </p>
          <p className="legal-page__updated">Ultimo aggiornamento: 10 dicembre 2026</p>
        </header>

        <section className="legal-page__section" aria-labelledby="privacy-owner-title">
          <h2 id="privacy-owner-title">Chi tratta i tuoi dati</h2>
          <p>
            Dreamscape è un progetto del gruppo Somnia, realizzato per il Laboratorio Integrato. Per
            qualsiasi domanda sui tuoi dati puoi scrivere a{' '}
            <a href="mailto:support@dreamscape-tcg.it">support@dreamscape-tcg.it</a> o usare la
            pagina <a href="/contatti">Contatti</a>.
          </p>
        </section>

        <section className="legal-page__section" aria-labelledby="privacy-data-title">
          <h2 id="privacy-data-title">Quali dati raccogliamo</h2>
          <p>Questi sono i dati che salviamo:</p>
          <ul>
            <li>
              <strong>Account:</strong> username, email, password, data di iscrizione e dell’ultimo
              accesso, data in cui hai accettato la Privacy e i Termini.
            </li>
            <li>
              <strong>Gioco:</strong> carte, mazzi, pacchetti aperti, partite, punteggio, missioni,
              movimenti dei Dream Credits.
            </li>
            <li><strong>Rapporti con gli altri giocatori:</strong> amicizie, sfide e scambi.</li>
            <li>
              <strong>Messaggi:</strong> nome, email e testo che scrivi nella pagina Contatti.
            </li>
            <li>
              <strong>Dati tecnici:</strong> come ogni sito, il nostro server può registrare le
              richieste che riceve, con indirizzo IP, data, ora e pagina chiesta.
            </li>
          </ul>
          <p>
            La password non viene salvata: nel database c’è solo una sua impronta, da cui non si può
            risalire all’originale. Non chiediamo nome e cognome, data di nascita, indirizzo o dati
            di pagamento per creare l’account.
          </p>
        </section>

        <section className="legal-page__section" aria-labelledby="privacy-purpose-title">
          <h2 id="privacy-purpose-title">Perché li usiamo</h2>
          <p>Usiamo i dati solo per questi motivi:</p>
          <ul>
            <li>
              <strong>Farti giocare:</strong> creare l’account, farti accedere, salvare i tuoi
              progressi e inviarti il link se dimentichi la password. Senza questi dati il servizio
              non può funzionare.
            </li>
            <li><strong>Risponderti</strong> quando ci scrivi.</li>
            <li>
              <strong>Proteggere il sito</strong> e il gioco da errori, abusi e accessi non
              autorizzati. È un nostro legittimo interesse.
            </li>
          </ul>
          <p>Non vendiamo i tuoi dati, non inviamo pubblicità e non ti profiliamo.</p>
        </section>

        <section className="legal-page__section" aria-labelledby="privacy-visibility-title">
          <h2 id="privacy-visibility-title">Chi può vedere i tuoi dati</h2>
          <p>
            Gli altri giocatori vedono il tuo username, con il punteggio e la lega in classifica.
            Gli amici possono vedere anche le tue carte, per proporti uno scambio. Chi gioca contro
            di te vede le carte usate in quella partita. L’email non è mai visibile agli altri
            giocatori.
          </p>
          <p>
            Chi amministra Dreamscape può leggere i messaggi inviati dalla pagina Contatti e le
            statistiche del gioco.
          </p>
        </section>

        <section className="legal-page__section" aria-labelledby="privacy-third-parties-title">
          <h2 id="privacy-third-parties-title">Servizi esterni</h2>
          <p>
            Per mostrare i caratteri e alcune icone, le pagine li scaricano da Google Fonts e, nelle
            pagine pubbliche, da cdnjs (Cloudflare). Quando succede, questi servizi ricevono il tuo
            indirizzo IP e i dati tecnici del browser, e possono trattarli anche fuori dall’Unione
            europea secondo le loro regole. A loro non inviamo i dati del tuo account.
          </p>
        </section>

        <section className="legal-page__section" aria-labelledby="privacy-retention-title">
          <h2 id="privacy-retention-title">Per quanto tempo li conserviamo</h2>
          <p>
            Conserviamo i dati dell’account finché resta attivo e i messaggi per il tempo che serve
            a gestirli. Il link per scegliere una nuova password vale un’ora.
          </p>
        </section>

        <section className="legal-page__section" aria-labelledby="privacy-account-title">
          <h2 id="privacy-account-title">Cancellazione dell’account</h2>
          <p>
            Puoi cancellare l’account in qualsiasi momento dalla pagina{' '}
            <a href="/profilo">Profilo</a>, confermando con la password. L’operazione non si può
            annullare.
          </p>
          <p>
            Quando lo cancelli, username ed email vengono sostituiti con un codice, la password
            viene eliminata e i messaggi che ci hai scritto restano senza il tuo nome e la tua
            email. Partite e scambi restano salvati sotto quel codice, così lo storico degli altri
            giocatori rimane completo.
          </p>
        </section>

        <section className="legal-page__section" aria-labelledby="privacy-rights-title">
          <h2 id="privacy-rights-title">I tuoi diritti</h2>
          <p>Il Regolamento europeo sulla protezione dei dati (GDPR) ti permette di:</p>
          <ul>
            <li>sapere quali dati abbiamo su di te e averne una copia;</li>
            <li>correggerli: l’email si cambia anche da solo, dal Profilo;</li>
            <li>farli cancellare o limitarne l’uso;</li>
            <li>opporti al loro uso, nei casi previsti.</li>
          </ul>
          <p>
            Per farlo scrivi a{' '}
            <a href="mailto:support@dreamscape-tcg.it">support@dreamscape-tcg.it</a>. Se pensi che i
            tuoi dati non siano trattati bene, puoi rivolgerti al{' '}
            <a href="https://www.garanteprivacy.it" target="_blank" rel="noopener noreferrer">Garante
            per la protezione dei dati personali</a>.
          </p>
        </section>

        <section className="legal-page__section" aria-labelledby="privacy-changes-title">
          <h2 id="privacy-changes-title">Modifiche a questa pagina</h2>
          <p>
            Se cambia il modo in cui usiamo i dati, aggiorniamo questa pagina e la data in alto.
          </p>
        </section>
      </article>
    </PageLayout>
  );
}

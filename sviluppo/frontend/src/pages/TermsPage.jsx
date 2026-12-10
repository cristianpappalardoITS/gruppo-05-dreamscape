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
          <p className="legal-page__intro">
            Queste sono le regole per usare Dreamscape. Creando un account le accetti.
          </p>
          <p className="legal-page__updated">Ultimo aggiornamento: 10 dicembre 2026</p>
        </header>

        <section className="legal-page__section" aria-labelledby="terms-service-title">
          <h2 id="terms-service-title">Cos’è Dreamscape</h2>
          <p>
            Dreamscape è un gioco di carte collezionabili digitale e gratuito, realizzato dal gruppo
            Somnia per il Laboratorio Integrato. Come si gioca è spiegato nel{' '}
            <a href="/regolamento">Regolamento</a>.
          </p>
        </section>

        <section className="legal-page__section" aria-labelledby="terms-account-title">
          <h2 id="terms-account-title">Account</h2>
          <p>Per giocare devi avere almeno 14 anni e creare un account. In particolare:</p>
          <ul>
            <li>l’email deve essere tua e funzionante: serve per recuperare la password;</li>
            <li>
              lo username non deve essere offensivo né far credere che tu sia un’altra persona;
            </li>
            <li>
              la password va tenuta segreta: sei responsabile di quello che succede con il tuo
              account;
            </li>
            <li>l’account è personale e non si può vendere o cedere.</li>
          </ul>
        </section>

        <section className="legal-page__section" aria-labelledby="terms-credits-title">
          <h2 id="terms-credits-title">Dream Credits e carte</h2>
          <p>
            I Dream Credits e le carte sono oggetti virtuali e si usano solo dentro Dreamscape. Non
            si comprano con denaro reale, non hanno valore in denaro e non si possono convertire in
            soldi o rimborsare.
          </p>
          <p>
            Il contenuto dei pacchetti è in parte casuale: le probabilità sono indicate nel negozio
            prima dell’acquisto. Un pacchetto comprato non si può restituire.
          </p>
        </section>

        <section className="legal-page__section" aria-labelledby="terms-matches-title">
          <h2 id="terms-matches-title">Partite</h2>
          <p>
            Le partite vengono simulate dal nostro server e il risultato è definitivo. Se scegli un
            mazzo per le classificate, il gioco può usarlo contro altri giocatori anche quando non
            sei collegato.
          </p>
        </section>

        <section className="legal-page__section" aria-labelledby="terms-trades-title">
          <h2 id="terms-trades-title">Scambi</h2>
          <p>
            Puoi scambiare carte solo con i tuoi amici e solo con altre carte. Uno scambio accettato
            è definitivo, quindi controlla bene prima di confermare. È vietato vendere o comprare
            carte, crediti o account con denaro reale.
          </p>
        </section>

        <section className="legal-page__section" aria-labelledby="terms-behavior-title">
          <h2 id="terms-behavior-title">Comportamento degli utenti</h2>
          <p>Ti chiediamo di rispettare gli altri giocatori. Non è permesso:</p>
          <ul>
            <li>insultare, minacciare o disturbare altre persone;</li>
            <li>creare più account per ottenere ricompense o passarsi carte;</li>
            <li>usare programmi automatici per giocare al posto tuo;</li>
            <li>sfruttare un errore del gioco invece di segnalarlo;</li>
            <li>entrare in account di altri, o provare a violare o bloccare il sito.</li>
          </ul>
          <p>
            Se non rispetti queste regole possiamo sospendere o chiudere il tuo account. Se pensi
            che sia un errore, puoi scriverci.
          </p>
        </section>

        <section className="legal-page__section" aria-labelledby="terms-changes-title">
          <h2 id="terms-changes-title">Modifiche al gioco</h2>
          <p>
            Possiamo aggiornare carte, regole, prezzi in Dream Credits e ricompense, per esempio per
            tenere il gioco equilibrato. Possiamo anche sospendere il servizio, per manutenzione o
            in modo definitivo.
          </p>
        </section>

        <section className="legal-page__section" aria-labelledby="terms-rights-title">
          <h2 id="terms-rights-title">Nome, testi e immagini</h2>
          <p>
            Nome, logo, testi, carte e illustrazioni di Dreamscape si possono usare per giocare e
            per parlare del gioco. Per ogni uso commerciale serve il nostro permesso.
          </p>
        </section>

        <section className="legal-page__section" aria-labelledby="terms-liability-title">
          <h2 id="terms-liability-title">Responsabilità</h2>
          <p>
            Dreamscape è un progetto didattico, offerto gratuitamente così com’è. Facciamo il
            possibile perché funzioni bene, ma non possiamo garantire che sia sempre disponibile o
            senza errori. Restano validi i diritti che la legge ti riconosce.
          </p>
        </section>

        <section className="legal-page__section" aria-labelledby="terms-closing-title">
          <h2 id="terms-closing-title">Chiusura dell’account</h2>
          <p>
            Puoi smettere di giocare quando vuoi e cancellare l’account dalla pagina{' '}
            <a href="/profilo">Profilo</a>. Carte, mazzi e Dream Credits non si potranno recuperare.
            Cosa succede ai tuoi dati è spiegato nella <a href="/privacy">Privacy</a>.
          </p>
        </section>

        <section className="legal-page__section" aria-labelledby="terms-law-title">
          <h2 id="terms-law-title">Modifiche ai Termini e legge applicabile</h2>
          <p>
            Se cambiamo questi Termini, aggiorniamo questa pagina e la data in alto. Si applica la
            legge italiana.
          </p>
          <p>
            Per qualsiasi domanda scrivi a{' '}
            <a href="mailto:support@dreamscape-tcg.it">support@dreamscape-tcg.it</a> o usa la pagina{' '}
            <a href="/contatti">Contatti</a>.
          </p>
        </section>
      </article>
    </PageLayout>
  );
}

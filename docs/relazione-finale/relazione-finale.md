# Dreamscape

**Relazione finale del progetto**

Laboratorio Integrato · Gruppo 5 - Somnia · 10 dicembre 2026

| Software Development | Web Development | Digital Strategy |
|---|---|---|
| Cristian Pappalardo (Team Leader) | Gaia Giachero (referente) | Sara Moutawakil (referente) |
| Marco Rizzone (vice) | Alessandro Alzati | Valerio De Cosmo |
| Nicolas Currà | Daniele Occhi | Andrea Maiellaro |
| | Yuri Brescia | |

<!-- inizio -->

# 1. Introduzione e obiettivi

**Dreamscape** è un gioco di carte collezionabili che esiste solo online, ambientato nel mondo dei sogni. Chi gioca è un **Dreamweaver**: apre pacchetti di carte, costruisce un mazzo da 20 carte e sfida gli altri giocatori. Le carte sono creature nate da tre cose che tutti ci portiamo a letto: i desideri, le paure e i ricordi.

Il progetto nasce dal brief del Laboratorio Integrato. Un investitore privato vuole entrare nel mercato dei giochi di carte collezionabili con un prodotto solo digitale. Ci ha chiesto di inventare tutto da zero: il tema, le carte, l'aspetto grafico, il piano di comunicazione e il portale dove si gioca.

Ci siamo dati quattro obiettivi:

1. **Un gioco semplice da capire ma non banale.** Le regole si imparano in pochi minuti, la strategia sta nel mazzo.
2. **Un mondo riconoscibile.** Niente draghi o astronavi: cose che abbiamo provato tutti, come cadere nel vuoto in un sogno o ritrovare un vecchio oggetto in un cassetto.
3. **Un portale completo.** Dal primo accesso alla classifica, più un backoffice per chi gestisce il gioco.
4. **Un progetto sostenibile.** Un gioco gratuito, in cui non si vince pagando, con un piano per coprire i costi.

### Il progetto in numeri

| Il gioco | Il portale | Il lavoro |
|---|---|---|
| **99 carte**, più 12 versioni speciali | **81 operazioni** delle API, tutte documentate | **10 persone** in tre team |
| **3 fazioni** e 4 rarità | **31 tabelle** nel database | **8 sprint** in meno di due mesi |
| **19 effetti** delle carte | **655 test automatici**, tutti superati | **33 decisioni** scritte e motivate |
| **6 pacchetti** nel negozio | **5 container** avviati con un solo comando | **oltre 100 pull request** unite |

### Come leggere questa relazione

I capitoli 3 e 4 spiegano il gioco e le scelte sui numeri. Il capitolo 5 fa vedere il sito pagina per pagina, il 6 racconta il design. Il capitolo 7 entra nella parte tecnica: quando usiamo un termine da informatici, lo spieghiamo. L'8 parla di mercato, comunicazione e costi. Nel capitolo 9 c'è una tabella che dice, per ogni richiesta del brief, dove trovarla.

# 2. Il gruppo e il metodo

## Chi siamo

Il gruppo si chiama **Somnia**, dal latino "sogni". Siamo in dieci, divisi in tre team con compiti diversi.

| Team | Persone | Di cosa si è occupato |
|---|---|---|
| **Software Development** | Cristian Pappalardo, Marco Rizzone, Nicolas Currà | Motore di gioco, backend, database e API |
| **Web Development** | Gaia Giachero, Alessandro Alzati, Daniele Occhi, Yuri Brescia | Mappa del sito, mockup, grafica delle pagine e frontend |
| **Digital Strategy** | Sara Moutawakil, Valerio De Cosmo, Andrea Maiellaro | Idea del gioco, storia, carte, economia, marketing e costi |

I tre team hanno lavorato sulla stessa bacheca. È stata una scelta precisa: un gioco di carte non si può dividere in pezzi separati. Il valore di attacco di una carta lo propone chi fa il game design, lo salva il database, lo usa il motore e lo mostra la pagina: se i team non si parlano, il numero cambia da una parte e non dall'altra.

## Otto sprint

Abbiamo lavorato con un metodo agile: periodi brevi (gli **sprint**, di circa una settimana), ognuno con un elenco di attività da finire e un controllo alla fine.

![Le tappe del progetto](relazione-immagini/tempi.png)

| Sprint | Cosa abbiamo fatto |
|---|---|
| 1-2 | Tema, nome, regolamento, prime carte, schema del database, mockup |
| 3-4 | Avvio dei progetti, accesso al sito, motore di gioco, catalogo, pacchetti, collezione |
| 5 | Effetti delle carte, scambi, sfide, backoffice; presentazione dello stato dei lavori |
| 6 | Partite classificate, punteggio, leghe e missioni |
| 7 | Pagine definitive, rifinitura grafica, test finale |
| 8 | Documentazione, consegna e presentazione |

## Come ci siamo organizzati su GitHub

- **Una attività, una issue.** Ogni lavoro ha una scheda su GitHub Projects con un responsabile, una priorità e uno sprint. Le colonne vanno da Backlog a Done e ognuno tiene al massimo due attività aperte.
- **Un branch per attività.** Nessuno scrive direttamente su `develop`, il ramo che raccoglie il lavoro di tutti: è protetto.
- **Una revisione prima di unire.** Le modifiche passano da una pull request, che deve essere approvata da un'altra persona.
- **Messaggi uguali per tutti.** I commit seguono lo stesso formato, per esempio `feat(frontend): musiche del menu e della partita a ripetizione (#186)`, e così la storia del progetto si legge come un diario.

## Le decisioni scritte

Ogni scelta importante ha un documento nella cartella `docs/decisioni`: il problema, le alternative valutate, la scelta e il motivo. Sono 33. Ci sono servite soprattutto quando una regola cambiava: invece di cercare chi si ricordava cosa, bastava leggere.

Le decisioni più importanti sono nate dall'**incontro con il cliente del 2 novembre**. Alla fine della presentazione gli abbiamo fatto quattro domande:

| La nostra domanda | La risposta del cliente |
|---|---|
| Quale retro per le carte? | Il monolite sul lago |
| Partite più tattiche o più rapide? | 20 punti vita, le più tattiche |
| Quante carte alla consegna? | 99 o 102 (noi ne avevamo proposte circa 30) |
| Le ricompense in crediti vanno bene? | Sì |

Il cliente ha chiesto anche **più tipi di pacchetti a prezzi diversi**: i sei pacchetti del negozio nascono da lì.

# 3. Il gioco

## Il mondo: oltre la soglia

Ti è mai capitato di accorgerti che stavi sognando? I Dreamweaver imparano a riconoscere quell'istante. È lì che trovano la **Soglia**, un luogo tra veglia e sonno fatto di porte socchiuse. Al di là c'è il **Dreamscape**, dove restano le cose che le persone si portano a letto: il pensiero di un messaggio senza risposta, il sollievo di tornare a casa, il ricordo di una stanza d'infanzia.

Ogni traccia può diventare un **Frammento** e, quando è abbastanza intensa, una creatura. I Dreamweaver le raccolgono e le legano nei loro mazzi. Ogni sfida sposta un poco la **Trama**, l'equilibrio fra desideri, paure e ricordi: se cede, la paura tiene svegli, il desiderio allontana dalla realtà e il passato diventa un luogo da cui è difficile uscire.

Abbiamo scelto i sogni perché li capisce chiunque. Una carta come *La Mano Sotto il Letto* o *La Casa dei Nonni* non ha bisogno di spiegazioni.

## Tre fazioni

| Fazione | Luogo | Cosa rappresenta | Stile di gioco | Lord |
|---|---|---|---|---|
| **Dreams** | Le Alture Chiare | Desideri e possibilità | Resiste e recupera punti vita | Il Sogno Lucido |
| **Nightmares** | Il Sottosonno | Paure, perdita di controllo | Attacca forte, si difende poco | L'Uomo Senza Volto |
| **Memories** | L'Archivio Ambrato | Passato, nostalgia | Equilibrata, difensiva | La Custode del Tempo Fermo |

Nessuna fazione è la più forte. Ognuna ne batte una e perde contro l'altra, come nella morra cinese. Chi ha il vantaggio aggiunge 1 al proprio attacco.

![Il giro dei vantaggi tra le fazioni](relazione-immagini/fazioni.png)

Lo stile di ogni fazione si vede nei numeri. Questi sono i valori medi delle 33 carte di ciascuna:

| Fazione | Attacco medio | Difesa media |
|---|---|---|
| Dreams | 6,8 | 12,2 |
| Memories | 7,7 | 11,3 |
| Nightmares | 9,3 | 8,5 |

## Le carte

Tutte le carte sono creature, come chiede il brief. Ognuna ha un nome, una fazione, una rarità, un valore di **attacco** (ATT) e uno di **difesa** (DIF), una frase che la descrive e, al massimo, un effetto. Le illustrazioni e la grafica delle carte sono state create con strumenti di intelligenza artificiale, come richiesto dal brief.

![Quattro carte per fazione, dalla Comune alla Leggendaria](relazione-immagini/carte.jpg)

Le rarità, che il brief chiama TIER, sono quattro. Si riconoscono dalla cornice, sempre più ricca, e dalle gemme.

| Rarità | Carte per fazione | Carte in tutto | Massimo nel mazzo | Copie della stessa carta |
|---|---|---|---|---|
| Comune | 15 | 45 | nessun limite | 2 |
| Rara | 8 | 24 | 8 | 2 |
| Epica | 6 | 18 | 4 | 2 |
| Leggendaria | 4 | 12 | 2 | 1 |

Ogni Leggendaria ha anche una versione **full art**, in cui l'illustrazione copre tutta la carta. È un oggetto da collezione: in partita vale come quella normale, quindi chi la trova non ha vantaggi.

![Le full art dei tre Lord](relazione-immagini/lord.jpg)

## Il mazzo

Durante la partita il giocatore non decide niente: il brief lo prevede, perché la partita è simulata. **Tutta la strategia sta nel mazzo**, e quindi abbiamo curato molto i suoi limiti:

- **20 carte esatte.** Partite brevi, in cui ogni carta pesa.
- **Al massimo 2 copie** della stessa carta, 1 se è Leggendaria: i mazzi restano vari.
- **Limiti per rarità** (tabella sopra): è il vincolo di bilanciamento chiesto dal brief. Chi ha più carte rare ha un vantaggio, ma deve comunque riempire il mazzo con almeno sei Comuni.

Un mazzo a cui manca qualche carta si può salvare e finire dopo, ma non si può giocare. Il portale controlla le regole quando si salva e di nuovo prima di ogni partita, perché nel frattempo una carta può essere stata scambiata.

## La partita

Ogni giocatore parte da **20 punti vita**. Il sistema mescola i mazzi, poi la partita va avanti a round. Ogni round ha tre fasi.

![Le tre fasi di un round](relazione-immagini/round.png)

Il danno al giocatore segue la regola del brief: se muore una sola creatura, la vincitrice infligge all'avversario il proprio attacco meno la difesa che restava alla sconfitta. Se muoiono tutte e due, nessuno perde punti vita. Se non muore nessuna, le stesse due creature fanno un altro round.

**Un esempio.** Una creatura Dreams con attacco 3 affronta una creatura Memories a cui restano 2 di difesa. Dreams batte Memories, quindi attacca con 4. La creatura Memories muore e l'avversario perde 4 - 2 = **2 punti vita**.

La partita finisce in tre modi:

- un giocatore arriva a **0 punti vita**: vince l'altro;
- un giocatore deve pescare ma ha **finito il mazzo**: vince l'altro;
- si arriva a **60 round**: pareggio.

Se i due giocatori perdono nello stesso round, è pareggio.

## Gli effetti

Gli effetti sono la nostra aggiunta alle regole di base: rendono le carte diverse tra loro anche a parità di numeri. Sono 19, al massimo uno per carta. La **X** è un numero scritto sulla carta.

| Quando agisce | Effetto | Cosa fa |
|---|---|---|
| **Entra in campo** | Castigo X | X danni alla difesa della creatura avversaria, senza ucciderla |
| | Flagello X | X danni ai punti vita dell'avversario |
| | Riposo X | Il tuo giocatore guadagna X punti vita |
| | Speranza X | +X difesa nel primo round dello scontro |
| | Vendetta X | +X attacco nel primo round, se hai almeno 5 carte negli scarti |
| **Mentre è in campo** | Indebolimento X | X attacco in meno all'avversaria nel primo round |
| | Neutralità | Non subisce il vantaggio di fazione |
| | Immunità | Ignora gli effetti delle carte avversarie |
| | Non Sequitur | Annulla gli effetti della creatura avversaria |
| | Culla | Il tuo giocatore non perde punti vita |
| **In combattimento** | Barriera | Il primo colpo subito non fa danni |
| | Riflesso X | Quando viene colpita, restituisce X danni |
| | Assorbimento X | Quando ferisce il giocatore avversario, guadagni X punti vita |
| **A fine round** | Permanenza X | Recupera X difesa |
| | Intensificazione X | Guadagna X attacco |
| | Miasma X | X danni ai punti vita dell'avversario |
| | Ninna nanna X | Guadagni X punti vita |
| **Quando qualcuno muore** | Ultimo respiro X | Se muore, X danni a chi l'ha uccisa |
| | Terrore puro | Se uccide, l'avversario perde punti vita pari alla difesa originale della vittima |

## Perché proprio questi numeri

Il brief lascia i valori al gruppo e chiede di motivarli. Invece di andare a occhio, abbiamo fatto giocare al nostro motore **75.000 partite** con le carte vere, provando punti vita e limiti di round diversi.

![Come finiscono le partite, al variare dei punti vita iniziali](relazione-immagini/g-pv.png)

- **Perché 20 punti vita.** Con 10 o 15 le partite sono corte e conta di più la fortuna: il mazzo migliore vince tra il 74% e l'80% delle volte. Con 25 o 30 molte partite finiscono solo perché un giocatore resta senza carte. Con 20 circa **88 partite su 100 finiscono per punti vita**, il mazzo migliore vince l'85% delle volte e chi vince resta in media con 10 punti vita: partite combattute.
- **Perché 60 round.** Una partita dura in media **22 round**. Con un limite di 30 finirebbero in pareggio molte partite normali; a 60 arriva solo una partita ogni duecento.
- **Chi comincia non è avvantaggiato.** Chi vince il lancio della moneta, che decide quale effetto scatta per primo, vince la partita una volta su due.

![Quanti round dura una partita con 20 punti vita](relazione-immagini/g-durata.png)

Le simulazioni ci hanno fatto trovare anche una carta che bloccava il gioco: due copie de *Il Campanile tra le Nuvole*, una contro l'altra, si curavano tanto quanto si ferivano e andavano avanti all'infinito. È bastato abbassare il suo effetto da 6 a 5 e le partite bloccate sono sparite.

# 4. Crediti, pacchetti e missioni

## I Dream Credits

La moneta del gioco sono i **Dream Credits (DC)**. In questa prima fase si guadagnano solo giocando: come chiede il brief, non si possono comprare con soldi veri.

| Come si ottengono | DC |
|---|---|
| Registrazione, una volta sola | 500 |
| Primo accesso del giorno | 50 |
| Missione giornaliera: gioca una partita | 100 |
| Obiettivo settimanale: vinci 5 partite classificate | 250 |
| Vittoria in una classificata, al massimo 3 al giorno | 30 |
| Prima volta in una nuova lega | da 500 a 2.000 |

L'idea è premiare la **costanza**: chi gioca un po' ogni giorno guadagna più di chi gioca dieci ore la domenica. I limiti servono a evitare i trucchi. Le vittorie contro un amico, per esempio, non danno crediti, altrimenti due amici potrebbero sfidarsi all'infinito facendosi vincere a turno.

Dal mese 13 i crediti si potranno anche comprare, con un cambio di **100 DC = 1 €**. Per ora serve solo al piano economico (capitolo 8) e nel gioco non compare.

## I primi minuti

Un nuovo giocatore deve poter giocare subito. Per questo, dopo la registrazione, la pagina Benvenuto gli fa scegliere una fazione e gli regala:

- un **set iniziale di 20 carte** della fazione scelta (14 Comuni e 6 Rare), con cui si può comporre subito un mazzo valido;
- **due pacchetti di benvenuto** con carte di tutte le fazioni, uno con un'Epica sicura.

Insieme ai 500 DC, è abbastanza per giocare e comprare il primo pacchetto.

## I sei pacchetti

Tutti i pacchetti costano circa **100 DC a carta**: il giocatore sceglie per gusto e non deve cercare l'offerta migliore. I nomi seguono il sonno, dal pisolino (*Nap*) alla fase in cui si sogna di più (*REM*). I tre pacchetti di fazione prendono il nome dal loro Lord.

| Pacchetto | Carte | Prezzo | Contenuto garantito |
|---|---|---|---|
| **Nap Pack** | 3 | 300 DC | 2 Comuni, 1 speciale |
| **Dream Pack** | 5 | 500 DC | 3 Comuni, 1 Rara, 1 speciale |
| **Lucid Pack** (solo Dreams) | 6 | 600 DC | 3 Comuni, 2 Rare, 1 speciale |
| **Faceless Pack** (solo Nightmares) | 6 | 600 DC | 3 Comuni, 2 Rare, 1 speciale |
| **Still Time Pack** (solo Memories) | 6 | 600 DC | 3 Comuni, 2 Rare, 1 speciale |
| **REM Pack** | 10 | 1.000 DC | 6 Comuni, 2 Rare, 2 speciali |

Il brief chiede che il contenuto sia casuale ma con un numero preciso di carte per ogni TIER. Le carte **speciali** sono la parte casuale: possono essere Rare, Epiche o Leggendarie. Le probabilità sono scritte anche nel negozio, perché il giocatore deve sapere cosa compra.

| Pacchetto | Rara | Epica | Leggendaria | Almeno un'Epica nel pacchetto | Almeno una Leggendaria |
|---|---|---|---|---|---|
| Nap Pack | 85% | 12% | 3% | 12% | 3% |
| Dream Pack e pacchetti di fazione | 70% | 25% | 5% | 25% | 5% |
| REM Pack, per ognuna delle due speciali | 65% | 29% | 6% | 50% | 12% |

Quando esce una Leggendaria, una volta su cinque è la versione full art (una su dieci nei pacchetti di fazione, dove una Leggendaria precisa è più facile da trovare).

## Quanto ci vuole a finire la collezione

Secondo le nostre simulazioni un giocatore medio guadagna circa 3.100 DC al mese e dopo un anno ha **83 carte su 99**. Chi gioca molto guadagna circa 8.200 DC al mese e arriva a **92**.

È il risultato che cercavamo: dopo un anno si ha quasi tutto senza spendere, ma qualche Leggendaria resta da desiderare, o da scambiare con un amico.

## Punteggio e leghe

Ogni giocatore ha un punteggio che parte da 1.000 e cambia solo con le partite classificate. Usiamo l'**Elo**, il sistema degli scacchi: battere un avversario più forte dà tanti punti, battere uno più debole ne dà pochi.

| Lega | Punti necessari | Premio la prima volta |
|---|---|---|
| Dormiente | lega di partenza | - |
| Sognatore | 1.100 | 500 DC |
| Lucido | 1.300 | 1.000 DC |
| Dreamweaver | 1.500 | 2.000 DC |

Il premio si prende una volta sola: così nessuno perde apposta per risalire e incassare di nuovo.

# 5. Il sito pagina per pagina

Il sito ha tre parti: le **pagine pubbliche**, che chiunque può leggere; il **gioco**, a cui si entra con un account; il **backoffice**, riservato a chi gestisce Dreamscape. Tutte le schermate, da computer e da telefono, sono nella cartella `screenshot` della consegna.

## Le pagine pubbliche

![La home, da computer e da telefono](relazione-immagini/sito-home.jpg)

La **home** presenta il mondo e le tre fazioni e mostra una carta vera, presa dal gioco. Da lì si arriva a **Il gioco** (la storia e le fazioni), **Regolamento**, **Glossario**, **Chi siamo** e **FAQ**. Ci sono poi **Contatti**, con un modulo che arriva al backoffice, e le pagine **Privacy**, **Termini** e **Cookie**.

![A sinistra la storia e le fazioni, a destra il regolamento](relazione-immagini/sito-pubbliche.jpg)

## Accesso e benvenuto

Per registrarsi servono solo nome utente, email e password, più due caselle separate per accettare privacy e termini. Gli errori compaiono sotto il campo sbagliato, la password si può mostrare o nascondere e, se la si dimentica, arriva un link via email per sceglierne una nuova.

Al primo accesso si apre la pagina **Benvenuto**: si sceglie la fazione e si scoprono le prime carte.

![La scelta della fazione e il set iniziale](relazione-immagini/sito-benvenuto.jpg)

## La Dashboard

È la pagina da cui si parte: il saldo dei crediti, la lega con i punti che mancano alla prossima, quello che aspetta una risposta (amicizie, scambi, sfide), le missioni, le ultime partite e i primi cinque della classifica.

![La Dashboard, da computer e da telefono](relazione-immagini/sito-dashboard.jpg)

## Collezione e mazzi

La **Collezione** mostra tutte le 99 carte: quelle possedute a colori, quelle mancanti scurite, così si capisce a colpo d'occhio cosa manca. Si filtra per fazione e rarità e ogni carta si può ingrandire e girare.

Dalla pagina **Mazzi** si apre l'editor: a sinistra il mazzo, a destra le carte che si possono aggiungere. I contatori per rarità si aggiornano a ogni carta e dicono subito se il mazzo è valido.

![La collezione e l'editor del mazzo](relazione-immagini/sito-collezione-editor.jpg)

## Negozio e apertura dei pacchetti

Ogni pacchetto ha il prezzo, il contenuto e le probabilità. Dopo la conferma l'acquisto è immediato e le carte si scoprono una alla volta, con un suono speciale per le Leggendarie. Chi ha fretta può mostrarle tutte insieme, e si possono comprare dieci pacchetti in una volta sola.

![Il negozio e le carte di un pacchetto appena aperto](relazione-immagini/sito-negozio.jpg)

## L'Arena e la partita

Dall'**Arena** si gioca in tre modi:

| Partita | Avversario | Conta per il punteggio | Crediti |
|---|---|---|---|
| **Classificata** | Scelto dal sistema, con un punteggio simile | Sì | 30 DC a chi la cerca e vince |
| **Rapida** | Scelto a caso | No | No |
| **Sfida a un amico** | Un amico, che deve accettare | No | No |

L'avversario **non deve essere collegato**: gioca il mazzo che ha scelto per le classificate. Così si trova una partita in qualsiasi momento, anche quando i giocatori sono pochi. È possibile perché la partita la gioca il server.

![Una partita in corso](relazione-immagini/sito-partita.jpg)

La partita si rivede come un filmato: si va avanti, indietro o alla fine, anche con la tastiera. La **cronaca** spiega ogni round a parole, così si capisce perché si è vinto o perso. Tutte le partite restano nello **Storico**, insieme ai movimenti dei crediti.

![La cronaca di un round e la schermata della vittoria](relazione-immagini/sito-partita-fine.jpg)

## Amici, scambi e classifica

Si cerca un altro Dreamweaver, gli si manda una richiesta e, se accetta, si possono scambiare carte o sfidarsi. Gli **scambi** sono liberi, per esempio un'Epica contro cinque Comuni, e avvengono solo se l'altro accetta. Prima di confermare il sito avvisa se si sta dando via l'ultima copia di una carta o una carta che serve in un mazzo.

La **Classifica** mostra i migliori venti giocatori e le quattro leghe.

![Uno scambio ricevuto e la classifica](relazione-immagini/sito-scambi-classifica.jpg)

## Il backoffice

Chi gestisce il gioco non deve saper programmare. Dal backoffice si possono:

- leggere le **statistiche**: giocatori, partite, pacchetti aperti e crediti in circolazione;
- creare e modificare le **carte**, caricare un'illustrazione e scegliere come ritagliarla;
- cambiare prezzo, contenuto e **probabilità dei pacchetti**, anche a tempo;
- regolare **fazioni, rarità, leghe e missioni**;
- leggere i **messaggi** dei visitatori.

![La pagina iniziale del backoffice e la modifica di una carta](relazione-immagini/sito-backoffice.jpg)

# 6. Design, accessibilità e SEO

## L'aspetto

Volevamo un'atmosfera da sogno: un fondo scuro, come una stanza di notte, e poche luci che attirano l'occhio. Ogni fazione ha un suo colore, uguale dappertutto: carte, pacchetti, sfondi.

| Colore | Codice | Dove si usa |
|---|---|---|
| Midnight | `#111522` | Lo sfondo del sito |
| Antique Gold | `#C9955D` | Pulsanti, titoli e dettagli; il colore di Memories |
| Ivory | `#E8D9C4` | I testi |
| Dream Blue | `#8FC8F4` | Il colore di Dreams |
| Viola | `#B07AC8` | Il colore di Nightmares |

I caratteri sono tre, ognuno con un compito: **Cinzel** per i titoli, **Cormorant Garamond** per le parti di racconto, **Inter** per tutto quello che si deve leggere in fretta.

Il logo è un arco a punta che racchiude una stella, come una porta aperta sulla notte. Lo stesso simbolo torna sul **retro delle carte**, il monolite sul lago scelto dal cliente.

## Un sito che si usa anche dal telefono

Il nostro pubblico usa molto il telefono, quindi i wireframe sono partiti da lì. Ogni pagina si adatta allo schermo: il menu diventa a comparsa, le colonne si mettono una sotto l'altra, l'arena della partita passa da orizzontale a verticale.

![Collezione, negozio, partita e menu su telefono](relazione-immagini/sito-telefono.jpg)

## Accessibilità

- **Le carte sono testo vero, non immagini.** Nome, numeri ed effetti si possono selezionare e un lettore di schermo li legge.
- **Si usa anche con la tastiera**, partita compresa, e l'elemento selezionato si vede.
- **I colori non sono mai da soli:** vittoria e sconfitta, per esempio, hanno anche la parola.
- **Chi soffre le animazioni può evitarle:** se il dispositivo chiede meno movimento, il sito lo rispetta.
- **Musica e suoni si spengono** con un tasto sempre visibile.

## Farsi trovare: la SEO

Per un gioco nuovo è essenziale comparire nei motori di ricerca. Per questo le sei pagine principali sono in **HTML puro** e non dentro l'applicazione: un motore di ricerca le legge subito, senza dover eseguire altro.

Ogni pagina ha un titolo e una descrizione scritti apposta, un solo titolo principale, l'indirizzo ufficiale, i dati per l'anteprima sui social e i **dati strutturati** (JSON-LD), che spiegano ai motori di ricerca di cosa parla la pagina. I file `robots.txt` e `sitemap.xml` dicono quali pagine leggere e quali lasciare fuori, come il backoffice e le pagine private.

## Velocità

Le illustrazioni originali pesano circa 3 MB l'una. Il sito ne crea due copie in formato WebP, una grande e una piccola: aprire la collezione richiede **meno di 1 MB invece di circa 55**.

Abbiamo misurato le pagine, sul sito acceso in locale, con **Lighthouse**, lo strumento di Google che dà voti da 0 a 100. I resoconti completi sono nella cartella `lighthouse` della consegna.

| Pagina | Prestazioni computer | Prestazioni telefono | Accessibilità | Buone pratiche | SEO |
|---|---|---|---|---|---|
| Home | 97 | 59 | 100 | 100 | 100 |
| Il gioco | 100 | 98 | 100 | 100 | 100 |
| Regolamento | 100 | 98 | 96 | 100 | 100 |
| Glossario | 100 | 99 | 100 | 100 | 100 |
| Chi siamo | 100 | 99 | 100 | 100 | 100 |
| FAQ | 98 | 98 | 100 | 100 | 100 |
| Accesso | 99 | 97 | 96 | 96 | 91 |
| Contatti | 99 | 97 | 100 | 96 | 91 |

Da computer tutte le pagine hanno almeno 97. Da telefono l'unica più lenta è la home, per le due grandi illustrazioni con cui si apre.

# 7. Com'è fatto

## L'architettura

Il portale è diviso in pezzi indipendenti, ognuno con un solo compito. Ogni pezzo gira in un **container**, una specie di scatola che contiene il programma e tutto quello che gli serve: così funziona allo stesso modo su qualsiasi computer.

![I cinque container di Dreamscape](relazione-immagini/architettura.png)

| Pezzo | Cosa fa | Tecnologie |
|---|---|---|
| **Frontend** | Quello che si vede nel browser | HTML, CSS, JavaScript, React 19, Vite |
| **Backend** | Le regole del portale: account, crediti, pacchetti, mazzi, scambi | Java 25, Spring Boot 4 |
| **Motore di gioco** | Simula le partite | Java 25 puro |
| **Database** | Conserva tutti i dati | PostgreSQL 18 |
| **Mailpit** | Riceve le email di prova | Mailpit |

La regola più importante è una: **decide sempre il server**. Il browser chiede e mostra, ma non calcola mai niente che conti: quali carte escono, chi vince, se un mazzo è valido. Chi prova a modificare la pagina nel proprio browser non ottiene nulla.

## Il database

![Le 31 tabelle, divise per argomento](relazione-immagini/database.png)

Le tabelle sono 31. Alcune scelte:

- **I numeri del gioco sono dati, non codice.** Punti vita, limiti del mazzo, vantaggi, prezzi e probabilità stanno in tabella: si cambiano dal backoffice senza toccare il programma.
- **Il database fa da rete di sicurezza.** Un saldo non può andare sotto zero e una carta deve avere almeno 1 di attacco: anche se nel programma ci fosse un errore, il database rifiuterebbe il dato.
- **Ogni movimento di crediti lascia una riga**, con il motivo, come in un estratto conto.
- **La struttura cambia solo con le migration**, piccoli file numerati che si applicano in ordine (con Flyway). Così il database di tutti è sempre uguale.

### Perché PostgreSQL e non MySQL

Il brief indicava MySQL. Dopo averli confrontati abbiamo scelto **PostgreSQL 18**, per tre motivi:

1. **Identificativi sicuri.** Gli indirizzi contengono il codice di partite e scambi. Con i numeri progressivi (1, 2, 3…) chiunque potrebbe provare il successivo. Usiamo codici **UUID v7**, molto difficili da indovinare, che PostgreSQL 18 sa generare da solo e tiene in ordine di tempo.
2. **La cronaca delle partite.** Ogni partita è una lunga lista di eventi: il tipo `JSONB` la conserva in modo efficiente.
3. **Le date.** Un tipo preciso per il fuso orario, importante per le missioni che ripartono a mezzanotte, ora italiana.

La differenza per chi usa il portale è nulla, e i dati si esportano in un normale file SQL, incluso nella consegna.

## Le API

Le **API** sono l'elenco di richieste che il frontend può fare al backend, per esempio "dammi la mia collezione" o "compra questo pacchetto". Sono **81**, divise in 21 gruppi. Sono tutte descritte in **Swagger**, una pagina generata dal codice in cui si leggono e si provano. Un test automatico fallisce se qualcuno ne aggiunge una senza descriverla: la documentazione è sempre aggiornata.

Nel codice ogni argomento (carte, mazzi, scambi…) ha la sua cartella, e ogni richiesta segue lo stesso percorso in tre passi: chi riceve la richiesta, chi applica le regole, chi parla con il database.

## Il motore di gioco

Il brief chiede che il motore sia isolato dal resto e coperto da test. Noi ne abbiamo fatto un programma a parte, un **microservizio**, in tre moduli:

- **engine-core**: le regole, in Java puro, senza nessun'altra libreria;
- **engine-service**: la porta attraverso cui il backend gli chiede di giocare una partita;
- **engine-simulation**: il programma che gioca migliaia di partite per il bilanciamento.

![Cosa succede quando si cerca una partita](relazione-immagini/partita.png)

Tre scelte che lo rendono affidabile:

- **Ogni partita si può ripetere identica.** Il caso viene da un numero di partenza, il *seed*, che salviamo. Con gli stessi mazzi e lo stesso seed il risultato è sempre quello: utile per i test e per controllare una partita contestata.
- **La partita è un elenco di eventi** ("entra questa carta", "scatta questo effetto", "3 danni"). Il frontend li legge uno alla volta e ne fa un'animazione.
- **È protetto.** Risponde solo al backend, che deve mostrare una chiave segreta, e da Internet non è raggiungibile.

## Le pagine e la carta

Le pagine pubbliche sono in HTML; il gioco e il backoffice sono in **React**, una libreria che permette di costruire le pagine con pezzi riutilizzabili. Il pezzo più importante è la **carta**: un solo componente, usato in collezione, mazzi, pacchetti, scambi e partite. Monta al momento illustrazione, cornice, testi e numeri. Se dal backoffice si cambia un valore, la carta si aggiorna ovunque: nessuno deve rifare un'immagine.

Le funzioni del frontend sono documentate con **JSDoc**, i commenti che spiegano a cosa servono, cosa ricevono e cosa restituiscono.

## Sicurezza

| Rischio | Come lo evitiamo |
|---|---|
| Furto delle password | Nel database non ci sono: salviamo solo una loro impronta (BCrypt), da cui non si torna indietro |
| Furto dell'accesso | Il pass che identifica l'utente (token JWT) dura 15 minuti e non viene mai salvato nel browser. Quello per rinnovarlo sta in un cookie che gli script non possono leggere |
| Entrare nel backoffice | Il server controlla il ruolo a ogni richiesta |
| Barare in partita o nei pacchetti | Calcola tutto il server |
| Carte perse o duplicate | Gli scambi sono "tutto o niente": o si spostano tutte le carte o nessuna. Se due richieste arrivano insieme, vanno una alla volta |
| Spendere due volte gli stessi crediti | Saldo e acquisto cambiano nella stessa operazione |
| Dati personali | Chiediamo solo nome utente, email e password. Chi cancella l'account diventa anonimo |
| Segreti nel codice | Password e chiavi arrivano dalla configurazione e non sono nel repository |

## I test

Un test automatico è un piccolo programma che controlla se un pezzo funziona. Ne abbiamo **655**, e li abbiamo rilanciati tutti prima della consegna: **655 superati, nessun errore**.

| Dove | Test | Cosa controllano |
|---|---|---|
| **Motore** | 146 | Ogni regola del gioco e tutti i 19 effetti, con partite dal risultato già noto |
| **Backend** | 509 | Accesso, crediti, pacchetti, mazzi, scambi, partite, backoffice, anche con richieste contemporanee |

I test del backend usano un **vero PostgreSQL**, acceso apposta e poi buttato via (con Testcontainers). Ai test automatici si è aggiunto il test a mano di tutto il gruppo, da computer e da telefono.

# 8. Mercato, marketing e costi

## A chi ci rivolgiamo

Il pubblico principale ha **tra i 18 e i 30 anni**: persone che giocano a carte collezionabili o a videogiochi strategici, amano il fantasy e collezionano volentieri anche in digitale. I pubblici secondari sono due: i giocatori di carte esperti e gli appassionati di fantasy.

Per non parlare a un pubblico astratto abbiamo immaginato una persona-tipo.

> **Giulia, 23 anni, studentessa e giocatrice occasionale.** Scopre i giochi nuovi su TikTok e nei Reels. Cerca un universo originale. Non sopporta i giochi troppo complicati e quelli che chiedono soldi di continuo.

Il gioco risponde a quello che Giulia cerca: un mondo nuovo, regole che stanno in una pagina, partite che si fanno in qualsiasi momento, nessun acquisto obbligatorio.

## I concorrenti

| Gioco | Dove si decide la partita | Il suo mondo |
|---|---|---|
| Hearthstone | Mazzo e scelte a ogni turno | Warcraft |
| Marvel Snap | Collezione, carte digitali, partite accessibili | Marvel |
| Super Auto Pets | Combinazioni tra creature, scontri automatici | Animali |
| **Dreamscape** | **Nel mazzo, prima di uno scontro automatico** | **Sogni, paure e ricordi di tutti** |

Il nostro spazio sta a metà: la collezione di un vero gioco di carte con la leggerezza degli scontri automatici. E un mondo che non chiede di conoscere un fumetto o una saga. In una frase, il nostro posizionamento:

> Un TCG digitale accessibile, strategico e immersivo, in cui competizione e collezionismo convivono.

## Come ci facciamo conoscere

Il messaggio che accompagna il gioco è **"Ogni sogno nasconde qualcosa."**. Quello della campagna di lancio è **"Entra nel sogno. Affronta l'incubo."**.

| Canale | A cosa serve |
|---|---|
| **Instagram** | L'identità: il mondo, le creature, le storie |
| **TikTok** | L'intrattenimento e la visibilità: video brevi e divertenti |
| **YouTube** | Gli approfondimenti e le partite |
| **Discord** | La community: strategie, mazzi, scambi |
| **Google Ads** | Gli annunci a pagamento |

I contenuti girano intorno a cinque **format** che si ripetono, così chi ci segue li riconosce:

| Format | Di cosa si tratta |
|---|---|
| **Creature Reveal** | Un video breve presenta una creatura, la sua fazione e la sua storia |
| **Pack Opening** | L'apertura di un pacchetto: la sorpresa è il contenuto |
| **Dream or Nightmare?** | Quiz e sondaggi per scoprire la propria fazione |
| **Dreamscape Community** | Su Discord, mazzi e strategie dei giocatori |
| **Enter the Dreamscape** | Teaser e trailer prima dell'uscita |

Per partire abbiamo un **piano editoriale di 48 contenuti su quattro settimane**.

## Il lancio in tre mesi

| Mese | Obiettivo | Cosa facciamo |
|---|---|---|
| **1 · Teasing** | Incuriosire | Teaser del mondo e delle tre fazioni, pagina di presentazione, lista d'attesa |
| **2 · Engagement** | Coinvolgere | Creature Reveal, quiz, collaborazioni con creator, apertura di Discord |
| **3 · Launch** | Far giocare | Uscita, campagne, tutorial, Pack Opening, inviti tra amici |

Gli obiettivi sono quelli del brief: **5.000 utenti registrati nei primi 3 mesi** e **50.000 entro 2 anni**.

## Da dove arrivano i ricavi

Dreamscape è **gratuito e non pay-to-win**: tutte le carte si ottengono giocando.

- **Mesi 1-12:** tutto gratuito. È il tempo per far crescere la community e capire come si gioca davvero.
- **Dal mese 13 (fase 2):** i Dream Credits si potranno comprare anche con denaro vero, per spenderli nei pacchetti. Chi non vuole spendere continua a ottenere le stesse carte giocando.

Ogni carta costa **1 €**: 3 € il Nap Pack, 5 € il Dream Pack, 6 € i tre pacchetti di fazione, 10 € il REM Pack.

I limiti del mazzo valgono per tutti, anche per chi spende: si può avere ogni Leggendaria del gioco, ma in partita se ne portano due.

## Quanto costa

| Voce, dall'inizio al mese 48 | Importo stimato |
|---|---|
| Sviluppo del portale, prima del lancio | 110.000 € |
| Sviluppo degli acquisti con denaro vero, al mese 13 | 20.000 € |
| Marketing | 201.000 € |
| Gestione del portale | 180.000 € |
| Commissioni sui pagamenti | 31.000 € |
| **Totale dei primi 4 anni** | **542.000 €** |

Il momento peggiore è il mese 19, quando il progetto è sotto di **242.000 €**: sono i soldi da avere per arrivare al pareggio, e non si aggiungono al totale.

## Quando si va in pari

L'investitore chiede il pareggio al **mese 48**, e il piano ci arriva: a quella data i ricavi superano i costi di circa **4.000 €**. Il grafico mostra il **saldo cumulato**: tutti i ricavi meno tutti i costi, dall'inizio fino a quel mese.

![Saldo cumulato del progetto, in migliaia di euro](relazione-immagini/g-saldo.png)

| Dall'inizio | Mese 12 | Mese 24 | Mese 36 | Mese 48 |
|---|---|---|---|---|
| Utenti registrati | 23.000 | 50.000 | 68.000 | 86.000 |
| Ricavi, senza IVA | 0 € | 116.000 € | 302.000 € | 546.000 € |
| Costi | 209.000 € | 350.000 € | 444.000 € | 542.000 € |
| **Saldo cumulato** | **-209.000 €** | **-234.000 €** | **-142.000 €** | **+4.000 €** |

Dal mese 49 il guadagno previsto è di circa 14.600 € al mese, prima delle tasse.

I ricavi partono da tre ipotesi: ogni mese gioca il **35%** degli iscritti; di questi, l'**8%** compra dei crediti; chi compra spende in media **11,50 €** al mese, cioè undici o dodici carte.

Il margine è piccolo, e preferiamo dirlo chiaramente: sono stime su un gioco che non è ancora uscito. Per arrivare al mese 48 chi compra deve spendere almeno **11,41 €** al mese; se ne spendesse 10, a quella data mancherebbero circa 65.000 €. Il primo anno, gratuito, serve anche a questo: misurare quante persone restano e quanto giocano, e arrivare al mese 13 con prezzi basati su dati veri.

# 9. Le richieste del brief

| Cosa chiede il brief | Come l'abbiamo realizzato | Capitolo |
|---|---|---|
| Tema e ambientazione originali | Il mondo dei sogni, con tre fazioni e una storia | 3 |
| Set di carte creato con l'intelligenza artificiale | 99 carte e 12 full art | 3 |
| Nome, logo e identità visiva | Dreamscape, logo, colori e caratteri | 6 |
| Registrazione e accesso | Account, accesso, recupero della password | 5, 7 |
| Crediti virtuali | Dream Credits, guadagnati giocando | 4 |
| Conversione crediti/denaro e redditività | 100 DC = 1 €; stime a 12, 24 e 48 mesi | 4, 8 |
| Pacchetti casuali con TIER | 6 pacchetti, 4 rarità, carte garantite per rarità | 4 |
| Collezione | Tutte le carte, possedute e mancanti, con filtri | 5 |
| Più mazzi, con vincoli verificati | 20 carte, copie massime, limiti per rarità; controlla il server | 3, 5 |
| Scambi in quantità diverse, se l'altro accetta | Scambi liberi tra amici, protetti da duplicati | 5, 7 |
| Sfide simulate turno per turno | Sfide tra amici, classificate e rapide, da rivedere round per round | 5, 7 |
| Storico delle sfide | Storico di partite e crediti | 5 |
| Pagine statiche | Chi siamo, Contatti, FAQ, Privacy, Glossario, più Il gioco, Regolamento, Termini e Cookie | 5 |
| Backoffice per carte e pacchetti | Carte, pacchetti, configurazione, missioni, messaggi e statistiche | 5 |
| Responsive e SEO | Pagine adatte al telefono, HTML puro, robots.txt e sitemap.xml | 6 |
| Regolamento base | Le regole del brief, arricchite dagli effetti delle carte; valori motivati con 75.000 partite simulate | 3 |
| Fazioni con vantaggi | Giro di tre fazioni, +1 all'attacco | 3 |
| Conclusione certa della partita | Punti vita, mazzo esaurito o 60 round | 3 |
| Java e Spring Boot | Java 25 e Spring Boot 4 | 7 |
| HTML/CSS/JS o React | Tutti e due: pagine pubbliche in HTML, gioco in React | 7 |
| MySQL | PostgreSQL 18, con la motivazione | 7 |
| GitHub, GitHub Projects | `gruppo-05-dreamscape`, bacheca con 8 sprint | 2 |
| README, Swagger, JSDoc | README per progetto, backend, frontend e motore; 81 API; funzioni commentate | 7 |
| Motore isolato con test JUnit | Microservizio in Java puro, 146 test | 7 |
| Buyer persona e concorrenti | Giulia; confronto con tre giochi | 8 |
| Strategia di lancio e community | Tre mesi, cinque format, Discord | 8 |
| 5.000 utenti in 3 mesi, 50.000 in 24 | Obiettivi del piano di marketing | 8 |
| Pareggio al mese 48 | Previsto al mese 48, con un margine di circa 4.000 € | 8 |
| Lighthouse e screenshot | Resoconti e schermate di tutte le pagine nella consegna | 5, 6 |

# 10. Conclusioni e fase 2

Siamo partiti da un'idea semplice, "e se le carte fossero i nostri sogni?", e siamo arrivati a un gioco che si può aprire, provare e vincere. Ci si registra, si sceglie una fazione, si apre un pacchetto, si costruisce un mazzo e si sale in classifica, senza che nessuno debba spiegare come si fa.

Tre cose ci rendono orgogliosi:

- **I numeri del gioco sono provati.** Non li abbiamo scelti a sentimento: li abbiamo messi alla prova con 75.000 partite.
- **Il portale è solido.** Le regole le controlla il server, gli scambi non possono perdere carte e 655 test ci avvisano se qualcosa si rompe.
- **Chi gestisce il gioco è autonomo.** Carte, pacchetti, prezzi e premi si cambiano dal backoffice, senza chiamare un programmatore.

## Cosa viene dopo

Dreamscape è pensato per crescere. La fase 2 ha già una direzione:

| Passo | Perché |
|---|---|
| **Acquisti con denaro reale**, dal mese 13 | È il modo in cui il gioco si sostiene. Il resto del portale è già pronto: i pacchetti hanno un prezzo e ogni movimento è registrato |
| **Skin e animazioni** per le carte e per il retro | Le ha chieste il cliente: oggetti belli da avere, che non danno vantaggi in partita |
| **Nuove espansioni** | Il database distingue già i set di carte: aggiungerne uno non richiede di cambiare la struttura |
| **Accesso con Google** | Il backend è già pronto; manca il pulsante nella pagina |
| **Pubblicazione online** | Il portale oggi gira in locale. Abbiamo già studiato come portarlo sul cloud senza riscriverlo |
| **Immagini più leggere nella home** | Per far aprire più in fretta la prima pagina da telefono |

I sogni più belli sono quelli condivisi. Questo è il nostro.

# Appendice. Come avviare il sito

Serve solo **Docker Desktop**, acceso. Tutto il resto (database, motore, backend e frontend) si scarica e si prepara da solo. La prima volta servono una connessione a Internet e qualche minuto.

Dalla cartella del progetto:

```
cd sviluppo
docker compose up --build
```

Quando i messaggi si fermano, si aprono questi indirizzi nel browser:

| Cosa | Indirizzo |
|---|---|
| Il gioco | `http://localhost:8000` |
| Le email di prova (per il recupero della password) | `http://localhost:8025` |
| La documentazione delle API (Swagger) | `http://localhost:8000/swagger-ui.html` |

Per provare il gioco basta registrarsi: l'account è subito attivo. Per spegnere tutto:

```
docker compose down
```

I dati restano salvati e si ritrovano alla prossima accensione. Se le porte 8000 o 8025 sono già usate da un altro programma, si cambiano con le variabili `FRONTEND_PORT` e `MAILPIT_PORT`.

Altri dettagli per chi vuole lavorare sul codice sono nel file `README.md` del progetto.

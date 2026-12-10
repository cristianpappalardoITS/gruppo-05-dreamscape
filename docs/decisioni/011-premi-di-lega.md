# 011 · Leghe e premi di lega

- **Data:** 2026-11-03 (importi: 2026-12-02)
- **Stato:** approvata
- **Referenti:** Marco; Maie per gli importi
- **Task:** issue del rank, da aprire

## Contesto
Le leghe (Dormiente, Sognatore, Lucido, Dreamweaver) si calcolavano dal punteggio e non davano niente. Un premio per chi sale incoraggia a giocare le classificate.

## Opzioni valutate
1. Leghe e premi in tabella (`leagues`, `user_league_rewards`), oppure la lega più alta in una colonna di `users` e i premi nella configurazione.
2. Premio solo la prima volta, ogni volta che si sale, oppure una volta per stagione.

## Decisione
- Tabella **`leagues`** con nome, punteggio minimo e premio in DC, modificabili dal backoffice. Tabella **`user_league_rewards`** con le leghe raggiunte da ogni giocatore.
- Il premio arriva **solo la prima volta** che si entra in una lega (tipo `LEAGUE_REWARD`).
- Si fa insieme al rank. Soglie e importi li propone **Maie** (proposta di partenza: Dormiente 0, Sognatore 1100, Lucido 1300, Dreamweaver 1500).
- **Importi del 2/12** (decisi da Marco, l'incontro con Maie non c'è stato; da rivedere con Cristian, Sara e Valerio): soglie invariate, premi Sognatore **500 DC** (un Dream Pack), Lucido **1000 DC** (un REM Pack), Dreamweaver **2000 DC**. In tutto 3500 DC, circa un mese di crediti gratis di un giocatore medio: non regalano Leggendarie. Servono circa 7, 19 e 32 vittorie nette sopra le sconfitte (Elo con K = 32).

## Motivazione
Chi scende e risale non riprende il premio: nessuno perde apposta per accumulare crediti. Senza stagioni non serve azzerare i punteggi.

## Conseguenze
- Gli importi cambiano l'economia del gioco e il budget di Digital: vanno decisi con Maie.
- Migration `V10__create_leagues.sql`; premi in `V106__set_league_rewards.sql`.

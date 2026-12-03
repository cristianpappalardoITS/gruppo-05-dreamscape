# 017 · Mazzi

- **Data:** 2026-10-26 (solo mazzi validi: 2026-11-02; mazzo classificato: 2026-11-03; mazzi incompleti: 2026-11-30)
- **Stato:** approvata
- **Referenti:** Nicolas, SWD, WMD
- **Task:** domanda 5 del 2/11; #80, #89

## Contesto
Il SiteMap salvava un mazzo non valido come bozza; lo schema prevedeva solo mazzi validi.

## Opzioni valutate
1. Salvare solo i mazzi validi, oppure anche le bozze.

## Decisione
- **20 carte**, al massimo 2 copie per carta (1 per le Leggendarie). Limiti per rarità: Leggendarie 2, Epiche 4, Rare 8, Comuni libere.
- Si salvano i mazzi validi e quelli **incompleti**, cioè a cui mancano solo delle carte (da 1 a 19). Un mazzo incompleto non si può giocare: partite, sfide e mazzo classificato chiedono un mazzo valido. Tutte le altre regole valgono anche al salvataggio. *Prima del 30/11 si salvavano solo i mazzi validi.* Un mazzo che diventa non valido dopo uno scambio viene segnalato e ricontrollato prima di ogni partita. *Anche le carte disattivate rendono il mazzo non valido: completato il 4/11 da [026](026-carte-disattivate-e-amicizie-tolte.md).*
- Ogni giocatore sceglie un **mazzo classificato**, usato quando il matchmaking lo sceglie come avversario ([010](010-tipi-di-partita-e-rank.md)).
- La full art nel mazzo è solo una scelta di aspetto. *Sostituito il 4/11 da [025](025-versioni-delle-carte.md): la full art è una carta a parte, che conta insieme alla normale per le copie massime.*

## Motivazione
Niente colonna `is_valid`: la validità si calcola quando il mazzo si legge. I mazzi incompleti si salvano per non perdere il lavoro di chi compone un mazzo in più volte.

## Conseguenze
- `users.ranked_deck_id`; se il mazzo classificato non è valido, il giocatore non viene scelto dal matchmaking.

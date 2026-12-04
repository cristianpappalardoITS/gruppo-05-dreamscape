// Ordine delle carte nelle liste: fazione (Dreams, Nightmares, Memories), poi rarità
// (da Comune a Leggendaria), poi codice. Una full art (BASE-004-FA) viene subito dopo la sua carta.
const FACTION_ORDER = ['DREAMS', 'NIGHTMARES', 'MEMORIES'];
const RARITY_ORDER = ['COMMON', 'RARE', 'EPIC', 'LEGENDARY'];

export function compareCards(a, b) {
  return FACTION_ORDER.indexOf(a.faction.code) - FACTION_ORDER.indexOf(b.faction.code)
    || RARITY_ORDER.indexOf(a.rarity.code) - RARITY_ORDER.indexOf(b.rarity.code)
    || a.code.localeCompare(b.code);
}

// Stesso ordine per le voci con la carta dentro ({ card, quantity })
export function compareEntries(a, b) {
  return compareCards(a.card, b.card);
}

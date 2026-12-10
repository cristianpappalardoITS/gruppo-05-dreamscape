/**
 * Dice se lo scambio ha almeno un avviso su mazzi o ultime copie.
 * @param {{deckWarnings: Array, lastCopyWarnings: Array}} warnings - gli avvisi del backend
 * @returns {boolean} true se c'è almeno un avviso
 */
export const hasWarnings = (warnings) => warnings.deckWarnings.length > 0 || warnings.lastCopyWarnings.length > 0;

const API_BASE = "/api/v1";
const DEFAULT_FRAME_URL = "/cards/frames/cornice-dreams-leggendaria-v1.webp";

/**
 * Prepara il testo dell'effetto di una carta.
 * @param {object} effect - l'effetto della carta, con name e text
 * @returns {{name: string, text: string}|null} nome e testo senza spazi in più, oppure null se l'effetto è vuoto
 */
function formatEffectText(effect) {
  if (!effect || typeof effect !== "object") return null;
  const name = typeof effect.name === "string" ? effect.name.trim() : "";
  const text = typeof effect.text === "string" ? effect.text.trim() : "";
  if (!name && !text) return null;
  return { name, text };
}

/**
 * Scrive un valore della carta, con un'etichetta per i lettori di schermo.
 * @param {Element|null} el - l'elemento in cui scrivere
 * @param {string} hiddenLabel - l'etichetta letta dai lettori di schermo
 * @param {number} value - il valore da mostrare
 * @returns {void}
 */
function renderCardStat(el, hiddenLabel, value) {
  if (!el || typeof value !== "number") return;
  el.textContent = "";

  const sr = document.createElement("span");
  sr.className = "visually-hidden";
  sr.textContent = `${hiddenLabel} `;

  el.append(sr, document.createTextNode(String(value)));
}

/**
 * Restituisce l'indirizzo della cornice della carta, oppure quella di riserva.
 * @param {object} card - la carta
 * @returns {string} l'indirizzo dell'immagine
 */
function resolveFrameUrl(card) {
  if (typeof card?.frameUrl === "string" && card.frameUrl) {
    return card.frameUrl;
  }
  const faction = String(card?.faction ?? "").toLowerCase();
  const rarity = String(card?.rarity ?? "").toLowerCase();
  if (faction === "dreams" && rarity === "legendary") {
    return DEFAULT_FRAME_URL;
  }
  return DEFAULT_FRAME_URL;
}

/**
 * Cerca nel catalogo pubblico la carta d'esempio "Il Sogno Lucido".
 * @returns {Promise<object|null>} la carta, oppure null se non si trova
 */
async function fetchTargetCard() {
  // L'id delle carte cambia da un database all'altro: "Il Sogno Lucido" si cerca per nome nel catalogo pubblico
  const listRes = await fetch(
    `${API_BASE}/cards?search=Sogno%20Lucido&page=0&size=10`,
    {
      headers: { Accept: "application/json" },
    },
  );
  if (!listRes.ok) return null;

  const data = await listRes.json();
  const items = Array.isArray(data?.items) ? data.items : [];
  return (
    items.find(
      (card) => String(card?.name ?? "").toLowerCase() === "il sogno lucido",
    ) ??
    items[0] ??
    null
  );
}

/**
 * Riempie la carta d'esempio della pagina con i dati del backend.
 * @returns {Promise<void>}
 */
async function loadExampleCard() {
  const cardEl = document.querySelector(".game-card");
  if (!cardEl) return;

  try {
    const card = await fetchTargetCard();
    if (!card || typeof card !== "object") return;

    const nameEl = cardEl.querySelector(".game-card-name");
    const flavorEl = cardEl.querySelector(".game-card-flavor");
    const effectEl = cardEl.querySelector(".game-card-effect");
    const attackEl = cardEl.querySelector(".game-card-attack");
    const defenseEl = cardEl.querySelector(".game-card-defense");
    const artEl = cardEl.querySelector(".game-card-art");
    const frameEl = cardEl.querySelector(".game-card-frame");

    if (typeof card.name === "string" && card.name && nameEl) {
      nameEl.textContent = card.name;
    }

    if (typeof card.description === "string" && flavorEl) {
      if (card.description) {
        flavorEl.textContent = card.description;
        flavorEl.hidden = false;
      } else {
        flavorEl.hidden = true;
      }
    }

    if (effectEl) {
      const parsedEffect = formatEffectText(card.effect);
      if (parsedEffect) {
        effectEl.textContent = "";
        effectEl.hidden = false;
        if (parsedEffect.name) {
          const strong = document.createElement("strong");
          strong.textContent = parsedEffect.text
            ? `${parsedEffect.name}: `
            : parsedEffect.name;
          effectEl.appendChild(strong);
        }
        if (parsedEffect.text) {
          effectEl.appendChild(document.createTextNode(parsedEffect.text));
        }
      } else {
        effectEl.hidden = true;
      }
    }

    renderCardStat(attackEl, "Attacco", card.attack);
    renderCardStat(defenseEl, "Difesa", card.defense);

    const imageUrl = card.illustrationUrl ?? card.illustrationThumbUrl;
    if (typeof imageUrl === "string" && imageUrl && artEl) {
      artEl.src = imageUrl;
    }

    if (frameEl) {
      frameEl.src = resolveFrameUrl(card);
    }
  } catch {
    // Se il backend è spento, resta valido il contenuto statico presente nell'HTML
  }
}

loadExampleCard();

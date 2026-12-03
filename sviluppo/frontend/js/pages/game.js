const API_BASE = "/api/v1";
const EXAMPLE_CARD_ID = "019a1f30-0000-7000-8000-000000000004";
const DEFAULT_FRAME_URL = "/cards/frames/cornice-dreams-leggendaria-v1.webp";

function formatEffectText(effect) {
  if (!effect || typeof effect !== "object") return null;
  const name = typeof effect.name === "string" ? effect.name.trim() : "";
  const text = typeof effect.text === "string" ? effect.text.trim() : "";
  if (!name && !text) return null;
  return { name, text };
}

function renderCardStat(el, hiddenLabel, value) {
  if (!el || typeof value !== "number") return;
  el.textContent = "";

  const sr = document.createElement("span");
  sr.className = "visually-hidden";
  sr.textContent = `${hiddenLabel} `;

  el.append(sr, document.createTextNode(String(value)));
}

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

async function fetchTargetCard() {
  // 1. Prova prima con l'ID ufficiale de "Il Sogno Lucido"
  const byIdRes = await fetch(`${API_BASE}/cards/${EXAMPLE_CARD_ID}`, {
    headers: { Accept: "application/json" },
  });
  if (byIdRes.ok) {
    return byIdRes.json();
  }

  // 2. Fallback sul catalogo pubblico filtrato per nome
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
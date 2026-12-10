/**
 * @file Pagina Glossario: ricerca dei termini e filtri per gruppo.
 */
const form = document.querySelector(".glossary-search");
const input = document.querySelector(".glossary-search-input");
const content = document.querySelector(".glossary-content");
const filters = [...document.querySelectorAll(".glossary-filter")];
const groups = [...document.querySelectorAll(".glossary-group")];
const cards = [...document.querySelectorAll(".glossary-card")];
const emptyMessage = document.querySelector(".glossary-empty");

if (form && input && content && filters.length && groups.length && emptyMessage) {
  let activeGroupId = groups[0].id;

  /**
   * Mette il testo in minuscolo, così la ricerca non distingue le maiuscole.
   * @param {string} text - il testo da convertire
   * @returns {string} il testo in minuscolo
   */
  const normalize = (text) =>
    text.toLowerCase();

  /**
   * Legge il testo di una parte della scheda, in minuscolo.
   * @param {Element} card - la scheda del glossario
   * @param {string} selector - il selettore della parte da leggere
   * @returns {string} il testo trovato
   */
  const getText = (card, selector) =>
    normalize(card.querySelector(selector).textContent);

  /**
   * Mostra solo le schede che corrispondono alla ricerca o al gruppo scelto.
   * @returns {void}
   */
  const render = () => {
    const query = normalize(input.value.trim());

    // Terms win: definitions are only searched when no term matches
    const hasTermMatch =
      query && cards.some((card) => getText(card, ".glossary-term").includes(query));
    const selector = hasTermMatch ? ".glossary-term" : ".glossary-definition";

    let visibleCards = 0;

    groups.forEach((group) => {
      let groupMatches = 0;

      group.querySelectorAll(".glossary-card").forEach((card) => {
        const isMatch = !query || getText(card, selector).includes(query);
        card.hidden = !isMatch;
        if (isMatch) groupMatches++;
      });

      group.hidden = query ? groupMatches === 0 : group.id !== activeGroupId;
      if (!group.hidden) visibleCards += groupMatches;
    });

    filters.forEach((button) => {
      const isActive = !query && button.dataset.group === activeGroupId;
      button.setAttribute("aria-pressed", String(isActive));
    });

    emptyMessage.hidden = visibleCards > 0;
  };

  filters.forEach((button) => {
    button.addEventListener("click", () => {
      activeGroupId = button.dataset.group;
      input.value = "";
      render();
    });
  });

  input.addEventListener("input", render);

  // "Search" key on the phone keyboard: close the keyboard and show the results
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    input.blur();
    content.scrollIntoView();
  });

  render();
}

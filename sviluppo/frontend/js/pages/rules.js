/**
 * @file Pagina Regolamento: indice delle sezioni, con quella corrente in evidenza.
 */
const index = document.querySelector(".rules-index");
const toggle = document.querySelector(".rules-index-toggle");
const current = document.querySelector(".rules-index-current");
const links = [...document.querySelectorAll(".rules-index-link")];
const sections = [...document.querySelectorAll(".rules-section")];
const desktop = window.matchMedia("(min-width: 992px)");

if (index && toggle && current && links.length && sections.length) {
  /**
   * Apre o chiude l'indice a comparsa (solo da telefono).
   * @param {boolean} isOpen - true per aprirlo
   * @returns {void}
   */
  const setOpen = (isOpen) => {
    index.classList.toggle("is-open", isOpen);
    toggle.setAttribute("aria-expanded", String(isOpen));
    toggle.setAttribute(
      "aria-label",
      isOpen ? "Chiudi l'indice" : "Apri l'indice",
    );
  };

  /**
   * Restituisce il testo da mostrare nella barra chiusa.
   * @param {Element} link - il link dell'indice
   * @returns {string} numero e nome della sezione
   */
  const getLabel = (link) =>
    `${link.querySelector(".rules-index-number").textContent} · ${link.querySelector(".rules-index-label").textContent}`;

  /**
   * Segna come corrente il link della sezione e aggiorna la barra.
   * @param {string} id - l'id della sezione
   * @returns {void}
   */
  const setActive = (id) => {
    links.forEach((link) => {
      const isCurrent = link.getAttribute("href") === `#${id}`;

      if (isCurrent) {
        link.setAttribute("aria-current", "true");
        current.textContent = getLabel(link);
      } else {
        link.removeAttribute("aria-current");
      }
    });
  };

  toggle.addEventListener("click", () => {
    setOpen(!index.classList.contains("is-open"));
  });

  // Mobile: close the list first, then scroll
  links.forEach((link) => {
    link.addEventListener("click", (event) => {
      if (desktop.matches) return; // desktop: normal anchor behavior

      event.preventDefault();
      setOpen(false);

      const hash = link.getAttribute("href");
      document.querySelector(hash)?.scrollIntoView();
      history.pushState(null, "", hash);
    });
  });

  // Close with Escape, by tapping outside, or when switching to desktop
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") setOpen(false);
  });

  document.addEventListener("click", (event) => {
    if (!index.contains(event.target)) setOpen(false);
  });

  desktop.addEventListener("change", () => setOpen(false));

  // Scroll spy: a section is active when it crosses a thin band of the viewport
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) setActive(entry.target.id);
      });
    },
    { rootMargin: "-25% 0px -65% 0px" },
  );

  sections.forEach((section) => observer.observe(section));

  // The last section may never reach the band: activate it at the bottom of the page
  window.addEventListener(
    "scroll",
    () => {
      const atBottom =
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 2;

      if (atBottom) setActive(sections[sections.length - 1].id);
    },
    { passive: true },
  );
}

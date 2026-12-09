const DESKTOP_QUERY = "(min-width: 992px)";

/**
 * Attiva il menu a comparsa delle pagine pubbliche: si apre con il pulsante e si chiude con un
 * link, con Esc o passando al layout da computer.
 * @returns {void}
 */
export function initNavbar() {
  const toggle = document.querySelector(".hamburger-menu");
  const menu = document.querySelector("#main-menu");

  if (!toggle || !menu) return;

  const setOpen = (isOpen) => {
    toggle.setAttribute("aria-expanded", String(isOpen));
    toggle.setAttribute("aria-label", isOpen ? "Chiudi il menu" : "Apri il menu");
    menu.classList.toggle("is-open", isOpen);
  };

  toggle.addEventListener("click", () => {
    setOpen(toggle.getAttribute("aria-expanded") !== "true");
  });

  // Close on link click
  menu.addEventListener("click", (event) => {
    if (event.target.closest("a")) setOpen(false);
  });

  // Close with Escape
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") setOpen(false);
  });

  // Reset when switching to the desktop layout
  window.matchMedia(DESKTOP_QUERY).addEventListener("change", (event) => {
    if (event.matches) setOpen(false);
  });
}

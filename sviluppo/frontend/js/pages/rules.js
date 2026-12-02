const index = document.querySelector(".rules-index");
const toggle = document.querySelector(".rules-index-toggle");
const current = document.querySelector(".rules-index-current");
const links = [...document.querySelectorAll(".rules-index-link")];
const sections = [...document.querySelectorAll(".rules-section")];
const desktop = window.matchMedia("(min-width: 992px)");

if (index && toggle && current && links.length && sections.length) {
  // Opens or closes the dropdown (mobile only)
  const setOpen = (isOpen) => {
    index.classList.toggle("is-open", isOpen);
    toggle.setAttribute("aria-expanded", String(isOpen));
    toggle.setAttribute(
      "aria-label",
      isOpen ? "Chiudi l'indice" : "Apri l'indice",
    );
  };

  // Text shown in the collapsed bar
  const getLabel = (link) =>
    `${link.querySelector(".rules-index-number").textContent} · ${link.querySelector(".rules-index-label").textContent}`;

  // Marks the link of the given section as current and updates the bar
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

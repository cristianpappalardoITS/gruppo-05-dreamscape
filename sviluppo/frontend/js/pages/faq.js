/**
 * Apre la domanda indicata dall'ancora nell'indirizzo e scorre la pagina fino a lei.
 * @returns {void}
 */
function openFromHash() {
  // Get the id from the URL
  const id = decodeURIComponent(window.location.hash.slice(1));
  if (!id) return;

  // Find the element
  const target = document.getElementById(id);
  if (!target) return;

  // Open the question (sections are always open)
  if (target.tagName === "DETAILS") target.open = true;

  // Scroll to the element
  target.scrollIntoView({ block: "start" });
}

// Fallback for old browsers without the "name" attribute:
// when a question opens, close the other questions in the same section
document.querySelectorAll(".faq-item").forEach((item) => {
  item.addEventListener("toggle", () => {
    if (!item.open) return;

    const section = item.closest(".faq-section");
    section.querySelectorAll(".faq-item[open]").forEach((other) => {
      if (other !== item) other.open = false;
    });
  });
});

// Run on page load and when the anchor changes
openFromHash();
window.addEventListener("hashchange", openFromHash);

// When a section opens or closes
document.querySelectorAll(".faq-section").forEach((section) => {
  section.addEventListener("toggle", () => {
    // Section closed: close all its questions
    if (!section.open) {
      section.querySelectorAll(".faq-item[open]").forEach((item) => {
        item.open = false;
      });
      return;
    }

    // Section opened: close the other sections
    document.querySelectorAll(".faq-section[open]").forEach((other) => {
      if (other !== section) other.open = false;
    });
  });
});

// When a question opens
document.querySelectorAll(".faq-item").forEach((item) => {
  item.addEventListener("toggle", () => {
    if (!item.open) return;

    // Close the other questions in the same section
    const section = item.closest(".faq-section");
    section.querySelectorAll(".faq-item[open]").forEach((other) => {
      if (other !== item) other.open = false;
    });
  });
});
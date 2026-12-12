const SELECTOR = "[data-contact-panel]";

function setOpen(panel, open) {
  panel.classList.toggle("is-open", open);
  panel.querySelector("[data-contact-trigger]")?.setAttribute("aria-expanded", String(open));
}

function initializeContactPanels() {
  document.querySelectorAll(SELECTOR).forEach((panel) => {
    if (panel.dataset.contactReady === "true") return;
    panel.dataset.contactReady = "true";

    panel.querySelector("[data-contact-trigger]")?.addEventListener("click", (event) => {
      event.stopPropagation();
      setOpen(panel, !panel.classList.contains("is-open"));
    });
  });
}

initializeContactPanels();
document.addEventListener("astro:page-load", initializeContactPanels);
document.addEventListener("astro:after-swap", initializeContactPanels);

document.addEventListener("click", (event) => {
  document.querySelectorAll(`${SELECTOR}.is-open`).forEach((panel) => {
    if (!panel.contains(event.target)) setOpen(panel, false);
  });
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    document.querySelectorAll(`${SELECTOR}.is-open`).forEach((panel) => setOpen(panel, false));
  }
});

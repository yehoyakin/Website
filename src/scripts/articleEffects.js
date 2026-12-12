let activeArticleCleanup = null;

function initializeArticleEffects() {
  if (activeArticleCleanup) {
    activeArticleCleanup();
    activeArticleCleanup = null;
  }

  const background = document.querySelector("[data-article-background]");
  const article = document.querySelector("#blog-content");
  const layers = [...(background?.querySelectorAll(".article-background__layer") ?? [])];
  const markers = [...document.querySelectorAll("[data-bg-index]")];
  const endMarker = document.querySelector("#blog-end-sentinel");
  const endNote = document.querySelector("#thats-all-msg");

  if (!background) return;

  const opacity = Number(background.dataset.opacity ?? 1);
  const blur = Number(background.dataset.blur ?? 0) * 24;
  const parallax = Math.min(0.19, Math.max(0, Number(background.dataset.parallax ?? 0.2)));
  let markerPositions = [];
  let frame = 0;
  let endObserver;

  function measure() {
    markerPositions = markers
      .map((marker) => ({
        top: marker.getBoundingClientRect().top + window.scrollY,
        index: Number(marker.dataset.bgIndex),
      }))
      .filter((marker) => Number.isInteger(marker.index) && marker.index >= 0 && marker.index < layers.length)
      .sort((a, b) => a.top - b.top);
    update();
  }

  function update() {
    const viewportCenter = window.scrollY + window.innerHeight / 2;
    const documentHeight = Math.max(document.body.scrollHeight, document.documentElement.scrollHeight);
    let activeIndex = 0;

    for (const marker of markerPositions) {
      if (marker.top > viewportCenter) break;
      activeIndex = marker.index;
    }

    const amplitude = parallax * window.innerHeight;

    layers.forEach((layer, index) => {
      const marker = markerPositions.find((entry) => entry.index === index);
      const nextMarker = markerPositions.find((entry) => entry.index !== index && entry.top > (marker?.top ?? 0));
      const start = marker?.top ?? 0;
      const end = nextMarker?.top ?? documentHeight;
      const progress = Math.min(1, Math.max(0, (viewportCenter - start) / Math.max(1, end - start)));
      layer.style.setProperty("--layer-blur", `${blur}px`);
      layer.style.transform = `translate3d(0, ${amplitude * (1 - progress * 2)}px, 0)`;
      layer.style.opacity = index === activeIndex ? String(opacity) : "0";
      layer.dataset.active = index === activeIndex ? "1" : "0";
    });
  }

  function scheduleMeasure() {
    if (frame) return;
    frame = requestAnimationFrame(() => {
      frame = 0;
      measure();
    });
  }

  const resizeObserver = new ResizeObserver(scheduleMeasure);
  if (article) resizeObserver.observe(article);
  window.addEventListener("scroll", update, { passive: true });
  window.addEventListener("resize", scheduleMeasure);
  window.addEventListener("load", scheduleMeasure, { once: true });
  document.fonts?.ready.then(scheduleMeasure).catch(() => {});

  if (endMarker && endNote) {
    let hideTimer;
    endObserver = new IntersectionObserver((entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      endNote.classList.add("visible");
      hideTimer = window.setTimeout(() => endNote.classList.remove("visible"), 2500);
      endObserver.disconnect();
    }, { threshold: 0.5 });
    endObserver.observe(endMarker);
  }

  measure();

  activeArticleCleanup = () => {
    if (frame) cancelAnimationFrame(frame);
    resizeObserver.disconnect();
    endObserver?.disconnect();
    window.removeEventListener("scroll", update);
    window.removeEventListener("resize", scheduleMeasure);
    window.removeEventListener("load", scheduleMeasure);
    window.clearTimeout(hideTimer);
  };
}

document.addEventListener("DOMContentLoaded", initializeArticleEffects);
document.addEventListener("astro:page-load", initializeArticleEffects);
initializeArticleEffects();

function initializeMediaViewer() {
  if (document.documentElement.dataset.mediaViewerReady === "true") return;
  document.documentElement.dataset.mediaViewerReady = "true";
  let currentItems = [];
  let currentIndex = 0;
  const getViewer = () => document.querySelector("[data-media-viewer]");
  function render() {
    const viewer = getViewer();
    const stage = viewer?.querySelector("[data-viewer-stage]");
    const caption = viewer?.querySelector("[data-viewer-caption]");
    const item = currentItems[currentIndex];
    if (!viewer || !stage || !item) return;
    let media;
    if (item.kind === "embed") {
      media = document.createElement("iframe");
      media.src = item.src;
      media.title = item.caption || "Embedded video";
      media.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share";
      media.allowFullscreen = true;
      media.referrerPolicy = "strict-origin-when-cross-origin";
    } else if (item.kind === "video") {
      media = document.createElement("video");
      media.src = item.src;
      if (item.poster) media.poster = item.poster;
      media.controls = true;
      media.playsInline = true;
      media.autoplay = true;
    } else {
      media = document.createElement("img");
      media.src = item.src;
      media.alt = item.caption || "Media preview";
    }
    media.className = "media-viewer__media";
    stage.replaceChildren(media);
    if (caption) caption.textContent = item.caption || "";
    viewer.querySelector("[data-viewer-previous]").hidden = currentItems.length < 2;
    viewer.querySelector("[data-viewer-next]").hidden = currentItems.length < 2;
  }
  function move(amount) {
    if (!currentItems.length) return;
    currentIndex = (currentIndex + amount + currentItems.length) % currentItems.length;
    render();
  }
  document.addEventListener("click", (event) => {
    const trigger = event.target.closest?.("[data-media-trigger]");
    const viewer = getViewer();
    if (trigger && viewer) {
      const gallery = trigger.closest("[data-media-gallery]");
      const triggers = [...gallery.querySelectorAll("[data-media-trigger]")];
      currentItems = triggers.map((button) => ({ kind: button.dataset.mediaKind || "image", src: button.dataset.mediaSrc, poster: button.dataset.mediaPoster, caption: button.dataset.mediaCaption }));
      currentIndex = triggers.indexOf(trigger);
      render();
      if (!viewer.open) viewer.showModal();
      return;
    }
    if (event.target.closest?.("[data-viewer-close]")) viewer?.close();
    if (event.target.closest?.("[data-viewer-previous]")) move(-1);
    if (event.target.closest?.("[data-viewer-next]")) move(1);
  });
  document.addEventListener("click", (event) => { const viewer = getViewer(); if (viewer?.open && event.target === viewer) viewer.close(); });
  document.addEventListener("keydown", (event) => { const viewer = getViewer(); if (!viewer?.open) return; if (event.key === "ArrowLeft") move(-1); if (event.key === "ArrowRight") move(1); if (event.key === "Escape") viewer.close(); });
  document.addEventListener("close", (event) => { const viewer = getViewer(); if (event.target !== viewer) return; viewer.querySelector("[data-viewer-stage]")?.replaceChildren(); currentItems = []; }, true);
}
document.addEventListener("DOMContentLoaded", initializeMediaViewer);
document.addEventListener("astro:page-load", initializeMediaViewer);
initializeMediaViewer();
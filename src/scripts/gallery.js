function initMediaViewer() {
  const viewer = document.querySelector("[data-media-viewer]");
  if (!viewer || viewer.dataset.ready === "true") return;
  viewer.dataset.ready = "true";
  const stage = viewer.querySelector("[data-viewer-stage]");
  const caption = viewer.querySelector("[data-viewer-caption]");
  const closeButton = viewer.querySelector("[data-viewer-close]");
  const previousButton = viewer.querySelector("[data-viewer-previous]");
  const nextButton = viewer.querySelector("[data-viewer-next]");
  let items = [];
  let index = 0;

  function render() {
    const item = items[index];
    if (!item || !stage) return;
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
    if (previousButton) previousButton.hidden = items.length < 2;
    if (nextButton) nextButton.hidden = items.length < 2;
  }

  function move(amount) {
    if (!items.length) return;
    index = (index + amount + items.length) % items.length;
    render();
  }

  document.addEventListener("click", (event) => {
    const trigger = event.target.closest?.("[data-media-trigger]");
    if (trigger) {
      const gallery = trigger.closest("[data-media-gallery]");
      const buttons = [...gallery.querySelectorAll("[data-media-trigger]")];
      items = buttons.map((button) => ({
        kind: button.dataset.mediaKind,
        src: button.dataset.mediaSrc,
        poster: button.dataset.mediaPoster,
        caption: button.dataset.mediaCaption,
      }));
      index = buttons.indexOf(trigger);
      render();
      viewer.showModal();
      return;
    }
    if (event.target.closest?.("[data-viewer-close]")) viewer.close();
    if (event.target.closest?.("[data-viewer-previous]")) move(-1);
    if (event.target.closest?.("[data-viewer-next]")) move(1);
  });

  viewer.addEventListener("click", (event) => {
    if (event.target === viewer) viewer.close();
  });
  viewer.addEventListener("close", () => stage?.replaceChildren());
  document.addEventListener("keydown", (event) => {
    if (!viewer.open) return;
    if (event.key === "ArrowLeft") move(-1);
    if (event.key === "ArrowRight") move(1);
  });
}
document.addEventListener("DOMContentLoaded", initMediaViewer);
document.addEventListener("astro:page-load", initMediaViewer);
initMediaViewer();

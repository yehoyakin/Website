const key = "viewport-mode"; // "desktop" | "mobile"
const meta = () => document.querySelector('meta[name="viewport"]');

function readPref() {
  try {
    const v = localStorage.getItem(key);
    if (v === "desktop" || v === "mobile") return v;
  } catch {}
  return "mobile";
}

function apply(pref) {
  const m = meta();
  if (!m) return;
  if (pref === "desktop") {
    // Fixed width lets phones render the desktop layout (user can pan/zoom).
    m.setAttribute("content", "width=1280");
  } else {
    m.setAttribute("content", "width=device-width, initial-scale=1, viewport-fit=cover");
  }
  document.documentElement.dataset.viewport = pref;
  const btn = document.getElementById("viewport-toggle");
  if (btn) {
    const next = pref === "desktop" ? "mobile" : "desktop";
    btn.textContent = pref === "desktop" ? "Mobile site" : "Desktop site";
    btn.setAttribute("aria-pressed", String(pref === "desktop"));
    btn.title = `Switch to ${next} site view`;
  }
}

function toggle() {
  const next = readPref() === "desktop" ? "mobile" : "desktop";
  try { localStorage.setItem(key, next); } catch {}
  apply(next);
}

document.addEventListener("click", (e) => {
  if (e.target.closest?.("#viewport-toggle")) toggle();
});
document.addEventListener("astro:after-swap", () => apply(readPref()));
apply(readPref());

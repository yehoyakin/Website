const key = "time-mode";
function readMode() {
  try { const value = localStorage.getItem(key); if (value === "day" || value === "night") return value; } catch {}
  return matchMedia("(prefers-color-scheme: dark)").matches ? "night" : "day";
}
function applyMode(mode) {
  document.documentElement.dataset.mode = mode;
  const button = document.getElementById("mode-toggle");
  if (button) {
    const next = mode === "night" ? "day" : "night";
    button.setAttribute("aria-label", `Switch to ${next} theme`);
    button.setAttribute("aria-pressed", String(mode === "night"));
    button.title = `Switch to ${next} theme`;
    const symbol = button.querySelector("[data-theme-symbol]");
    if (symbol) symbol.textContent = mode === "night" ? "☀" : "☾";
  }
}
document.addEventListener("click", (event) => {
  if (!event.target.closest?.("#mode-toggle")) return;
  const next = document.documentElement.dataset.mode === "night" ? "day" : "night";
  applyMode(next);
  try { localStorage.setItem(key, next); } catch {}
});
// Follow the navigator/OS theme live when the user hasn't manually chosen.
const mq = matchMedia("(prefers-color-scheme: dark)");
const onSchemeChange = (e) => {
  try { if (localStorage.getItem(key)) return; } catch {}
  applyMode(e.matches ? "night" : "day");
};
if (mq.addEventListener) mq.addEventListener("change", onSchemeChange);
else if (mq.addListener) mq.addListener(onSchemeChange);
document.addEventListener("astro:after-swap", () => applyMode(readMode()));
applyMode(readMode());

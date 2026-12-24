// Top bar: theme toggle and Quito clock.
const root = document.documentElement;
const button = document.getElementById("theme") as HTMLButtonElement;
const system = matchMedia("(prefers-color-scheme: dark)");
const isDark = () => (root.dataset.theme ? root.dataset.theme === "dark" : system.matches);

function render() {
  button.textContent = (isDark() ? button.dataset.light : button.dataset.dark) ?? "";
  document.dispatchEvent(new Event("themechange"));
}
button.addEventListener("click", () => {
  const next = isDark() ? "light" : "dark";
  root.dataset.theme = next;
  try { localStorage.setItem("theme", next); } catch { /* private mode: applies to this page only */ }
  render();
});
system.addEventListener("change", render);
render();

const clock = document.getElementById("clock")!;
const format = new Intl.DateTimeFormat("en-GB", { timeZone: "America/Guayaquil", hour: "2-digit", minute: "2-digit" });
const tick = () => { clock.textContent = format.format(new Date()); };
tick();
setInterval(tick, 10_000);

export {};

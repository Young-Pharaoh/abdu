// Top bar: theme toggle, Quito clock and current section. Also reverses the colors of the last section.
import type { TransitionBeforeSwapEvent } from "astro:transitions/client";
import { onPage } from "./page";

const root = document.documentElement;
const system = matchMedia("(prefers-color-scheme: dark)");
const still = matchMedia("(prefers-reduced-motion: reduce)");
const isDark = () => (root.dataset.theme ? root.dataset.theme === "dark" : system.matches);
const format = new Intl.DateTimeFormat("en-GB", { timeZone: "America/Guayaquil", hour: "2-digit", minute: "2-digit" });

// The router replaces the attributes of <html> with those of the next page, which has no theme yet.
document.addEventListener("astro:before-swap", (event) => {
  const next = (event as TransitionBeforeSwapEvent).newDocument.documentElement;
  next.classList.add("js");
  for (const name of ["cast", "live"]) next.classList.toggle(name, root.classList.contains(name));
  next.dataset.routed = "";
  if (root.dataset.theme) next.dataset.theme = root.dataset.theme;
});

onPage("#theme", (signal) => {
  const button = document.getElementById("theme") as HTMLButtonElement;
  const clock = document.getElementById("clock")!;

  function render() {
    button.textContent = (isDark() ? button.dataset.light : button.dataset.dark) ?? "";
    document.dispatchEvent(new Event("recolor"));
  }
  button.addEventListener("click", () => {
    const next = isDark() ? "light" : "dark";
    try { localStorage.setItem("theme", next); } catch { /* private mode: lasts until the site is left */ }
    const change = () => { root.dataset.theme = next; render(); };
    if (!document.startViewTransition || still.matches) return change();
    // The screen is redrawn line by line, from the top.
    root.dataset.redraw = "";
    document.startViewTransition(change).finished.finally(() => { delete root.dataset.redraw; });
  });
  system.addEventListener("change", render, { signal });
  render();

  const tick = () => { clock.textContent = format.format(new Date()); };
  tick();
  const timer = setInterval(tick, 10_000);
  signal.addEventListener("abort", () => clearInterval(timer));
});

onPage("main", (signal) => {
  const links = new Map([...document.querySelectorAll<HTMLAnchorElement>(".bar nav a[href*='#']")].map((link) => [link.hash.slice(1), link]));
  const sections = [...document.querySelectorAll<HTMLElement>("main section[id]")];
  // A line across the middle of the screen: whatever section it crosses is the current one.
  const middle = new IntersectionObserver((entries) => entries.forEach(({ target, isIntersecting }) => {
    if (isIntersecting) links.get(target.id)?.setAttribute("aria-current", "location");
    else links.get(target.id)?.removeAttribute("aria-current");
    if (target.id !== "contact") return;
    if (isIntersecting) root.dataset.reverse = ""; else delete root.dataset.reverse;
    document.dispatchEvent(new Event("recolor"));
  }), { rootMargin: "-50% 0px -50% 0px" });
  sections.forEach((section) => middle.observe(section));
  signal.addEventListener("abort", () => middle.disconnect());
});

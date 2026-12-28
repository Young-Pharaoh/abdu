// Marks the project being read, shows its figure in the column that stays in view, and adds j / k.
import { onPage } from "./page";

onPage("#project-tabs", (signal) => {
  const links = [...document.querySelectorAll<HTMLAnchorElement>("#project-tabs a")];
  const projects = links.map((link) => document.querySelector<HTMLElement>(link.hash)!);
  const stage = document.querySelector<HTMLElement>("#projects .side [data-figure]")!;
  const still = matchMedia("(prefers-reduced-motion: reduce)");
  let current = -1, waiting = 0;

  function update() {
    waiting = 0;
    const middle = innerHeight * 0.55;
    let next = 0;
    projects.forEach((project, i) => { if (project.getBoundingClientRect().top < middle) next = i; });
    if (next === current) return;
    current = next;
    links.forEach((link, i) => { if (i === current) link.setAttribute("aria-current", "true"); else link.removeAttribute("aria-current"); });
    projects.forEach((project, i) => project.toggleAttribute("data-current", i === current));
    stage.dataset.figure = projects[current].dataset.shape;
    document.dispatchEvent(new Event("recast"));
  }
  const queue = () => { waiting ||= requestAnimationFrame(update); };
  addEventListener("scroll", queue, { signal, passive: true });
  addEventListener("resize", queue, { signal });

  document.addEventListener("keydown", (event) => {
    // The same two keys on an Arabic keyboard type ت and ن.
    const way = { j: 1, ت: 1, k: -1, ن: -1 }[event.key];
    if (event.metaKey || event.ctrlKey || event.altKey || !way) return;
    const section = document.getElementById("projects")!.getBoundingClientRect();
    // From outside the section, the first press goes to the nearest project.
    const inside = section.top < innerHeight * 0.4 && section.bottom > innerHeight * 0.6;
    const next = inside ? current + way : current;
    projects[Math.min(projects.length - 1, Math.max(0, next))].scrollIntoView({ block: "center", behavior: still.matches ? "instant" : "smooth" });
  }, { signal });
  update();
});

// The layers beside the skills table react to the row being pointed at.
onPage("#skills table", () => {
  const stage = document.querySelector<HTMLElement>("#skills [data-figure]")!;
  const rows = [...document.querySelectorAll<HTMLElement>("#skills tbody tr")];
  const point = (i: number) => { stage.dataset.active = String(i); document.dispatchEvent(new Event("recast")); };
  rows.forEach((row, i) => {
    row.addEventListener("pointerenter", () => point(i));
    row.addEventListener("pointerleave", () => point(-1));
  });
});

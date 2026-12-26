// Turns the project links and articles into tabs. Without this script they remain a readable list.
import { onPage } from "./page";

onPage("#project-tabs", (signal) => {
  const list = document.getElementById("project-tabs")!;
  const tabs = [...list.querySelectorAll<HTMLAnchorElement>("a")];
  const panels = tabs.map((tab) => document.querySelector<HTMLElement>(tab.hash)!);
  const typed = document.querySelector<HTMLElement>(".details .typed")!;
  const folder = document.querySelector<HTMLElement>("[data-folder]")!.dataset.folder;
  const still = matchMedia("(prefers-reduced-motion: reduce)");
  let current = 0, typing = 0;

  /** Retypes the file name in the window that shows the project. */
  function type(file: string) {
    const command = `cat ${folder}`;
    clearInterval(typing);
    let length = still.matches ? file.length : 0;
    typed.textContent = command + file.slice(0, length);
    if (length < file.length) typing = window.setInterval(() => {
      typed.textContent = command + file.slice(0, ++length);
      if (length === file.length) clearInterval(typing);
    }, 22);
  }

  list.setAttribute("role", "tablist");
  list.setAttribute("aria-orientation", "vertical");
  tabs.forEach((tab, i) => {
    tab.setAttribute("role", "tab");
    tab.setAttribute("aria-controls", panels[i].id);
    panels[i].setAttribute("role", "tabpanel");
    tab.addEventListener("click", (event) => { event.preventDefault(); select(i); });
  });

  function select(index: number, focus = false) {
    current = (index + tabs.length) % tabs.length;
    tabs.forEach((tab, i) => {
      tab.setAttribute("aria-selected", String(i === current));
      tab.tabIndex = i === current ? 0 : -1;
      panels[i].toggleAttribute("data-off", i !== current);
    });
    type(`${panels[current].id.replace("project-", "")}.md`);
    if (focus) tabs[current].focus({ preventScroll: true });
  }

  list.addEventListener("keydown", (event) => {
    const next = { ArrowDown: current + 1, ArrowUp: current - 1, Home: 0, End: tabs.length - 1 }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    select(next, true);
  });
  document.addEventListener("keydown", (event) => {
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    if (event.key === "j") select(current + 1, true);
    if (event.key === "k") select(current - 1, true);
  }, { signal });

  const linked = () => {
    const i = panels.findIndex((panel) => `#${panel.id}` === location.hash);
    select(i < 0 ? current : i);
  };
  addEventListener("hashchange", linked, { signal });
  signal.addEventListener("abort", () => clearInterval(typing));
  linked();
});

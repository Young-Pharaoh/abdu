// Draws the server-rendered portrait on a canvas: a slow brightness wave, and characters
// that move away from the cursor. Stays static when the visitor prefers reduced motion.
import { COLS, font, shade } from "./ascii";
import { onPage } from "./page";

onPage("#portrait", (signal) => {
  const box = document.getElementById("portrait")!;
  const canvas = box.querySelector("canvas")!;
  const ctx = canvas.getContext("2d")!;
  const flip = box.querySelector<HTMLButtonElement>(".flip")!;
  const back = box.querySelector<HTMLElement>(".back")!;
  const grid = (name: string) => box.querySelector(name)!.textContent!.split("\n");
  const grids = { dark: grid(".on-dark"), light: grid(".on-light") };
  const still = matchMedia("(prefers-reduced-motion: reduce)");
  const system = matchMedia("(prefers-color-scheme: dark)");

  let ink = "", hot = "", theme: "dark" | "light" = "dark";
  let mouse: [number, number] | null = null, last: [number, number] | null = null;
  let heat = 0, visible = true, frame = 0, previous = 0;

  function readTheme() {
    const set = document.documentElement.dataset.theme;
    theme = (set ? set === "dark" : system.matches) ? "dark" : "light";
    // Resolved through real properties, because light-dark() is not computed inside custom properties.
    ink = getComputedStyle(box.querySelector("pre")!).color;
    hot = getComputedStyle(back.querySelector(".accent")!).color;
    draw(performance.now());
  }

  function draw(now: number) {
    const width = canvas.clientWidth, height = canvas.clientHeight;
    if (!width || !height) return;
    const dpr = Math.min(Math.max(devicePixelRatio || 1, 2), 3);
    if (canvas.width !== Math.round(width * dpr) || canvas.height !== Math.round(height * dpr)) {
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
    }
    const rows = grids[theme], cw = width / COLS, lh = height / rows.length, reach = width * 0.17;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);
    ctx.font = font(theme === "light", lh);
    ctx.textBaseline = "top";
    heat += ((mouse && !still.matches ? 1 : 0) - heat) * 0.14;
    if (mouse) last = mouse;
    for (let r = 0; r < rows.length; r++) {
      for (let c = 0; c < COLS; c++) {
        const char = rows[r][c];
        if (!char || char === " ") continue;
        let x = c * cw, y = r * lh, near = 0;
        if (last && heat > 0.01) {
          const dx = x - last[0], dy = y - last[1], distance = Math.hypot(dx, dy) || 1;
          if (distance < reach) {
            near = (1 - distance / reach) * heat;
            x += (dx / distance) * near * 9;
            y += (dy / distance) * near * 9;
          }
        }
        ctx.globalAlpha = Math.min(1, Math.max(0.1, shade(char, r, c, still.matches ? 0 : now) + near * 0.5));
        ctx.fillStyle = near > 0.12 ? hot : ink;
        ctx.fillText(char, x, y);
      }
    }
  }

  function loop(now: number) {
    frame = 0;
    // Idle needs few frames. The cursor effect needs smooth ones.
    if (now - previous > (heat > 0.01 || mouse ? 24 : 80)) { previous = now; draw(now); }
    schedule();
  }
  const covered = () => document.documentElement.classList.contains("intro");
  function schedule() {
    if (!signal.aborted && !frame && !covered() && visible && !document.hidden && !still.matches && !box.classList.contains("flipped")) frame = requestAnimationFrame(loop);
  }

  box.addEventListener("pointermove", (event) => {
    if (event.pointerType !== "mouse") return;
    const bounds = canvas.getBoundingClientRect();
    mouse = [event.clientX - bounds.left, event.clientY - bounds.top];
  });
  box.addEventListener("pointerleave", () => { mouse = null; });
  flip.addEventListener("click", () => {
    const flipped = box.classList.toggle("flipped");
    back.hidden = !flipped;
    flip.setAttribute("aria-expanded", String(flipped));
    flip.title = (flipped ? flip.dataset.back : flip.dataset.flip) ?? "";
    flip.setAttribute("aria-label", flip.title);
    schedule();
  });
  const seen = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; schedule(); });
  const sized = new ResizeObserver(() => draw(performance.now()));
  seen.observe(box);
  sized.observe(canvas);
  signal.addEventListener("abort", () => { seen.disconnect(); sized.disconnect(); });
  document.addEventListener("visibilitychange", schedule, { signal });
  document.addEventListener("themechange", readTheme, { signal });
  document.addEventListener("introend", () => { draw(performance.now()); schedule(); }, { signal });
  still.addEventListener("change", () => { draw(performance.now()); schedule(); }, { signal });

  document.fonts.load('500 12px "JetBrains Mono Variable"').finally(() => {
    readTheme();
    box.classList.add("live");
    draw(performance.now());
    schedule();
  });
});

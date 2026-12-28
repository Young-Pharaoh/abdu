// The cast: the characters of the portrait, which follow the visitor and become the figure of each section.
// Any element with data-figure is a place they can go. They pick the one nearest to the middle of the
// screen, and keep their positions when the router changes pages, so they fly from one page to the next.
// data-figure can list several figures, which take turns.
import { FIRST_NOISE, NOISE, clamp, ease, fit, shade, type Fit } from "./ascii";
import { MAX, blank, figure, render, type Figure, type Scene } from "./figures";
import { createGlyphs, type Ink } from "./glyphs";
import { onPage } from "./page";

const root = document.documentElement;
const canvas = document.getElementById("cast") as HTMLCanvasElement;
const glyphs = createGlyphs(canvas, MAX * 3);
const still = matchMedia("(prefers-reduced-motion: reduce)");
const system = matchMedia("(prefers-color-scheme: dark)");

const COOL = 420, TURN = 3800, RIPPLE = 1000;
// A moment in which every figure looks complete, for visitors who prefer no motion.
const POSE = 6.9;

if (!glyphs) root.classList.remove("cast");
else start(glyphs);

function start(glyphs: NonNullable<ReturnType<typeof createGlyphs>>) {
  const floats = () => new Float32Array(MAX);
  // Where each character is, where its flight started, and how it flies
  const px = floats(), py = floats(), seen = floats(), size = floats();
  const sx = floats(), sy = floats(), sa = floats(), ss = floats();
  const delay = floats(), time = floats(), bend = floats(), swell = floats();
  const seed = floats().map(() => Math.random());
  const cell = new Int16Array(MAX).fill(-1), flying = new Uint8Array(MAX);
  const frame = blank(), scene: Scene = { light: false, active: -1 };

  let slots: HTMLElement[] = [], slot: HTMLElement | null = null, name = "", shown: Figure | null = null;
  let place: Fit = { x: 0, y: 0, cw: 8, lh: 13 }, dpr = 1, W = 0, H = 0;
  let arrived = 0, launched = -1e9, landed = 0, drawnAt = 0, running = 0, previous = 0, pace = 16;
  let mouse: [number, number] | null = null, last: [number, number] = [0, 0], warmth = 0;
  let ripple: { x: number; y: number; at: number } | null = null;
  let cool: Ink = [1, 1, 1], hot: Ink = [0, 1, 0], repaint = 0, dirty = true, fresh = true;

  // --- Colors come from the page, so the cast follows the theme and the reversed last section ---
  const parse = (color: string): Ink => {
    const [r, g, b] = color.match(/[\d.]+(?:e-?\d+)?/g)!.map(Number), k = color.startsWith("color(") ? 1 : 255;
    return [r / k, g / k, b / k];
  };
  function readColors() {
    const style = getComputedStyle(canvas), set = root.dataset.theme;
    cool = parse(style.color); hot = parse(style.outlineColor);
    // Light figures on a dark background look like the dark theme, whichever theme is on.
    scene.light = set ? set === "light" : !system.matches;
  }

  function resize() {
    dpr = Math.min(devicePixelRatio || 1, 2);
    W = canvas.clientWidth; H = canvas.clientHeight;
    const w = Math.round(W * dpr), h = Math.round(H * dpr);
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    dirty = true;
  }

  // --- Choosing where to go ---
  function choose() {
    let best: HTMLElement | null = null, least = Infinity;
    for (const candidate of slots) {
      const box = candidate.getBoundingClientRect();
      if (!box.width || box.bottom < H * 0.12 || box.top > innerHeight * 0.88) continue;
      const away = Math.abs((box.top + box.bottom) / 2 - innerHeight / 2) - (candidate === slot ? innerHeight * 0.1 : 0);
      if (away < least) { least = away; best = candidate; }
    }
    return best ?? (slot?.isConnected ? slot : null);
  }

  /** Sends every character from where it is now to a cell of the next figure. */
  function launch(next: HTMLElement, wanted: string, now: number, settle: boolean) {
    const from = shown && !fresh ? { x: 0, y: 0, n: 0 } : null;
    if (from) for (let i = 0; i < MAX; i++) if (seen[i] > 0.05) { from.x += px[i]; from.y += py[i]; from.n++; }
    slot = next; name = wanted;
    const box = slot.getBoundingClientRect();
    shown = figure(name, box.width);
    place = fit(box, shown.cols, shown.rows, dpr);
    arrived = launched = now; landed = now;
    scene.active = Number(slot.dataset.active ?? -1);
    render(shown, frame, still.matches ? POSE : 0, scene);
    drawnAt = now;

    // Neighbors stay roughly together: both sides are sorted by their angle around the middle.
    const cells = shown.cols * shown.rows, targets: [number, number][] = [], spare: number[] = [];
    for (let i = 0; i < cells; i++) {
      if (!frame.glyph[i]) { spare.push(i); continue; }
      const x = ((i % shown.cols) - shown.cols / 2) * 0.6, y = Math.floor(i / shown.cols) - shown.rows / 2;
      targets.push([i, Math.atan2(y, x) + (Math.random() - 0.5) * 1.3]);
    }
    const ready: [number, number][] = [], idle: number[] = [];
    if (from?.n) { from.x /= from.n; from.y /= from.n; }
    for (let i = 0; i < MAX; i++) {
      if (from && seen[i] > 0.05) ready.push([i, Math.atan2(py[i] - from.y, px[i] - from.x) + (Math.random() - 0.5) * 1.3]);
      else idle.push(i);
    }
    const byAngle = (a: [number, number], b: [number, number]) => a[1] - b[1];
    targets.sort(byAngle); ready.sort(byAngle);

    const reach = Math.max(W, H), top = -H * 0.25, bottom = H * 1.25;
    const fly = (i: number, to: number, lit: boolean) => {
      cell[i] = to;
      flying[i] = settle ? 0 : 1;
      if (settle) return;
      sx[i] = px[i]; sy[i] = Math.min(bottom, Math.max(top, py[i])); sa[i] = seen[i]; ss[i] = size[i] || place.lh;
      const far = to < 0 ? 0.3 : Math.min(1, Math.hypot(place.x + (to % shown!.cols) * place.cw - sx[i], place.y + Math.floor(to / shown!.cols) * place.lh - sy[i]) / reach);
      delay[i] = Math.random() * (180 + 260 * far);
      time[i] = 560 + 520 * far + Math.random() * 260;
      bend[i] = (0.16 + Math.random() * 0.34) * (far > 0.12 ? 1 : 2.2);
      // A few pass close to the visitor.
      swell[i] = seed[i] > 0.965 ? 2.5 + Math.random() * 4.5 : Math.random() * 0.7;
      if (lit) landed = Math.max(landed, now + delay[i] + time[i] + COOL);
    };
    const step = targets.length ? ready.length / targets.length : 0, used = new Set<number>();
    targets.forEach(([to], n) => {
      const pick = ready[Math.floor(n * step)]?.[0];
      let i = pick !== undefined && !used.has(pick) ? pick : idle.pop();
      if (i === undefined) i = ready.find(([k]) => !used.has(k))![0];
      used.add(i);
      if (i !== pick) {
        // Not enough characters on the screen: this one starts on top of another, or comes in from an edge.
        if (pick !== undefined) { px[i] = px[pick]; py[i] = py[pick]; size[i] = size[pick]; }
        else { const turn = (n / targets.length) * Math.PI * 2 + Math.random() * 0.4; px[i] = W / 2 + Math.cos(turn) * W * 0.62; py[i] = H / 2 + Math.sin(turn) * H * 0.68; size[i] = place.lh; }
        seen[i] = 0;
      }
      fly(i, to, true);
    });
    // Everyone else fades out on the way to an empty cell, ready for when the figure moves.
    for (let i = 0; i < MAX; i++) if (!used.has(i)) fly(i, spare.pop() ?? -1, false);
    fresh = false;
  }

  // --- Drawing ---
  function draw(now: number) {
    if (!shown || !slot) return;
    const cols = shown.cols, reach = Math.max(70, cols * place.cw * 0.17), unit = place.lh * dpr, clock = still.matches ? 0 : now;
    warmth += ((mouse && !still.matches ? 1 : 0) - warmth) * 0.14;
    if (mouse) last = mouse;
    const age = ripple ? (now - ripple.at) / RIPPLE : 2;
    if (age > 1) ripple = null;
    // Without motion, figures appear in place.
    const appear = still.matches ? clamp((now - launched) / 220) : 1;
    glyphs.begin(scene.light, unit);
    for (let i = 0; i < MAX; i++) {
      const at = cell[i];
      const row = at < 0 ? 0 : Math.floor(at / cols), col = at < 0 ? 0 : at % cols;
      const glyph = at < 0 ? 0 : frame.glyph[at];
      const alpha = glyph ? shade(glyph, row, col, clock) * frame.tone[at] * appear : 0;
      const tx = at < 0 ? sx[i] : place.x + col * place.cw, ty = at < 0 ? sy[i] : place.y + row * place.lh;
      if (flying[i]) {
        const p = (now - launched - delay[i]) / time[i];
        if (p < 1) {
          if (sa[i] < 0.03 && !glyph) { seen[i] = 0; continue; }
          const e = ease(clamp(p)), k = 2 * e * (1 - e), dx = tx - sx[i], dy = ty - sy[i];
          const x = (px[i] = sx[i] + dx * e - dy * bend[i] * k), y = (py[i] = sy[i] + dy * e + dx * bend[i] * k);
          const grow = 1 + swell[i] * Math.sin(Math.PI * e), scale = ((ss[i] + (place.lh - ss[i]) * e) / place.lh) * grow;
          size[i] = place.lh * scale;
          seen[i] = sa[i] + (alpha - sa[i]) * e;
          const letter = glyph && (p > 0.86 || p < 0) ? glyph : FIRST_NOISE + (Math.floor(seed[i] * 997 + now / 90) % NOISE.length);
          const heat = p <= 0 ? 0 : Math.min(1, p * 5), body = (seen[i] + 0.25 * k) / (grow > 2 ? grow * 0.8 : 1);
          if (pace < 26 && p > 0 && grow < 2) for (const [back, dim] of [[0.05, 0.16], [0.025, 0.34]]) {
            const q = ease(clamp(p - back)), j = 2 * q * (1 - q);
            glyphs.add(letter, (sx[i] + dx * q - dy * bend[i] * j) * dpr, (sy[i] + dy * q + dx * bend[i] * j) * dpr, scale, body * dim * 4 * k, 1);
          }
          glyphs.add(letter, x * dpr, y * dpr, scale, body, heat);
          continue;
        }
        const warm = clamp(1 - (now - launched - delay[i] - time[i]) / COOL);
        if (!warm) flying[i] = 0;
        settled(warm);
      } else settled(0);

      function settled(warm: number) {
        px[i] = tx; py[i] = ty; seen[i] = alpha; size[i] = place.lh;
        if (!glyph) return;
        let x = tx, y = ty, near = 0, moved = false;
        if (warmth > 0.01) {
          const dx = tx - last[0], dy = ty - last[1], away = Math.hypot(dx, dy) || 1;
          if (away < reach) { near = (1 - away / reach) * warmth; x += (dx / away) * near * reach * 0.15; y += (dy / away) * near * reach * 0.15; moved = true; }
        }
        if (ripple) {
          const dx = tx - ripple.x, dy = ty - ripple.y, away = Math.hypot(dx, dy) || 1, wave = clamp(1 - Math.abs(away - age * 1100) / 90) * (1 - age);
          if (wave) { x += (dx / away) * wave * 26; y += (dy / away) * wave * 26; near = Math.max(near, wave); moved = true; }
        }
        glyphs.add(glyph, moved ? x * dpr : Math.round(x * dpr), moved ? y * dpr : Math.round(y * dpr), 1, alpha + near * 0.5, Math.max(frame.heat[at], warm, near > 0.12 ? 1 : 0));
      }
    }
    glyphs.end(cool, hot);
  }

  function tick(now: number) {
    running = 0;
    if (document.hidden || root.classList.contains("intro")) return;
    if (previous && now - previous < 200) pace += (now - previous - pace) * 0.1; // Slow devices skip the trails.
    previous = now;
    if (now < repaint) { readColors(); dirty = true; }

    const next = choose();
    if (!next) { if (dirty) { glyphs.begin(false, 20); glyphs.end(cool, hot); dirty = false; } return; }
    const names = next.dataset.figure!.split(" ");
    if (next !== slot) arrived = now;
    const wanted = still.matches ? names[0] : names[Math.floor((now - arrived) / TURN) % names.length];
    if (next !== slot || wanted !== name) {
      const since = arrived, handover = fresh && wanted === "face" && "met" in root.dataset;
      launch(next, wanted, now, still.matches || handover);
      if (names.length > 1 && since !== now) arrived = since;
    }

    const box = slot!.getBoundingClientRect(), fitting = figure(name, box.width);
    if (fitting !== shown) launch(slot!, name, now, true);
    const spot = fit(box, shown!.cols, shown!.rows, dpr);
    if (spot.x !== place.x || spot.y !== place.y || spot.cw !== place.cw) { place = spot; dirty = true; }

    const inView = box.bottom > -40 && box.top < H + 40, busy = now < landed || warmth > 0.01 || !!mouse || !!ripple || now - launched < 300;
    const active = Number(slot!.dataset.active ?? -1);
    if (active !== scene.active) { scene.active = active; drawnAt = 0; }
    // Characters change 24 times a second. Anything that moves between them is drawn at full speed.
    if (inView && now - drawnAt > 40) { render(shown!, frame, still.matches ? POSE : (now - launched) / 1000, scene); drawnAt = now; dirty = true; }
    if (dirty || (busy && inView)) { draw(now); dirty = false; }
    if (now < repaint || busy || (inView && !still.matches)) wake();
  }
  function wake() { if (!running) running = requestAnimationFrame(tick); }

  // --- What wakes it up ---
  const recolor = () => { readColors(); repaint = performance.now() + 900; drawnAt = 0; dirty = true; wake(); };
  addEventListener("scroll", wake, { passive: true });
  addEventListener("resize", () => { resize(); wake(); });
  addEventListener("pointermove", (event) => { if (event.pointerType === "mouse") { mouse = [event.clientX, event.clientY]; wake(); } }, { passive: true });
  root.addEventListener("pointerleave", () => { mouse = null; });
  addEventListener("pointerdown", (event) => { if (!still.matches && !root.classList.contains("intro")) { ripple = { x: event.clientX, y: event.clientY, at: performance.now() }; wake(); } }, { passive: true });
  document.addEventListener("visibilitychange", wake);
  document.addEventListener("recolor", recolor);
  document.addEventListener("recast", () => { dirty = true; drawnAt = 0; wake(); });
  document.addEventListener("introend", () => { root.dataset.met = ""; resize(); readColors(); tick(performance.now()); });
  still.addEventListener("change", recolor);
  system.addEventListener("change", recolor);

  const fonts = [document.fonts.load('500 12px "JetBrains Mono Variable"'), document.fonts.load('700 12px "Noto Kufi Arabic"', "مرحبا")];
  Promise.allSettled(fonts).then(() => onPage("[data-figure]", (signal) => {
    slots = [...document.querySelectorAll<HTMLElement>("[data-figure]")];
    root.classList.add("live");
    resize(); recolor();
    const sized = new ResizeObserver(() => { dirty = true; wake(); });
    slots.forEach((element) => sized.observe(element));
    signal.addEventListener("abort", () => sized.disconnect());
  }));
}

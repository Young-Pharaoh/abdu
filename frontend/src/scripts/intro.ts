// Opening animation. See Intro.astro for the markup and Base.astro for when it plays.
import { COLS, RAMP, font, shade } from "./ascii";

const root = document.documentElement;
const stage = document.getElementById("intro")!;

const WORDS = [["Hello", "en"], ["Hola", "es"], ["مرحبا", "ar"]] as const;
const NOISE = [..."abdu01{}[]<>/$&?ñáéíóúعربيمضحك"];
const GATHER = 2700, LAND = 1300;
const MOUTH = { row: 31, col: 43 };

function start() {
  const canvas = stage.querySelector("canvas")!, ctx = canvas.getContext("2d")!;
  const box = stage.querySelector<HTMLElement>(".box")!;
  const say = box.querySelector<HTMLElement>(".say")!, text = say.querySelector("span")!;
  const home = document.querySelector<HTMLCanvasElement>("#portrait canvas")!;
  const source = [...document.querySelectorAll<HTMLElement>("#portrait pre")].find((pre) => getComputedStyle(pre).display !== "none")!;
  const light = source.className === "on-light";
  const rows = source.textContent!.split("\n");
  const inks = [getComputedStyle(stage).color, getComputedStyle(canvas).color];

  // --- Where things are ---
  let W = 0, H = 0, dpr = 1;
  const size = { width: 0, height: 122 };
  const face = { x: 0, y: 0, cw: 0, lh: 0 };
  function layout() {
    W = stage.clientWidth; H = stage.clientHeight; dpr = Math.min(devicePixelRatio || 1, 2);
    canvas.width = W * dpr; canvas.height = H * dpr;
    const wide = W > H * 1.15;
    const width = wide ? Math.min(H * 0.72, W * 0.44) : Math.min(W * 0.86, H * 0.52);
    face.cw = width / COLS; face.lh = face.cw / 0.6;
    const height = face.lh * rows.length;
    face.x = (W - width) / 2 - (wide ? W * 0.05 : 0);
    face.y = wide ? (H - height) / 2 : Math.min(H * 0.6 - height / 2 + 40, H - height - 60);
    // The message box sits beside the mouth, or above the hair on narrow screens.
    size.width = Math.round(wide ? Math.min(330, W * 0.26) : Math.min(290, W * 0.74));
    box.style.left = `${Math.round(wide ? face.x + width * 0.86 : (W - size.width) / 2)}px`;
    box.style.top = `${Math.round(wide ? face.y + height * 0.6 - size.height / 2 : Math.max(16, face.y - size.height - 14))}px`;
  }
  layout();

  // --- Every character is drawn once per color, then copied, which keeps thousands of them cheap ---
  const glyphs = [...new Set([...RAMP.slice(1), ...NOISE])];
  const sheet = document.createElement("canvas"), pen = sheet.getContext("2d")!;
  const unit = face.lh * dpr, cellW = Math.ceil(unit * 1.5), cellH = Math.ceil(unit * 1.7), pad = Math.ceil(unit * 0.3);
  sheet.width = cellW * glyphs.length; sheet.height = cellH * 2;
  pen.font = font(light, unit); pen.textBaseline = "top";
  inks.forEach((ink, i) => { pen.fillStyle = ink; glyphs.forEach((glyph, g) => pen.fillText(glyph, g * cellW + pad, i * cellH + pad)); });
  function stamp(glyph: number, ink: 0 | 1, x: number, y: number, scale: number, alpha: number) {
    if (alpha <= 0.02) return;
    const k = scale / dpr;
    ctx.globalAlpha = Math.min(1, alpha);
    ctx.drawImage(sheet, glyph * cellW, ink * cellH, cellW, cellH, x - pad * k, y - pad * k, cellW * k, cellH * k);
  }

  // --- Characters: evenly spread around the edge, swirling in ---
  interface Mote { char: string; glyph: number; row: number; col: number; sx: number; sy: number; bend: number; delay: number; time: number; seed: number; x: number; y: number; fx: number; fy: number }
  const motes: Mote[] = [];
  rows.forEach((line, row) => [...line].forEach((char, col) => {
    if (char !== " ") motes.push({ char, glyph: glyphs.indexOf(char), row, col, sx: 0, sy: 0, bend: 0, delay: 0, time: 0, seed: Math.random(), x: 0, y: 0, fx: 0, fy: 0 });
  }));
  const angle = (m: Mote) => Math.atan2((m.row - rows.length / 2) / 0.6, m.col - COLS / 2);
  function edge(u: number): [number, number] {
    let d = (((u % 1) + 1) % 1) * 2 * (W + H);
    const out = 30;
    if (d < H / 2) return [-out, H / 2 - d];
    if ((d -= H / 2) < W) return [d, -out];
    if ((d -= W) < H) return [W + out, d];
    if ((d -= H) < W) return [W - d, H + out];
    return [-out, H - (d - W)];
  }
  [...motes].sort((a, b) => angle(a) - angle(b)).forEach((m, i) => {
    [m.sx, m.sy] = edge(i / motes.length + 0.14 + (Math.random() - 0.5) * 0.12);
    m.x = m.sx; m.y = m.sy;
    m.bend = 0.25 + Math.random() * 0.25;
    m.delay = Math.random() * 1000;
    m.time = 1200 + Math.random() * 450;
  });

  // --- Drawing. `clock` only advances while the page is visible, so a background tab waits for its visitor ---
  let clock = 0, previous = 0, talk = 0, pace = 16, landing = -1, skipped = false, over = false;
  const timers = new Set<{ at: number; done: () => void }>();
  const sleep = (ms: number) => skipped ? Promise.resolve() : new Promise<void>((done) => timers.add({ at: clock + ms, done }));
  const clamp = (v: number) => Math.min(1, Math.max(0, v));
  const ease = (p: number) => (p < 0.5 ? 4 * p ** 3 : 1 - (-2 * p + 2) ** 3 / 2);

  function gather(m: Mote, now: number) {
    const tx = face.x + m.col * face.cw, ty = face.y + m.row * face.lh, p = (clock - m.delay) / m.time;
    if (p <= 0) return;
    const at = (q: number): [number, number] => {
      const e = ease(clamp(q)), dx = tx - m.sx, dy = ty - m.sy, k = 2 * e * (1 - e);
      return [m.sx + dx * e - dy * m.bend * k, m.sy + dy * e + dx * m.bend * k];
    };
    const alpha = shade(m.char, m.row, m.col, now);
    if (p < 1) {
      const noise = glyphs.length - NOISE.length + (Math.floor(m.seed * 997 + clock / 90) % NOISE.length);
      const settle = clamp((p - 0.72) / 0.28), glyph = p > 0.86 ? m.glyph : noise;
      [m.x, m.y] = at(p);
      if (pace < 26) for (const [back, dim] of [[0.05, 0.16], [0.025, 0.34]]) { const [x, y] = at(p - back); stamp(glyph, 1, x, y, 1, dim * (1 - settle)); }
      stamp(glyph, 1, m.x, m.y, 1, (0.55 + 0.45 * m.seed) * (1 - settle) + alpha * settle);
      return;
    }
    // Settled: cools from green to ink, and moves a little around the mouth while talking.
    const warm = clamp(1 - (clock - m.delay - m.time) / 420);
    const dr = (m.row - MOUTH.row) / 0.6, dc = m.col - MOUTH.col, near = talk * clamp(1 - Math.hypot(dr * 0.9, dc) / 15);
    m.x = tx; m.y = ty + Math.sign(dr || 1) * near * face.lh * 0.55;
    stamp(m.glyph, 0, m.x, m.y, 1, alpha * (1 - warm * 0.7) + near * 0.4);
    if (warm > 0) stamp(m.glyph, 1, m.x, m.y, 1, warm * 0.9);
  }

  function land(m: Mote, now: number, box: DOMRect) {
    const e = ease(clamp((clock - landing - m.seed * 260) / (LAND - 300)));
    const cw = box.width / COLS, tx = box.left + m.col * cw, ty = box.top + (m.row * box.height) / rows.length;
    const dx = tx - m.fx, dy = ty - m.fy, k = 2 * e * (1 - e) * 0.22 * (m.seed - 0.2);
    m.x = m.fx + dx * e - dy * k; m.y = m.fy + dy * e + dx * k;
    stamp(m.glyph, 0, m.x, m.y, 1 + (cw / face.cw - 1) * e, shade(m.char, m.row, m.col, now));
  }

  function frame(now: number) {
    if (previous) pace += (now - previous - pace) * 0.1; // Slow devices skip the trails.
    clock += Math.min(now - (previous || now), 50);
    previous = now;
    talk *= 0.88;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    if (landing < 0) for (const m of motes) gather(m, now);
    else { const target = home.getBoundingClientRect(); for (const m of motes) land(m, now, target); }
    for (const timer of timers) if (clock >= timer.at) { timers.delete(timer); timer.done(); }
    if (!over) requestAnimationFrame(frame);
  }

  // --- The scene ---
  // The box opens from a line and folds back up into its title bar. Sizes are animated rather than
  // scaled, so its border and text stay sharp.
  const LINE = "2px", BAR = "33px";
  const resize = (from: Keyframe, to: Keyframe, duration: number) =>
    box.animate([from, to], { duration, easing: "cubic-bezier(.3, 0, .2, 1)", fill: "both" });

  async function open() {
    const width = `${size.width}px`, height = `${size.height}px`;
    box.style.visibility = "visible";
    resize({ width: "0px", height: LINE }, { width, height: LINE }, 220);
    await sleep(230);
    if (!skipped) resize({ width, height: LINE }, { width, height }, 240);
    await sleep(850);
  }

  async function fold() {
    const width = `${size.width}px`, height = `${size.height}px`;
    resize({ width, height }, { width, height: BAR }, 280);
    await sleep(360);
    resize({ width, height: BAR }, { width, height: LINE }, 120);
    await sleep(125);
    resize({ width, height: LINE }, { width: "0px", height: LINE }, 200);
    await sleep(200);
  }

  async function speak(word: string, lang: string) {
    say.lang = lang;
    say.dir = lang === "ar" ? "rtl" : "ltr";
    const letters = [...word];
    say.classList.remove("idle");
    for (let i = 1; i <= letters.length && !skipped; i++) { text.textContent = letters.slice(0, i).join(""); talk = 1; await sleep(95); }
    say.classList.add("idle");
    await sleep(1000);
    say.classList.remove("idle");
    for (let i = letters.length - 1; i >= 0 && !skipped; i--) { text.textContent = letters.slice(0, i).join(""); await sleep(45); }
    say.classList.add("idle");
    await sleep(260);
  }

  async function play() {
    await sleep(350 + GATHER);
    if (!skipped) await open();
    for (const [word, lang] of WORDS) if (!skipped) await speak(word, lang);
    if (!skipped) await fold();
    box.remove();
    skipped = false; // The landing always plays: it is what connects the intro to the page.
    for (const m of motes) { m.fx = m.x; m.fy = m.y; }
    landing = clock;
    stage.classList.add("land");
    root.classList.add("opening");
    await sleep(LAND);
    finish();
  }

  function skip(event: Event) {
    if (event instanceof KeyboardEvent) {
      if (["Control", "Meta", "Alt", "Shift"].includes(event.key) || event.ctrlKey || event.metaKey) return;
      event.stopPropagation();
      if (event.key === " ") event.preventDefault();
    }
    if (landing >= 0) return;
    skipped = true;
    for (const timer of timers) { timers.delete(timer); timer.done(); }
  }
  const skippers = ["pointerdown", "keydown", "wheel", "touchmove"];

  function finish() {
    over = true;
    skippers.forEach((name) => removeEventListener(name, skip, true));
    removeEventListener("resize", layout);
    root.classList.remove("intro", "opening");
    document.dispatchEvent(new Event("introend"));
    stage.remove();
  }

  skippers.forEach((name) => addEventListener(name, skip, { capture: true, passive: name !== "keydown" }));
  addEventListener("resize", layout);
  clock = -350; // A moment of empty page first.
  requestAnimationFrame(frame);
  play().catch(finish);
}

if (root.classList.contains("intro")) {
  stage.dataset.on = "";
  scrollTo({ top: 0, behavior: "instant" }); // After a reload, the router has restored the old position.
  // Letters must exist before they are drawn, but a slow font should not hold up the page.
  const fonts = Promise.all([document.fonts.load('500 12px "JetBrains Mono Variable"'), document.fonts.load('700 12px "Noto Kufi Arabic"', "مرحبا")]);
  Promise.race([fonts, new Promise((done) => setTimeout(done, 1200))])
    .then(start)
    .catch(() => root.classList.remove("intro"));
}

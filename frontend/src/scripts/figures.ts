// What the characters can become. Each figure fills a grid of characters, and the 3D ones are
// really rendered: points on their surface are rotated, lit, and the nearest one in each cell wins.
// Lengths are in line heights, x to the right, y down and z towards the visitor.
import ecuador from "../data/ecuador.json";
import portrait from "../data/portrait.json";
import { COLS, FIRST_NOISE, NOISE, RAMP, clamp } from "./ascii";

export const MAX = COLS * 52;

export interface Frame { cols: number; rows: number; glyph: Uint8Array; heat: Float32Array; tone: Float32Array }
export interface Scene { light: boolean; active: number }
export interface Figure { cols: number; rows: number; draw(frame: Frame, t: number, scene: Scene): void }

export const blank = (): Frame => ({ cols: 0, rows: 0, glyph: new Uint8Array(MAX), heat: new Float32Array(MAX), tone: new Float32Array(MAX) });

export function render(figure: Figure, frame: Frame, t: number, scene: Scene) {
  frame.cols = figure.cols; frame.rows = figure.rows;
  frame.glyph.fill(0); frame.heat.fill(0); frame.tone.fill(1);
  figure.draw(frame, t, scene);
}

const TAU = Math.PI * 2;
const hash = (n: number) => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); };
const smooth = (v: number) => { const c = clamp(v); return c * c * (3 - 2 * c); };

// --- A very small 3D renderer ---
const depth = new Float32Array(MAX);
const STEP = 0.46, DISTANCE = 95;
const LIGHT = [-0.48, -0.62, 0.62];
let out: Frame, m = [1, 0, 0, 0, 1, 0, 0, 0, 1];

/** Turns by `yaw` around the vertical, then leans so that the top shows by `pitch`. */
function begin(frame: Frame, yaw: number, pitch: number) {
  out = frame;
  depth.fill(-1e9);
  const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = -Math.sin(pitch);
  m = [cy, 0, sy, sp * sy, cp, -sp * cy, -cp * sy, sp, cp * cy];
}
const lit = (nx: number, ny: number, nz: number) =>
  Math.max(0, (m[0] * nx + m[1] * ny + m[2] * nz) * LIGHT[0] + (m[3] * nx + m[4] * ny + m[5] * nz) * LIGHT[1] + (m[6] * nx + m[7] * ny + m[8] * nz) * LIGHT[2]);

function put(x: number, y: number, z: number, light: number, heat = 0) {
  const vz = m[6] * x + m[7] * y + m[8] * z, near = DISTANCE / (DISTANCE - vz);
  const col = Math.floor(out.cols / 2 + ((m[0] * x + m[1] * y + m[2] * z) * near) / 0.6);
  const row = Math.floor(out.rows / 2 + (m[3] * x + m[4] * y + m[5] * z) * near);
  if (col < 0 || row < 0 || col >= out.cols || row >= out.rows) return;
  const i = row * out.cols + col;
  if (vz <= depth[i]) return;
  depth[i] = vz;
  out.glyph[i] = 1 + Math.round(clamp(light) * 12);
  out.heat[i] = heat;
}

type Paint = (u: number, v: number, light: number, face: number) => [light: number, heat: number];
/** A box from its center and half sizes. `paint` can draw on its faces; faces 0 and 1 are the bottom and top. */
function block(cx: number, cy: number, cz: number, w: number, h: number, d: number, paint: Paint) {
  const half = [w, h, d], c = [cx, cy, cz];
  for (let face = 0; face < 6; face++) {
    const axis = [1, 1, 0, 0, 2, 2][face], side = face % 2 ? -1 : 1, a = (axis + 1) % 3, b = (axis + 2) % 3;
    const n = [0, 0, 0]; n[axis] = side;
    if (m[6] * n[0] + m[7] * n[1] + m[8] * n[2] < -0.12) continue;
    const light = 0.1 + 0.85 * lit(n[0], n[1], n[2]), p = [0, 0, 0];
    p[axis] = c[axis] + side * half[axis];
    for (let u = -half[a]; u <= half[a]; u += STEP) for (let v = -half[b]; v <= half[b]; v += STEP) {
      p[a] = c[a] + u; p[b] = c[b] + v;
      const edge = half[a] - Math.abs(u) < 0.55 || half[b] - Math.abs(v) < 0.55;
      const [l, heat] = paint(u, v, light, face);
      put(p[0], p[1], p[2], l + (edge ? 0.22 : 0), heat);
    }
  }
}

// --- Figures made from text, such as the greetings ---
const cache = new Map<string, Float32Array>();
function letters(text: string, family: string, cols: number, rows: number) {
  const key = `${text}/${cols}`;
  let cover = cache.get(key);
  if (cover) return cover;
  const kx = 6, ky = 10, canvas = document.createElement("canvas"), pen = canvas.getContext("2d", { willReadFrequently: true })!;
  canvas.width = cols * kx; canvas.height = rows * ky;
  const set = (size: number) => { pen.font = `800 ${size}px ${family}`; };
  set(100);
  const box = pen.measureText(text), width = box.actualBoundingBoxLeft + box.actualBoundingBoxRight, height = box.actualBoundingBoxAscent + box.actualBoundingBoxDescent;
  const size = 100 * Math.min((canvas.width * 0.98) / width, (canvas.height * 0.94) / height), k = size / 100;
  set(size);
  pen.fillText(text, (canvas.width - width * k) / 2 + box.actualBoundingBoxLeft * k, (canvas.height - height * k) / 2 + box.actualBoundingBoxAscent * k);
  const { data } = pen.getImageData(0, 0, canvas.width, canvas.height);
  cover = new Float32Array(cols * rows);
  for (let y = 0; y < canvas.height; y++) for (let x = 0; x < canvas.width; x++)
    cover[Math.floor(y / ky) * cols + Math.floor(x / kx)] += data[(y * canvas.width + x) * 4 + 3] / 255 / (kx * ky);
  cache.set(key, cover);
  return cover;
}
const MONO = '"JetBrains Mono Variable", monospace', KUFI = '"Noto Kufi Arabic", sans-serif';

const word = (text: string, family = MONO) => (cols: number, rows: number): Figure => ({
  cols, rows,
  draw(frame, t) {
    const cover = letters(text, family, cols, rows);
    for (let i = 0; i < cover.length; i++) {
      if (cover[i] < 0.16) continue;
      const row = Math.floor(i / cols), col = i % cols, sheen = Math.sin(col * 0.11 - row * 0.22 - t * 1.4);
      frame.glyph[i] = 1 + Math.round(clamp(cover[i] * (0.74 + 0.26 * sheen)) * 12);
    }
  },
});

// --- The figures ---
const grids = { dark: portrait.dark, light: portrait.light };
const face: Figure = {
  cols: COLS, rows: portrait.dark.length,
  draw(frame, t, { light }) {
    const rows = light ? grids.light : grids.dark;
    // Every few seconds, light passes over the glasses.
    const glint = ((t + 3) % 7) * 90 - 20;
    for (let r = 0; r < rows.length; r++) for (let c = 0; c < COLS; c++) {
      const i = r * COLS + c;
      frame.glyph[i] = Math.max(0, RAMP.indexOf(rows[r][c]));
      if (r > 15 && r < 27 && c > 17 && c < 52) frame.heat[i] = 0.9 * clamp(1 - Math.abs(c + r * 0.8 - glint) / 5);
    }
  },
};

const cloud: Figure = {
  cols: COLS, rows: 52,
  draw(frame, t) {
    // On a phone the portrait is too small for the specs to sit inside the cloud, so the cloud
    // moves up and the specs are printed underneath it, still inside the portrait.
    const width = document.getElementById("portrait")?.clientWidth ?? 999;
    const small = width < 400, narrow = width < 480;
    const puffs = small ? [[-8.2, -9, 7.6], [0, -14.2, 10.4], [8.6, -9.2, 7.8]] : [[-11.5, 4, 10.6], [0, -5, 15], [12, 3, 10.9]];
    const body = small ? 10 : narrow ? 17.5 : 12, top = small ? -11 : narrow ? -4 : 0, floor = small ? -1 : narrow ? 18 : 14;
    for (let r = 0; r < 52; r++) for (let c = 0; c < COLS; c++) {
      const x = (c + 0.5 - COLS / 2) * 0.6, y = r + 0.5 - 26;
      let inside = -99;
      puffs.forEach(([px, py, size], i) => { inside = Math.max(inside, size + 0.35 * Math.sin(t * 0.9 + i * 2) - Math.hypot(x - px, y - py)); });
      // The space between the puffs is filled, which leaves room for text on a wide screen.
      if (Math.abs(x) < body && y > top) inside = Math.max(inside, body - Math.abs(x) + 2);
      inside = Math.min(inside, floor - y);
      if (inside < 0 || inside > 2.7) continue;
      frame.glyph[r * COLS + c] = 1 + Math.round(clamp(1 - inside / 2.8 + 0.12 * Math.sin(x * 0.5 - t * 2)) * 12);
      frame.heat[r * COLS + c] = 0.5;
    }
  },
};

/** SkillSwap: two arrows chasing each other. */
const swap: Figure = {
  cols: COLS, rows: 52,
  draw(frame, t) {
    begin(frame, 0.4 * Math.sin(t * 0.5), 0.36 + 0.2 * Math.sin(t * 0.7));
    const R = 15.4;
    for (let k = 0; k < 2; k++) for (let a = 0; a < 2.8; a += 0.026) {
      const head = a > 1.95, size = head ? 7.4 * (1 - (a - 1.95) / 0.85) : 2.7, turn = a + k * Math.PI + t * 0.9, cos = Math.cos(turn), sin = Math.sin(turn);
      const steps = Math.max(6, Math.ceil((TAU * size) / STEP));
      for (let j = 0; j < steps; j++) {
        const b = (j / steps) * TAU, cb = Math.cos(b), sb = Math.sin(b);
        put(cos * (R + size * cb), sin * (R + size * cb), size * sb, 0.1 + 0.9 * lit(cos * cb, sin * cb, sb), k);
      }
      // The flat back of each arrowhead, and the start of each tail
      if (a < 0.026 || (head && a < 1.98)) for (let s = 0; s < size; s += STEP) for (let b = 0; b < TAU; b += STEP / Math.max(s, STEP))
        put(cos * (R + s * Math.cos(b)), sin * (R + s * Math.cos(b)), s * Math.sin(b), 0.1 + 0.9 * lit(sin, -cos, 0), k);
    }
  },
};

/** BrailleScript: four letters in Braille, dots 1-2-3 on the left and 4-5-6 on the right. */
const DOTS: Record<string, number[]> = { a: [1], b: [1, 2], d: [1, 4, 5], h: [1, 2, 5], l: [1, 2, 3], o: [1, 3, 5], u: [1, 3, 6] };
const SAID = ["hola", "abdu"];
const braille: Figure = {
  cols: COLS, rows: 52,
  draw(frame, t) {
    begin(frame, 0.42 * Math.sin(t * 0.6), 0.3 * Math.sin(t * 0.43) + 0.12);
    const turn = Math.floor(t / 3.4), now = SAID[turn % SAID.length], before = turn ? SAID[(turn - 1) % SAID.length] : now;
    for (let cell = 0; cell < 4; cell++) for (let dot = 1; dot <= 6; dot++) {
      const change = smooth(((t % 3.4) - cell * 0.14 - dot * 0.03) / 0.3);
      const was = DOTS[before[cell]].includes(dot) ? 1 : 0, is = DOTS[now[cell]].includes(dot) ? 1 : 0, up = was + (is - was) * change;
      const x = (cell % 2 ? 10.6 : -10.6) + (dot > 3 ? 3.9 : -3.9), y = (cell > 1 ? 12 : -12) + (((dot - 1) % 3) - 1) * 7.4;
      const size = 1 + 2.5 * up;
      for (let s = 0; s <= size; s += STEP * 0.8) for (let b = 0; b < TAU; b += (STEP * 0.9) / Math.max(s, STEP)) {
        const nx = (s / size) * Math.cos(b), ny = (s / size) * Math.sin(b), nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
        put(x + nx * size, y + ny * size, nz * size * up, up > 0.3 ? 0.14 + 0.92 * lit(nx, ny, nz) : 0.16, was !== is ? 1 - Math.abs(change * 2 - 1) : 0);
      }
    }
  },
};

/** Inventory System: crates. The top one is sold and restocked. */
const crates: Figure = {
  cols: COLS, rows: 52,
  draw(frame, t) {
    begin(frame, 0.6 + t * 0.45, 0.46);
    const phase = t % 5.5, lift = phase < 3.9 ? 0 : phase < 4.6 ? 48 * ((phase - 3.9) / 0.7) ** 2 : 48 * (1 - clamp((phase - 4.6) / 0.7) ** 2);
    const crate = (hot: number): Paint => (u, v, light, face) => {
      // Tape runs over the top and a little way down two sides. The rest is shaded by side, so corners read.
      const tape = face < 2 ? Math.abs(v) < 1.3 : face > 3 ? false : Math.abs(v) < 1.3 && u < -3;
      return tape ? [light + 0.35, 1] : [face < 2 ? 0.62 : light * 0.62, hot];
    };
    block(-8.7, 10.4, 0, 7.6, 7.2, 7.6, crate(0));
    block(8.7, 10.4, 0, 7.6, 7.2, 7.6, crate(0));
    if (lift < 46) block(0, -5.2 - lift, 0, 7.6, 7.2, 7.6, crate(lift ? 0.8 : 0));
  },
};

/** Vinyl Web Store: turns at a real 33⅓ rpm. */
const record: Figure = {
  cols: COLS, rows: 52,
  draw(frame, t) {
    begin(frame, 0.34 * Math.sin(t * 0.5), 0.72 + 0.14 * Math.sin(t * 0.37));
    const spin = t * (33.333 / 60) * TAU;
    for (let r = 1; r < 22; r += STEP * 0.9) {
      const steps = Math.ceil((TAU * r) / STEP), label = r < 7.6, gap = r > 20.9 || Math.abs(r - 8.6) < 0.5 || Math.abs(r - 13.2) < 0.3 || Math.abs(r - 17.4) < 0.3;
      for (let j = 0; j < steps; j++) {
        const a = (j / steps) * TAU, own = (((a - spin) % TAU) + TAU) % TAU;
        const shine = Math.abs(Math.cos(a - 0.9)) ** 14 + 0.6 * Math.abs(Math.cos(a - 1.5)) ** 40;
        let light = 0.13 + 0.09 * Math.sin(r * 5) + 0.8 * shine;
        if (r > 20.9) light = 0.75; else if (gap) light = 0.05 + shine * 0.3;
        else if (hash(Math.floor(own * 9) + Math.floor(r) * 71) > 0.9) light += 0.16;
        if (label) light = own < 0.9 || (own > 3.1 && own < 3.5) ? 1 : r > 6.8 ? 0.9 : 0.34;
        put(r * Math.cos(a), r * Math.sin(a), 0, light, label ? 1 : 0);
      }
    }
  },
};

/** HelloCode: a beating game heart in code brackets. */
const heart: Figure = {
  cols: COLS, rows: 52,
  draw(frame, t) {
    const cover = letters("{}", MONO, COLS, 52);
    const beat = (t % 1.25) / 1.25, size = 7.6 * (1 + 0.16 * Math.exp(-beat * 7) + 0.1 * Math.exp(-(((beat - 0.24) * 9) ** 2)));
    for (let r = 0; r < 52; r++) for (let c = 0; c < COLS; c++) {
      const i = r * COLS + c, x = ((c + 0.5 - COLS / 2) * 0.6) / size, y = -(r + 0.5 - 26.8) / size + 0.12;
      const f = (x * x + y * y - 1) ** 3 - x * x * y ** 3;
      if (f < 0) {
        const puff = Math.min(1, (-f) ** 0.34);
        frame.glyph[i] = 1 + Math.round(clamp(0.24 + 0.4 * puff + 0.55 * Math.max(0, 1 - Math.hypot(x + 0.42, y - 0.48) * 2.1) - 0.16 * (x - y)) * 12);
        frame.heat[i] = 1;
      } else if (cover[i] > 0.16) frame.glyph[i] = 1 + Math.round(clamp(cover[i] * (0.72 + 0.26 * Math.sin(r * 0.24 - t * 2.4))) * 12);
    }
  },
};

/** SIGPROVENT: production and sales going up, in the direction the page is read. */
const bars: Figure = {
  cols: COLS, rows: 52,
  draw(frame, t) {
    const way = document.documentElement.dir === "rtl" ? -1 : 1;
    begin(frame, (-0.5 + 0.34 * Math.sin(t * 0.5)) * way, 0.34);
    [9, 15, 12, 22, 31].forEach((full, i) => {
      const h = (full * (0.93 + 0.07 * Math.sin(t * 1.5 + i * 1.3)) * smooth((t - i * 0.1 + 0.5) / 0.7)) / 2 + 0.6;
      block((-15.6 + i * 7.8) * way, 17 - h, 0, 2.9, h, 2.9, (_u, _v, light) => [light, i === 4 ? 1 : 0]);
    });
  },
};

/** IQVIA: records all over the country start out unchecked, then a sweep verifies them. */
const QUESTION = FIRST_NOISE + NOISE.indexOf("?");
const map: Figure = {
  cols: COLS, rows: 52,
  draw(frame, t) {
    const [qc, qr] = ecuador.quito;
    for (let r = 0; r < 52; r++) for (let c = 0; c < COLS; c++) {
      const i = r * COLS + c, level = RAMP.indexOf(ecuador.rows[r][c]);
      if (level < 1) continue;
      const age = t - 1.4 - Math.hypot((c - qc) * 0.6, r - qr) / 19 - hash(i) * 0.5;
      // Afterwards, a few records come back for another look.
      const again = (t * 0.22 + hash(i + 9)) % 1, recheck = age > 3 && hash(i + 31) > 0.965 && again < 0.16;
      if (age < 0 || recheck) { frame.glyph[i] = recheck || hash(i + Math.floor(t * 5)) > 0.35 ? QUESTION : 3; frame.tone[i] = recheck ? 0.9 : 0.42; frame.heat[i] = recheck ? 1 : 0; }
      else { frame.glyph[i] = level; frame.heat[i] = Math.max(clamp(1 - age / 0.7), again < 0.24 && age > 3 && hash(i + 31) > 0.965 ? 0.8 : 0); }
    }
    // Quito is a blinking cursor.
    for (let r = qr - 1; r <= qr; r++) for (let c = qc - 1; c <= qc + 1; c++) { frame.glyph[r * COLS + c] = t % 1.1 < 0.6 ? 13 : 1; frame.heat[r * COLS + c] = 1; }
  },
};

/** Skills: one layer per row of the table. A request travels down them until a row is pointed at. */
const layers: Figure = {
  cols: COLS, rows: 52,
  draw(frame, t, { active }) {
    begin(frame, Math.PI / 4 + 0.2 * Math.sin(t * 0.45), 0.4);
    const request = (t * 1.5) % 7;
    for (let i = 0; i < 5; i++) {
      const on = active === i ? 1 : 0, pulse = active < 0 ? clamp(1 - Math.abs(request - i - 0.5) * 1.6) : 0;
      block(0, (i - 2) * 9.4, 0, 12 + on * 2.4, 1.3, 12 + on * 2.4, (u, v, light, face) => {
        const chip = Math.max(Math.abs(u), Math.abs(v)), trace = face < 2 && (chip < 3.4 || Math.abs(u) < 0.35 || Math.abs(v) < 0.35);
        return [(active >= 0 && !on ? 0.5 : 1) * (face < 2 ? (trace ? 0.6 : 0.1) : 0.35 + light * 0.75), Math.max(on, pulse)];
      });
    }
  },
};

/** Chess, away from the keyboard. */
const KING = [[0, 9.4], [2.4, 9.4], [3, 7.8], [5, 8], [6.4, 5.6], [9, 4], [13, 3], [18, 2.6], [18.4, 5.8], [20, 5.8], [20.4, 3.6], [21.6, 3.6], [22, 4.8], [23, 4.8], [23.4, 3.2], [30, 6.4], [31, 6.2], [32.6, 3.4], [33.4, 1.4]];
const king: Figure = {
  cols: COLS, rows: 52,
  draw(frame, t) {
    begin(frame, 0.75 * Math.sin(t * 0.55), 0.26);
    const floor = 19.5;
    for (let i = 1; i < KING.length; i++) {
      const [y0, r0] = KING[i - 1], [y1, r1] = KING[i], length = Math.hypot(y1 - y0, r1 - r0), steps = Math.max(1, Math.ceil(length / STEP));
      const ny = (r1 - r0) / length, nr = (y1 - y0) / length;
      for (let s = 0; s < steps; s++) {
        const y = y0 + ((y1 - y0) * s) / steps, r = r0 + ((r1 - r0) * s) / steps, around = Math.ceil((TAU * r) / STEP);
        for (let j = 0; j < around; j++) { const a = (j / around) * TAU; put(r * Math.cos(a), floor - y, r * Math.sin(a), 0.08 + 0.92 * lit(nr * Math.cos(a), ny, nr * Math.sin(a))); }
      }
    }
    const gold: Paint = (_u, _v, light) => [light + 0.1, 1];
    block(0, floor - 37, 0, 1.25, 4, 1.1, gold);
    block(0, floor - 37.6, 0, 3.9, 1.2, 1.1, gold);
    block(0, floor + 1.1, 0, 13.6, 1, 13.6, (u, v, light, face) => face < 2 && (Math.floor((u + 13.6) / 6.8) + Math.floor((v + 13.6) / 6.8)) % 2 ? [0.06, 0] : [light * 0.75, 0]);
  },
};

type Make = (cols: number, rows: number) => Figure;
const FIXED = { face, cloud, swap, braille, crates, record, heart, bars, map, layers, king };
const WORDS: Record<string, Make> = { hello: word("Hello"), hola: word("Hola"), marhaba: word("مرحبا", KUFI), missing: word("404") };
const made = new Map<string, Figure>();

/** Words use bigger characters in narrow places, where small ones could not be read. */
export function figure(name: string, width: number): Figure {
  if (name in FIXED) return FIXED[name as keyof typeof FIXED];
  const cols = width < 640 ? 66 : 124, key = `${name}/${cols}`;
  if (!made.has(key)) made.set(key, WORDS[name](cols, Math.round(cols * 0.225)));
  return made.get(key)!;
}

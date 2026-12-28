// Shared by the portrait and the intro, so one can hand over to the other without a visible change.
export const RAMP = " .,:;~+=ox*#%@";
export const COLS = 76;
export const NOISE = [..."abdu01{}[]<>/$&?ñáéíóúعربيمضحك"];
/** Every character that is ever drawn. The first ones are RAMP, so an index into RAMP is an index here. */
export const GLYPHS = [...new Set([...RAMP, ...NOISE])];
export const FIRST_NOISE = RAMP.length;

/** Opacity of a character: dense ones are brighter, with a slow wave passing over all of them. */
export const shade = (char: string, row: number, col: number, now: number) =>
  0.2 + (0.8 * RAMP.indexOf(char)) / 13 + 0.09 * Math.sin(now / 900 + col * 0.13 + row * 0.21);

export const font = (light: boolean, lineHeight: number) =>
  `${light ? 700 : 500} ${lineHeight * 1.12}px "JetBrains Mono Variable", monospace`;

export interface Fit { x: number; y: number; cw: number; lh: number }
/** Centers a grid of characters in a box. Cells are whole device pixels, which keeps the letters sharp. */
export function fit(box: { left: number; top: number; width: number; height: number }, cols: number, rows: number, dpr: number): Fit {
  const cw = Math.max(1, Math.floor(Math.min(box.width / cols, (box.height / rows) * 0.6) * dpr)) / dpr;
  const lh = Math.round((cw / 0.6) * dpr) / dpr;
  return { x: box.left + (box.width - cw * cols) / 2, y: box.top + (box.height - lh * rows) / 2, cw, lh };
}

export const clamp = (v: number) => Math.min(1, Math.max(0, v));
export const ease = (p: number) => (p < 0.5 ? 4 * p ** 3 : 1 - (-2 * p + 2) ** 3 / 2);

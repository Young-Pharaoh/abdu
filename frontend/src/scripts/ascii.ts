// Shared by the portrait and the intro, so one can hand over to the other without a visible change.
export const RAMP = " .,:;~+=ox*#%@";
export const COLS = 76;

/** Opacity of a character: dense ones are brighter, with a slow wave passing over all of them. */
export const shade = (char: string, row: number, col: number, now: number) =>
  0.2 + (0.8 * RAMP.indexOf(char)) / 13 + 0.09 * Math.sin(now / 900 + col * 0.13 + row * 0.21);

export const font = (light: boolean, lineHeight: number) =>
  `${light ? 700 : 500} ${lineHeight * 1.12}px "JetBrains Mono Variable", monospace`;

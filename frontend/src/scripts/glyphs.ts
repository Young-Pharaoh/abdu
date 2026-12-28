// Draws thousands of characters per frame with WebGL. Each one is a small copy of a letter from a sheet.
import { GLYPHS, font } from "./ascii";

const VERTEX = `#version 300 es
layout(location=0) in vec3 place; // x, y, scale
layout(location=1) in vec3 look;  // glyph, opacity, heat
uniform vec2 view, cell, sheet; uniform float pad, across;
out vec2 uv; out vec2 ink;
void main() {
  vec2 corner = vec2(gl_VertexID & 1, gl_VertexID >> 1);
  vec2 at = place.xy + (corner * cell - pad) * place.z;
  uv = (vec2(mod(look.x, across), floor(look.x / across)) + corner) * cell / sheet;
  ink = look.yz;
  gl_Position = vec4(at / view * vec2(2, -2) + vec2(-1, 1), 0, 1);
}`;
const FRAGMENT = `#version 300 es
precision mediump float;
in vec2 uv; in vec2 ink; uniform sampler2D letters; uniform vec3 cool, hot; out vec4 color;
void main() { float a = texture(letters, uv).a * ink.x; color = vec4(mix(cool, hot, ink.y) * a, a); }`;

const ACROSS = 10, FIELDS = 6;
export type Ink = [number, number, number];

export function createGlyphs(canvas: HTMLCanvasElement, capacity: number) {
  const gl = canvas.getContext("webgl2", { alpha: true, antialias: false, depth: false, powerPreference: "low-power" });
  if (!gl) return null;
  const data = new Float32Array(capacity * FIELDS);
  const sheets = new Map<string, { texture: WebGLTexture; cell: [number, number]; size: [number, number]; pad: number }>();
  let count = 0, uniform: Record<string, WebGLUniformLocation | null> = {}, sheet: ReturnType<typeof makeSheet>;

  function setup() {
    const program = gl!.createProgram()!;
    for (const [type, source] of [[gl!.VERTEX_SHADER, VERTEX], [gl!.FRAGMENT_SHADER, FRAGMENT]] as const) {
      const shader = gl!.createShader(type)!;
      gl!.shaderSource(shader, source); gl!.compileShader(shader); gl!.attachShader(program, shader);
    }
    gl!.linkProgram(program);
    if (!gl!.getProgramParameter(program, gl!.LINK_STATUS)) return false;
    gl!.useProgram(program);
    uniform = Object.fromEntries(["view", "cell", "sheet", "pad", "across", "cool", "hot"].map((name) => [name, gl!.getUniformLocation(program, name)]));
    gl!.bindBuffer(gl!.ARRAY_BUFFER, gl!.createBuffer());
    gl!.bufferData(gl!.ARRAY_BUFFER, data.byteLength, gl!.DYNAMIC_DRAW);
    for (const i of [0, 1]) { gl!.enableVertexAttribArray(i); gl!.vertexAttribPointer(i, 3, gl!.FLOAT, false, FIELDS * 4, i * 12); gl!.vertexAttribDivisor(i, 1); }
    gl!.enable(gl!.BLEND); gl!.blendFunc(gl!.ONE, gl!.ONE_MINUS_SRC_ALPHA);
    sheets.clear();
    return true;
  }

  /** The letters are drawn at the exact size they are shown in, so settled figures look like text. */
  function makeSheet(light: boolean, unit: number) {
    const sheetCanvas = document.createElement("canvas"), pen = sheetCanvas.getContext("2d")!;
    const pad = Math.ceil(unit * 0.3), cell: [number, number] = [Math.ceil(unit * 1.5), Math.ceil(unit * 1.7)];
    const size: [number, number] = [cell[0] * ACROSS, cell[1] * Math.ceil(GLYPHS.length / ACROSS)];
    [sheetCanvas.width, sheetCanvas.height] = size;
    pen.font = font(light, unit); pen.textBaseline = "top"; pen.fillStyle = "#fff";
    GLYPHS.forEach((glyph, i) => pen.fillText(glyph, (i % ACROSS) * cell[0] + pad, Math.floor(i / ACROSS) * cell[1] + pad));
    const texture = gl!.createTexture()!;
    gl!.bindTexture(gl!.TEXTURE_2D, texture);
    gl!.texImage2D(gl!.TEXTURE_2D, 0, gl!.RGBA, gl!.RGBA, gl!.UNSIGNED_BYTE, sheetCanvas);
    gl!.generateMipmap(gl!.TEXTURE_2D);
    gl!.texParameteri(gl!.TEXTURE_2D, gl!.TEXTURE_MIN_FILTER, gl!.LINEAR_MIPMAP_LINEAR);
    gl!.texParameteri(gl!.TEXTURE_2D, gl!.TEXTURE_WRAP_S, gl!.CLAMP_TO_EDGE);
    gl!.texParameteri(gl!.TEXTURE_2D, gl!.TEXTURE_WRAP_T, gl!.CLAMP_TO_EDGE);
    return { texture, cell, size, pad };
  }

  if (!setup()) return null;
  canvas.addEventListener("webglcontextlost", (event) => event.preventDefault());
  canvas.addEventListener("webglcontextrestored", setup);

  return {
    /** Starts a frame. `unit` is the line height in device pixels. */
    begin(light: boolean, unit: number) {
      count = 0;
      const key = `${light}/${unit}`;
      if (!sheets.has(key)) {
        if (sheets.size > 11) { sheets.forEach(({ texture }) => gl.deleteTexture(texture)); sheets.clear(); }
        sheets.set(key, makeSheet(light, unit));
      }
      sheet = sheets.get(key)!;
    },
    add(glyph: number, x: number, y: number, scale: number, alpha: number, heat: number) {
      if (alpha <= 0.02 || count >= capacity) return;
      const i = count++ * FIELDS;
      data[i] = x; data[i + 1] = y; data[i + 2] = scale; data[i + 3] = glyph; data[i + 4] = Math.min(1, alpha); data[i + 5] = Math.min(1, heat);
    },
    end(cool: Ink, hot: Ink) {
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
      if (!count) return;
      gl.bindTexture(gl.TEXTURE_2D, sheet.texture);
      gl.uniform2f(uniform.view, canvas.width, canvas.height);
      gl.uniform2f(uniform.cell, ...sheet.cell); gl.uniform2f(uniform.sheet, ...sheet.size);
      gl.uniform1f(uniform.pad, sheet.pad); gl.uniform1f(uniform.across, ACROSS);
      gl.uniform3f(uniform.cool, ...cool); gl.uniform3f(uniform.hot, ...hot);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, data, 0, count * FIELDS);
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, count);
    },
  };
}

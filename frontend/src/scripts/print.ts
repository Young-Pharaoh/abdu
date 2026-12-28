// How text arrives, as in a terminal: commands are typed, headings are decoded from the same characters
// as the figures, and output is printed line by line. The page is complete without any of it.
import { clamp } from "./ascii";
import { onPage } from "./page";

const root = document.documentElement;
const still = matchMedia("(prefers-reduced-motion: reduce)");
// Only characters that never allow a line break, so text cannot move while it is decoded.
const CODE = [..."abdu01<>$#*+=@~x%&"];
// Next to Arabic, symbols would jump to the other side of a word. Letters stay where they are.
const LETTERS = [..."abdux"];
// Arabic letters that join in the same way and are about as wide. Trading them for each other keeps the shape of a word.
const SHAPES = ["دذرزو", "اأإآ", "لبتثنيئ", "جحخعغفقمهكطظ", "سشصض"].map((shape) => [...shape]);
const ARABIC = /\p{Script=Arabic}/u;

const pick = (from: string[]) => from[Math.floor(Math.random() * from.length)];
/** A stand-in for a character. Marks above and below letters are left alone. */
function noise(char: string) {
  if (/[\p{M}،؟]/u.test(char)) return char;
  if (ARABIC.test(char)) return pick(SHAPES.find((shape) => shape.includes(char)) ?? SHAPES[0]);
  return pick(root.dir === "rtl" ? LETTERS : CODE);
}

/** Runs `step` every 40 ms until it returns true. */
function run(step: (elapsed: number) => boolean, signal: AbortSignal) {
  const from = performance.now();
  let last = 0;
  const loop = (now: number) => {
    if (signal.aborted) return;
    if (now - last > 40) { last = now; if (step(now - from)) return; }
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
}

/** An Arabic word. Its letters change shape with their neighbors, so it stays in one piece and is covered as a whole. */
interface Word { span: HTMLElement; chars: string[]; at: number[]; done: boolean }
function word(text: string): Word {
  const span = document.createElement("span");
  span.textContent = text;
  return { span, chars: [...text], at: [], done: true };
}
/** Shows a word as far as it is decoded at `now`: each letter has its moment in `at`. */
function reveal(word: Word, now: number) {
  const done = word.at.every((at) => now > at);
  if (done && word.done) return;
  word.done = done;
  if (done) delete word.span.dataset.code;
  else word.span.dataset.code = word.chars.map((char, i) => (now > word.at[i] ? char : noise(char))).join("");
}

function decode(element: HTMLElement, signal: AbortSignal) {
  const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT), nodes: { node: Text; text: string[]; from: number }[] = [];
  let total = 0;
  while (walker.nextNode()) { const node = walker.currentNode as Text, text = [...node.data]; nodes.push({ node, text, from: total }); total += text.length; }
  const pace = Math.min(42, 620 / total), when = Array.from({ length: total }, (_, i) => 180 + i * pace + Math.random() * 260);
  if (ARABIC.test(element.textContent!)) {
    const words: Word[] = [];
    const parts = nodes.map(({ node, from }) => {
      let at = from;
      const pieces = node.data.split(/(\s+)/).filter(Boolean).map((piece) => {
        const start = at;
        at += [...piece].length;
        if (!piece.trim()) return document.createTextNode(piece);
        const part = word(piece);
        part.at = when.slice(start, at);
        words.push(part);
        return part.span;
      });
      node.replaceWith(...pieces);
      return { node, pieces };
    });
    run((elapsed) => {
      for (const part of words) reveal(part, elapsed);
      if (elapsed <= 1100) return false;
      for (const { node, pieces } of parts) { pieces[0].before(node); pieces.forEach((piece) => piece.remove()); }
      return true;
    }, signal);
    return;
  }
  run((elapsed) => {
    for (const { node, text, from } of nodes) node.data = text.map((char, i) => (char.trim() === "" || elapsed > when[from + i] ? char : noise(char))).join("");
    return elapsed > 1100;
  }, signal);
}

function type(element: HTMLElement, signal: AbortSignal) {
  const text = [...element.dataset.type!], pace = Math.min(34, 520 / text.length), line = element.parentElement!;
  // On a page that starts at the right, the line would otherwise slide as it gets longer.
  line.style.width = `${line.getBoundingClientRect().width + 0.1}px`;
  element.classList.add("typing");
  run((elapsed) => {
    const length = Math.floor(elapsed / pace);
    element.textContent = text.slice(0, length).join("");
    if (length < text.length + 6) return false;
    element.classList.remove("typing");
    line.style.width = "";
    return true;
  }, signal);
}

/** Prints the lines of a block one after another. */
function print(element: HTMLElement) {
  element.style.setProperty("--line-count", String(element.children.length));
  [...element.children].forEach((child, i) => (child as HTMLElement).style.setProperty("--n", String(i)));
  element.classList.add("printed");
}

/** A statement in code that resolves into words as it is scrolled into view. */
function cipher(element: HTMLElement, signal: AbortSignal) {
  const text = element.textContent!.trim(), copy = document.createElement("span"), plain = document.createElement("span");
  plain.className = "visually-hidden"; plain.textContent = text;
  copy.setAttribute("aria-hidden", "true");
  const letters: { span: HTMLElement; char: string; at: number; done: boolean }[] = [], words: Word[] = [];
  const when = (progress: number) => progress * 0.84 + Math.random() * 0.14;
  text.split(" ").forEach((piece, i, all) => {
    if (i) copy.append(" ");
    if (ARABIC.test(text)) {
      const part = word(piece);
      part.at = part.chars.map((_, k) => when((i + k / part.chars.length) / all.length));
      words.push(part);
      copy.append(part.span);
      return;
    }
    const group = document.createElement("span");
    group.className = "word";
    for (const char of piece) { const span = document.createElement("span"); span.textContent = char; span.className = "on"; group.append(span); letters.push({ span, char, at: 0, done: true }); }
    copy.append(group);
  });
  letters.forEach((letter, i) => { letter.at = when(i / letters.length); });
  element.replaceChildren(plain, copy);
  let waiting = 0, shown = -1;
  function update() {
    waiting = 0;
    const box = element.getBoundingClientRect();
    const progress = still.matches ? 1 : clamp((innerHeight * 0.94 - box.top) / (innerHeight * 0.42 + box.height * 0.55));
    if (progress === shown) return;
    shown = progress;
    for (const part of words) reveal(part, progress);
    for (const letter of letters) {
      const done = progress > letter.at;
      if (done && letter.done) continue;
      letter.span.textContent = done ? letter.char : noise(letter.char);
      if (done !== letter.done) { letter.done = done; letter.span.className = done ? "on" : ""; }
    }
  }
  const queue = () => { waiting ||= requestAnimationFrame(update); };
  addEventListener("scroll", queue, { signal, passive: true });
  addEventListener("resize", queue, { signal });
  still.addEventListener("change", queue, { signal });
  update();
}

onPage("main", (signal) => {
  document.querySelectorAll<HTMLElement>("[data-cipher]").forEach((element) => cipher(element, signal));
  if (still.matches) return;
  const blocks = document.querySelectorAll<HTMLElement>("[data-type], [data-decode], .print");
  const play = (element: HTMLElement) => {
    if (element.dataset.type) type(element, signal);
    else if ("decode" in element.dataset) decode(element, signal);
    else print(element);
  };
  const seen = new IntersectionObserver((entries) => entries.forEach(({ target, isIntersecting }) => {
    if (!isIntersecting) return;
    seen.unobserve(target);
    play(target as HTMLElement);
  }), { rootMargin: "0px 0px -8% 0px" });
  const begin = () => blocks.forEach((block) => {
    // Hidden only now that something is certain to show it again.
    if (block.classList.contains("print")) block.classList.add("waiting");
    seen.observe(block);
  });
  // During the opening, the page waits for the portrait to be on its way.
  if (root.classList.contains("intro")) document.addEventListener("introland", begin, { once: true, signal });
  else begin();
  signal.addEventListener("abort", () => seen.disconnect());
});

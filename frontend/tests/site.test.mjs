// Checks the built site. Run `npm run build` first.
import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const dist = fileURLToPath(new URL("../dist/", import.meta.url));
const files = readdirSync(dist, { recursive: true });
const html = files.filter((f) => f.endsWith(".html"));
const read = (f) => readFileSync(join(dist, f), "utf8");
const language = (f) => f.match(/^(es|ar)\//)?.[1] ?? "en";
const homes = ["index.html", "es/index.html", "ar/index.html"];

test("every page exists in English, Spanish and Arabic", () => {
  const pages = (lang) => html.filter((f) => f !== "404.html" && language(f) === lang).map((f) => f.replace(/^(es|ar)\//, "")).sort();
  assert.equal(pages("en").length, 4);
  assert.deepEqual(pages("es"), pages("en"));
  assert.deepEqual(pages("ar"), pages("en"));
});

test("internal links and their anchors resolve", () => {
  for (const file of html) {
    for (const [, href] of read(file).matchAll(/(?:href|src)="([/#][^"]*)"/g)) {
      const [path, hash] = href.split("#");
      const target = path === "" ? file : path.endsWith("/") ? join(path, "index.html") : path;
      assert.ok(existsSync(join(dist, target)), `${file} links to ${href}`);
      if (hash) assert.match(read(target), new RegExp(`id="${hash}"`), `${file} links to ${href}`);
    }
  }
});

test("every page has a language, a description and exactly one main heading", () => {
  for (const file of html) {
    const page = read(file);
    assert.match(page, new RegExp(`<html[^>]* lang="${language(file)}"`), file);
    assert.match(page, /<meta name="description" content="[^"]{20,}"/);
    assert.equal(page.match(/<h1[ >]/g)?.length, 1, file);
  }
});

test("only the Arabic pages run from right to left", () => {
  for (const file of html) assert.match(read(file), new RegExp(`<html[^>]* dir="${language(file) === "ar" ? "rtl" : "ltr"}"`), file);
});

test("every page links to itself in the other languages", () => {
  for (const file of html.filter((f) => f !== "404.html")) {
    const bar = read(file).match(/<header class="bar"[\s\S]*?<\/header>/)[0];
    const page = file.replace(/^(es|ar)\//, "").replace("index.html", "");
    const links = [...bar.matchAll(/<a href="([^"]+)" hreflang="(\w+)"/g)].map((m) => [m[2], m[1]]);
    const others = ["en", "es", "ar"].filter((lang) => lang !== language(file));
    assert.deepEqual(links, others.map((lang) => [lang, `${lang === "en" ? "" : `/${lang}`}/${page}`]), file);
  }
});

test("project details are in the page without JavaScript", () => {
  for (const file of homes) {
    for (const name of ["skillswap", "braillescript", "inventory", "vinyl", "hellocode", "sigprovent"]) {
      assert.match(read(file), new RegExp(`<div class="project"[^>]*id="project-${name}"[^>]*>\\s*<h3[^>]*>`));
    }
  }
});

test("the intro is decorative and only opens the home pages", () => {
  for (const file of html) {
    assert.equal(/<div id="intro" aria-hidden="true"/.test(read(file)), homes.includes(file), file);
    assert.doesNotMatch(read(file), /<html[^>]*class="[^"]*intro/, file);
  }
});

test("animations play even when the visitor prefers reduced motion", () => {
  for (const file of files.filter((f) => /\.(html|js)$/.test(f))) {
    assert.doesNotMatch(read(file), /prefers-reduced-motion/, file);
  }
  for (const file of homes) assert.match(read(file), /classList\.add\("intro"\)/, file);
});

test("every figure that a page asks for can be drawn", () => {
  const source = readFileSync(new URL("../src/scripts/figures.ts", import.meta.url), "utf8");
  const names = (list) => source.match(new RegExp(`const ${list}\\b.*?= \\{(.*)\\};`))[1];
  const known = new Set([...names("FIXED").split(",").map((name) => name.trim()), ...[...names("WORDS").matchAll(/(\w+): word/g)].map((m) => m[1])]);
  for (const file of html) {
    const wanted = [...read(file).matchAll(/data-(?:figure|shape)="([^"]+)"/g)].flatMap((m) => m[1].split(" "));
    assert.ok(wanted.length, file);
    for (const name of wanted) assert.ok(known.has(name), `${file} asks for "${name}"`);
  }
});

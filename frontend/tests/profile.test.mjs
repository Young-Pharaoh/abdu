// The site's facts must be backed by the Master Profile (docs/adr/0002).
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { projects } from "../src/data/projects.ts";
import { site } from "../src/data/site.ts";
import { ar } from "../src/i18n/ar.ts";
import { en } from "../src/i18n/en.ts";
import { es } from "../src/i18n/es.ts";

const profile = readFileSync(new URL("../../abdu-profile.md", import.meta.url), "utf8");
const sections = profile.split(/^### /m).slice(1);
const flat = (text) => text.toLowerCase();

for (const project of projects) {
  test(`${project.name} only lists tools recorded in the Master Profile`, () => {
    const section = sections.find((s) => s.startsWith(project.heading));
    assert.ok(section, `no profile section starts with "${project.heading}"`);
    for (const tool of project.stack) assert.ok(flat(section).includes(flat(tool)), `${tool} is not in the profile section`);
  });
}

test("every tool and project in the skills table is in the Master Profile", () => {
  const elsewhere = new Set(["two aws certifications", "this site", "azure app service", "geospatial visualization"]);
  for (const [, tools, where] of en.skills.rows) {
    for (const item of `${tools}, ${where}`.split(", ")) {
      assert.ok(elsewhere.has(flat(item)) || flat(profile).includes(flat(item)), `"${item}" is not in the profile`);
    }
  }
});

test("the Arabic skills table and facts list the same tools as the English ones", () => {
  // Names that are not translated: anything written in Latin letters.
  const names = (text) => text.match(/[A-Za-z][\w.]*(?: [A-Za-z][\w.]*)*/g) ?? [];
  const english = en.skills.rows.map((row) => row.slice(1).join(", ")).join(", ");
  for (const row of ar.skills.rows) for (const name of names(row.slice(1).join("، "))) assert.ok(english.includes(name), `"${name}" is not in the English table`);
  assert.deepEqual(names(ar.facts.at(-1)[1]), names(en.facts.at(-1)[1]));
});

test("contact details match the Master Profile", () => {
  assert.ok(profile.includes(site.email));
  assert.ok(profile.includes(site.github));
  assert.ok(profile.includes("linkedin.com/in/abdu-tarek") && site.linkedin.includes("linkedin.com/in/abdu-tarek"));
});

test("things being learned are not presented as skills", () => {
  const skills = en.skills.rows.map((row) => row[1]).join(", ").split(", ");
  for (const interest of ["Go", "Terraform", "Kubernetes"]) {
    for (const copy of [en, es, ar]) assert.ok(copy.me.learning.includes(interest));
    assert.ok(!skills.includes(interest));
  }
});

test("every language has the same number of entries in every list", () => {
  const shape = (value) =>
    Array.isArray(value) ? value.map(shape) : value && typeof value === "object" ? Object.fromEntries(Object.entries(value).map(([k, v]) => [k, shape(v)])) : typeof value;
  assert.deepEqual(shape(es), shape(en));
  assert.deepEqual(shape(ar), shape(en));
});

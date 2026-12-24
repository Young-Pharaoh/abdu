// Fails while something required for the public launch is missing.
import { existsSync } from "node:fs";
import { site } from "../src/data/site.ts";

const problems = [];
for (const lang of ["en", "es"]) {
  const url = site.cv[lang];
  if (!url) { problems.push(`The ${lang} CV has no URL in src/data/site.ts`); continue; }
  const response = await fetch(url, { method: "HEAD" }).catch(() => null);
  if (!response?.ok) problems.push(`The ${lang} CV does not download from ${url}`);
  else if (!response.headers.get("content-type")?.includes("pdf")) problems.push(`The ${lang} CV is not served as a PDF`);
}
if (!site.analyticsToken) problems.push("The Cloudflare Web Analytics token is not set in src/data/site.ts");
if (!existsSync(new URL("../public/og.png", import.meta.url))) problems.push("public/og.png is missing");

for (const problem of problems) console.error(`- ${problem}`);
console.log(problems.length ? "Not ready to launch." : "Ready to launch.");
process.exit(problems.length ? 1 : 0);

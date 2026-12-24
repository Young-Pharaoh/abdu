import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const code = readFileSync(new URL("../viewer-request.js", import.meta.url), "utf8");
const handler = new Function(`${code}; return handler;`)();
const run = (uri, host = "abdu.online") => handler({ request: { uri, headers: { host: { value: host } } } });
const location = (response) => [response.statusCode, response.headers?.location.value];

test("folders are served from their index.html", () => {
  assert.equal(run("/").uri, "/index.html");
  assert.equal(run("/es/projects/skillswap/").uri, "/es/projects/skillswap/index.html");
});

test("files are left alone", () => {
  assert.equal(run("/_astro/Base.abc.css").uri, "/_astro/Base.abc.css");
  assert.equal(run("/robots.txt").uri, "/robots.txt");
});

test("a missing trailing slash is added", () => {
  assert.deepEqual(location(run("/es")), [301, "/es/"]);
});

test("www goes to the main address in one step", () => {
  assert.deepEqual(location(run("/es", "www.abdu.online")), [301, "https://abdu.online/es/"]);
  assert.deepEqual(location(run("/og.png", "www.abdu.online")), [301, "https://abdu.online/og.png"]);
});

test("redirects never leave the site", () => {
  assert.deepEqual(location(run("//evil.example/x")), [301, "/evil.example/x/"]);
  assert.deepEqual(location(run("/\\evil/x")), [301, "/evil/x/"]);
});

import test from "node:test";
import assert from "node:assert/strict";
import { readFile, readdir, access } from "node:fs/promises";
import { resolvePrerenderAsset } from "../../scripts/prerender-assets.js";

test("original font families, weights and swap are preserved without duplicate font stylesheets", async () => {
  const head = (await readFile("dist/index.html", "utf8")).split("</head>")[0];
  const urls = [...head.matchAll(/<link[^>]+rel="stylesheet"[^>]+href="([^"]+)"/g)].map((match) => match[1].replaceAll("&amp;", "&"));
  const expected = "https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@500;600;700&family=Inter:wght@200;400;500;600;700&display=swap";
  assert.equal(urls.filter((url) => url.startsWith("https://fonts.googleapis.com/")).length, 0);
  const css = await readFile("src/index.css", "utf8");
  assert.equal(css.split(expected).length - 1, 1);
  assert.match(head, /rel="preconnect" href="https:\/\/fonts.googleapis.com"/);
  assert.match(head, /rel="preconnect" href="https:\/\/fonts.gstatic.com" crossorigin/);
  assert.doesNotMatch(head, /boxicons/);
  assert.match(css, /@import url/);
});

test("immutable cache rules exactly cover emitted hashed assets, never HTML, mutable files or wildcard errors", async () => {
  const rules = (await readFile("dist/_headers", "utf8")).split(/\n\s*\n/).map((block) => block.split("\n").filter((line) => line && !line.startsWith("#"))).filter((block) => block.length);
  const expected = (await readdir("dist/assets")).map((name) => `assets/${name}`).filter((name) => /^assets\/.+-[\w-]{8}\.[^/]+$/.test(name)).sort();
  assert.deepEqual(rules.map(([path]) => decodeURIComponent(path.slice(1))).sort(), expected);
  assert.equal(new Set(rules.map(([path]) => path)).size, expected.length);
  for (const [path, ...headers] of rules) {
    assert.ok(path.startsWith("/assets/") && !path.includes("*"));
    assert.deepEqual(headers.map((header) => header.trim()), ["Cache-Control: public, max-age=31536000, immutable"]);
    await access(resolvePrerenderAsset("dist", path));
  }
});

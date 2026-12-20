import test from "node:test";
import assert from "node:assert/strict";
import { readFile, readdir } from "node:fs/promises";
import { calculateAge } from "../../src/data/age.js";
import { publicRoutes, htmlFile } from "../../src/seo/routes.js";

test("dog ages preserve whole-year/month wording across birthday boundaries", () => {
  assert.equal(calculateAge("2022-12-18", "2026-12-17"), "3 years 11 months");
  assert.equal(calculateAge("2022-12-18", "2026-12-18"), "4 years");
  assert.equal(calculateAge("2026-02-26", "2026-03-25"), "Less than 1 month");
  assert.equal(calculateAge("2026-02-26", "2026-03-26"), "1 month");
  assert.equal(calculateAge("2026-02-26", "2027-02-25"), "11 months");
  assert.equal(calculateAge("2026-02-26", "2027-02-26"), "1 year");
  assert.equal(calculateAge(null, "2026-12-18"), null);
});

test("all inventory content pages and the reusable 404 are complete, non-streaming HTML", async () => {
  const days = new Set();
  for (const filename of [...publicRoutes.map(htmlFile), "404.html"]) {
    const html = await readFile(`dist/${filename}`, "utf8");
    assert.match(html, /<div id="root" data-prerendered="true">/, filename);
    assert.equal((html.match(/<h1(?:\s|>)/g) ?? []).length, 1, filename);
    assert.equal((html.match(/<main(?:\s|>)/g) ?? []).length, 1, filename);
    assert.doesNotMatch(html, /route-loading|<!--\$!-->|<script[^>]*>\$RC|\/src\/assets\//, filename);
    assert.equal((html.match(/<title>/g) ?? []).length, 1, filename);
    assert.equal((html.match(/name="description"/g) ?? []).length, 1, filename);
    assert.equal((html.match(/id="prerender-state"/g) ?? []).length, 1, filename);
    const state = html.match(/<script id="prerender-state" type="application\/json">(.*?)<\/script>/)[1];
    const { day } = JSON.parse(state);
    assert.match(day, /^\d{4}-\d{2}-\d{2}$/);
    days.add(day);
    assert.equal((html.match(/data-netlify="true"/g) ?? []).length, 1, filename);
    assert.ok(html.indexOf('data-netlify="true"') < html.indexOf('<div id="root"'), filename);
    assert.doesNotMatch(html, /<script[^>]+(?:googletagmanager|google-analytics)/, filename);
    assert.doesNotMatch(html, /(?:accepted|rejected).*cda-cookie-consent/, filename);
  }
  assert.equal(days.size, 1, "Every file must use one build-wide calendar snapshot");
});

test("the publish output excludes all temporary server-rendering bundles", async () => {
  const root = await readdir("dist");
  assert.ok(!root.some((file) => file.includes("server") || file.includes("prerender-")));
  const assets = await readdir("dist/assets");
  assert.ok(!assets.some((file) => file.startsWith("entry-server")));
});

import test from "node:test";
import assert from "node:assert/strict";
import { readFile, readdir } from "node:fs/promises";
import { validatePrerenderAssets } from "../../scripts/prerender-assets.js";
import { publicRoutes, htmlFile, routeMetadata, notFoundMetadata } from "../../src/seo/routes.js";
import { artworkRecords } from "../../src/data/artworkRecords.js";
import { escapeMarkup, replaceHead, renderRedirects, renderSitemap, routingRules } from "../../scripts/seo-build.js";

test("inventory contains every intended base page and each artwork exactly once", () => {
  const basePages = ["/", "/our-boxers", "/litters", "/puppies", "/gallery", "/about", "/boxer-art", "/contact", "/privacy-policy"];
  const expected = [...basePages, ...artworkRecords.map((artwork) => `/boxer-art/${artwork.slug}`)];
  assert.ok(artworkRecords.length > 0, "Artwork collection must not disappear");
  assert.deepEqual(publicRoutes.map((route) => route.path).sort(), expected.sort());
  assert.deepEqual(publicRoutes.filter((route) => route.page === "ArtworkDetail").map((route) => route.path).sort(), artworkRecords.map((artwork) => `/boxer-art/${artwork.slug}`).sort());
  for (const key of ["path", "canonical", "title", "description"]) {
    assert.ok(publicRoutes.every((route) => typeof route[key] === "string" && route[key].length > 0), key);
    assert.equal(new Set(publicRoutes.map((route) => route[key])).size, expected.length, key);
  }
  for (const artwork of artworkRecords) {
    const route = routeMetadata(`/boxer-art/${artwork.slug}`);
    assert.equal(route.description, artwork.shortDescription);
    assert.equal(route.image, artwork.image);
    assert.equal(route.imageAlt, artwork.alt);
  }
  assert.equal(routeMetadata("/contact/"), routeMetadata("/contact"));
  assert.equal(routeMetadata("/boxer-art/unknown"), notFoundMetadata);
  assert.equal(routeMetadata("/unknown"), notFoundMetadata);
});

test("metadata escaping is safe and a missing head marker fails the build", () => {
  assert.equal(escapeMarkup('A & <B> "x" \'y\''), "A &amp; &lt;B&gt; &quot;x&quot; &#39;y&#39;");
  assert.throws(() => replaceHead("<head></head>", publicRoutes[0]), /Missing SEO head markers/);
  const html = replaceHead("<!-- seo-head:start --><!-- seo-head:end -->", {
    ...publicRoutes[0], title: '</title><script>alert("x")</script>',
  });
  assert.ok(!html.includes("<script>"));
});

test("generated sitemap and host rules are deterministic and never use a wildcard 200", async () => {
  assert.equal(await readFile("dist/sitemap.xml", "utf8"), renderSitemap());
  assert.equal(await readFile("dist/_redirects", "utf8"), renderRedirects());
  assert.equal(routingRules().filter((rule) => rule.from === "/*" && rule.status === 200).length, 0);
  assert.deepEqual(routingRules().at(-1), { from: "/*", to: "/404.html", status: 404, force: false });
  assert.match(await readFile("dist/robots.txt", "utf8"), /Sitemap: https:\/\/casa-di-andrey.com\/sitemap.xml/);
});

test("all built pages retain React root, assets and Netlify form detection", async () => {
  for (const filename of [...publicRoutes.map(htmlFile), "404.html"]) {
    const html = await readFile(`dist/${filename}`, "utf8");
    assert.match(html, /<div id="root" data-prerendered="true">/, filename);
    assert.match(html, /<main[^>]*>[\s\S]*<h1/, filename);
    assert.doesNotMatch(html, /application\/ld\+json|hydrateRoot/, filename);
    assert.match(html, /data-netlify="true"/, filename);
    for (const field of ["form-name", "name", "email", "phone", "message", "bot-field"]) {
      assert.ok(html.includes(`name="${field}"`), `${filename}: ${field}`);
    }
    await validatePrerenderAssets(html, "dist");
  }
});


test("a clean build contains exactly the inventory HTML files and shared 404", async () => {
  const actual = (await readdir("dist", { recursive: true })).filter((file) => file.endsWith(".html")).sort();
  assert.deepEqual(actual, [...publicRoutes.map(htmlFile), "404.html"].sort());
});

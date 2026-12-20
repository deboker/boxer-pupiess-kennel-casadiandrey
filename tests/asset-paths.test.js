import test from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, mkdir, writeFile, rm, symlink } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { publicAssetUrl, resolvePrerenderAsset, validatePrerenderAssets } from "../scripts/prerender-assets.js";

async function fixture(run) {
  const directory = await mkdtemp(join(tmpdir(), "casa-asset-paths-"));
  await mkdir(join(directory, "assets"));
  try { await run(directory); } finally { await rm(directory, { recursive: true, force: true }); }
}

test("encoded spaces and curly apostrophes resolve to the owner's real filename", async () => {
  await fixture(async (directory) => {
    const name = "Elysia Nova’s Delicate Gold Necklace.webp";
    const file = join(directory, "assets", name);
    await writeFile(file, "fixture");
    const url = `/assets/${encodeURIComponent(name)}`;
    assert.equal(resolvePrerenderAsset(directory, url), file);
    await validatePrerenderAssets(`<img src="${url}">`, directory);
  });
});

test("encoded delimiters stay in filenames while URL queries and fragments are removed", async () => {
  await fixture(async (directory) => {
    const name = "Mum & Dad's 50% #1?.webp";
    await writeFile(join(directory, "assets", name), "fixture");
    const url = `/assets/${encodeURIComponent(name)}?width=800&amp;v=2#preview`;
    assert.equal(resolvePrerenderAsset(directory, url), join(directory, "assets", name));
    await validatePrerenderAssets(`<video poster="${url}"></video>`, directory);
  });
});

test("URL percent escapes and HTML entities are each decoded exactly once", async () => {
  await fixture(async (directory) => {
    await writeFile(join(directory, "assets", "Literal%20name.webp"), "fixture");
    await writeFile(join(directory, "assets", "Alpha&amp;Beta.webp"), "fixture");
    await writeFile(join(directory, "assets", "A & B's.webp"), "fixture");
    await validatePrerenderAssets('<img src="/assets/Literal%2520name.webp"><img src="/assets/Alpha&amp;amp;Beta.webp"><img src="/assets/A &#x26; B&#39;s.webp">', directory);
    assert.equal(resolvePrerenderAsset(directory, "/assets/Literal%2520name.webp"), join(directory, "assets", "Literal%20name.webp"));
  });
});

test("invalid encodings, separators and traversal cannot escape the assets directory", () => {
  for (const url of ["/assets/bad%ZZ.webp", "/assets/%00.webp", "/assets/%5csecret.webp", "/assets/../secret.webp", "/assets/%2e%2e/secret.webp", "/assets/..%2fsecret.webp", "/assets/../../assets-other/secret.webp", "/other/file.webp", "//example.com/assets/image.webp"]) {
    assert.throws(() => resolvePrerenderAsset(resolve("dist"), url), undefined, url);
  }
});

test("validation covers src, href and poster, ignores non-asset URLs, and fails on missing files", async () => {
  await fixture(async (directory) => {
    for (const name of ["photo.webp", "style.css", "poster.webp"]) await writeFile(join(directory, "assets", name), "fixture");
    await validatePrerenderAssets('<img src="/assets/photo.webp"><link href="/assets/style.css?v=1"><video poster="/assets/poster.webp"><img src="/public.webp"><a href="https://example.com/">link</a><span data-src="/assets/not-a-real-attribute.webp"></span>', directory);
    for (const attribute of ["src", "href", "poster"]) await assert.rejects(validatePrerenderAssets(`<img ${attribute}="/assets/missing.webp">`, directory), /ENOENT/);
    await assert.rejects(validatePrerenderAssets('<img src="/assets/">', directory), /escapes assets directory/);
  });
});

test("real filesystem containment rejects asset symlinks pointing outside the asset directory", { skip: process.platform === "win32" }, async () => {
  await fixture(async (directory) => {
    await writeFile(join(directory, "outside.webp"), "fixture");
    await symlink(join(directory, "outside.webp"), join(directory, "assets", "link.webp"));
    await assert.rejects(validatePrerenderAssets('<img src="/assets/link.webp">', directory), /Invalid prerender asset file/);
  });
});


test("metadata asset URLs encode filesystem percent signs and delimiters exactly once", () => {
  const fileName = "assets/Future Boxer’s 100% #1?.webp";
  const url = publicAssetUrl(fileName);
  assert.equal(url, "/assets/Future%20Boxer%E2%80%99s%20100%25%20%231%3F.webp");
  assert.equal(new URL(url, "https://casa-di-andrey.com").pathname, url);
  assert.equal(resolvePrerenderAsset("dist", url), resolve("dist", fileName));
});

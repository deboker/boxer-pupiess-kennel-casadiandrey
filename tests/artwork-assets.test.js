import test from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, mkdir, writeFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { build } from "vite";
import { publicAssetUrl } from "../scripts/prerender-assets.js";
import artworkAssetsPlugin, { ARTWORK_IMAGES_MODULE } from "../scripts/artwork-assets-plugin.js";

test("a future artwork record and image build their URL binding without a manual import map", async () => {
  const root = await mkdtemp(join(tmpdir(), "casa-artwork-binding-"));
  try {
    await mkdir(join(root, "src/assets"), { recursive: true });
    const name = "Future Boxer’s Portrait 100%.webp";
    const bytes = Buffer.from("future-artwork-fixture");
    await writeFile(join(root, "src/assets", name), bytes);
    await writeFile(join(root, "src/assets/unregistered.webp"), "not registered");
    const entry = join(root, "entry.js");
    await writeFile(entry, `export { default } from ${JSON.stringify(ARTWORK_IMAGES_MODULE)};`);
    const result = await build({ configFile: false, root, logLevel: "silent", plugins: [artworkAssetsPlugin([{ image: name }])],
      build: { write: false, rolldownOptions: { input: entry, preserveEntrySignatures: "strict" } } });
    const chunk = result.output.find((output) => output.type === "chunk" && output.isEntry);
    const { default: images } = await import(`data:text/javascript;base64,${Buffer.from(chunk.code).toString("base64")}`);
    const asset = result.output.find((output) => output.type === "asset");
    assert.deepEqual(Object.keys(images), [name]);
    assert.equal(decodeURIComponent(images[name]), `/${asset.fileName}`);
    assert.equal(images[name], publicAssetUrl(asset.fileName));
    assert.deepEqual(Buffer.from(asset.source), bytes);
    assert.equal(result.output.filter((output) => output.type === "asset").length, 1);
  } finally { await rm(root, { recursive: true, force: true }); }
});

import { build } from "vite";
import react from "@vitejs/plugin-react";
import { mkdtemp, readFile, writeFile, rm } from "node:fs/promises";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import artworkAssetsPlugin from "./artwork-assets-plugin.js";
import { validatePrerenderAssets } from "./prerender-assets.js";
import { publicRoutes, htmlFile } from "../src/seo/routes.js";

await build({ build: { emptyOutDir: true } }); // Phase 3A remains the owner of heads, sitemap and routing.
// Keep server-only bundles outside the publish directory and remove after use.
const temporary = await mkdtemp(resolve("node_modules/.casa-prerender-"));
try {
  await build({
    configFile: false,
    plugins: [react(), artworkAssetsPlugin()],
    // The installed icon package exposes directory imports that native Node ESM
    // cannot resolve. Bundle it for build-time rendering; leave React external.
    ssr: { noExternal: ["react-icons"] },
    logLevel: "warn",
    build: { ssr: "src/entry-server.jsx", outDir: temporary, copyPublicDir: false, ssrEmitAssets: true, reportCompressedSize: false },
  });
  const { render } = await import(pathToFileURL(resolve(temporary, "entry-server.js")));
  const day = new Date().toISOString().slice(0, 10);
  const prototype = ["/", "/contact", "/boxer-art/the-noble-presence"];
  const routes = process.argv.includes("--prototype") ? publicRoutes.filter((route) => prototype.includes(route.path)) : publicRoutes;
  for (const route of [...routes, { path: "/__prerender-not-found", file: "404.html" }]) {
    const file = resolve("dist", route.file ?? htmlFile(route));
    const template = await readFile(file, "utf8");
    const content = await render(route.path, day);
    if (!content.includes('<main') || !content.includes('<h1')) throw new Error(`Missing meaningful content: ${route.path}`);
    if (content.includes('<!--$!-->') || content.includes('route-loading')) throw new Error(`Unresolved Suspense boundary: ${route.path}`);
    // Fail rather than publish server HTML pointing to an unbuilt source asset.
    await validatePrerenderAssets(content, resolve("dist"));
    if (/\/(?:src|node_modules)\//.test(content)) throw new Error(`Unbuilt asset URL: ${route.path}`);
    const state = JSON.stringify({ day }).replaceAll("<", "\\u003c");
    const html = template.replace('<div id="root"></div>', () => `<div id="root" data-prerendered="true">${content}</div>\n    <script id="prerender-state" type="application/json">${state}</script>`);
    if (html === template) throw new Error(`Missing empty root: ${route.path}`);
    await writeFile(file, html);
  }
  console.log(`Prerendered ${routes.length} public pages and 404 using existing React components; snapshot ${day}.`);
} finally {
  await rm(temporary, { recursive: true, force: true });
}

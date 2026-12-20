import { readFile, writeFile, mkdir, stat } from "node:fs/promises";
import { resolve, dirname, sep } from "node:path";
import { publicAssetUrl } from "./prerender-assets.js";
import { publicRoutes, notFoundMetadata, htmlFile } from "../src/seo/routes.js";
import { replaceHead, renderRedirects, renderSitemap, routingRules } from "./seo-build.js";

export default function seoPlugin() {
  let config;
  let imageReferences;
  let imagePaths;
  let immutableAssets;
  return {
    name: "casa-route-heads",
    configResolved(resolved) { config = resolved; },
    transformIndexHtml(html) { return replaceHead(html, publicRoutes[0]); },
    async buildStart() {
      if (config.command !== "build") return;
      imageReferences = new Map();
      for (const route of publicRoutes.filter((route) => route.page === "ArtworkDetail")) {
        const assetPath = resolve(config.root, "src/assets", route.image);
        this.addWatchFile(assetPath);
        const source = await readFile(assetPath);
        imageReferences.set(route.path, this.emitFile({ type: "asset", name: route.image, source }));
      }
    },
    generateBundle(_options, bundle) {
      // Exact emitted content-hashed paths only: HTML, errors and mutable public
      // files must not inherit immutable caching from a broad /assets/* rule.
      immutableAssets = Object.keys(bundle).filter((file) => /^assets\/.+-[\w-]{8}\.[^/]+$/.test(file)).sort();
      imagePaths = new Map([...imageReferences].map(([path, reference]) => [path, publicAssetUrl(this.getFileName(reference))]));
    },
    async closeBundle() {
      if (config.command !== "build" || !imagePaths) return;
      const output = resolve(config.root, config.build.outDir);
      const template = await readFile(resolve(output, "index.html"), "utf8");
      for (const route of publicRoutes) {
        const destination = resolve(output, htmlFile(route));
        await mkdir(dirname(destination), { recursive: true });
        await writeFile(destination, replaceHead(template, route, imagePaths.get(route.path)));
      }
      await writeFile(resolve(output, "404.html"), replaceHead(template, notFoundMetadata));
      await writeFile(resolve(output, "sitemap.xml"), renderSitemap());
      await writeFile(resolve(output, "_redirects"), renderRedirects());
      await writeFile(resolve(output, "_headers"), "# Generated for emitted content-hashed assets only.\n" + immutableAssets.map((file) => `${publicAssetUrl(file)}\n  Cache-Control: public, max-age=31536000, immutable`).join("\n\n") + "\n");
      config.logger.info(`SEO: generated ${publicRoutes.length} route heads, sitemap, redirects and noindex 404 metadata shell.`);
    },
    // Local preview model only, NOT a Netlify emulator or deployment validation.
    // Vite's normal SPA fallback otherwise masks missing-page/asset failures.
    configurePreviewServer(server) {
      const output = resolve(config.root, config.build.outDir);
      server.middlewares.use(async (request, response, next) => {
        if (!["GET", "HEAD"].includes(request.method)) return next();
        try {
          const url = new URL(request.url, "http://localhost");
          const pathname = decodeURIComponent(url.pathname);
          const exact = routingRules().find((rule) => rule.from === pathname);
          let rule = exact;
          if (!rule) {
            const file = resolve(output, `.${pathname}`);
            if (file.startsWith(`${output}${sep}`) && (await stat(file).catch(() => null))?.isFile()) return next();
            rule = routingRules().at(-1);
          }
          if (rule.status === 301) {
            response.writeHead(301, { Location: rule.to + url.search });
            response.end();
            return;
          }
          const html = await readFile(resolve(output, `.${rule.to}`));
          response.writeHead(rule.status, { "Content-Type": "text/html; charset=utf-8" });
          response.end(request.method === "HEAD" ? undefined : html);
        } catch (error) { next(error); }
      });
    },
  };
}

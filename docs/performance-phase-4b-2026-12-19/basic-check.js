import { chromium } from "@playwright/test";
import { preview } from "vite";
import { writeFile } from "node:fs/promises";

// Small unthrottled smoke sample, not Lighthouse, field CWV or an INP test.
const server = await preview({ preview: { host: "127.0.0.1", port: 4179, strictPort: true } });
const browser = await chromium.launch();
const results = [];
try {
  for (const path of ["/", "/contact", "/boxer-art/the-noble-presence", "/puppies"]) {
    const context = await browser.newContext({ viewport: { width: 390, height: 844 } });
    await context.route("**/*", (route) => /google-analytics|googletagmanager/.test(route.request().url()) || route.request().method() === "POST" ? route.abort() : route.continue());
    const page = await context.newPage();
    const errors = [];
    page.on("pageerror", (error) => errors.push(error.message));
    page.on("console", (message) => { if (message.type() === "error") errors.push(message.text()); });
    await page.goto(`http://127.0.0.1:4179${path}`);
    await page.waitForLoadState("networkidle");
    await page.evaluate(() => document.fonts.ready);
    results.push({ path, errors, metrics: await page.evaluate(() => {
      const navigation = performance.getEntriesByType("navigation")[0];
      return { domContentLoadedMs: navigation.domContentLoadedEventEnd, loadMs: navigation.loadEventEnd,
        paints: performance.getEntriesByType("paint").map(({ name, startTime }) => ({ name, ms: startTime })),
        resourceCount: performance.getEntriesByType("resource").length,
        horizontalOverflow: document.documentElement.scrollWidth > innerWidth };
    }) });
    await context.close();
  }
  await writeFile("docs/performance-phase-4b-2026-12-19/basic-check.json", JSON.stringify({ measuredAt: new Date().toISOString(), throttling: "none; local smoke sample only", results }, null, 2));
  console.log(JSON.stringify(results, null, 2));
  if (results.some(({ errors, metrics }) => errors.length || metrics.horizontalOverflow)) throw new Error("Smoke verification failed");
} finally { await browser.close(); await new Promise((resolve) => server.httpServer.close(resolve)); }

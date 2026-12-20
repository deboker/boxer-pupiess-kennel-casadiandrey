/* global console, process */
// Diagnostic only: the complete build failed. These two routes were fully
// prerendered before that failure; this does not validate the publish directory.
import { preview } from "vite";
import { chromium } from "@playwright/test";
import { spawn } from "node:child_process";
import { readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
const directory = resolve("docs/performance-audit-2026-12-18");
const server = await preview({ preview: { host: "127.0.0.1", port: 4178, strictPort: true } });
const results = [];
try {
  for (const [name, path] of [["home", "/"], ["puppies", "/puppies"]]) {
    const html = await readFile(`dist/${name === "home" ? "index" : "puppies"}.html`, "utf8");
    if (!html.includes('data-prerendered="true"')) throw new Error(`Incomplete route: ${name}`);
    const url = `http://127.0.0.1:4178${path}`;
    console.log(`Starting partial-build diagnostic: ${url}`);
    const args = ["exec", "--yes", "--package=lighthouse@12.8.2", "--", "lighthouse", url,
      `--config-path=${directory}/lighthouse-config.json`, "--output=json", `--output-path=${directory}/partial-local-${name}.json`,
      "--chrome-flags=--headless --no-sandbox --disable-gpu", "--quiet", "--no-enable-error-reporting"];
    const code = await new Promise((resolve) => { const child = spawn("npm", args, { env: { ...process.env, CHROME_PATH: chromium.executablePath() }, stdio: "inherit" }); child.on("error", () => resolve(-1)); child.on("close", resolve); });
    if (code !== 0) { results.push({ name, error: `Exit ${code}` }); continue; }
    const report = JSON.parse(await readFile(`${directory}/partial-local-${name}.json`, "utf8"));
    const metrics = Object.fromEntries(["first-contentful-paint", "largest-contentful-paint", "speed-index", "total-blocking-time", "cumulative-layout-shift", "server-response-time", "total-byte-weight"].map((key) => [key, report.audits[key].numericValue]));
    const result = { name, url, provenance: "Fully rendered route from FAILED partial build; not a production build", fetchTime: report.fetchTime, score: report.categories.performance.score, modeledTTFB: report.audits.metrics.details.items[0].timeToFirstByte, metrics, warnings: report.runWarnings, runtimeError: report.runtimeError };
    results.push(result); await writeFile(`${directory}/partial-local-summary.json`, JSON.stringify(results, null, 2)); console.log(JSON.stringify(result));
  }
} finally { await new Promise((resolve) => server.httpServer.close(resolve)); }

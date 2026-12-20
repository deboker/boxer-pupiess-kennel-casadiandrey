/* global console, process, window, document, performance, PerformanceObserver, structuredClone */
// Audit evidence harness: reads source/output and writes reports only. No builds,
// application edits, form submissions, consent acceptance or deployment actions.
import { chromium } from "@playwright/test";
import { spawn } from "node:child_process";
import { readFile, writeFile, readdir, stat } from "node:fs/promises";
import { resolve } from "node:path";
import { gzipSync, brotliCompressSync } from "node:zlib";
import os from "node:os";

const directory = resolve("docs/performance-audit-2026-12-18");
const write = (name, data) => writeFile(`${directory}/${name}`, JSON.stringify(data, null, 2));
const summary = [];
for (const [name, url] of [["home", "https://casa-di-andrey.com/"], ["puppies", "https://casa-di-andrey.com/puppies"]]) {
  console.log(`Starting one cold mobile Lighthouse run: ${name}`);
  const args = ["exec", "--yes", "--package=lighthouse@12.8.2", "--", "lighthouse", url,
    `--config-path=${directory}/lighthouse-config.json`, "--output=json", `--output-path=${directory}/live-${name}.json`,
    "--chrome-flags=--headless --no-sandbox --disable-gpu", "--quiet", "--no-enable-error-reporting"];
  const code = await new Promise((resolve) => {
    const child = spawn("npm", args, { env: { ...process.env, CHROME_PATH: chromium.executablePath() }, stdio: "inherit" });
    child.on("error", () => resolve(-1)); child.on("close", resolve);
  });
  if (code !== 0) { summary.push({ name, url, error: `CLI exit ${code}` }); continue; }
  const result = JSON.parse(await readFile(`${directory}/live-${name}.json`, "utf8"));
  const metrics = Object.fromEntries(["first-contentful-paint", "largest-contentful-paint", "speed-index", "total-blocking-time", "cumulative-layout-shift", "server-response-time", "interactive", "total-byte-weight"]
    .filter((key) => result.audits[key]).map((key) => [key, { value: result.audits[key].numericValue, display: result.audits[key].displayValue }]));
  const entry = { name, url, finalUrl: result.finalDisplayedUrl ?? result.finalUrl, fetchTime: result.fetchTime, lighthouseVersion: result.lighthouseVersion,
    score: result.categories.performance.score, metrics, warnings: result.runWarnings, runtimeError: result.runtimeError, settings: result.configSettings };
  summary.push(entry); await write("lighthouse-summary.json", summary);
  console.log(JSON.stringify({ name, score: entry.score, metrics, warnings: entry.warnings }));
}

// One bounded gallery visit for resource/interaction/memory diagnostics. Applied
// CPU slowdown only; no network throttling here (not comparable to LH simulation).
const browser = await chromium.launch();
try {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  const page = await context.newPage();
  const cdp = await context.newCDPSession(page);
  await cdp.send("Network.enable");
  await cdp.send("Network.setCacheDisabled", { cacheDisabled: true });
  await cdp.send("Network.setBlockedURLs", { urls: ["*google-analytics.com/*", "*googletagmanager.com/*"] });
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
  const resources = new Map();
  cdp.on("Network.responseReceived", ({ requestId, type, response }) => resources.set(requestId, { url: response.url, type, mimeType: response.mimeType, status: response.status, protocol: response.protocol, headers: response.headers }));
  cdp.on("Network.loadingFinished", ({ requestId, encodedDataLength }) => { if (resources.has(requestId)) resources.get(requestId).transferredBytes = encodedDataLength; });
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.addInitScript(() => {
    window.__audit = { lcp: [], shifts: [], events: [], longTasks: [] };
    for (const [type, key] of [["largest-contentful-paint", "lcp"], ["layout-shift", "shifts"], ["event", "events"], ["longtask", "longTasks"]]) {
      try { new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) window.__audit[key].push({ start: entry.startTime, duration: entry.duration, value: entry.value, recentInput: entry.hadRecentInput, interactionId: entry.interactionId, name: entry.name, element: entry.element?.tagName, url: entry.url });
      }).observe({ type, buffered: true, ...(type === "event" ? { durationThreshold: 16 } : {}) }); } catch { /* unsupported entry types are disclosed */ }
    }
  });
  const started = Date.now();
  await page.goto("https://casa-di-andrey.com/gallery", { waitUntil: "domcontentloaded", timeout: 30000 });
  await page.locator("main h1").waitFor({ timeout: 15000 });
  await page.waitForTimeout(3000);
  const initial = await page.evaluate(() => ({
    navigation: performance.getEntriesByType("navigation").map((entry) => entry.toJSON()),
    paints: performance.getEntriesByType("paint").map((entry) => entry.toJSON()),
    observers: structuredClone(window.__audit),
    images: [...document.querySelectorAll("main img")].map((image) => ({ src: image.currentSrc || image.src, natural: [image.naturalWidth, image.naturalHeight], displayed: [image.clientWidth, image.clientHeight], loading: image.loading, srcset: image.srcset, sizes: image.sizes })),
    videos: [...document.querySelectorAll("video")].map((video) => ({ src: video.currentSrc || video.src, preload: video.preload, readyState: video.readyState, poster: video.poster })),
    fonts: [...document.fonts].map((font) => ({ family: font.family, weight: font.weight, status: font.status })),
    prerendered: document.querySelector("#root")?.dataset.prerendered ?? false,
  }));
  await cdp.send("HeapProfiler.collectGarbage");
  const before = await cdp.send("Runtime.getHeapUsage");
  const actions = [];
  for (let cycle = 0; cycle < 3; cycle++) {
    const opener = page.locator(".media-grid__button").first();
    await opener.click(); await page.getByRole("dialog").waitFor();
    actions.push("open first gallery lightbox");
    await page.getByRole("button", { name: "Close image", exact: true }).click();
    actions.push("close lightbox");
  }
  await page.waitForTimeout(300);
  await cdp.send("HeapProfiler.collectGarbage");
  const after = await cdp.send("Runtime.getHeapUsage");
  const observed = await page.evaluate(() => ({ observers: window.__audit, domNodes: document.getElementsByTagName("*").length, dialogs: document.querySelectorAll("dialog").length }));
  await write("live-gallery-probe.json", { timestamp: new Date().toISOString(), browser: browser.version(), node: process.version,
    hardware: { cpu: os.cpus()[0]?.model, logicalCpus: os.cpus().length, memoryGiB: os.totalmem() / 2 ** 30, os: `${os.platform()} ${os.release()}` },
    settings: { viewport: [390, 844], dpr: 2, mobile: true, cpuSlowdown: 4, network: "unthrottled host connection", cache: "disabled", consent: "unset", blocked: ["google-analytics.com", "googletagmanager.com"], eventThresholdMs: 16 },
    elapsedMs: Date.now() - started, initial, observed, actions, heapAfterForcedGC: { before, after }, resources: [...resources.values()], errors });
  console.log("Saved bounded gallery probe.");
  await context.close();
} finally { await browser.close(); }

const assets = [];
for (const name of await readdir("dist/assets")) {
  const path = `dist/assets/${name}`; const size = (await stat(path)).size;
  const entry = { name, bytes: size };
  if (/\.(js|css)$/.test(name)) { const data = await readFile(path); entry.gzip = gzipSync(data).length; entry.brotli = brotliCompressSync(data).length; }
  assets.push(entry);
}
await write("intermediate-client-assets.json", { provenance: "Client compilation succeeded but full prerender build FAILED; these are intermediate asset sizes, not a complete deployable build", assets: assets.sort((a, b) => b.bytes - a.bytes) });
console.log("Saved intermediate client asset inventory. No local navigation benchmark was run.");

import { preview } from "vite";
import { chromium } from "@playwright/test";
import { spawn } from "node:child_process";
import { readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import os from "node:os";

const phase = process.argv[2];
if (!/^(before|after|attempt-[a-z0-9-]+)$/.test(phase)) throw new Error("Usage: node docs/performance-phase-4b-2026-12-19/measure.js before|after");
const runCount = Number(process.argv[3] ?? 3);
if (![1, 3].includes(runCount)) throw new Error("Use one diagnostic run or three comparison runs");
const directory = resolve("docs/performance-phase-4b-2026-12-19");
const html = await readFile("dist/index.html", "utf8");
if (!html.includes('data-prerendered="true"')) throw new Error("A complete prerendered production build is required");
const server = await preview({ preview: { host: "127.0.0.1", port: 4178, strictPort: true } });
const runs = [];
try {
  for (let i = 1; i <= runCount; i++) {
    console.log(`${phase}: cold Homepage run ${i}/${runCount}`);
    const args = ["exec", "--yes", "--package=lighthouse@12.8.2", "--", "lighthouse", "http://127.0.0.1:4178/",
      `--config-path=${directory}/lighthouse-config.json`, "--output=json", `--output-path=${directory}/${phase}-home-${i}.json`,
      "--chrome-flags=--headless --no-sandbox --disable-gpu", "--quiet", "--no-enable-error-reporting"];
    const code = await new Promise((resolve) => { const child = spawn("npm", args, { env: { ...process.env, CHROME_PATH: chromium.executablePath() }, stdio: "inherit" }); child.on("error", () => resolve(-1)); child.on("close", resolve); });
    if (code !== 0) throw new Error(`Lighthouse run ${i} exited ${code}`);
    const report = JSON.parse(await readFile(`${directory}/${phase}-home-${i}.json`, "utf8"));
    if (report.runtimeError) throw new Error(JSON.stringify(report.runtimeError));
    const metrics = Object.fromEntries(["first-contentful-paint", "largest-contentful-paint", "speed-index", "total-blocking-time", "cumulative-layout-shift", "server-response-time", "total-byte-weight"].map((key) => [key, report.audits[key].numericValue]));
    const run = { run: i, fetchTime: report.fetchTime, score: report.categories.performance.score * 100, metrics, warnings: report.runWarnings,
      lcp: report.audits['largest-contentful-paint-element']?.details, lighthouseVersion: report.lighthouseVersion };
    runs.push(run); console.log(JSON.stringify({ run: i, score: run.score, metrics }));
    await writeFile(`${directory}/${phase}-summary.json`, JSON.stringify({ phase, host: { cpu: os.cpus()[0].model, cores: os.cpus().length, memoryGiB: os.totalmem() / 2 ** 30, node: process.version }, runs }, null, 2));
  }
  const median = (values) => values.toSorted((a, b) => a - b)[Math.floor(values.length / 2)];
  const medians = { score: median(runs.map((run) => run.score)), ...Object.fromEntries(Object.keys(runs[0].metrics).map((key) => [key, median(runs.map((run) => run.metrics[key]))])) };
  await writeFile(`${directory}/${phase}-medians.json`, JSON.stringify(medians, null, 2)); console.log('MEDIANS', JSON.stringify(medians));
} finally { await new Promise((resolve) => server.httpServer.close(resolve)); }

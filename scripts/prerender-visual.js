import { chromium } from "@playwright/test";
import { preview } from "vite";
import { mkdir, writeFile, readFile } from "node:fs/promises";

const phase = process.argv[2];
if (!["before", "after"].includes(phase)) throw new Error("Usage: node scripts/prerender-visual.js before|after");
const directory = process.argv[3] ?? "node_modules/.cache/casa-prerender-visual";
await mkdir(directory, { recursive: true });
const server = await preview({ preview: { host: "127.0.0.1", port: 4177, strictPort: true } });
const browser = await chromium.launch();
try {
  const results = [];
  for (const [name, path] of [["home", "/"], ["contact", "/contact"], ["artwork", "/boxer-art/the-noble-presence"], ["not-found", "/missing-page"]]) {
    for (const viewport of [{ width: 1280, height: 900 }, { width: 390, height: 844 }]) {
      const context = await browser.newContext({ viewport, reducedMotion: "reduce" });
      await context.route("**/*", (route) => /google-analytics|googletagmanager/.test(route.request().url()) || route.request().method() === "POST" ? route.abort() : route.continue());
      const page = await context.newPage();
      await page.goto(`http://127.0.0.1:4177${path}`);
      await page.locator("main h1").waitFor();
      await page.waitForLoadState("networkidle");
      await page.addStyleTag({ content: "*,*::before,*::after{animation:none!important;transition:none!important;caret-color:transparent!important}.reveal-on-scroll{opacity:1!important;transform:none!important}" });
      await page.evaluate(async () => {
        document.querySelectorAll('img[loading="lazy"]').forEach((image) => image.loading = "eager");
        await document.fonts.ready;
        await Promise.all([...document.images].map((image) => image.decode().catch(() => {})));
      });
      // Lottie SVGs are time-varying; mask their 20px frames only.
      const file = `${name}-${viewport.width}`;
      await page.screenshot({ path: `${directory}/${file}-${phase}.png`, fullPage: true, animations: "disabled", mask: [page.locator(".social-links svg")] });
      const geometry = await page.locator("main").evaluate((main) => ({ text: main.innerText, height: main.getBoundingClientRect().height, width: main.getBoundingClientRect().width }));
      let comparison;
      if (phase === "after") {
        const before = await readFile(`${directory}/${file}-before.png`);
        const after = await readFile(`${directory}/${file}-after.png`);
        comparison = await page.evaluate(async ({ before, after }) => {
          const load = async (data) => { const image = new Image(); image.src = `data:image/png;base64,${data}`; await image.decode(); return image; };
          const [a, b] = await Promise.all([load(before), load(after)]);
          if (a.width !== b.width || a.height !== b.height) return { dimensionsMatch: false, before: [a.width, a.height], after: [b.width, b.height] };
          const canvas = document.createElement("canvas"); canvas.width = a.width; canvas.height = a.height;
          const ctx = canvas.getContext("2d"); ctx.drawImage(a, 0, 0); const x = ctx.getImageData(0, 0, a.width, a.height).data;
          ctx.clearRect(0, 0, a.width, a.height); ctx.drawImage(b, 0, 0); const y = ctx.getImageData(0, 0, b.width, b.height).data;
          let changed = 0; let minY = a.height; let maxY = -1;
          for (let i = 0; i < x.length; i += 4) if ([0, 1, 2, 3].some((n) => x[i + n] !== y[i + n])) { changed++; minY = Math.min(minY, Math.floor(i / 4 / a.width)); maxY = Math.max(maxY, Math.floor(i / 4 / a.width)); }
          return { dimensionsMatch: true, changedPixels: changed, changedRows: [minY, maxY], totalPixels: a.width * a.height, changedPercent: changed / (a.width * a.height) * 100 };
        }, { before: before.toString("base64"), after: after.toString("base64") });
      }
      results.push({ name, viewport, geometry, comparison });
      await context.close();
    }
  }
  await writeFile(`${directory}/${phase}.json`, JSON.stringify(results, null, 2));
  console.log(JSON.stringify(results.map(({ name, viewport, geometry, comparison }) => ({ name, width: viewport.width, height: geometry.height, comparison })), null, 2));
} finally { await browser.close(); await new Promise((resolve) => server.httpServer.close(resolve)); }

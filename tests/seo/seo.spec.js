import { readdir } from "node:fs/promises";
import { test, expect } from "@playwright/test";
import { publicRoutes, SITE_URL } from "../../src/seo/routes.js";

const imageTypes = { webp: "image/webp", avif: "image/avif", jpg: "image/jpeg", jpeg: "image/jpeg", png: "image/png", gif: "image/gif", svg: "image/svg+xml" };

test.beforeEach(async ({ context }) => {
  await context.route(/google-analytics\.com|googletagmanager\.com/, (route) => route.abort());
  await context.route("**/*", (route) => route.request().method() === "POST" ? route.abort() : route.fallback());
});

for (const metadata of publicRoutes) {
  test(`raw HTML and rendered metadata agree: ${metadata.path}`, async ({ browser, page, request }) => {
    // JS disabled proves initial metadata comes from the built file, not React.
    const noJS = await browser.newContext({ javaScriptEnabled: false });
    try {
      const raw = await noJS.newPage();
      const response = await raw.goto(new URL(metadata.path, test.info().project.use.baseURL).href);
      expect(response.status()).toBe(200);
      await checkMetadata(raw, metadata);
      await expect(raw.locator("#root main h1")).toBeVisible();
      await expect(raw.locator('form[name="contact"][data-netlify="true"]')).toHaveCount(1);
      const image = await raw.locator('meta[property="og:image"]').getAttribute("content");
      const imagePath = new URL(image).pathname;
      const asset = await request.head(imagePath);
      expect(asset.status()).toBe(200);
      const expectedType = imageTypes[metadata.image.split(".").at(-1).toLowerCase()];
      expect(expectedType).toBeTruthy();
      expect(asset.headers()["content-type"].split(";")[0]).toBe(expectedType);
      if (metadata.page === "ArtworkDetail") expect(imagePath).toContain("/assets/");
      else expect(image).toBe(`${SITE_URL}/aria_puppy.webp`);
      await page.goto(metadata.path);
      await expect(page.locator("main h1")).toBeVisible();
      await checkMetadata(page, metadata);
      await expect(page.locator('meta[property="og:image"]')).toHaveAttribute("content", image);
    } finally { await noJS.close(); }
  });
}

async function checkMetadata(page, metadata) {
  await expect(page).toHaveTitle(metadata.title);
  await expect(page.locator("title")).toHaveCount(1);
  await expect(page.locator('link[rel="canonical"]')).toHaveCount(1);
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", metadata.canonical);
  for (const [attribute, values] of Object.entries({
    name: {
      description: metadata.description, robots: "index, follow",
      "twitter:card": "summary_large_image", "twitter:title": metadata.title,
      "twitter:description": metadata.description, "twitter:image:alt": metadata.imageAlt,
    },
    property: {
      "og:title": metadata.title, "og:description": metadata.description,
      "og:url": metadata.canonical, "og:type": "website", "og:image:alt": metadata.imageAlt,
    },
  })) {
    for (const [key, value] of Object.entries(values)) {
      const tag = page.locator(`meta[${attribute}="${key}"]`);
      await expect(tag).toHaveCount(1);
      await expect(tag).toHaveAttribute("content", value);
    }
  }
  const image = await page.locator('meta[property="og:image"]').getAttribute("content");
  await expect(page.locator('meta[name="twitter:image"]')).toHaveAttribute("content", image);
}

test("XML sitemap parses and matches all intended canonical URLs exactly", async ({ page, request }) => {
  const response = await request.get("/sitemap.xml");
  expect(response.status()).toBe(200);
  const xml = await response.text();
  const parsed = await page.evaluate((source) => {
    const document = new DOMParser().parseFromString(source, "application/xml");
    return {
      errors: document.querySelectorAll("parsererror").length,
      namespace: document.documentElement.namespaceURI,
      urls: [...document.querySelectorAll("url > loc")].map((node) => node.textContent),
    };
  }, xml);
  expect(parsed.errors).toBe(0);
  expect(parsed.namespace).toBe("http://www.sitemaps.org/schemas/sitemap/0.9");
  expect(parsed.urls).toEqual(publicRoutes.map((route) => route.canonical));
});

test("local preview routing model preserves queries, aliases, slash deep links and true missing responses", async ({ request }) => {
  for (const path of ["/home", "/home/", "/index.html", "/contact.html", "/boxer-art/the-noble-presence.html"]) {
    const response = await request.get(`${path}?source=regression`, { maxRedirects: 0 });
    expect(response.status()).toBe(301);
    const target = path.startsWith("/home") || path === "/index.html" ? "/" : path.slice(0, -5);
    expect(response.headers().location).toBe(`${target}?source=regression`);
  }
  for (const route of publicRoutes.filter((route) => route.path !== "/")) {
    expect((await request.get(`${route.path}/?source=regression`)).status()).toBe(200);
  }
  for (const path of ["/missing-page", "/boxer-art/missing-art", "/assets/missing.png", "/404", "/404.html", "/Contact"]) {
    const response = await request.get(path);
    expect(response.status()).toBe(404);
    const html = await response.text();
    expect(html).toContain('content="noindex, follow"');
    expect(html).not.toContain('rel="canonical"');
  }
});

test("invalid artwork keeps URL, shows not-found UI and clears noindex on SPA recovery", async ({ page }) => {
  const response = await page.goto("/boxer-art/not-an-artwork");
  expect(response.status()).toBe(404);
  await expect(page.getByRole("heading", { name: "Page not found.", exact: true })).toBeVisible();
  await expect(page).toHaveURL(/\/boxer-art\/not-an-artwork$/);
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", "noindex, follow");
  await expect(page.locator('link[rel="canonical"]')).toHaveCount(0);
  await page.locator('main a[href="/"]').click();
  await expect(page.locator("main h1")).toBeVisible();
  await checkMetadata(page, publicRoutes[0]);
  await page.locator('header a[href="/contact"]').first().click();
  await checkMetadata(page, publicRoutes.find((route) => route.path === "/contact"));
});

test("legacy fragment links still reach the intended puppy section and contact page", async ({ page }) => {
  for (const [hash, path] of [["available", "/puppies"], ["available-8weeks", "/puppies#available-8weeks"], ["contact", "/contact"]]) {
    await page.goto(`/#${hash}`);
    await expect(page).toHaveURL(new URL(path, test.info().project.use.baseURL).href);
    await expect(page.locator("main h1")).toBeVisible();
    if (hash === "available-8weeks") await expect(page.locator("#available-8weeks")).toBeVisible();
  }
});


test("SPA artwork navigation updates images and valid-to-invalid navigation removes stale canonical", async ({ page }) => {
  const details = publicRoutes.filter((route) => route.page === "ArtworkDetail").slice(0, 2);
  await page.goto("/boxer-art");
  for (const metadata of details) {
    await page.locator(`main a[href="${metadata.path}"]`).first().click();
    await expect(page.locator("main h1")).toHaveText(metadata.title.split(" | ")[0]);
    await checkMetadata(page, metadata);
    const visibleImage = await page.locator(".boxer-art-detail-hero__image img").getAttribute("src");
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute("content", new URL(visibleImage, SITE_URL).href);
    await page.getByRole("link", { name: "Back to collection" }).click();
  }
  await page.evaluate(() => {
    history.pushState({}, "", "/boxer-art/not-an-artwork");
    dispatchEvent(new PopStateEvent("popstate"));
  });
  await expect(page.getByRole("heading", { name: "Page not found.", exact: true })).toBeVisible();
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", "noindex, follow");
  await expect(page.locator('link[rel="canonical"]')).toHaveCount(0);
});

test("real static media and build assets remain 200 and video range delivery remains available", async ({ request }) => {
  const assets = await readdir("dist/assets");
  for (const extension of [".mp4", ".webp", ".ico", ".webmanifest", ".css", ".js"]) {
    const filename = assets.find((asset) => asset.endsWith(extension));
    expect(filename).toBeTruthy();
    const response = await request.head(`/assets/${filename}`);
    expect(response.status()).toBe(200);
    expect(response.headers()["content-type"]).not.toContain("text/html");
  }
  const video = assets.find((asset) => asset.endsWith(".mp4"));
  const range = await request.get(`/assets/${video}`, { headers: { Range: "bytes=0-31" } });
  expect(range.status()).toBe(206);
  expect((await range.body()).length).toBe(32);
});

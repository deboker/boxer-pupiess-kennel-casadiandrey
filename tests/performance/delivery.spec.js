import { test, expect } from "@playwright/test";

for (const javaScriptEnabled of [true, false]) {
  test(`Homepage original fonts and hero load without the unused icon stylesheet, JS ${javaScriptEnabled}`, async ({ browser }) => {
    const context = await browser.newContext({ baseURL: test.info().project.use.baseURL, javaScriptEnabled, viewport: { width: 390, height: 844 } });
    const requests = [];
    const fonts = [];
    await context.route("**/*", (route) => /google-analytics|googletagmanager/.test(route.request().url()) || route.request().method() === "POST" ? route.abort() : route.continue());
    const page = await context.newPage();
    page.on("request", (request) => requests.push(request.url()));
    page.on("response", (response) => { if (response.request().resourceType() === "font") fonts.push({ url: response.url(), status: response.status() }); });
    try {
      await page.goto("/");
      await expect(page.locator("main h1")).toBeVisible();
      await page.evaluate(() => document.fonts.ready);
      await expect(page.locator('link[rel="preconnect"]')).toHaveCount(2);
      expect(requests.filter((url) => new URL(url).origin === "https://fonts.googleapis.com")).toHaveLength(1);
      const hero = page.locator(".hero > img");
      expect(await hero.evaluate((image) => image.complete && image.naturalWidth > 0)).toBe(true);
      const path = await hero.getAttribute("src");
      await expect(page.locator(`link[rel="preload"][as="image"][href="${path}"]`)).toHaveCount(1);
      expect(await page.locator("main h1").evaluate((element) => getComputedStyle(element).fontFamily)).toContain("Cormorant Garamond");
      expect(await page.locator("body").evaluate((element) => getComputedStyle(element).fontFamily)).toContain("Inter");
      expect(requests.filter((url) => /boxicons/.test(url))).toEqual([]);
      expect(fonts.length).toBe(2);
      expect(new Set(fonts.map((font) => font.url)).size).toBe(2);
      expect(fonts.every((font) => font.status === 200 && new URL(font.url).origin === "https://fonts.gstatic.com")).toBe(true);
    } finally { await context.close(); }
  });
}

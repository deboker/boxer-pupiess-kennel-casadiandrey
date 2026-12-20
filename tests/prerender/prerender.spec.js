import { test, expect } from "@playwright/test";
import { publicRoutes } from "../../src/seo/routes.js";

const prototypes = ["/", "/contact", "/boxer-art/the-noble-presence", "/missing-page", "/boxer-art/not-an-artwork", "/contact/missing"];
const routes = [...publicRoutes.map((route) => route.path), "/missing-page", "/boxer-art/not-an-artwork", "/contact/missing"];

test.beforeEach(async ({ context }) => {
  await context.route("**/*", (route) => {
    if (/google-analytics|googletagmanager/.test(route.request().url()) || route.request().method() === "POST") return route.abort();
    return route.continue();
  });
});

for (const path of routes) {
  const tag = prototypes.includes(path) ? "@prototype" : "@expanded";
  test(`${tag} meaningful no-JS content and clean hydration: ${path}`, async ({ browser, page }) => {
    const url = new URL(path, test.info().project.use.baseURL).href;
    const context = await browser.newContext({ javaScriptEnabled: false });
    const raw = await context.newPage();
    let heading;
    let text;
    try {
      const response = await raw.goto(url);
      expect(response.status()).toBe(publicRoutes.some((route) => route.path === path) ? 200 : 404);
      await expect(raw.locator("#root")).toHaveAttribute("data-prerendered", "true");
      heading = await raw.locator("main h1").innerText();
      expect(heading.length).toBeGreaterThan(5);
      text = await raw.locator("main").innerText();
      expect(text.length).toBeGreaterThan(100);
      await expect(raw.locator("main")).toBeVisible();
      expect(await raw.locator('#root a[href]').count()).toBeGreaterThan(0);
      if (path === "/gallery") expect(await raw.locator("main img").count()).toBeGreaterThan(0);
      await expect(raw.locator(".route-loading")).toHaveCount(0);
      await expect(raw.locator("#prerender-state")).toHaveCount(1);
      if (path === "/contact") {
        await expect(raw.locator('main form[name="contact"]')).toBeVisible();
        await expect(raw.locator("main input[type=email]")).toBeVisible();
      }
      if (publicRoutes.some((route) => route.path === path) && path.startsWith("/boxer-art/")) await expect(raw.locator(".boxer-art-detail-hero__image img")).toBeVisible();
    } finally { await context.close(); }

    const errors = [];
    page.on("pageerror", (error) => errors.push(error.message));
    page.on("console", (message) => { if (message.type() === "error" && !/Failed to load resource/.test(message.text())) errors.push(message.text()); });
    // Retaining this exact DOM node proves successful hydration, not a CSR
    // replacement that happens to look correct after a mismatch.
    await page.route(/\/assets\/.*\.js(?:\?|$)/, async (route) => {
      await new Promise((resolve) => setTimeout(resolve, 100));
      await route.continue();
    });
    await page.goto(path, { waitUntil: "commit" });
    await page.locator("main h1").waitFor();
    await page.evaluate(() => { window.__initialHeading = document.querySelector("main h1"); });
    // An existing interactive control exercises hydration and event attachment.
    await page.getByRole("button", { name: "Reject", exact: true }).click();
    await expect(page.getByRole("button", { name: "Cookie settings", exact: true })).toBeVisible();
    expect(errors).toEqual([]);
    expect(await page.evaluate(() => window.__initialHeading === document.querySelector("main h1"))).toBe(true);
    await expect(page.locator("main h1")).toHaveText(heading);
    if (path !== "/our-boxers") expect(await page.locator("main").innerText()).toBe(text);
    expect(errors).toEqual([]);
  });
}

for (const stored of [null, "rejected", "accepted", "invalid", "blocked"]) {
  test(`@prototype consent ${stored}: deterministic hydration and no pre-consent analytics`, async ({ page }) => {
    const errors = [];
    const requests = [];
    page.on("pageerror", (error) => errors.push(error.message));
    page.on("console", (message) => { if (/hydration|hydrating|Minified React error/.test(message.text())) errors.push(message.text()); });
    await page.route(/google-analytics|googletagmanager/, (route) => { requests.push(route.request().url()); return route.abort(); });
    await page.addInitScript((value) => {
      if (value === "blocked") Object.defineProperty(window, "localStorage", { get() { throw new Error("Storage unavailable"); } });
      else if (value !== null) localStorage.setItem("cda-cookie-consent", value);
    }, stored);
    await page.goto("/contact");
    if (["accepted", "rejected"].includes(stored)) await expect(page.getByRole("button", { name: "Cookie settings", exact: true })).toBeVisible();
    else await page.getByRole("button", { name: "Reject", exact: true }).click();
    await expect(page.getByRole("button", { name: "Cookie settings", exact: true })).toBeVisible();
    if (stored !== "accepted") {
      expect(requests).toEqual([]);
      expect(await page.evaluate(() => window["ga-disable-G-3EQPRH578S"])).toBe(true);
    }
    expect(errors).toEqual([]);
  });
}

test("future and midnight dog-age updates use browser time without hydration replacement", async ({ page }) => {
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => { if (/hydration|hydrating|Minified React error/.test(message.text())) errors.push(message.text()); });
  await page.clock.install({ time: new Date("2027-02-25T23:59:50Z") });
  await page.route(/\/assets\/.*\.js(?:\?|$)/, async (route) => {
    await new Promise((resolve) => setTimeout(resolve, 100));
    await route.continue();
  });
  await page.goto("/our-boxers", { waitUntil: "commit" });
  await page.locator("main h1").waitFor();
  await page.evaluate(() => { window.__initialHeading = document.querySelector("main h1"); });
  const profile = page.locator(".dog-profile-card").filter({ has: page.getByRole("heading", { name: "Elysia Nova Casa di Andrey", exact: true }) });
  const age = profile.locator(".dog-profile-facts > span").filter({ hasText: "Age" });
  await expect(age).toHaveText("Age11 months");
  await page.clock.fastForward(61000);
  await expect(age).toHaveText("Age1 year");
  expect(await page.evaluate(() => window.__initialHeading === document.querySelector("main h1"))).toBe(true);
  expect(errors).toEqual([]);
});

test("hydrated contact form preserves edits typed before the route chunk arrives", async ({ page }) => {
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => { if (/hydration|hydrating|Minified React error/.test(message.text())) errors.push(message.text()); });
  let release;
  const gate = new Promise((resolve) => { release = resolve; });
  await page.route("**/assets/Contact-*.js", async (route) => { await gate; await route.continue(); });
  await page.goto("/contact", { waitUntil: "commit" });
  await page.locator("main input[name=name]").fill("Hydration test");
  release();
  await page.getByRole("button", { name: "Reject", exact: true }).click();
  await expect(page.locator("main input[name=name]")).toHaveValue("Hydration test");
  await page.getByRole("button", { name: "Send Message", exact: true }).click();
  await expect(page.getByText("Email is required.", { exact: true }).first()).toBeVisible();
  expect(errors).toEqual([]);
});

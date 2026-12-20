import { test, expect } from "@playwright/test";

const consentKey = "cda-cookie-consent";
const rejectionKey = "cda-cookie-rejected";

test("verified explicit acceptance can replace rejection and survive reload", async ({ page }) => {
  await page.route(/google-analytics|googletagmanager/, (route) => route.abort());
  await page.goto("/");
  await page.getByRole("button", { name: "Reject", exact: true }).click();
  await page.reload();
  await page.getByRole("button", { name: "Cookie settings", exact: true }).click();
  await page.getByRole("button", { name: "Accept", exact: true }).click();
  await expect(page.getByRole("button", { name: "Cookie settings", exact: true })).toBeFocused();
  expect(await page.evaluate(() => window["ga-disable-G-3EQPRH578S"])).toBe(false);
  expect(await page.evaluate((key) => [localStorage.getItem(key), sessionStorage.getItem(key)], rejectionKey)).toEqual([null, null]);
  await page.reload();
  await expect(page.getByRole("button", { name: "Cookie settings", exact: true })).toBeVisible();
  expect(await page.evaluate(() => window["ga-disable-G-3EQPRH578S"])).toBe(false);
  await expect(page.locator('script[src*="googletagmanager"]')).toHaveCount(1);
});

for (const mode of ["local-marker", "session-marker", "both-blocked", "both-silent"]) {
  test(`withdrawal survives stale acceptance and reload: ${mode}`, async ({ page }) => {
    const analytics = [];
    const errors = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await page.route(/google-analytics|googletagmanager/, (route) => {
      analytics.push(route.request().url());
      return route.abort();
    });
    await page.addInitScript(({ mode, consentKey, rejectionKey }) => {
      const set = Storage.prototype.setItem;
      const remove = Storage.prototype.removeItem;
      if (!sessionStorage.getItem("test-seeded")) {
        set.call(localStorage, consentKey, "accepted");
        set.call(sessionStorage, "test-seeded", "1");
      }
      const recovered = sessionStorage.getItem("test-recovered") === "1";
      Storage.prototype.setItem = function (key, value) {
        if (mode === "both-silent") return;
        if (!recovered && (mode === "both-blocked" ||
          (this === localStorage && (key === consentKey && value === "rejected" ||
            mode === "session-marker" && key === rejectionKey)))) {
          throw new DOMException("Test writes denied", "QuotaExceededError");
        }
        return set.call(this, key, value);
      };
      Storage.prototype.removeItem = function (key) {
        if (mode === "both-silent") return;
        if (key === consentKey || mode === "both-blocked") throw new Error("Test removal denied");
        return remove.call(this, key);
      };
    }, { mode, consentKey, rejectionKey });

    await page.goto("/contact");
    if (!["both-blocked", "both-silent"].includes(mode)) {
      await page.getByRole("button", { name: "Cookie settings", exact: true }).click();
    }
    await page.getByRole("button", { name: "Reject", exact: true }).click();
    await expect(page.getByRole("button", { name: "Cookie settings", exact: true })).toBeVisible();
    expect(await page.evaluate((key) => localStorage.getItem(key), consentKey)).toBe("accepted");
    expect(await page.evaluate(() => window["ga-disable-G-3EQPRH578S"])).toBe(true);
    if (mode === "local-marker") {
      await page.evaluate((key) => sessionStorage.removeItem(key), rejectionKey);
    } else if (mode === "session-marker") {
      await page.evaluate(() => sessionStorage.setItem("test-recovered", "1"));
    }
    analytics.length = 0;
    await page.reload();
    if (["both-blocked", "both-silent"].includes(mode)) await expect(page.getByRole("button", { name: "Accept", exact: true })).toBeVisible();
    else await expect(page.getByRole("button", { name: "Cookie settings", exact: true })).toBeVisible();
    await page.waitForLoadState("networkidle");
    expect(await page.evaluate(() => window["ga-disable-G-3EQPRH578S"])).toBe(true);
    await expect(page.locator('script[src*="googletagmanager"]')).toHaveCount(0);
    expect(analytics).toEqual([]);
    expect(errors).toEqual([]);
  });
}

for (const silent of [false, true]) {
  test(`unverified acceptance stays disabled before and after reload, silent=${silent}`, async ({ page }) => {
    const analytics = [];
    await page.route(/google-analytics|googletagmanager/, (route) => { analytics.push(route.request().url()); return route.abort(); });
    await page.addInitScript((silent) => {
      const set = Storage.prototype.setItem;
      Storage.prototype.setItem = function (key, value) {
        if (key === "cda-cookie-consent" && value === "accepted") {
          if (!silent) throw new Error("Test acceptance write denied");
          return;
        }
        return set.call(this, key, value);
      };
    }, silent);
    await page.goto("/");
    await page.getByRole("button", { name: "Accept", exact: true }).click();
    await expect(page.getByRole("button", { name: "Cookie settings", exact: true })).toBeFocused();
    expect(await page.evaluate(() => window["ga-disable-G-3EQPRH578S"])).toBe(true);
    await page.reload();
    await expect(page.getByRole("button", { name: "Cookie settings", exact: true })).toBeVisible();
    await page.waitForLoadState("networkidle");
    expect(await page.evaluate(() => window["ga-disable-G-3EQPRH578S"])).toBe(true);
    expect(analytics).toEqual([]);
  });
}

import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test.beforeEach(async ({ context }) => {
  // No test may submit real inquiries or send analytics.
  await context.route("**/*", (route) => {
    if (route.request().method() === "POST" ||
        /google-analytics\.com|googletagmanager\.com/.test(route.request().url())) {
      return route.abort();
    }
    return route.continue();
  });
});

for (const reducedMotion of ["no-preference", "reduce"]) {
  test(`mobile disclosure is operable with motion preference: ${reducedMotion}`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.emulateMedia({ reducedMotion });
    await page.goto("/contact");
    const toggle = page.getByRole("button", { name: /^(Open|Close) navigation$/ });
    const nav = page.getByRole("navigation", { name: "Primary navigation", includeHidden: true });
    await expect(nav).toBeHidden();
    await toggle.focus();
    await page.keyboard.press("Tab");
    expect(await nav.evaluate((el) => el.contains(document.activeElement))).toBe(false);
    await toggle.focus();
    await page.keyboard.press("Space");
    await expect(toggle).toHaveAttribute("aria-expanded", "true");
    await expect(nav).toBeVisible();
    await page.keyboard.press("Tab");
    await expect(nav.getByRole("link", { name: "Home", exact: true })).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(toggle).toBeFocused();
    await expect(nav).toBeHidden();
    await toggle.click();
    await page.setViewportSize({ width: 1280, height: 900 });
    await expect(toggle).toBeHidden();
    await expect(nav).toBeVisible();
    await expect(page.locator("body")).not.toHaveClass(/nav-open/);
  });
}

for (const [path, selector, index] of [
  ["/gallery", ".media-grid__button", 0],
  ["/puppies", ".puppy-available-gallery__button", 0],
  ["/puppies", ".puppy-available-gallery__button", 1],
]) {
  test(`lightbox focuses, contains, and restores focus: ${path} item ${index}`, async ({ page }) => {
    await page.route("**/*.mp4", (route) => route.abort());
    await page.goto(path);
    const opener = page.locator(selector).nth(index);
    await opener.focus();
    await page.keyboard.press("Enter");
    const dialog = page.getByRole("dialog");
    const close = dialog.getByRole("button", { name: "Close image" });
    await expect(close).toBeFocused();
    expect(await dialog.evaluate((el) => el.matches(":modal"))).toBe(true);
    const scan = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze();
    expect(scan.violations.map(({ id }) => id)).toEqual([]);
    await page.evaluate(() => document.querySelector("header a").focus());
    await expect(close).toBeFocused();
    for (const key of ["Shift+Tab", "Tab", "Tab", "Tab", "Tab"]) {
      await page.keyboard.press(key);
      // Native video controls may contain focus in a user-agent shadow root.
      expect(await dialog.evaluate((el) => el.contains(document.activeElement))).toBe(true);
    }
    await page.keyboard.press("Escape");
    await expect(dialog).toHaveCount(0);
    await expect(opener).toBeFocused();
    await page.keyboard.press("Enter");
    await close.click();
    await expect(opener).toBeFocused();
  });
}

test("gallery arrows and backdrop still work", async ({ page }) => {
  await page.goto("/gallery");
  const opener = page.locator(".media-grid__button").first();
  await opener.focus();
  await opener.press("Enter");
  const dialog = page.getByRole("dialog");
  const image = dialog.locator("img");
  const initial = await image.getAttribute("src");
  await page.keyboard.press("ArrowRight");
  await expect(image).not.toHaveAttribute("src", initial);
  await page.keyboard.press("ArrowLeft");
  await expect(image).toHaveAttribute("src", initial);
  await dialog.click({ position: { x: 5, y: 5 } });
  await expect(dialog).toHaveCount(0);
  await expect(opener).toBeFocused();
});

for (const height of [844, 400]) {
  test(`cookie banner does not entirely obscure keyboard focus at 390x${height}`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height });
    await page.goto("/contact");
    await expect(page.getByRole("region", { name: "Cookie preferences" })).toBeVisible();
    await page.locator("#name").focus();
    for (let i = 0; i < 5; i += 1) {
      await expect.poll(() => page.evaluate(() => {
        const r = document.activeElement.getBoundingClientRect();
        const b = document.querySelector(".cda-cookie-banner").getBoundingClientRect();
        const header = document.querySelector("header").getBoundingClientRect();
        const whollyCovered = r.top >= b.top && r.bottom <= b.bottom &&
          r.left >= b.left && r.right <= b.right;
        return !whollyCovered && r.top < innerHeight && r.bottom > header.bottom;
      })).toBe(true);
      await page.keyboard.press("Tab");
    }
    expect(await page.evaluate(() => localStorage.getItem("cda-cookie-consent"))).toBeNull();
  });
}

test("custom validation focuses a linked summary and exposes field errors and purpose", async ({ page }) => {
  await page.goto("/contact");
  await page.locator("#name").fill("   ");
  await page.locator("#email").fill("not-an-email");
  const submit = page.getByRole("button", { name: "Send Message", exact: true });
  await submit.focus();
  await submit.press("Enter");
  const summary = page.getByRole("region", { name: "Please correct the following fields" });
  await expect(summary).toBeFocused();
  await expect(summary.getByRole("link")).toHaveCount(4);
  for (const field of ["name", "email", "phone", "message"]) {
    await expect(page.locator(`#${field}`)).toHaveAttribute("aria-invalid", "true");
    await expect(page.locator(`#${field}`)).toHaveAttribute("aria-describedby", `${field}-error`);
  }
  await summary.getByRole("link", { name: "Name is required.", exact: true }).click();
  await expect(page.locator("#name")).toBeFocused();
  await expect(page.locator("#name")).toHaveAttribute("autocomplete", "name");
  await expect(page.locator("#email")).toHaveAttribute("autocomplete", "email");
  await expect(page.locator("#phone")).toHaveAttribute("autocomplete", "tel");
});

test("mocked submission failure and success remain accessible", async ({ page }) => {
  let status = 500;
  let requests = 0;
  await page.route("**/*", (route) => {
    if (route.request().method() !== "POST") return route.fallback();
    requests += 1;
    expect(route.request().postData()).toContain("form-name=contact");
    return route.fulfill({ status, body: "Local test response" });
  });
  await page.goto("/contact");
  await page.locator("#name").fill("Local Accessibility Test");
  await page.locator("#email").fill("audit@example.invalid");
  await page.locator("#phone").fill("123456789");
  await page.locator("#message").fill("Intercepted local regression test only.");
  const submit = page.getByRole("button", { name: "Send Message", exact: true });
  await submit.focus();
  await submit.press("Enter");
  await expect(page.getByRole("alert")).toContainText("could not be sent");
  status = 200;
  await submit.press("Enter");
  await expect(page.getByRole("status")).toBeFocused();
  expect(requests).toBe(2);
});

test("puppy gender text is exposed once and the icon is decorative", async ({ page }) => {
  await page.goto("/puppies");
  await expect(page.getByRole("group", { name: "Puppy status options" })).toBeVisible();
  const icons = page.locator(".gender-icon");
  await expect(icons).toHaveCount(5);
  for (const icon of await icons.all()) {
    await expect(icon.locator(".visually-hidden")).toHaveText(/^(Male|Female)$/);
    await expect(icon.locator("svg")).toHaveAttribute("aria-hidden", "true");
    expect(await icon.ariaSnapshot()).not.toContain("img");
  }
});

test("skip link works in reduced motion and decorative effects finish", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await page.locator("main h1").waitFor();
  await page.keyboard.press("Tab");
  const skip = page.getByRole("link", { name: "Skip to main content" });
  await expect(skip).toBeFocused();
  await skip.press("Enter");
  await expect(page.locator("#main-content")).toBeFocused();
  await page.emulateMedia({ reducedMotion: "no-preference" });
  const iterations = await page.locator(".preview-item--available").evaluate((el) => [
    getComputedStyle(el).animationIterationCount,
    getComputedStyle(el, "::before").animationIterationCount,
    getComputedStyle(el.querySelector("h3")).animationIterationCount,
  ]);
  expect(iterations.join(",")).not.toContain("infinite");
});

for (const path of ["/", "/our-boxers", "/litters", "/puppies", "/gallery", "/about",
  "/boxer-art", "/boxer-art/eros-titan-in-a-classical-courtyard", "/contact", "/privacy-policy", "/audit-not-found"]) {
  for (const width of [1280, 320]) {
  test(`WCAG A/AA axe scan at ${width}px: ${path}`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto(path);
    await page.locator("main h1").waitFor();
    await page.emulateMedia({ reducedMotion: "reduce" });
    const result = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze();
    await test.info().attach("axe-summary", {
      body: JSON.stringify({ path, width, axeVersion: result.testEngine.version,
        violations: result.violations.map(({ id, nodes }) => ({ id, targets: nodes.map((node) => node.target) })),
        incomplete: result.incomplete.map(({ id, nodes }) => ({ id, targets: nodes.map((node) => node.target) })),
      }), contentType: "application/json",
    });
    expect(result.violations.map(({ id, nodes }) => ({ id, targets: nodes.map((node) => node.target) }))).toEqual([]);
  });
  }
}

test("contrast meets the measured text and input-boundary thresholds", async ({ page }) => {
  await page.goto("/boxer-art");
  await page.locator("main h1").waitFor();
  const ratios = await page.evaluate(() => {
    const parse = (css) => css.match(/[\d.]+/g).map(Number);
    const luminance = (rgb) => rgb.slice(0, 3).map((n) => {
      const v = n / 255;
      return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
    }).reduce((sum, v, i) => sum + v * [0.2126, 0.7152, 0.0722][i], 0);
    const contrast = (a, b) => (Math.max(luminance(a), luminance(b)) + 0.05) /
      (Math.min(luminance(a), luminance(b)) + 0.05);
    const panel = getComputedStyle(document.querySelector(".boxer-art-featured"));
    const foreground = parse(getComputedStyle(document.querySelector(".boxer-art-featured .boxer-art-eyebrow")).color);
    const base = parse(panel.backgroundColor);
    return [...panel.backgroundImage.matchAll(/rgba?\([^)]+\)/g)].map(([stop]) => {
      const rgba = parse(stop);
      const background = rgba.slice(0, 3).map((v, i) => v * (rgba[3] ?? 1) + base[i] * (1 - (rgba[3] ?? 1)));
      return contrast(foreground, background);
    });
  });
  expect(Math.min(...ratios)).toBeGreaterThanOrEqual(4.5);
  await page.goto("/contact");
  await page.locator("#name").waitFor();
  const borderRatio = await page.locator("#name").evaluate((input) => {
    const style = getComputedStyle(input);
    const luminance = (css) => css.match(/[\d.]+/g).slice(0, 3).map(Number).map((n) => {
      const v = n / 255;
      return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
    }).reduce((sum, v, i) => sum + v * [0.2126, 0.7152, 0.0722][i], 0);
    const a = luminance(style.borderColor);
    const b = luminance(style.backgroundColor);
    return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
  });
  expect(borderRatio).toBeGreaterThanOrEqual(3);
});

test("Phase 1 storage-denied behavior survives the accessibility changes", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, "localStorage", { configurable: true, get() {
      throw new DOMException("Test storage denied", "SecurityError");
    } });
  });
  await page.goto("/");
  await page.locator("main h1").waitFor();
  expect(await page.evaluate(() => window["ga-disable-G-3EQPRH578S"])).toBe(true);
  await expect(page.locator('script[src*="googletagmanager"]')).toHaveCount(0);
  await page.getByRole("button", { name: "Accept", exact: true }).click();
  const settings = page.getByRole("button", { name: "Cookie settings", exact: true });
  await expect(settings).toBeFocused();
  expect(await page.evaluate(() => window["ga-disable-G-3EQPRH578S"])).toBe(true);
  await settings.click();
  await expect(page.getByRole("heading", { name: "Your privacy matters" })).toBeFocused();
  await page.getByRole("button", { name: "Reject", exact: true }).click();
  await expect(settings).toBeFocused();
  expect(await page.evaluate(() => window["ga-disable-G-3EQPRH578S"])).toBe(true);
  await page.reload();
  // Local storage is blocked, but the independent session rejection survives.
  await expect(settings).toBeVisible();
  expect(await page.evaluate(() => sessionStorage.getItem("cda-cookie-rejected"))).toBe("1");
  expect(await page.evaluate(() => window["ga-disable-G-3EQPRH578S"])).toBe(true);
});

test("header navigation remains within the viewport at 200% root text size", async ({ page }) => {
  await page.goto("/contact");
  await page.locator("main h1").waitFor();
  await page.addStyleTag({ content: "html{font-size:200%!important}" });
  await page.evaluate(() => document.fonts.ready);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  const offscreen = await page.locator("header a").evaluateAll((links) => links.filter((link) => {
    const r = link.getBoundingClientRect();
    return r.right > innerWidth + 1 || r.left < -1;
  }).map((link) => link.textContent));
  expect(offscreen).toEqual([]);
});

test("Phase 1 error recovery still catches a failed lazy route and reloads", async ({ page }) => {
  await page.route("**/assets/Contact-*.js", (route) => route.abort());
  await page.goto("/contact");
  await expect(page.getByRole("heading", { name: "Something went wrong." })).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(page.getByRole("button", { name: "Reload page" })).toBeFocused();
  await page.unroute("**/assets/Contact-*.js");
  await page.getByRole("button", { name: "Reload page" }).click();
  await expect(page.getByRole("heading", { name: "Write to Casa di Andrey." })).toBeVisible();
});

for (const path of ["/litters", "/puppies", "/boxer-art", "/contact", "/privacy-policy"]) {
  test(`320px reflow and text spacing: ${path}`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 900 });
    await page.goto(path);
    await page.locator("main h1").waitFor();
    await page.evaluate(() => document.fonts.ready);
    await page.addStyleTag({ content: "*{line-height:1.5!important;letter-spacing:.12em!important;word-spacing:.16em!important}p{margin-bottom:2em!important}" });
    const clipped = await page.locator("main h1,main h2,main h3").evaluateAll((headings) => headings.flatMap((heading) => {
      const range = document.createRange();
      range.selectNodeContents(heading);
      const bounds = range.getBoundingClientRect();
      return bounds.right > innerWidth + 1 || bounds.left < -1 ? [heading.textContent] : [];
    }));
    expect(clipped).toEqual([]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  });
}

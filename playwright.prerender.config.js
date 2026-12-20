import { defineConfig } from "@playwright/test";
import accessibilityConfig from "./playwright.config.js";

export default defineConfig({
  ...accessibilityConfig,
  use: { ...accessibilityConfig.use, timezoneId: "UTC" },
  testMatch: "**/*.spec.js",
  testDir: "./tests/prerender",
});

import { defineConfig } from "@playwright/test";
import accessibilityConfig from "./playwright.config.js";

export default defineConfig({
  ...accessibilityConfig,
  testMatch: "**/*.spec.js",
  testDir: "./tests/seo",
});

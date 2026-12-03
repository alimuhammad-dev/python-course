import { defineConfig } from "@playwright/test";
import { preview } from "./playwright.config.js";

export default defineConfig({
  testDir: "./tests/visual",
  workers: 1,
  use: {
    browserName: "chromium",
    baseURL: preview.url,
    reducedMotion: "reduce",
    colorScheme: "dark",
    viewport: { width: 1440, height: 900 },
  },
  webServer: preview,
});

import { defineConfig } from "@playwright/test";

export const preview = {
  command: "npm run preview -- --host 127.0.0.1 --port 4187 --strictPort",
  url: "http://127.0.0.1:4187",
  reuseExistingServer: !process.env.CI,
  timeout: 60000,
};
export default defineConfig({
  testDir: "./tests/e2e",
  workers: process.env.CI ? 2 : 3,
  retries: 0,
  reporter: [["list"], ["html", { open: "never" }]],
  use: {
    baseURL: preview.url,
    viewport: { width: 1440, height: 900 },
    reducedMotion: "reduce",
    colorScheme: "dark",
    screenshot: "only-on-failure",
    trace: "retain-on-failure",
  },
  projects: ["chromium", "firefox", "webkit"].map((browserName) => ({
    name: browserName,
    use: { browserName },
  })),
  webServer: preview,
});

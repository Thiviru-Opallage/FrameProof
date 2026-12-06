import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "./tests",
  timeout: 30000,
  fullyParallel: false,
  workers: 1,
  reporter: [["list"], ["./tests/report-reporter.ts"]],
  use: { ...devices["Desktop Chrome"], baseURL: "http://127.0.0.1:3000", locale: "en-US", timezoneId: "UTC", colorScheme: "light", reducedMotion: "reduce", deviceScaleFactor: 1, screenshot: "only-on-failure", trace: "retain-on-failure" },
  webServer: { command: "node node_modules/next/dist/bin/next dev --hostname 127.0.0.1", url: "http://127.0.0.1:3000", timeout: 120000, reuseExistingServer: !process.env.CI }
});

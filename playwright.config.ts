import fs from "node:fs";
import { defineConfig, devices } from "@playwright/test";

// Real-browser tests against the built docs site (dist/), served by `vite preview`.
// Build first: `npm run build && npm run test:e2e`.
if (!fs.existsSync("dist/index.html")) {
  throw new Error("dist/ is missing: run `npm run build` before `npm run test:e2e`.");
}

const PORT = 4173;

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [["list"], ["html", { open: "never" }]] : [["list"]],
  use: {
    baseURL: `http://localhost:${PORT}`,
    // Pin the docs language so text-based locators are stable.
    locale: "en-US",
    trace: "retain-on-failure",
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: {
    command: `npx vite preview --port ${PORT} --strictPort`,
    url: `http://localhost:${PORT}`,
    reuseExistingServer: !process.env.CI,
    timeout: 60_000,
  },
});

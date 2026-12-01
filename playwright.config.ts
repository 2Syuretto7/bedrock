import { defineConfig, devices } from "@playwright/test";
// The setup project claims Bedrock once and saves the owner's session;
// every page test then runs signed in.
import { OWNER_STATE } from "./tests/e2e/support/owner";

const port = Number(process.env.E2E_PORT ?? 3100);
const baseURL = process.env.E2E_BASE_URL ?? `http://127.0.0.1:${port}`;

// Locally, PW_CHANNEL=chrome uses an installed Chrome instead of the
// bundled Chromium.
const channel = process.env.PW_CHANNEL;

export default defineConfig({
  testDir: "tests/e2e",
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [["github"], ["html", { open: "never" }]] : "list",
  use: {
    baseURL,
    trace: "retain-on-failure",
    ...(channel ? { channel } : {}),
  },
  projects: [
    {
      name: "setup",
      testMatch: /auth\.setup\.ts/,
      use: { ...devices["Desktop Chrome"], viewport: { width: 1440, height: 900 } },
    },
    {
      name: "mobile",
      dependencies: ["setup"],
      testIgnore: /final\.spec\.ts/,
      use: {
        ...devices["Desktop Chrome"],
        viewport: { width: 375, height: 812 },
        isMobile: true,
        hasTouch: true,
        deviceScaleFactor: 3,
        storageState: OWNER_STATE,
      },
    },
    {
      name: "tablet",
      dependencies: ["setup"],
      testIgnore: /final\.spec\.ts/,
      use: {
        ...devices["Desktop Chrome"],
        viewport: { width: 1024, height: 768 },
        storageState: OWNER_STATE,
      },
    },
    {
      name: "desktop",
      dependencies: ["setup"],
      testIgnore: /final\.spec\.ts/,
      use: {
        ...devices["Desktop Chrome"],
        viewport: { width: 1440, height: 900 },
        storageState: OWNER_STATE,
      },
    },
    {
      // Signs devices out and changes the passphrase, so it runs last.
      name: "final",
      dependencies: ["mobile", "tablet", "desktop"],
      testMatch: /final\.spec\.ts/,
      use: {
        ...devices["Desktop Chrome"],
        viewport: { width: 1440, height: 900 },
        storageState: OWNER_STATE,
      },
    },
  ],
  // Tests run against a production build: `npm run build` first.
  webServer: process.env.E2E_BASE_URL
    ? undefined
    : {
        command: `npm run start -- --port ${port}`,
        url: `${baseURL}/`,
        reuseExistingServer: !process.env.CI,
        timeout: 60_000,
      },
});

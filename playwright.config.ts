import { defineConfig, devices } from "@playwright/test";
// The setup project claims Bedrock once and saves the owner's session;
// every page test then runs signed in.
import { OWNER_STATE } from "./tests/e2e/support/owner";
// CI splits the run between machines (E2E_PART); see tests/e2e/support/parts.ts.
import { forPart } from "./tests/e2e/support/parts";

const port = Number(process.env.E2E_PORT ?? 3100);
// The tutor talks to a stand-in for the Anthropic API (tests/support/mock-anthropic.mjs).
const mockAiPort = Number(process.env.MOCK_ANTHROPIC_PORT ?? 4010);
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
  projects: forPart(
    [
      {
        name: "setup",
        testMatch: /auth\.setup\.ts/,
        use: { ...devices["Desktop Chrome"], viewport: { width: 1440, height: 900 } },
      },
      {
        // A learner who has done nothing yet: what Learn, the Map and the first
        // lesson offer then. It runs before the practice in the other projects.
        name: "fresh",
        dependencies: ["setup"],
        testMatch: /fresh\.spec\.ts/,
        use: {
          ...devices["Desktop Chrome"],
          viewport: { width: 1440, height: 900 },
          storageState: OWNER_STATE,
        },
      },
      {
        name: "mobile",
        dependencies: ["fresh"],
        testIgnore: /(final|fresh|capstone|journey)\.spec\.ts/,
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
        dependencies: ["fresh"],
        testIgnore: /(final|fresh|capstone|journey)\.spec\.ts/,
        use: {
          ...devices["Desktop Chrome"],
          viewport: { width: 1024, height: 768 },
          storageState: OWNER_STATE,
        },
      },
      {
        name: "desktop",
        dependencies: ["fresh"],
        testIgnore: /(final|fresh|capstone|journey)\.spec\.ts/,
        use: {
          ...devices["Desktop Chrome"],
          viewport: { width: 1440, height: 900 },
          storageState: OWNER_STATE,
        },
      },
      {
        // One learner's capstone, taken from the brief to the Portfolio at every
        // size in turn. It runs once the pages have been checked as they are
        // before anything is passed, the Portfolio's empty page among them.
        name: "capstone",
        dependencies: ["mobile", "tablet", "desktop"],
        testMatch: /capstone\.spec\.ts/,
        use: {
          ...devices["Desktop Chrome"],
          viewport: { width: 1440, height: 900 },
          storageState: OWNER_STATE,
        },
      },
      {
        // A new learner's journey through a whole lesson and on, pressing Learn as
        // they go. It starts learning afresh, so it runs once every page has been
        // checked, before the account itself is changed.
        name: "journey",
        dependencies: ["capstone"],
        testMatch: /journey\.spec\.ts/,
        use: {
          ...devices["Desktop Chrome"],
          viewport: { width: 1440, height: 900 },
          storageState: OWNER_STATE,
        },
      },
      {
        // Signs devices out and changes the passphrase, so it runs last.
        name: "final",
        dependencies: ["journey"],
        testMatch: /final\.spec\.ts/,
        use: {
          ...devices["Desktop Chrome"],
          viewport: { width: 1440, height: 900 },
          storageState: OWNER_STATE,
        },
      },
    ],
    process.env.E2E_PART,
  ),
  // Tests run against a production build: `npm run build` first.
  webServer: process.env.E2E_BASE_URL
    ? undefined
    : [
        {
          command: "node tests/support/mock-anthropic.mjs",
          url: `http://127.0.0.1:${mockAiPort}/health`,
          env: { MOCK_ANTHROPIC_PORT: String(mockAiPort) },
          reuseExistingServer: !process.env.CI,
          timeout: 10_000,
        },
        {
          command: `npm run start -- --port ${port}`,
          url: `${baseURL}/`,
          env: {
            ANTHROPIC_BASE_URL: `http://127.0.0.1:${mockAiPort}`,
            ANTHROPIC_API_KEY: process.env.ANTHROPIC_API_KEY || "mock-key-for-browser-tests",
            // Draft modules open, as in a preview: build with the same (content/curriculum.ts).
            BEDROCK_CONTENT: process.env.BEDROCK_CONTENT ?? "all",
          },
          reuseExistingServer: !process.env.CI,
          timeout: 60_000,
        },
      ],
});

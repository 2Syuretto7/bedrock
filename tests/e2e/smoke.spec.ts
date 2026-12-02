import { expect, test } from "@playwright/test";

test.describe("home page", () => {
  test("renders the headline without console errors", async ({ page }) => {
    const errors: string[] = [];
    page.on("console", (message) => {
      if (message.type() === "error") errors.push(message.text());
    });
    page.on("pageerror", (error) => errors.push(error.message));

    await page.goto("/");

    await expect(page).toHaveTitle("Bedrock");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(page.getByRole("link", { name: "Bedrock", exact: true })).toBeVisible();
    expect(errors).toEqual([]);
  });

  test("never scrolls sideways", async ({ page }) => {
    await page.goto("/");
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
  });

  test("uses the dark theme on a near-black canvas", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("html")).toHaveClass(/\bdark\b/);
    const background = await page.evaluate(
      () => getComputedStyle(document.body).backgroundColor,
    );
    expect(background).toBe("rgb(13, 13, 13)");
  });

  test("shows status with an icon and a word", async ({ page }) => {
    // The home page carries no status; the design kit shows every tag.
    await page.goto("/kit");
    const word = page.getByText("Building", { exact: true });
    await expect(word).toBeVisible();
    await expect(word.locator("xpath=..").locator("svg")).toHaveCount(1);
  });

  test("serves the favicon and manifest", async ({ request }) => {
    for (const path of ["/favicon.ico", "/icon.svg", "/apple-icon.png", "/manifest.webmanifest"]) {
      const response = await request.get(path);
      expect(response.status(), path).toBe(200);
    }
  });
});

test.describe("health check", () => {
  test("reports booleans only and never caches", async ({ request }) => {
    const response = await request.get("/api/health");
    expect(response.headers()["cache-control"]).toContain("no-store");

    const body = await response.json();
    expect(Object.keys(body).sort()).toEqual(
      ["ai", "commit", "config", "database", "environment", "hashing", "ok", "schema"].sort(),
    );
    for (const value of Object.values(body.config)) {
      expect(typeof value).toBe("boolean");
    }

    // CI runs a Postgres service and sets placeholder config, so the
    // deployment must report healthy there.
    if (process.env.E2E_EXPECT_HEALTHY) {
      expect(response.status()).toBe(200);
      expect(body.ok).toBe(true);
      expect(body.database).toBe(true);
      expect(body.schema).toBe(true);
      expect(body.hashing).toBe(true);
      expect(body.ai).toBe(true);
    }
  });
});

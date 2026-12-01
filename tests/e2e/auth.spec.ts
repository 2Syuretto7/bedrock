import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { CLAIM_CODE, fakeAddress, ownerPassphrase } from "./support/owner";

// Everything here starts signed out.
test.use({ storageState: { cookies: [], origins: [] } });

async function signIn(page: Page, passphrase: string) {
  await page.getByLabel("Passphrase").fill(passphrase);
  await page.getByTestId("sign-in").click();
}

/** One refused attempt, finished before the next starts: the form clears itself afterwards. */
async function refusedAttempt(page: Page, passphrase: string) {
  const field = page.getByLabel("Passphrase");
  await field.fill(passphrase);
  await Promise.all([
    page.waitForResponse((response) => response.request().method() === "POST"),
    page.getByTestId("sign-in").click(),
  ]);
  await expect(field).toHaveValue("");
  await expect(page.getByTestId("sign-in")).toBeEnabled();
}

test.describe("signed out", () => {
  for (const path of ["/", "/lab", "/kit", "/settings"]) {
    test(`${path} sends you to sign in first`, async ({ page }) => {
      await page.goto(path);
      await expect(page).toHaveURL(/\/sign-in(\?|$)/);
      if (path !== "/") {
        expect(new URL(page.url()).searchParams.get("next")).toBe(path);
      }
      await expect(page.getByRole("heading", { level: 1 })).toHaveText("Welcome back.");
    });
  }

  test("other API routes answer 401 without a session", async ({ request }) => {
    const response = await request.get("/api/anything");
    expect(response.status()).toBe(401);
  });

  for (const path of ["/sign-in", "/claim"]) {
    test(`${path} has no accessibility violations and no sideways scroll`, async ({ page }) => {
      await page.goto(path);
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
      const results = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
        .analyze();
      expect(results.violations.map((violation) => violation.id)).toEqual([]);
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(overflow).toBeLessThanOrEqual(0);
    });
  }

  test("the claim page without its code explains what to do", async ({ page }) => {
    await page.goto("/claim");
    await expect(page.getByText("Open the claim link you were sent")).toBeVisible();
    await expect(page.getByTestId("claim")).toHaveCount(0);
  });
});

test.describe("signing in", () => {
  test("returns you to the page you asked for", async ({ page }) => {
    await page.goto("/kit");
    await expect(page).toHaveURL(/\/sign-in/);
    await signIn(page, ownerPassphrase());
    await expect(page).toHaveURL("/kit");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Design kit");

    // Signed in, the sign-in page sends you home.
    await page.goto("/sign-in");
    await expect(page).toHaveURL("/");
  });

  test("forgives stray spaces around a pasted passphrase", async ({ page }) => {
    await page.goto("/sign-in");
    await signIn(page, `  ${ownerPassphrase().replaceAll(" ", "  ")}  `);
    await expect(page).toHaveURL("/");
  });
});

test.describe("refusals", () => {
  // Each test pretends to come from its own network, so their attempt
  // counts never mix.
  test.beforeEach(async ({ context }, testInfo) => {
    await context.setExtraHTTPHeaders({
      "x-forwarded-for": fakeAddress(`${testInfo.project.name}:${testInfo.title}`),
    });
  });

  test("a wrong passphrase is refused and says so", async ({ page }) => {
    await page.goto("/sign-in");
    await signIn(page, "not the right words at all");
    await expect(page.locator("#passphrase-error")).toHaveText("That passphrase did not match.");
    await expect(page.getByLabel("Passphrase")).toHaveAttribute("aria-invalid", "true");
    await expect(page).toHaveURL(/\/sign-in/);
  });

  test("after five failures from one network, it must wait", async ({ page }) => {
    await page.goto("/sign-in");
    const error = page.locator("#passphrase-error");
    for (let attempt = 1; attempt <= 4; attempt++) {
      await refusedAttempt(page, `wrong guess number ${attempt}`);
      await expect(error).toHaveText("That passphrase did not match.");
    }
    await refusedAttempt(page, "wrong guess number 5");
    await expect(error).toContainText("Try again in 30 seconds.");

    // Even the right passphrase waits now.
    await refusedAttempt(page, ownerPassphrase());
    await expect(error).toContainText(/Too many attempts from this network\. Try again in \d+ seconds?\./);
    await expect(page).toHaveURL(/\/sign-in/);
  });

  test("claiming closes for good once Bedrock has its owner", async ({ page }) => {
    await page.goto(`/claim#${CLAIM_CODE}`);
    await expect(page.getByTestId("generated-passphrase")).toHaveText(/ /);
    await page.getByLabel("I have saved this passphrase").check();
    await page.getByTestId("claim").click();
    await expect(page.getByRole("alert").filter({ hasText: "already has its owner" })).toBeVisible();
    await expect(page.getByRole("link", { name: "Go to sign in" })).toBeVisible();
  });

  test("a claim link with the wrong code is refused", async ({ page }) => {
    await page.goto("/claim#not-the-real-code");
    await expect(page.getByTestId("generated-passphrase")).toHaveText(/ /);
    await page.getByLabel("I have saved this passphrase").check();
    await page.getByTestId("claim").click();
    await expect(page.getByRole("alert").filter({ hasText: "This claim link is not valid." })).toBeVisible();
  });

  test("your own passphrase needs only 8 characters", async ({ page }) => {
    await page.goto(`/claim#${CLAIM_CODE}`);
    await page.getByRole("button", { name: "Type my own" }).click();
    const field = page.getByLabel("Your own passphrase");
    const rule = page.getByTestId("passphrase-rule");
    await field.fill("hunter2");
    await expect(rule).toHaveText("1 more character needed");
    await field.fill("hunter22");
    await expect(rule).toHaveText("Ready to use");
    await field.fill("Monsoon 1987: we cycled to Kodaikanal with 3 friends & one map!");
    await expect(rule).toHaveText("Ready to use");
    await expect(page.getByRole("meter", { name: "Passphrase strength guide" })).toHaveAttribute("aria-valuenow", "90");
  });
});

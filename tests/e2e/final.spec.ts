import { expect, test, type Browser } from "@playwright/test";
import { ownerPassphrase } from "./support/owner";

// These change the account for everyone, so they run last and in order.
test.describe.configure({ mode: "serial" });

async function signInElsewhere(browser: Browser, passphrase: string) {
  const context = await browser.newContext({ storageState: { cookies: [], origins: [] } });
  const page = await context.newPage();
  await page.goto("/sign-in");
  await page.getByLabel("Passphrase").fill(passphrase);
  await page.getByTestId("sign-in").click();
  await expect(page).toHaveURL("/");
  return { context, page };
}

let passphrase = "";

test.beforeAll(() => {
  passphrase = ownerPassphrase();
});

test("Settings counts the signed-in devices, and Sign out ends only that device's session", async ({
  page,
  browser,
}) => {
  const other = await signInElsewhere(browser, passphrase);
  const devices = /Signed in on (\d+) devices?\./;

  await page.goto("/settings");
  const before = Number((await page.getByTestId("devices").textContent())!.match(devices)![1]);
  expect(before).toBeGreaterThanOrEqual(2);

  await other.page.goto("/settings");
  await other.page
    .getByRole("region", { name: "Devices" })
    .getByRole("button", { name: "Sign out", exact: true })
    .click();
  await expect(other.page).toHaveURL(/\/sign-in/);
  await other.page.goto("/lessons");
  await expect(other.page).toHaveURL(/\/sign-in/);
  await other.context.close();

  // This device stays signed in, one fewer is counted.
  await page.reload();
  await expect(page).toHaveURL(/\/settings$/);
  await expect(page.getByTestId("devices")).toHaveText(
    `Signed in on ${before - 1} ${before - 1 === 1 ? "device" : "devices"}.`,
  );
});

test("changing the passphrase signs out other devices, and only the new one works", async ({ page, browser }) => {
  const other = await signInElsewhere(browser, passphrase);

  await page.goto("/settings");
  // Your own passphrase can be anything of 8 characters or more; the server checks that too.
  await page.getByRole("button", { name: "Type my own" }).click();
  await page.getByLabel("Current passphrase").fill(passphrase);
  await page.getByLabel("Your own passphrase").fill("chai 26");
  await page.getByLabel("I have saved this passphrase").check();
  await page.getByRole("button", { name: "Change passphrase" }).click();
  await expect(page.getByText("Use at least 8 characters.")).toBeVisible();

  const next = "chai 2026";
  await page.getByLabel("Current passphrase").fill(passphrase);
  await page.getByLabel("Your own passphrase").fill(next);
  await page.getByLabel("I have saved this passphrase").check();
  await page.getByRole("button", { name: "Change passphrase" }).click();
  await expect(page.getByText("Passphrase changed. Every other device is now signed out.")).toBeVisible();

  await other.page.goto("/lessons");
  await expect(other.page).toHaveURL(/\/sign-in/);
  await other.page.getByLabel("Passphrase").fill(passphrase);
  await other.page.getByTestId("sign-in").click();
  await expect(other.page.locator("#passphrase-error")).toHaveText("That passphrase did not match.");
  await other.context.close();

  const fresh = await signInElsewhere(browser, next);
  await fresh.context.close();
  passphrase = next;
});

test("signing out everywhere ends every session, this one too", async ({ page, browser }) => {
  const other = await signInElsewhere(browser, passphrase);

  await page.goto("/settings");
  await page.getByRole("button", { name: "Sign out everywhere" }).click();
  await expect(page).toHaveURL(/\/sign-in/);
  await page.goto("/");
  await expect(page).toHaveURL(/\/sign-in/);

  await other.page.goto("/lessons");
  await expect(other.page).toHaveURL(/\/sign-in/);
  await other.context.close();
});

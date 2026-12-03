import { expect, test } from "@playwright/test";

/**
 * Settings, as Axiom's: appearance, this device, AI spending and devices,
 * each a hairline section with a mono label. Bedrock adds the cap on cloud
 * runs and changing the passphrase. The tutor has no cap.
 */

test("lists Axiom's sections in Axiom's order, then Bedrock's own", async ({ page }) => {
  await page.goto("/settings");
  await expect(page.getByRole("main").getByRole("heading", { level: 2 })).toHaveText([
    "Appearance",
    "On this device",
    "AI spending",
    "Cloud spending",
    "Devices",
    "Passphrase",
  ]);
});

test("says how to add Bedrock to this device", async ({ page }) => {
  await page.goto("/settings");
  await expect(page.getByTestId("install-app")).toContainText(/Bedrock/);
});

test("shows the month's AI spending with no cap on the tutor, and the cap on cloud runs", async ({ page }) => {
  await page.goto("/settings");
  const ai = page.getByRole("region", { name: "AI spending" });
  await expect(ai.getByText(/^USD \d+\.\d\d this month\. The tutor has no cap\.$/)).toBeVisible();
  await expect(ai).not.toContainText("soft cap");
  await expect(ai.getByRole("meter")).toHaveCount(0);

  const cloud = page.getByRole("region", { name: "Cloud spending" });
  await expect(cloud).toContainText("USD 0.00 this month, of a USD 10 hard cap.");
  await expect(cloud.getByRole("meter", { name: "Cloud spending this month" })).toHaveAttribute("aria-valuemax", "10");
  await expect(cloud.getByText("Under the cap", { exact: true })).toBeVisible();
});

test("counts the signed-in devices and offers Axiom's two ways out", async ({ page }) => {
  await page.goto("/settings");
  const devices = page.getByRole("region", { name: "Devices" });
  await expect(devices.getByTestId("devices")).toHaveText(/^Signed in on \d+ devices?\.$/);
  await expect(devices.getByRole("button")).toHaveCount(2);
  await expect(devices.getByRole("button", { name: "Sign out", exact: true })).toBeVisible();
  await expect(devices.getByRole("button", { name: "Sign out everywhere", exact: true })).toBeVisible();
});

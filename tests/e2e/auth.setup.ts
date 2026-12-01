import { expect, test as setup } from "@playwright/test";
import { CLAIM_CODE, OWNER_STATE, resetAccount, savePassphrase } from "./support/owner";

setup("claim Bedrock with a generated passphrase", async ({ page }) => {
  await resetAccount();

  await page.goto(`/claim#${CLAIM_CODE}`);
  const shown = page.getByTestId("generated-passphrase");
  await expect(shown).toHaveText(/^[a-z-]+( [a-z-]+){6}$/);

  // "Another one" draws a fresh passphrase.
  const first = await shown.textContent();
  await page.getByRole("button", { name: "Another one" }).click();
  await expect(shown).not.toHaveText(first!);
  const passphrase = (await shown.textContent())!;

  // Claiming needs the "saved it" box.
  await page.getByTestId("claim").click();
  await expect(page).toHaveURL(/\/claim/);

  await page.getByLabel("I have saved this passphrase").check();
  await page.getByTestId("claim").click();
  await expect(page).toHaveURL("/");
  await expect(page.getByTestId("learn")).toBeVisible();

  const cookies = await page.context().cookies();
  const session = cookies.find((cookie) => cookie.name === "__Host-bedrock-session");
  expect(session).toMatchObject({ httpOnly: true, secure: true, sameSite: "Lax", path: "/" });
  expect(session!.value).toMatch(/^[A-Za-z0-9_-]{43}$/);

  savePassphrase(passphrase);
  await page.context().storageState({ path: OWNER_STATE });
});

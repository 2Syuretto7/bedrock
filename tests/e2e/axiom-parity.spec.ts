import { expect, test, type Page } from "@playwright/test";
import baseline from "./parity/axiom-baseline.json" with { type: "json" };
import { differences, measure, openSession, PAGES, SIZES } from "./parity/parity.mjs";
import { OWNER_STATE } from "./support/owner";

/*
 * Every kind of element looks exactly as it does in Axiom: the same type,
 * spacing, borders, fills and colours, at every screen size, and in a short
 * laptop window, where the home page sets its type for a short screen. Only
 * the accent differs, so link colours are not compared. The baseline is
 * measured from a running Axiom by scripts/axiom-baseline.mjs.
 */

type Measured = Record<string, Record<string, string> | null>;
type Paths = (typeof PAGES)[keyof typeof PAGES];

const SIZE_OF_PROJECT: Record<string, keyof typeof baseline> = {
  mobile: "mobile",
  tablet: "tablet",
  desktop: "desktop",
};

async function differencesOn(page: Page, name: string, paths: Paths, size: keyof typeof baseline) {
  await page.emulateMedia({ reducedMotion: "reduce" });
  if ("session" in paths) await page.addInitScript(openSession, paths.session.bedrock);
  await page.goto(paths.bedrock);
  await page.waitForLoadState("networkidle");
  const expected = (baseline[size] as Record<string, Measured>)[name];
  const actual = (await measure(page, name, "bedrock")) as Measured;
  return differences(expected, actual);
}

// The Map and an idea's page are measured before anything is learnt, in tests/e2e/fresh.spec.ts.
for (const [name, paths] of Object.entries(PAGES).filter(([, paths]) => !("fresh" in paths))) {
  test.describe(`matches Axiom: ${name}`, () => {
    if (!paths.signedIn) test.use({ storageState: { cookies: [], origins: [] } });

    test(`${paths.bedrock} has Axiom's type, spacing, borders and colours`, async ({ page }, info) => {
      const size = SIZE_OF_PROJECT[info.project.name];
      test.skip(!size, "Measured at the phone, tablet and laptop sizes");
      expect(await differencesOn(page, name, paths, size)).toEqual([]);
    });

    test(`${paths.bedrock} matches Axiom in a short laptop window too`, async ({ browser, baseURL }, info) => {
      test.skip(info.project.name !== "desktop", "The laptop project measures the short window");
      const context = await browser.newContext({
        ...SIZES.short,
        baseURL,
        storageState: paths.signedIn ? OWNER_STATE : undefined,
      });
      const page = await context.newPage();
      const found = await differencesOn(page, name, paths, "short");
      await context.close();
      expect(found).toEqual([]);
    });
  });
}

import { expect, test } from "@playwright/test";
import baseline from "./parity/axiom-baseline.json" with { type: "json" };
import { differences, measure, openSession, PAGES } from "./parity/parity.mjs";

/*
 * Every kind of element looks exactly as it does in Axiom: the same type,
 * spacing, borders, fills and colours, at every screen size. Only the accent
 * differs, so link colours are not compared. The baseline is measured from a
 * running Axiom by scripts/axiom-baseline.mjs.
 */

type Measured = Record<string, Record<string, string> | null>;

const SIZE_OF_PROJECT: Record<string, keyof typeof baseline> = {
  mobile: "mobile",
  tablet: "tablet",
  desktop: "desktop",
};

// The Map and an idea's page are measured before anything is learnt, in tests/e2e/fresh.spec.ts.
for (const [name, paths] of Object.entries(PAGES).filter(([, paths]) => !("fresh" in paths))) {
  test.describe(`matches Axiom: ${name}`, () => {
    if (!paths.signedIn) test.use({ storageState: { cookies: [], origins: [] } });

    test(`${paths.bedrock} has Axiom's type, spacing, borders and colours`, async ({ page }, info) => {
      const size = SIZE_OF_PROJECT[info.project.name];
      test.skip(!size, "Measured at the phone, tablet and laptop sizes");
      await page.emulateMedia({ reducedMotion: "reduce" });
      if ("session" in paths) await page.addInitScript(openSession, paths.session.bedrock);
      await page.goto(paths.bedrock);
      await page.waitForLoadState("networkidle");
      const expected = (baseline[size] as Record<string, Measured>)[name];
      const actual = (await measure(page, name, "bedrock")) as Measured;
      expect(differences(expected, actual)).toEqual([]);
    });
  });
}

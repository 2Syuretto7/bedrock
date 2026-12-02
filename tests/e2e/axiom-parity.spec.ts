import { expect, test } from "@playwright/test";
import baseline from "./parity/axiom-baseline.json" with { type: "json" };
import { measure, openSession, PAGES } from "./parity/parity.mjs";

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

/** Pixel values may differ by rounding only. */
function same(a: string, b: string) {
  if (a === b) return true;
  const px = /^(-?[\d.]+)px$/;
  const [ma, mb] = [a.match(px), b.match(px)];
  return Boolean(ma && mb && Math.abs(Number(ma[1]) - Number(mb[1])) <= 0.05);
}

function differences(expected: Measured, actual: Measured) {
  const out: string[] = [];
  for (const [id, styles] of Object.entries(expected)) {
    if (!styles) continue;
    const mine = actual[id];
    if (!mine) {
      out.push(`${id}: not found in Bedrock`);
      continue;
    }
    for (const [prop, value] of Object.entries(styles)) {
      if (!same(mine[prop] ?? "", value)) out.push(`${id} ${prop}: Axiom ${value}, Bedrock ${mine[prop]}`);
    }
  }
  return out;
}

for (const [name, paths] of Object.entries(PAGES)) {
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

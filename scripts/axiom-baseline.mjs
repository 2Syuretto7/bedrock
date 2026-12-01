#!/usr/bin/env node
/**
 * Measures a running Axiom and writes the baseline that Bedrock's parity
 * test compares against (tests/e2e/parity/axiom-baseline.json).
 *
 *   node scripts/axiom-baseline.mjs <axiom url> <signed-in storage state>
 *
 * Run Axiom locally (npm run build && npm run start in its repository), sign
 * in once and save the browser's storage state, then run this. Re-run it
 * whenever Axiom's look changes on purpose.
 */
import { writeFileSync } from "node:fs";
import { chromium } from "@playwright/test";
import { measure, PAGES, SIZES } from "../tests/e2e/parity/parity.mjs";

const [base, state] = process.argv.slice(2);
if (!base || !state) {
  console.error("Usage: node scripts/axiom-baseline.mjs <axiom url> <signed-in storage state>");
  process.exit(1);
}

const channel = process.env.PW_CHANNEL;
const browser = await chromium.launch(channel ? { channel } : {});
const baseline = {};
for (const [size, options] of Object.entries(SIZES)) {
  baseline[size] = {};
  for (const [name, paths] of Object.entries(PAGES)) {
    const context = await browser.newContext({
      ...options,
      reducedMotion: "reduce",
      storageState: paths.signedIn ? state : undefined,
    });
    const page = await context.newPage();
    await page.goto(new URL(paths.axiom, base).href);
    await page.waitForLoadState("networkidle");
    baseline[size][name] = await measure(page, name, "axiom");
    await context.close();
  }
}
await browser.close();

const file = new URL("../tests/e2e/parity/axiom-baseline.json", import.meta.url);
writeFileSync(file, `${JSON.stringify(baseline, null, 2)}\n`);
console.log(`Wrote ${file.pathname}`);

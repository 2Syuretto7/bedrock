#!/usr/bin/env node
/**
 * Measures a running Axiom and writes the baseline that Bedrock's parity
 * test compares against (tests/e2e/parity/axiom-baseline.json).
 *
 *   node scripts/axiom-baseline.mjs <axiom url> <signed-in storage state> [--only page,page]
 *
 * With --only, just those pages are measured and merged into the baseline,
 * leaving the rest as it was: for adding a new kind of element.
 *
 * Run Axiom locally (npm run build && npm run start in its repository), sign
 * in once and save the browser's storage state, then run this. Re-run it
 * whenever Axiom's look changes on purpose.
 */
import { readFileSync, writeFileSync } from "node:fs";
import { chromium } from "@playwright/test";
import { measure, openSession, PAGES, SIZES } from "../tests/e2e/parity/parity.mjs";

const args = process.argv.slice(2);
const onlyAt = args.indexOf("--only");
const only = onlyAt >= 0 ? args.splice(onlyAt, 2)[1].split(",") : null;
const [base, state] = args;
if (!base || !state) {
  console.error("Usage: node scripts/axiom-baseline.mjs <axiom url> <signed-in storage state> [--only page,page]");
  process.exit(1);
}

const channel = process.env.PW_CHANNEL;
const browser = await chromium.launch(channel ? { channel } : {});
const file = new URL("../tests/e2e/parity/axiom-baseline.json", import.meta.url);
const baseline = only ? JSON.parse(readFileSync(file, "utf8")) : {};
for (const [size, options] of Object.entries(SIZES)) {
  baseline[size] ??= {};
  for (const [name, paths] of Object.entries(PAGES)) {
    if (only && !only.includes(name)) continue;
    const context = await browser.newContext({
      ...options,
      reducedMotion: "reduce",
      storageState: paths.signedIn ? state : undefined,
    });
    if (paths.session) await context.addInitScript(openSession, paths.session.axiom);
    const page = await context.newPage();
    await page.goto(new URL(paths.axiom, base).href);
    await page.waitForLoadState("networkidle");
    baseline[size][name] = await measure(page, name, "axiom");
    await context.close();
  }
}
await browser.close();

writeFileSync(file, `${JSON.stringify(baseline, null, 2)}\n`);
console.log(`Wrote ${file.pathname}`);

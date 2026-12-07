import { readFileSync } from "node:fs";
import { chromium, expect, test, type Page } from "@playwright/test";
import lighthouse from "lighthouse";
import { OWNER_STATE } from "./support/owner";

/**
 * Accessibility and performance budgets for the key pages, at each of the
 * three sizes (every project runs them at its own), as in Axiom.
 *
 * - Accessibility: Lighthouse scores each page 95 or more, as well as the
 *   axe checks in smoke.spec.ts.
 * - Performance: the Core Web Vitals "good" marks, largest contentful paint
 *   within 2.5 seconds and layout shift within 0.1, and a cap on what a first
 *   visit downloads: its JavaScript, and everything together, compressed.
 * - The Python runtime (Pyodide) and the editor (CodeMirror) load only on the
 *   pages that run code, a lesson and a capstone: never on Home, the Map,
 *   Settings or the Portfolio.
 *
 * The byte caps sit a little above what the pages need today, so a change
 * that makes a page much heavier has to say why, by raising them here.
 */

const BUDGET = {
  lcpMs: 2500,
  cls: 0.1,
  /** JavaScript, compressed, as downloaded on a first visit. Home and the Map need about 200. */
  scriptKb: 320,
  /** Everything a first visit downloads, compressed: HTML, CSS, fonts, scripts. Home and the Map need about 390. */
  totalKb: 550,
  /** The Lighthouse accessibility score, out of 100. */
  accessibility: 95,
};

type Budgeted = { path: string; scriptKb?: number; totalKb?: number; why?: string };

const PAGES: Budgeted[] = [
  { path: "/" },
  { path: "/map" },
  { path: "/settings" },
  { path: "/portfolio" },
  {
    path: "/lessons/py-first-program",
    // Measured December 2026: about 400 KB of script at laptop size, once each lesson loaded only its own visual
    // (`components/viz/lazy.tsx`); before that every lesson carried every lesson's visuals, and 455 KB.
    scriptKb: 450,
    totalKb: 650,
    why: "A lesson runs code: the workbench beside it carries the editor (CodeMirror), the Python runtime's client and the Plots tab, and its visuals and written answers carry KaTeX and the maths field.",
  },
  {
    path: "/capstones/python-1",
    // Measured December 2026: about 505 KB of script and 690 in all at laptop size.
    scriptKb: 550,
    totalKb: 740,
    why: "A capstone holds a lesson's workbench and, besides it, the editors of its written parts, with KaTeX for their maths.",
  },
];

/** The pages that never run code, which must not download the runtime or the editor. */
const NO_CODE = ["/", "/map", "/settings", "/portfolio"];

type Vitals = { lcp: number; cls: number; scriptBytes: number; totalBytes: number };

/** Measures the page as it loads: paint, shift and bytes, from the browser's own timings. */
async function measure(page: Page, path: string): Promise<Vitals> {
  await page.goto(path, { waitUntil: "load" });
  return page.evaluate(
    () =>
      new Promise<Vitals>((resolve) => {
        let lcp = 0;
        let cls = 0;
        new PerformanceObserver((list) => {
          for (const e of list.getEntries()) lcp = Math.max(lcp, e.startTime);
        }).observe({ type: "largest-contentful-paint", buffered: true });
        new PerformanceObserver((list) => {
          for (const e of list.getEntries() as Array<PerformanceEntry & { value: number; hadRecentInput: boolean }>)
            if (!e.hadRecentInput) cls += e.value;
        }).observe({ type: "layout-shift", buffered: true });
        // Give late paints and shifts a moment to land.
        setTimeout(() => {
          const resources = performance.getEntriesByType("resource") as PerformanceResourceTiming[];
          const nav = performance.getEntriesByType("navigation")[0] as PerformanceResourceTiming;
          const scripts = resources.filter((r) => r.initiatorType === "script" || /\.m?js(\?|$)/.test(r.name));
          const sum = (rs: PerformanceResourceTiming[]) =>
            rs.reduce((a, r) => a + (r.transferSize || r.encodedBodySize || 0), 0);
          resolve({
            lcp,
            cls,
            scriptBytes: sum(scripts),
            totalBytes: sum(resources) + (nav?.transferSize || nav?.encodedBodySize || 0),
          });
        }, 1500);
      }),
  );
}

/** The session cookie and any preview bypass, so Lighthouse sees the signed-in pages. */
function lighthouseHeaders(): Record<string, string> {
  const state = JSON.parse(readFileSync(OWNER_STATE, "utf8")) as { cookies: Array<{ name: string; value: string }> };
  const headers: Record<string, string> = { Cookie: state.cookies.map((c) => `${c.name}=${c.value}`).join("; ") };
  const bypass = process.env.VERCEL_AUTOMATION_BYPASS_SECRET;
  if (bypass) headers["x-vercel-protection-bypass"] = bypass;
  return headers;
}

test.describe("budgets", () => {
  for (const { path, scriptKb = BUDGET.scriptKb, totalKb = BUDGET.totalKb } of PAGES) {
    test(`${path} loads within the performance budget`, async ({ page }) => {
      // A cold first visit: nothing cached.
      const v = await measure(page, path);
      test.info().annotations.push({
        type: "vitals",
        description: `LCP ${Math.round(v.lcp)} ms, CLS ${v.cls.toFixed(3)}, JS ${Math.round(v.scriptBytes / 1024)} KB, total ${Math.round(v.totalBytes / 1024)} KB`,
      });
      expect(v.lcp, "largest contentful paint, ms").toBeLessThanOrEqual(BUDGET.lcpMs);
      expect(v.cls, "cumulative layout shift").toBeLessThanOrEqual(BUDGET.cls);
      expect(v.scriptBytes / 1024, "JavaScript, KB compressed").toBeLessThanOrEqual(scriptKb);
      expect(v.totalBytes / 1024, "everything, KB compressed").toBeLessThanOrEqual(totalKb);
    });
  }

  for (const path of NO_CODE) {
    test(`${path} loads neither the Python runtime nor the editor`, async ({ page }) => {
      const python: string[] = [];
      const editor: string[] = [];
      const reading: Promise<void>[] = [];
      page.on("request", (request) => {
        if (/\/pyodide\/|python-worker|\.whl(\?|$)|\.wasm(\?|$)/i.test(request.url())) python.push(request.url());
      });
      page.on("response", (response) => {
        if (response.request().resourceType() !== "script") return;
        reading.push(
          response
            .text()
            .then((body) => {
              // CodeMirror's view names its root element cm-editor; nothing else in Bedrock does.
              if (body.includes("cm-editor")) editor.push(response.url());
            })
            .catch(() => {}),
        );
      });
      await page.goto(path, { waitUntil: "load" });
      await page.waitForTimeout(1500);
      await Promise.all(reading);
      expect(python, "Python runtime requests").toEqual([]);
      expect(editor, "scripts carrying the editor").toEqual([]);
    });
  }

  test("every key page scores 95 or more for accessibility in Lighthouse", async ({}, info) => {
    test.setTimeout(240_000);
    const viewport = info.project.use.viewport!;
    const mobile = viewport.width < 1024;
    const port = 9300 + info.parallelIndex;
    const browser = await chromium.launch({
      ...info.project.use.launchOptions,
      ...(info.project.use.channel ? { channel: info.project.use.channel } : {}),
      args: [...(info.project.use.launchOptions?.args ?? []), `--remote-debugging-port=${port}`],
    });
    try {
      const baseURL = String(info.project.use.baseURL);
      const failures: string[] = [];
      for (const { path } of PAGES) {
        const result = await lighthouse(new URL(path, baseURL).toString(), {
          port,
          output: "json",
          logLevel: "error",
          onlyCategories: ["accessibility"],
          extraHeaders: lighthouseHeaders(),
          formFactor: mobile ? "mobile" : "desktop",
          screenEmulation: {
            mobile,
            width: viewport.width,
            height: viewport.height,
            deviceScaleFactor: mobile ? 2 : 1,
            disabled: false,
          },
          throttlingMethod: "provided",
        });
        const category = result?.lhr.categories.accessibility;
        const score = Math.round((category?.score ?? 0) * 100);
        info.annotations.push({ type: "accessibility", description: `${path}: ${score}` });
        if (score < BUDGET.accessibility) {
          const failing = (category?.auditRefs ?? [])
            .filter((r) => r.weight > 0 && (result!.lhr.audits[r.id]?.score ?? 1) < 1)
            .map((r) => r.id);
          failures.push(`${path} scored ${score}: ${failing.join(", ")}`);
        }
      }
      expect(failures).toEqual([]);
    } finally {
      await browser.close();
    }
  });
});

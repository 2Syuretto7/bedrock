import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { expect, test } from "vitest";
import { BASE_BANKS } from "@/content/bank";
import type { ReactNode } from "react";
import { BODIES } from "@/content/lessons/bodies";
import { lessonSpec } from "@/content/lessons";
import { fixFor, LEAST, readingBase, type Recipe, type Recipes } from "@/content/reading";
import { seeded } from "@/engine/review/random";
import { lessonText } from "@/lib/tutor/lesson-text";

/**
 * Derives the reading questions (content/reading.ts) from every "what does
 * this print" program in the bank, in real Python (scripts/derive-reading.py),
 * and writes the recipes to content/reading/recipes.json. LESSON=<id> derives
 * one lesson's again and keeps the rest.
 */

/** Seeds each generated program is made with: different programs from each template. */
const SEEDS = [1, 2, 3, 4, 5, 6, 7, 8];
/** Recipes of each kind kept for an idea. */
const LIMIT = 24;
const FILE = join(process.cwd(), "content/reading/recipes.json");

/**
 * Whether a bug's put-right line is in the lesson's own text, which the
 * tutor reads: then it is never set as a program to fix, whose model program
 * the tutor must not carry (tests/unit/lesson-text.test.tsx). The lines
 * checked are those of the fixed program that the question does not show.
 */
function shownIn(body: string, recipe: Recipe, lesson: string): boolean {
  const item = fixFor(recipe, BASE_BANKS[lesson]);
  if (!item) return false;
  const given = `${item.prompt}\n${item.question.starterCode}\n${item.question.tests}`;
  return item.solution
    .split("\n")
    .map((line) => line.trim())
    .some((line) => line.length >= 12 && !line.startsWith("#") && !given.includes(line) && body.includes(line));
}

function slotOrder(lesson: string): string[] {
  const body = readFileSync(join(process.cwd(), `content/lessons/${lesson}/body.tsx`), "utf8");
  return [...body.matchAll(/<Slot id="([^"]+)"/g)].map((m) => m[1]);
}

test("derives the reading questions", () => {
  const only = process.env.LESSON;
  const bases = [];
  for (const [lesson, bank] of Object.entries(BASE_BANKS)) {
    // Python and Software lessons: the maths lessons' few programs check a sum, not a reading of code.
    if (!/^(py|ds|sys)-/.test(lesson) || (only && lesson !== only)) continue;
    for (const template of bank) {
      for (const seed of template.fixed ? [null] : SEEDS) {
        const item = template.make(seeded(seed ?? 0));
        const base = readingBase(item);
        if (!base) continue;
        bases.push({
          lesson,
          concept: template.concept,
          template: template.id,
          version: template.version,
          seed,
          slot: template.slot,
          ...base,
        });
      }
    }
  }
  const folder = mkdtempSync(join(tmpdir(), "reading-"));
  writeFileSync(join(folder, "job.json"), JSON.stringify({ bases, limit: LIMIT, seed: 1 }));
  const ran = spawnSync(
    "python3",
    ["-I", "scripts/derive-reading.py", join(folder, "job.json"), join(folder, "out.json")],
    {
      stdio: ["ignore", "inherit", "inherit"],
    },
  );
  expect(ran.status).toBe(0);
  const found = JSON.parse(readFileSync(join(folder, "out.json"), "utf8")) as Record<
    string,
    Record<string, Omit<Recipes[string][string], "slot">>
  >;
  const kept: Recipes = only ? (JSON.parse(readFileSync(FILE, "utf8")) as Recipes) : {};
  const slotOf = new Map(bases.map((b) => [b.template, b.slot]));
  for (const [lesson, ideas] of Object.entries(found)) {
    const order = slotOrder(lesson);
    const body = lessonText(lessonSpec(lesson)!, BODIES[lesson] as () => ReactNode).body;
    kept[lesson] = {};
    for (const [concept, found] of Object.entries(ideas)) {
      // Too few of a kind would ask the same few questions again and again: none is better.
      const enough = <T>(list: T[]) => (list.length >= LEAST ? list : []);
      const bug = enough(found.bug).map((r) => (shownIn(body, r, lesson) ? { ...r, shown: 1 as const } : r));
      const recipes = { bug, gap: enough(found.gap), number: enough(found.number) };
      const used = [...recipes.bug, ...recipes.gap, ...recipes.number].map((r) => slotOf.get(r.t)!);
      if (used.length === 0) continue;
      // After the last part any of its programs asks about, so every question sits after what it needs.
      const slot = used.reduce((a, b) => (order.indexOf(b) > order.indexOf(a) ? b : a));
      kept[lesson][concept] = { slot, ...recipes };
    }
  }
  const sorted = Object.fromEntries(Object.entries(kept).sort(([a], [b]) => a.localeCompare(b)));
  writeFileSync(FILE, JSON.stringify(sorted, null, 2) + "\n");
});

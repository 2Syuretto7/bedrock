import { describe, expect, it } from "vitest";
import { BANKS, BASE_BANKS } from "@/content/bank";
import { allModules } from "@/content/curriculum";
import { readingBase, RECIPES, staleRecipes } from "@/content/reading";
import { lessonSpec } from "@/content/lessons";
import { asksWhatItPrints } from "@/engine/learn/items";
import { chooseItems, PRINTS_PER_IDEA } from "@/engine/learn/select";
import { seeded } from "@/engine/review/random";

/**
 * The reading questions derived from the bank's "what does this print"
 * programs (content/reading.ts), as Arnav asked for questions that running
 * the code cannot answer. The bank's tests run every one in real Python
 * (tests/unit/bank.test.ts); these check that every recipe still matches
 * the program it was derived from, and that every Python and Software idea
 * that asks what a program prints has questions of other kinds besides.
 */
describe("the reading questions", () => {
  it("match the programs they were derived from: run npm run derive:reading after changing one", () => {
    for (const [lesson, bank] of Object.entries(BASE_BANKS)) {
      const stale = staleRecipes(lesson, bank);
      expect(
        stale.map((r) => `${r.t} line ${r.line}`),
        lesson,
      ).toEqual([]);
    }
  });

  it("come from Python and Software lessons, from programs that ask what they print", () => {
    for (const [lesson, ideas] of Object.entries(RECIPES)) {
      expect(lesson).toMatch(/^(py|ds|sys)-/);
      const bank = new Map(BASE_BANKS[lesson].map((t) => [t.id, t]));
      for (const idea of Object.values(ideas))
        for (const r of [...idea.bug, ...idea.gap, ...idea.number]) {
          const template = bank.get(r.t)!;
          expect(readingBase(template.make(seeded(r.s ?? 0))), `${lesson}: ${r.t}`).not.toBeNull();
        }
    }
  });

  it("leave every Python and Software lesson's sets asking what a program prints once on each idea at most", () => {
    const over: string[] = [];
    const programming = new Set(
      allModules()
        .filter((m) => /^(python|software)-/.test(m.id))
        .flatMap((m) => m.lessons),
    );
    for (const [lesson, bank] of Object.entries(BANKS)) {
      if (!programming.has(lesson)) continue;
      const ideas = lessonSpec(lesson)!.teaches.map((c) => c.id);
      const itemsByConcept = new Map(ideas.map((c) => [c, bank.filter((t) => t.concept === c)]));
      const served = new Map<string, number>();
      // The first set and four more, as Practise again serves them, each preferring what was served least.
      for (let round = 1; round <= 5; round++) {
        const set = chooseItems({
          purpose: "lesson",
          conceptIds: ideas,
          itemsByConcept,
          served,
          progress: new Map(),
          typical: new Map(),
          random: () => 0.5,
        });
        for (const idea of ideas) {
          const prints = set.filter((t) => t.concept === idea && t.prints).length;
          if (prints > PRINTS_PER_IDEA) over.push(`${lesson} ${idea}, set ${round}: ${prints}`);
        }
        for (const t of set) served.set(t.id, (served.get(t.id) ?? 0) + 1);
      }
    }
    expect(over).toEqual([]);
  });

  it("are marked as never asking what a program prints, and those that do are marked", () => {
    for (const bank of Object.values(BANKS))
      for (const t of bank) expect(!!t.prints, t.id).toBe(asksWhatItPrints(t.make(seeded(0))));
  });
});

import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { SEQUENCE } from "@/content/curriculum";
import { LESSONS } from "@/content/lessons";
import { REVIEWS } from "@/content/lessons/reviews";
import { SCHOOL_REVIEW } from "@/content/review/school";
import { checkAnswer, normaliseOutput, type Answer, type AnswerKey } from "@/engine/assess/answers";
import { fingerprint } from "@/engine/review/fingerprint";
import { DAY, firstMemory, memoryNow, replay, reviewMemory } from "@/engine/review/memory";
import { promptParts } from "@/engine/review/prompt";
import { seeded } from "@/engine/review/random";
import { chooseConcepts, REVIEW_SIZE, type Candidate } from "@/engine/review/select";
import type { ReviewItem, ReviewTemplate } from "@/engine/review/types";
import { hasPython, runPython, type PythonJob } from "./support/python";

/**
 * The review checks: every idea taught so far has a generator, every
 * generator makes well-formed and varied questions, and every generated
 * answer agrees with a real run of Python.
 */

const SEEDS = 40;
const templates: ReviewTemplate[] = [...SCHOOL_REVIEW, ...Object.values(REVIEWS).flat()];
const items = templates.map((template) => ({
  template,
  made: Array.from({ length: SEEDS }, (_, seed) => template.make(seeded(seed * 7919 + 13))),
}));

/** The answer a learner who knows it would give. */
function rightAnswer(key: AnswerKey): Answer {
  switch (key.kind) {
    case "number":
      return { kind: "number", text: String(key.value) };
    case "expression":
      return { kind: "expression", latex: key.expected };
    case "choice":
      return { kind: "choice", selected: key.correct };
    case "output":
      return { kind: "output", text: key.expected };
  }
}

const between = (text: string) => /`([^`]*)`/.exec(text)?.[1] ?? null;

describe("review coverage", () => {
  it("has generators for every idea each lesson in the sequence teaches, and only those", () => {
    for (const id of SEQUENCE) {
      const taught = LESSONS[id].teaches.map((concept) => concept.id).sort();
      const covered = [...new Set((REVIEWS[id] ?? []).map((template) => template.concept))].sort();
      expect(covered, id).toEqual(taught);
    }
  });

  it("gives every template a unique id", () => {
    const ids = templates.map((template) => template.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("has school arithmetic for the first lesson, which has nothing earlier to review", () => {
    expect(new Set(SCHOOL_REVIEW.map((template) => template.concept)).size).toBeGreaterThanOrEqual(REVIEW_SIZE);
  });

  it("keeps generated answers on the server", () => {
    const root = process.cwd();
    const files = (dir: string): string[] =>
      readdirSync(dir, { withFileTypes: true }).flatMap((entry) =>
        entry.isDirectory()
          ? files(join(dir, entry.name))
          : /\.(ts|tsx)$/.test(entry.name)
            ? [join(dir, entry.name)]
            : [],
      );
    const serverOnly = [
      ...readdirSync(join(root, "content/lessons"), { withFileTypes: true })
        .filter((entry) => entry.isDirectory() && existsSync(join(root, "content/lessons", entry.name, "review.ts")))
        .map((entry) => join(root, "content/lessons", entry.name, "review.ts")),
      join(root, "content/lessons/reviews.ts"),
      join(root, "content/review/index.ts"),
      join(root, "content/review/school.ts"),
      join(root, "lib/review.ts"),
    ];
    for (const file of serverOnly) expect(readFileSync(file, "utf8").startsWith('import "server-only";'), file).toBe(true);
    // Only the registries, the review engine and the marking action reach the templates.
    const allowed = ["content/lessons/reviews.ts", "content/review/index.ts", "lib/review.ts"];
    for (const dir of ["app", "components", "lib", "engine", "content"]) {
      for (const file of files(join(root, dir))) {
        const source = readFileSync(file, "utf8");
        const reaches = /from "(\.\/[^"]+\/review|@\/content\/lessons\/reviews|@\/content\/review|\.\/school)"/.test(source);
        if (reaches) expect(allowed.some((path) => file.endsWith(path)), `${file} reaches review answers`).toBe(true);
        if (source.startsWith('"use client"')) expect(/@\/lib\/review"/.test(source), `${file} is a client file`).toBe(false);
      }
    }
  });
});

describe("each review generator", () => {
  for (const { template, made } of items) {
    it(`${template.id}: makes the same question from the same seed`, () => {
      expect(template.make(seeded(99))).toEqual(template.make(seeded(99)));
    });

    it(`${template.id}: makes well-formed questions whose key marks its own answer right`, () => {
      for (const item of made) {
        const label = `${template.id}: ${item.prompt}`;
        expect(item.prompt.trim().length, label).toBeGreaterThan(10);
        expect(item.explanation.length, label).toBeGreaterThan(20);
        expect(item.hints.length, label).toBeGreaterThanOrEqual(1);
        for (const hint of item.hints) expect(hint.trim().length, label).toBeGreaterThan(5);
        expect(item.key.kind, label).toBe(item.question.kind);
        // Maths in the prompt is balanced, so it typesets.
        expect((item.prompt.match(/\$/g) ?? []).length % 2, label).toBe(0);
        expect(promptParts(item.prompt).length, label).toBeGreaterThan(0);
        // Explanations and hints are plain text: no maths markup.
        expect(/\\(frac|times|overline)|\$/.test(item.explanation + item.hints.join(" ")), label).toBe(false);
        if (item.question.kind === "choice" && item.key.kind === "choice") {
          expect(item.question.options.length, label).toBeGreaterThanOrEqual(3);
          expect(new Set(item.question.options).size, label).toBe(item.question.options.length);
          expect(item.key.options, label).toBe(item.question.options.length);
        }
        if (item.question.kind === "output") expect(normaliseOutput(item.question.code).length, label).toBeGreaterThan(0);
        if (item.question.kind === "number" && item.question.code) expect(item.run, `${label} checks its code`).toBeDefined();
        if (item.key.kind === "output") expect(normaliseOutput(item.key.expected).length, label).toBeGreaterThan(0);
        expect(checkAnswer(item.key, rightAnswer(item.key)).correct, label).toBe(true);
      }
    });

    it(`${template.id}: varies, so a review never has to repeat itself`, () => {
      const prints = new Set(made.map(fingerprint));
      expect(prints.size, template.id).toBeGreaterThanOrEqual(SEEDS / 2);
    });
  }
});

describe("choosing what to review", () => {
  const now = new Date("2026-12-01T09:00:00Z");
  const candidates: Candidate[] = [
    { concept: "a.one", lessonId: "a", dependents: 3 },
    { concept: "a.two", lessonId: "a", dependents: 0 },
    { concept: "b.one", lessonId: "b", dependents: 1 },
    { concept: "c.one", lessonId: "c", dependents: 0 },
    { concept: "d.one", lessonId: "d", dependents: 0 },
  ];

  it("asks exactly three, from different lessons where it can", () => {
    const chosen = chooseConcepts({ candidates, memories: new Map(), now, leansOn: new Set() });
    expect(chosen).toHaveLength(REVIEW_SIZE);
    expect(new Set(chosen.map((c) => c.split(".")[0])).size).toBe(REVIEW_SIZE);
  });

  it("puts the most faded ideas first, and leaves freshly practised ones", () => {
    const memories = replay([
      { concept: "a.one", at: new Date(now.getTime() - 60_000), rating: 3 },
      { concept: "b.one", at: new Date(now.getTime() - 60_000), rating: 3 },
      { concept: "c.one", at: new Date(now.getTime() - 40 * DAY), rating: 3 },
    ]);
    const chosen = chooseConcepts({ candidates, memories, now, leansOn: new Set() });
    expect(chosen).toContain("d.one");
    expect(chosen).toContain("c.one");
    expect(chosen).not.toContain("b.one");
  });

  it("fills up from one lesson when fewer lessons came before", () => {
    const chosen = chooseConcepts({ candidates: candidates.slice(0, 2), memories: new Map(), now, leansOn: new Set() });
    expect(chosen.sort()).toEqual(["a.one", "a.two"]);
  });

  it("forgets on the FSRS curve: recall falls with time and a good review makes memory last longer", () => {
    const learnt = firstMemory(3, now);
    expect(memoryNow(learnt, now)).toBeCloseTo(1, 6);
    expect(memoryNow(learnt, new Date(now.getTime() + learnt.stability * DAY))).toBeCloseTo(0.9, 6);
    const later = new Date(now.getTime() + 5 * DAY);
    const reviewed = reviewMemory(learnt, 3, later);
    expect(reviewed.stability).toBeGreaterThan(learnt.stability);
    expect(reviewMemory(learnt, 1, later).stability).toBeLessThan(reviewed.stability);
    expect(memoryNow(null, now)).toBe(0);
  });
});

describe.skipIf(!hasPython && !process.env.CI)("every review answer, checked against real Python", () => {
  type Check = { id: string; job: PythonJob; verify: (result: ReturnType<typeof runPython>[number]) => void };
  const checks: Check[] = [];

  const add = (template: ReviewTemplate, item: ReviewItem, index: number) => {
    const id = `${template.id} #${index}`;
    const q = item.question;
    if (q.kind === "output") {
      checks.push({
        id,
        job: { code: q.code },
        verify: ({ printed }) => {
          if (item.key.kind === "output") expect(normaliseOutput(printed), `${id}\n${q.code}`).toBe(normaliseOutput(item.key.expected));
        },
      });
      return;
    }
    const code = "code" in q ? q.code : undefined;
    if (code && item.run) {
      const run = item.run;
      checks.push({
        id,
        job: typeof run === "object" ? { code, value: run.value } : { code },
        verify: ({ report, printed, value }) => {
          if (run === "stdout" || run === "error") {
            if (q.kind !== "choice" || item.key.kind !== "choice") throw new Error(`${id}: ${run} needs a choice`);
            const option = between(q.options[item.key.correct]);
            if (run === "stdout") {
              expect(report.status, `${id}\n${code}`).toBe("ok");
              expect(normaliseOutput(printed), `${id}\n${code}`).toBe(normaliseOutput(option ?? ""));
            } else {
              expect(report.status, `${id}\n${code}`).toBe("error");
              expect(report.error?.type, `${id}\n${code}`).toBe(option);
            }
          } else if (run === "line") {
            expect(report.status, `${id}\n${code}`).toBe("error");
            if (item.key.kind === "number") expect(report.error?.line, `${id}\n${code}`).toBe(item.key.value);
          } else {
            expect(value, `${id}: the expression could not be read`).toMatchObject({ ok: true });
            if (item.key.kind === "number" && value?.ok) expect(Number(value.json), `${id}\n${code}`).toBeCloseTo(item.key.value, 9);
          }
        },
      });
      return;
    }
    if (item.check) {
      const expression =
        item.key.kind === "expression"
          ? `[__import__("fractions").Fraction(${item.check}).numerator, __import__("fractions").Fraction(${item.check}).denominator]`
          : item.check;
      checks.push({
        id,
        job: { code: "", value: expression },
        verify: ({ value }) => {
          expect(value, `${id}: ${item.check}`).toMatchObject({ ok: true });
          if (!value?.ok) return;
          if (item.key.kind === "number") {
            expect(Number(value.json), `${id}: ${item.check}`).toBeCloseTo(item.key.value, 9);
          } else if (item.key.kind === "expression") {
            const [p, q] = value.json as [number, number];
            const expected = q === 1 ? String(p) : p < 0 ? `-\\frac{${-p}}{${q}}` : `\\frac{${p}}{${q}}`;
            expect(item.key.expected, `${id}: ${item.check}`).toBe(expected);
          }
        },
      });
    }
  };

  for (const { template, made } of items) made.forEach((item, index) => add(template, item, index));

  const results = checks.length > 0 && hasPython ? runPython(checks.map((check) => check.job)) : [];

  it("checks most generated answers against Python", () => {
    expect(hasPython).toBe(true);
    expect(checks.length).toBeGreaterThan(templates.length * SEEDS * 0.8);
  });

  it("finds every generated answer right", () => {
    for (const [index, check] of checks.entries()) check.verify(results[index]);
  });
});

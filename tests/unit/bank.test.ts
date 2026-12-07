import { ComputeEngine } from "@cortex-js/compute-engine";
import { beforeAll, describe, expect, it } from "vitest";
import { BANK, BANKS } from "@/content/bank";
import { checkAnswer, normaliseOutput, type Answer, type AnswerKey } from "@/engine/assess/answers";
import { itemFingerprint } from "@/engine/learn/fingerprint";
import { CRITERIA, FAILURE_KINDS, GENRES, numberLines, rubricVerdict } from "@/engine/assess/rubric";
import {
  isCode,
  isWritten,
  type BankItem,
  type BankTemplate,
  type CodeItem,
  type QuickItem,
  type WrittenItem,
} from "@/engine/learn/items";
import { seeded } from "@/engine/review/random";
import { pytestValue } from "./support/pytest";
import { hasPython, runPythonInParallel, type PythonJob, type PythonResult } from "./support/python";

/**
 * The bank checks, as Axiom's item checks: every question, written or
 * generated, is well formed, its key marks its own answer right, generators
 * vary so a question is never repeated, and every answer agrees with a real
 * run of Python. Code questions: the model program passes every test and
 * the starter code fails one. Proofs: the rubric is built from the shared
 * criteria, and each anchored example answer's marks agree with it.
 */

const SEEDS = 40;
/** BANK_LESSON=<lesson id> checks one lesson's bank, while writing it. */
const only = process.env.BANK_LESSON;
const made = (only ? BANKS[only] : BANK).map((template) => ({
  template,
  items: template.fixed
    ? [template.make(seeded(1))]
    : Array.from({ length: SEEDS }, (_, seed) => template.make(seeded(seed * 7919 + 13))),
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
    case "word":
      return { kind: "word", text: key.expected };
  }
}

const between = (text: string) => /`([^`]*)`/.exec(text)?.[1] ?? null;

/** The single-letter unknowns in a Python check, for algebra, and the points they are compared at. */
const unknowns = (check: string) => [...new Set(check.replace(/"[^"]*"/g, "").match(/\b[a-z]\b/g) ?? [])].sort();
const POINTS = [
  [2, 3, 5],
  [-1, 4, 7],
  [0.5, -3, 2],
  [7, 0, -2],
  [-4, 1.5, 3],
];
const engine = new ComputeEngine();

function checkQuick(label: string, item: QuickItem, generated: boolean) {
  expect(item.explanation.length, label).toBeGreaterThan(20);
  expect(item.key.kind, label).toBe(item.question.kind);
  // Explanations and hints are plain text with code between backticks: no maths markup.
  expect(/\\(frac|times|overline)|\$/.test(item.explanation + item.hints.join(" ")), label).toBe(false);
  if (item.question.kind === "choice" && item.key.kind === "choice") {
    expect(item.question.options.length, label).toBeGreaterThanOrEqual(generated ? 3 : 2);
    expect(new Set(item.question.options).size, label).toBe(item.question.options.length);
    expect(item.key.options, label).toBe(item.question.options.length);
    expect(item.key.correct, label).toBeLessThan(item.question.options.length);
  }
  if (item.question.kind === "output") expect(normaliseOutput(item.question.code).length, label).toBeGreaterThan(0);
  // A generated question about code is checked against a run of it; a written one may show a traceback instead.
  if (generated && (item.question.kind === "number" || item.question.kind === "word") && item.question.code)
    expect(item.run, `${label} checks its code`).toBeDefined();
  // A typed word is a word or a name, a few words at most, never a sentence.
  if (item.key.kind === "word") expect(item.key.expected.trim().split(/\s+/).length, label).toBeLessThanOrEqual(4);
  if (item.run) expect("code" in item.question && item.question.code, `${label} checks a run of no code`).toBeTruthy();
  if (item.key.kind === "output") expect(normaliseOutput(item.key.expected).length, label).toBeGreaterThan(0);
  expect(checkAnswer(item.key, rightAnswer(item.key)).correct, label).toBe(true);
}

function checkCode(label: string, item: CodeItem) {
  expect(item.question.fileName, label).toMatch(/^[a-z_]+\.py$/);
  expect(item.question.tests, label).toMatch(/def test_/);
  expect(item.solution.trim().length, label).toBeGreaterThan(0);
  expect(item.question.starterCode, label).not.toBe(item.solution);
}

/** Every idea in the bank, so a rubric can only send real ideas back into review. */
const IDEAS = new Set(BANK.map((t) => t.concept));

function checkWritten(label: string, template: BankTemplate, item: WrittenItem) {
  expect(template.fixed, `${label}: a proof is written once`).toBe(true);
  expect(template.mode, `${label}: a proof is slow`).toBe("reasoning");
  expect(template.seconds, `${label}: a proof is untimed`).toBeUndefined();
  expect(GENRES, label).toContain(item.question.genre);
  const shared = CRITERIA[item.question.genre];
  const ids = item.rubric.map((r) => r.criterion);
  expect(ids.length, `${label}: two to six criteria`).toBeGreaterThanOrEqual(2);
  expect(ids.length, `${label}: two to six criteria`).toBeLessThanOrEqual(6);
  expect(new Set(ids).size, `${label}: each criterion once`).toBe(ids.length);
  for (const r of item.rubric) {
    expect(Object.keys(shared), label).toContain(r.criterion);
    expect(r.guide.trim().length, `${label}: ${r.criterion} says what full marks look like`).toBeGreaterThanOrEqual(10);
    for (const c of r.concepts ?? []) expect(IDEAS.has(c), `${label}: ${c} is an idea`).toBe(true);
  }
  // The page names the criteria, and only names them.
  expect(item.question.criteria, label).toEqual(item.rubric.map((r) => shared[r.criterion].label));
  expect(item.solution.trim().length, label).toBeGreaterThan(40);
  expect((item.solution.match(/\$/g) ?? []).length % 2, `${label}: maths in the solution is balanced`).toBe(0);
  for (const a of item.alternatives) expect(a.trim().length, label).toBeGreaterThanOrEqual(10);

  expect(item.anchors.length, `${label}: three to five anchored answers`).toBeGreaterThanOrEqual(3);
  expect(item.anchors.length, `${label}: three to five anchored answers`).toBeLessThanOrEqual(5);
  const verdicts = item.anchors.map((a) => {
    const where = `${label}: anchor "${a.label}"`;
    expect(a.answer.trim().length, where).toBeGreaterThanOrEqual(10);
    expect(Object.keys(a.scores).sort(), `${where} marks every criterion`).toEqual([...ids].sort());
    const lines = numberLines(a.answer).length;
    if (a.failsAt === null) expect(a.failure, `${where} names no failure without a line`).toBeUndefined();
    else {
      expect(a.failsAt, `${where} fails at one of its lines`).toBeLessThanOrEqual(lines);
      expect(FAILURE_KINDS, `${where} names its failure`).toContain(a.failure);
    }
    return rubricVerdict(Object.values(a.scores), a.failsAt);
  });
  expect(verdicts, `${label}: an anchor passes`).toContain(true);
  expect(verdicts, `${label}: an anchor fails`).toContain(false);
}

describe("each question in the bank", () => {
  for (const { template, items } of made) {
    it(`${template.id}: is the same question from the same seed`, () => {
      expect(template.make(seeded(99))).toEqual(template.make(seeded(99)));
    });

    it(`${template.id}: is well formed, and its key marks its own answer right`, () => {
      for (const item of items) {
        const label = `${template.id}: ${item.prompt}`;
        expect(item.prompt.trim().length, label).toBeGreaterThan(10);
        // Maths in the prompt is balanced, so it typesets.
        expect((item.prompt.replace(/`[^`]*`/g, "").match(/\$/g) ?? []).length % 2, label).toBe(0);
        expect(item.hints.length, label).toBeGreaterThanOrEqual(1);
        for (const hint of item.hints) expect(hint.trim().length, label).toBeGreaterThan(5);
        if (isCode(item)) checkCode(label, item);
        else if (isWritten(item)) checkWritten(label, template, item);
        else checkQuick(label, item, !template.fixed);
        // A reasoning question is a short answer (System 1) or a long one (System 2), never a choice; a fluency one is served as a choice (./choices.test.ts).
        if (template.mode === "reasoning")
          expect(item.question.kind, `${label} is reasoning, so typed`).not.toBe("choice");
      }
    });

    if (!template.fixed) {
      it(`${template.id}: varies, so a question never has to repeat itself`, () => {
        const prints = new Set(items.map(itemFingerprint));
        expect(prints.size, template.id).toBeGreaterThanOrEqual(SEEDS / 2);
      });
    }
  }
});

describe.skipIf(!hasPython && !process.env.CI)("every answer in the bank, checked against real Python", () => {
  type Check = { id: string; job: PythonJob; verify: (result: PythonResult) => void };
  const checks: Check[] = [];
  /** Generated questions with nothing to run: a few choices about maths that no expression settles. */
  let unchecked = 0;
  let generated = 0;

  const add = (template: BankTemplate, item: BankItem, index: number) => {
    // A proof is graded against its rubric, not run.
    if (isWritten(item)) return;
    const id = template.fixed ? template.id : `${template.id} #${index}`;
    if (!template.fixed) generated += 1;
    if (isCode(item)) {
      const { tests, fileName, starterCode } = item.question;
      checks.push({
        id: `${id}: the model program passes every test`,
        job: { code: item.solution, tests, file: fileName },
        verify: ({ report }) => {
          expect(report.status, `${id} ${JSON.stringify(report.error)}`).toBe("ok");
          expect(report.tests?.length, id).toBeGreaterThanOrEqual(2);
          const failing = report.tests?.filter((test) => test.status !== "passed");
          expect(failing, `${id} ${JSON.stringify(failing)}`).toEqual([]);
        },
      });
      checks.push({
        id: `${id}: the starter code fails a test`,
        job: { code: starterCode, tests, file: fileName },
        verify: ({ report }) => {
          expect(report.status !== "ok" || report.tests?.some((test) => test.status !== "passed"), id).toBe(true);
        },
      });
      return;
    }
    const q = item.question;
    if (q.kind === "output") {
      checks.push({
        id,
        job: { code: q.code },
        verify: ({ printed }) => {
          // A program that stops with an error still prints everything before it.
          if (item.key.kind === "output")
            expect(normaliseOutput(printed), `${id}\n${q.code}`).toBe(normaliseOutput(item.key.expected));
        },
      });
      return;
    }
    const code = "code" in q ? q.code : undefined;
    if (code && item.run) {
      const run = item.run;
      checks.push({
        id,
        job:
          typeof run !== "object"
            ? { code }
            : "pytest" in run
              ? { code, value: pytestValue(code, run.pytest) }
              : { code, value: run.value },
        verify: ({ report, printed, value }) => {
          if ((run === "stdout" || run === "error") && item.key.kind === "word") {
            // A typed word: what the code prints, or the name of the error it stops with.
            if (run === "stdout") {
              expect(report.status, `${id}\n${code}`).toBe("ok");
              expect(normaliseOutput(printed), `${id}\n${code}`).toBe(item.key.expected);
            } else {
              expect(report.status, `${id}\n${code}`).toBe("error");
              expect(report.error?.type, `${id}\n${code}`).toBe(item.key.expected);
            }
          } else if (run === "stdout" || run === "error") {
            if (q.kind !== "choice" || item.key.kind !== "choice")
              throw new Error(`${id}: ${run} needs a choice or a word`);
            const option = between(q.options[item.key.correct]);
            expect(option, `${id}: the right option names its answer between backticks`).not.toBeNull();
            if (run === "stdout") {
              expect(report.status, `${id}\n${code}`).toBe("ok");
              expect(normaliseOutput(printed), `${id}\n${code}`).toBe(normaliseOutput(option ?? ""));
            } else {
              expect(report.status, `${id}\n${code}`).toBe("error");
              expect(report.error?.type, `${id}\n${code}`).toBe(option);
            }
          } else if (run === "lines") {
            expect(report.status, `${id}\n${code}`).toBe("ok");
            const count = printed === "" ? 0 : printed.replace(/\n$/, "").split("\n").length;
            if (item.key.kind === "number") expect(count, `${id}\n${code}`).toBe(item.key.value);
          } else if (run === "line") {
            expect(report.status, `${id}\n${code}`).toBe("error");
            if (item.key.kind === "number") expect(report.error?.line, `${id}\n${code}`).toBe(item.key.value);
          } else {
            expect(value, `${id}: the expression could not be read`).toMatchObject({ ok: true });
            if (!value?.ok) return;
            if (item.key.kind === "number") expect(Number(value.json), `${id}\n${code}`).toBeCloseTo(item.key.value, 9);
            else if (item.key.kind === "word") expect(String(value.json), `${id}\n${code}`).toBe(item.key.expected);
            else if (q.kind === "choice" && item.key.kind === "choice")
              expect(String(value.json), `${id}\n${code}`).toBe(between(q.options[item.key.correct]));
          }
        },
      });
      return;
    }
    if (item.check && item.key.kind === "expression" && unknowns(item.check).length > 0) {
      // Algebra: the check and the key must agree wherever the unknowns are put.
      const names = unknowns(item.check);
      const expected = item.key.expected;
      const at = POINTS.map((p) => names.map((_, i) => p[i % p.length]));
      checks.push({
        id,
        job: {
          code: "",
          value: `[(lambda ${names.join(", ")}: float(${item.check}))(*p) for p in ${JSON.stringify(at)}]`,
        },
        verify: ({ value }) => {
          expect(value, `${id}: ${item.check}`).toMatchObject({ ok: true });
          if (!value?.ok) return;
          const keyed = at.map(
            (p) =>
              engine
                .parse(expected)
                .subs(Object.fromEntries(names.map((n, i) => [n, p[i]])))
                .N().re,
          );
          (value.json as number[]).forEach((v, i) =>
            expect(keyed[i], `${id}: ${expected} against ${item.check} at ${at[i]}`).toBeCloseTo(v, 9),
          );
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
            const [p, d] = value.json as [number, number];
            const expected = d === 1 ? String(p) : p < 0 ? `-\\frac{${-p}}{${d}}` : `\\frac{${p}}{${d}}`;
            expect(item.key.expected, `${id}: ${item.check}`).toBe(expected);
          }
        },
      });
      return;
    }
    if (!template.fixed) unchecked += 1;
  };

  for (const { template, items } of made) items.forEach((item, index) => add(template, item, index));

  let results: PythonResult[] = [];
  // Run every check before the tests read them, in a few processes at once.
  beforeAll(async () => {
    if (checks.length > 0 && hasPython) results = await runPythonInParallel(checks.map((check) => check.job));
  }, 300_000);

  it("has Python to run with, and checks nearly every generated answer", () => {
    expect(hasPython).toBe(true);
    expect(unchecked).toBeLessThan(generated * 0.1);
  });

  it("finds every answer right", () => {
    const wrong: string[] = [];
    for (const [index, check] of checks.entries()) {
      try {
        check.verify(results[index]);
      } catch (e) {
        wrong.push(e instanceof Error ? e.message.split("\n").slice(0, 6).join("\n") : String(e));
      }
    }
    expect(wrong.slice(0, 20).join("\n\n"), `${wrong.length} wrong`).toBe("");
  });
});

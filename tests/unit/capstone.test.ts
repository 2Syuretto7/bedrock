/**
 * Capstones, as Axiom's tests: each one well formed, closing its module;
 * the verdict on the whole; what the grader is sent; and the life of a
 * submission in the database, from the first saved draft through grading,
 * a revision, a rest after a round, a stalled grading and the Portfolio.
 * Grading runs through the real SDK against a stand-in that marks each part
 * as its anchored answers are marked.
 */
import { eq } from "drizzle-orm";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { BANK } from "@/content/bank";
import { CAPSTONES, capstoneSpec } from "@/content/capstones";
import { isCodePart, type CapstoneSpec, type CodePart, type WrittenPart } from "@/content/capstones/types";
import { allModules } from "@/content/curriculum";
import { LESSONS } from "@/content/lessons";
import { capstoneSubmissions, conceptState, lessonProgress } from "@/db/schema";
import { CRITERIA, FAILURE_KINDS, GENRES, numberLines, rubricVerdict } from "@/engine/assess/rubric";
import { decide } from "@/engine/learn/engine";
import { MODELS, ROUTES } from "@/lib/ai/models";
import { GRADER_VERSION } from "@/lib/assess/grade";
import {
  capstoneVerdict,
  codeGrade,
  gradePart,
  MAX_SUBMISSIONS,
  needsGrader,
  partFeedback,
  partRequest,
  REST_DAYS,
  TESTS_CRITERION,
  weakConcepts,
  type PartGrade,
} from "@/lib/capstone/grade";
import { capstoneEyebrow } from "@/lib/capstone/label";
import { mayBegin, notYetPractised } from "@/lib/capstone/open";
import { runGrading } from "@/lib/capstone/run";
import { STALLED_AFTER_MS, stateOf, type Answers, type Submission } from "@/lib/capstone/state";
import { cleanRuns, STOPPED, testNames } from "@/lib/capstone/tests";
import {
  capstoneState,
  cleanAnswers,
  portfolio,
  restartGrading,
  saveDraft,
  startRevision,
  submitDraft,
  submissionById,
} from "@/lib/capstone/store";
import { buildGraph } from "@/lib/learn/graph";
import { loadProgress, loadSnapshot, NotAllowed, type AppDb } from "@/lib/learn/store";
import { languageOf } from "@/runners/runner";
import { answeringClient, type Fixture } from "./support/anthropic-replay";
import { freshDatabase } from "./support/pglite";
import { hasPython, runPython } from "./support/python";
import { rowsText, runPostgres, runSql } from "./support/sql";
import { runTypeScript } from "./support/typescript";

const DAY = 86_400_000;
const IDEAS = new Set(BANK.map((t) => t.concept));
const maths1 = capstoneSpec("maths-1")!;
const python1 = capstoneSpec("python-1")!;
const written = (capstone: CapstoneSpec) => capstone.parts.filter((p): p is WrittenPart => !isCodePart(p));
const programs = (capstone: CapstoneSpec) => capstone.parts.filter(isCodePart);
const anchor = (part: WrittenPart, label = "complete") => part.anchors.find((a) => a.label === label)!;

/** The answers an anchor of the given label gives, for each part, or the complete one. */
function answersFrom(capstone: CapstoneSpec, labels: Record<string, string> = {}): Answers {
  return Object.fromEntries(written(capstone).map((p) => [p.id, anchor(p, labels[p.id]).answer]));
}

/** A program's run as the page reports it: every test passing, or the first `failing` of them failing. */
function runOf(part: CodePart, failing = 0) {
  return {
    tests: testNames(part.answer.tests).map((name, i) => ({
      name,
      passed: i >= failing,
      message: i < failing ? "AssertionError" : null,
    })),
  };
}

/** A grade as an anchor is marked, without the grader: for the pure functions. */
function gradesFor(capstone: CapstoneSpec, answers: Answers): Record<string, PartGrade> {
  return Object.fromEntries(
    written(capstone).map((p) => {
      const a = p.anchors.find((x) => x.answer === answers[p.id])!;
      const criteria = p.answer.rubric.map((r) => ({
        id: r.criterion,
        label: CRITERIA[p.answer.genre][r.criterion].label,
        score: a.scores[r.criterion],
        reason: "r",
      }));
      const shown = {
        criteria,
        failure: a.failsAt === null ? null : { line: a.failsAt, kind: a.failure!, why: "w" },
        confidence: "high" as const,
        summary: a.label,
        score: criteria.reduce((s, c) => s + c.score, 0) / (2 * criteria.length),
        correct: rubricVerdict(Object.values(a.scores), a.failsAt),
        model: MODELS.opus,
        costUsd: 0,
      };
      return [p.id, { shown, gradings: [shown], flagged: false }];
    }),
  );
}

const usage = {
  input_tokens: 3000,
  output_tokens: 1200,
  cache_creation_input_tokens: 0,
  cache_read_input_tokens: 0,
  cache_creation: { ephemeral_5m_input_tokens: 0, ephemeral_1h_input_tokens: 0 },
};

/**
 * The grader's stand-in: it finds the part from the request, and marks the
 * answer as the part's anchored answer with the same lines is marked, or
 * as a gap at the first line if no anchor matches.
 */
function anchorGrader(capstone: CapstoneSpec, opts: { unavailable?: string[] } = {}) {
  return answeringClient((body) => {
    const system = (body.system as Array<{ text: string }>).map((s) => s.text).join("\n");
    const n = Number(/Part (\d+) of \d+ of the capstone/.exec(system)?.[1] ?? 0);
    const part = capstone.parts[n - 1];
    if (!part || isCodePart(part)) throw new Error("The request names no written part.");
    if (opts.unavailable?.includes(part.id)) return { status: 529, error: "overloaded_error" };
    const sent = String((body.messages as Array<{ content: string }>)[0].content);
    const found = part.anchors.find((a) =>
      numberLines(a.answer).every((line, i) => sent.includes(`${i + 1}: ${line}`)),
    );
    const scores = found?.scores ?? Object.fromEntries(part.answer.rubric.map((r) => [r.criterion, 0]));
    const failsAt = found ? found.failsAt : 1;
    const raw = {
      criteria: Object.fromEntries(
        part.answer.rubric.map((r) => [r.criterion, { reason: `On ${r.criterion}.`, score: scores[r.criterion] }]),
      ),
      failure:
        failsAt === null
          ? null
          : { line: failsAt, kind: found?.failure ?? "unjustified-step", why: "This line does not follow." },
      summary: found ? `As the anchor "${found.label}".` : "Not one of the anchors.",
      confidence: "high",
    };
    const fixture: Fixture = {
      recorded: "2026-12-02",
      source: "Built in the test to the documented response shape.",
      message: {
        id: `msg_${Math.random().toString(36).slice(2)}`,
        model: MODELS.opus,
        content: [
          { type: "thinking", thinking: "", signature: "EsgBCkYICxgCKkB0ZXN0LXNpZ25hdHVyZQ" },
          { type: "text", text: JSON.stringify(raw) },
        ],
        stop_reason: "end_turn",
        usage,
      },
    };
    return fixture;
  });
}

const meter = { record: async () => undefined };

// ---------------------------------------------------------------------------

describe("each capstone", () => {
  for (const capstone of CAPSTONES) {
    describe(capstone.id, () => {
      it("closes every idea its module teaches, and opens once they are", () => {
        const home = allModules().find((m) => m.id === capstone.module);
        expect(home, `${capstone.id}: its module exists`).toBeDefined();
        const taught = home!.lessons.flatMap((id) => LESSONS[id]?.teaches.map((c) => c.id) ?? []);
        expect(new Set(capstone.closes)).toEqual(new Set(taught));
        const open = buildGraph().capstones?.find((c) => c.id === capstone.id);
        expect(open).toMatchObject({ kind: capstone.kind, minutes: capstone.minutes, closes: capstone.closes });
      });

      it("has a brief, a dek and two to six parts, each with its own id", () => {
        expect(capstone.brief.length).toBeGreaterThan(400);
        expect(capstone.dek.length).toBeGreaterThan(40);
        expect(capstone.parts.length).toBeGreaterThanOrEqual(2);
        expect(capstone.parts.length).toBeLessThanOrEqual(6);
        expect(new Set(capstone.parts.map((p) => p.id)).size).toBe(capstone.parts.length);
        const home = allModules().find((m) => m.id === capstone.module);
        expect(capstoneEyebrow(capstone)).toBe(`Mini-capstone · ${home?.title}`);
      });

      for (const part of programs(capstone)) {
        // Real Python, or TypeScript in Node.js, on each model and starter program, some with large inputs (100,000 tasks): a busy CI machine needs more than 5 s.
        it(`marks program "${part.id}" by tests its model program passes and its starter code does not`, async () => {
          const label = `${capstone.id}/${part.id}`;
          expect(part.answer.fileName, label).toMatch(/^([a-z_]+\.(py|sql)|[a-z][a-z-]*\.ts)$/);
          expect(part.prompt.trim().length).toBeGreaterThan(40);
          const names = testNames(part.answer.tests);
          expect(names.length, `${label}: two tests or more`).toBeGreaterThanOrEqual(2);
          expect(new Set(names).size, `${label}: each test named once`).toBe(names.length);
          expect(part.answer.concepts.length, label).toBeGreaterThan(0);
          for (const c of part.answer.concepts) {
            expect(IDEAS.has(c), `${label}: ${c} is an idea`).toBe(true);
            expect(capstone.closes, `${label}: ${c} is one the capstone closes`).toContain(c);
          }
          const { tests, fileName, starterCode } = part.answer;
          const jobs = [part.solution, starterCode].map((code) => ({ code, tests, file: fileName }));
          const language = languageOf(fileName);
          if (language === "python" && !hasPython) return;
          // A TypeScript program the compiler refuses has no report, only what it says.
          const [model, starter] =
            language === "typescript"
              ? await runTypeScript(jobs)
              : language === "sql"
                ? await runSql(jobs)
                : runPython(jobs);
          const refused = "compiled" in model && !model.compiled.ok ? JSON.stringify(model.compiled.diagnostics) : "";
          expect(refused, label).toBe("");
          expect(model.report?.status, `${label} ${JSON.stringify(model.report?.error)}`).toBe("ok");
          expect(
            model.report?.tests?.map((t) => t.name),
            `${label}: the runner reports the tests in order`,
          ).toEqual(names);
          const failing = model.report?.tests?.filter((t) => t.status !== "passed");
          expect(failing, `${label} ${JSON.stringify(failing)}`).toEqual([]);
          expect(
            starter.report?.status !== "ok" || starter.report.tests?.some((t) => t.status !== "passed"),
            label,
          ).toBe(true);
          if (language === "sql" && "results" in model) {
            // What it gives in the page's SQLite, it gives in Postgres.
            const [postgres] = await runPostgres([part.solution]);
            expect(postgres.error, `${label} in Postgres`).toBeNull();
            expect(postgres.results.map((r) => rowsText(r.rows))).toEqual(model.results.map((r) => rowsText(r.rows)));
          }
        }, 30_000);
      }

      for (const part of written(capstone)) {
        it(`grades part "${part.id}" against a rubric its anchored answers agree with`, () => {
          const label = `${capstone.id}/${part.id}`;
          expect(GENRES).toContain(part.answer.genre);
          const shared = CRITERIA[part.answer.genre];
          const ids = part.answer.rubric.map((r) => r.criterion);
          expect(ids.length, `${label}: two to six criteria`).toBeGreaterThanOrEqual(2);
          expect(ids.length, `${label}: two to six criteria`).toBeLessThanOrEqual(6);
          expect(new Set(ids).size, `${label}: each criterion once`).toBe(ids.length);
          for (const r of part.answer.rubric) {
            expect(Object.keys(shared), label).toContain(r.criterion);
            expect(
              r.guide.trim().length,
              `${label}: ${r.criterion} says what full marks look like`,
            ).toBeGreaterThanOrEqual(10);
            for (const c of r.concepts ?? []) expect(IDEAS.has(c), `${label}: ${c} is an idea`).toBe(true);
          }
          expect(part.prompt.trim().length).toBeGreaterThan(40);
          expect(part.solution.trim().length).toBeGreaterThan(40);
          expect((part.solution.match(/\$/g) ?? []).length % 2, `${label}: maths in the solution is balanced`).toBe(0);
          expect((part.prompt.match(/\$/g) ?? []).length % 2, `${label}: maths in the prompt is balanced`).toBe(0);

          expect(part.anchors.length, `${label}: three to five anchored answers`).toBeGreaterThanOrEqual(3);
          expect(part.anchors.length, `${label}: three to five anchored answers`).toBeLessThanOrEqual(5);
          const verdicts = part.anchors.map((a) => {
            const where = `${label}: anchor "${a.label}"`;
            expect(Object.keys(a.scores).sort(), `${where} marks every criterion`).toEqual([...ids].sort());
            if (a.failsAt === null) expect(a.failure, `${where} names no failure without a line`).toBeUndefined();
            else {
              expect(a.failsAt, `${where} fails at one of its lines`).toBeLessThanOrEqual(numberLines(a.answer).length);
              expect(FAILURE_KINDS, `${where} names its failure`).toContain(a.failure);
            }
            return rubricVerdict(Object.values(a.scores), a.failsAt);
          });
          expect(verdicts, `${label}: an anchor passes`).toContain(true);
          expect(verdicts, `${label}: an anchor fails`).toContain(false);
          expect(anchor(part), `${label}: the complete answer passes`).toBeDefined();
        });
      }
    });
  }
});

describe("a program part", () => {
  const bill = programs(python1)[0];

  it("finds a program's tests by name, in the order they are defined", () => {
    expect(
      testNames(
        "def test_a():\n    pass\n\n\ndef helper():\n    pass\n\nasync def test_b(x):\n    pass\n    def test_inner():\n        pass\n",
      ),
    ).toEqual(["test_a", "test_b"]);
    expect(testNames(bill.answer.tests)).toEqual(["test_bill_unchanged", "test_each", "test_left", "test_line"]);
  });

  it("meets its one criterion only when every test passes", () => {
    const all = codeGrade(runOf(bill));
    expect(all.shown).toMatchObject({
      correct: true,
      score: 1,
      failure: null,
      summary: "The program passes every test.",
    });
    expect(all.shown.criteria).toEqual([
      { id: TESTS_CRITERION.id, label: "Passes every test", score: 2, reason: "All 4 tests passed." },
    ]);
    expect(all.tests).toHaveLength(4);
    const some = codeGrade(runOf(bill, 1));
    expect(some.shown).toMatchObject({ correct: false, score: 0 });
    expect(some.shown.criteria[0]).toMatchObject({ score: 0, reason: "3 of 4 tests passed." });
    expect(some.shown.summary).toBe("The program does not pass every test yet: 3 of 4 tests passed.");
    expect(codeGrade(null).shown.criteria[0]).toMatchObject({ score: 0, reason: "The tests were not run." });
    expect(codeGrade({ tests: [] }).shown.correct).toBe(false);
  });

  it("is never sent to the grader, and a capstone of programs alone needs none", async () => {
    const { client, seen } = anchorGrader(maths1);
    const g = await gradePart({ client, meter }, python1, bill, "print('hi')");
    expect(seen).toHaveLength(0);
    expect(g.shown.criteria[0]).toMatchObject({ id: "tests", score: 0, reason: "The tests were not run." });
    expect(needsGrader(python1)).toBe(false);
    expect(needsGrader(maths1)).toBe(true);
    // Without a grader, a program is still marked; a written part cannot be.
    expect((await gradePart({ client: null, meter }, python1, bill, "x")).shown.correct).toBe(false);
    await expect(gradePart({ client: null, meter }, maths1, written(maths1)[0], "1. A line.")).rejects.toThrow(
      "not configured",
    );
  });

  it("keeps only a run that reports each of the part's tests in order, or one that stopped before them", () => {
    const [first, second] = programs(python1);
    const runs = cleanRuns(python1, {
      [first.id]: runOf(first, 2),
      [second.id]: {
        tests: [
          { name: STOPPED, passed: false, message: "TypeError: can't multiply sequence by non-int of type 'str'" },
        ],
      },
      clock: { tests: [{ name: "test_parts", passed: true }] },
      number: { tests: [...runOf(programs(python1)[3]).tests].reverse() },
      stray: runOf(first),
    });
    expect(Object.keys(runs).sort()).toEqual([first.id, second.id].sort());
    expect(runs[first.id].tests.map((t) => t.passed)).toEqual([false, false, true, true]);
    expect(runs[second.id].tests[0].message).toContain("TypeError");
    // A stopped run passes nothing; names and messages are kept short.
    expect(cleanRuns(python1, { [second.id]: { tests: [{ name: STOPPED, passed: true, message: null }] } })).toEqual(
      {},
    );
    const long = cleanRuns(python1, {
      [first.id]: { tests: runOf(first).tests.map((t) => ({ ...t, passed: false, message: "x".repeat(10_000) })) },
    });
    expect(long[first.id].tests[0].message).toHaveLength(500);
    expect(cleanRuns(python1, null)).toEqual({});
    expect(cleanRuns(python1, { [first.id]: { tests: "all passed" } })).toEqual({});
    expect(cleanRuns(python1, { [first.id]: { tests: [null, 4] } })).toEqual({});
  });

  it("counts towards the verdict and sends its ideas back into review when a test fails", () => {
    const grades = Object.fromEntries(programs(python1).map((p) => [p.id, codeGrade(runOf(p))]));
    expect(capstoneVerdict(python1, grades)).toEqual({ passed: true, score: 1 });
    expect(weakConcepts(python1, grades)).toEqual([]);

    const order = programs(python1)[1];
    const short = { ...grades, [order.id]: codeGrade(runOf(order, 1)) };
    expect(capstoneVerdict(python1, short)).toEqual({ passed: false, score: 0.75 });
    expect(
      weakConcepts(python1, short)
        .map((w) => w.conceptId)
        .sort(),
    ).toEqual([...order.answer.concepts].sort());
    // An idea a passing program also exercises fades less.
    const strings = weakConcepts(python1, short).find((w) => w.conceptId === "py.strings");
    expect(strings?.mean).toBe(0.5);

    const missing = { ...grades };
    delete missing[order.id];
    expect(capstoneVerdict(python1, missing).passed).toBe(false);
  });
});

describe("the verdict", () => {
  it("passes when every part meets its rubric", () => {
    expect(capstoneVerdict(maths1, gradesFor(maths1, answersFrom(maths1)))).toEqual({ passed: true, score: 1 });
  });

  it("does not pass with a failing line anywhere, even when the total is high", () => {
    const grades = gradesFor(maths1, answersFrom(maths1, { signs: "right steps, no appeal to only one" }));
    const v = capstoneVerdict(maths1, grades);
    expect(v.score).toBeGreaterThan(0.9);
    expect(v.passed).toBe(false);
  });

  it("does not pass with a criterion at zero, or a part not yet graded", () => {
    const grades = gradesFor(maths1, answersFrom(maths1));
    grades.bits.shown = {
      ...grades.bits.shown,
      criteria: grades.bits.shown.criteria.map((c, i) => ({ ...c, score: i === 0 ? 0 : 2 })),
    };
    expect(capstoneVerdict(maths1, grades).passed).toBe(false);
    const some = gradesFor(maths1, answersFrom(maths1));
    delete some.divisors;
    expect(capstoneVerdict(maths1, some).passed).toBe(false);
  });

  it("needs 75 per cent over every criterion of every part", () => {
    const grades = gradesFor(maths1, answersFrom(maths1));
    // Every criterion at 1 of 2, no failing line: met everywhere, but half the points.
    for (const g of Object.values(grades))
      g.shown = { ...g.shown, criteria: g.shown.criteria.map((c) => ({ ...c, score: 1 })) };
    expect(capstoneVerdict(maths1, grades)).toEqual({ passed: false, score: 0.5 });
  });

  it("sends the ideas behind weak criteria back into review, the weaker the sooner", () => {
    const weak = weakConcepts(maths1, gradesFor(maths1, answersFrom(maths1, { squares: "the odd case only" })));
    expect(weak.map((w) => w.conceptId).sort()).toEqual(["num.divisibility", "num.division-algorithm", "num.modular"]);
    // The division algorithm is marked by the cases criterion here (0) and in the divisors part (2).
    expect(weak.find((w) => w.conceptId === "num.division-algorithm")!.mean).toBe(0.5);
    expect(weak.find((w) => w.conceptId === "num.modular")!.mean).toBe(0.5);
    expect(weakConcepts(maths1, gradesFor(maths1, answersFrom(maths1)))).toEqual([]);
  });
});

describe("grading a part", () => {
  it("goes to the capstone route, at the highest effort, with the part set in its capstone", async () => {
    const { client, seen } = anchorGrader(maths1);
    const part = written(maths1)[1];
    const g = await gradePart({ client, meter }, maths1, part, anchor(part).answer);
    expect(g.shown.correct).toBe(true);
    expect(g.flagged).toBe(false);
    expect(seen).toHaveLength(1);
    const body = seen[0].body as {
      model: string;
      max_tokens: number;
      output_config: { effort: string };
      system: Array<{ text: string }>;
    };
    expect(body.model).toBe(ROUTES.capstone_grading.model);
    expect(body.output_config.effort).toBe("max");
    expect(body.max_tokens).toBe(ROUTES.capstone_grading.maxTokens);
    const context = body.system.map((b) => b.text).join("\n");
    expect(context).toContain('Part 2 of 4 of the capstone "Whole numbers, proved": A law of signs.');
    expect(context).toContain("<reference_solution>");
    // The anchors are the test set the grader is held to: it never sees them.
    for (const a of part.anchors.filter((x) => x.label !== "complete")) {
      expect(JSON.stringify(body)).not.toContain(numberLines(a.answer).at(-1));
    }
  });

  it("is never sent when nothing was written, and scores nothing", async () => {
    const { client, seen } = anchorGrader(maths1);
    const g = await gradePart({ client, meter }, maths1, written(maths1)[0], "\n  \n");
    expect(seen).toHaveLength(0);
    expect(g.shown.criteria.every((c) => c.score === 0)).toBe(true);
    expect(g.shown.correct).toBe(false);
  });

  it("is asked as a written question on the capstone route, with the part's own reference answer", () => {
    const part = written(maths1)[3];
    const req = partRequest(maths1, part, "text");
    expect(req.purpose).toBe("capstone_grading");
    expect(req.item.solution).toBe(part.solution);
    expect(req.item.question).toMatchObject({ kind: "written", genre: "proof" });
    expect(req.item.prompt.startsWith("Part 4 of 4")).toBe(true);
  });

  it("shows the learner the practice feedback, without an appeal", () => {
    const grades = gradesFor(maths1, answersFrom(maths1, { bits: "counts, then asserts the largest" }));
    const shown = partFeedback(grades.bits, anchor(written(maths1)[0], "counts, then asserts the largest").answer);
    expect(shown.failure?.line).toBe(3);
    expect(shown.appealable).toBe(false);
    expect(shown.summary).toBe("counts, then asserts the largest");
  });
});

// ---------------------------------------------------------------------------

describe("drafts and submissions", () => {
  let db: AppDb;
  let close: () => Promise<void>;
  const t0 = new Date("2026-12-02T09:00:00Z");
  const at = (minutes: number) => new Date(t0.getTime() + minutes * 60_000);

  beforeAll(async () => {
    ({ db, close } = await freshDatabase());
    // Every idea the capstone closes is mastered.
    await db.insert(conceptState).values(
      maths1.closes.map((conceptId) => ({
        conceptId,
        fluencyTheta: 2,
        reasoningTheta: 2,
        fluencyAttempts: 8,
        reasoningAttempts: 6,
        stability: 20,
        difficulty: 5,
        lastReviewedAt: t0,
        dueAt: new Date(t0.getTime() + 20 * DAY),
        masteredAt: t0,
      })),
    );
  });
  afterAll(async () => close());

  const ids = maths1.parts.map((p) => p.id);

  it("keep only the capstone's own parts, each cut to the longest a part takes", () => {
    const clean = cleanAnswers(ids, { bits: "a".repeat(30_000), signs: 4, stray: "x" });
    expect(Object.keys(clean)).toEqual(ids);
    expect(clean.bits).toHaveLength(20_000);
    expect(clean.signs).toBe("");
    expect(cleanAnswers(ids, null)).toEqual(Object.fromEntries(ids.map((id) => [id, ""])));
  });

  it("go from a first draft, through grading and a revision, to a pass and the Portfolio", async () => {
    expect((await capstoneState(db, "maths-1", t0)).status).toBe("new");
    // Every idea it closes is mastered, so Learn brings the learner here.
    expect(decide(buildGraph(), await loadSnapshot(db, t0))).toMatchObject({
      action: "milestone",
      capstoneId: "maths-1",
      resume: false,
    });

    // A first draft saves as it is written, and stays one draft.
    const weak = answersFrom(maths1, { squares: "the odd case only" });
    await saveDraft(db, "maths-1", { ...weak, divisors: "" }, at(1));
    const draft = await saveDraft(db, "maths-1", weak, at(2));
    expect(draft).toMatchObject({ draft: 1, status: "draft" });
    expect((await capstoneState(db, "maths-1", at(2))).status).toBe("writing");

    // Every part needs an answer before it is submitted.
    await expect(submitDraft(db, "maths-1", { ...weak, bits: "  " }, at(3))).rejects.toThrow(NotAllowed);
    const sub = await submitDraft(db, "maths-1", weak, at(3));
    expect(sub).toMatchObject({ status: "submitted" });
    expect(await capstoneState(db, "maths-1", at(4))).toMatchObject({
      status: "grading",
      submittedThisRound: 1,
      submissionsLeft: 2,
    });
    await expect(saveDraft(db, "maths-1", weak, at(4))).rejects.toThrow(NotAllowed);
    // Learn waits while it is graded.
    expect((await loadSnapshot(db, at(4))).capstones?.get("maths-1")).toMatchObject({
      started: true,
      waiting: true,
      passed: false,
    });

    // Each part is graded side by side, and the verdict recorded once all are in.
    const { client, seen } = anchorGrader(maths1);
    const outcome = await runGrading({ client, meter, db, now: () => at(6) }, maths1, sub.id, () => "x");
    expect(seen).toHaveLength(4);
    expect(outcome).toMatchObject({ done: true, passed: false });
    const graded = await submissionById(db, sub.id);
    expect(graded).toMatchObject({ status: "graded", feedback: { passed: false, graderVersion: GRADER_VERSION } });
    expect(Object.keys(graded.feedback.parts ?? {}).sort()).toEqual([...ids].sort());
    expect(graded.feedback.parts?.squares.shown.failure?.line).toBe(3);
    // A second run finds it graded and asks nothing more.
    expect(await runGrading({ client, meter, db }, maths1, sub.id, () => "x")).toMatchObject({
      done: true,
      passed: false,
    });
    expect(seen).toHaveLength(4);

    // The ideas behind the weak criteria go back into review, the weaker the sooner.
    const progress = await loadProgress(db);
    expect(progress.get("num.modular")!.memory?.lastReviewedAt).toEqual(at(6));
    expect(progress.get("num.modular")!.memory!.stability).toBeLessThan(20);
    expect(progress.get("num.binary")!.memory).toEqual({ stability: 20, difficulty: 5, lastReviewedAt: t0 });

    const short = await capstoneState(db, "maths-1", at(7));
    expect(short).toMatchObject({ status: "revise", submittedThisRound: 1, submissionsLeft: 2 });
    expect(short.lastGraded?.id).toBe(sub.id);

    // A revision starts from the answers last submitted.
    const revision = await startRevision(db, "maths-1", at(8));
    expect(revision).toMatchObject({ draft: 2, status: "draft", answers: weak });
    // Asked twice, it is the same draft.
    expect((await startRevision(db, "maths-1", at(8))).id).toBe(revision.id);
    const fixed = answersFrom(maths1);
    await saveDraft(db, "maths-1", fixed, at(9));
    const second = await submitDraft(db, "maths-1", fixed, at(10));
    expect(await runGrading({ client, meter, db, now: () => at(12) }, maths1, second.id, () => "x")).toEqual({
      done: true,
      passed: true,
      score: 1,
    });
    expect(await capstoneState(db, "maths-1", at(13))).toMatchObject({ status: "passed", submissionsLeft: 0 });
    await expect(startRevision(db, "maths-1", at(13))).rejects.toThrow(NotAllowed);

    // The Portfolio keeps the submission that passed, once.
    const kept = await portfolio(db);
    expect(kept).toHaveLength(1);
    expect(kept[0]).toMatchObject({ capstoneId: "maths-1", draft: 2, score: 1, answers: fixed });
    expect(kept[0].gradedAt).toEqual(at(12));

    // Learn moves on.
    const after = await loadSnapshot(db, at(13));
    expect(after.capstones?.get("maths-1")).toMatchObject({ passed: true, waiting: false });
    expect(decide(buildGraph(), after)).not.toMatchObject({ action: "milestone", capstoneId: "maths-1" });
  });

  it("keep what was graded when grading stalls, and grade only the rest when started again", async () => {
    const id = "maths-2";
    const capstone = capstoneSpec(id)!;
    const answers = answersFrom(capstone);
    await saveDraft(db, id, answers, at(20));
    const sub = await submitDraft(db, id, answers, at(21));

    // One part cannot be graded: the others keep their grades, and the error is noted.
    const down = anchorGrader(capstone, { unavailable: ["recurring"] });
    const outcome = await runGrading(
      { client: down.client, meter, db },
      capstone,
      sub.id,
      () => "The grader could not be reached.",
    );
    expect(outcome).toEqual({ done: false, error: "The grader could not be reached." });
    const paused = await submissionById(db, sub.id);
    expect(Object.keys(paused.feedback.parts ?? {}).sort()).toEqual(["between", "rise", "simplest"]);
    expect(paused.feedback.error).toBe("The grader could not be reached.");
    expect((await capstoneState(db, id, at(22))).status).toBe("stalled");

    // Started again, the error clears and the clock restarts; only the missing part is graded.
    await restartGrading(db, id, at(23));
    const again = await capstoneState(db, id, at(24));
    expect(again.status).toBe("grading");
    expect(again.current?.feedback.error).toBeUndefined();
    const up = anchorGrader(capstone);
    expect(
      await runGrading({ client: up.client, meter, db, now: () => at(25) }, capstone, sub.id, () => "x"),
    ).toMatchObject({
      done: true,
      passed: true,
    });
    expect(up.seen).toHaveLength(1);
    // Only a stalled grading starts again.
    await expect(restartGrading(db, id, at(26))).rejects.toThrow(NotAllowed);
  });

  it("number drafts uniquely, even when two saves race to start the first", async () => {
    const { db: fresh, close: done } = await freshDatabase();
    try {
      const answers = answersFrom(maths1);
      const [a, b] = await Promise.all([
        saveDraft(fresh, "maths-1", answers, t0),
        saveDraft(fresh, "maths-1", answers, t0),
      ]);
      expect(a.id).toBe(b.id);
      const rows = await fresh.select().from(capstoneSubmissions).where(eq(capstoneSubmissions.capstoneId, "maths-1"));
      expect(rows).toHaveLength(1);
    } finally {
      await done();
    }
  });
});

describe("where the learner stands", () => {
  const t0 = new Date("2026-12-02T09:00:00Z");
  const sub = (draft: number, status: Submission["status"], extra: Partial<Submission> = {}): Submission => ({
    id: String(draft),
    draft,
    status,
    answers: {},
    feedback: {},
    createdAt: t0,
    submittedAt: status === "draft" ? null : t0,
    gradedAt: status === "graded" ? t0 : null,
    ...extra,
  });

  it("rests for a few days after a round falls short, then opens a fresh round", () => {
    const round = [sub(1, "graded"), sub(2, "graded"), sub(3, "graded")];
    const resting = stateOf(round, new Date(t0.getTime() + DAY));
    expect(resting).toMatchObject({ status: "resting", submissionsLeft: 0 });
    expect(resting.restUntil).toEqual(new Date(t0.getTime() + REST_DAYS * DAY));
    expect(stateOf(round, new Date(t0.getTime() + REST_DAYS * DAY + 1))).toMatchObject({
      status: "revise",
      submittedThisRound: 0,
      submissionsLeft: MAX_SUBMISSIONS,
    });
    // The fresh round's first draft counts as its first submission.
    expect(stateOf([...round, sub(4, "draft")], new Date(t0.getTime() + 4 * DAY))).toMatchObject({
      status: "writing",
      submittedThisRound: 0,
      submissionsLeft: 3,
    });
  });

  it("treats a grading that has gone quiet for too long as stalled", () => {
    const waiting = [sub(1, "submitted")];
    expect(stateOf(waiting, new Date(t0.getTime() + STALLED_AFTER_MS - 1)).status).toBe("grading");
    expect(stateOf(waiting, new Date(t0.getTime() + STALLED_AFTER_MS + 1)).status).toBe("stalled");
    expect(stateOf([sub(1, "submitted", { feedback: { error: "x" } })], t0).status).toBe("stalled");
  });

  it("is passed for good once any submission passes", () => {
    expect(stateOf([sub(1, "graded", { feedback: { passed: true } })], t0).status).toBe("passed");
  });
});

describe("opening a capstone", () => {
  const t0 = new Date("2026-12-02T09:00:00Z");
  const idea = (conceptId: string, practised: boolean) => ({
    conceptId,
    fluencyTheta: 2,
    reasoningTheta: 2,
    fluencyAttempts: 8,
    reasoningAttempts: 6,
    stability: 20,
    difficulty: 5,
    lastReviewedAt: t0,
    dueAt: new Date(t0.getTime() + 20 * DAY),
    masteredAt: practised ? t0 : null,
  });

  it("opens once every idea it closes has passed Practice, or when Learn brings the learner to it because no lesson can come next", async () => {
    const { db, close } = await freshDatabase();
    try {
      const python3 = capstoneSpec("python-3")!;
      const [slipped] = python3.closes;
      // Every lesson learnt and every capstone before it passed: only Conditions and loops' and Algebra's remain.
      const now = new Date(t0.getTime() + DAY);
      await db.insert(lessonProgress).values(
        Object.keys(LESSONS).map((lessonId) => ({
          lessonId,
          status: "completed" as const,
          startedAt: t0,
          completedAt: t0,
        })),
      );
      await db.insert(conceptState).values(
        BANK.map((t) => t.concept)
          .filter((c, i, all) => all.indexOf(c) === i)
          .map((c) => idea(c, c !== slipped)),
      );
      await db.insert(capstoneSubmissions).values(
        CAPSTONES.filter((c) => !["python-3", "maths-3"].includes(c.id)).map((c) => ({
          capstoneId: c.id,
          draft: 1,
          status: "graded" as const,
          // Passed as each stands now: a pass marks what its capstone closed when it was graded.
          feedback: { passed: true, closes: c.closes },
          gradedAt: t0,
        })),
      );
      const progress = await loadProgress(db);
      expect(notYetPractised(python3, progress)).toEqual([slipped]);
      // Algebra has every idea past Practice: it comes first, and Conditions and loops waits.
      expect(decide(buildGraph(), await loadSnapshot(db, now))).toMatchObject({
        action: "milestone",
        capstoneId: "maths-3",
      });
      expect(await mayBegin(db, capstoneSpec("maths-3")!, progress, now)).toBe(true);
      expect(await mayBegin(db, python3, progress, now)).toBe(false);
      // Once Algebra is passed, nothing else can come next: Learn brings the learner to Conditions and loops, and it opens.
      await db.insert(capstoneSubmissions).values({
        capstoneId: "maths-3",
        draft: 1,
        status: "graded",
        feedback: { passed: true, closes: capstoneSpec("maths-3")!.closes },
        gradedAt: now,
      });
      expect(decide(buildGraph(), await loadSnapshot(db, now))).toMatchObject({
        action: "milestone",
        capstoneId: "python-3",
      });
      expect(await mayBegin(db, python3, progress, now)).toBe(true);
    } finally {
      await close();
    }
  });
});

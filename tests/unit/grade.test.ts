/**
 * The rubric grader, as in Axiom's tests: how a rubric's scores become a
 * mark, what the grader is told, when a second opinion is asked for and what
 * the learner sees when two gradings disagree, the appeal, and choosing a
 * worked example. Responses in the documented shape are replayed through the
 * real SDK.
 */
import { describe, expect, it } from "vitest";
import { bankTemplate } from "@/content/bank";
import { numberLines, PASS_MARK, rubricScore, rubricVerdict } from "@/engine/assess/rubric";
import { isWritten, type WrittenItem } from "@/engine/learn/items";
import { chooseItems, type ItemInfo } from "@/engine/learn/select";
import { seeded } from "@/engine/review/random";
import { AiRefusal, type Meter, type UsageRow } from "@/lib/ai/call";
import { MODELS } from "@/lib/ai/models";
import {
  disagree,
  feedbackOf,
  gradeAppeal,
  gradeWritten,
  GRADER_INSTRUCTIONS,
  lower,
  needsSecondOpinion,
  NOTE_LIMIT,
  storedGrading,
  toCheckResult,
  toGrade,
  weakConcepts,
  GRADER_VERSION,
  type Grade,
} from "@/lib/assess/grade";
import { genuineAttempts, pickSibling, workedExampleText } from "@/lib/tutor/worked-example";
import { replayClient, type Fixture } from "./support/anthropic-replay";

// ---------------------------------------------------------------------------
// A real proof: (a + b)^2 = a^2 + 2ab + b^2, marked on three criteria.

const item = (() => {
  const made = bankTemplate("laws-proof-square")?.make(seeded(1));
  if (!made || !isWritten(made)) throw new Error("laws-proof-square is not a proof in the bank");
  return made;
})();
const criteria = item.rubric.map((r) => r.criterion);
const complete = item.anchors.find((a) => a.failsAt === null)!.answer;

const usage = {
  input_tokens: 2400,
  output_tokens: 900,
  cache_creation_input_tokens: 0,
  cache_read_input_tokens: 0,
  cache_creation: { ephemeral_5m_input_tokens: 0, ephemeral_1h_input_tokens: 0 },
};

type Raw = {
  scores: number[];
  failure?: { line: number; kind: string; why: string } | null;
  confidence?: "high" | "medium" | "low";
};

/** A grader's answer in the documented shape: structured output as the text block. */
function graded({ scores, failure = null, confidence = "high" }: Raw, stop = "end_turn"): Fixture {
  const raw = {
    criteria: Object.fromEntries(criteria.map((c, i) => [c, { reason: `Reason for ${c}.`, score: scores[i] }])),
    failure,
    summary: failure ? "There is a gap." : "A complete proof.",
    confidence,
  };
  return {
    recorded: "2026-12-02",
    source: "Built in the test to the documented response shape.",
    message: {
      id: `msg_${Math.random().toString(36).slice(2)}`,
      model: MODELS.opus,
      content: [
        { type: "thinking", thinking: "", signature: "EsgBCkYICxgCKkB0ZXN0LXNpZ25hdHVyZQ" },
        { type: "text", text: JSON.stringify(raw) },
      ],
      stop_reason: stop,
      ...(stop === "refusal" ? { stop_details: { type: "refusal", category: "cyber", explanation: null } } : {}),
      usage,
    },
  };
}
const pass = (confidence: Raw["confidence"] = "high") => graded({ scores: [2, 2, 2], confidence });
const gap = (confidence: Raw["confidence"] = "high") =>
  graded({ scores: [1, 1, 2], failure: { line: 2, kind: "unjustified-step", why: "No law is named." }, confidence });

function memoryMeter() {
  const rows: UsageRow[] = [];
  const meter: Meter = { record: async (row) => void rows.push(row) };
  return { meter, rows };
}

type Body = {
  model: string;
  max_tokens: number;
  system: Array<{ text: string }>;
  messages: Array<{ role: string; content: string }>;
  output_config: { effort: string; format?: { type: string } };
};
const body = (seen: { body: Record<string, unknown> }) => seen.body as unknown as Body;

/** A grade as the grader would make it, for the pure functions. */
const gradeOf = (scores: number[], failsAt: number | null = null, confidence: Grade["confidence"] = "high") =>
  toGrade(
    {
      criteria: Object.fromEntries(criteria.map((c, i) => [c, { reason: "r", score: scores[i] as 0 | 1 | 2 }])),
      failure: failsAt === null ? null : { line: failsAt, kind: "unjustified-step", why: "w" },
      summary: "s",
      confidence,
    },
    item,
    5,
    MODELS.opus,
    0.01,
  );

// ---------------------------------------------------------------------------

describe("a rubric's mark", () => {
  it("is the share of the points, each criterion worth two", () => {
    expect(rubricScore([2, 2, 2])).toBe(1);
    expect(rubricScore([2, 1, 1, 2])).toBe(0.75);
    expect(rubricScore([])).toBe(0);
    // Out-of-range scores are held to 0 to 2.
    expect(rubricScore([3, -1])).toBe(0.5);
  });

  it("is right only with no failing line, nothing at zero, and the pass mark", () => {
    expect(PASS_MARK).toBe(0.75);
    expect(rubricVerdict([2, 1, 1, 2], null)).toBe(true);
    expect(rubricVerdict([2, 2, 2], 3)).toBe(false);
    expect(rubricVerdict([2, 2, 2, 0], null)).toBe(false);
    expect(rubricVerdict([2, 1, 1], null)).toBe(false);
    expect(rubricVerdict([], null)).toBe(false);
  });

  it("numbers lines as the learner sees them, leaving out blank ones", () => {
    expect(numberLines("First.\n\n  \nSecond.  \r\nThird.")).toEqual(["First.", "Second.", "Third."]);
    expect(numberLines("")).toEqual([]);
  });
});

describe("a grade", () => {
  it("works out the mark in code, and holds the failing line to the answer", () => {
    const g = toGrade(
      {
        criteria: { justified: { reason: " Named. ", score: 2 }, clarity: { reason: "Clear.", score: 2 } },
        failure: { line: 40, kind: "missing-case", why: " Where? " },
        summary: " Nearly. ",
        confidence: "medium",
      },
      item,
      5,
      MODELS.opus,
      0.02,
    );
    // A criterion the grader left out scores zero.
    expect(g.criteria.map((c) => [c.id, c.score])).toEqual([
      ["justified", 2],
      ["clarity", 2],
      ["conclusion", 0],
    ]);
    expect(g.criteria[0]).toMatchObject({ label: "Every step justified", reason: "Named." });
    expect(g.failure).toEqual({ line: 5, kind: "missing-case", why: "Where?" });
    expect(g.score).toBeCloseTo(4 / 6);
    expect(g.correct).toBe(false);
    expect(g.summary).toBe("Nearly.");
  });

  it("asks for a second opinion when unsure or near the pass mark", () => {
    expect(needsSecondOpinion(gradeOf([2, 2, 2]))).toBe(false);
    expect(needsSecondOpinion(gradeOf([2, 2, 2], null, "medium"))).toBe(true);
    // 4 of 6 is within a point of the pass mark.
    expect(needsSecondOpinion(gradeOf([2, 1, 1]))).toBe(true);
    expect(needsSecondOpinion(gradeOf([0, 1, 0], 1))).toBe(false);
  });

  it("calls two gradings different when the verdict or the mark moves", () => {
    expect(disagree(gradeOf([2, 2, 2]), gradeOf([2, 2, 2]))).toBe(false);
    expect(disagree(gradeOf([2, 2, 2]), gradeOf([2, 2, 2], 3))).toBe(true);
    expect(disagree(gradeOf([0, 0, 0], 1), gradeOf([2, 1, 1], 1))).toBe(true);
    // Not yet beats correct, then the smaller mark.
    expect(lower(gradeOf([2, 2, 2]), gradeOf([2, 2, 2], 3)).correct).toBe(false);
    expect(lower(gradeOf([2, 1, 0], 2), gradeOf([1, 0, 0], 1)).score).toBeCloseTo(1 / 6);
  });

  it("sends the ideas behind a zero back into review", () => {
    const rubric: WrittenItem["rubric"] = [
      { criterion: "justified", guide: "g", concepts: ["num.laws", "num.sign-proof"] },
      { criterion: "clarity", guide: "g" },
      { criterion: "conclusion", guide: "g", concepts: ["num.laws"] },
    ];
    expect(weakConcepts({ rubric }, gradeOf([0, 0, 0], 1))).toEqual(["num.laws", "num.sign-proof"]);
    expect(weakConcepts({ rubric }, gradeOf([1, 0, 2], 1))).toEqual([]);
  });
});

describe("grading a proof", () => {
  it("makes one grading when the grader is sure, and tells it only what it needs", async () => {
    const { client, seen } = replayClient([pass()]);
    const { meter, rows } = memoryMeter();
    const g = await gradeWritten({ client, meter }, { item, text: `${complete}\n\n` });
    expect(g.flagged).toBe(false);
    expect(g.gradings).toHaveLength(1);
    expect(g.shown).toMatchObject({ correct: true, score: 1, model: MODELS.opus });
    expect(rows).toEqual([expect.objectContaining({ purpose: "grading", model: MODELS.opus })]);

    const b = body(seen[0]);
    expect(b.model).toBe(MODELS.opus);
    expect(b.output_config.effort).toBe("high");
    expect(b.output_config.format?.type).toBe("json_schema");
    expect(b.system[0].text).toBe(GRADER_INSTRUCTIONS);
    // The question, rubric and reference proof are cached context.
    expect(b.system[1].text).toContain("<reference_solution>");
    expect(b.system[1].text).toContain(item.solution.split("\n")[1]);
    for (const r of item.rubric) expect(b.system[1].text).toContain(r.guide);
    // The anchored answers are the grader's test set, so it never sees them.
    const context = b.system.map((s) => s.text).join("\n");
    for (const a of item.anchors) expect(context).not.toContain(a.answer);
    expect(JSON.stringify(b)).not.toContain("Try $a = 1$");
    // The answer's lines are numbered, blank lines left out.
    const lines = numberLines(complete);
    expect(b.messages).toHaveLength(1);
    expect(b.messages[0].content).toContain(`1: ${lines[0]}`);
    expect(b.messages[0].content).toContain(`${lines.length}: ${lines.at(-1)}`);
  });

  it("asks again when unsure, and keeps the first when the two agree", async () => {
    const { client, seen } = replayClient([pass("medium"), pass()]);
    const g = await gradeWritten({ client, meter: memoryMeter().meter }, { item, text: complete });
    expect(seen).toHaveLength(2);
    expect(g).toMatchObject({ flagged: false, shown: { confidence: "medium", correct: true } });
    expect(g.gradings).toHaveLength(2);
  });

  it("shows the lower grade, flagged, when two gradings disagree", async () => {
    const { client } = replayClient([pass("low"), gap()]);
    const g = await gradeWritten({ client, meter: memoryMeter().meter }, { item, text: complete });
    expect(g.flagged).toBe(true);
    expect(g.shown.correct).toBe(false);
    expect(g.shown.failure?.line).toBe(2);
    expect(g.gradings.map((x) => x.correct)).toEqual([true, false]);
  });

  it("keeps the first grade when the second opinion cannot be had", async () => {
    const { client } = replayClient([gap("low"), { status: 500, error: "api_error" }]);
    const g = await gradeWritten({ client, meter: memoryMeter().meter }, { item, text: complete });
    expect(g).toMatchObject({ flagged: false, shown: { correct: false } });
    expect(g.gradings).toHaveLength(1);
  });

  it("says so when the first grading is refused", async () => {
    const { client } = replayClient([graded({ scores: [2, 2, 2] }, "refusal")]);
    await expect(gradeWritten({ client, meter: memoryMeter().meter }, { item, text: complete })).rejects.toBeInstanceOf(
      AiRefusal,
    );
  });

  it("grades an appeal afresh, more carefully, with the learner's note", async () => {
    const { client, seen } = replayClient([pass()]);
    const note = `I named every law. ${"x".repeat(NOTE_LIMIT)}`;
    const g = await gradeAppeal({ client, meter: memoryMeter().meter }, { item, text: complete }, note);
    expect(g.correct).toBe(true);
    const b = body(seen[0]);
    expect(b.output_config.effort).toBe("xhigh");
    expect(b.max_tokens).toBe(64_000);
    const told = b.messages[0].content;
    expect(told).toContain("<learner_note>\nI named every law.");
    expect(told).toContain("not evidence that the answer is right");
    // The note is cut to its limit.
    expect(told.split("<learner_note>\n")[1].split("\n</learner_note>")[0]).toHaveLength(NOTE_LIMIT);
  });
});

describe("what the learner sees of a grading", () => {
  it("leads with the verdict and marks the failing line", () => {
    const g = gradeOf([1, 1, 2], 2);
    const r = toCheckResult(g, "Line one.\n\nLine two.", { flagged: true, appeal: null, appealable: true });
    expect(r.correct).toBe(false);
    expect(r.message).toBe("Not yet. s");
    expect(r.rubric).toMatchObject({
      failure: { line: 2, label: "Unjustified step", why: "w" },
      flagged: true,
      appealable: true,
      lines: ["Line one.", "Line two."],
    });
    // A correct answer has nothing to appeal.
    expect(
      toCheckResult(gradeOf([2, 2, 2]), "x", { flagged: false, appeal: null, appealable: true }).rubric.appealable,
    ).toBe(false);
  });

  it("after a reload: one appeal only, and a raised mark is no longer flagged", () => {
    const shown = gradeOf([1, 1, 2], 2);
    const stored = storedGrading(item, { shown, gradings: [gradeOf([2, 2, 2]), shown], flagged: true });
    expect(stored).toMatchObject({
      graderVersion: GRADER_VERSION,
      rawScore: shown.score,
      correct: false,
      flagged: true,
    });
    expect(feedbackOf(stored, "a", true).rubric).toMatchObject({ flagged: true, appeal: null, appealable: true });

    const upheld = { ...stored, appeal: { note: "", grade: shown, outcome: "upheld" as const, at: "2026-12-02" } };
    expect(feedbackOf(upheld, "a", true).rubric).toMatchObject({ flagged: true, appeal: "upheld", appealable: false });

    const raised = { ...stored, shown: gradeOf([2, 2, 2]), correct: true };
    const after = {
      ...raised,
      appeal: { note: "", grade: raised.shown, outcome: "raised" as const, at: "2026-12-02" },
    };
    expect(feedbackOf(after, "a", true)).toMatchObject({
      correct: true,
      rubric: { flagged: false, appeal: "raised", appealable: false },
    });
  });
});

describe("proofs in a set", () => {
  const info = (id: string, concept: string, mode: ItemInfo["mode"], difficulty: number, proof = false): ItemInfo => ({
    id,
    concept,
    mode,
    difficulty,
    ...(proof ? { proof } : {}),
  });
  // Two ideas, each with slow questions near the target and a hard proof or two far from it.
  const items = new Map([
    [
      "a",
      [
        ...[0, 1, 2, 3].map((n) => info(`a-q${n}`, "a", "fluency", 0)),
        ...[0, 1, 2, 3].map((n) => info(`a-r${n}`, "a", "reasoning", 0)),
        info("a-proof", "a", "reasoning", 2.5, true),
      ],
    ],
    [
      "b",
      [
        ...[0, 1, 2, 3].map((n) => info(`b-q${n}`, "b", "fluency", 0)),
        ...[0, 1, 2, 3].map((n) => info(`b-r${n}`, "b", "reasoning", 0)),
        info("b-proof", "b", "reasoning", 2, true),
        info("b-proof-2", "b", "reasoning", 2.2, true),
      ],
    ],
  ]);
  const typical = new Map([
    ["a", { fluency: 0, reasoning: 0 }],
    ["b", { fluency: 0, reasoning: 0 }],
  ]);
  const choose = (purpose: "lesson" | "recall" | "deepen", served = new Map<string, number>()) =>
    chooseItems({
      purpose,
      conceptIds: ["a", "b"],
      itemsByConcept: items,
      served,
      progress: new Map(),
      typical,
      random: () => 0.5,
    });

  it("carries exactly one, however far its difficulty, in place of a slow question", () => {
    const set = choose("lesson");
    expect(set.filter((i) => i.proof).map((i) => i.id)).toEqual(["b-proof"]);
    expect(set.filter((i) => i.mode === "reasoning")).toHaveLength(4);
    expect(choose("deepen").filter((i) => i.proof)).toHaveLength(1);
  });

  it("serves the proof seen least, and none in a recall set", () => {
    expect(
      choose("lesson", new Map([["b-proof", 1]]))
        .filter((i) => i.proof)
        .map((i) => i.id),
    ).toEqual(["b-proof-2"]);
    expect(choose("recall").filter((i) => i.proof)).toEqual([]);
  });
});

describe("a worked example", () => {
  it("counts only attempts that differ", () => {
    expect(genuineAttempts([{ kind: "number", value: "3" }, { kind: "number", value: "3" }, "x"])).toBe(2);
    expect(genuineAttempts([])).toBe(0);
  });

  it("is a sibling on the same idea, never the question itself or one open now", () => {
    const t = (id: string, kind: string, mode: "fluency" | "reasoning", difficulty: number) => ({
      id,
      kind,
      mode,
      difficulty,
    });
    const templates = [
      t("self", "number", "fluency", 0.5),
      t("open", "number", "fluency", 0.5),
      t("far", "number", "fluency", 0.9),
      t("near", "number", "fluency", 0.45),
      t("seen", "number", "fluency", 0.5),
      t("other-kind", "choice", "fluency", 0.5),
      t("other-mode", "number", "reasoning", 0.5),
    ];
    const current = {
      templateId: "self",
      mode: "fluency" as const,
      kind: "number",
      difficulty: 0.5,
      open: new Set(["open"]),
      served: new Map([["seen", 2]]),
    };
    expect(pickSibling(templates, current)?.id).toBe("near");
    // The same kind and mode come before being seen less; being seen less before a nearer difficulty.
    expect(pickSibling(templates.slice(4), current)?.id).toBe("seen");
    expect(pickSibling([templates[4], t("fresh", "number", "fluency", 0.9)], current)?.id).toBe("fresh");
    expect(pickSibling(templates.slice(5), current)?.id).toBe("other-mode");
    expect(pickSibling([t("self", "number", "fluency", 0.5)], current)).toBeNull();
  });

  it("shows a proof's question, then its worked solution", () => {
    const text = workedExampleText(item, "");
    expect(text.startsWith(item.prompt.trim())).toBe(true);
    expect(text).toContain("**Worked solution**");
    expect(text.endsWith(item.solution.trim())).toBe(true);
  });
});

/**
 * Nightly AI variants for review, as Axiom's tests: what the writer's answer
 * becomes and what it is held to, how the independent check is compared,
 * and the night itself against a real (in-memory) Postgres and a stand-in
 * Message Batches API behind the real SDK: what it asks for, the dry run
 * that sends and writes nothing, collecting variants (turning away near
 * copies and failures), the check that discards mismatches, the cost kept
 * at half price, and serving a checked variant once, in place of a written
 * question already met.
 */
import { eq } from "drizzle-orm";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { BANK, BANKS } from "@/content/bank";
import { aiUsage, conceptState, itemInstances, problemReports, variantBatches, variants } from "@/db/schema";
import { checkAnswer } from "@/engine/assess/answers";
import { asChoiceFor } from "@/engine/learn/choices";
import { itemFingerprint } from "@/engine/learn/fingerprint";
import {
  isCode,
  isTimed,
  isWritten,
  type BankItem,
  type BankTemplate,
  type QuickItem,
  type WrittenItem,
} from "@/engine/learn/items";
import { seeded } from "@/engine/review/random";
import { ROUTES } from "@/lib/ai/models";
import { buildGraph } from "@/lib/learn/graph";
import {
  createPracticeSet,
  readSet,
  reportProblem,
  serve,
  startItem,
  type AppDb,
  type PoolVariant,
} from "@/lib/learn/store";
import { demand, MAX_PER_NIGHT, PER_TEMPLATE, runNightly } from "@/lib/variants/nightly";
import {
  PROOF_CHECK_INSTRUCTIONS,
  SOLVER_INSTRUCTIONS,
  WRITER_INSTRUCTIONS,
  questionBlock,
  templateBlock,
} from "@/lib/variants/prompts";
import { agrees, similarity, toVariant, tooClose } from "@/lib/variants/variant";
import { FakeBatches, type Outcome, type SentRequest } from "./support/fake-batches";
import { freshDatabase } from "./support/pglite";

const DAY = 86_400_000;
const asWritten = (t: BankTemplate) => t.make(seeded(0));
const fixedOf = (pred: (t: BankTemplate, item: BankItem) => boolean) => {
  const t = BANK.find((x) => x.fixed && pred(x, asWritten(x)));
  if (!t) throw new Error("No such template in the bank.");
  return { template: t, item: asWritten(t) };
};
const kindIs = (kind: string, code?: boolean) => (_: BankTemplate, item: BankItem) =>
  item.question.kind === kind && (code === undefined || ("code" in item.question && !!item.question.code) === code);

const quick = (item: BankItem) => item as QuickItem;

// ---------------------------------------------------------------------------

describe("a variant as written", () => {
  const story = "A tailor in Jaipur cuts ribbon for a festival and keeps careful count of every length";

  it("is held to the bank's rules for each kind of question", () => {
    const number = fixedOf(kindIs("number", false));
    const made = toVariant(number.item, {
      prompt: `${story}. What is the total?`,
      hints: ["Add the lengths one at a time."],
      explanation: "Add the lengths in order and the total follows.",
      value: 42,
    });
    if (typeof made === "string") throw new Error(made);
    expect(made.question).toEqual({ kind: "number" });
    expect(quick(made).key).toMatchObject({ kind: "number", value: 42 });
    expect(checkAnswer(quick(made).key, { kind: "number", text: "42" }).correct).toBe(true);

    const output = fixedOf(kindIs("output", true));
    const printed = toVariant(output.item, {
      prompt: "What does this code print?",
      code: 'name = "Ravi"\nprint(name.upper())\n\n',
      expected: "RAVI\n",
      hints: ["Look at what upper does."],
      explanation: "upper returns the text in capitals, and print shows it.",
    });
    if (typeof printed === "string") throw new Error(printed);
    expect(printed.question).toEqual({ kind: "output", code: 'name = "Ravi"\nprint(name.upper())' });
    expect(quick(printed).key).toEqual({ kind: "output", expected: "RAVI" });

    const choice = fixedOf(kindIs("choice", false));
    const n = (choice.item.question as { options: string[] }).options.length;
    const options = Array.from({ length: n }, (_, i) => `Option ${i + 1}, about the ribbon`);
    const chose = toVariant(choice.item, {
      prompt: `${story}. Which is right?`,
      options,
      correct: n - 1,
      hints: ["Rule out the ones that cannot be."],
      explanation: "Only the last option follows from what the question says.",
    });
    if (typeof chose === "string") throw new Error(chose);
    expect(quick(chose).key).toEqual({ kind: "choice", correct: n - 1, options: n });
    // The same number of options, each different, and the right one in range.
    expect(
      toVariant(choice.item, {
        prompt: `${story}?`,
        options: options.slice(1),
        correct: 0,
        hints: ["x"],
        explanation: "y".repeat(30),
      }),
    ).toBe("It has a different number of options.");
    expect(
      toVariant(choice.item, { prompt: `${story}?`, options, correct: n, hints: ["x"], explanation: "y".repeat(30) }),
    ).toBe("Its correct option is out of range.");

    const expression = fixedOf(kindIs("expression"));
    const exp = toVariant(expression.item, {
      prompt: `${story}. Expand $4(x + 2)$.`,
      expected: "4x+8",
      hints: ["Multiply each term by 4."],
      explanation: "Four times x is 4x, and four times 2 is 8.",
    });
    if (typeof exp === "string") throw new Error(exp);
    expect(quick(exp).key).toMatchObject({ kind: "expression", expected: "4x+8" });
  });

  it("keeps hints and explanations plain, and the maths in a question closed", () => {
    const number = fixedOf(kindIs("number", false)).item;
    const base = {
      prompt: `A question of fair length?`,
      hints: ["Think."],
      explanation: "A long enough explanation of it.",
      value: 1,
    };
    expect(toVariant(number, { ...base, hints: ["Use $x$."] })).toBe("A hint uses maths markup.");
    expect(toVariant(number, { ...base, explanation: "Since \\frac{1}{2} is a half, it follows." })).toBe(
      "The explanation uses maths markup.",
    );
    expect(toVariant(number, { ...base, prompt: "What is $2 + 3?" })).toBe("The maths in the question is not closed.");
    expect(toVariant(number, { ...base, value: "five" })).toBe("The answer is not a number.");
    expect(toVariant(number, { ...base, hints: ["a", "b", "c", "d", "e"] })).toBe(
      "It has more hints than the template.",
    );
    const output = fixedOf(kindIs("output", true)).item;
    expect(
      toVariant(output, {
        prompt: "What does it print?",
        code: " ",
        expected: "1",
        hints: ["x"],
        explanation: "It prints the number one.",
      }),
    ).toBe("The code is missing.");
  });

  it("gives a proof its own marking guides, and no anchors for the grader to see", () => {
    const proof = fixedOf((t) => !!t.proof);
    const item = proof.item as WrittenItem;
    const guides = Object.fromEntries(
      item.rubric.map((r) => [r.criterion, `Full marks on ${r.criterion}: every step named.`]),
    );
    const made = toVariant(item, {
      prompt: "Prove that the sum of two odd numbers is even.",
      solution: "Let the numbers be $2a + 1$ and $2b + 1$. Their sum is $2(a + b + 1)$, which is even.",
      hints: ["Write each odd number as twice something, plus one."],
      guides,
      alternatives: [],
    });
    if (typeof made === "string") throw new Error(made);
    expect(isWritten(made)).toBe(true);
    const written = made as WrittenItem;
    expect(written.anchors).toEqual([]);
    expect(written.question).toEqual(item.question);
    expect(written.rubric.map((r) => r.criterion)).toEqual(item.rubric.map((r) => r.criterion));
    expect(written.rubric[0].guide).toContain("every step named");
    expect(written.rubric[0].concepts).toEqual(item.rubric[0].concepts);
    expect(
      toVariant(item, { prompt: "Prove something true.", solution: "Short.", hints: ["h"], guides, alternatives: [] }),
    ).toBe("The model proof is missing.");
    // Code questions are checked by their tests, which the night cannot run.
    expect(toVariant(fixedOf((_, i) => isCode(i)).item, {})).toMatch(/tests/);
  });

  it("turns away a near copy of its template", () => {
    const { item } = fixedOf((t, i) => i.prompt.length > 60 && !isCode(i) && !isWritten(i));
    const copy = { ...item, prompt: item.prompt.replace(/\d+/, "97") } as BankItem;
    expect(tooClose(copy, item)).toBe(true);
    expect(similarity("A tailor cuts ribbon for a festival", "Three friends share marbles by a river")).toBe(0);
  });
});

describe("the independent check", () => {
  it("agrees only when it reaches the variant's own answer, marked as the learner's would be", () => {
    const number = { ...quick(fixedOf(kindIs("number", false)).item), key: { kind: "number" as const, value: 12 } };
    expect(agrees(number, { working: "w", value: 12 }).ok).toBe(true);
    expect(agrees(number, { working: "w", value: 13 })).toEqual({
      ok: false,
      why: "The independent solution gave 13.",
    });
    const output = {
      ...quick(fixedOf(kindIs("output", true)).item),
      key: { kind: "output" as const, expected: "a\nb" },
    };
    expect(agrees(output, { working: "w", printed: "a  \nb\n" }).ok).toBe(true);
    expect(agrees(output, { working: "w", printed: "a b" }).ok).toBe(false);
    const choice = {
      ...quick(fixedOf(kindIs("choice")).item),
      key: { kind: "choice" as const, correct: 1, options: 3 },
    };
    expect(agrees(choice, { working: "w", chosen: 1 }).ok).toBe(true);
    expect(agrees(choice, { working: "w", chosen: 0 }).why).toBe("The independent solution gave option 0.");
    const expression = {
      ...quick(fixedOf(kindIs("expression")).item),
      key: { kind: "expression" as const, expected: "4x+8" },
    };
    expect(agrees(expression, { working: "w", answer_latex: "8+4x" }).ok).toBe(true);
    expect(agrees(expression, { working: "w", answer_latex: "4x+6" }).ok).toBe(false);
    const proof = fixedOf((t) => !!t.proof).item;
    expect(agrees(proof, { reason: "Sound.", statement_true: true, solution_valid: true }).ok).toBe(true);
    expect(agrees(proof, { reason: "Step 2 does not follow.", statement_true: true, solution_valid: false })).toEqual({
      ok: false,
      why: "Step 2 does not follow.",
    });
  });

  it("sees the question alone, never the answer, hints or explanation", () => {
    const { template, item } = fixedOf(kindIs("choice", true));
    const q = quick(item);
    const block = questionBlock(item);
    expect(block).toContain(q.prompt.trim());
    expect(block).toContain("Options, numbered from 0");
    expect(block).not.toContain("(correct)");
    expect(block).not.toContain(q.explanation);
    // The writer sees the whole template.
    const asked = templateBlock(template, item, "Fractions");
    expect(asked).toContain("(correct)");
    expect(asked).toContain(q.explanation.trim());
    expect(asked).toContain('studying "Fractions"');
  });
});

// ---------------------------------------------------------------------------

describe("the night", () => {
  let db: AppDb;
  let close: () => Promise<void>;
  const api = new FakeBatches();
  const t0 = new Date("2026-12-01T21:30:00Z");
  const CONCEPT = "num.laws";
  const writable = BANK.filter((t) => t.concept === CONCEPT && t.fixed && !isCode(asWritten(t)));
  const byId = new Map(BANK.map((t) => [t.id, t]));
  const STORIES = [
    "A gardener plants tulips along a winding path and wonders how many bulbs went into the ground",
    "Three friends share a bag of marbles at a picnic by the river and compare their piles afterwards",
  ];
  /** Every variant the stand-in writer wrote, by its prompt. */
  const written = new Map<string, { templateId: string; n: number }>();
  const meter = {
    rows: [] as Array<{ purpose: string; costUsd: number }>,
    record: async (row: { purpose: string; costUsd: number }) => {
      meter.rows.push(row);
      await db.insert(aiUsage).values({
        purpose: "variants",
        model: "claude-sonnet-5-5",
        inputTokens: 0,
        outputTokens: 0,
        costUsd: row.costUsd.toFixed(6),
      });
    },
  };

  function writerOutput(template: BankTemplate, n: number): Record<string, unknown> {
    const item = asWritten(template);
    const prompt = `${STORIES[n]}. Question ${template.id}, take ${n + 1}: what follows?`;
    written.set(prompt, { templateId: template.id, n });
    const base = {
      prompt,
      hints: ["Take it one step at a time."],
      explanation: "Work through it in order, and the answer follows.",
    };
    if (isWritten(item)) {
      return {
        prompt,
        hints: base.hints,
        solution: `A full model proof for take ${n + 1}, with every step justified in turn.`,
        guides: Object.fromEntries(item.rubric.map((r) => [r.criterion, `Full marks: ${r.criterion} shown.`])),
        alternatives: [],
      };
    }
    const q = quick(item);
    switch (q.key.kind) {
      case "number":
        return { ...base, value: 10 + n };
      case "expression":
        return { ...base, expected: `${n + 2}x+${n + 3}` };
      case "choice":
        return {
          ...base,
          options: (q.question as { options: string[] }).options.map((_, i) => `Take ${n + 1}, choice ${i}`),
          correct: 0,
        };
      case "output":
        return { ...base, code: `print(${n})`, expected: String(n) };
      case "word":
        return {
          ...base,
          ...("code" in q.question ? { code: `print(${n})` } : {}),
          expected: `Take${n + 1}Error`,
          accept: [],
        };
      default:
        throw new Error(`${template.id} has no AI variants`);
    }
  }

  /** Which variants the stand-in checker disagrees with. */
  const disagreeWith = new Set<string>();

  function respond(request: SentRequest): Outcome {
    const { system, messages } = request.params;
    const content = messages[0].content;
    if (system === WRITER_INSTRUCTIONS) {
      const id = /<template id="([^"]+)"/.exec(content)![1];
      const template = byId.get(id)!;
      const n = [...written.values()].filter((w) => w.templateId === id).length;
      // Among the first night's work: one near copy of its template, and one failure.
      if (id === writable[0].id && n === 1)
        return { json: { ...writerOutput(template, n), prompt: asWritten(template).prompt } };
      if (id === writable[1].id && n === 1) return { error: "Overloaded" };
      return { json: writerOutput(template, n) };
    }
    const [, made] = [...written].find(([p]) => content.includes(p))!;
    const right = !disagreeWith.has(made.templateId);
    const item = asWritten(byId.get(made.templateId)!);
    if (system === PROOF_CHECK_INSTRUCTIONS) {
      return {
        json: { reason: right ? "Sound." : "Step 2 does not follow.", statement_true: true, solution_valid: right },
      };
    }
    expect(system).toBe(SOLVER_INSTRUCTIONS);
    expect(content).not.toContain("Work through it in order");
    const q = quick(item);
    switch (q.key.kind) {
      case "number":
        return { json: { working: "w", value: right ? 10 + made.n : 99 } };
      case "expression":
        return { json: { working: "w", answer_latex: right ? `${made.n + 2}x+${made.n + 3}` : "0" } };
      case "choice":
        return { json: { working: "w", chosen: right ? 0 : 1 } };
      case "output":
        return { json: { working: "w", printed: right ? String(made.n) : "nothing" } };
      case "word":
        return { json: { working: "w", answer: right ? `Take${made.n + 1}Error` : "nothing" } };
      default:
        throw new Error("This kind of question has no AI variants");
    }
  }

  beforeAll(async () => {
    ({ db, close } = await freshDatabase());
    api.respond = respond;
    // The laws of arithmetic were mastered a while ago, and come up for review within three days.
    await db.insert(conceptState).values({
      conceptId: CONCEPT,
      fluencyTheta: 2,
      reasoningTheta: 2,
      fluencyAttempts: 8,
      reasoningAttempts: 4,
      stability: 5,
      difficulty: 5,
      lastReviewedAt: new Date(t0.getTime() - 4 * DAY),
      masteredAt: new Date(t0.getTime() - 4 * DAY),
    });
    // And an idea learnt only yesterday, with a strong memory, which is not due.
    await db.insert(conceptState).values({
      conceptId: "num.primes",
      stability: 60,
      difficulty: 5,
      lastReviewedAt: new Date(t0.getTime() - DAY),
      masteredAt: new Date(t0.getTime() - DAY),
    });
  }, 60_000);
  afterAll(async () => close());

  const deps = () => ({ client: api.client, db, meter, bank: BANK, currentTopic: "Fractions", now: () => t0 });

  it("asks for variants of the written questions on ideas due for review, and none of code", async () => {
    expect(writable.length).toBeGreaterThanOrEqual(4);
    const wanted = await demand(db, BANK, t0);
    expect(wanted.map((d) => d.templateId).sort()).toEqual(writable.map((t) => t.id).sort());
    expect(wanted.every((d) => d.want === PER_TEMPLATE)).toBe(true);
    expect(writable.length * PER_TEMPLATE).toBeLessThanOrEqual(MAX_PER_NIGHT);
  });

  it("on a dry run, reports the night and sends and writes nothing", async () => {
    const report = await runNightly(deps(), { dryRun: true });
    expect(report).toMatchObject({ dryRun: true, collected: [], stillRunning: 0 });
    expect(report.sent.generate).toEqual({ batchId: null, requests: writable.length * PER_TEMPLATE });
    expect(api.calls).toEqual([]);
    expect(await db.select().from(variantBatches)).toEqual([]);
  });

  it("sends the writer's requests in one batch, at half price on Sonnet", async () => {
    const report = await runNightly(deps());
    expect(report.sent.generate.requests).toBe(writable.length * PER_TEMPLATE);
    expect(api.batches).toHaveLength(1);
    const [first] = api.batches[0].requests;
    expect(first.params).toMatchObject({ model: ROUTES.variants.model, system: WRITER_INSTRUCTIONS });
    expect(first.params.output_config.format.type).toBe("json_schema");
    expect(first.params.messages[0].content).toContain('studying "Fractions"');
    // Nothing is asked twice while the batch runs.
    expect(await demand(db, BANK, t0)).toEqual([]);
    const again = await runNightly(deps());
    expect(again.stillRunning).toBe(1);
    expect(again.sent.generate.requests).toBe(0);
  });

  it("collects the variants, turning away a near copy and a failure, and sends each to be checked", async () => {
    api.end(api.batches[0].id);
    disagreeWith.add(writable[2].id);
    const report = await runNightly(deps());
    expect(report.collected).toEqual([
      { batchId: api.batches[0].id, phase: "generate", accepted: writable.length * 2 - 2, rejected: 2 },
    ]);
    const waiting = await db.select().from(variants);
    expect(waiting).toHaveLength(writable.length * 2 - 2);
    expect(waiting.every((v) => v.status === "unverified" && v.verifyBatchId === api.batches[1].id)).toBe(true);
    expect(waiting.every((v) => v.fingerprint === itemFingerprint(v.item as BankItem))).toBe(true);
    // Checked independently, in a batch of their own.
    expect(api.batches[1].requests).toHaveLength(waiting.length);
    // The two short now are asked for again.
    expect(report.sent.generate.requests).toBe(2);
  });

  it("makes a variant ready only when the independent check agrees", async () => {
    api.end(api.batches[1].id);
    const report = await runNightly(deps());
    const check = report.collected.find((c) => c.phase === "verify")!;
    const disagreed = (await db.select().from(variants).where(eq(variants.templateId, writable[2].id))).length;
    expect(check).toMatchObject({ accepted: writable.length * 2 - 2 - disagreed, rejected: disagreed });
    const rows = await db.select().from(variants);
    for (const v of rows) {
      expect(v.status).toBe(v.templateId === writable[2].id ? "rejected" : "ready");
      expect(v.verifiedAt).toEqual(t0);
    }
    expect(rows.find((v) => v.status === "rejected")?.reason).toMatch(/independent solution gave|does not follow/);
    // Every result's cost is kept, at the batch price.
    expect(meter.rows.length).toBeGreaterThan(0);
    expect(meter.rows.every((r) => r.purpose === "variants" && r.costUsd > 0)).toBe(true);
    expect(meter.rows[0].costUsd).toBeCloseTo((1200 * 2 + 400 * 10) / 1_000_000 / 2, 9);
  });
});

// ---------------------------------------------------------------------------

describe("serving a variant", () => {
  const { template, item } = fixedOf((t, i) => t.mode === "fluency" && !isCode(i) && !isWritten(i));
  const written = itemFingerprint(item);
  const v = (id: string, prompt: string): PoolVariant => {
    const made = { ...item, prompt } as BankItem;
    return { id, templateId: template.id, item: made, fingerprint: itemFingerprint(made) };
  };
  const pool = [
    v("a", "A first fresh version of the question, about tulips."),
    v("b", "A second fresh version, about marbles."),
  ];
  /** A quick question as it is served: a choice of four, made from the typed question as written (engine/learn/choices.ts). */
  const shown = (i: BankItem) => asChoiceFor(i, itemFingerprint(i));

  it("serves a written question as written first, then each checked variant once, then repeats", () => {
    expect(serve(template, new Set(), Math.random, pool)).toMatchObject({ variantId: null, fingerprint: written });
    const seen = new Set([written]);
    const first = serve(template, seen, Math.random, pool);
    expect(first).toMatchObject({ variantId: "a", item: shown(pool[0].item) });
    seen.add(first.fingerprint);
    expect(serve(template, seen, Math.random, pool).variantId).toBe("b");
    seen.add(pool[1].fingerprint);
    expect(serve(template, seen, Math.random, pool)).toMatchObject({ variantId: null, fingerprint: written });
  });

  it("puts a ready variant in a set in place of a question already met, marks it served, and retires it when reported", async () => {
    const { db, close } = await freshDatabase();
    try {
      const graph = buildGraph();
      // A bank of this one question, so each set serves it.
      const deps = {
        itemsByConcept: new Map([[template.concept, [template]]]),
        typical: graph.typical,
        random: () => 0.5,
      };
      const lessonId = Object.entries(BANKS).find(([, ts]) => ts.includes(template))![0];
      const request = {
        context: "review" as const,
        purpose: "deepen" as const,
        lessonId,
        conceptIds: [template.concept],
      };
      const servedIn = async (setId: string | null) =>
        (await readSet(db, setId!))!.items.find((i) => i.templateId === template.id)!;

      // Met once, as written.
      expect((await servedIn(await createPracticeSet(db, request, deps))).item).toEqual(shown(item));
      const made = { ...item, prompt: "A fresh version of the question, about a tailor's ribbons." } as BankItem;
      const row = {
        templateId: template.id,
        templateVersion: template.version,
        concept: template.concept,
        item: made,
        fingerprint: itemFingerprint(made),
        status: "ready" as const,
        model: "claude-sonnet-5-5",
        batchId: "msgbatch_1",
      };
      const [ready] = await db.insert(variants).values(row).returning();
      // A variant of an older version of the question is never served.
      const stale = { ...made, prompt: "An old version of the question, about a potter's bowls." } as BankItem;
      await db
        .insert(variants)
        .values({ ...row, item: stale, fingerprint: itemFingerprint(stale), templateVersion: "0" });

      // Then fresh, as the checked variant, once.
      const served = await servedIn(await createPracticeSet(db, request, deps));
      expect(served.item).toEqual(shown(made));
      const [instance] = await db
        .select()
        .from(itemInstances)
        .where(eq(itemInstances.id, Number(served.instanceId)));
      expect(instance.variantId).toBe(ready.id);
      expect((await db.select().from(variants).where(eq(variants.id, ready.id)))[0]).toMatchObject({
        status: "served",
      });

      // Reported as a problem, the variant is retired for good, and the report keeps it. A timed question is started first, as it must be to be seen.
      if (isTimed(served)) await startItem(db, served.instanceId);
      await reportProblem(db, served.instanceId, "The numbers do not add up.");
      expect((await db.select().from(variants).where(eq(variants.id, ready.id)))[0]).toMatchObject({
        status: "retired",
      });
      const [report] = await db.select().from(problemReports);
      expect(report.variantId).toBe(ready.id);

      // With the pool used up, it repeats as written.
      expect((await servedIn(await createPracticeSet(db, request, deps))).item).toEqual(shown(item));
    } finally {
      await close();
    }
  });
});

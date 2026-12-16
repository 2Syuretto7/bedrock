/**
 * The API responses in tests/fixtures/anthropic/, replayed through the real
 * SDK and Bedrock's own call path (lib/ai/call.ts), as in Axiom: a hint and
 * the same hint read from the cache, the reading of a message, the leak
 * guard's judgement, a structured grading and a reply cut off. They are
 * recorded from the Messages API with scripts/record-ai-fixtures.mjs, or,
 * until a run with a key, built to the documented shape, and say which.
 */
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { AiTruncated, callClaude, type Meter, type UsageRow } from "@/lib/ai/call";
import { gradeFormat } from "@/lib/assess/grade";
import { INTENTS, type QuestionMaterial } from "@/lib/tutor/prompts";
import { guardDraft, readMessage } from "@/lib/tutor/tutor";
import { replayClient, type Fixture } from "./support/anthropic-replay";

const fixture = (name: string): Fixture =>
  JSON.parse(readFileSync(new URL(`../fixtures/anthropic/${name}.json`, import.meta.url), "utf8"));

function memoryMeter() {
  const rows: UsageRow[] = [];
  const meter: Meter = { record: async (row) => void rows.push(row) };
  return { meter, rows };
}

/** A replay of these fixtures, in order, with the usage it records. */
function replay(...names: string[]) {
  const { client, seen } = replayClient(names.map(fixture));
  const { meter, rows } = memoryMeter();
  return { deps: { client, meter }, seen, rows };
}

const batches: QuestionMaterial = {
  prompt: "Print the number of full batches of 64 you can make from 1,000 examples.",
  kind: "number",
  key: { kind: "number", value: 15 },
  solution: "1000 // 64 is 15: floor division keeps only the whole batches.",
  hints: [],
};

describe("the recorded API responses", () => {
  it("say where they came from", () => {
    for (const name of ["tutor-hint", "tutor-hint-cached", "intent", "leak-check", "grading-structured", "truncated"]) {
      const f = fixture(name);
      expect(f.recorded).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(f.source).toMatch(/scripts\/record-ai-fixtures\.mjs/);
      expect(f.message.id).toMatch(/^msg_/);
    }
  });

  it("a hint streams through as text, priced and recorded, and costs less read from the cache", async () => {
    const { deps, rows, seen } = replay("tutor-hint", "tutor-hint-cached");
    const request = {
      purpose: "tutor" as const,
      instructions: "You are Bedrock's tutor.",
      messages: [{ role: "user" as const, content: "How many full batches?" }],
    };
    const streamed: string[] = [];
    const first = await callClaude(deps, { ...request, onText: (t) => streamed.push(t) });
    const second = await callClaude(deps, request);
    const text = fixture("tutor-hint").message.content.find((b) => b.type === "text")!.text as string;
    expect(first.text).toBe(text);
    expect(streamed.join("")).toBe(text);
    expect(first.costUsd).toBeGreaterThan(0);
    expect(second.costUsd).toBeLessThan(first.costUsd);
    expect(rows.map((r) => r.purpose)).toEqual(["tutor", "tutor"]);
    expect(rows[1].tokens.cacheRead).toBeGreaterThan(0);
    // The tutor's route: Opus at medium effort, cached instructions, with the server-side fallback.
    expect(seen[0].body).toMatchObject({ model: "claude-opus-5-5", output_config: { effort: "medium" } });
    expect(seen[0].headers.get("anthropic-beta")).toContain("server-side-fallback");
  });

  it("the reading of a message parses into an intent, and whether it asks for the answer", async () => {
    const { deps, rows } = replay("intent");
    const reading = await readMessage(deps, "Why does 7 // 2 give 3?", 'the lesson "Arithmetic in Python"');
    expect(INTENTS).toContain(reading.intent);
    expect(typeof reading.seeksAnswer).toBe("boolean");
    const parsed = JSON.parse(fixture("intent").message.content[0].text as string);
    expect(reading).toEqual({ intent: parsed.intent, seeksAnswer: parsed.seeks_answer });
    expect(rows[0]).toMatchObject({ purpose: "intent", model: "claude-haiku-5-5" });
  });

  it("the leak guard's judgement parses into a verdict on the level", async () => {
    const { deps, rows } = replay("leak-check");
    const judged = JSON.parse(fixture("leak-check").message.content[0].text as string);
    const verdict = await guardDraft(deps, batches, 3, "Which operator in the lesson drops the remainder?");
    expect(verdict).toEqual({
      ok: !judged.gives_answer && judged.level <= 3,
      level: judged.level,
      reason: judged.reason,
    });
    expect(rows[0]).toMatchObject({ purpose: "leak_check", model: "claude-sonnet-5-5" });
  });

  it("a grading parses into the grader's own format", async () => {
    const { deps } = replay("grading-structured");
    const format = gradeFormat({
      rubric: [
        { criterion: "strategy", guide: "The approach leads to the claim." },
        { criterion: "justified", guide: "Every step is justified." },
      ],
    });
    const r = await callClaude(deps, {
      purpose: "grading",
      instructions: "Grade the proof.",
      messages: [{ role: "user", content: "1. a < b. 2. So -b < -a." }],
      format,
    });
    expect(r.parsed).not.toBeNull();
    expect(format.safeParse(r.parsed).success).toBe(true);
  });

  it("a reply cut off by its token limit is never shown as if whole", async () => {
    const { deps, rows } = replay("truncated");
    await expect(
      callClaude(deps, { purpose: "tutor", instructions: "x", messages: [{ role: "user", content: "x" }] }),
    ).rejects.toBeInstanceOf(AiTruncated);
    // It was paid for, so it is still recorded.
    expect(rows).toHaveLength(1);
  });
});

#!/usr/bin/env node
/**
 * Records real Messages API responses as test fixtures, as in Axiom, so the
 * AI layer's unit tests (tests/unit/ai-fixtures.test.ts) replay what the API
 * actually sends through the real SDK. Each request is made as
 * lib/ai/call.ts makes it for that job (lib/ai/models.ts): cached system
 * text, the job's effort, structured output where the job uses it, and the
 * server-side fallback on every model but Haiku. Costs well under one US cent.
 *
 *   ANTHROPIC_API_KEY=... node scripts/record-ai-fixtures.mjs
 *
 * Until a run with a key, the fixtures are built to the documented shape,
 * and say so in their `source`. A refusal cannot be produced on demand, so
 * the unit tests keep building that one themselves.
 */
import { writeFileSync } from "node:fs";
import Anthropic from "@anthropic-ai/sdk";
import { betaZodOutputFormat } from "@anthropic-ai/sdk/helpers/beta/zod";
import { z } from "zod";

if (!process.env.ANTHROPIC_API_KEY) {
  console.error("Set ANTHROPIC_API_KEY to record fixtures.");
  process.exit(1);
}
const client = new Anthropic();
const FALLBACK = { betas: ["server-side-fallback-2026-07-01"], fallbacks: "default" };
const cached = (text) => [{ type: "text", text, cache_control: { type: "ephemeral" } }];

// The formats the app parses (lib/tutor/tutor.ts, lib/assess/grade.ts).
const intentFormat = z.object({
  intent: z.enum(["current_question", "lesson_theory", "future_concept", "other"]),
  seeks_answer: z.boolean(),
});
const leakFormat = z.object({
  reason: z.string(),
  level: z.union([z.literal(0), z.literal(1), z.literal(2), z.literal(3), z.literal(4)]),
  gives_answer: z.boolean(),
});
// The grader's, for a rubric of two criteria (lib/assess/grade.ts gradeFormat).
const score = z.union([z.literal(0), z.literal(1), z.literal(2)]);
const gradingFormat = z.object({
  criteria: z.object({
    strategy: z.object({ reason: z.string(), score }),
    justified: z.object({ reason: z.string(), score }),
  }),
  failure: z
    .object({
      line: z.number().int(),
      kind: z.enum([
        "unjustified-step",
        "circular-step",
        "quantifier-slip",
        "missing-case",
        "equivocation",
        "non-sequitur",
      ]),
      why: z.string(),
    })
    .nullable(),
  summary: z.string(),
  confidence: z.enum(["high", "medium", "low"]),
});

// Long enough to pass the minimum cacheable prefix, so the second call reads the cache.
const tutor = [
  "You are Bedrock's tutor. You give hints, never answers or worked solutions.",
  "Keep every reply to two sentences. Ask a question that points the learner at the next step.",
  ...Array.from({ length: 120 }, (_, i) => `Rule ${i + 1}: never state the final number, line or option.`),
].join("\n");

const jobs = [
  {
    name: "tutor-hint",
    params: {
      model: "claude-opus-5-5",
      max_tokens: 32000,
      system: cached(tutor),
      output_config: { effort: "medium" },
      messages: [
        {
          role: "user",
          content: "How many full batches of 64 can you make from 1,000 examples? I printed 1000 / 64 and got 15.625.",
        },
      ],
      ...FALLBACK,
    },
  },
  { name: "tutor-hint-cached", same: "tutor-hint" },
  {
    name: "intent",
    params: {
      model: "claude-haiku-5-5",
      max_tokens: 1000,
      system: cached(
        "Classify the learner's message as current_question, lesson_theory, future_concept or other, and say whether it asks to be handed the answer.",
      ),
      output_config: { effort: "low", format: betaZodOutputFormat(intentFormat) },
      messages: [{ role: "user", content: "Why does 7 // 2 give 3 and not 3.5?" }],
    },
  },
  {
    name: "leak-check",
    params: {
      model: "claude-sonnet-5-5",
      max_tokens: 4000,
      system: cached(
        "Judge the size of hint (0 to 4) a tutor's draft gives on the question, and whether it gives the answer away.",
      ),
      output_config: { effort: "low", format: betaZodOutputFormat(leakFormat) },
      messages: [
        {
          role: "user",
          content:
            "<question>How many full batches of 64 from 1,000 examples?</question>\n<answer_key>15</answer_key>\n<draft>Which operator in the lesson drops the remainder?</draft>",
        },
      ],
      ...FALLBACK,
    },
  },
  {
    name: "grading-structured",
    params: {
      model: "claude-opus-5-5",
      max_tokens: 32000,
      system: cached("Grade the learner's proof against the rubric. Score each criterion 0 to 2. Be strict and brief."),
      output_config: { effort: "high", format: betaZodOutputFormat(gradingFormat) },
      messages: [
        {
          role: "user",
          content:
            "Rubric: (strategy) the approach leads to the claim; (justified) every step is justified.\n\nProve that if a < b then -b < -a.\n\n1. a < b.\n2. Add -a - b to both sides: a - a - b < b - a - b.\n3. So -b < -a.",
        },
      ],
      ...FALLBACK,
    },
  },
  {
    name: "truncated",
    params: {
      model: "claude-sonnet-5-5",
      max_tokens: 60,
      output_config: { effort: "low" },
      messages: [{ role: "user", content: "Write three paragraphs on why integer division drops the remainder." }],
      ...FALLBACK,
    },
  },
];

const recorded = new Map();
for (const job of jobs) {
  const params = job.same ? recorded.get(job.same) : job.params;
  recorded.set(job.name, params);
  const m = await client.beta.messages.stream(params).finalMessage();
  const message = {
    id: m.id,
    model: m.model,
    content: m.content,
    stop_reason: m.stop_reason,
    stop_details: m.stop_details ?? null,
    usage: m.usage,
  };
  writeFileSync(
    `tests/fixtures/anthropic/${job.name}.json`,
    JSON.stringify(
      {
        recorded: new Date().toISOString().slice(0, 10),
        source: "Recorded from the Messages API with scripts/record-ai-fixtures.mjs.",
        message,
      },
      null,
      2,
    ) + "\n",
  );
  console.log(`${job.name}: ${m.stop_reason}, ${m.usage.input_tokens} in, ${m.usage.output_tokens} out`);
}

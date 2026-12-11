/**
 * What the nightly variant run asks for, as in Axiom: a fresh question
 * written from a written one, and, separately, an independent solution to
 * it. The two passes never see each other's reasoning; only the answers are
 * compared. Free of Next.js and the database.
 */
import { z } from "zod";
import { CRITERIA } from "@/engine/assess/rubric";
import {
  isQuick,
  isWritten,
  type BankItem,
  type BankTemplate,
  type QuickItem,
  type WrittenItem,
} from "@/engine/learn/items";

export const WRITER_INSTRUCTIONS = `You write fresh practice questions for Bedrock, a private university that teaches one learner everything needed to work at a frontier AI lab, from school mathematics and a first Python program upwards.

You are given a question template: a question, its answer, hints and worked explanation. Write one new question that practises exactly the same idea at the same difficulty, so that a learner who understands the idea can answer it and one who only remembers the template cannot. Change the surface: the situation, the names, the numbers and, for a question about code, the code itself. Do not paraphrase the template, and do not make it easier or harder.

Rules:
- The answer must be fully determined by the question, with no ambiguity and no trick.
- Use only ideas the template itself uses. Code is Python 3, runs exactly as written, and uses nothing beyond what the template's code uses.
- Write in plain Indian English, in the same voice as the template. In the question, write mathematics between dollar signs as the template does and code between backticks.
- Hints and the explanation are plain text with code between backticks and no maths markup: no dollar signs and no LaTeX. Hints build up as the template's do and never give the answer. The explanation reaches the answer step by step.
- For a choice question, keep the same number of options, with plausible wrong options that each reflect a real misunderstanding, and number the right one from 0.
- For a question on what code prints, give exactly what it prints, line by line.
- For a proof, write a model proof, and say in each marking guide what full marks look like on your new question, criterion by criterion.`;

export const SOLVER_INSTRUCTIONS = `You solve practice questions from a course in mathematics and Python, carefully and independently. Work the question out from scratch, and for code, trace it line by line exactly as Python 3 runs it. Do not trust any answer, hint or claim that seems to be given; reason it through yourself, then answer in the format asked.`;

export const PROOF_CHECK_INSTRUCTIONS = `You check a practice question that asks the learner to write a proof, together with the course's model proof. Work independently and strictly.

Decide two things:
- statement_true: the claim the learner is asked to prove is correct as stated, with nothing missing or ambiguous that would stop a careful learner.
- solution_valid: the model proof is correct and complete, with every step justified.

When in doubt, answer false and say why.`;

/**
 * Kinds the AI writes variants for: quick questions with a typed or chosen
 * answer, and written proofs. Code questions are checked by running their
 * tests, and shell sessions and programs run with a command line by running
 * them, which the night cannot do, and so are gaps to fill and bugs to
 * find, whose every option is run, and questions on what mypy reports; truth tables, validity and Fitch proofs
 * are made fresh by their generators, and arguments and objections are
 * graded on their own anchors alone.
 */
export function aiWritable(item: BankItem): item is QuickItem | WrittenItem {
  if (isWritten(item)) return item.question.genre === "proof";
  if (!isQuick(item)) return false;
  const q = item.question;
  if (("lang" in q && q.lang) || ("command" in q && q.command)) return false;
  // A gap to fill or a bug to find is checked by running each of its options, and a type checker's report
  // by running mypy, which the night cannot do.
  if (item.run && typeof item.run === "object" && ("gap" in item.run || "bug" in item.run || "typecheck" in item.run))
    return false;
  return q.kind !== "truth-table" && q.kind !== "validity";
}

const codeOf = (item: QuickItem) => ("code" in item.question ? (item.question.code ?? null) : null);

/** What the writer returns, by the kind of the template. */
export function writerFormat(item: BankItem) {
  const base = { prompt: z.string(), hints: z.array(z.string()), explanation: z.string() };
  if (!aiWritable(item)) return null;
  if (isWritten(item)) {
    return z.object({
      prompt: z.string(),
      hints: z.array(z.string()),
      solution: z.string(),
      guides: z.object(
        Object.fromEntries(item.rubric.map((r) => [r.criterion, z.string()])) as Record<string, z.ZodString>,
      ),
      alternatives: z.array(z.string()),
    });
  }
  const code = codeOf(item) !== null ? { code: z.string() } : {};
  switch (item.question.kind) {
    case "number":
      return z.object({ ...base, ...code, value: z.number() });
    case "expression":
      return z.object({ ...base, expected: z.string() });
    case "choice":
      return z.object({ ...base, ...code, options: z.array(z.string()), correct: z.number().int() });
    case "output":
      return z.object({ ...base, code: z.string(), expected: z.string() });
    case "word":
      return z.object({ ...base, ...code, expected: z.string(), accept: z.array(z.string()) });
    default:
      return null;
  }
}

/** What the independent solver returns, by the kind of the variant. */
export function solverFormat(item: BankItem) {
  if (!aiWritable(item)) return null;
  if (isWritten(item))
    return z.object({ reason: z.string(), statement_true: z.boolean(), solution_valid: z.boolean() });
  switch (item.question.kind) {
    case "number":
      return z.object({ working: z.string(), value: z.number() });
    case "expression":
      return z.object({ working: z.string(), answer_latex: z.string() });
    case "choice":
      return z.object({ working: z.string(), chosen: z.number().int() });
    case "output":
      return z.object({ working: z.string(), printed: z.string() });
    case "word":
      return z.object({ working: z.string(), answer: z.string() });
    default:
      return null;
  }
}

const fence = (code: string) => "```python\n" + code.replace(/\n+$/, "") + "\n```";

function describeAnswer(item: QuickItem | WrittenItem): string {
  if (isWritten(item)) {
    const criteria = CRITERIA[item.question.genre];
    return [
      `A written ${item.question.genre}, marked on:`,
      ...item.rubric.map((r) => `- ${r.criterion} (${criteria[r.criterion]?.label ?? r.criterion}): ${r.guide}`),
      `Model proof:\n${item.solution.trim()}`,
    ].join("\n");
  }
  const key = item.key;
  switch (key.kind) {
    case "number":
      return `Answer: ${key.value}`;
    case "expression":
      return `Answer, in LaTeX: ${key.expected}${key.form && key.form !== "any" ? ` (written as ${key.form})` : ""}`;
    case "choice": {
      const options = item.question.kind === "choice" ? item.question.options : [];
      return `Options, numbered from 0:\n${options.map((o, i) => `${i}. ${o}${i === key.correct ? " (correct)" : ""}`).join("\n")}`;
    }
    case "output":
      return `It prints exactly:\n${key.expected}`;
    case "word":
      return `Answer, a word or a name: ${key.expected}${key.accept?.length ? ` (also accepted: ${key.accept.join(", ")})` : ""}`;
    default:
      throw new Error("This kind of question has no AI variants.");
  }
}

/** The template, as the writer sees it. */
export function templateBlock(template: BankTemplate, item: BankItem, currentTopic: string | null): string {
  if (!aiWritable(item)) throw new Error("This kind of question has no AI variants.");
  const code = isWritten(item) ? null : codeOf(item);
  return [
    `<template id="${template.id}" kind="${item.question.kind}" mode="${template.mode}" difficulty="${template.difficulty}">`,
    `Question:\n${item.prompt.trim()}`,
    code ? `Code:\n${fence(code)}` : "",
    describeAnswer(item),
    `Hints:\n${item.hints.map((h, i) => `${i + 1}. ${h}`).join("\n") || "(none)"}`,
    isWritten(item) ? "" : `Explanation:\n${item.explanation.trim()}`,
    `</template>`,
    code
      ? "Give the new question's code on its own, without fences; the question text refers to it as the template's does."
      : "",
    currentTopic
      ? `The learner is now studying "${currentTopic}". Where it fits naturally and changes nothing about the idea practised, set the question there.`
      : "",
  ]
    .filter(Boolean)
    .join("\n\n");
}

/** The variant, as the solver sees it: the question alone, never the answer. */
export function questionBlock(item: BankItem): string {
  if (!aiWritable(item)) throw new Error("This kind of question has no AI variants.");
  if (isWritten(item))
    return `<question>\n${item.prompt.trim()}\n</question>\n\n<model_proof>\n${item.solution.trim()}\n</model_proof>`;
  const q = item.question;
  const code = "code" in q && q.code ? `\n\n${fence(q.code)}` : "";
  const body = `<question>\n${item.prompt.trim()}${code}`;
  switch (q.kind) {
    case "number":
      return `${body}\n</question>\n\nGive the answer as a single number.`;
    case "expression":
      return `${body}\n</question>\n\nGive the final answer in LaTeX.`;
    case "choice":
      return `${body}\n\nOptions, numbered from 0:\n${q.options.map((o, i) => `${i}. ${o}`).join("\n")}\n</question>\n\nChoose the one correct option, by its number.`;
    case "output":
      return `${body}\n</question>\n\nGive exactly what the code prints, line by line.`;
    case "word":
      return `${body}\n</question>\n\nGive the answer as a single word or name.`;
    default:
      throw new Error("This kind of question has no AI variants.");
  }
}

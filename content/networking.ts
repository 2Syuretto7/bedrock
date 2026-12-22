import type { AnswerKey } from "@/engine/assess/answers";
import type { BankTemplate } from "@/engine/learn/items";
import { written } from "@/engine/learn/items";
import type { CodeContext, ReviewRun } from "@/engine/review/types";
import { mistakes } from "@/content/algebra";

/**
 * Short ways to write the questions of Networking and web APIs, served as
 * written: a quick question is its answer, its three named mistakes and why;
 * a short answer is its answer and why; and a program is its task, in
 * Python or TypeScript. Databases and SQL writes its own with these too, and
 * with what `content/sql.ts` adds. Imported only by the lessons' questions and
 * generators, which are server only.
 */

export const lines = (xs: string[]) => xs.join("\n") + "\n";

/** Three or more wrong numbers that are not the answer, none of them below zero, rounded as they are typed. */
export const others = (answer: number, wrong: number[]) =>
  mistakes(
    String(answer),
    wrong.filter((n) => Number.isFinite(n) && n >= 0).map((n) => String(Math.round(n * 1000) / 1000)),
  );

type At = { id: string; concept: string; slot: string; seconds?: number; difficulty?: number };
type Why = { explanation: string; hints: string[] };
type Code = { code?: string; lang?: CodeContext["lang"]; run?: ReviewRun; check?: string };

const shown = ({ code, lang }: Code) => ({ ...(code ? { code } : {}), ...(lang ? { lang } : {}) });
const checked = ({ run, check }: Code) => ({ ...(run ? { run } : {}), ...(check ? { check } : {}) });

const wordKey = (expected: string, accept?: string[]): AnswerKey =>
  accept?.length ? { kind: "word", expected, accept } : { kind: "word", expected };

/** A quick question answered with a word or a name, served as a choice between it and its three mistakes. */
export const term = (
  at: At,
  prompt: string,
  answer: string,
  wrong: string[],
  { explanation, hints, accept, ...code }: Why & Code & { accept?: string[] },
): BankTemplate =>
  written({
    mode: "fluency",
    difficulty: -0.5,
    seconds: 30,
    ...at,
    prompt,
    question: { kind: "word", ...shown(code) },
    key: wordKey(answer, accept),
    wrong,
    explanation,
    hints,
    ...checked(code),
  });

/** A quick question answered with a number, served as a choice between it and its three mistakes. */
export const amount = (
  at: At,
  prompt: string,
  answer: number,
  wrong: number[],
  { explanation, hints, ...code }: Why & Code,
): BankTemplate =>
  written({
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    ...at,
    prompt,
    question: { kind: "number", ...shown(code) },
    key: { kind: "number", value: answer },
    wrong: wrong.map(String),
    explanation,
    hints,
    ...checked(code),
  });

/** A quick question on what a program prints, in Python or TypeScript, served as a choice. */
export const reads = (
  at: At,
  code: string,
  prints: string,
  wrong: string[],
  { explanation, hints, lang, prompt }: Why & { lang?: "ts"; prompt?: string },
): BankTemplate =>
  written({
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    ...at,
    prompt: prompt ?? "What does this program print?",
    question: { kind: "output", code, ...(lang ? { lang } : {}) },
    key: { kind: "output", expected: prints },
    wrong,
    explanation,
    hints,
  });

/** A short answer, reasoning, typed: a word or a name. */
export const typedWord = (
  at: At,
  prompt: string,
  answer: string,
  { explanation, hints, accept, ...code }: Why & Code & { accept?: string[] },
): BankTemplate =>
  written({
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 60,
    ...at,
    prompt,
    question: { kind: "word", ...shown(code) },
    key: wordKey(answer, accept),
    explanation,
    hints,
    ...checked(code),
  });

/** A short answer, reasoning, typed: a number. */
export const typedNumber = (
  at: At,
  prompt: string,
  answer: number,
  { explanation, hints, ...code }: Why & Code,
): BankTemplate =>
  written({
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 75,
    ...at,
    prompt,
    question: { kind: "number", ...shown(code) },
    key: { kind: "number", value: answer },
    explanation,
    hints,
    ...checked(code),
  });

/** A short answer, reasoning, typed: exactly what a program prints. */
export const typedOutput = (
  at: At,
  code: string,
  prints: string,
  { explanation, hints, lang, prompt }: Why & { lang?: "ts"; prompt?: string },
): BankTemplate =>
  written({
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 75,
    ...at,
    prompt: prompt ?? "What does this program print?",
    question: { kind: "output", code, ...(lang ? { lang } : {}) },
    key: { kind: "output", expected: prints },
    explanation,
    hints,
  });

/** A long answer: a program to write, in Python or, in a .ts file, TypeScript, marked by its tests. */
export const writes = (
  at: Omit<At, "seconds">,
  prompt: string,
  task: { fileName: string; starterCode: string; tests: string; solution: string; hints: string[] },
): BankTemplate => {
  const { solution, hints, ...question } = task;
  return written({
    mode: "reasoning",
    difficulty: 0.75,
    seconds: undefined,
    ...at,
    prompt,
    question: { kind: "code", ...question },
    solution,
    hints,
  });
};

"use server";

/**
 * Marks answers to a lesson's quick questions, and records code questions'
 * test runs. The keys never leave the server; the explanation is sent only
 * with a correct answer. Every check is stored as an attempt, the evidence
 * that progress and the Learn button are computed from.
 */
import { KEYS } from "@/content/lessons/keys";
import type { QuickKey } from "@/content/types";
import { checkAnswer, parseAnswer } from "@/engine/assess/answers";
import { requireSession } from "@/lib/auth/session";
import { recordAttempt } from "@/lib/progress";

export type MarkResult = { correct: boolean; message: string; explanation?: string };

const MAX_HINTS = 20;
const MAX_CODE = 20_000;

function quickKey(lessonId: unknown, questionId: unknown): QuickKey | null {
  if (typeof lessonId !== "string" || typeof questionId !== "string") return null;
  const lesson = Object.hasOwn(KEYS, lessonId) ? KEYS[lessonId] : null;
  const entry = lesson && Object.hasOwn(lesson, questionId) ? lesson[questionId] : null;
  return entry && "key" in entry ? entry : null;
}

export async function markAnswer(
  lessonId: unknown,
  questionId: unknown,
  answer: unknown,
  hintsUsed: unknown = 0,
): Promise<MarkResult> {
  await requireSession();
  const entry = quickKey(lessonId, questionId);
  if (!entry) return { correct: false, message: "This question could not be found. Reload the page and try again." };
  const parsed = parseAnswer(answer);
  if (!parsed) return { correct: false, message: "Write an answer first." };
  const result = checkAnswer(entry.key, parsed);
  const hints = Number.isInteger(hintsUsed) ? Math.min(Math.max(hintsUsed as number, 0), MAX_HINTS) : 0;
  await recordAttempt({
    lessonId: lessonId as string,
    questionId: questionId as string,
    correct: result.correct,
    answer: parsed,
    hintsUsed: hints,
  });
  return result.correct ? { ...result, explanation: entry.explanation } : result;
}

export type CodeRun = { passed: number; total: number; code: string };

/** A code question's test run, as the browser ran it. */
export async function recordCodeRun(lessonId: unknown, questionId: unknown, run: unknown): Promise<void> {
  await requireSession();
  if (typeof lessonId !== "string" || typeof questionId !== "string") return;
  const lesson = Object.hasOwn(KEYS, lessonId) ? KEYS[lessonId] : null;
  const entry = lesson && Object.hasOwn(lesson, questionId) ? lesson[questionId] : null;
  if (!entry || !("solution" in entry)) return;
  if (typeof run !== "object" || run === null) return;
  const { passed, total, code } = run as Record<string, unknown>;
  if (!Number.isInteger(passed) || !Number.isInteger(total) || typeof code !== "string") return;
  const counts = { passed: passed as number, total: total as number };
  if (counts.total < 1 || counts.total > 200 || counts.passed < 0 || counts.passed > counts.total) return;
  await recordAttempt({
    lessonId,
    questionId,
    correct: counts.passed === counts.total,
    answer: { kind: "code", ...counts, code: code.slice(0, MAX_CODE) },
    hintsUsed: 0,
  });
}

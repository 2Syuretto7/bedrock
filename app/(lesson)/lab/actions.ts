"use server";

/**
 * Marks an answer to one of the Lab lesson's questions. The keys never leave
 * the server; the explanation is sent only with a correct answer.
 */
import { MEAN_KEYS } from "@/content/lab/mean-key";
import { checkAnswer, parseAnswer } from "@/engine/assess/answers";
import { requireSession } from "@/lib/auth/session";

export type MarkResult = { correct: boolean; message: string; explanation?: string };

export async function markLabAnswer(questionId: unknown, answer: unknown): Promise<MarkResult> {
  await requireSession();
  const entry = typeof questionId === "string" && Object.hasOwn(MEAN_KEYS, questionId) ? MEAN_KEYS[questionId] : null;
  if (!entry) return { correct: false, message: "This question could not be found. Reload the page and try again." };
  const parsed = parseAnswer(answer);
  if (!parsed) return { correct: false, message: "Write an answer first." };
  const result = checkAnswer(entry.key, parsed);
  return result.correct ? { ...result, explanation: entry.explanation } : result;
}

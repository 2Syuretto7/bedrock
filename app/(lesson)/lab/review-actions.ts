"use server";

/**
 * Marks answers to the review questions at the top of a lesson. A stored
 * question is made again from its template and seed, so its key never
 * leaves the server; the explanation goes only with a right answer. The
 * first answer, and the hints taken before the right one, feed the memory
 * model that chooses the next review.
 */
import { checkAnswer, parseAnswer } from "@/engine/assess/answers";
import { requireSession } from "@/lib/auth/session";
import { sql } from "@/lib/db";
import { remake, type ReviewRow } from "@/lib/review";
import type { MarkResult } from "./actions";

const MAX_HINTS = 20;

export async function markReview(itemId: unknown, answer: unknown, hintsUsed: unknown = 0): Promise<MarkResult> {
  await requireSession();
  if (!Number.isSafeInteger(itemId) || (itemId as number) < 1) {
    return { correct: false, message: "This question could not be found. Reload the page and try again." };
  }
  const db = sql();
  const [row] = await db<Pick<ReviewRow, "template_id" | "template_version" | "seed">[]>`
    select template_id, template_version, seed from review_items where id = ${itemId as number}
  `;
  const item = row ? remake(row) : null;
  if (!item) return { correct: false, message: "This question has changed. Reload the page for a fresh one." };
  const parsed = parseAnswer(answer);
  if (!parsed) return { correct: false, message: "Write an answer first." };
  const result = checkAnswer(item.key, parsed);
  const hints = Number.isInteger(hintsUsed) ? Math.min(Math.max(hintsUsed as number, 0), MAX_HINTS) : 0;
  try {
    await db`
      update review_items set
        tries = least(tries + 1, 32767),
        first_correct = coalesce(first_correct, ${result.correct}),
        answered_at = coalesce(answered_at, now()),
        hints_used = case when solved_at is null and ${result.correct} then ${hints} else hints_used end,
        answer = case when solved_at is null and ${result.correct} then ${JSON.stringify(parsed)}::jsonb else answer end,
        solved_at = case when solved_at is null and ${result.correct} then now() else solved_at end
      where id = ${itemId as number}
    `;
  } catch (error) {
    // Marking must not depend on the record being written.
    console.error("Could not record a review answer:", error instanceof Error ? error.name : "unknown error");
  }
  return result.correct ? { ...result, explanation: item.explanation } : result;
}

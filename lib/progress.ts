import "server-only";
/**
 * The learner's progress through the written lessons, from the attempts
 * table. A question is solved once any attempt at it was correct; a lesson
 * is done once every one of its questions is solved.
 */
import { connection } from "next/server";
import { cache } from "react";
import { sql } from "@/lib/db";
import { LESSONS } from "@/content/lessons";

export type AttemptRecord = {
  lessonId: string;
  questionId: string;
  correct: boolean;
  answer: unknown;
  hintsUsed: number;
};

/**
 * Stores one attempt. The answer goes as JSON text cast in SQL, which works
 * however the driver is bundled. A failure is logged, never shown: marking
 * must not depend on it.
 */
export async function recordAttempt(attempt: AttemptRecord) {
  try {
    await sql()`
      insert into attempts (lesson_id, question_id, correct, answer, hints_used)
      values (${attempt.lessonId}, ${attempt.questionId}, ${attempt.correct}, ${JSON.stringify(attempt.answer)}::jsonb, ${attempt.hintsUsed})
    `;
  } catch (error) {
    console.error("Could not record an attempt:", error instanceof Error ? error.name : "unknown error");
  }
}

export type LessonState = "done" | "started" | "new";

export type LessonProgress = { solved: number; total: number; state: LessonState };

/** How far the learner is through every written lesson, by lesson id; read once per request. */
export const lessonProgress = cache(async (): Promise<Record<string, LessonProgress>> => {
  // Progress is this learner's, now: never baked into a build.
  await connection();
  const rows = await sql()<{ lesson_id: string; question_id: string }[]>`
    select distinct lesson_id, question_id from attempts where correct
  `;
  const solved = new Map<string, Set<string>>();
  for (const row of rows) {
    if (!solved.has(row.lesson_id)) solved.set(row.lesson_id, new Set());
    solved.get(row.lesson_id)!.add(row.question_id);
  }
  const progress: Record<string, LessonProgress> = {};
  for (const lesson of Object.values(LESSONS)) {
    const ids = lesson.questions.map((question) => question.id);
    const count = ids.filter((id) => solved.get(lesson.id)?.has(id)).length;
    progress[lesson.id] = {
      solved: count,
      total: ids.length,
      state: count === ids.length ? "done" : count > 0 ? "started" : "new",
    };
  }
  return progress;
});

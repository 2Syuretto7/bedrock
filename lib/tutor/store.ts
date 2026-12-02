import "server-only";
/**
 * The tutor's side of the database, as in Axiom: what it may see about a
 * question, the conversation so far, and the record of each turn.
 */
import { and, desc, eq, isNull, sql } from "drizzle-orm";
import { tutorMessages } from "@/db/schema";
import type { Answer } from "@/engine/assess/answers";
import { db } from "@/lib/db";
import type { TutorScope } from "./events";
import type { HintLevel } from "./ladder";
import { describeAnswer, type CodeAttempt, type Intent } from "./prompts";

/** Attempts the tutor reads: the latest few, so a long run of test runs stays a short read. */
const ATTEMPTS_SHOWN = 8;
const CODE_SHOWN = 4_000;

export type QuestionRecord = {
  /** The latest attempts, oldest first, in words. */
  attempts: string[];
  /** Every attempt's score, from 0 to 1, oldest first. */
  scores: number[];
  /** Times the learner has asked the tutor about the question itself. */
  asked: number;
};

/**
 * Everything the tutor may know about how the learner stands on one question
 * of a practice set: its answers so far, read from the set (lib/learn/store.ts),
 * and how often the tutor has been asked about it.
 */
export async function questionRecord(
  lessonId: string,
  instanceId: string,
  tries: { answer: unknown; correct: boolean; score: number }[],
  options?: string[],
): Promise<QuestionRecord> {
  const [asked] = await db()
    .select({
      n: sql<number>`(count(*) filter (where ${tutorMessages.role} = 'learner' and ${tutorMessages.intent} = 'current_question'))::int`,
    })
    .from(tutorMessages)
    .where(and(eq(tutorMessages.lessonId, lessonId), eq(tutorMessages.questionId, instanceId)));
  const describe = (answer: unknown) => {
    const a = answer as Answer | CodeAttempt;
    if (a?.kind === "code") return describeAnswer({ ...a, code: String(a.code ?? "").slice(0, CODE_SHOWN) });
    return describeAnswer(a, options);
  };
  return {
    attempts: tries.slice(-ATTEMPTS_SHOWN).map((t) => {
      const words = describe(t.answer);
      return t.correct ? `${words} (right)` : words;
    }),
    scores: tries.map((t) => t.score),
    asked: Number(asked?.n ?? 0),
  };
}

export type StoredMessage = {
  id: string;
  role: "learner" | "tutor";
  content: string;
  intent: Intent | null;
  hintLevel: number | null;
  createdAt: Date;
};

const scopeFilter = (scope: TutorScope) =>
  scope.kind === "question"
    ? and(eq(tutorMessages.lessonId, scope.lessonId), eq(tutorMessages.questionId, scope.questionId))
    : and(eq(tutorMessages.lessonId, scope.lessonId), isNull(tutorMessages.questionId));

/** The conversation in this place, oldest first. */
export async function loadThread(scope: TutorScope, limit = 40): Promise<StoredMessage[]> {
  const rows = await db()
    .select()
    .from(tutorMessages)
    .where(scopeFilter(scope))
    .orderBy(desc(tutorMessages.createdAt), desc(tutorMessages.role))
    .limit(limit);
  return rows.reverse().map((r) => ({
    id: r.id,
    role: r.role,
    content: r.content,
    intent: r.intent,
    hintLevel: r.hintLevel,
    createdAt: r.createdAt,
  }));
}

/** Records a turn: the learner's message and the reply shown. */
export async function saveTurn(
  scope: TutorScope,
  learner: { content: string; intent: Intent },
  tutor: { content: string; hintLevel: HintLevel | null; leakCheck: "passed" | "rewritten" | "blocked" | null },
  now = new Date(),
): Promise<{ id: string }> {
  const where = { lessonId: scope.lessonId, questionId: scope.kind === "question" ? scope.questionId : null };
  return db().transaction(async (tx) => {
    await tx.insert(tutorMessages).values({ ...where, role: "learner", intent: learner.intent, content: learner.content, createdAt: now });
    const [saved] = await tx
      .insert(tutorMessages)
      .values({
        ...where,
        role: "tutor",
        intent: learner.intent,
        hintLevel: tutor.hintLevel,
        leakCheck: tutor.leakCheck,
        content: tutor.content,
        // A moment later, so the reply always sorts after the message.
        createdAt: new Date(now.getTime() + 1),
      })
      .returning({ id: tutorMessages.id });
    return saved;
  });
}

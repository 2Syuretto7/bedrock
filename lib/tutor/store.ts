import "server-only";
/**
 * The tutor's side of the database, as in Axiom: what it may see about a
 * question, the conversation so far, and the record of each turn.
 */
import { and, desc, eq, isNull, sql } from "drizzle-orm";
import { itemInstances, practiceSets, tutorMessages } from "@/db/schema";
import { bankByConcept } from "@/content/bank";
import { seeded } from "@/engine/review/random";
import type { Answer } from "@/engine/assess/answers";
import { FAILURE_LABELS } from "@/engine/assess/rubric";
import type { StoredGrading } from "@/lib/assess/grade";
import { db } from "@/lib/db";
import type { TutorScope } from "./events";
import { NotAllowed, NotFound, peekItem, type AppDb } from "@/lib/learn/store";
import { answerMarkdown } from "@/lib/learn/view";
import { WORKED_EXAMPLE_AFTER, type HintLevel } from "./ladder";
import { genuineAttempts, pickSibling, workedExampleText } from "./worked-example";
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
  tries: { answer: unknown; correct: boolean; score: number; grading?: StoredGrading | null }[],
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
      if (t.grading) return `${words}${graded(t.grading)}`;
      return t.correct ? `${words} (right)` : words;
    }),
    scores: tries.map((t) => t.score),
    asked: Number(asked?.n ?? 0),
  };
}

/** What the grader told the learner about a proof, as they saw it on the page. */
function graded(g: StoredGrading): string {
  const failure = g.shown.failure
    ? ` The grader marked line ${g.shown.failure.line}: ${FAILURE_LABELS[g.shown.failure.kind]}.`
    : "";
  return `(graded ${g.correct ? "right" : "not yet"}.${failure} ${g.shown.summary})`;
}

export type StoredMessage = {
  id: string;
  role: "learner" | "tutor";
  kind: "message" | "worked_example";
  content: string;
  intent: Intent | null;
  hintLevel: number | null;
  createdAt: Date;
};

/**
 * Where a conversation is filed: a lesson's under its id, with the question's
 * when it is about one; a capstone part's under the capstone, marked as one
 * so it never meets a lesson's.
 */
export function placeOf(scope: TutorScope): { lessonId: string; questionId: string | null } {
  if (scope.kind === "capstone") return { lessonId: `capstone/${scope.capstoneId}`, questionId: scope.partId };
  return { lessonId: scope.lessonId, questionId: scope.kind === "question" ? scope.questionId : null };
}

const scopeFilter = (scope: TutorScope) => {
  const { lessonId, questionId } = placeOf(scope);
  return and(
    eq(tutorMessages.lessonId, lessonId),
    questionId === null ? isNull(tutorMessages.questionId) : eq(tutorMessages.questionId, questionId),
  );
};

/**
 * How far the hints on a capstone part have gone, as in Axiom: the highest
 * level given, and how often the learner has asked about the part itself.
 */
export async function capstoneHints(scope: {
  capstoneId: string;
  partId: string;
}): Promise<{ level: number; asked: number }> {
  const [row] = await db()
    .select({
      level: sql<number>`coalesce(max(${tutorMessages.hintLevel}), 0)::int`,
      asked: sql<number>`(count(*) filter (where ${tutorMessages.role} = 'learner' and ${tutorMessages.intent} = 'current_question'))::int`,
    })
    .from(tutorMessages)
    .where(scopeFilter({ kind: "capstone", ...scope }));
  return { level: Number(row?.level ?? 0), asked: Number(row?.asked ?? 0) };
}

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
    kind: r.kind,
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
  const where = placeOf(scope);
  return db().transaction(async (tx) => {
    await tx
      .insert(tutorMessages)
      .values({ ...where, role: "learner", intent: learner.intent, content: learner.content, createdAt: now });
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

/** The kind of answer each template in the bank asks for, worked out once. */
let kinds: Map<string, string> | null = null;
function kindOf(templateId: string): string {
  if (!kinds) {
    kinds = new Map();
    for (const templates of bankByConcept().values()) {
      for (const t of templates) kinds.set(t.id, t.make(seeded(1)).question.kind);
    }
  }
  return kinds.get(templateId) ?? "";
}

export type WorkedExample = { id: string; content: string; createdAt: Date };

/**
 * After three different attempts at a question, as in Axiom: the full
 * solution to a question like it, on the same idea, written in the
 * conversation. Once per question; asked again, the same one comes back.
 */
export async function workedExample(
  instanceId: string,
  now = new Date(),
  random = Math.random,
): Promise<WorkedExample> {
  const store = db() as unknown as AppDb;
  const peek = await peekItem(store, instanceId);
  if (peek.finished || !peek.open)
    throw new NotAllowed("This question is finished, so ask the tutor anything about it.");

  const [shown] = await db()
    .select()
    .from(tutorMessages)
    .where(
      and(
        eq(tutorMessages.lessonId, peek.lessonId),
        eq(tutorMessages.questionId, peek.instanceId),
        eq(tutorMessages.kind, "worked_example"),
      ),
    )
    .limit(1);
  if (shown) return { id: shown.id, content: shown.content, createdAt: shown.createdAt };

  if (genuineAttempts(peek.attempts.map((a) => a.answer)) < WORKED_EXAMPLE_AFTER) {
    throw new NotAllowed(`A worked example opens after ${WORKED_EXAMPLE_AFTER} different attempts at the question.`);
  }

  // What the learner has been served: how often, and which are open now, whose solution would give them away.
  const mine = await db()
    .select({
      templateId: itemInstances.templateId,
      solvedAt: itemInstances.solvedAt,
      revealedAt: itemInstances.revealedAt,
      voidedAt: itemInstances.voidedAt,
      setCompletedAt: practiceSets.completedAt,
    })
    .from(itemInstances)
    .innerJoin(practiceSets, eq(itemInstances.setId, practiceSets.id));
  const served = new Map<string, number>();
  const open = new Set<string>();
  for (const m of mine) {
    served.set(m.templateId, (served.get(m.templateId) ?? 0) + 1);
    if (!m.solvedAt && !m.revealedAt && !m.voidedAt && !m.setCompletedAt) open.add(m.templateId);
  }
  const templates = bankByConcept().get(peek.concept) ?? [];
  const sibling = pickSibling(
    templates.map((t) => ({ id: t.id, mode: t.mode, difficulty: t.difficulty, kind: kindOf(t.id), template: t })),
    {
      templateId: peek.templateId,
      mode: peek.mode,
      kind: peek.item.question.kind,
      difficulty: templates.find((t) => t.id === peek.templateId)?.difficulty ?? 0,
      open,
      served,
    },
  );
  if (!sibling) throw new NotFound("There is no question like this one to work through yet.");

  const item = sibling.template.make(seeded(sibling.template.fixed ? 0 : Math.floor(random() * 2 ** 31)));
  const content = workedExampleText(item, answerMarkdown(item));
  const [row] = await db()
    .insert(tutorMessages)
    .values({
      lessonId: peek.lessonId,
      questionId: peek.instanceId,
      role: "tutor",
      kind: "worked_example",
      intent: "current_question",
      content,
      createdAt: now,
    })
    .returning({ id: tutorMessages.id, createdAt: tutorMessages.createdAt });
  return { id: row.id, content, createdAt: row.createdAt };
}

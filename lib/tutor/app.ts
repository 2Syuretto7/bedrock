import "server-only";
/**
 * The app's side of the tutor, as in Axiom: what it may see in each place,
 * whether it is available, and what the learner is told when it cannot
 * answer. Unlike Axiom, nothing caps it: no monthly spending stop and no
 * limit on messages an hour, so the only thing that can keep it from
 * answering is a missing key or an API outage.
 */
import { AiRefusal, AiTruncated, AiUnavailable } from "@/lib/ai/call";
import { hasAi } from "@/lib/ai/client";
import { LESSONS, lessonSpec } from "@/content/lessons";
import { isSolid } from "@/engine/learn/mastery";
import { isCode, type BankItem } from "@/engine/learn/items";
import { db } from "@/lib/db";
import { lessonStates, loadProgress, NotFound, peekItem, type AppDb } from "@/lib/learn/store";
import type { TutorScope } from "./events";
import { lessonTextOf } from "./lesson-text";
import type { LessonMaterial, QuestionMaterial } from "./prompts";
import { questionRecord } from "./store";
import type { TutorContext } from "./tutor";

/** Whether this deployment can reach Claude at all: it has an API key. */
export const tutorAvailable = (): boolean => hasAi();

/** What the learner is told if the deployment has no key, which the health check also reports. */
export const UNCONFIGURED = "The tutor is not set up on this deployment: its Anthropic API key is missing.";

/** Every idea's title, by id. */
const titles = new Map(Object.values(LESSONS).flatMap((lesson) => lesson.teaches.map((c) => [c.id, c.title] as const)));

export class TutorNotFound extends Error {}

export type Placed = { context: TutorContext; taught: string[] };

const fence = (code: string) => `\`\`\`python\n${code.replace(/\n+$/, "")}\n\`\`\``;

/** A question as the page shows it, in Markdown: the prompt, then any code, or a code question's tests. */
function shownPrompt(item: BankItem): string {
  if (isCode(item)) return `${item.prompt}\n\nThe tests it must pass:\n\n${fence(item.question.tests)}`;
  const code = "code" in item.question ? item.question.code : undefined;
  return code ? `${item.prompt}\n\n${fence(code)}` : item.prompt;
}

function questionMaterial(item: BankItem): QuestionMaterial {
  if (isCode(item)) {
    return { prompt: shownPrompt(item), kind: "code", key: null, solution: item.solution, starterCode: item.question.starterCode, hints: item.hints };
  }
  return {
    prompt: shownPrompt(item),
    kind: item.question.kind,
    key: item.key,
    options: item.question.kind === "choice" ? item.question.options : undefined,
    solution: item.explanation,
    hints: item.hints,
  };
}

/** Everything the tutor may know in this place, read fresh for each turn. */
export async function placeTutor(scope: TutorScope, code: string | null = null): Promise<Placed> {
  const lesson = lessonSpec(scope.lessonId);
  const text = lesson ? lessonTextOf(lesson.id) : null;
  if (!lesson || !text) throw new TutorNotFound();
  const material: LessonMaterial = { title: lesson.title, body: text.body };
  const store = db() as unknown as AppDb;

  const [progress, lessons] = await Promise.all([loadProgress(store), lessonStates(store)]);
  // Ideas from lessons the learner has opened, and what this one builds on and teaches.
  const met = new Set<string>();
  for (const other of Object.values(LESSONS)) {
    if (lessons.has(other.id)) other.teaches.forEach((c) => met.add(c.id));
  }
  lesson.requires.forEach((id) => met.add(id));
  lesson.teaches.forEach((c) => met.add(c.id));
  const taught = [...met].map((id) => titles.get(id) ?? id).slice(-80);

  if (scope.kind === "lesson") return { context: { kind: "lesson", lesson: material }, taught };

  const peek = await peekItem(store, scope.questionId).catch((e) => {
    if (e instanceof NotFound) throw new TutorNotFound();
    throw e;
  });
  if (peek.lessonId !== lesson.id) throw new TutorNotFound();
  const question = questionMaterial(peek.item);
  const record = await questionRecord(lesson.id, peek.instanceId, peek.attempts, question.options);
  const now = new Date();
  return {
    context: {
      kind: "question",
      question,
      label: peek.label,
      // Solved, or its worked solution already shown: the tutor may talk it through.
      finished: peek.solved || peek.revealed,
      ladder: {
        level: Math.min(3, Math.max(peek.hintsShown, peek.tutorHintLevel)),
        asked: record.asked,
        attempts: record.scores.length,
        scores: record.scores,
        prerequisitesSolid: lesson.requires.every((id) => isSolid(progress.get(id), now)),
      },
      attempts: record.attempts,
      code: question.kind === "code" ? code : null,
      lesson: material,
    },
    taught,
  };
}

/** What the learner is told when the tutor cannot answer. */
export function tutorRefusal(e: unknown): string {
  if (e instanceof AiRefusal) return "The tutor could not answer that. Try asking it another way.";
  if (e instanceof AiUnavailable || e instanceof AiTruncated) return "The tutor could not be reached just now. Try again in a moment.";
  throw e;
}

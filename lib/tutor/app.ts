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
import { BODIES } from "@/content/lessons/bodies";
import { KEYS } from "@/content/lessons/keys";
import type { LessonSpec } from "@/content/types";
import { conceptStatus } from "@/lib/map";
import { lessonProgress } from "@/lib/progress";
import type { TutorScope } from "./events";
import { lessonText, type LessonText } from "./lesson-text";
import type { LessonMaterial, QuestionMaterial } from "./prompts";
import { questionRecord } from "./store";
import type { TutorContext } from "./tutor";

/** Whether this deployment can reach Claude at all: it has an API key. */
export const tutorAvailable = (): boolean => hasAi();

/** What the learner is told if the deployment has no key, which the health check also reports. */
export const UNCONFIGURED = "The tutor is not set up on this deployment: its Anthropic API key is missing.";

/** Each lesson's text is the same for every turn, so it is read once per server. */
const texts = new Map<string, LessonText>();

function readLesson(lesson: LessonSpec): LessonText | null {
  const cached = texts.get(lesson.id);
  if (cached) return cached;
  const Body = BODIES[lesson.id];
  if (!Body) return null;
  const text = lessonText(lesson, Body as () => React.ReactNode);
  texts.set(lesson.id, text);
  return text;
}

/** Every idea's title, by id. */
const titles = new Map(Object.values(LESSONS).flatMap((lesson) => lesson.teaches.map((c) => [c.id, c.title] as const)));

export class TutorNotFound extends Error {}

export type Placed = { context: TutorContext; taught: string[] };

/** Everything the tutor may know in this place, read fresh for each turn. */
export async function placeTutor(scope: TutorScope, code: string | null = null): Promise<Placed> {
  const lesson = lessonSpec(scope.lessonId);
  const text = lesson ? readLesson(lesson) : null;
  if (!lesson || !text) throw new TutorNotFound();
  const material: LessonMaterial = { title: lesson.title, body: text.body };

  const progress = await lessonProgress();
  // Ideas from lessons the learner has opened, and what this one builds on and teaches.
  const met = new Set<string>();
  for (const other of Object.values(LESSONS)) {
    if (progress[other.id]?.state !== "new") other.teaches.forEach((c) => met.add(c.id));
  }
  lesson.requires.forEach((id) => met.add(id));
  lesson.teaches.forEach((c) => met.add(c.id));
  const taught = [...met].map((id) => titles.get(id) ?? id).slice(-80);

  if (scope.kind === "lesson") return { context: { kind: "lesson", lesson: material }, taught };

  const index = lesson.questions.findIndex((q) => q.id === scope.questionId);
  const spec = lesson.questions[index];
  const entry = Object.hasOwn(KEYS, lesson.id) ? KEYS[lesson.id][scope.questionId] : undefined;
  const shown = text.questions.get(scope.questionId);
  if (!spec || !entry) throw new TutorNotFound();

  const options = spec.kind === "choice" ? spec.options : undefined;
  const question: QuestionMaterial =
    "key" in entry
      ? {
          prompt: shown?.prompt ?? "",
          kind: spec.kind,
          key: entry.key,
          options,
          solution: entry.explanation,
          hints: shown?.hints ?? [],
        }
      : {
          prompt: shown?.prompt ?? "",
          kind: "code",
          key: null,
          solution: entry.solution,
          starterCode: spec.kind === "code" ? spec.starterCode : undefined,
          hints: shown?.hints ?? [],
        };

  const record = await questionRecord(lesson.id, scope.questionId, options);
  return {
    context: {
      kind: "question",
      question,
      label: `Question ${index + 1} of ${lesson.questions.length}`,
      finished: record.solved,
      ladder: {
        level: Math.min(3, Math.max(record.hintsShown, record.tutorLevel)),
        asked: record.asked,
        attempts: record.scores.length,
        scores: record.scores,
        prerequisitesSolid: lesson.requires.every((id) => conceptStatus(id, progress) === "mastered"),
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

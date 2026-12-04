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
import { lessonOpen } from "@/content/curriculum";
import { LESSONS, lessonSpec } from "@/content/lessons";
import { isCodePart, type CapstoneSpec } from "@/content/capstones/types";
import { capstoneState } from "@/lib/capstone/store";
import { openCapstone } from "@/lib/learn/graph";
import { isSolid } from "@/engine/learn/mastery";
import { CRITERIA } from "@/engine/assess/rubric";
import { isCode, isWritten, type BankItem } from "@/engine/learn/items";
import { db } from "@/lib/db";
import {
  isCovered,
  latestLessonSetId,
  lessonStates,
  loadProgress,
  NotFound,
  peekItem,
  readSet,
  type AppDb,
  type SetItemState,
} from "@/lib/learn/store";
import { inLessonOrder, pageLabels } from "@/lib/learn/view";
import type { TutorScope } from "./events";
import { lessonTextOf, lessonTextWith, type LessonText } from "./lesson-text";
import type { LessonMaterial, QuestionMaterial } from "./prompts";
import { capstoneHints, questionRecord } from "./store";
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
    return {
      prompt: shownPrompt(item),
      kind: "code",
      key: null,
      solution: item.solution,
      starterCode: item.question.starterCode,
      hints: item.hints,
    };
  }
  if (isWritten(item)) {
    const criteria = CRITERIA[item.question.genre];
    return {
      prompt: shownPrompt(item),
      kind: "written",
      key: null,
      solution: item.solution,
      rubric: item.rubric.map((r) => `${criteria[r.criterion]?.label ?? r.criterion}: ${r.guide}`),
      hints: item.hints,
    };
  }
  return {
    prompt: shownPrompt(item),
    kind: item.question.kind,
    key: item.key,
    options: item.question.kind === "choice" ? item.question.options : undefined,
    ...(item.typed ? { typedKey: item.typed.key } : {}),
    solution: item.explanation,
    hints: item.hints,
  };
}

const KIND_LABEL: Record<string, string> = {
  number: "a number",
  expression: "a formula",
  choice: "choose one",
  output: "what it prints",
  word: "a word or a name",
  code: "write the code",
  written: "write a proof",
};

const asked = (attrs: string, item: BankItem) =>
  `<question ${attrs} kind="${KIND_LABEL[item.question.kind] ?? item.question.kind}">\n${shownPrompt(item)}\n</question>`;

/** A timed question not yet started, as the tutor reads it: covered on the page, so its prompt is not the tutor's either. */
const covered = (attrs: string) =>
  `<question ${attrs} kind="timed">\nA timed question, still covered: the learner has not pressed Start, so neither of you can see it yet.\n</question>`;

/** A question as the tutor reads it in the lesson: its prompt, unless it is still covered. */
const inLesson = (attrs: string, i: SetItemState) => (isCovered(i, i.attempts) ? covered(attrs) : asked(attrs, i.item));

/** A question's place as the page names it, as attributes: "Question 3 of 9", or "Question 3 again" in place of a shown solution. */
function placeOf(label: string | undefined): string {
  const [, word, n, of] = /^(Question|Review) (\d+) (?:of (\d+)|again)$/.exec(label ?? "") ?? [];
  if (!word) return "";
  const name = word === "Review" ? "review" : "number";
  return of ? `${name}="${n}" of="${of}"` : `${name}="${n}" again="true"`;
}

/**
 * The lesson as the learner sees it now: its text with their questions in
 * place, numbered as the page numbers them, and the spaced review questions
 * that open them. Prompts only: the answers stay with the question's own
 * tutor, which knows whether it may talk about them.
 */
async function bodyWithQuestions(
  store: AppDb,
  lessonId: string,
  text: LessonText,
): Promise<{ body: string; labels: Map<string, string> }> {
  const setId = await latestLessonSetId(store, lessonId);
  const set = setId ? await readSet(store, setId) : null;
  if (!set || set.items.length === 0) return { body: text.body, labels: new Map() };
  const { reviews, own, slots } = inLessonOrder(lessonId, set.items);
  const labels = pageLabels(lessonId, set.items);
  const bySlot = new Map<string, string[]>();
  const after: string[] = [];
  own.forEach((i) => {
    const block = inLesson(placeOf(labels.get(i.instanceId)), i);
    if (i.slot && slots.includes(i.slot)) bySlot.set(i.slot, [...(bySlot.get(i.slot) ?? []), block]);
    else after.push(block);
  });
  const parts = [
    reviews.length
      ? `Spaced review questions on earlier ideas, at the top of the page:\n\n${reviews.map((i) => inLesson(placeOf(labels.get(i.instanceId)), i)).join("\n\n")}`
      : "",
    lessonTextWith(text, (slot) => bySlot.get(slot)?.join("\n\n") ?? null),
    after.length ? `More questions, after the lesson:\n\n${after.join("\n\n")}` : "",
  ];
  return { body: parts.filter(Boolean).join("\n\n"), labels };
}

/** Every idea from the lessons the learner has opened, with any more this place adds, by title. */
async function taughtWith(store: AppDb, more: string[]): Promise<string[]> {
  const lessons = await lessonStates(store);
  const met = new Set<string>();
  for (const other of Object.values(LESSONS)) {
    if (lessons.has(other.id)) other.teaches.forEach((c) => met.add(c.id));
  }
  more.forEach((id) => met.add(id));
  return [...met].map((id) => titles.get(id) ?? id).slice(-80);
}

/**
 * A part of a capstone, as in Axiom: only one Learn has opened, only while
 * it is being written, and only once every idea it brings together is
 * past Practice. Hints only, since a capstone part is never solved in the open.
 */
async function placeOnCapstone(scope: { capstoneId: string; partId: string }, code: string | null): Promise<Placed> {
  const capstone: CapstoneSpec | undefined = openCapstone(scope.capstoneId);
  const n = capstone ? capstone.parts.findIndex((p) => p.id === scope.partId) : -1;
  if (!capstone || n < 0) throw new TutorNotFound();
  const part = capstone.parts[n];
  const store = db() as unknown as AppDb;
  const now = new Date();
  const [state, progress] = await Promise.all([capstoneState(store, capstone.id, now), loadProgress(store)]);
  if (state.status !== "new" && state.status !== "writing") throw new TutorNotFound();
  if (state.status === "new" && !capstone.closes.every((id) => !!progress.get(id)?.masteredAt))
    throw new TutorNotFound();
  const hints = await capstoneHints(scope);
  const question: QuestionMaterial = isCodePart(part)
    ? {
        prompt: `${part.prompt}\n\nThe tests it must pass:\n\n${fence(part.answer.tests)}`,
        kind: "code",
        key: null,
        solution: part.solution,
        starterCode: part.answer.starterCode,
        hints: [],
      }
    : {
        prompt: part.prompt,
        kind: "written",
        key: null,
        solution: part.solution,
        rubric: part.answer.rubric.map(
          (r) => `${CRITERIA[part.answer.genre][r.criterion]?.label ?? r.criterion}: ${r.guide}`,
        ),
        hints: [],
      };
  return {
    context: {
      kind: "question",
      question,
      label: `Part ${n + 1} of ${capstone.parts.length}, ${part.title}`,
      finished: false,
      ladder: { ...hints, attempts: 0, scores: [], prerequisitesSolid: true },
      attempts: [],
      code: question.kind === "code" ? code : null,
      lesson: { title: capstone.title, body: capstone.brief },
      capstone: capstone.title,
    },
    taught: await taughtWith(store, capstone.closes),
  };
}

/** Everything the tutor may know in this place, read fresh for each turn. */
export async function placeTutor(scope: TutorScope, code: string | null = null): Promise<Placed> {
  if (scope.kind === "capstone") return placeOnCapstone(scope, code);
  const lesson = lessonSpec(scope.lessonId);
  const text = lesson ? lessonTextOf(lesson.id) : null;
  if (!lesson || !text || !lessonOpen(lesson.id)) throw new TutorNotFound();
  const store = db() as unknown as AppDb;
  const { body, labels } = await bodyWithQuestions(store, lesson.id, text);
  const material: LessonMaterial = { title: lesson.title, body };

  // Ideas from lessons the learner has opened, and what this one builds on and teaches.
  const [progress, taught] = await Promise.all([
    loadProgress(store),
    taughtWith(store, [...lesson.requires, ...lesson.teaches.map((c) => c.id)]),
  ]);

  if (scope.kind === "lesson") return { context: { kind: "lesson", lesson: material }, taught };

  const peek = await peekItem(store, scope.questionId).catch((e) => {
    if (e instanceof NotFound) throw new TutorNotFound();
    throw e;
  });
  // A covered question is not on the page yet: the tutor waits for Start, as the learner does.
  if (peek.lessonId !== lesson.id || peek.covered) throw new TutorNotFound();
  const question = questionMaterial(peek.item);
  const record = await questionRecord(lesson.id, peek.instanceId, peek.attempts, question.options);
  const now = new Date();
  return {
    context: {
      kind: "question",
      question,
      // As the page names it, in the order the page shows the questions.
      label: labels.get(peek.instanceId) ?? peek.label,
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
  if (e instanceof AiUnavailable || e instanceof AiTruncated)
    return "The tutor could not be reached just now. Try again in a moment.";
  throw e;
}

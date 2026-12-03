import "server-only";
/**
 * What a lesson page shows of its practice, as Axiom's lesson practice does:
 * a way to start the questions, or the set as it stands, each question just
 * after the part of the lesson it asks about, with three spaced review
 * questions on earlier ideas at the top. Answer keys never leave the
 * server: a question's solution goes only once it is the learner's.
 */
import { LESSONS } from "@/content/lessons";
import { parseAnswer } from "@/engine/assess/answers";
import { isCode, isWritten, type BankItem, type BankQuestion } from "@/engine/learn/items";
import { feedbackOf } from "@/lib/assess/grade";
import { REVIEWS_PER_LESSON, reviewOrder } from "@/engine/learn/review";
import { setShape } from "@/engine/learn/select";
import { renderMarkdown } from "@/lib/markdown";
import { lessonTextOf } from "@/lib/tutor/lesson-text";
import { conceptTitles, isOpenLesson, learning } from "./graph";
import {
  latestLessonSetId,
  lessonStatus,
  loadProgress,
  readSet,
  type AppDb,
  type SetItemState,
  type SetState,
} from "./store";
import type { LessonPractice, QuestionView, SolutionView, SummaryView } from "./view-types";

export type { LessonPractice, QuestionView, SolutionView, SummaryView } from "./view-types";

/** Nothing more to do on it: solved, its solution shown, or set aside. */
export const isDone = (i: SetItemState) => i.solved || i.revealed || i.voided;

/** Answered at least once, or done: its first answer, the one that counts, is in. */
export const isAnswered = (i: SetItemState) => isDone(i) || i.attempts > 0;

/** A quick question's answer, in Markdown; nothing for code or a proof, whose solution is the answer. */
export function answerMarkdown(item: BankItem): string {
  if (isCode(item) || isWritten(item)) return "";
  const key = item.key;
  switch (key.kind) {
    case "number":
      return `The answer is ${String(key.value)}.`;
    case "expression":
      return `The answer is $${key.expected}$.`;
    case "choice": {
      const options = item.question.kind === "choice" ? item.question.options : [];
      return `The answer is: ${options[key.correct] ?? ""}`;
    }
    case "output":
      return `It prints:\n\n\`\`\`\n${key.expected}\n\`\`\``;
  }
}

/** The worked solution of a question: its answer and why, or a model program. */
export function solutionOf(item: BankItem): SolutionView {
  if (isCode(item)) return { kind: "code", code: item.solution };
  if (isWritten(item)) return { kind: "written", html: renderMarkdown(item.solution) };
  return { kind: "quick", answerHtml: renderMarkdown(answerMarkdown(item)), explanation: item.explanation };
}

/** The question as the browser may see it: never its key. */
export function publicQuestion(item: BankItem): BankQuestion {
  return item.question;
}

export function questionView(i: SetItemState, { label, closed }: { label: string; closed: boolean }): QuestionView {
  const finished = (i.solved || i.revealed) && !i.voided;
  return {
    instanceId: i.instanceId,
    templateId: i.templateId,
    label,
    review: i.slot === null,
    mode: i.mode,
    seconds: i.seconds,
    promptHtml: renderMarkdown(i.item.prompt),
    question: publicQuestion(i.item),
    hints: i.item.hints.slice(0, i.hintsShown),
    hintsTotal: i.item.hints.length,
    attempts: i.attempts,
    solved: i.solved,
    revealed: i.revealed,
    voided: i.voided,
    solution: finished ? solutionOf(i.item) : null,
    answer: parseAnswer(i.lastAnswer),
    grading: gradingView(i, closed),
    rightFirstTime: rightFirstTime(i),
    closed,
  };
}

/**
 * Right at the first answer: full credit on a quick question, a pass on a
 * proof, whose rubric can pass it short of full marks, or a code question
 * solved without its solution shown.
 */
function rightFirstTime(i: SetItemState): boolean {
  if (i.firstScore === null) return i.solved && !i.revealed;
  return isWritten(i.item) ? i.firstCorrect === true : i.firstScore >= 0.999;
}

/** A proof's latest grading, with the way to appeal it while the question is open. */
function gradingView(i: SetItemState, closed: boolean) {
  const answer = parseAnswer(i.lastAnswer);
  if (!i.lastGrading || answer?.kind !== "written") return null;
  const open = !closed && !i.solved && !i.revealed && !i.voided;
  return feedbackOf(i.lastGrading, answer.text, open && !i.appealed);
}

/** A set's questions as the reader meets them: reviews first, then the lesson's own by slot. */
export function inLessonOrder(lessonId: string, items: SetItemState[]) {
  const slots = lessonTextOf(lessonId)?.slots ?? [];
  const place = (slot: string | null) => {
    const i = slot === null ? -1 : slots.indexOf(slot);
    return i < 0 ? slots.length : i;
  };
  return {
    reviews: items.filter((i) => i.slot === null).sort((a, b) => a.position - b.position),
    own: items
      .filter((i) => i.slot !== null)
      .sort((a, b) => place(a.slot) - place(b.slot) || a.position - b.position),
    slots,
  };
}

async function summaryOf(db: AppDb, set: SetState): Promise<SummaryView> {
  const progress = await loadProgress(db);
  const counted = set.items.filter((i) => !i.voided);
  const answered = counted.filter(isAnswered);
  const right = counted.filter((i) => (i.firstScore !== null ? rightFirstTime(i) : i.solved)).length;
  return {
    right,
    counted: counted.length,
    complete: answered.length === counted.length,
    lesson: set.context === "lesson",
    concepts: set.conceptIds.map((id) => {
      const p = progress.get(id);
      const mastered = !!p?.masteredAt;
      return { id, title: conceptTitles([id]), mastered, justNow: mastered && p!.masteredAt! >= set.createdAt };
    }),
  };
}

/** Everything the lesson page shows of its practice, read fresh for each request. */
export async function lessonPractice(db: AppDb, lessonId: string, now = new Date()): Promise<LessonPractice> {
  const lesson = Object.hasOwn(LESSONS, lessonId) ? LESSONS[lessonId] : null;
  if (!lesson || !isOpenLesson(lessonId)) return { kind: "closed" };
  const teaches = lesson.teaches.map((c) => c.id);

  const [setId, status] = await Promise.all([latestLessonSetId(db, lessonId), lessonStatus(db, lessonId)]);
  const set = setId ? await readSet(db, setId) : null;
  const lessonDone = status === "completed";
  if (!set || set.items.length === 0) {
    const shape = setShape(lessonDone ? "deepen" : "lesson", teaches.length);
    const earlier = reviewOrder(await loadProgress(db), teaches, now);
    return {
      kind: "start",
      done: lessonDone,
      reviews: earlier.length > 0 ? REVIEWS_PER_LESSON : 0,
      count: { quick: shape.fluency * teaches.length, slow: shape.reasoning * teaches.length },
    };
  }

  const { reviews: reviewItems, own, slots } = inLessonOrder(lessonId, set.items);
  const closed = set.completedAt !== null;
  const reviews = reviewItems.map((item, n) => questionView(item, { label: `Review ${n + 1} of ${reviewItems.length}`, closed }));
  const views = own.map((item, n) => questionView(item, { label: `Question ${n + 1} of ${own.length}`, closed }));
  const bySlot: Record<string, QuestionView[]> = {};
  const leftover: QuestionView[] = [];
  own.forEach((item, n) => {
    if (item.slot && slots.includes(item.slot)) (bySlot[item.slot] ??= []).push(views[n]);
    else leftover.push(views[n]);
  });
  const ordered = [...reviewItems, ...own];
  const all = [...reviews, ...views];
  const at = (index: number) => ({ instanceId: all[index].instanceId, label: all[index].label });
  const nextIndex = closed ? -1 : ordered.findIndex((i) => !isAnswered(i));
  const ownSet = set.context === "lesson";
  // A lesson's own set completes the lesson once every question is answered, even with some still to get right.
  const over = closed || (ownSet && lessonDone && ordered.every(isAnswered));
  return {
    kind: "set",
    setId: set.id,
    own: ownSet,
    closed,
    lessonDone,
    reviews,
    bySlot,
    leftover,
    total: ordered.length,
    finished: ordered.filter(isAnswered).length,
    next: nextIndex >= 0 ? at(nextIndex) : null,
    unfinished: closed ? [] : ordered.flatMap((i, index) => (isAnswered(i) && !isDone(i) ? [at(index)] : [])),
    summary: over ? await summaryOf(db, set) : null,
  };
}

/** The ideas a lesson teaches, for the engine. */
export function lessonConcepts(lessonId: string): string[] {
  return LESSONS[lessonId]?.teaches.map((c) => c.id) ?? [];
}

export { learning };

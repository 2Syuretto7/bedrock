import "server-only";
/**
 * What a lesson page shows of its practice, as Axiom's lesson practice does:
 * a way to start the questions, or the set as it stands, each question just
 * after the part of the lesson it asks about, with five spaced review
 * questions on earlier ideas at the top, and the lesson's state. Answer keys never leave the
 * server: a question's solution goes only once it is the learner's.
 */
import { LESSONS } from "@/content/lessons";
import { parseAnswer } from "@/engine/assess/answers";
import { truthTableText, verdictText } from "@/engine/assess/logic/describe";
import {
  isCode,
  isFitch,
  isQuick,
  isTimed,
  isWritten,
  targetSeconds,
  type BankItem,
  type BankQuestion,
} from "@/engine/learn/items";
import { optionText } from "@/engine/learn/choices";
import { feedbackOf } from "@/lib/assess/grade";
import { REVIEWS_PER_LESSON, hasEarlierIdeas } from "@/engine/learn/review";
import { setShape } from "@/engine/learn/select";
import { renderInline, renderMarkdown } from "@/lib/markdown";
import { lessonTextOf } from "@/lib/tutor/lesson-text";
import { conceptStatus, gainedIdeas, isMastered, lessonState } from "@/lib/map";
import { conceptTitles, isOpenLesson, learning } from "./graph";
import { loadStanding } from "./standing-of";
import {
  isCovered,
  latestLessonSetId,
  lessonStatus,
  questionLabels,
  readSet,
  type AppDb,
  type SetItemState,
  type SetState,
} from "./store";
import type { ChoiceView, LessonPractice, QuestionView, SolutionView, SummaryView } from "./view-types";

export type { LessonPractice, QuestionView, SolutionView, SummaryView } from "./view-types";

/** Nothing more to do on it: solved, its solution shown, or set aside. */
export const isDone = (i: SetItemState) => i.solved || i.revealed || i.voided;

/** Answered at least once, or done: its first answer, the one that counts, is in. */
export const isAnswered = (i: SetItemState) => isDone(i) || i.attempts > 0;

/** Its solution shown, with a fresh question in its place: that one counts instead. */
const isReplaced = (i: SetItemState, items: SetItemState[]) =>
  i.revealed && items.some((other) => other.replaces === i.instanceId);

/** A quick question's answer, in Markdown; nothing for code or a proof, whose solution is the answer. */
export function answerMarkdown(item: BankItem): string {
  if (!isQuick(item)) return "";
  // A choice made from a typed question: its answer as written, a number, a formula or what the code prints.
  if (item.typed)
    return answerMarkdown({ ...item, question: item.typed.question, key: item.typed.key, typed: undefined });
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
    case "word":
      return `The answer is ${optionText("word", key.expected)}.`;
    case "truth-table":
      return `The completed table:\n\n\`\`\`\n${truthTableText(key.formula)}\n\`\`\``;
    case "validity":
      return verdictText(key.premises, key.conclusion);
  }
}

/** The worked solution of a question: its answer and why, or a model program. */
export function solutionOf(item: BankItem): SolutionView {
  if (isCode(item)) return { kind: "code", code: item.solution };
  if (isWritten(item)) return { kind: "written", html: renderMarkdown(item.solution) };
  if (isFitch(item)) return { kind: "fitch", lines: item.solution };
  return { kind: "quick", answerHtml: renderMarkdown(answerMarkdown(item)), explanation: item.explanation };
}

/** The question as the browser may see it: never its key. */
export function publicQuestion(item: BankItem): BankQuestion {
  return item.question;
}

/** A choice's options, typeset: text with `code`, $maths$, or printed output as a block; each with a plain name. */
export function choicesOf(item: BankItem): ChoiceView[] | null {
  return item.question.kind === "choice"
    ? item.question.options.map((o) => ({ html: renderInline(o), label: plainOption(o) }))
    : null;
}

/**
 * An option in plain words, as a screen reader names its radio button:
 * code without its backticks, printed lines one after another, and a
 * formula as it is typed, 3/8 for a fraction.
 */
export function plainOption(option: string): string {
  return option
    .replace(/```\w*\n?([\s\S]*?)\n?```/g, (_, code: string) =>
      code
        .split("\n")
        .map((line) => (line.trim() === "" ? "an empty line" : line))
        .join(", then "),
    )
    .replace(/\$([^$]+)\$/g, (_, tex: string) =>
      tex
        .replace(/\\[dt]?frac\{([^{}]*)\}\{([^{}]*)\}/g, "$1/$2")
        .replace(/\\times/g, "×")
        .replace(/\\div/g, "÷")
        .replace(/\\cdot/g, "·")
        .replace(/\\(left|right|big|Big)/g, "")
        .replace(/\\([a-zA-Z]+)/g, "$1")
        .replace(/[{}]/g, ""),
    )
    .replace(/`/g, "")
    .trim();
}

/** A timed question's clock as the page draws it: see QuestionView. */
export function clockOf(i: SetItemState, now: Date): QuestionView["clock"] {
  if (!isTimed(i)) return null;
  return {
    seconds: targetSeconds(i.seconds),
    elapsedMs: i.startedAt ? Math.max(0, now.getTime() - i.startedAt.getTime()) : null,
    answeredMs: i.attempts > 0 ? i.firstDurationMs : null,
    answeredRight: i.attempts > 0 ? i.firstCorrect : null,
  };
}

export function questionView(
  i: SetItemState,
  {
    label,
    closed,
    freshOne = null,
    now = new Date(),
  }: { label: string; closed: boolean; freshOne?: { instanceId: string; label: string } | null; now?: Date },
): QuestionView {
  const finished = (i.solved || i.revealed) && !i.voided;
  // A covered question stays on the server, prompt and all, until Start. Once its set is over, there is no clock to start.
  const covered = isCovered(i, i.attempts) && !finished && !i.voided && !closed;
  return {
    instanceId: i.instanceId,
    templateId: i.templateId,
    label,
    review: i.slot === null,
    mode: i.mode,
    seconds: i.seconds,
    clock: clockOf(i, now),
    covered,
    promptHtml: covered ? "" : renderMarkdown(i.item.prompt),
    question: covered ? null : publicQuestion(i.item),
    choices: covered ? null : choicesOf(i.item),
    hints: covered ? [] : i.item.hints.slice(0, i.hintsShown),
    hintsTotal: i.item.hints.length,
    attempts: i.attempts,
    solved: i.solved,
    revealed: i.revealed,
    voided: i.voided,
    solution: finished ? solutionOf(i.item) : null,
    answer: parseAnswer(i.lastAnswer),
    grading: gradingView(i, closed),
    rightFirstTime: rightFirstTime(i),
    replaces: i.replaces,
    freshOne,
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

/**
 * A set's questions as the reader meets them: reviews first, then the
 * lesson's own by slot, each fresh question straight after the one whose
 * solution was shown.
 */
export function inLessonOrder(lessonId: string, items: SetItemState[]) {
  const slots = lessonTextOf(lessonId)?.slots ?? [];
  const place = (slot: string | null) => {
    const i = slot === null ? -1 : slots.indexOf(slot);
    return i < 0 ? slots.length : i;
  };
  const byId = new Map(items.map((i) => [i.instanceId, i]));
  /** The question first served that it stands in for, and how many shown solutions back. */
  const root = (i: SetItemState) => {
    let at = i;
    let depth = 0;
    while (at.replaces !== null && byId.has(at.replaces) && depth < items.length) {
      at = byId.get(at.replaces)!;
      depth++;
    }
    return { position: at.position, depth };
  };
  const order = (a: SetItemState, b: SetItemState) => {
    const [ra, rb] = [root(a), root(b)];
    return place(a.slot) - place(b.slot) || ra.position - rb.position || ra.depth - rb.depth;
  };
  return {
    reviews: items.filter((i) => i.slot === null).sort(order),
    own: items.filter((i) => i.slot !== null).sort(order),
    slots,
  };
}

/** Each question's label, as the page shows it: "Question 3 of 9", "Review 2 of 3", "Question 3 again". */
export function pageLabels(lessonId: string, items: SetItemState[]): Map<string, string> {
  const { reviews, own } = inLessonOrder(lessonId, items);
  return questionLabels([...reviews, ...own].map((i) => ({ id: i.instanceId, slot: i.slot, replaces: i.replaces })));
}

async function summaryOf(db: AppDb, set: SetState): Promise<SummaryView> {
  const standing = await loadStanding(db);
  // The questions first served: a fresh one in place of a shown solution follows a slip already counted.
  const counted = set.items.filter((i) => !i.voided && i.replaces === null);
  const right = counted.filter((i) => (i.firstScore !== null ? rightFirstTime(i) : i.solved)).length;
  return {
    right,
    counted: counted.length,
    complete: set.items.every(isDone),
    lesson: set.context === "lesson",
    concepts: set.conceptIds.map((id) => {
      const practisedAt = standing.progress.get(id)?.masteredAt ?? null;
      return {
        id,
        title: conceptTitles([id]),
        stage: isMastered(id, standing) ? "mastered" : practisedAt ? "practised" : "learning",
        justNow: practisedAt !== null && practisedAt >= set.createdAt,
      };
    }),
  };
}

/** Everything the lesson page shows of its practice, read fresh for each request. */
export async function lessonPractice(db: AppDb, lessonId: string, now = new Date()): Promise<LessonPractice> {
  const lesson = Object.hasOwn(LESSONS, lessonId) ? LESSONS[lessonId] : null;
  if (!lesson || !isOpenLesson(lessonId)) return { kind: "closed" };
  const teaches = lesson.teaches.map((c) => c.id);

  const [setId, status, standing] = await Promise.all([
    latestLessonSetId(db, lessonId),
    lessonStatus(db, lessonId),
    loadStanding(db, now),
  ]);
  const set = setId ? await readSet(db, setId) : null;
  // Ideas the lesson has gained since it was finished, when its module was written again: it opens again for them.
  const gained = gainedIdeas(lessonId, standing);
  const lessonDone = status === "completed" && gained.length === 0;
  const state = lessonState(lessonId, standing);
  // Its ideas, which the lesson lists under its title: the Map lists lessons alone.
  const ideas = teaches.map((id) => ({ id, status: conceptStatus(id, standing) }));
  const onGained = !!set && !set.completedAt && set.context === "lesson";
  if (!set || set.items.length === 0 || (gained.length > 0 && !onGained)) {
    const asked = gained.length > 0 ? gained : teaches;
    const shape = setShape(lessonDone ? "deepen" : "lesson", asked.length);
    return {
      kind: "start",
      done: lessonDone,
      gained: gained.length,
      state,
      ideas,
      reviews: hasEarlierIdeas(standing.progress, teaches) ? REVIEWS_PER_LESSON : 0,
      count: (shape.fluency + shape.reasoning) * asked.length,
    };
  }

  const { reviews: reviewItems, own, slots } = inLessonOrder(lessonId, set.items);
  const closed = set.completedAt !== null;
  const labels = pageLabels(lessonId, set.items);
  const ordered = [...reviewItems, ...own];
  const freshFor = new Map(
    ordered.flatMap((i) =>
      i.replaces ? [[i.replaces, { instanceId: i.instanceId, label: labels.get(i.instanceId)! }] as const] : [],
    ),
  );
  const viewOf = (item: SetItemState) =>
    questionView(item, {
      label: labels.get(item.instanceId)!,
      closed,
      freshOne: freshFor.get(item.instanceId) ?? null,
      now,
    });
  const reviews = reviewItems.map(viewOf);
  const views = own.map(viewOf);
  const bySlot: Record<string, QuestionView[]> = {};
  const leftover: QuestionView[] = [];
  own.forEach((item, n) => {
    if (item.slot && slots.includes(item.slot)) (bySlot[item.slot] ??= []).push(views[n]);
    else leftover.push(views[n]);
  });
  const all = [...reviews, ...views];
  const at = (index: number) => ({ instanceId: all[index].instanceId, label: all[index].label });
  // What counts: each question, or the fresh one in place of a shown solution; none set aside as faulty.
  const counting = ordered.filter((i) => !i.voided && !isReplaced(i, ordered));
  const nextIndex = closed ? -1 : ordered.findIndex((i) => counting.includes(i) && !isDone(i));
  return {
    kind: "set",
    setId: set.id,
    state,
    ideas,
    own: set.context === "lesson",
    closed,
    lessonDone,
    reviews,
    bySlot,
    leftover,
    total: counting.length,
    right: counting.filter((i) => i.solved).length,
    finished: counting.filter(isDone).length,
    begun: ordered.some(isAnswered),
    next: nextIndex >= 0 ? at(nextIndex) : null,
    summary: closed ? await summaryOf(db, set) : null,
  };
}

/** The ideas a lesson teaches, for the engine. */
export function lessonConcepts(lessonId: string): string[] {
  return LESSONS[lessonId]?.teaches.map((c) => c.id) ?? [];
}

export { learning };

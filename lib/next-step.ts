import "server-only";
/**
 * What the Learn button offers next, and the one quiet line under it that
 * says why. Until the mastery engine arrives it walks the written lessons
 * in their planned order (content/curriculum.ts): the first lesson not yet
 * done, which is the one in progress if there is one.
 */
import { moduleOf, SEQUENCE } from "@/content/curriculum";
import { LESSONS } from "@/content/lessons";
import { lessonProgress, type LessonProgress } from "./progress";

export type NextStep = {
  /** The module it belongs to, the home page's eyebrow, as in Axiom ("Python 1"). */
  module: string;
  /** The lesson's title, which opens the line under the Learn button. */
  title: string;
  href: string;
  /** Why this one, after the title: "builds on Your first program, about 50 min". */
  reason: string;
};

const say = (n: number) => ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"][n] ?? String(n);

/** The choice itself, from progress alone, so it can be tested without a database. */
export function chooseNext(progress: Record<string, LessonProgress>): NextStep {
  for (const [index, id] of SEQUENCE.entries()) {
    const state = progress[id];
    const lesson = LESSONS[id];
    if (!lesson || state?.state === "done") continue;
    const label = moduleOf(id)?.module.label ?? "Bedrock";
    const href = `/lab/${id}`;
    if (state && state.solved > 0) {
      return {
        module: label,
        title: lesson.title,
        href,
        reason: `${say(state.solved)} of ${say(state.total)} questions done, so pick up where you left off`,
      };
    }
    const previous = index > 0 ? LESSONS[SEQUENCE[index - 1]] : null;
    return {
      module: label,
      title: lesson.title,
      href,
      reason: previous
        ? `follows ${previous.title}, about ${lesson.minutes} min`
        : `where it all starts, about ${lesson.minutes} min`,
    };
  }
  return {
    module: "Up to date",
    title: "Every lesson written so far is done",
    href: "/graph",
    reason: "the next module is being written",
  };
}

export async function nextStep(): Promise<NextStep> {
  return chooseNext(await lessonProgress());
}

export type StudyStats = { concepts: number; learnt: number };

/**
 * The home page's footer line, as in Axiom ("26 concepts · 0 mastered").
 * It counts the concepts the written lessons teach, and those whose lesson
 * is done. Mastery proper, measured over days, arrives with the mastery
 * engine; until then the line says learnt, not mastered.
 */
export function countStats(progress: Record<string, LessonProgress>): StudyStats {
  let concepts = 0;
  let learnt = 0;
  for (const id of SEQUENCE) {
    const taught = LESSONS[id]?.teaches.length ?? 0;
    concepts += taught;
    if (progress[id]?.state === "done") learnt += taught;
  }
  return { concepts, learnt };
}

export async function studyStats(): Promise<StudyStats> {
  return countStats(await lessonProgress());
}

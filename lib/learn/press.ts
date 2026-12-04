import "server-only";
/**
 * What a press of Learn does on the server, free of Next.js so that it is
 * tested against PGlite: decide what comes next (engine/learn/engine.ts),
 * record why, and start the questions there. The action in
 * app/(lesson)/lessons/actions.ts then goes where the decision says.
 */
import { LESSONS } from "@/content/lessons";
import { decide, type Decision } from "@/engine/learn/engine";
import { isOpenLesson, learning } from "./graph";
import {
  createPracticeSet,
  lessonStatus,
  loadSnapshot,
  openSet,
  recordDecision,
  settleLessons,
  startLesson,
  type AppDb,
} from "./store";

/**
 * A lesson's questions: its own set, while the lesson is being learnt, or a
 * fresh set to deepen it once it is done ("Practise again"). Either way it
 * belongs to the lesson, so its questions appear among the lesson's
 * sections, after five spaced review questions at the top of the page.
 */
export async function startLessonSet(db: AppDb, lessonId: string, now = new Date()): Promise<string | null> {
  const lesson = LESSONS[lessonId];
  const teaches = lesson.teaches.map((c) => c.id);
  const done = (await lessonStatus(db, lessonId)) === "completed";
  if (!done) await startLesson(db, lessonId, now);
  const { graph, itemsByConcept } = learning();
  return createPracticeSet(
    db,
    {
      ...(done
        ? { context: "review" as const, purpose: "deepen" as const }
        : { context: "lesson" as const, purpose: "lesson" as const }),
      lessonId,
      conceptIds: teaches,
      reviewsBesides: teaches,
    },
    { itemsByConcept, typical: graph.typical },
    now,
  );
}

/**
 * One press of Learn. It goes forward: to the unfinished lesson, a capstone,
 * or the next lesson with its questions started, never back to a lesson
 * already learnt.
 */
export async function pressLearn(db: AppDb, now = new Date()): Promise<Decision> {
  await settleLessons(db, now);
  const decision = decide(learning().graph, await loadSnapshot(db, now));
  await recordDecision(db, decision, now);
  if (decision.action === "lesson") {
    await startLessonSet(db, decision.lessonId, now);
  } else if (
    decision.action === "resume" &&
    decision.kind === "lesson" &&
    isOpenLesson(decision.lessonId) &&
    (await openSet(db, decision.lessonId))?.context !== "lesson"
  ) {
    // The lesson's own questions: practice of another kind left open on it gives way to them.
    await startLessonSet(db, decision.lessonId, now);
  }
  return decision;
}

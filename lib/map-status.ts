/**
 * The words for where the learner stands, apart from the Map's logic
 * (./map.ts), which reads the whole curriculum: a lesson's list of ideas
 * shows them in the browser, and needs these alone.
 */

/**
 * Where the learner stands with an idea, by Axiom's rules, with mastery over
 * time (engine/learn/ladder.ts), and in words that say plainly what has
 * happened and what is left. In the order an idea moves through them:
 * locked while its lesson comes later on the path; next while its lesson
 * is the next one Learn opens; started while that lesson is open; learnt
 * once the lesson is complete but a question on it was missed first time,
 * so Practice is still to pass; practised once Practice has passed and
 * Recall and the mini-capstone are left; mastered once those pass too; and
 * review due, either way, while a recall is wanted (its recall date has
 * come, or, past Recall, its predicted recall has faded to 90 per cent).
 */
export type ConceptStatus = "mastered" | "practised" | "review" | "learnt" | "started" | "next" | "locked";

/**
 * Where the learner stands with a lesson, on the Map, as Arnav set: the
 * Map lists lessons, and a lesson lists its ideas. In the order a lesson
 * moves through them: locked while it comes later on the path; next while
 * it is the next one Learn opens; started while it is open and not yet
 * complete; complete once every question in it is right; mastered once
 * every idea it teaches is too; and review due, either way, while a recall
 * on one of its ideas is wanted.
 */
export type LessonStatus = "mastered" | "review" | "complete" | "started" | "next" | "locked";

/** Any status the Map or a lesson's list of ideas shows. */
export type MapStatus = ConceptStatus | LessonStatus;

/** Every status with the words that name it. */
export const STATUS_LABEL: Record<MapStatus, string> = {
  mastered: "Mastered",
  complete: "Complete",
  practised: "Practised",
  review: "Review due",
  learnt: "Learnt",
  started: "Started",
  next: "Next to learn",
  locked: "Comes later on the path",
};

/** The same, short enough for a row of the Map. */
export const STATUS_SHORT: Record<MapStatus, string> = {
  mastered: "Mastered",
  complete: "Complete",
  practised: "Practised",
  review: "Review due",
  learnt: "Learnt",
  started: "Started",
  next: "Next",
  locked: "Locked",
};

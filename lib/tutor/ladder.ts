/**
 * How big a hint is. Before a question is solved, everything the tutor says
 * about it is a hint of one of these sizes, and the guard (lib/tutor/tutor.ts)
 * records which one it reached, since a bigger hint earns less credit.
 *
 * The tutor chooses the size, as Arnav set, since a learner cannot know how
 * big a hint they need: it judges it from their working, their attempts,
 * the hints already given and how stuck they are, and goes further on its
 * own when they stay stuck. Nothing is held back on a first ask and nothing
 * is climbed one rung at a time. The one line it never crosses before the
 * question is solved is the final answer or the full solution.
 */
export const HINT_LEVELS = [
  {
    level: 0,
    name: "No hint",
    rule: "Moves the learner no nearer the answer: says what the question asks in plainer words without saying how to do it, answers something else, or declines.",
  },
  {
    level: 1,
    name: "Nudge",
    rule: "Points at what to look at, names the idea, definition or lesson section that matters and how it bears on this question, or explains an idea or an error message the learner meets.",
  },
  {
    level: 2,
    name: "Strategy",
    rule: "Says how to attack this question: the approach, how it fits here and where to start.",
  },
  {
    level: 3,
    name: "Step",
    rule: "Works with the learner's own working: says which of their steps hold, the first that does not and why, or what is missing; or describes the next single step, in words, for the learner to carry out. Never the steps after it, and never the final answer.",
  },
] as const;

export type HintLevel = 0 | 1 | 2 | 3;

export const MAX_LEVEL: HintLevel = 3;

/**
 * On a capstone the tutor goes no further than a strategy, as Arnav set:
 * a capstone is the module's test, so it neither checks the learner's lines
 * nor gives a step.
 */
export const CAPSTONE_MAX_LEVEL: HintLevel = 2;

/** Different attempts at a question after which the tutor offers a worked example, as in Axiom. */
export const WORKED_EXAMPLE_AFTER = 3;

/** The size a hint of this level is called, for the tutor, the guard and the panel. */
export const levelName = (level: number) =>
  HINT_LEVELS[Math.min(Math.max(Math.round(level), 0), MAX_LEVEL)].name.toLowerCase();

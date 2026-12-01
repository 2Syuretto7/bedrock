/**
 * What the Learn button offers next, and the one quiet line under it. The
 * learning engine (Phase 2) will choose this from your mastery of the graph;
 * until then it is the Lab's sample lesson.
 */
export type NextStep = {
  /** The module it belongs to, the home page's eyebrow, as in Axiom ("Foundations 1"). */
  module: string;
  /** The lesson's title, which opens the line under the Learn button. */
  title: string;
  href: string;
  /** Why this one, after the title: "The mean of a list: where it all starts". */
  reason: string;
};

export function nextStep(): NextStep {
  return {
    module: "Foundations 1",
    title: "The mean of a list",
    href: "/lab",
    reason: "where it all starts, about 15 min",
  };
}

export type StudyStats = { concepts: number; mastered: number };

/**
 * The home page's footer line, as in Axiom ("26 concepts · 0 mastered").
 * Until the concept graph arrives in Phase 2 there is one concept, the
 * mean, taught by the Lab's sample lesson, and nothing is mastered yet.
 */
export function studyStats(): StudyStats {
  return { concepts: 1, mastered: 0 };
}

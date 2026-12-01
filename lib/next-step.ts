/**
 * What the Learn button offers next, with the one-line reason shown under
 * it. The learning engine (Phase 2) will choose this from your mastery of
 * the graph; until then it is the Lab's sample question.
 */
export type NextStep = {
  /** The title of what comes next, shown as the home page headline. */
  title: string;
  href: string;
  /** Why this, in one line; shown in mono capitals under the button. */
  reason: string;
};

export function nextStep(): NextStep {
  return {
    title: "The mean of a list",
    href: "/lab",
    reason: "Today: one sample question in the Lab, about 10 min",
  };
}

/**
 * A merge queue of five changes, round by round, for the lesson on working
 * together: each is tested on main with every change ahead of it, the
 * passing ones land from the front, and the first to fail is taken out and
 * those behind it tested again. tests/unit/viz-ops.test.ts compares every
 * case with a second model, written from GitHub's documentation.
 */

export const CHANGES = ["A", "B", "C", "D", "E"] as const;
export type Change = (typeof CHANGES)[number];
export const MINUTES = 20;

export type Round = {
  /** Each group tested in this round: the change at its end, what is ahead of it, and what became of it. */
  groups: { change: Change; ahead: Change[]; ends: "lands" | "removed" | "tested again" }[];
  /** On main when the round is over. */
  landed: Change[];
};

/** The rounds of a queue in which some changes fail alone, and C also after A if `clash`. */
export function rounds(broken: ReadonlySet<Change>, clash: boolean): Round[] {
  const fails = (change: Change, ahead: Change[]) =>
    broken.has(change) || (clash && change === "C" && ahead.includes("A"));
  const all: Round[] = [];
  let landed: Change[] = [];
  let waiting: Change[] = [...CHANGES];
  while (waiting.length > 0) {
    const stops = waiting.findIndex((change, i) => fails(change, [...landed, ...waiting.slice(0, i)]));
    const good = stops === -1 ? waiting.length : stops;
    const before = landed;
    all.push({
      groups: waiting.map((change, i) => ({
        change,
        ahead: [...before, ...waiting.slice(0, i)],
        ends: i < good ? "lands" : i === good ? "removed" : "tested again",
      })),
      landed: [...before, ...waiting.slice(0, good)],
    });
    landed = all.at(-1)!.landed;
    waiting = waiting.slice(good + 1);
  }
  return all;
}

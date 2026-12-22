/**
 * git bisect over sixteen commits after a good one, for the lesson on
 * finding commits: which commit is tested each time, what the test says,
 * and where the search ends, even when one test lies. With a power of two
 * there is one middle, so it goes where Git goes; tests/unit/viz-ops.test.ts
 * runs every hunt in real Git too.
 */

export const COMMITS = 16;

export type Look = {
  /** The commit tested. */
  tested: number;
  /** What the test said of it. */
  said: "good" | "bad";
  /** Whether that was untrue. */
  lied: boolean;
  /** The commits still in question after it. */
  from: number;
  to: number;
};

/** Every test of the hunt for a culprit from 1 to 16; `lie` is the number of the test that lies, or 0 for none. */
export function hunt(culprit: number, lie = 0): Look[] {
  const looks: Look[] = [];
  let from = 1;
  let to = COMMITS;
  while (from < to) {
    const tested = (from + to - 1) / 2;
    const lied = looks.length + 1 === lie;
    const bad = tested >= culprit !== lied;
    if (bad) to = tested;
    else from = tested + 1;
    looks.push({ tested, said: bad ? "bad" : "good", lied, from, to });
  }
  return looks;
}

/**
 * What the quicksort visual shows, worked out here so that the tests can
 * hold it against real Python (tests/unit/viz-dsa.test.ts): every partition
 * quicksort makes, with the part it worked on, where its pivot landed, the
 * list after it, and the comparisons made so far.
 */

export type QuickInput = "Shuffled" | "Already sorted" | "Reversed";

export const QUICK_INPUTS: Record<QuickInput, readonly number[]> = {
  Shuffled: [6, 3, 9, 1, 7, 4, 8, 2, 5],
  "Already sorted": [1, 2, 3, 4, 5, 6, 7, 8, 9],
  Reversed: [9, 8, 7, 6, 5, 4, 3, 2, 1],
};

export const QUICK_INPUT_NAMES = Object.keys(QUICK_INPUTS) as QuickInput[];

export type PivotRule = "Last item" | "Middle item";

export const PIVOT_RULES: PivotRule[] = ["Last item", "Middle item"];

/** One partition: the part it worked on, the pivot and where it landed, the list after it, and the comparisons so far. */
export type PartitionFrame = {
  lo: number;
  hi: number;
  pivot: number;
  at: number;
  depth: number;
  xs: number[];
  comparisons: number;
  note: string;
};

/**
 * Every partition of quicksort as the lesson writes it, Lomuto's partition
 * with the last item as pivot. "Middle item" first swaps the middle item of
 * the part to its end, so the same partition uses it as the pivot.
 */
export function quickFrames(input: readonly number[], rule: PivotRule): PartitionFrame[] {
  const xs = [...input];
  const frames: PartitionFrame[] = [];
  let comparisons = 0;
  const sort = (lo: number, hi: number, depth: number) => {
    if (lo >= hi) return;
    if (rule === "Middle item") {
      const mid = Math.floor((lo + hi) / 2);
      [xs[mid], xs[hi]] = [xs[hi], xs[mid]];
    }
    const pivot = xs[hi];
    let i = lo;
    for (let j = lo; j < hi; j++) {
      comparisons++;
      if (xs[j] < pivot) {
        [xs[i], xs[j]] = [xs[j], xs[i]];
        i++;
      }
    }
    [xs[i], xs[hi]] = [xs[hi], xs[i]];
    const left = i - lo;
    const right = hi - i;
    frames.push({
      lo,
      hi,
      pivot,
      at: i,
      depth,
      xs: [...xs],
      comparisons,
      note: `Partition positions ${lo} to ${hi} around ${pivot}: ${hi - lo} ${hi - lo === 1 ? "comparison" : "comparisons"}. ${pivot} lands at position ${i}, with ${left} smaller ${left === 1 ? "item" : "items"} to its left and ${right} ${right === 1 ? "item" : "items"} to its right${left === 0 || right === 0 ? ": a lopsided split." : "."}`,
    });
    sort(lo, i - 1, depth + 1);
    sort(i + 1, hi, depth + 1);
  };
  sort(0, xs.length - 1, 1);
  return frames;
}

/** The program the visual stands for, which prints the sorted list and the comparisons it made. */
export function quickProgram(input: readonly number[], rule: PivotRule): string[] {
  return [
    "def quicksort(xs, lo, hi):",
    "    global comparisons",
    "    if lo >= hi:",
    "        return",
    ...(rule === "Middle item" ? ["    mid = (lo + hi) // 2", "    xs[mid], xs[hi] = xs[hi], xs[mid]"] : []),
    "    pivot, i = xs[hi], lo",
    "    for j in range(lo, hi):",
    "        comparisons += 1",
    "        if xs[j] < pivot:",
    "            xs[i], xs[j] = xs[j], xs[i]",
    "            i += 1",
    "    xs[i], xs[hi] = xs[hi], xs[i]",
    "    quicksort(xs, lo, i - 1)",
    "    quicksort(xs, i + 1, hi)",
    "",
    "",
    "comparisons = 0",
    `xs = [${input.join(", ")}]`,
    "quicksort(xs, 0, len(xs) - 1)",
    "print(xs, comparisons)",
  ];
}

/**
 * What the visuals of Software 2, Data structures and algorithms, show,
 * worked out here so that the tests can hold each against real Python
 * (tests/unit/viz-algorithms.test.ts): how many times a loop's body runs,
 * the steps of a binary search, the comparisons two sorts make, a heap's
 * list after each push and pop, and the order a graph search visits.
 */

/** The sizes the step-counting visual offers, each double the one before. */
export const GROWTH_SIZES = [8, 16, 32, 64, 128, 256, 512, 1024] as const;

export type LoopName = "One loop" | "Two nested loops" | "A triangle" | "Halving" | "Halving, with a loop inside";

type LoopShape = {
  /** The loop, with n already set, counting each run of its body. */
  body: string[];
  /** How many times the body runs for n. */
  steps: (n: number) => number;
  /** The running time's growth, in words. */
  growth: string;
  /** Why the count is what it is, for n. */
  why: (n: number) => string;
};

const log2floor = (n: number) => Math.floor(Math.log2(n));
const log2ceil = (n: number) => Math.ceil(Math.log2(n));

export const LOOP_SHAPES: Record<LoopName, LoopShape> = {
  "One loop": {
    body: ["for i in range(n):", "    count += 1"],
    steps: (n) => n,
    growth: "n: double n and the count doubles",
    why: (n) => `The body runs once for each i from 0 to ${n - 1}: ${n} times.`,
  },
  "Two nested loops": {
    body: ["for i in range(n):", "    for j in range(n):", "        count += 1"],
    steps: (n) => n * n,
    growth: "n²: double n and the count is four times as large",
    why: (n) => `The inner loop runs ${n} times for each of the ${n} values of i: ${n} × ${n}.`,
  },
  "A triangle": {
    body: ["for i in range(n):", "    for j in range(i):", "        count += 1"],
    steps: (n) => (n * (n - 1)) / 2,
    growth: "n²: half the square, but still four times as large when n doubles",
    why: (n) => `The inner loop runs 0, 1, 2, …, ${n - 1} times: ${n} × ${n - 1} ÷ 2 in all.`,
  },
  Halving: {
    body: ["while n > 1:", "    n = n // 2", "    count += 1"],
    steps: (n) => log2floor(n),
    growth: "log n: double n and the count goes up by one",
    why: (n) => `Halving ${n} reaches 1 after ${log2floor(n)} halvings, since 2 to the power ${log2floor(n)} is ${n}.`,
  },
  "Halving, with a loop inside": {
    body: ["i = 1", "while i < n:", "    for j in range(n):", "        count += 1", "    i = i * 2"],
    steps: (n) => n * log2ceil(n),
    growth: "n log n: a little more than double when n doubles",
    why: (n) =>
      `i takes the values 1, 2, 4, … up to ${n / 2}: ${log2ceil(n)} passes, each running the inner loop ${n} times.`,
  },
};

export const LOOP_NAMES = Object.keys(LOOP_SHAPES) as LoopName[];

/** The whole program the visual shows for a loop shape and a size, which prints the count. */
export function loopProgram(name: LoopName, n: number): string[] {
  return [`n = ${n}`, "count = 0", ...LOOP_SHAPES[name].body, "print(count)"];
}

/** Each size's count, and how many times the size before's it is. */
export function growthRows(name: LoopName): { n: number; steps: number; ratio: number | null }[] {
  return GROWTH_SIZES.map((n, i) => {
    const steps = LOOP_SHAPES[name].steps(n);
    const before = i === 0 ? null : LOOP_SHAPES[name].steps(GROWTH_SIZES[i - 1]);
    return { n, steps, ratio: before ? steps / before : null };
  });
}

/** A ratio to two decimal places, without trailing zeros. */
export function ratioText(r: number): string {
  return String(Math.round(r * 100) / 100);
}

/** The sorted list the binary-search visual searches. */
export const SEARCH_LIST = [3, 8, 11, 15, 19, 24, 27, 31, 36, 40, 44, 49, 53, 58, 62] as const;

/** The values the visual offers to search for: some in the list, some not, and two beyond either end. */
export const SEARCH_TARGETS = [27, 3, 62, 30, 0, 70] as const;

export type SearchKind = "Find a value" | "First at least";

export const SEARCH_KINDS: SearchKind[] = ["Find a value", "First at least"];

/** Each search as Python runs it, ending with a line that prints its answer. */
export function searchProgram(kind: SearchKind, target: number): string[] {
  const xs = `[${SEARCH_LIST.join(", ")}]`;
  if (kind === "Find a value")
    return [
      "def find(xs, target):",
      "    lo, hi = 0, len(xs) - 1",
      "    while lo <= hi:",
      "        mid = (lo + hi) // 2",
      "        if xs[mid] == target:",
      "            return mid",
      "        elif xs[mid] < target:",
      "            lo = mid + 1",
      "        else:",
      "            hi = mid - 1",
      "    return -1",
      "",
      `print(find(${xs}, ${target}))`,
    ];
  return [
    "def first_at_least(xs, target):",
    "    lo, hi = 0, len(xs)",
    "    while lo < hi:",
    "        mid = (lo + hi) // 2",
    "        if xs[mid] < target:",
    "            lo = mid + 1",
    "        else:",
    "            hi = mid",
    "    return lo",
    "",
    `print(first_at_least(${xs}, ${target}))`,
  ];
}

/** One moment of a search: where lo and hi are, the mid looked at (if any), the line just run, and what happened. */
export type SearchStep = { lo: number; hi: number; mid: number | null; line: number; note: string };

/**
 * Every pass of a search, from the start to the answer: the first step is
 * lo and hi before the loop, each pass after it is one look at xs[mid],
 * and the last is the answer returned.
 */
export function searchTrace(
  kind: SearchKind,
  xs: readonly number[],
  target: number,
): { steps: SearchStep[]; answer: number; looks: number } {
  const steps: SearchStep[] = [];
  let looks = 0;
  if (kind === "Find a value") {
    let lo = 0;
    let hi = xs.length - 1;
    steps.push({ lo, hi, mid: null, line: 1, note: `lo = 0 and hi = ${hi}: the whole list is in doubt.` });
    while (lo <= hi) {
      const mid = Math.floor((lo + hi) / 2);
      looks++;
      if (xs[mid] === target) {
        steps.push({
          lo,
          hi,
          mid,
          line: 5,
          note: `mid = (${lo} + ${hi}) // 2 = ${mid}, and xs[${mid}] is ${xs[mid]}, the target: return ${mid}.`,
        });
        return { steps, answer: mid, looks };
      }
      if (xs[mid] < target) {
        steps.push({
          lo: mid + 1,
          hi,
          mid,
          line: 7,
          note: `mid = (${lo} + ${hi}) // 2 = ${mid}, and xs[${mid}] is ${xs[mid]}, less than ${target}: the target can only be to the right, so lo = ${mid + 1}.`,
        });
        lo = mid + 1;
      } else {
        steps.push({
          lo,
          hi: mid - 1,
          mid,
          line: 9,
          note: `mid = (${lo} + ${hi}) // 2 = ${mid}, and xs[${mid}] is ${xs[mid]}, more than ${target}: the target can only be to the left, so hi = ${mid - 1}.`,
        });
        hi = mid - 1;
      }
    }
    steps.push({
      lo,
      hi,
      mid: null,
      line: 10,
      note: `lo = ${lo} is past hi = ${hi}: nothing is left in doubt, so ${target} is not in the list. Return -1.`,
    });
    return { steps, answer: -1, looks };
  }
  let lo = 0;
  let hi = xs.length;
  steps.push({
    lo,
    hi,
    mid: null,
    line: 1,
    note: `lo = 0 and hi = ${hi}: the answer is a position from 0 to ${hi}, where ${hi} means past the end.`,
  });
  while (lo < hi) {
    const mid = Math.floor((lo + hi) / 2);
    looks++;
    if (xs[mid] < target) {
      steps.push({
        lo: mid + 1,
        hi,
        mid,
        line: 5,
        note: `mid = (${lo} + ${hi}) // 2 = ${mid}, and xs[${mid}] is ${xs[mid]}, less than ${target}: the first at least ${target} is further right, so lo = ${mid + 1}.`,
      });
      lo = mid + 1;
    } else {
      steps.push({
        lo,
        hi: mid,
        mid,
        line: 7,
        note: `mid = (${lo} + ${hi}) // 2 = ${mid}, and xs[${mid}] is ${xs[mid]}, at least ${target}: the first such is here or to the left, so hi = ${mid}.`,
      });
      hi = mid;
    }
  }
  steps.push({
    lo,
    hi,
    mid: null,
    line: 8,
    note:
      lo === xs.length
        ? `lo and hi meet at ${lo}, past the end: no item is at least ${target}. Return ${lo}.`
        : `lo and hi meet at ${lo}: xs[${lo}] is ${xs[lo]}, the first item at least ${target}. Return ${lo}.`,
  });
  return { steps, answer: lo, looks };
}

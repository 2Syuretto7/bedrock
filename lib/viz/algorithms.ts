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

// ---------------------------------------------------------------------------
// Three sorts, step by step

export type SortInput = "Shuffled" | "Already sorted" | "Reversed" | "Nearly sorted";

export const SORT_INPUTS: Record<SortInput, readonly number[]> = {
  Shuffled: [5, 2, 8, 1, 9, 3, 7, 4],
  "Already sorted": [1, 2, 3, 4, 5, 7, 8, 9],
  Reversed: [9, 8, 7, 5, 4, 3, 2, 1],
  "Nearly sorted": [1, 3, 2, 4, 5, 7, 9, 8],
};

export const SORT_INPUT_NAMES = Object.keys(SORT_INPUTS) as SortInput[];

export type SortName = "Insertion sort" | "Selection sort" | "Merge sort";

export const SORT_NAMES: SortName[] = ["Insertion sort", "Selection sort", "Merge sort"];

/** The list after one pass of a sort, the positions that pass worked on, and the comparisons made so far. */
export type SortFrame = { xs: number[]; lo: number; hi: number; comparisons: number; note: string };

const show = (xs: readonly number[]) => `[${xs.join(", ")}]`;

/**
 * A sort's passes, as the lesson writes each sort: one frame for the input,
 * then one for each item inserted, each smallest swapped forward, or each
 * merge, with the list as it stands after it.
 */
export function sortFrames(name: SortName, input: readonly number[]): SortFrame[] {
  const xs = [...input];
  let comparisons = 0;
  const frames: SortFrame[] = [{ xs: [...xs], lo: 0, hi: -1, comparisons, note: "The list before sorting." }];
  if (name === "Insertion sort") {
    for (let i = 1; i < xs.length; i++) {
      const v = xs[i];
      let j = i;
      let made = 0;
      while (j > 0) {
        comparisons++;
        made++;
        if (xs[j - 1] > xs[j]) {
          [xs[j - 1], xs[j]] = [xs[j], xs[j - 1]];
          j--;
        } else break;
      }
      frames.push({
        xs: [...xs],
        lo: 0,
        hi: i,
        comparisons,
        note:
          j === i
            ? `${v} is compared with ${xs[i - 1]}, which is smaller, and stays where it is: ${made} comparison.`
            : `${v} moves left past ${i - j} larger ${i - j === 1 ? "item" : "items"} to position ${j}: ${made} ${made === 1 ? "comparison" : "comparisons"}.`,
      });
    }
    return frames;
  }
  if (name === "Selection sort") {
    for (let i = 0; i < xs.length - 1; i++) {
      let smallest = i;
      for (let j = i + 1; j < xs.length; j++) {
        comparisons++;
        if (xs[j] < xs[smallest]) smallest = j;
      }
      const v = xs[smallest];
      [xs[i], xs[smallest]] = [xs[smallest], xs[i]];
      frames.push({
        xs: [...xs],
        lo: i,
        hi: xs.length - 1,
        comparisons,
        note: `The smallest of positions ${i} to ${xs.length - 1} is ${v}${smallest === i ? ", already in place" : `, swapped to position ${i}`}: ${xs.length - 1 - i} ${xs.length - 1 - i === 1 ? "comparison" : "comparisons"}.`,
      });
    }
    return frames;
  }
  const sort = (lo: number, hi: number) => {
    if (hi - lo <= 1) return;
    const mid = Math.floor((lo + hi) / 2);
    sort(lo, mid);
    sort(mid, hi);
    const a = xs.slice(lo, mid);
    const b = xs.slice(mid, hi);
    const out: number[] = [];
    let i = 0;
    let j = 0;
    let made = 0;
    while (i < a.length && j < b.length) {
      comparisons++;
      made++;
      if (a[i] <= b[j]) out.push(a[i++]);
      else out.push(b[j++]);
    }
    out.push(...a.slice(i), ...b.slice(j));
    xs.splice(lo, hi - lo, ...out);
    frames.push({
      xs: [...xs],
      lo,
      hi: hi - 1,
      comparisons,
      note: `Merge ${show(a)} and ${show(b)} into ${show(out)}: ${made} ${made === 1 ? "comparison" : "comparisons"}.`,
    });
  };
  sort(0, xs.length);
  return frames;
}

/** Each sort as Python, counting its comparisons, to show beside the visual. */
export const SORT_CODE: Record<SortName, string[]> = {
  "Insertion sort": [
    "for i in range(1, len(xs)):",
    "    j = i",
    "    while j > 0 and xs[j - 1] > xs[j]:",
    "        xs[j - 1], xs[j] = xs[j], xs[j - 1]",
    "        j -= 1",
  ],
  "Selection sort": [
    "for i in range(len(xs) - 1):",
    "    smallest = i",
    "    for j in range(i + 1, len(xs)):",
    "        if xs[j] < xs[smallest]:",
    "            smallest = j",
    "    xs[i], xs[smallest] = xs[smallest], xs[i]",
  ],
  "Merge sort": [
    "def merge_sort(xs):",
    "    if len(xs) <= 1:",
    "        return xs",
    "    mid = len(xs) // 2",
    "    return merge(merge_sort(xs[:mid]), merge_sort(xs[mid:]))",
  ],
};

// ---------------------------------------------------------------------------
// A heap as a tree and a list

/** The values the heap visual pushes, one at a time, before popping them all. */
export const HEAP_VALUES = [5, 3, 8, 1, 9, 2, 7] as const;

/** A heap after one push or pop: the list, the positions swapped on the way, what has been popped so far, and what happened. */
export type HeapFrame = { heap: number[]; swaps: [number, number][]; popped: number[]; note: string };

/** Push value onto a min-heap held in a list, swapping it up past larger parents; the swaps made. */
export function heapPush(heap: number[], value: number): [number, number][] {
  const swaps: [number, number][] = [];
  heap.push(value);
  let i = heap.length - 1;
  while (i > 0 && heap[(i - 1) >> 1] > heap[i]) {
    const p = (i - 1) >> 1;
    [heap[p], heap[i]] = [heap[i], heap[p]];
    swaps.push([p, i]);
    i = p;
  }
  return swaps;
}

/** Pop the smallest from a min-heap: the last item moves to the root and swaps down past smaller children. */
export function heapPop(heap: number[]): { top: number; swaps: [number, number][] } {
  const top = heap[0];
  const last = heap.pop()!;
  const swaps: [number, number][] = [];
  if (heap.length > 0) {
    heap[0] = last;
    let i = 0;
    for (;;) {
      const l = 2 * i + 1;
      const r = l + 1;
      let s = i;
      if (l < heap.length && heap[l] < heap[s]) s = l;
      if (r < heap.length && heap[r] < heap[s]) s = r;
      if (s === i) break;
      [heap[i], heap[s]] = [heap[s], heap[i]];
      swaps.push([i, s]);
      i = s;
    }
  }
  return { top, swaps };
}

/** Every push of the values, then every pop until the heap is empty. */
export function heapFrames(values: readonly number[]): HeapFrame[] {
  const heap: number[] = [];
  const popped: number[] = [];
  const frames: HeapFrame[] = [{ heap: [], swaps: [], popped: [], note: "The heap starts empty." }];
  for (const v of values) {
    const swaps = heapPush(heap, v);
    frames.push({
      heap: [...heap],
      swaps,
      popped: [...popped],
      note:
        heap.length === 1
          ? `Push ${v}: the heap was empty, so it goes in at the root, position 0.`
          : swaps.length === 0
            ? `Push ${v}: it goes at the end, position ${heap.length - 1}, and is no smaller than its parent, so it stays.`
            : `Push ${v}: it goes at the end and swaps up past ${swaps.length} larger ${swaps.length === 1 ? "parent" : "parents"}, to position ${swaps[swaps.length - 1][0]}.`,
    });
  }
  while (heap.length > 0) {
    const before = heap[heap.length - 1];
    const { top, swaps } = heapPop(heap);
    popped.push(top);
    frames.push({
      heap: [...heap],
      swaps,
      popped: [...popped],
      note:
        heap.length === 0
          ? `Pop ${top}, the last item. The heap is empty, and the values came out in order.`
          : swaps.length === 0
            ? `Pop ${top} from the root. The last item, ${before}, moves to the root and is no larger than its children, so it stays.`
            : `Pop ${top} from the root. The last item, ${before}, moves to the root and swaps down past ${swaps.length} smaller ${swaps.length === 1 ? "child" : "children"}.`,
    });
  }
  return frames;
}

// ---------------------------------------------------------------------------
// Searching a graph: breadth first with a queue, depth first with a stack

/** The graph the visual searches, as an adjacency list with each vertex's neighbours in order. */
export const SEARCH_GRAPH: Record<string, string[]> = {
  A: ["B", "C", "D"],
  B: ["A", "E"],
  C: ["A", "F"],
  D: ["A"],
  E: ["B", "F", "G"],
  F: ["C", "E", "H"],
  G: ["E"],
  H: ["F"],
};

export const SEARCH_VERTICES = Object.keys(SEARCH_GRAPH);

export type GraphSearch = "Breadth first" | "Depth first";
export const GRAPH_SEARCHES: GraphSearch[] = ["Breadth first", "Depth first"];

/** The search after one step: the vertex just taken, the queue or stack, the vertices visited in order, the distances found, and what happened. */
export type GraphFrame = {
  current: string | null;
  frontier: string[];
  visited: string[];
  dist: Record<string, number>;
  note: string;
};

const listed = (xs: string[]) =>
  xs.length === 0 ? "none" : xs.length === 1 ? xs[0] : `${xs.slice(0, -1).join(", ")} and ${xs[xs.length - 1]}`;

/**
 * Every step of a search from `start`. Breadth first marks a vertex seen as
 * it joins the queue, and records its distance; depth first, with a stack,
 * marks a vertex as it is taken, pushing its neighbours last first so that
 * it visits them in the same order as the recursive search.
 */
export function graphFrames(
  kind: GraphSearch,
  start: string,
  graph: Record<string, string[]> = SEARCH_GRAPH,
): GraphFrame[] {
  const frontier = [start];
  const visited: string[] = [];
  const dist: Record<string, number> = kind === "Breadth first" ? { [start]: 0 } : {};
  const frames: GraphFrame[] = [
    {
      current: null,
      frontier: [...frontier],
      visited: [],
      dist: { ...dist },
      note: `The ${kind === "Breadth first" ? "queue" : "stack"} starts with ${start}.`,
    },
  ];
  while (frontier.length > 0) {
    if (kind === "Breadth first") {
      const v = frontier.shift()!;
      visited.push(v);
      const added = graph[v].filter((w) => !(w in dist));
      for (const w of added) {
        dist[w] = dist[v] + 1;
        frontier.push(w);
      }
      frames.push({
        current: v,
        frontier: [...frontier],
        visited: [...visited],
        dist: { ...dist },
        note: `Take ${v} from the front of the queue. ${added.length === 0 ? "It has no neighbours not yet seen." : `Its neighbours not yet seen, ${listed(added)}, join the back at distance ${dist[v] + 1}.`}`,
      });
    } else {
      const v = frontier.pop()!;
      if (visited.includes(v)) {
        frames.push({
          current: v,
          frontier: [...frontier],
          visited: [...visited],
          dist: {},
          note: `Take ${v} from the top of the stack. It has been visited already, so skip it.`,
        });
        continue;
      }
      visited.push(v);
      const pushed = graph[v].filter((w) => !visited.includes(w));
      for (const w of [...pushed].reverse()) frontier.push(w);
      frames.push({
        current: v,
        frontier: [...frontier],
        visited: [...visited],
        dist: {},
        note: `Take ${v} from the top of the stack and visit it. ${pushed.length === 0 ? "It has no neighbours not yet visited." : `Push its neighbours not yet visited, ${listed(pushed)}, last first, so ${pushed[0]} is on top.`}`,
      });
    }
  }
  return frames;
}

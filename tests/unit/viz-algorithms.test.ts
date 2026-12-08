import { describe, expect, it } from "vitest";
import {
  GRAPH_SEARCHES,
  graphFrames,
  GROWTH_SIZES,
  growthRows,
  HEAP_VALUES,
  heapFrames,
  LOOP_NAMES,
  loopProgram,
  SEARCH_GRAPH,
  SEARCH_KINDS,
  SEARCH_LIST,
  SEARCH_TARGETS,
  SEARCH_VERTICES,
  searchProgram,
  searchTrace,
  SORT_INPUT_NAMES,
  SORT_INPUTS,
  SORT_NAMES,
  sortFrames,
} from "@/lib/viz/algorithms";
import { hasPython, runPython } from "./support/python";

/**
 * The visuals of Data structures and algorithms against real Python: how many times each loop's
 * body runs, the steps of a binary search, the comparisons of two sorts, a
 * heap's list after each push and pop, and the order a graph search visits.
 */

describe.runIf(hasPython)("the step-counting visual", () => {
  it("prints the count Python prints, for every shape and size", () => {
    const cases = LOOP_NAMES.flatMap((name) => GROWTH_SIZES.map((n) => ({ name, n })));
    const results = runPython(cases.map(({ name, n }) => ({ code: loopProgram(name, n).join("\n") + "\n" })));
    cases.forEach(({ name, n }, i) => {
      const row = growthRows(name).find((r) => r.n === n)!;
      expect(results[i].printed, `${name} at ${n}`).toBe(`${row.steps}\n`);
    });
  });
});

const TRACE_SEARCH = `
import bisect, json

def trace(kind, xs, t):
    out = []
    if kind == "Find a value":
        lo, hi = 0, len(xs) - 1
        out.append([lo, hi, None])
        while lo <= hi:
            mid = (lo + hi) // 2
            if xs[mid] == t:
                out.append([lo, hi, mid])
                return out, mid, (xs.index(t) if t in xs else -1)
            elif xs[mid] < t:
                lo = mid + 1
            else:
                hi = mid - 1
            out.append([lo, hi, mid])
        out.append([lo, hi, None])
        return out, -1, (xs.index(t) if t in xs else -1)
    lo, hi = 0, len(xs)
    out.append([lo, hi, None])
    while lo < hi:
        mid = (lo + hi) // 2
        if xs[mid] < t:
            lo = mid + 1
        else:
            hi = mid
        out.append([lo, hi, mid])
    out.append([lo, hi, None])
    return out, lo, bisect.bisect_left(xs, t)
`;

describe.runIf(hasPython)("the binary-search visual", () => {
  const cases = SEARCH_KINDS.flatMap((kind) => SEARCH_TARGETS.map((target) => ({ kind, target })));

  it("moves lo, mid and hi as Python does, and answers as bisect and index do", () => {
    const results = runPython(
      cases.map(({ kind, target }) => ({
        code: TRACE_SEARCH,
        value: `trace(${JSON.stringify(kind)}, [${SEARCH_LIST.join(", ")}], ${target})`,
      })),
    );
    cases.forEach(({ kind, target }, i) => {
      const value = results[i].value;
      if (!value?.ok) throw new Error(`${kind} for ${target}: ${value?.error}`);
      const [steps, answer, library] = value.json as [[number, number, number | null][], number, number];
      const ours = searchTrace(kind, SEARCH_LIST, target);
      expect(
        ours.steps.map((s) => [s.lo, s.hi, s.mid]),
        `${kind} for ${target}`,
      ).toEqual(steps);
      expect(ours.answer).toBe(answer);
      expect(ours.answer).toBe(library);
    });
  });

  it("shows programs that print the answer", () => {
    const results = runPython(
      cases.map(({ kind, target }) => ({ code: searchProgram(kind, target).join("\n") + "\n" })),
    );
    cases.forEach(({ kind, target }, i) => {
      expect(results[i].printed, `${kind} for ${target}`).toBe(`${searchTrace(kind, SEARCH_LIST, target).answer}\n`);
    });
  });
});

const TRACE_SORTS = `
def insertion(xs):
    xs, frames, comparisons = list(xs), [], 0
    for i in range(1, len(xs)):
        j = i
        while j > 0:
            comparisons += 1
            if xs[j - 1] > xs[j]:
                xs[j - 1], xs[j] = xs[j], xs[j - 1]
                j -= 1
            else:
                break
        frames.append([list(xs), comparisons])
    return frames

def selection(xs):
    xs, frames, comparisons = list(xs), [], 0
    for i in range(len(xs) - 1):
        smallest = i
        for j in range(i + 1, len(xs)):
            comparisons += 1
            if xs[j] < xs[smallest]:
                smallest = j
        xs[i], xs[smallest] = xs[smallest], xs[i]
        frames.append([list(xs), comparisons])
    return frames

def merging(xs):
    xs, frames, count = list(xs), [], [0]
    def merge(a, b):
        out, i, j = [], 0, 0
        while i < len(a) and j < len(b):
            count[0] += 1
            if a[i] <= b[j]:
                out.append(a[i]); i += 1
            else:
                out.append(b[j]); j += 1
        return out + a[i:] + b[j:]
    def sort(lo, hi):
        if hi - lo <= 1:
            return
        mid = (lo + hi) // 2
        sort(lo, mid)
        sort(mid, hi)
        xs[lo:hi] = merge(xs[lo:mid], xs[mid:hi])
        frames.append([list(xs), count[0]])
    sort(0, len(xs))
    assert xs == sorted(xs)
    return frames

SORTS = {"Insertion sort": insertion, "Selection sort": selection, "Merge sort": merging}
`;

describe.runIf(hasPython)("the sorting visual", () => {
  it("shows the list and the comparisons after every pass as Python's own sorts do", () => {
    const cases = SORT_NAMES.flatMap((name) => SORT_INPUT_NAMES.map((input) => ({ name, input })));
    const results = runPython(
      cases.map(({ name, input }) => ({
        code: TRACE_SORTS,
        value: `SORTS[${JSON.stringify(name)}]([${SORT_INPUTS[input].join(", ")}])`,
      })),
    );
    cases.forEach(({ name, input }, i) => {
      const value = results[i].value;
      if (!value?.ok) throw new Error(`${name} on ${input}: ${value?.error}`);
      const frames = sortFrames(name, SORT_INPUTS[input]).slice(1);
      expect(
        frames.map((f) => [f.xs, f.comparisons]),
        `${name} on ${input}`,
      ).toEqual(value.json);
      expect(frames[frames.length - 1].xs).toEqual([...SORT_INPUTS[input]].sort((a, b) => a - b));
    });
  });
});

describe.runIf(hasPython)("the heap visual", () => {
  it("holds the list heapq holds after every push and pop, and pops in order", () => {
    const [result] = runPython([
      {
        code: "import heapq\n",
        value: `(lambda h, out: [heapq.heappush(h, v) or list(h) for v in [${HEAP_VALUES.join(", ")}]] + [(heapq.heappop(h), list(h))[1] for _ in range(${HEAP_VALUES.length})])([], [])`,
      },
    ]);
    if (!result.value?.ok) throw new Error(String(result.value?.error));
    const frames = heapFrames(HEAP_VALUES).slice(1);
    expect(frames.map((f) => f.heap)).toEqual(result.value.json);
    expect(frames[frames.length - 1].popped).toEqual([...HEAP_VALUES].sort((a, b) => a - b));
  });
});

describe.runIf(hasPython)("the graph search visual", () => {
  it("visits and waits as Python's breadth-first and depth-first searches do, from every start", () => {
    const graph = JSON.stringify(SEARCH_GRAPH);
    const code = `from collections import deque

graph = ${graph}


def bfs(start):
    dist = {start: 0}
    line = deque([start])
    visited = []
    frames = [[[], list(line), dict(dist)]]
    while line:
        v = line.popleft()
        visited.append(v)
        for w in graph[v]:
            if w not in dist:
                dist[w] = dist[v] + 1
                line.append(w)
        frames.append([list(visited), list(line), dict(dist)])
    return frames


def dfs_order(v, seen, order):
    seen.add(v)
    order.append(v)
    for w in graph[v]:
        if w not in seen:
            dfs_order(w, seen, order)
    return order


def dfs(start):
    stack = [start]
    visited = []
    frames = [[[], list(stack), {}]]
    while stack:
        v = stack.pop()
        if v not in visited:
            visited.append(v)
            for w in reversed(graph[v]):
                if w not in visited:
                    stack.append(w)
        frames.append([list(visited), list(stack), {}])
    return frames
`;
    const cases = GRAPH_SEARCHES.flatMap((kind) => SEARCH_VERTICES.map((start) => ({ kind, start })));
    const results = runPython(
      cases.map(({ kind, start }) => ({
        code,
        value:
          kind === "Breadth first"
            ? `bfs(${JSON.stringify(start)})`
            : `[dfs(${JSON.stringify(start)}), dfs_order(${JSON.stringify(start)}, set(), [])]`,
      })),
    );
    cases.forEach(({ kind, start }, i) => {
      const value = results[i].value;
      if (!value?.ok) throw new Error(`${kind} from ${start}: ${value?.error}`);
      const theirs = (kind === "Breadth first" ? value.json : (value.json as unknown[])[0]) as [
        string[],
        string[],
        Record<string, number>,
      ][];
      const ours = graphFrames(kind, start);
      expect(
        ours.map((f) => [f.visited, f.frontier, f.dist]),
        `${kind} from ${start}`,
      ).toEqual(theirs);
      expect(ours.at(-1)!.visited.length, `${kind} from ${start}`).toBe(SEARCH_VERTICES.length);
      // The stack visits in the order the recursive search does.
      if (kind === "Depth first") expect(ours.at(-1)!.visited).toEqual((value.json as unknown[])[1]);
    });
  });
});

import { describe, expect, it } from "vitest";
import {
  GROWTH_SIZES,
  growthRows,
  LOOP_NAMES,
  loopProgram,
  SEARCH_KINDS,
  SEARCH_LIST,
  SEARCH_TARGETS,
  searchProgram,
  searchTrace,
} from "@/lib/viz/algorithms";
import { hasPython, runPython } from "./support/python";

/**
 * The visuals of Software 2 against real Python: how many times each loop's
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

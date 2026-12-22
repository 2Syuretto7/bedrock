import { describe, expect, it } from "vitest";
import { OPT_PY } from "@/content/optimisation";
import {
  CHORD_NAMES,
  chordAt,
  RATE_FUNCTIONS,
  RATE_NAMES,
  RATE_STEPS,
  rateBound,
  rateErrors,
} from "@/lib/viz/optimisation";
import { hasPython, runPython } from "./support/python";

/**
 * The visuals of Optimisation against Python: every path, value, rate,
 * bound and minimiser they show is worked out again from the function
 * itself with the helpers the bank's checks use (OPT_PY in
 * content/optimisation.ts), whose gradients and Hessians are differences,
 * rather than the formulas the visuals use.
 */

/** Runs one Python expression after OPT_PY, and returns its value as JSON. */
function python<T>(value: string, more = ""): T {
  const [result] = runPython([{ code: OPT_PY + more, value: `out(${value})` }]);
  expect(result.value, JSON.stringify(result.value).slice(0, 400)).toMatchObject({ ok: true });
  return (result.value as { json: T }).json;
}

const close = (a: number, b: number, digits = 9) => expect(a).toBeCloseTo(b, digits);

describe.runIf(hasPython)("the chord of a function", () => {
  it("gives the heights of the chord and the graph, and says rightly whether a chord dips below", () => {
    const cases = CHORD_NAMES.flatMap((name, n) =>
      [
        [-1, 2.5, 0.5],
        [-3, 3, 0.25],
        [0.5, 2.75, 0.8],
        [-2.5, -0.25, 0.1],
      ].map(([a, b, t]) => ({ name, n, a, b, t })),
    );
    const got = python<[number, number, number, boolean][]>(
      `[(lambda f, a, b, t: [t * a + (1 - t) * b, f(t * a + (1 - t) * b), t * f(a) + (1 - t) * f(b), any(k / 400 * f(a) + (1 - k / 400) * f(b) < f(k / 400 * a + (1 - k / 400) * b) - 1e-9 for k in range(401))])([lambda x: x * x / 2, abs, lambda x: math.exp(-x), lambda x: x ** 4 / 16 - x * x / 2, lambda x: 2 * math.sin(x)][n], a, b, t) for n, a, b, t in ${JSON.stringify(
        cases.map(({ n, a, b, t }) => [n, a, b, t]),
      )}]`,
    );
    cases.forEach(({ name, a, b, t }, k) => {
      const at = chordAt(name, a, b, t);
      const [x, graph, chord, dips] = got[k];
      close(at.x, x);
      close(at.graph, graph);
      close(at.chord, chord);
      close(at.gap, chord - graph);
      expect(at.dips, `${name} from ${a} to ${b}`).toBe(dips);
      if (at.convex) expect(at.dips, name).toBe(false);
    });
    // Each function that is not convex has a chord here that shows it.
    for (const name of CHORD_NAMES.filter((c) => !chordAt(c, 0, 1, 0).convex))
      expect(
        cases.some((c) => c.name === name && chordAt(name, c.a, c.b, c.t).dips),
        name,
      ).toBe(true);
  });
});

describe.runIf(hasPython)("the error of gradient descent on a log scale", () => {
  it("is what descending the function gives, and never above the theorem's bound", () => {
    for (const name of RATE_NAMES) {
      const { kappa } = RATE_FUNCTIONS[name];
      const got = python<number[]>(
        "run()",
        `
def run():
    f = ${kappa === null ? "lambda x, y: x ** 4" : `lambda x, y: x * x / ${kappa} / 2 + y * y / 2`}
    slope = lambda g, v: (g(v + 1e-4) - g(v - 1e-4)) / 2e-4
    x, y, out_ = 1.0, 1.0, []
    for k in range(${RATE_STEPS + 1}):
        out_.append(f(x, y) / f(1, 1))
        x, y = x - slope(lambda v: f(v, y), x) / ${kappa === null ? 12 : 1}, y - slope(lambda v: f(x, v), y) / ${kappa === null ? 12 : 1}
    return out_
`,
      );
      rateErrors(name).forEach((e, k) => {
        close(e, got[k], 6);
        expect(e, `${name} after ${k}`).toBeLessThanOrEqual(rateBound(name, k) + 1e-12);
      });
    }
  });
});

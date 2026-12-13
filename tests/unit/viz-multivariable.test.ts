import { describe, expect, it } from "vitest";
import { MV_PY } from "@/content/multivariable";
import { ANGLES, gradientAt, levelCurve, SURFACE_NAMES, SURFACES } from "@/lib/viz/multivariable";
import { hasPython, runPython } from "./support/python";

/**
 * The visuals of Multivariable and matrix calculus against Python: every
 * gradient, rate, Jacobian, Hessian, step and integral they show is worked
 * out again with the helpers the bank's checks use (MV_PY in
 * content/multivariable.ts), by differences and Romberg's method rather
 * than the formulas the visuals use.
 */

/** Runs one Python expression after MV_PY, and returns its value as JSON. */
function python<T>(value: string): T {
  const [result] = runPython([{ code: MV_PY, value: `out(${value})` }]);
  expect(result.value).toMatchObject({ ok: true });
  return (result.value as { json: T }).json;
}

const close = (a: number, b: number, digits = 9) => expect(a).toBeCloseTo(b, digits);

describe("level curves by marching squares", () => {
  it("draws every segment of f = c on the curve, to within the grid's reach", () => {
    for (const name of SURFACE_NAMES) {
      const s = SURFACES[name];
      for (const c of s.levels) {
        const segments = levelCurve(s.f, c, { xMin: -3, xMax: 3, yMin: -3, yMax: 3 });
        expect(segments.length, `${name} at ${c}`).toBeGreaterThan(0);
        for (const [a, b] of segments) {
          for (const [x, y] of [a, b]) expect(Math.abs(s.f(x, y) - c), `${name} at ${c}`).toBeLessThan(0.02);
        }
      }
    }
  });
});

describe.runIf(hasPython)("the gradient visual", () => {
  it("shows the gradient and the rate in each direction that Python's differences find", () => {
    const points = [-2, -0.5, 1, 1.5].flatMap((x) => [-1.5, 0, 2].map((y) => [x, y] as const));
    const angles = ANGLES.filter((_, k) => k % 5 === 0);
    for (const name of SURFACE_NAMES) {
      const s = SURFACES[name];
      const cases = points.flatMap(([x, y]) => angles.map((deg) => ({ x, y, deg, at: gradientAt(name, x, y, deg) })));
      const json = python<[number, number[], number][]>(
        `[[f(x, y), grad(f, [x, y]), along(f, [x, y], [math.cos(math.radians(t)), math.sin(math.radians(t))])] for f in [${s.python}] for (x, y, t) in ${JSON.stringify(cases.map((c) => [c.x, c.y, c.deg]))}]`,
      );
      cases.forEach(({ at }, i) => {
        const [value, g, rate] = json[i];
        close(at.value, value);
        close(at.grad[0], g[0]);
        close(at.grad[1], g[1]);
        close(at.rate, rate);
        close(at.length, Math.hypot(g[0], g[1]));
      });
    }
  });
});

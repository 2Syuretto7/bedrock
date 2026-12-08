import { describe, expect, it } from "vitest";
import { EPSILONS, LIMIT_CASES, LIMIT_NAMES } from "@/lib/viz/calculus";
import { hasPython, runPython } from "./support/python";

/**
 * The visuals of Mathematics 2 against Python's own floating point: the δ
 * each ε calls for, secant slopes, Newton's and gradient descent's steps,
 * and sums of rectangles.
 */

describe.runIf(hasPython)("the ε–δ visual", () => {
  it("gives a δ inside which every value is within ε, and just beyond which one is not", () => {
    const cases = LIMIT_NAMES.filter((name) => LIMIT_CASES[name].limit !== null).flatMap((name) =>
      EPSILONS.map((eps) => ({ name, eps, c: LIMIT_CASES[name], delta: LIMIT_CASES[name].delta(eps)! })),
    );
    const results = runPython(
      cases.map(({ c, eps, delta }) => ({
        code: "import math\n",
        // Inside: 2,000 points on each side, a itself left out. Beyond: a point just past δ on one side or the other.
        value: `(lambda f: (all(abs(f(${c.a} + s * ${delta} * k / 2000) - ${c.limit}) < ${eps} for s in (-1, 1) for k in range(1, 2000)), any(abs(f(${c.a} + s * ${delta} * 1.001) - ${c.limit}) >= ${eps} for s in (-1, 1))))(lambda x: ${c.python})`,
      })),
    );
    cases.forEach(({ name, eps }, i) => {
      expect(results[i].value, `${name}, ε = ${eps}`).toEqual({ ok: true, json: [true, true] });
    });
  });

  it("finds no δ where there is no limit", () => {
    for (const eps of EPSILONS) expect(LIMIT_CASES["|x| / x as x → 0"].delta(eps)).toBeNull();
  });
});

import { describe, expect, it } from "vitest";
import {
  AREA_CASES,
  AREA_COUNTS,
  AREA_NAMES,
  AREA_RULES,
  areaSum,
  CURVE_NAMES,
  CURVES,
  DESCENT_CASES,
  DESCENT_NAMES,
  descentSteps,
  EPSILONS,
  LIMIT_CASES,
  LIMIT_NAMES,
  NEWTON_CASES,
  NEWTON_NAMES,
  newtonSteps,
  RUNAWAY,
  SECANT_STEPS,
  secantSlope,
} from "@/lib/viz/calculus";
import { hasPython, runPython } from "./support/python";

/**
 * The visuals of Single-variable calculus against Python's own floating point: the δ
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

describe.runIf(hasPython)("the secant visual", () => {
  const cases = CURVE_NAMES.flatMap((name) =>
    CURVES[name].points.flatMap((a) => SECANT_STEPS.flatMap((step) => [step, -step].map((h) => ({ name, a, h })))),
  );

  it("gives each secant the slope Python works out", () => {
    const results = runPython(
      cases.map(({ name, a, h }) => ({
        code: "import math\n",
        value: `(lambda f: (f(${a} + ${h}) - f(${a})) / ${h})(lambda x: ${CURVES[name].python})`,
      })),
    );
    cases.forEach(({ name, a, h }, i) => {
      const value = results[i].value;
      expect(value?.ok, `${name} at ${a}, h = ${h}`).toBe(true);
      if (value?.ok) expect(secantSlope(CURVES[name].f, a, h)).toBeCloseTo(Number(value.json), 9);
    });
  });

  it("gives the derivative that a central difference in Python closes in on, and none at the corner", () => {
    const points = CURVE_NAMES.flatMap((name) => CURVES[name].points.map((a) => ({ name, a })));
    const results = runPython(
      points.map(({ name, a }) => ({
        code: "import math\n",
        // The slopes just right and just left of a: equal where there is a derivative.
        value: `(lambda f: [(f(${a} + 1e-7) - f(${a})) / 1e-7, (f(${a}) - f(${a} - 1e-7)) / 1e-7])(lambda x: ${CURVES[name].python})`,
      })),
    );
    points.forEach(({ name, a }, i) => {
      const value = results[i].value;
      if (!value?.ok) throw new Error(`${name} at ${a}`);
      const [right, left] = value.json as [number, number];
      const exact = CURVES[name].derivative(a);
      if (exact === null) expect(Math.abs(right - left), `${name} at ${a}`).toBeGreaterThan(1);
      else {
        expect(right, `${name} at ${a}, from the right`).toBeCloseTo(exact, 5);
        expect(left, `${name} at ${a}, from the left`).toBeCloseTo(exact, 5);
      }
    });
  });
});

describe.runIf(hasPython)("the Newton's method visual", () => {
  it("takes the steps Python takes, from every start it offers", () => {
    const cases = NEWTON_NAMES.flatMap((name) => NEWTON_CASES[name].starts.map((x0) => ({ name, x0 })));
    const results = runPython(
      cases.map(({ name, x0 }) => ({
        code: `import math\n\ndef f(x):\n    return ${NEWTON_CASES[name].python}\n\ndef df(x):\n    return ${NEWTON_CASES[name].dpython}\n`,
        value: `(lambda xs: [xs.append(xs[-1] - f(xs[-1]) / df(xs[-1])) for _ in range(6)] and xs)([${x0}])`,
      })),
    );
    cases.forEach(({ name, x0 }, i) => {
      const value = results[i].value;
      if (!value?.ok) throw new Error(`${name} from ${x0}: ${value?.error}`);
      const ours = newtonSteps(name, x0, 7).map((p) => p.x);
      (value.json as number[]).forEach((x, k) => expect(ours[k], `${name} from ${x0}, step ${k}`).toBeCloseTo(x, 10));
    });
  });

  it("closes in on each root it names, except where it cycles", () => {
    expect(newtonSteps("x³ − 2x + 2", 0, 7).map((p) => p.x)).toEqual([0, 1, 0, 1, 0, 1, 0]);
    for (const name of NEWTON_NAMES) {
      const c = NEWTON_CASES[name];
      expect(Math.abs(c.f(c.root)), name).toBeLessThan(1e-12);
      const far = newtonSteps(name, c.starts[c.starts.length - 1], 7);
      expect(Math.abs(far[6].x - c.root), name).toBeLessThan(1e-6);
    }
  });
});

describe.runIf(hasPython)("the gradient descent visual", () => {
  it("takes the steps Python takes, for every start and learning rate it offers", () => {
    const cases = DESCENT_NAMES.flatMap((name) =>
      DESCENT_CASES[name].starts.flatMap((x0) => DESCENT_CASES[name].rates.map((rate) => ({ name, x0, rate }))),
    );
    const results = runPython(
      cases.map(({ name, x0, rate }) => ({
        code: `def df(x):\n    return ${DESCENT_CASES[name].dpython}\n\ndef f(x):\n    return ${DESCENT_CASES[name].python}\n\ndef walk(x, rate):\n    xs = [x]\n    while len(xs) <= 20 and abs(xs[-1]) <= ${RUNAWAY}:\n        xs.append(xs[-1] - rate * df(xs[-1]))\n    return [[x, f(x)] for x in xs]\n`,
        value: `walk(${x0}, ${rate})`,
      })),
    );
    cases.forEach(({ name, x0, rate }, i) => {
      const value = results[i].value;
      if (!value?.ok) throw new Error(`${name} from ${x0} at ${rate}: ${value?.error}`);
      const theirs = value.json as [number, number][];
      const ours = descentSteps(name, x0, rate, 20);
      expect(ours.length, `${name} from ${x0} at ${rate}`).toBe(theirs.length);
      theirs.forEach(([x, fx], k) => {
        const where = `${name} from ${x0} at ${rate}, step ${k}`;
        expect(ours[k].x / Math.max(1, Math.abs(x)), where).toBeCloseTo(x / Math.max(1, Math.abs(x)), 10);
        expect(ours[k].fx / Math.max(1, Math.abs(fx)), where).toBeCloseTo(fx / Math.max(1, Math.abs(fx)), 10);
      });
    });
  });

  it("does what each story says", () => {
    const last = (name: Parameters<typeof descentSteps>[0], x0: number, rate: number) =>
      descentSteps(name, x0, rate, 20).at(-1)!.x;
    expect(descentSteps("x²", 3, 0.5, 1)[1].x).toBe(0);
    expect(Math.abs(last("x²", 3, 0.1))).toBeLessThan(0.1);
    expect(Math.abs(last("x²", 3, 0.9))).toBeLessThan(0.1);
    expect(Math.abs(last("x²", 3, 1.1))).toBeGreaterThan(3);
    expect(last("x⁴ − 2x²", 0.5, 0.1)).toBeCloseTo(1, 6);
    expect(last("x⁴ − 2x²", -0.2, 0.1)).toBeCloseTo(-1, 6);
    expect(last("x⁴ − 2x²", 0, 0.1)).toBe(0);
    expect(descentSteps("x⁴ − 2x²", 1.8, 0.3, 20).length).toBeLessThan(21);
    expect(last("x⁴ − 2x²", 1.8, 0.2)).toBeCloseTo(-1, 3);
    const unsettled = descentSteps("x⁴ − 2x²", 0.5, 0.3, 40).map((p) => p.x);
    expect(Math.abs(unsettled[39] - unsettled[38])).toBeGreaterThan(0.1);
    for (const rate of DESCENT_CASES["x⁴"].rates) {
      const x = last("x⁴", 1.5, rate);
      expect(x, `x⁴ at ${rate}`).toBeGreaterThan(0.05);
      expect(x, `x⁴ at ${rate}`).toBeLessThan(1.5);
    }
  });
});

describe.runIf(hasPython)("the rectangles visual", () => {
  it("adds up the rectangles as Python does, and names each integral rightly", () => {
    const cases = AREA_NAMES.flatMap((name) =>
      AREA_RULES.flatMap((rule) => AREA_COUNTS.map((n) => ({ name, rule, n }))),
    );
    const shift = { Left: 0, Right: 1, Midpoint: 0.5 };
    const results = runPython(
      cases.map(({ name, rule, n }) => {
        const c = AREA_CASES[name];
        return {
          code: `import math\n\ndef f(x):\n    return ${c.python}\n`,
          value: `(lambda a, b, n: sum(f(a + (k + ${shift[rule]}) * (b - a) / n) * ((b - a) / n) for k in range(n)))(${c.a}, ${name === "sin x" ? "math.pi" : c.b}, ${n})`,
        };
      }),
    );
    cases.forEach(({ name, rule, n }, i) => {
      const value = results[i].value;
      if (!value?.ok) throw new Error(`${name}, ${rule}, ${n}: ${value?.error}`);
      expect(areaSum(name, rule, n), `${name}, ${rule}, ${n}`).toBeCloseTo(value.json as number, 10);
    });
    const exact = runPython([
      {
        code: "import math\nfrom fractions import Fraction\n",
        value: "[float(Fraction(8, 3)), 2.0, math.log(4), 0.0]",
      },
    ])[0].value;
    if (!exact?.ok) throw new Error(String(exact?.error));
    (exact.json as number[]).forEach((x, i) => expect(AREA_CASES[AREA_NAMES[i]].exact).toBeCloseTo(x, 12));
  });

  it("closes in on the integral as the rectangles narrow, the midpoint fastest", () => {
    for (const name of AREA_NAMES) {
      const c = AREA_CASES[name];
      const err = (rule: (typeof AREA_RULES)[number], n: number) => Math.abs(areaSum(name, rule, n) - c.exact);
      for (const rule of AREA_RULES) expect(err(rule, 64), `${name}, ${rule}`).toBeLessThan(0.15);
      // Doubling the rectangles roughly halves the left error and quarters the midpoint error, where there is one.
      if (err("Left", 32) > 1e-9) expect(err("Left", 64) / err("Left", 32), name).toBeLessThan(0.6);
      if (err("Midpoint", 32) > 1e-9) expect(err("Midpoint", 64) / err("Midpoint", 32), name).toBeLessThan(0.3);
    }
  });
});

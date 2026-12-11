import { describe, expect, it } from "vitest";
import {
  ACCUMULATE_CASES,
  ACCUMULATE_NAMES,
  AREA_CASES,
  AREA_COUNTS,
  AREA_NAMES,
  AREA_RULES,
  areaSum,
  bendWord,
  CHAIN_CASES,
  CHAIN_NAMES,
  CHAIN_STEPS,
  chainRates,
  chordSlope,
  CURVE_NAMES,
  CURVES,
  DESCENT_CASES,
  DESCENT_NAMES,
  descentSteps,
  EPSILONS,
  LIMIT_CASES,
  LIMIT_NAMES,
  MEAN_CASES,
  MEAN_NAMES,
  meanPoints,
  midpointSum,
  NEWTON_CASES,
  NEWTON_NAMES,
  newtonSteps,
  PRODUCT_CASES,
  PRODUCT_NAMES,
  PRODUCT_STEPS,
  partialSums,
  productPieces,
  RUNAWAY,
  SECANT_STEPS,
  secantSlope,
  SERIES_CASES,
  SERIES_COUNTS,
  SERIES_NAMES,
  SHAPE_CASES,
  SHAPE_NAMES,
  shapePoints,
  slopeWord,
  SQUEEZE_CASES,
  SQUEEZE_NAMES,
  SQUEEZE_POINTS,
  SUBSTITUTION_CASES,
  SUBSTITUTION_NAMES,
  TAYLOR_CASES,
  TAYLOR_DEGREES,
  TAYLOR_NAMES,
  taylorAt,
} from "@/lib/viz/calculus";
import { hasPython, runPython } from "./support/python";

/**
 * The visuals of Single-variable calculus against Python's own floating
 * point: curves squeezed together, the δ each ε calls for, secant slopes,
 * the product and chain rules, the mean value theorem, the shape of a
 * graph, Newton's and gradient descent's steps, Taylor polynomials, sums of
 * rectangles, the area so far, substitution and partial sums.
 */

/** Runs each job, failing with its name if Python could not, and gives back the values. */
function values(jobs: { name: string; code?: string; value: string }[]): unknown[] {
  const results = runPython(jobs.map(({ code, value }) => ({ code: code ?? "import math\n", value })));
  return results.map((r, i) => {
    if (!r.value?.ok) throw new Error(`${jobs[i].name}: ${r.value?.error}`);
    return r.value.json;
  });
}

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

describe.runIf(hasPython)("the squeeze visual", () => {
  it("shows the curve and its bounds as Python works them out, the curve always between", () => {
    const cases = SQUEEZE_NAMES.flatMap((name) => SQUEEZE_POINTS.flatMap((x) => [x, -x].map((at) => ({ name, at }))));
    const got = values(
      cases.map(({ name, at }) => {
        const py = SQUEEZE_CASES[name].python;
        return {
          name: `${name} at ${at}`,
          value: `(lambda x: [${py.lower}, ${py.f}, ${py.upper}])(${at})`,
        };
      }),
    );
    cases.forEach(({ name, at }, i) => {
      const c = SQUEEZE_CASES[name];
      const [lower, f, upper] = got[i] as number[];
      expect(c.lower(at), `${name} at ${at}`).toBeCloseTo(lower, 12);
      expect(c.f(at)!, `${name} at ${at}`).toBeCloseTo(f, 12);
      expect(c.upper(at), `${name} at ${at}`).toBeCloseTo(upper, 12);
      expect(lower <= f && f <= upper, `${name} at ${at}`).toBe(true);
    });
    // Between, all across the view.
    const across = values(
      SQUEEZE_NAMES.map((name) => {
        const { python: py, view } = SQUEEZE_CASES[name];
        return {
          name,
          value: `all((lambda x: ${py.lower} <= ${py.f} <= ${py.upper})(${view.xMin} + (${view.xMax - view.xMin}) * k / 4001) for k in range(1, 4001) if ${view.xMin} + (${view.xMax - view.xMin}) * k / 4001 != 0)`,
        };
      }),
    );
    across.forEach((ok, i) => expect(ok, SQUEEZE_NAMES[i]).toBe(true));
  });
});

describe.runIf(hasPython)("the product rule visual", () => {
  it("splits the change in fg into the pieces Python works out, and they tend to the product rule", () => {
    const cases = PRODUCT_NAMES.flatMap((name) => PRODUCT_STEPS.map((h) => ({ name, h })));
    const got = values(
      cases.map(({ name, h }) => {
        const c = PRODUCT_CASES[name];
        return {
          name: `${name}, h = ${h}`,
          code: `import math\n\ndef f(x):\n    return ${c.python.f}\n\ndef g(x):\n    return ${c.python.g}\n`,
          value: `(lambda a, h: [f(a) * (g(a + h) - g(a)), g(a) * (f(a + h) - f(a)), (f(a + h) - f(a)) * (g(a + h) - g(a)), f(a + h) * g(a + h) - f(a) * g(a)])(${c.a}, ${h})`,
        };
      }),
    );
    cases.forEach(({ name, h }, i) => {
      const p = productPieces(name, h);
      const [fdg, gdf, corner, change] = got[i] as number[];
      const where = `${name}, h = ${h}`;
      expect(p.fdg, where).toBeCloseTo(fdg, 12);
      expect(p.gdf, where).toBeCloseTo(gdf, 12);
      expect(p.corner, where).toBeCloseTo(corner, 12);
      expect(p.change, where).toBeCloseTo(change, 12);
      expect(p.fdg + p.gdf + p.corner, where).toBeCloseTo(p.change, 9);
    });
    for (const name of PRODUCT_NAMES) {
      const p = productPieces(name, 1e-6);
      expect((p.fdg + p.gdf) / 1e-6, name).toBeCloseTo(PRODUCT_CASES[name].exact, 4);
      expect(Math.abs(p.corner / 1e-6), name).toBeLessThan(1e-4);
    }
  });
});

describe.runIf(hasPython)("the chain rule visual", () => {
  it("gives the two rates Python works out, and their product is the secant's slope", () => {
    const cases = CHAIN_NAMES.flatMap((name) => CHAIN_STEPS.map((h) => ({ name, h })));
    const got = values(
      cases.map(({ name, h }) => {
        const c = CHAIN_CASES[name];
        return {
          name: `${name}, h = ${h}`,
          code: `import math\n\ndef g(x):\n    return ${c.python.inner}\n\ndef f(u):\n    return ${c.python.outer}\n`,
          value: `(lambda a, h: [(g(a + h) - g(a)) / h, (f(g(a + h)) - f(g(a))) / (g(a + h) - g(a)), (f(g(a + h)) - f(g(a))) / h])(${c.a}, ${h})`,
        };
      }),
    );
    cases.forEach(({ name, h }, i) => {
      const r = chainRates(name, h);
      const [du, dy, direct] = got[i] as number[];
      const where = `${name}, h = ${h}`;
      expect(r.du, where).toBeCloseTo(du, 10);
      expect(r.dy, where).toBeCloseTo(dy, 8);
      expect(r.direct, where).toBeCloseTo(direct, 10);
      expect(r.product, where).toBeCloseTo(r.direct, 8);
    });
    // The rates it names as the limits are the derivatives Python's central differences find.
    const rates = values(
      CHAIN_NAMES.map((name) => {
        const c = CHAIN_CASES[name];
        return {
          name,
          code: `import math\n\ndef g(x):\n    return ${c.python.inner}\n\ndef f(u):\n    return ${c.python.outer}\n`,
          value: `(lambda a, e: [(g(a + e) - g(a - e)) / (2 * e), (f(g(a) + e) - f(g(a) - e)) / (2 * e)])(${c.a}, 1e-6)`,
        };
      }),
    );
    CHAIN_NAMES.forEach((name, i) => {
      const [inner, outer] = rates[i] as number[];
      expect(CHAIN_CASES[name].innerRate, name).toBeCloseTo(inner, 6);
      expect(CHAIN_CASES[name].outerRate, name).toBeCloseTo(outer, 6);
    });
  });
});

describe.runIf(hasPython)("the mean value visual", () => {
  it("finds every point where the tangent is parallel to the chord, and only those", () => {
    const got = values(
      MEAN_NAMES.map((name) => {
        const c = MEAN_CASES[name];
        // Python's own search: the slope by central differences on a fine grid, and each sign change of slope − chord.
        return {
          name,
          code: `import math\n\ndef f(x):\n    return ${c.python}\n\ndef slope(x):\n    return (f(x + 1e-7) - f(x - 1e-7)) / 2e-7\n`,
          value: `(lambda a, b: (lambda m, xs: [m, [(x + y) / 2 for x, y in zip(xs, xs[1:]) if (slope(x) - m) * (slope(y) - m) < 0 and abs(slope((x + y) / 2) - m) < 0.5]])((f(b) - f(a)) / (b - a), [a + (b - a) * (k + 0.5) / 4000 for k in range(4000)]))(${c.a}, ${c.b})`,
        };
      }),
    );
    MEAN_NAMES.forEach((name, i) => {
      const [m, theirs] = got[i] as [number, number[]];
      const ours = meanPoints(name);
      expect(chordSlope(name), name).toBeCloseTo(m, 12);
      expect(ours.length, name).toBe(theirs.length);
      ours.forEach((x, k) => {
        expect(x, name).toBeCloseTo(theirs[k], 3);
        expect(MEAN_CASES[name].df(x)!, name).toBeCloseTo(m, 9);
      });
    });
    expect(meanPoints("|x| on [−1, 2]")).toEqual([]);
    expect(meanPoints("x³ − 3x on [−2, 2]")).toHaveLength(2);
  });
});

describe.runIf(hasPython)("the shape visual", () => {
  it("gives f, f′ and f″ as Python's differences find them, at every point it offers", () => {
    const cases = SHAPE_NAMES.flatMap((name) => shapePoints(name).map((x) => ({ name, x })));
    const got = values(
      cases.map(({ name, x }) => ({
        name: `${name} at ${x}`,
        code: `import math\n\ndef f(x):\n    return ${SHAPE_CASES[name].python}\n`,
        value: `(lambda x, e: [f(x), (f(x + e) - f(x - e)) / (2 * e), (f(x + 1e-4) - 2 * f(x) + f(x - 1e-4)) / 1e-8])(${x}, 1e-6)`,
      })),
    );
    cases.forEach(({ name, x }, i) => {
      const c = SHAPE_CASES[name];
      const [f, d1, d2] = got[i] as number[];
      const where = `${name} at ${x}`;
      expect(c.f(x), where).toBeCloseTo(f, 12);
      expect(c.df(x), where).toBeCloseTo(d1, 5);
      expect(c.ddf(x), where).toBeCloseTo(d2, 2);
    });
  });

  it("names each critical point and point of inflection rightly", () => {
    for (const name of SHAPE_NAMES) {
      const c = SHAPE_CASES[name];
      for (const p of c.critical) {
        expect(Math.abs(c.df(p.x)), `${name} at ${p.x}`).toBeLessThan(1e-12);
        const [before, after] = [slopeWord(c.df(p.x - 0.01)), slopeWord(c.df(p.x + 0.01))];
        const kind = before === after ? "neither" : before === "rising" ? "maximum" : "minimum";
        expect(kind, `${name} at ${p.x}`).toBe(p.kind);
      }
      for (const x of c.inflections) {
        expect(Math.abs(c.ddf(x)), `${name} at ${x}`).toBeLessThan(1e-12);
        expect(bendWord(c.ddf(x - 0.01)), `${name} at ${x}`).not.toBe(bendWord(c.ddf(x + 0.01)));
      }
    }
  });
});

describe.runIf(hasPython)("the Taylor visual", () => {
  it("gives each polynomial's value, and the function's, as Python works them out", () => {
    const cases = TAYLOR_NAMES.flatMap((name) =>
      TAYLOR_DEGREES.flatMap((n) => TAYLOR_CASES[name].points.map((x) => ({ name, n, x }))),
    );
    const got = values(
      cases.map(({ name, n, x }) => {
        const c = TAYLOR_CASES[name];
        return {
          name: `${name}, degree ${n}, at ${x}`,
          value: `(lambda x: [sum((${c.pythonCoefficient}) * x ** k for k in range(${n + 1})), ${c.python}])(${x})`,
        };
      }),
    );
    cases.forEach(({ name, n, x }, i) => {
      const [poly, f] = got[i] as number[];
      const where = `${name}, degree ${n}, at ${x}`;
      expect(taylorAt(name, n, x), where).toBeCloseTo(poly, 10);
      expect(TAYLOR_CASES[name].f(x)!, where).toBeCloseTo(f, 12);
    });
    // Its stories hold: more terms help where the series converges, and make it worse where it does not.
    const err = (name: (typeof TAYLOR_NAMES)[number], n: number, x: number) =>
      Math.abs(TAYLOR_CASES[name].f(x)! - taylorAt(name, n, x));
    expect(err("eˣ", 8, 2)).toBeLessThan(err("eˣ", 4, 2));
    expect(err("ln(1 + x)", 8, 2)).toBeGreaterThan(err("ln(1 + x)", 4, 2));
    expect(err("1/(1 − x)", 8, 1.5)).toBeGreaterThan(err("1/(1 − x)", 4, 1.5));
    expect(err("1/(1 − x)", 8, 0.5)).toBeLessThan(err("1/(1 − x)", 4, 0.5));
  });
});

describe.runIf(hasPython)("the area so far visual", () => {
  it("gives the area from the start to each point as Python's fine midpoint sums do", () => {
    const cases = ACCUMULATE_NAMES.flatMap((name) => ACCUMULATE_CASES[name].points.map((x) => ({ name, x })));
    const got = values(
      cases.map(({ name, x }) => {
        const c = ACCUMULATE_CASES[name];
        return {
          name: `${name} to ${x}`,
          code: `import math\n\ndef f(t):\n    return ${c.python}\n`,
          value: `(lambda a, b, n: sum(f(a + (k + 0.5) * (b - a) / n) for k in range(n)) * (b - a) / n)(${c.start}, ${x}, 20000)`,
        };
      }),
    );
    cases.forEach(({ name, x }, i) => {
      const c = ACCUMULATE_CASES[name];
      expect(c.area(x) - c.area(c.start), `${name} to ${x}`).toBeCloseTo(got[i] as number, 6);
      // A's slope is f's height.
      expect((c.area(x + 1e-6) - c.area(x - 1e-6)) / 2e-6, `${name} at ${x}`).toBeCloseTo(c.f(x)!, 5);
    });
  });
});

describe.runIf(hasPython)("the substitution visual", () => {
  it("adds up both sets of rectangles as Python does, and both close in on the integral", () => {
    const cases = SUBSTITUTION_NAMES.flatMap((name) => AREA_COUNTS.map((n) => ({ name, n })));
    const got = values(
      cases.map(({ name, n }) => {
        const c = SUBSTITUTION_CASES[name];
        return {
          name: `${name}, ${n}`,
          code: `import math\n\ndef fx(x):\n    return ${c.python.fx}\n\ndef fu(u):\n    return ${c.python.fu}\n\ndef mid(f, a, b, n):\n    return sum(f(a + (k + 0.5) * (b - a) / n) * ((b - a) / n) for k in range(n))\n`,
          value: `[mid(fx, ${c.a}, ${c.b}, ${n}), mid(fu, ${c.ua}, ${c.ub}, ${n})]`,
        };
      }),
    );
    cases.forEach(({ name, n }, i) => {
      const c = SUBSTITUTION_CASES[name];
      const [inX, inU] = got[i] as number[];
      expect(midpointSum(c.fx, c.a, c.b, n), `${name}, ${n}`).toBeCloseTo(inX, 10);
      expect(midpointSum(c.fu, c.ua, c.ub, n), `${name}, ${n}`).toBeCloseTo(inU, 10);
    });
    const exact = values([
      { name: "the integrals", value: "[math.sin(2.25), math.e - 1, math.log(5) / 2]" },
    ])[0] as number[];
    SUBSTITUTION_NAMES.forEach((name, i) => {
      const c = SUBSTITUTION_CASES[name];
      expect(c.exact, name).toBeCloseTo(exact[i], 12);
      expect(Math.abs(midpointSum(c.fx, c.a, c.b, 64) - c.exact), name).toBeLessThan(1e-3);
      expect(Math.abs(midpointSum(c.fu, c.ua, c.ub, 64) - c.exact), name).toBeLessThan(1e-3);
    });
  });
});

describe.runIf(hasPython)("the partial sums visual", () => {
  it("adds up the terms as Python does, and names each sum rightly", () => {
    const cases = SERIES_NAMES.flatMap((name) => SERIES_COUNTS.map((count) => ({ name, count })));
    const got = values(
      cases.map(({ name, count }) => {
        const c = SERIES_CASES[name];
        return {
          name: `${name}, ${count}`,
          value: `(lambda total: [total.append(total[-1] + (lambda n: ${c.python})(n)) for n in range(${c.first}, ${c.first + count})] and total[-1])([0])`,
        };
      }),
    );
    cases.forEach(({ name, count }, i) => {
      expect(partialSums(name, count).at(-1), `${name}, ${count}`).toBeCloseTo(got[i] as number, 12);
    });
    const limits = values([{ name: "the sums", value: "[math.pi ** 2 / 6, 1.0, math.log(2), math.e]" }])[0] as number[];
    const named = SERIES_NAMES.filter((name) => SERIES_CASES[name].limit !== null);
    named.forEach((name, i) => expect(SERIES_CASES[name].limit, name).toBeCloseTo(limits[i], 12));
    for (const name of named) {
      const gap = (n: number) => Math.abs(SERIES_CASES[name].limit! - partialSums(name, n).at(-1)!);
      expect(gap(1000), name).toBeLessThan(gap(10));
    }
    expect(partialSums("1/n", 1000).at(-1)).toBeGreaterThan(7);
  });
});

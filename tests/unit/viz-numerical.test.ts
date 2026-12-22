import { describe, expect, it } from "vitest";
import { NM_PY } from "@/content/numerical";
import {
  answerOf,
  BF16,
  cond2,
  decodeFloat,
  digitsRight,
  FP16,
  FP32,
  type Format,
  harmonicSums,
  LEAN_NAMES,
  leanView,
  ODE_END,
  pivotSteps,
  pullExact,
  PULLS,
  REWRITE_NAMES,
  REWRITES,
  rewriteView,
  roundBits,
  SCALE_MOST,
  scaledGradients,
  smallestNormal,
  SOLVERS,
  SOLVER_STEPS,
  solverErrors,
  STEP_SIZES,
  STEPPERS,
  stepPath,
  store,
  SUM_MOST,
  SYSTEM_NAMES,
  systemOf,
  TINY,
  TINY_VALUES,
  tinyView,
} from "@/lib/viz/numerical";
import { hasPython, runPython } from "./support/python";

/**
 * The visuals of Numerical methods and floating point against Python: every
 * float, sum, elimination, solver step and curve they show is worked out
 * again with the helpers the bank's checks use (NM_PY in
 * content/numerical.ts), by a different road where there is one: exact
 * Fractions, the machine's own conversion to fp16 and fp32, series and
 * fifty-digit decimals for the true values, and tiny steps for a curve.
 */

/** Runs one Python expression after NM_PY, and returns its value as JSON. */
function python<T>(value: string, more = ""): T {
  const [result] = runPython([{ code: NM_PY + more, value }]);
  expect(result.value, JSON.stringify(result.value).slice(0, 400)).toMatchObject({ ok: true });
  return (result.value as { json: T }).json;
}

/** Whether two numbers agree to about `digits` significant digits. */
function near(a: number, b: number, what = "", digits = 12) {
  expect(Math.abs(a - b), `${what}: ${a} against ${b}`).toBeLessThanOrEqual(
    10 ** -digits * Math.max(Math.abs(a), Math.abs(b)),
  );
}

describe.runIf(hasPython)("an eight-bit float", () => {
  it("reads every one of its 256 patterns as Python does", () => {
    const got = python<(string | number)[][]>(
      `[[repr(float(val(bits, ${TINY.eb}, ${TINY.fb}))), bits >> 7, bits >> 3 & 15, bits & 7] for bits in range(256)]`,
    );
    got.forEach(([value, sign, E, fraction], bits) => {
      const at = tinyView(bits);
      expect([at.sign, at.E, at.fraction], `bits ${bits}`).toEqual([sign, E, fraction]);
      const wanted = value === "nan" ? NaN : value === "inf" ? Infinity : value === "-inf" ? -Infinity : Number(value);
      expect(at.value + 0, `bits ${bits}`).toBe(wanted + 0);
    });
  });

  it("shows the gap up to the next value in size", () => {
    for (let bits = 0; bits + 1 < TINY_VALUES.length; bits++) {
      expect(tinyView(bits).gap, `bits ${bits}`).toBe(TINY_VALUES[bits + 1] - TINY_VALUES[bits]);
    }
    expect(tinyView(0x78).gap).toBeNull();
    expect(decodeFloat(0x79, TINY).kind).toBe("NaN");
  });

  it("stores numbers in fp16, bf16 and fp32 as the machine and exact Fractions do", () => {
    const xs = [
      ...Array.from({ length: 60 }, (_, i) => (i % 2 ? -1 : 1) * 10 ** (i / 6 - 7) * (1 + ((i * 37) % 101) / 101)),
      1 + 2 ** -11,
      1 + 3 * 2 ** -11,
      65519,
      65520,
      2 ** -25,
      1.5 * 2 ** -24,
      2 ** 24 + 1,
      1e39,
      1e-46,
    ];
    const formats: [Format, string][] = [
      [FP16, "keep(x, 5, 10)"],
      [BF16, "b16(x)"],
      [FP32, "keep(x, 8, 23)"],
    ];
    for (const [format, how] of formats) {
      const got = python<string[]>(`[repr(float(${how})) for x in ${JSON.stringify(xs)}]`);
      got.forEach((value, i) =>
        expect(store(xs[i], format), `${xs[i]} by ${how}`).toBe(
          value.endsWith("inf") ? Math.sign(xs[i]) * Infinity : Number(value),
        ),
      );
    }
    expect(python<boolean>(`all(keep(x, 5, 10) == f16(x) for x in ${JSON.stringify(xs)})`)).toBe(true);
    for (const x of xs.filter((v) => Math.abs(v) < 1e38 && Math.abs(v) > 1e-37))
      expect(store(x, FP32)).toBe(Math.fround(x));
    const bits = python<number[]>(`[float(rnd(x, 5)) for x in ${JSON.stringify(xs)}]`);
    xs.forEach((x, i) => expect(roundBits(x, 5)).toBe(bits[i]));
  });
});

describe.runIf(hasPython)("a formula and its rewrite", () => {
  const TRUTH = `
def cosine(x):  # (1 - cos x) / x**2 as a series
    x, term, total = F(x), F(1, 2), F(0)
    for k in range(1, 30):
        total += term
        term *= -x * x / ((2 * k + 1) * (2 * k + 2))
    return total
def grow(x):  # e**x - 1 as a series
    x, term, total = F(x), F(x), F(0)
    for k in range(2, 60):
        total += term
        term *= x / k
    return total
def high(g):
    with localcontext() as c:
        c.prec = 60
        return F(g())
TRUTHS = [
    lambda x: high(lambda: (Decimal(x) + 1).sqrt() - Decimal(x).sqrt()),
    cosine,
    grow,
    lambda x: high(lambda: Decimal(x) - (Decimal(x) ** 2 - 1).sqrt()),
]
`;
  it("gives both values Python gives, and the rewrite is right to the last digits", () => {
    REWRITE_NAMES.forEach((name, which) => {
      const rule = REWRITES[name];
      const steps = Array.from({ length: rule.most }, (_, i) => i + 1);
      const xs = steps.map((k) => String(rule.x(k)));
      const got = python<[number, number, number][]>(
        `[[(lambda x: ${rule.python[0]})(x), (lambda x: ${rule.python[1]})(x), float(TRUTHS[${which}](x))] for x in map(float, ${JSON.stringify(xs)})]`,
        TRUTH,
      );
      steps.forEach((k, i) => {
        const at = rewriteView(name, k);
        const [plain, stable, truth] = got[i];
        const where = `${name} at step ${k}`;
        near(at.stable, truth, where, 14);
        near(at.stable, stable, where, 15);
        // Python's own cosine and exponential may end in another last bit, which the subtraction shows.
        expect(Math.abs(digitsRight(plain, truth) - at.digits), where).toBeLessThan(1);
      });
      // What the lesson says: the first formula ends with no digit right.
      expect(rewriteView(name, rule.most).digits, name).toBe(0);
    });
  });
});

describe.runIf(hasPython)("a long sum in fp32", () => {
  it("adds up as Python's own fp32 does, in all three ways", () => {
    const got = python<number[][]>(
      `sums(${SUM_MOST})`,
      `
def sums(most):
    pack = struct.Struct("<f")
    r = lambda x: pack.unpack(pack.pack(x))[0]
    xs = [r(1 / i) for i in range(1, 2 ** most + 1)]
    row = s = c = 0.0
    out = []
    for i, x in enumerate(xs, 1):
        row = r(row + x)
        y = r(x - c)
        t = r(s + y)
        c = r(r(t - s) - y)
        s = t
        if i & (i - 1) == 0:
            level = xs[:i]
            while len(level) > 1:
                level = [r(a + b) for a, b in zip(level[::2], level[1::2])]
            out.append([i, math.fsum(xs[:i]), row, level[0], s])
    return out
`,
    );
    const rows = harmonicSums();
    expect(rows).toHaveLength(got.length);
    rows.forEach((at, i) => {
      const [n, truth, row, pairs, kahan] = got[i];
      expect(at.n).toBe(n);
      near(at.truth, truth, `the truth for ${n}`, 12);
      expect(at.sums, `for ${n} terms`).toEqual({ "In a row": row, Pairwise: pairs, Kahan: kahan });
    });
    // What the visual's words say: in a row the error grows, and the other two hardly move.
    const last = rows[rows.length - 1];
    const off = (way: keyof typeof last.sums) => Math.abs(last.sums[way] - last.truth) / last.truth;
    expect(off("In a row")).toBeGreaterThan(1e-5);
    expect(off("Pairwise")).toBeLessThan(5e-7);
    expect(off("Kahan")).toBeLessThan(1.2e-7);
  });
});

describe.runIf(hasPython)("two lines that lean together", () => {
  it("crosses where Python solves the system, with the same condition number", () => {
    const at = [-0.1, -0.05, 0, 0.04, 0.1];
    LEAN_NAMES.forEach((name) => {
      const { d } = leanView(name, 0);
      const got = python<{ kappa: number; points: number[][] }>(
        `{"kappa": cond([[1, 1], [1, 1 + F("${d}")]]), "points": [[float(v) for v in (lambda y: [2 - y, y])((F("${d}") + F(e)) / F("${d}"))] for e in ${JSON.stringify(at.map(String))}]}`,
      );
      at.forEach((e, i) => {
        const view = leanView(name, e);
        near(view.kappa, got.kappa, name, 9);
        near(view.x, got.points[i][0], name);
        near(view.y, got.points[i][1], name);
        expect(view.x + (1 + d) * view.y, name).toBeCloseTo(2 + d + e, 12);
        // The theorem beside it: the change out is at most κ times the change in.
        expect(view.out).toBeLessThanOrEqual(view.kappa * view.into + 1e-12);
      });
    });
    near(cond2(3, 0, 0, -6), 2);
  });
});

describe.runIf(hasPython)("gradients under a loss scale", () => {
  it("stores each one as the machine's own fp16 does", () => {
    for (let s = 0; s <= SCALE_MOST; s++) {
      const rows = scaledGradients(s);
      const got = python<string[]>(`[repr(f16(g * 2.0 ** ${s})) for g in ${JSON.stringify(rows.map((r) => r.g))}]`);
      rows.forEach((row, i) => {
        expect(row.stored, `${row.g} at 2^${s}`).toBe(got[i] === "inf" ? Infinity : Number(got[i]));
        const fate =
          got[i] === "inf"
            ? "overflow"
            : row.stored === 0
              ? "lost"
              : row.stored < smallestNormal(FP16)
                ? "few bits"
                : "kept";
        expect(row.fate).toBe(fate);
      });
    }
    // Some scales keep them all without overflow, as the visual asks the reader to find.
    const good = Array.from({ length: SCALE_MOST + 1 }, (_, s) => s).filter((s) =>
      scaledGradients(s).every((r) => r.fate === "kept"),
    );
    expect(good.length).toBeGreaterThan(0);
    expect(good.length).toBeLessThan(SCALE_MOST);
  });
});

describe.runIf(hasPython)("elimination in a few digits", () => {
  it("takes the steps that exact Fractions take, rounded at each one", () => {
    const cases = [2, 3, 4, 5, 6, 7, 8].flatMap((d) =>
      [1, 2, 3, 4, 5, 6, 7, 8, 9].flatMap((k) => [false, true].map((swap) => ({ d, k, swap }))),
    );
    const got = python<number[][]>(
      `[[float(v) for v in ge([[F(1, 10 ** k), 1], [1, 1]], [1, 2], d, bool(s))] for d, k, s in ${JSON.stringify(cases.map((c) => [c.d, c.k, c.swap ? 1 : 0]))}]`,
    );
    cases.forEach(({ d, k, swap }, i) => {
      const at = pivotSteps(k, d, swap);
      const where = `ε = 10^-${k}, ${d} digits, ${swap ? "exchanged" : "as given"}`;
      expect(at.x, where).toBeCloseTo(got[i][0], 11);
      expect(at.y, where).toBeCloseTo(got[i][1], 11);
      // With the rows exchanged the answer is right to the digits kept.
      if (swap) expect(Math.abs(at.x - at.truth.x), where).toBeLessThanOrEqual(2 * 10 ** (1 - d) + 1e-12);
    });
  });
});

describe.runIf(hasPython)("four solvers on one system", () => {
  it("makes the same errors as Python, step by step", () => {
    const got = python<Record<string, number[][]>>(
      `{name: race(A, x) for name, A, x in json.loads('${JSON.stringify(SYSTEM_NAMES.map((n) => [n, systemOf(n), answerOf(n)]))}')}`,
      `
import json
def race(A, truth):
    n = len(A)
    times = lambda v: [math.fsum(a * c for a, c in zip(row, v) if a) for row in A]
    d2 = lambda u, v: math.fsum(a * c for a, c in zip(u, v))
    b = times(truth)
    size = lambda x: math.sqrt(math.fsum((p - q) ** 2 for p, q in zip(x, truth)) / d2(truth, truth))
    D = [A[i][i] for i in range(n)]
    out = []
    # Jacobi as x + D^-1 (b - Ax).
    x = [0.0] * n
    errors = [size(x)]
    for _ in range(${SOLVER_STEPS}):
        x = [v + (c - w) / p for v, c, w, p in zip(x, b, times(x), D)]
        errors.append(size(x))
    out.append(errors)
    # Gauss-Seidel by solving with the lower triangle.
    x = [0.0] * n
    errors = [size(x)]
    for _ in range(${SOLVER_STEPS}):
        r = [c - w for c, w in zip(b, times(x))]
        z = []
        for i in range(n):
            z.append((r[i] - math.fsum(A[i][j] * z[j] for j in range(i))) / D[i])
        x = [v + w for v, w in zip(x, z)]
        errors.append(size(x))
    out.append(errors)
    # Conjugate gradients, plain and with the diagonal, as two-term steps on the scaled system.
    for M in ([1.0] * n, D):
        S = [1 / math.sqrt(m) for m in M]
        x, r, p, rho = [0.0] * n, [s * c for s, c in zip(S, b)], [0.0] * n, 1.0
        errors = [size(x)]
        for k in range(${SOLVER_STEPS}):
            new = d2(r, r)
            p = [v + (new / rho if k else 0) * w for v, w in zip(r, p)]
            q = [s * c for s, c in zip(S, times([s * v for s, v in zip(S, p)]))]
            al = new / d2(p, q)
            x = [v + al * s * w for v, s, w in zip(x, S, p)]
            r = [v - al * w for v, w in zip(r, q)]
            rho = new
            errors.append(size(x))
        out.append(errors)
    # Plain conjugate gradients once more, by the book and adding from left to right as the visual does.
    def add(vs):
        total = 0.0
        for v in vs:
            total += v
        return total
    along = lambda u, v: add(a * c for a, c in zip(u, v))
    b = [along(row, truth) for row in A]
    x, r, p = [0.0] * n, b, b
    rho = along(r, r)
    errors = [size(x)]
    for _ in range(${SOLVER_STEPS}):
        q = [along(row, p) for row in A]
        al = rho / along(p, q)
        x = [v + al * w for v, w in zip(x, p)]
        r = [v - al * w for v, w in zip(r, q)]
        new = along(r, r)
        p = [v + new / rho * w for v, w in zip(r, p)]
        rho = new
        errors.append(size(x))
    out.append(errors)
    return out
`,
    );
    for (const name of SYSTEM_NAMES) {
      SOLVERS.forEach((solver, i) => {
        const mine = solverErrors(name, solver);
        // Rounding slowly spoils the directions of conjugate gradients, most on a badly scaled system, so
        // after some 25 steps the order of the additions shows there. From then on the order is the same.
        const spoilt = solver === "Conjugate gradients" && name === "Badly scaled";
        mine.forEach((v, k) => {
          const wanted = got[name][spoilt && k > 25 ? SOLVERS.length : i][k];
          // Below about 1e-9 what is left is rounding.
          if (wanted > 1e-9) near(v, wanted, `${solver} on ${name}, step ${k}`, 5);
          else expect(v).toBeLessThan(1e-8);
        });
      });
    }
    // What the visual's words say of each system.
    const to = (name: (typeof SYSTEM_NAMES)[number], solver: (typeof SOLVERS)[number]) => {
      const done = solverErrors(name, solver, 400).findIndex((v) => v <= 1e-6);
      return done < 0 ? Infinity : done;
    };
    expect(SOLVERS.every((s) => to("Strong diagonal", s) <= 40)).toBe(true);
    expect(solverErrors("Weak diagonal", "Preconditioned")[20]).toBeCloseTo(
      solverErrors("Weak diagonal", "Conjugate gradients")[20],
      9,
    );
    expect(to("Weak diagonal", "Jacobi")).toBeGreaterThan(5 * to("Weak diagonal", "Conjugate gradients"));
    expect(to("Badly scaled", "Conjugate gradients")).toBeGreaterThan(to("Weak diagonal", "Conjugate gradients"));
    expect(to("Badly scaled", "Preconditioned")).toBeLessThan(to("Weak diagonal", "Conjugate gradients") + 5);
  });
});

describe.runIf(hasPython)("three ways to step an equation", () => {
  it("lands where Python lands, beside the exact curve", () => {
    const cases = PULLS.flatMap((pull) => STEP_SIZES.map((h) => ({ pull, h })));
    const got = python<number[][][]>(
      `[[[float(rule(lambda t, y: -L * (y - math.cos(t)), 0.0, 0.0, h, n)) for rule in (euler, rk4, ieuler)] for n in (1, 2, round(${ODE_END} / h))] for L, h in ${JSON.stringify(cases.map((c) => [c.pull, c.h]))}]`,
    );
    cases.forEach(({ pull, h }, c) => {
      STEPPERS.forEach((way, w) => {
        const { points, worst } = stepPath(way, pull, h);
        [1, 2, points.length - 1].forEach((n, i) =>
          near(points[n].y, got[c][i][w], `${way}, λ = ${pull}, h = ${h}, step ${n}`, 7),
        );
        // Euler blows up past hλ = 2, Runge–Kutta past about 2.785, and implicit Euler never does.
        const limit = way === "Euler" ? 2 : way === "Runge–Kutta 4" ? 2.785 : Infinity;
        expect(worst > 5, `${way}, λ = ${pull}, h = ${h}`).toBe(h * pull > limit);
      });
    });
    const curve = python<number[][]>(
      `[[float(rk4(lambda t, y: -L * (y - math.cos(t)), 0.0, 0.0, T / 2000, 2000)) for T in (0.3, 1.7, 4.0)] for L in ${JSON.stringify(PULLS)}]`,
    );
    PULLS.forEach((pull, i) =>
      [0.3, 1.7, 4].forEach((t, j) => near(pullExact(pull, t), curve[i][j], `λ = ${pull} at ${t}`, 8)),
    );
  });
});

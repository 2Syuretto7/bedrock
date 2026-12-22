import { describe, expect, it } from "vitest";
import { OPT_PY } from "@/content/optimisation";
import {
  ADAPTIVE_METHODS,
  ADAPTIVE_START,
  ADAPTIVE_STRETCHES,
  adaptivePath,
  CHORD_NAMES,
  chordAt,
  DUAL_NAMES,
  dualAt,
  MOMENTUM_METHODS,
  MOMENTUM_VALLEY,
  momentumFactor,
  momentumPath,
  RATE_FUNCTIONS,
  RATE_NAMES,
  RATE_STEPS,
  noiseFloor,
  rateBound,
  RACE_FUNCTION_NAMES,
  RACE_FUNCTIONS,
  RACE_METHODS,
  RACE_STEPS,
  race,
  rateErrors,
  PENALTIES,
  SCHEDULE_STEPS,
  scheduledErrors,
  scheduledRate,
  SCHEDULES,
  SHRINK_WEIGHTS,
  shrunk,
  TWO_WEIGHT_NAMES,
  TWO_WEIGHT_STARTS,
  twoWeightPath,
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

describe.runIf(hasPython)("momentum down a valley", () => {
  it("visits the points each method visits when run on the function itself", () => {
    for (const method of MOMENTUM_METHODS)
      for (const [eta, beta] of [
        [0.05, 0.9],
        [0.12, 0.35],
        [0.16, 0.6],
      ]) {
        const got = python<[number, number][]>(
          `[heavy(lambda x, y: (x * x + 16 * y * y) / 2, [${MOMENTUM_VALLEY.start}], "${eta}", "${method === "Descent" ? 0 : beta}", k, ${method === "Nesterov" ? "True" : "False"}) for k in range(9)]`,
        );
        momentumPath(method, eta, beta, 8).forEach((point, k) => point.forEach((v, i) => close(v, got[k][i], 6)));
      }
  });

  it("gives the size of the largest root of each recurrence, real or not", () => {
    const cases = MOMENTUM_METHODS.flatMap((method, m) =>
      [0.02, 0.06, 0.1, 0.16, 0.2].flatMap((eta) =>
        [0, 0.35, 0.6, 0.95].flatMap((beta) => [1, 16].map((lambda) => ({ method, m, eta, beta, lambda }))),
      ),
    );
    const got = python<[number, boolean][]>(
      `[roots(m, e, b, l) for m, e, b, l in ${JSON.stringify(cases.map((c) => [c.m, c.eta, c.beta, c.lambda]))}]`,
      `
import cmath
def roots(m, eta, beta, lam):
    c = 1 - eta * lam
    a, b = [(c, 0), (1 + beta - eta * lam, beta), (c * (1 + beta), c * beta)][m]
    s = cmath.sqrt(a * a - 4 * b)
    return [max(abs((a + s) / 2), abs((a - s) / 2)), abs(s.imag) > 1e-6]
`,
    );
    cases.forEach((c, k) => {
      const at = momentumFactor(c.method, c.eta, c.beta, c.lambda);
      close(at.factor, got[k][0], 6);
      expect(at.swings, JSON.stringify(c)).toBe(got[k][1]);
    });
  });
});

describe.runIf(hasPython)("noisy descent under a schedule", () => {
  it("gives the exact mean squared error, summed over every step's noise, and each schedule's rate", () => {
    SCHEDULES.forEach((name, n) => {
      for (const [peak, batch] of [
        [0.5, 1],
        [0.05, 16],
        [1, 4],
      ]) {
        const [rates, errors] = python<[number[], number[]]>(
          `run(${n}, ${peak}, ${batch})`,
          `
def run(n, peak, batch):
    T, W = ${SCHEDULE_STEPS}, 20
    wave = lambda done: peak * math.cos(math.pi * done / 2) ** 2
    rate = [lambda k: peak, lambda k: peak / 5 ** (k // 50), lambda k: wave(k / T), lambda k: peak / (1 + peak * k), lambda k: peak * k / W if k < W else wave((k - W) / (T - W))][n]
    etas = [rate(k) for k in range(T)]
    errors = []
    for k in range(T + 1):
        kept, total = 1.0, 0.0
        for eta in reversed(etas[:k]):
            total += (eta * kept) ** 2 / batch
            kept *= 1 - eta
        errors.append(100 * kept ** 2 + total)
    return [etas, errors]
`,
        );
        rates.forEach((eta, k) => close(scheduledRate(name, peak, k), eta));
        scheduledErrors(name, peak, batch).forEach((e, k) => close(e, errors[k], 7));
      }
    });
  });

  it("settles on its floor at a constant rate", () => {
    for (const peak of [0.1, 0.5, 1]) close(scheduledErrors("Constant", peak, 4)[SCHEDULE_STEPS], noiseFloor(peak, 4));
  });
});

describe.runIf(hasPython)("adaptive steps on a stretched valley", () => {
  it("visits the points each method's own rule gives, working from all the gradients so far", () => {
    const cases = ADAPTIVE_METHODS.flatMap((method, m) =>
      ADAPTIVE_STRETCHES.flatMap((stretch) => [0.01, 0.15, 0.6].map((eta) => ({ method, m, stretch, eta }))),
    ).filter(({ method, stretch, eta }) => method !== "Descent" || eta * stretch <= 2);
    const got = python<[number, number][][]>(
      `[run(m, stretch, eta) for m, stretch, eta in ${JSON.stringify(cases.map((c) => [c.m, c.stretch, c.eta]))}]`,
      `
def step(m, gs, eta):
    if m == 0:
        return eta * gs[-1]
    return [adagrad, lambda gs, eta: rmsprop(gs, eta, 0.9), adam][m - 1](gs, eta)[-1]
def run(m, stretch, eta):
    point, past, out_ = [${ADAPTIVE_START}], [[], []], [[${ADAPTIVE_START}]]
    for _ in range(20):
        for i, c in enumerate([stretch, 1]):
            past[i].append(c * point[i])
        point = [p - step(m, gs, eta) for p, gs in zip(point, past)]
        out_.append(point)
    return out_
`,
    );
    cases.forEach(({ method, stretch, eta }, n) =>
      adaptivePath(method, stretch, eta, 20).forEach((point, k) => point.forEach((v, i) => close(v, got[n][k][i], 7))),
    );
  });

  it("takes the same path however the valley is stretched, for every method but descent", () => {
    for (const method of ADAPTIVE_METHODS.slice(1)) {
      const [round, narrow] = [1, 100].map((stretch) => adaptivePath(method, stretch, 0.1, 30));
      round.forEach(([x, y], k) => {
        close(x, narrow[k][0], 7);
        close(y, narrow[k][1], 7);
      });
    }
  });
});

describe.runIf(hasPython)("descent, BFGS and Newton with one line search", () => {
  it("gives the errors and step lengths each method's own rule gives, with derivatives by differences", () => {
    const cases = RACE_FUNCTION_NAMES.flatMap((name, n) => RACE_METHODS.map((method, m) => ({ name, n, method, m })));
    const got = python<[number, number][][]>(
      `[run(n, m) for n, m in ${JSON.stringify(cases.map((c) => [c.n, c.m]))}]`,
      `
fs = [lambda x, y: 12.625 * x * x + 24.75 * x * y + 12.625 * y * y,
      lambda x, y: math.exp(x + 3 * y - 0.1) + math.exp(x - 3 * y - 0.1) + math.exp(-x - 0.1)]
def slopes(f, p, h=1e-3):
    five = lambda g: (g(-2 * h) - 8 * g(-h) + 8 * g(h) - g(2 * h)) / (12 * h)
    return [five(lambda e: f(p[0] + e, p[1])), five(lambda e: f(p[0], p[1] + e))]
def run(n, m):
    f, p = fs[n], ${JSON.stringify(RACE_FUNCTION_NAMES.map((name) => RACE_FUNCTIONS[name].start))}[n]
    best = [0.0, f(-math.log(2) / 2, 0)][n]
    C, out_ = [[1.0, 0.0], [0.0, 1.0]], [[f(*p) - best, 0]]
    while len(out_) <= ${RACE_STEPS} and out_[-1][0] > 1e-13:
        g = slopes(f, p)
        if m == 2:
            rows = [slopes(lambda x, y: slopes(f, [x, y])[i], p) for i in (0, 1)]
            (a, b), (c, e) = rows
            det_ = a * e - b * c
            step = [-(e * g[0] - b * g[1]) / det_, -(a * g[1] - c * g[0]) / det_]
        else:
            step = [-sum(r * v for r, v in zip(row, g)) for row in (C if m == 1 else [[1, 0], [0, 1]])]
        t, slope = 1.0, g[0] * step[0] + g[1] * step[1]
        while f(p[0] + t * step[0], p[1] + t * step[1]) > f(*p) + 0.1 * t * slope:
            t /= 2
        s = [t * v for v in step]
        q_ = [p[0] + s[0], p[1] + s[1]]
        y = [b - a for a, b in zip(g, slopes(f, q_))]
        r = 1 / (s[0] * y[0] + s[1] * y[1])
        A = [[(i == j) - r * s[i] * y[j] for j in (0, 1)] for i in (0, 1)]
        C = [[sum(A[i][k] * C[k][l] * A[j][l] for k in (0, 1) for l in (0, 1)) + r * s[i] * s[j] for j in (0, 1)] for i in (0, 1)]
        p = q_
        out_.append([f(*p) - best, t])
        if out_[-1][0] < 1e-9:
            break
    return out_
`,
    );
    cases.forEach(({ name, method }, k) => {
      const run = race(name, method);
      got[k].forEach(([error, t], i) => {
        close(run[i].error, error, 7);
        expect(run[i].t, `${method} on ${name}, step ${i}`).toBe(t);
      });
      if (method !== "Descent") expect(run.at(-1)!.error).toBeLessThan(1e-12);
    });
  });
});

describe.runIf(hasPython)("a Lagrangian and its dual", () => {
  it("gives the least point of the Lagrangian, the optimal value and the best dual value", () => {
    const prices = [0, 0.3, 0.8, 2, 3.5];
    const got = python<{ rows: [number, number][]; primal: number; best: number }[]>(
      `[look(f) for f in [lambda x: (x - 3) ** 2 / 2, lambda x: (x + 1) ** 2 / 2, lambda x: (x * x - 4) ** 2 / 8 - x / 2]]`,
      `
def lowest(L, lo, hi):
    xs = [lo + (hi - lo) * i / 2000 for i in range(2001)]
    for _ in range(4):
        x = min(xs, key=L)
        w = (xs[1] - xs[0]) * 2
        xs = [min(hi, max(lo, x - w + w * i / 100)) for i in range(201)]
    x = min(xs, key=L)
    return x, L(x)
def look(f):
    dual = lambda l: lowest(lambda x: f(x) + l * (x - 1), -6, 6)
    return {"rows": [list(dual(l)) for l in ${JSON.stringify(prices)}], "primal": lowest(f, -6, 1)[1], "best": max(dual(l / 10)[1] for l in range(41))}
`,
    );
    DUAL_NAMES.forEach((name, n) => {
      prices.forEach((price, k) => {
        const at = dualAt(name, price);
        close(at.x, got[n].rows[k][0], 4);
        close(at.dual, got[n].rows[k][1], 8);
        close(at.primal, got[n].primal, 8);
        close(at.best, got[n].best, 8);
        expect(at.dual).toBeLessThanOrEqual(at.primal + 1e-9);
      });
    });
    expect(DUAL_NAMES.map((name) => dualAt(name, 0).primal - dualAt(name, 0).best > 1e-6)).toEqual([
      false,
      false,
      true,
    ]);
  });
});

describe.runIf(hasPython)("how two penalties shrink", () => {
  it("gives the minimiser of each penalised problem, found from the sign of its slope", () => {
    const prices = [0, 0.4, 1, 1.5, 3, 5];
    const got = python<number[][][]>(
      `[[[zero(lambda w: (w - z) + l * pull(w)) for l in ${JSON.stringify(prices)}] for z in ${JSON.stringify(SHRINK_WEIGHTS)}] for pull in (lambda w: w, sgn)]`,
    );
    PENALTIES.forEach((penalty, i) =>
      SHRINK_WEIGHTS.forEach((z, j) => prices.forEach((price, k) => close(shrunk(penalty, z, price), got[i][j][k], 8))),
    );
  });
});

describe.runIf(hasPython)("the landscape of a network with two weights", () => {
  it("visits the points of descent, with the loss and the Hessian's largest eigenvalue at each", () => {
    const rates = [0.1, 0.4, 0.8];
    const cases = TWO_WEIGHT_NAMES.flatMap((name) => rates.map((eta) => ({ name, eta })));
    const got = python<[number, number, number, number][][]>(
      `[run(*start, eta) for start, eta in ${JSON.stringify(cases.map((c) => [TWO_WEIGHT_STARTS[c.name], c.eta]))}]`,
      `
f = lambda a, b: (a * b - 1) ** 2 / 2
def run(a, b, eta, h=1e-3):
    out_ = []
    for _ in range(25):
        faa = (f(a + h, b) - 2 * f(a, b) + f(a - h, b)) / h ** 2
        fbb = (f(a, b + h) - 2 * f(a, b) + f(a, b - h)) / h ** 2
        fab = (f(a + h, b + h) - f(a + h, b - h) - f(a - h, b + h) + f(a - h, b - h)) / (4 * h * h)
        top = max(faa * math.cos(t) ** 2 + fbb * math.sin(t) ** 2 + 2 * fab * math.cos(t) * math.sin(t) for t in (i * math.pi / 3600 for i in range(3600)))
        out_.append([a, b, f(a, b), top])
        a, b = a - eta * (f(a + h, b) - f(a - h, b)) / (2 * h), b - eta * (f(a, b + h) - f(a, b - h)) / (2 * h)
    return out_
`,
    );
    cases.forEach(({ name, eta }, n) =>
      twoWeightPath(name, eta, 24).forEach(({ point, loss, sharpness }, k) => {
        const [a, b, value, top] = got[n][k];
        // Once a path has run away its numbers mean nothing but that it has.
        if (Math.abs(a) > 20 || Math.abs(b) > 20) return expect(loss, `${name} at ${eta}`).toBeGreaterThan(1000);
        close(point[0], a, 5);
        close(point[1], b, 5);
        close(loss, value, 5);
        expect(Math.abs(sharpness - top) / Math.max(1, top), `${name} at ${eta}, step ${k}`).toBeLessThan(1e-4);
      }),
    );
  });
});

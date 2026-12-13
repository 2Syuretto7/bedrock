import { describe, expect, it } from "vitest";
import { MV_PY } from "@/content/multivariable";
import {
  AD_FUNCTIONS,
  AD_MODES,
  AD_NAMES,
  adPasses,
  alongPath,
  ANGLES,
  chainAt,
  COMP_GRAPH_NAMES,
  COMP_GRAPHS,
  CONSTRAINED,
  CONSTRAINED_NAMES,
  constrainedAngles,
  constrainedAt,
  CRITICAL_FUNCTIONS,
  CRITICAL_NAMES,
  criticalAt,
  DESCENT_START,
  DESCENT_STEPS,
  descentAt,
  descentPath,
  gradientAt,
  graphGradient,
  graphSteps,
  jacobianZoom,
  leastSquaresAt,
  levelCurve,
  LSQ_PROBLEMS,
  PATH_NAMES,
  PATHS,
  PLANE_MAP_NAMES,
  PLANE_MAPS,
  POLAR_RADII,
  POLAR_RINGS,
  POLAR_SECTORS,
  polarCells,
  PROBLEM_NAMES,
  quadraticAt,
  SQUARE_SIZES,
  squareEdge,
  SURFACE_NAMES,
  SURFACES,
  TIMES,
  VALLEY_NAMES,
  VALLEYS,
} from "@/lib/viz/multivariable";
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

describe.runIf(hasPython)("the Jacobian visual", () => {
  it("shows the Jacobian, its determinant and the gap from the linear map that Python finds", () => {
    const points = [
      [1, 0.5],
      [0.5, 1],
      [-0.5, 0.5],
      [1, -1],
    ];
    for (const name of PLANE_MAP_NAMES) {
      const m = PLANE_MAPS[name];
      const cases = points.flatMap(([x, y]) => SQUARE_SIZES.map((size) => ({ x, y, size })));
      const json = python<[number[][], number, number][]>(
        `[(lambda j: [j, det(j), max(math.hypot(*[float(u - v - r[0] * h1 - r[1] * h2) for u, v, r in zip(g(x + h1, y + h2), g(x, y), j)]) for h1, h2 in e)])(jac(g, [x, y])) for g in [${m.python}] for (x, y, e) in ${JSON.stringify(cases.map((c) => [c.x, c.y, squareEdge(c.size)]))}]`,
      );
      cases.forEach(({ x, y, size }, i) => {
        const at = jacobianZoom(name, x, y, size);
        const [j, det, gap] = json[i];
        for (const r of [0, 1]) for (const c of [0, 1]) close(at.j[r][c], j[r][c]);
        close(at.det, det);
        close(at.gap, gap);
        close(at.ratio, gap / size);
      });
    }
  });
});

describe.runIf(hasPython)("the chain rule visual", () => {
  it("shows the point, velocity, gradient and rate along each path that Python's differences find", () => {
    for (const surface of SURFACE_NAMES) {
      for (const path of PATH_NAMES) {
        const json = python<[number[], number[], number[], number, number][]>(
          `[(lambda p: [p(t), [d(lambda s: p(s)[0], [t], 0), d(lambda s: p(s)[1], [t], 0)], grad(f, p(t)), f(*p(t)), d(lambda s: f(*p(s)), [t], 0)])(${PATHS[path].python}) for f in [${SURFACES[surface].python}] for t in ${JSON.stringify(TIMES)}]`,
        );
        TIMES.forEach((t, i) => {
          const at = chainAt(surface, path, t);
          const [point, velocity, grad, value, rate] = json[i];
          for (const k of [0, 1]) {
            close(at.point[k], point[k]);
            close(at.velocity[k], velocity[k]);
            close(at.grad[k], grad[k]);
          }
          close(at.value, value);
          close(alongPath(surface, path)(t), value);
          close(at.rate, rate);
          close(at.terms[0] + at.terms[1], rate);
        });
      }
    }
  });
});

describe.runIf(hasPython)("the Hessian visual", () => {
  it("shows the gradient, Hessian, eigenvalues and verdict at each critical point that Python finds", () => {
    for (const name of CRITICAL_NAMES) {
      const c = CRITICAL_FUNCTIONS[name];
      const json = python<[number[], number[][], number[], number, number[]][]>(
        `[(lambda h: [grad(f, p), h, eig2(h), det(h), [f(p[0] + u, p[1] + v) - f(*p) - (h[0][0] * u * u + 2 * h[0][1] * u * v + h[1][1] * v * v) / 2 for u, v in [[F(1, 10), F(-1, 5)], [F(-3, 10), F(1, 10)]]]])(hess(f, p)) for f in [${c.python}] for p in ${JSON.stringify(c.critical)}]`,
      );
      c.critical.forEach((point, k) => {
        const at = criticalAt(name, k);
        const [grad, h, eigen, det, rest] = json[k];
        close(at.grad[0], grad[0]);
        close(at.grad[1], grad[1]);
        expect(grad).toEqual([0, 0]);
        for (const r of [0, 1]) for (const s of [0, 1]) close(at.hessian[r][s], h[r][s]);
        close(at.eigen[0], eigen[0]);
        close(at.eigen[1], eigen[1]);
        close(at.det, det);
        const kind = det < 0 ? "saddle" : det === 0 ? "inconclusive" : h[0][0] > 0 ? "minimum" : "maximum";
        expect(at.kind, `${name} at ${point}`).toBe(kind);
        // The quadratic misses f by the third-order terms alone, as Python's differences say.
        const q = quadraticAt(name, k);
        [
          [0.1, -0.2],
          [-0.3, 0.1],
        ].forEach(([u, v], j) => close(c.f(point[0] + u, point[1] + v) - q(point[0] + u, point[1] + v), rest[j]));
      });
    }
  });
});

describe.runIf(hasPython)("the least squares visual", () => {
  it("shows the residual, error, gradient and minimiser that Python finds", () => {
    const steps = [-2, -1.5, -1, -0.5, 0, 0.5, 1, 1.5, 2];
    const points = steps.flatMap((x) => steps.map((y) => [x, y]));
    for (const name of PROBLEM_NAMES) {
      const { a, b } = LSQ_PROBLEMS[name];
      const json = python<[[number[], number, number[]][], number[]]>(
        `(lambda A, b: [[(lambda f, p: [[sum(r * v for r, v in zip(row, p)) - c for row, c in zip(A, b)], f(*p), grad(f, p)])(lambda x, y: sum((r[0] * x + r[1] * y - c) ** 2 for r, c in zip(A, b)), p) for p in ${JSON.stringify(points)}], solve(mul(T(A), A), mv(T(A), b))])(${JSON.stringify(a)}, ${JSON.stringify(b)})`,
      );
      const [rows, best] = json;
      points.forEach(([x, y], i) => {
        const at = leastSquaresAt(name, x, y);
        const [residual, error, grad] = rows[i];
        residual.forEach((r, k) => close(at.residual[k], r));
        close(at.error, error);
        close(at.grad[0], grad[0]);
        close(at.grad[1], grad[1]);
        close(at.best[0], best[0]);
        close(at.best[1], best[1]);
      });
    }
  });
});

describe.runIf(hasPython)("the backpropagation visual", () => {
  it("fills in the values and ends with the gradient that Python's differences find", () => {
    for (const name of COMP_GRAPH_NAMES) {
      const g = COMP_GRAPHS[name];
      const args = g.names.join(", ");
      const output = g.nodes[g.nodes.length - 1].python;
      const json = python<[number[], number[]]>(
        `(lambda p: [[float(e) for e in [${g.nodes.map((n) => `(lambda ${args}: ${n.python})(*p)`).join(", ")}]], [float(v) for v in grad(lambda ${args}: ${output}, p)]])(${JSON.stringify(g.inputs)})`,
      );
      const [values, gradient] = json;
      const steps = graphSteps(name);
      const last = steps[steps.length - 1];
      last.values.forEach((v, k) => close(v as number, values[k]));
      graphGradient(name).forEach((v, k) => close(v, gradient[k]));
      expect(last.adjoints[g.nodes.length - 1]).toBe(1);
      // One step for the inputs, one for each other node forward, one for the seed, one for each edge backward.
      const edges = g.nodes.reduce((t, n) => t + n.args.length, 0);
      const inner = g.nodes.filter((n) => n.op !== "input").length;
      expect(steps.length).toBe(1 + inner + 1 + edges);
    }
  });
});

describe.runIf(hasPython)("the automatic differentiation visual", () => {
  it("fills the Jacobian Python's differences find, a column a forward pass and a row a reverse pass", () => {
    for (const name of AD_NAMES) {
      const f = AD_FUNCTIONS[name];
      const jacobian = python<number[][]>(`jac(${f.python}, ${JSON.stringify(f.point)})`);
      const shown = f.jacobian(f.point);
      jacobian.forEach((row, i) => row.forEach((v, k) => close(shown[i][k], v)));
      for (const mode of AD_MODES) {
        const passes = adPasses(name, mode);
        expect(passes.length).toBe(1 + (mode === "Forward" ? f.inputs.length : f.outputs.length));
        expect(passes[0].known.flat().some(Boolean)).toBe(false);
        expect(passes[passes.length - 1].known.flat().every(Boolean)).toBe(true);
        passes.slice(1).forEach((pass, k) => {
          const expected = mode === "Forward" ? jacobian.map((r) => r[k]) : jacobian[k];
          pass.result?.forEach((v, i) => close(v, expected[i]));
        });
      }
    }
  });
});

describe.runIf(hasPython)("the descent visual", () => {
  it("takes the steps Python takes, with the eigenvalues and factors that decide where they go", () => {
    const rates = [0.01, 0.05, 0.1, 0.15, 0.18, 0.2, 0.21, 0.22];
    for (const name of VALLEY_NAMES) {
      const h = VALLEYS[name].h;
      const json = python<[number[][][], number[], number[]]>(
        `(lambda h: [[__import__('functools').reduce(lambda path, _: path + [[path[-1][0] - eta * (h[0][0] * path[-1][0] + h[0][1] * path[-1][1]), path[-1][1] - eta * (h[1][0] * path[-1][0] + h[1][1] * path[-1][1])]], range(${DESCENT_STEPS}), [${JSON.stringify(DESCENT_START)}]) for eta in ${JSON.stringify(rates)}], eig2(h), [d(lambda x, y: (h[0][0] * x * x + 2 * h[0][1] * x * y + h[1][1] * y * y) / 2, ${JSON.stringify(DESCENT_START)}, i) for i in range(2)]])(${JSON.stringify(h)})`,
      );
      const [paths, eigen, gradient] = json;
      rates.forEach((eta, k) => {
        const at = descentAt(name, eta, DESCENT_STEPS);
        at.path.forEach(([x, y], i) => {
          expect(x, `${name} at ${eta}, step ${i}`).toBe(paths[k][i][0]);
          expect(y, `${name} at ${eta}, step ${i}`).toBe(paths[k][i][1]);
        });
        close(at.eigen[0], eigen[0]);
        close(at.eigen[1], eigen[1]);
        close(at.factors[0], 1 - eta * eigen[0]);
        close(at.factors[1], 1 - eta * eigen[1]);
        // The verdict agrees with where the steps went: a rate above 2/λmax runs away, one below closes in.
        const end = Math.hypot(...at.point);
        if (at.verdict === "diverges") expect(end).toBeGreaterThan(Math.hypot(...DESCENT_START));
        if (at.verdict === "creeps" || at.verdict === "zigzags") expect(end).toBeLessThan(Math.hypot(...DESCENT_START));
      });
      // The first step goes against the gradient Python's differences find.
      const step = descentPath(name, 0.01, 1)[1];
      close((DESCENT_START[0] - step[0]) / 0.01, gradient[0]);
      close((DESCENT_START[1] - step[1]) / 0.01, gradient[1]);
    }
  });
});

describe.runIf(hasPython)("the constrained optimisation visual", () => {
  it("shows the gradients and the rate round the circle that Python finds, and parallel gradients at the extremes", () => {
    for (const name of CONSTRAINED_NAMES) {
      const problem = CONSTRAINED[name];
      const angles = constrainedAngles(name);
      const json = python<[number, number[], number][]>(
        `[[f(math.cos(t), math.sin(t)), grad(f, [math.cos(t), math.sin(t)]), along(f, [math.cos(t), math.sin(t)], [-math.sin(t), math.cos(t)])] for f in [${problem.python}] for t in [math.radians(a) for a in ${JSON.stringify(angles)}]]`,
      );
      angles.forEach((degrees, i) => {
        const at = constrainedAt(name, degrees);
        const [value, g, rate] = json[i];
        close(at.value, value);
        close(at.gradF[0], g[0]);
        close(at.gradF[1], g[1]);
        close(at.rate, rate);
      });
      // Python's own search round the circle finds the largest and smallest values at the points marked.
      const [top, bottom] = python<[number, number]>(
        `(lambda f: (lambda v: [max(v), min(v)])([f(math.cos(2 * math.pi * k / 72000), math.sin(2 * math.pi * k / 72000)) for k in range(72000)]))(${problem.python})`,
      );
      for (const c of problem.critical) {
        const at = constrainedAt(name, c.degrees);
        expect(at.kind).toBe(c.kind);
        close(at.rate, 0);
        // Parallel: ∇f is λ∇g.
        close(at.gradF[0], at.lambda * at.gradG[0]);
        close(at.gradF[1], at.lambda * at.gradG[1]);
        close(at.value, c.kind === "maximum" ? top : bottom, 6);
      }
    }
  });
});

describe.runIf(hasPython)("the polar coordinates visual", () => {
  it("adds up the cells and the Gaussian as Python does, and its exact value is Python's integral", () => {
    const cases = POLAR_RADII.flatMap((radius) =>
      POLAR_RINGS.flatMap((rings) => POLAR_SECTORS.map((sectors) => [radius, rings, sectors] as const)),
    );
    // One run of Python for every choice, since starting it for each is slow on a busy machine.
    const results = python<Array<[number, number, number]>>(
      `[(lambda R, n, m: [sum(m * math.exp(-((i + 0.5) * R / n) ** 2) * ((i + 0.5) * R / n) * (R / n) * (2 * math.pi / m) for i in range(n)), sum((((i + 1) * R / n) ** 2 - (i * R / n) ** 2) / 2 * (2 * math.pi / m) * m for i in range(n)), 2 * math.pi * romberg(lambda r: math.exp(-r * r) * r, 0, R, 10)])(*c) for c in ${JSON.stringify(cases)}]`,
    );
    cases.forEach(([radius, rings, sectors], k) => {
      const at = polarCells(radius, rings, sectors);
      const [sum, area, exact] = results[k];
      close(at.sum, sum);
      close(at.exact, exact);
      // The cells fill the disc, and each has area r Δr Δθ at its middle radius.
      const cells = at.cells.reduce((t, c) => t + ((c.outer ** 2 - c.inner ** 2) / 2) * at.dt, 0);
      close(cells, area);
      close(area, Math.PI * radius * radius);
      close(at.cellArea, at.rule);
    });
  });
});

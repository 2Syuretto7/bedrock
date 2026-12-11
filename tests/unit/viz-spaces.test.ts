import { describe, expect, it } from "vitest";
import { type Q, qPython } from "@/lib/viz/linear";
import {
  ANGLES,
  BASES,
  BASIS_NAMES,
  BASIS_POINTS,
  BASIS_VECTORS,
  bestLine,
  CLOUD_NAMES,
  CLOUDS,
  COMPLETE,
  COMPLETE_NAMES,
  completeSolution,
  covariance,
  DATA_NAMES,
  DATASETS,
  EIGEN_MATRICES,
  EIGEN_NAMES,
  eigenAt,
  eigenvalues2,
  FOUR,
  FOUR_NAMES,
  fourSubspaces,
  GS_NAMES,
  GS_PAIRS,
  gramSchmidt2,
  HADAMARD,
  inBasis,
  independence,
  LAYERS,
  lowRank,
  MAP_IN_BASIS_NAMES,
  MAPS_IN_BASIS,
  PALETTE,
  PALETTE_NAMES,
  type PaletteName,
  POWER_NAMES,
  POWERS,
  powerSteps,
  qNum,
  quadraticForm,
  rowNullSplit,
  SPLIT_NAMES,
  SPLIT_POINTS,
  SPLIT_XS,
  SPLITS,
  squaredError,
  SUBSET_NAMES,
  SUBSET_SCALARS,
  subspaceTest,
  SVD_MATRICES,
  SVD_NAMES,
  svd2,
  varianceAlong,
} from "@/lib/viz/spaces";
import { hasPython, runPython } from "./support/python";

/**
 * The visuals of Linear algebra II against Python's own exact fractions
 * and its statistics module: the subspace test, independence and the four
 * subspaces by Gauss–Jordan worked afresh, the complete solution, a basis
 * and a map in it, the split into row and null space, the best line,
 * Gram–Schmidt, eigenvalues, powers, quadratic forms, the SVD, the
 * low-rank picture and the covariance of each cloud.
 */

/** Python's own Gauss–Jordan, special solutions and a few helpers, all in exact fractions. */
const TOOLS = String.raw`
from fractions import Fraction as F
import math, itertools, statistics
def rref(a):
    m = [[F(x) for x in r] for r in a]
    piv = []
    r = 0
    for c in range(len(m[0])):
        p = next((i for i in range(r, len(m)) if m[i][c] != 0), None)
        if p is None:
            continue
        m[r], m[p] = m[p], m[r]
        m[r] = [x / m[r][c] for x in m[r]]
        for i in range(len(m)):
            if i != r and m[i][c] != 0:
                m[i] = [x - m[i][c] * y for x, y in zip(m[i], m[r])]
        piv.append(c)
        r += 1
        if r == len(m):
            break
    return m, piv
def null(a):
    m, piv = rref(a)
    n = len(a[0])
    out = []
    for f in [c for c in range(n) if c not in piv]:
        x = [F(0)] * n
        x[f] = F(1)
        for i, p in enumerate(piv):
            x[p] = -m[i][f]
        out.append(x)
    return out
def mv(a, x): return [sum(F(p) * q for p, q in zip(r, x)) for r in a]
def mul(a, b): return [[sum(F(x) * y for x, y in zip(r, c)) for c in zip(*b)] for r in a]
def T(a): return [list(c) for c in zip(*a)]
def inv2(m):
    d = F(m[0][0] * m[1][1] - m[0][1] * m[1][0])
    return [[m[1][1] / d, -m[0][1] / d], [-m[1][0] / d, m[0][0] / d]]
def text(x):
    if isinstance(x, (list, tuple)):
        return [text(y) for y in x]
    return str(F(x))
`;

const rows = (m: readonly (readonly Q[])[]) => m.map((r) => r.map(qPython));
const vec = (v: readonly Q[]) => v.map(qPython);

/** Runs one Python expression after the tools, and returns its value as JSON. */
function python<T>(value: string): T {
  const [result] = runPython([{ code: TOOLS, value }]);
  expect(result.value).toMatchObject({ ok: true });
  return (result.value as { json: T }).json;
}

describe.runIf(hasPython)("the subspace test visual", () => {
  it("finds 0, u + v and cu in each set or not, as Python's own tests of the sets do", () => {
    const tests: Record<string, string> = {
      "The line y = 2x": "lambda x, y: y == 2 * x",
      "The line y = 2x + 1": "lambda x, y: y == 2 * x + 1",
      "Both axes": "lambda x, y: x == 0 or y == 0",
      "The upper half": "lambda x, y: y >= 0",
      "Only the origin": "lambda x, y: x == 0 and y == 0",
      "The whole plane": "lambda x, y: True",
    };
    const cases = SUBSET_NAMES.flatMap((name) => SUBSET_SCALARS.map((c) => ({ name, c, t: subspaceTest(name, c) })));
    const json = python<[boolean, number[], number[], boolean, boolean][]>(
      `[[has(0, 0), s, k, has(*s), has(*k)] for (has, u, v, c) in [${cases
        .map(({ name, c, t }) => `(${tests[name]}, ${JSON.stringify(t.u)}, ${JSON.stringify(t.v)}, ${c})`)
        .join(", ")}] for s in [[u[0] + v[0], u[1] + v[1]]] for k in [[c * u[0], c * u[1]]]]`,
    );
    cases.forEach(({ t }, i) => {
      const [zero, sum, scaled, sumIn, scaledIn] = json[i];
      expect([t.zero, t.sum, t.scaled, t.sumIn, t.scaledIn]).toEqual([zero, sum, scaled, sumIn, scaledIn]);
    });
  });
});

describe.runIf(hasPython)("the independence visual", () => {
  it("finds the pivots and a relation for every choice of vectors, as Python's elimination does", () => {
    const choices: PaletteName[][] = [];
    for (let mask = 1; mask < 1 << PALETTE_NAMES.length; mask++) {
      choices.push(PALETTE_NAMES.filter((_, i) => mask & (1 << i)));
    }
    const json = python<[number[], string[] | null][]>(
      `[[rref(a)[1], text(null(a)[0]) if null(a) else None] for a in [T(cols) for cols in ${JSON.stringify(
        choices.map((names) => names.map((n) => PALETTE[n])),
      )}]]`,
    );
    choices.forEach((names, i) => {
      const { pivots, relation } = independence(names);
      expect(pivots, names.join("")).toEqual(json[i][0]);
      expect(relation ? vec(relation) : null, names.join("")).toEqual(json[i][1]);
    });
  });
});

describe.runIf(hasPython)("the four subspaces visual", () => {
  for (const name of FOUR_NAMES) {
    it(`finds the rank and the bases of "${name}" as Python does`, () => {
      const a = FOUR[name];
      const [rank, pivots, r, nullBasis, leftNull, zeros] = python<
        [number, number[], string[][], string[][], string[][], boolean]
      >(
        `(lambda a: [len(rref(a)[1]), rref(a)[1], text(rref(a)[0]), text(null(a)), text(null(T(a))), all(x == 0 for v in null(a) for x in mv(a, v)) and all(x == 0 for v in null(T(a)) for x in mv(T(a), v))])(${JSON.stringify(a)})`,
      );
      const four = fourSubspaces(a);
      expect(four.rank).toBe(rank);
      expect(four.pivots).toEqual(pivots);
      expect(rows(four.r)).toEqual(r);
      expect(rows(four.null)).toEqual(nullBasis);
      expect(rows(four.leftNull)).toEqual(leftNull);
      expect(four.rank + four.null.length).toBe(four.n);
      expect(four.rank + four.leftNull.length).toBe(four.m);
      expect(zeros).toBe(true);
    });
  }
});

describe.runIf(hasPython)("the complete solution visual", () => {
  for (const name of COMPLETE_NAMES) {
    it(`solves "${name}" as Python's elimination does, or finds no solution when Python does`, () => {
      const augmented = COMPLETE[name];
      const [solvable, particular, special] = python<[boolean, string[] | null, string[][]]>(
        `(lambda m: (lambda a, b: [len(rref(a)[1]) == len(rref(m)[1]), text(next((x for x in [[sum((rref(m)[0][i][-1] for i, p in enumerate(rref(m)[1]) if p == c), F(0)) for c in range(len(a[0]))]] if mv(a, x) == [F(v) for v in b]), None)) if len(rref(a)[1]) == len(rref(m)[1]) else None, text(null(a))])([r[:-1] for r in m], [r[-1] for r in m]))(${JSON.stringify(augmented)})`,
      );
      const result = completeSolution(augmented);
      expect(result.particular !== null).toBe(solvable);
      expect(result.particular ? vec(result.particular) : null).toEqual(particular);
      expect(rows(result.special)).toEqual(special);
    });
  }
});

describe.runIf(hasPython)("the basis visual", () => {
  it("gives the coordinates of each vector and the matrix of each map in each basis, as Python's fractions do", () => {
    const cases = BASIS_NAMES.flatMap((basis) =>
      BASIS_VECTORS.flatMap((point) => MAP_IN_BASIS_NAMES.map((map) => ({ basis, point, map }))),
    );
    const json = python<[string[], string[][]][]>(
      `[(lambda m: [text(mv(inv2(m), v)), text(mul(mul(inv2(m), a), m))])(T(b)) for (b, v, a) in ${JSON.stringify(
        cases.map(({ basis, point, map }) => [BASES[basis], BASIS_POINTS[point], MAPS_IN_BASIS[map]]),
      )}]`,
    );
    cases.forEach(({ basis, point, map }, i) => {
      const { coords, similar } = inBasis(basis, BASIS_POINTS[point], MAPS_IN_BASIS[map]);
      expect(vec(coords), `${basis}, ${point}`).toEqual(json[i][0]);
      expect(rows(similar), `${basis}, ${map}`).toEqual(json[i][1]);
    });
  });
});

describe.runIf(hasPython)("the row and null space visual", () => {
  it("splits each x into a part along the rows and a part A sends to 0, as Python's projection does", () => {
    const cases = SPLIT_NAMES.flatMap((name) => SPLIT_POINTS.map((point) => ({ a: SPLITS[name], x: SPLIT_XS[point] })));
    const json = python<[string[], string[], string[], string[]][]>(
      `[(lambda r: (lambda p: [text(p), text([F(xi) - pi for xi, pi in zip(x, p)]), text(mv(a, x)), text(mv(a, [F(xi) - pi for xi, pi in zip(x, p)]))])([F(sum(ri * xi for ri, xi in zip(r, x)), sum(ri * ri for ri in r)) * ri for ri in r]))(a[0] if any(a[0]) else a[1]) for (a, x) in ${JSON.stringify(
        cases.map(({ a, x }) => [a, x]),
      )}]`,
    );
    cases.forEach(({ a, x }, i) => {
      const split = rowNullSplit(a, x);
      expect(vec(split.rowPart)).toEqual(json[i][0]);
      expect(vec(split.nullPart)).toEqual(json[i][1]);
      expect(vec(split.ax)).toEqual(json[i][2]);
      expect(vec(split.arow)).toEqual(json[i][2]);
      expect(vec(split.anull)).toEqual(json[i][3]);
      expect(qPython(split.across)).toBe("0");
    });
  });
});

describe.runIf(hasPython)("the least squares visual", () => {
  for (const name of DATA_NAMES) {
    it(`fits "${name}" as Python's normal equations do, and measures any line's error as Python does`, () => {
      const points = DATASETS[name];
      const lines = [
        [0, 1],
        [-1.5, 2.5],
        [2, -0.5],
      ];
      const [c, d, error, errors] = python<[string, string, string, number[]]>(
        `(lambda pts: (lambda a, b: (lambda x: [str(x[0]), str(x[1]), str(sum((y - x[0] - x[1] * t) ** 2 for t, y in pts)), [round(sum((y - c - d * t) ** 2 for t, y in pts), 9) for c, d in ${JSON.stringify(lines)}]])(mv(inv2(mul(T(a), a)), mv(T(a), b))))([[1, t] for t, y in pts], [y for t, y in pts]))(${JSON.stringify(points)})`,
      );
      const best = bestLine(points);
      expect([qPython(best.c), qPython(best.d), qPython(best.error)]).toEqual([c, d, error]);
      lines.forEach(([lc, ld], i) => expect(squaredError(points, lc, ld)).toBeCloseTo(errors[i], 9));
    });
  }
});

describe.runIf(hasPython)("the Gram–Schmidt visual", () => {
  for (const name of GS_NAMES) {
    it(`orthogonalises "${name}" as Python's fractions do`, () => {
      const [a1, a2] = GS_PAIRS[name];
      const [along, b2, r11, r12, r22] = python<[string, string[], string, string, string]>(
        `(lambda a1, a2: (lambda k: (lambda b2: [str(k), text(b2), str(F(a1[0] ** 2 + a1[1] ** 2)), str(F((a1[0] * a2[0] + a1[1] * a2[1]) ** 2, a1[0] ** 2 + a1[1] ** 2)), str(b2[0] ** 2 + b2[1] ** 2)])([a2[0] - k * a1[0], a2[1] - k * a1[1]]))(F(a1[0] * a2[0] + a1[1] * a2[1], a1[0] ** 2 + a1[1] ** 2)))(${JSON.stringify(a1)}, ${JSON.stringify(a2)})`,
      );
      const gs = gramSchmidt2(a1, a2);
      expect(qPython(gs.along)).toBe(along);
      expect(vec(gs.b2)).toEqual(b2);
      expect(qPython(gs.check)).toBe("0");
      expect([qPython(gs.r11Squared), qPython(gs.r12Squared), qPython(gs.r22Squared)]).toEqual([r11, r12, r22]);
    });
  }
});

describe.runIf(hasPython)("the eigenvector visual", () => {
  it("finds each matrix's real eigenvalues, and the angles where Ax lies along x, as Python does", () => {
    const json = python<[number[], [number, boolean, number | null][]][]>(
      `[(lambda tr, det: [sorted({round((tr + s * math.sqrt(tr * tr - 4 * det)) / 2, 9) for s in (1, -1)}, reverse=True) if tr * tr - 4 * det >= 0 else [], [[deg, along, round(lam, 6) if along else None] for deg in ${JSON.stringify(ANGLES)} for x in [(math.cos(math.radians(deg)), math.sin(math.radians(deg)))] for ax in [(m[0][0] * x[0] + m[0][1] * x[1], m[1][0] * x[0] + m[1][1] * x[1])] for along in [abs(x[0] * ax[1] - x[1] * ax[0]) < 1e-9] for lam in [ax[0] * x[0] + ax[1] * x[1]]]])(m[0][0] + m[1][1], m[0][0] * m[1][1] - m[0][1] * m[1][0]) for m in ${JSON.stringify(
        EIGEN_NAMES.map((name) => EIGEN_MATRICES[name]),
      )}]`,
    );
    EIGEN_NAMES.forEach((name, i) => {
      const m = EIGEN_MATRICES[name];
      const [values, angles] = json[i];
      expect(eigenvalues2(m).length, name).toBe(values.length);
      eigenvalues2(m).forEach((v, k) => expect(v).toBeCloseTo(values[k], 9));
      for (const [deg, along, lambda] of angles) {
        const at = eigenAt(m, deg);
        expect(at.along, `${name} at ${deg}`).toBe(along);
        if (lambda === null) expect(at.lambda).toBeNull();
        else expect(at.lambda!).toBeCloseTo(lambda, 6);
      }
    });
  });
});

describe.runIf(hasPython)("the powers visual", () => {
  for (const name of POWER_NAMES) {
    it(`steps "${name}" as Python's fractions do`, () => {
      const { a, start } = POWERS[name];
      const steps = 12;
      const json = python<string[][]>(
        `(lambda a, u: [text(u)] + [text(u := mv(a, u)) for _ in range(${steps - 1})])(${JSON.stringify(
          a.map((r) => r.map((x) => qPython(x))),
        ).replace(/"([^"]+)"/g, 'F("$1")')}, ${JSON.stringify(vec(start)).replace(/"([^"]+)"/g, 'F("$1")')})`,
      );
      expect(powerSteps(a, start, steps).map(vec)).toEqual(json);
    });
  }
});

describe.runIf(hasPython)("the quadratic form visual", () => {
  it("finds the eigenvalues and the kind of every form the sliders reach, as Python does", () => {
    const range = [-3, -2, -1, 0, 1, 2, 3];
    const cases = range.flatMap((a) => range.flatMap((b) => range.map((c) => [a, b, c])));
    const json = python<[number, number, string, number[]][]>(
      `[(lambda l1, l2: [l1, l2, "positive definite" if l2 > 1e-12 else "negative definite" if l1 < -1e-12 else "indefinite" if l1 > 1e-12 and l2 < -1e-12 else "positive semidefinite" if l1 > 1e-12 else "negative semidefinite" if l2 < -1e-12 else "zero", [b * x[0] + c * x[1] - l1 * x[1] for x in [(1, 0), (0, 1)]]])((a + c) / 2 + math.hypot((a - c) / 2, b), (a + c) / 2 - math.hypot((a - c) / 2, b)) for a, b, c in ${JSON.stringify(cases)}]`,
    );
    cases.forEach(([a, b, c], i) => {
      const f = quadraticForm(a, b, c);
      const [l1, l2, kind] = json[i];
      expect(f.l1, `${a}, ${b}, ${c}`).toBeCloseTo(l1, 9);
      expect(f.l2, `${a}, ${b}, ${c}`).toBeCloseTo(l2, 9);
      expect(f.kind, `${a}, ${b}, ${c}`).toBe(kind);
      // v₁ is a unit eigenvector for l₁: Sv₁ = l₁v₁.
      const [x, y] = f.v1;
      expect(Math.hypot(x, y)).toBeCloseTo(1, 9);
      expect(a * x + b * y).toBeCloseTo(l1 * x, 9);
      expect(b * x + c * y).toBeCloseTo(l1 * y, 9);
    });
  });
});

describe.runIf(hasPython)("the SVD visual", () => {
  for (const name of SVD_NAMES) {
    it(`factors "${name}" so that Python finds Avᵢ = σᵢuᵢ with both pairs orthonormal`, () => {
      const m = SVD_MATRICES[name];
      const { sigma1, sigma2, v1, v2, u1, u2 } = svd2(m);
      const [values, residual, orthonormal] = python<[number[], number, number]>(
        `(lambda a, s, v, u: [sorted([math.sqrt(max(0, ((a[0][0] ** 2 + a[1][0] ** 2 + a[0][1] ** 2 + a[1][1] ** 2) + k * math.sqrt((a[0][0] ** 2 + a[1][0] ** 2 - a[0][1] ** 2 - a[1][1] ** 2) ** 2 + 4 * (a[0][0] * a[0][1] + a[1][0] * a[1][1]) ** 2)) / 2)) for k in (1, -1)], reverse=True), max(abs(sum(a[r][c] * v[i][c] for c in range(2)) - s[i] * u[i][r]) for i in range(2) for r in range(2)), max(abs(sum(p * q for p, q in zip(x[i], x[j])) - (i == j)) for x in (u, v) for i in range(2) for j in range(2))])(${JSON.stringify(m)}, ${JSON.stringify([sigma1, sigma2])}, ${JSON.stringify([v1, v2])}, ${JSON.stringify([u1, u2])})`,
      );
      expect(sigma1).toBeCloseTo(values[0], 9);
      expect(sigma2).toBeCloseTo(values[1], 9);
      expect(residual).toBeLessThan(1e-9);
      expect(orthonormal).toBeLessThan(1e-9);
    });
  }
});

describe.runIf(hasPython)("the low-rank picture visual", () => {
  it("builds the picture from its layers, and gives each truncation's error, as Python does", () => {
    const json = python<[boolean, [string[][], string][]]>(
      `(lambda h, layers: [all(sum(h[i][k] * h[j][k] for k in range(8)) == (8 if i == j else 0) for i in range(8) for j in range(8)), [(lambda full, part: [[[str(x) for x in r] for r in part], str(sum((x - y) ** 2 for fr, pr in zip(full, part) for x, y in zip(fr, pr)))])([[sum(F(s, 8) * h[ui][i] * h[vi][j] for s, ui, vi in layers) for j in range(8)] for i in range(8)], [[sum(F(s, 8) * h[ui][i] * h[vi][j] for s, ui, vi in layers[:k]) for j in range(8)] for i in range(8)]) for k in range(len(layers) + 1)]])(${JSON.stringify(HADAMARD)}, ${JSON.stringify(LAYERS.map((l) => [l.sigma, l.u, l.v]))})`,
    );
    const [orthogonal, truncations] = json;
    expect(orthogonal).toBe(true);
    truncations.forEach(([picture, error], k) => {
      const low = lowRank(k);
      expect(low.picture.map((r) => r.map((x) => String(x)))).toEqual(picture);
      expect(low.dropped).toBe(Number(error));
      expect(low.kept + low.dropped).toBe(low.total);
    });
  });
});

describe.runIf(hasPython)("the principal components visual", () => {
  for (const name of CLOUD_NAMES) {
    it(`finds the mean and covariance of "${name}" as Python's statistics module does, and the variance along each direction`, () => {
      const points = CLOUDS[name];
      const degrees = Array.from({ length: 36 }, (_, k) => k * 5);
      const [mean, c, along] = python<[string[], number[][], number[]]>(
        `(lambda xs, ys: [[str(statistics.mean(xs)), str(statistics.mean(ys))], [[statistics.covariance(xs, xs), statistics.covariance(xs, ys)], [statistics.covariance(ys, xs), statistics.covariance(ys, ys)]], [float(statistics.variance([x * math.cos(math.radians(d)) + y * math.sin(math.radians(d)) for x, y in zip(xs, ys)])) for d in ${JSON.stringify(degrees)}]])([F(x) for x, y in ${JSON.stringify(points)}], [F(y) for x, y in ${JSON.stringify(points)}])`,
      );
      const cov = covariance(points);
      expect(vec(cov.mean)).toEqual(mean);
      cov.c.forEach((r, i) => r.forEach((x, j) => expect(qNum(x)).toBeCloseTo(c[i][j], 12)));
      degrees.forEach((d, i) => expect(varianceAlong(cov.c, d)).toBeCloseTo(along[i], 9));
    });
  }
});

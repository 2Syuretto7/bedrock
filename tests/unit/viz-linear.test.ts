import { describe, expect, it } from "vitest";
import {
  affineText,
  angleDegrees,
  apply,
  combine,
  det2,
  dot,
  eliminate,
  inverse2,
  lengthText,
  LU_MATRICES,
  LU_NAMES,
  luSteps,
  MAP_NAMES,
  MAP_POINTS,
  MAPS,
  type Mat2,
  multiply,
  outcome,
  POINTS,
  type Q,
  qPython,
  SCALARS,
  SYSTEM_NAMES,
  SYSTEMS,
  toRows,
  VECTOR_NAMES,
  VECTORS,
  ELEMENTARY_A,
  ELIMINATION_STEPS,
  entryTerms,
  GAUSS_JORDAN,
  GAUSS_JORDAN_NAMES,
  gaussJordan,
  identity,
  isSymmetric,
  isZero as isZeroQ,
  matmul,
  parseVec,
  PRODUCT_NAMES,
  PRODUCTS,
  productCost,
  project,
  PROJECT_ONTO,
  PROJECTED,
  ROW_STEP_NAMES,
  ROW_STEPS,
  stepMatrix,
  TRANSPOSE_NAMES,
  TRANSPOSES,
  transposeOf,
} from "@/lib/viz/linear";
import { hasPython, runPython } from "./support/python";

/**
 * The visuals of Linear algebra I against Python's own arithmetic and its
 * exact fractions: combinations, lengths, dot products and angles; a
 * matrix times a vector; every elimination step and what it ends in; the
 * determinant and inverse of every matrix the sliders reach; and L times U.
 */

const F = "from fractions import Fraction as F\nimport math\n";
const rowsPython = (rows: Q[][]) =>
  `[${rows.map((r) => `[${r.map((x) => `F("${qPython(x)}")`).join(", ")}]`).join(", ")}]`;

describe.runIf(hasPython)("the vector visual", () => {
  const cases = VECTOR_NAMES.flatMap((un) =>
    VECTOR_NAMES.flatMap((vn) =>
      SCALARS.flatMap((a) => SCALARS.map((b) => ({ u: VECTORS[un], v: VECTORS[vn], a, b }))),
    ),
  );

  it("combines, measures and compares vectors as Python does", () => {
    const [result] = runPython([
      {
        code: F,
        value: `[[[a * u[0] + b * v[0], a * u[1] + b * v[1]], u[0] * v[0] + u[1] * v[1], math.isqrt(w[0] ** 2 + w[1] ** 2) ** 2 == w[0] ** 2 + w[1] ** 2, round(math.sqrt(w[0] ** 2 + w[1] ** 2), 3), None if 0 in (math.hypot(*u), math.hypot(*v)) else round(math.degrees(math.acos(max(-1, min(1, (u[0] * v[0] + u[1] * v[1]) / (math.hypot(*u) * math.hypot(*v)))))), 1)] for (u, v, a, b) in ${JSON.stringify(cases.map((c) => [c.u, c.v, c.a, c.b]))} for w in [[a * u[0] + b * v[0], a * u[1] + b * v[1]]]]`,
      },
    ]);
    expect(result.value).toMatchObject({ ok: true });
    const json = (result.value as { json: [number[], number, boolean, number, number | null][] }).json;
    cases.forEach(({ u, v, a, b }, i) => {
      const [w, d, whole, size, angle] = json[i];
      const mine = combine(a, u, b, v);
      expect([...mine]).toEqual(w);
      expect(dot(u, v)).toBe(d);
      expect(lengthText(mine)).toBe(whole ? String(size) : `√${dot(mine, mine)} ≈ ${size.toFixed(3)}`);
      expect(angleDegrees(u, v)).toBe(angle);
    });
  });
});

describe.runIf(hasPython)("the matrix map visual", () => {
  it("takes each point where Python's matrix product does", () => {
    const cases = MAP_NAMES.flatMap((name) => MAP_POINTS.map((point) => ({ m: MAPS[name].m, x: POINTS[point] })));
    const [result] = runPython([
      {
        code: "",
        value: `[[sum(m[i][k] * x[k] for k in range(2)) for i in range(2)] for (m, x) in ${JSON.stringify(cases.map((c) => [c.m, c.x]))}]`,
      },
    ]);
    expect(result.value).toMatchObject({ ok: true });
    cases.forEach(({ m, x }, i) => expect([...apply(m, x)]).toEqual((result.value as { json: number[][] }).json[i]));
  });
});

describe.runIf(hasPython)("the elimination visual", () => {
  for (const name of SYSTEM_NAMES) {
    it(`works each step of "${name}" as Python's fractions do, and ends where Python does`, () => {
      const start = toRows(SYSTEMS[name]);
      const { steps, pivots } = eliminate(start);
      const result = outcome(steps.at(-1)!.rows, pivots);
      // Python applies each row operation afresh, and checks what the last matrix says against the system itself.
      const ops = steps
        .slice(1)
        .map(({ op }) =>
          op!.kind === "swap"
            ? `("swap", ${op!.a}, ${op!.b}, None)`
            : `("sub", ${op!.target}, ${op!.source}, F("${qPython(op!.factor)}"))`,
        );
      const check = `
rows = [[F(x) for x in r] for r in ${JSON.stringify(SYSTEMS[name])}]
seen = []
for kind, a, b, factor in [${ops.join(", ")}]:
    if kind == "swap":
        rows[a], rows[b] = rows[b], rows[a]
    else:
        rows[a] = [x - factor * y for x, y in zip(rows[a], rows[b])]
    seen.append([[str(x) for x in r] for r in rows])
A = [r[:-1] for r in ${JSON.stringify(SYSTEMS[name])}]
b = [r[-1] for r in ${JSON.stringify(SYSTEMS[name])}]
def rank(m):
    m = [list(map(F, r)) for r in m]
    rank = 0
    for c in range(len(m[0])):
        p = next((i for i in range(rank, len(m)) if m[i][c] != 0), None)
        if p is None:
            continue
        m[rank], m[p] = m[p], m[rank]
        for i in range(rank + 1, len(m)):
            f = m[i][c] / m[rank][c]
            m[i] = [x - f * y for x, y in zip(m[i], m[rank])]
        rank += 1
    return rank
ranks = [rank(A), rank([r + [v] for r, v in zip(A, b)])]
`;
      const valueOf =
        result.kind === "one"
          ? `[F("${result.values.map(qPython).join('"), F("')}")]`
          : result.kind === "many"
            ? `[[F("${result.values.map((v) => qPython(v.c)).join('"), F("')}")], [F("${result.values.map((v) => qPython(v.t)).join('"), F("')}")]]`
            : "None";
      const [ran] = runPython([
        {
          code: F + check,
          value: `[seen, ranks, ${
            result.kind === "none"
              ? "None"
              : result.kind === "one"
                ? `all(sum(a * x for a, x in zip(r, ${valueOf})) == v for r, v in zip(A, b))`
                : `all(sum(a * (c + t * s) for a, c, s in zip(r, ${valueOf}[0], ${valueOf}[1])) == v for r, v in zip(A, b) for t in range(-3, 4))`
          }]`,
        },
      ]);
      expect(ran.value).toMatchObject({ ok: true });
      const [seen, [rankA, rankAb], solves] = (ran.value as { json: [string[][][], number[], boolean | null] }).json;
      steps.slice(1).forEach((step, i) =>
        expect(
          step.rows.map((r) => r.map(qPython)),
          step.words,
        ).toEqual(seen[i]),
      );
      if (result.kind === "none") expect(rankA).toBeLessThan(rankAb);
      else {
        expect(rankA).toBe(rankAb);
        expect(rankA).toBe(result.kind === "one" ? 3 : 2);
        expect(solves).toBe(true);
      }
    });
  }

  it("names each kind of system rightly", () => {
    const kinds = SYSTEM_NAMES.map((name) => {
      const { steps, pivots } = eliminate(toRows(SYSTEMS[name]));
      return outcome(steps.at(-1)!.rows, pivots).kind;
    });
    expect(kinds).toEqual(["one", "one", "none", "many"]);
    const { steps, pivots } = eliminate(toRows(SYSTEMS["Infinitely many"]));
    const many = outcome(steps.at(-1)!.rows, pivots);
    expect(many.kind === "many" && many.values.map(affineText)).toEqual(["t", "3 − 2t", "t"]);
  });
});

describe.runIf(hasPython)("the determinant visual", () => {
  it("gives the determinant and inverse of every matrix the sliders reach as Python's fractions do", () => {
    const range = [-3, -2, -1, 0, 1, 2, 3];
    const all: Mat2[] = range.flatMap((a) =>
      range.flatMap((b) =>
        range.flatMap((c) =>
          range.map(
            (d) =>
              [
                [a, b],
                [c, d],
              ] as Mat2,
          ),
        ),
      ),
    );
    const [result] = runPython([
      {
        code: F,
        value: `[[a * d - b * c, None if a * d == b * c else [[str(F(d, a * d - b * c)), str(F(-b, a * d - b * c))], [str(F(-c, a * d - b * c)), str(F(a, a * d - b * c))]]] for ((a, b), (c, d)) in ${JSON.stringify(all)}]`,
      },
    ]);
    expect(result.value).toMatchObject({ ok: true });
    const json = (result.value as { json: [number, string[][] | null][] }).json;
    all.forEach((m, i) => {
      expect(det2(m)).toBe(json[i][0]);
      expect(inverse2(m)?.map((r) => r.map(qPython)) ?? null).toEqual(json[i][1]);
    });
  });
});

describe.runIf(hasPython)("the L and U visual", () => {
  for (const name of LU_NAMES) {
    it(`factors "${name}" so that Python finds L times U is A`, () => {
      const { l, u } = luSteps(LU_MATRICES[name]);
      const [result] = runPython([
        {
          code: F,
          value: `(lambda L, U: [[[str(sum(L[i][k] * U[k][j] for k in range(3))) for j in range(3)] for i in range(3)], all(L[i][i] == 1 and all(L[i][j] == 0 for j in range(i + 1, 3)) and all(U[i][j] == 0 for j in range(i)) for i in range(3))])(${rowsPython(l)}, ${rowsPython(u)})`,
        },
      ]);
      expect(result.value).toMatchObject({ ok: true });
      const [product, shaped] = (result.value as { json: [string[][], boolean] }).json;
      expect(product).toEqual(LU_MATRICES[name].map((r) => r.map(String)));
      expect(shaped).toBe(true);
      expect(multiply(l, u).map((r) => r.map(qPython))).toEqual(product);
    });
  }
});

describe.runIf(hasPython)("the newer Linear algebra visuals against Python", () => {
  const run = (code: string, value: string) => {
    const [result] = runPython([{ code: F + code, value }]);
    expect(result.value).toMatchObject({ ok: true });
    return (result.value as { json: unknown }).json;
  };
  const qs = (v: Q[]) => v.map(qPython);

  it("splits every v into its projection onto u and a part across, as Python's fractions do", () => {
    const cases = PROJECT_ONTO.flatMap((un) => PROJECTED.map((vn) => [parseVec(un), parseVec(vn)] as const));
    const json = run(
      "",
      `[[str(c), [str(c * x) for x in u], [str(y - c * x) for x, y in zip(u, v)], sum((y - c * x) * x for x, y in zip(u, v)) == 0, (u[0] * v[0] + u[1] * v[1]) ** 2 <= (u[0] ** 2 + u[1] ** 2) * (v[0] ** 2 + v[1] ** 2), (u[0] * v[0] + u[1] * v[1]) ** 2 == (u[0] ** 2 + u[1] ** 2) * (v[0] ** 2 + v[1] ** 2)] for u, v in ${JSON.stringify(cases)} for c in [F(u[0] * v[0] + u[1] * v[1], u[0] ** 2 + u[1] ** 2)]]`,
    ) as [string, string[], string[], boolean, boolean, boolean][];
    cases.forEach(([u, v], i) => {
      const p = project(u, v);
      const [c, along, across, perpendicular, schwarz, equal] = json[i];
      expect(qPython(p.coefficient)).toBe(c);
      expect(qs(p.along)).toEqual(along);
      expect(qs(p.across)).toEqual(across);
      expect(isZeroQ(p.check)).toBe(perpendicular);
      expect(p.dotSquared <= p.lengthsSquared).toBe(schwarz);
      expect(p.dotSquared === p.lengthsSquared).toBe(equal);
      // The arrows stay inside the plane the visual draws.
      for (const x of [...p.along, ...u, ...v])
        expect(Math.abs(typeof x === "number" ? x : x.n / x.d)).toBeLessThanOrEqual(5);
    });
  });

  it("works out every entry of AB and BA, and what a product costs, as Python does", () => {
    for (const name of PRODUCT_NAMES) {
      const { a, b } = PRODUCTS[name];
      const json = run(
        "",
        `(lambda a, b: [[[sum(a[i][k] * b[k][j] for k in range(len(b))) for j in range(len(b[0]))] for i in range(len(a))], [[sum(b[i][k] * a[k][j] for k in range(len(a))) for j in range(len(a[0]))] for i in range(len(b))], len(a) * len(b) * len(b[0])])(${JSON.stringify(a)}, ${JSON.stringify(b)})`,
      ) as [number[][], number[][], number];
      expect(matmul(a, b)).toEqual(json[0]);
      expect(matmul(b, a)).toEqual(json[1]);
      expect(productCost(a.length, b.length, b[0].length)).toBe(json[2]);
      for (let i = 0; i < a.length; i++)
        for (let j = 0; j < b[0].length; j++) expect(entryTerms(a, b, i, j).sum).toBe(json[0][i][j]);
    }
  });

  it("makes each row step's matrix do that step, undoes it, and multiplies the three steps of elimination into U", () => {
    const steps = ROW_STEP_NAMES.map((name) => ROW_STEPS[name]);
    const json = run(
      `
def mm(a, b):
    return [[sum(a[i][k] * b[k][j] for k in range(len(b))) for j in range(len(b[0]))] for i in range(len(a))]
A = ${JSON.stringify(ELEMENTARY_A)}
def done(step):
    rows = [r[:] for r in A]
    if step[0] == "subtract":
        _, t, s, f = step
        rows[t] = [x - f * y for x, y in zip(rows[t], rows[s])]
    else:
        _, a, b = step
        rows[a], rows[b] = rows[b], rows[a]
    return rows
U = A
for step in [("subtract", 1, 0, 2), ("subtract", 2, 0, 4), ("subtract", 2, 1, 3)]:
    rows = [r[:] for r in U]
    _, t, s, f = step
    rows[t] = [x - f * y for x, y in zip(rows[t], rows[s])]
    U = rows
`,
      `[[done(s) for s in ${JSON.stringify(steps.map((s) => (s.kind === "subtract" ? ["subtract", s.target, s.source, s.factor] : ["swap", s.a, s.b])))}], U]`,
    ) as [number[][][], number[][]];
    steps.forEach((step, i) => {
      const { e, inverse } = stepMatrix(step);
      expect(matmul(e, ELEMENTARY_A)).toEqual(json[0][i]);
      expect(matmul(inverse, e)).toEqual(identity(3));
    });
    const [e21, e31, e32] = ELIMINATION_STEPS.map((s) => stepMatrix(ROW_STEPS[s]).e);
    expect(matmul(matmul(e32, matmul(e31, e21)), ELEMENTARY_A)).toEqual(json[1]);
  });

  it("finds each inverse by Gauss–Jordan as Python's fractions check it, and stops where a matrix is singular", () => {
    for (const name of GAUSS_JORDAN_NAMES) {
      const a = GAUSS_JORDAN[name];
      const { steps, inverse, missing } = gaussJordan(a);
      const json = run(
        `
def det(m):
    if len(m) == 1:
        return m[0][0]
    return sum((-1) ** j * m[0][j] * det([r[:j] + r[j + 1:] for r in m[1:]]) for j in range(len(m)))
A = [[F(x) for x in r] for r in ${JSON.stringify(a)}]
`,
        `[str(det(A)), ${inverse ? `[[str(sum(A[i][k] * F(x) for k, x in enumerate(col))) for col in zip(*${JSON.stringify(inverse.map(qs))})] for i in range(len(A))]` : "None"}]`,
      ) as [string, string[][] | null];
      if (inverse) {
        expect(json[0]).not.toBe("0");
        // A times the inverse, column by column, is the identity.
        expect(json[1]).toEqual(identity(a.length).map((r) => r.map(String)));
        expect(missing).toBeNull();
      } else {
        expect(json[0]).toBe("0");
        expect(missing).not.toBeNull();
      }
      // It shows at least one row operation after the start.
      expect(steps.length).toBeGreaterThan(1);
    }
  });

  it("transposes each matrix, and makes AᵀA as Python does", () => {
    for (const name of TRANSPOSE_NAMES) {
      const a = TRANSPOSES[name];
      const json = run(
        "",
        `(lambda a: [[list(c) for c in zip(*a)], [[sum(x * y for x, y in zip(c, d)) for d in zip(*a)] for c in zip(*a)], len(a) == len(a[0]) and all(a[i][j] == a[j][i] for i in range(len(a)) for j in range(len(a)))])(${JSON.stringify(a)})`,
      ) as [number[][], number[][], boolean];
      expect(transposeOf(a)).toEqual(json[0]);
      expect(matmul(transposeOf(a), a)).toEqual(json[1]);
      expect(isSymmetric(a)).toBe(json[2]);
    }
  });
});

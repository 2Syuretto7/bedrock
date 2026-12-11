import "server-only";
import { mistakes } from "@/content/algebra";
import { fracTex, fracText, mPy, mTex, py, pyq, s, vPy } from "@/content/linear";
import { expression, number, quick, short } from "@/content/make";
import { generated, type Generator } from "@/engine/learn/items";
import type { Rng } from "@/engine/review/random";

/** A list of numbers in words: "4, 1 and 9". */
const listOf = (xs: readonly number[]) =>
  xs.length === 1 ? s(xs[0]) : `${xs.slice(0, -1).map(s).join(", ")} and ${s(xs[xs.length - 1])}`;

/** The covariance of points given as rows, worked out exactly in Python. */
const COVARIANCE = (points: string, i: number, j: number) =>
  `(lambda pts: sum((pt[${i}] - F(sum(qt[${i}] for qt in pts), len(pts))) * (pt[${j}] - F(sum(qt[${j}] for qt in pts), len(pts))) for pt in pts) / (len(pts) - 1))(${points})`;

/** Points in the plane whose mean is a whole point, none repeated. */
function points(rng: Rng, n: number): number[][] {
  for (;;) {
    const p = Array.from({ length: n }, () => [rng.int(-2, 7), rng.int(-2, 7)]);
    const sx = p.reduce((t, q) => t + q[0], 0);
    const sy = p.reduce((t, q) => t + q[1], 0);
    if (sx % n !== 0 || sy % n !== 0) continue;
    if (new Set(p.map((q) => q.join(","))).size < n) continue;
    if (p.every((q) => q[0] === p[0][0]) || p.every((q) => q[1] === p[0][1])) continue;
    return p;
  }
}

/** Unit vectors with rational entries, as numerators over a denominator. */
const UNITS: [number[], number][] = [
  [[1, 0], 1],
  [[0, 1], 1],
  [[3, 4], 5],
  [[4, 3], 5],
  [[3, -4], 5],
  [[4, -3], 5],
  [[5, 12], 13],
  [[12, -5], 13],
];

/** A covariance matrix [[m + t, u], [u, m − t]] with whole eigenvalues m ± r, both at least 0. */
function covarianceWith(rng: Rng) {
  for (;;) {
    const [t, u, r] = rng.pick([
      [3, 4, 5],
      [4, 3, 5],
      [0, 2, 2],
      [0, 3, 3],
      [6, 8, 10],
      [8, 6, 10],
      [5, 12, 13],
    ] as [number, number, number][]);
    const m = rng.int(r, r + 8);
    const st = rng.int(0, 1) ? 1 : -1;
    const su = rng.int(0, 1) ? 1 : -1;
    const c = [
      [m + st * t, su * u],
      [su * u, m - st * t],
    ];
    if (c[0][0] < 0 || c[1][1] < 0) continue;
    // The eigenvector for m + r: (u, r − t), with the signs chosen.
    return { c, l: [m + r, m - r], v: [su * u, r - st * t] };
  }
}

const templates: Generator[] = [
  // The covariance matrix.
  quick({
    id: "la2.covariance-matrix.variance",
    concept: "la2.covariance-matrix",
    slot: "pc-covariance",
    seconds: 45,
    make(rng) {
      for (;;) {
        const n = rng.int(3, 5);
        const values = Array.from({ length: n }, () => rng.int(0, 9));
        const sum = values.reduce((t, x) => t + x, 0);
        if (sum % n !== 0) continue;
        const mean = sum / n;
        const squares = values.reduce((t, x) => t + (x - mean) ** 2, 0);
        if (squares === 0) continue;
        const value = fracTex(squares, n - 1);
        const item = expression(
          `A measurement takes the values ${listOf(values)} over ${n} points. What is its variance? Give an exact number.`,
          value,
          {
            check: pyq(COVARIANCE(`[[x] for x in ${vPy(values)}]`, 0, 0)),
            explanation: `The mean is ${mean}. The centred values ${listOf(values.map((x) => x - mean))} have squares adding to ${squares}, and dividing by n − 1 = ${n - 1} gives ${fracText(squares, n - 1)}.`,
            hints: ["Centre the values: subtract their mean.", "Add the squares and divide by n − 1."],
          },
        );
        const raw = values.reduce((t, x) => t + x * x, 0);
        return {
          ...item,
          wrong: mistakes(value, [
            fracTex(squares, n),
            String(squares),
            fracTex(raw, n - 1),
            fracTex(squares + 1, n - 1),
          ]),
        };
      }
    },
  }),
  quick({
    id: "la2.covariance-matrix.along",
    concept: "la2.covariance-matrix",
    slot: "pc-covariance",
    seconds: 45,
    make(rng) {
      const { c } = covarianceWith(rng);
      const [u, d] = rng.pick(UNITS);
      const top = c[0][0] * u[0] * u[0] + 2 * c[0][1] * u[0] * u[1] + c[1][1] * u[1] * u[1];
      const value = fracTex(top, d * d);
      const unit =
        d === 1
          ? `(${u.join(", ")})`
          : `(${u.map((x) => (x < 0 ? `-\\tfrac{${-x}}{${d}}` : `\\tfrac{${x}}{${d}}`)).join(", ")})`;
      const item = expression(
        `Data has covariance matrix $${mTex(c)}$. What is the variance of its projections onto the unit vector $${unit}$? Give an exact number.`,
        value,
        {
          check: pyq(`dot([F(${u[0]}, ${d}), F(${u[1]}, ${d})], mv(${mPy(c)}, [F(${u[0]}, ${d}), F(${u[1]}, ${d})]))`),
          explanation: `The variance along a unit vector u is uᵀCu = (${c[0][0]} × ${u[0] * u[0]} + 2 × ${s(c[0][1])} × ${s(u[0] * u[1])} + ${c[1][1]} × ${u[1] * u[1]})/${d * d} = ${fracText(top, d * d)}.`,
          hints: ["The variance along u is uᵀCu.", "Find Cu, then dot it with u."],
        },
      );
      const trace = c[0][0] + c[1][1];
      return {
        ...item,
        wrong: mistakes(value, [
          String(trace),
          fracTex(top - 2 * c[0][1] * u[0] * u[1], d * d),
          fracTex(top, d),
          String(c[0][0]),
        ]),
      };
    },
  }),
  short({
    id: "la2.covariance-matrix.points",
    concept: "la2.covariance-matrix",
    slot: "pc-covariance",
    seconds: 100,
    make(rng) {
      const n = rng.int(3, 4);
      const p = points(rng, n);
      const [i, j] = rng.pick([
        [0, 0],
        [1, 1],
        [0, 1],
        [0, 1],
      ]);
      const mean = [p.reduce((t, q) => t + q[0], 0) / n, p.reduce((t, q) => t + q[1], 0) / n];
      const centred = p.map((q) => [q[0] - mean[0], q[1] - mean[1]]);
      const top = centred.reduce((t, q) => t + q[i] * q[j], 0);
      const value = fracTex(top, n - 1);
      return expression(
        `What is the ${i === j ? "variance" : "covariance"} $C_{${i + 1}${j + 1}}$ of the points ${p
          .map((q) => `$(${q.map(s).join(", ")})$`)
          .join(", ")
          .replace(/, ([^,]*)$/, " and $1")}? Give an exact number.`,
        value,
        {
          check: pyq(COVARIANCE(mPy(p), i, j)),
          explanation: `The mean is (${mean.map(s).join(", ")}), so the centred points are ${centred.map((q) => `(${q.map(s).join(", ")})`).join(", ")}. ${i === j ? `The squares of coordinate ${i + 1}` : "The products of their coordinates"} add to ${s(top)}, and dividing by n − 1 = ${n - 1} gives ${fracText(top, n - 1)}.`,
          hints: [
            "Centre the points first.",
            i === j
              ? "Add the squares and divide by n − 1."
              : "Add the products of the coordinates and divide by n − 1.",
          ],
        },
      );
    },
  }),
  // Principal components.
  quick({
    id: "la2.pca.share",
    concept: "la2.pca",
    slot: "pc-components",
    seconds: 45,
    make(rng) {
      for (;;) {
        const count = rng.int(3, 5);
        const l = Array.from({ length: count }, () => rng.int(1, 12)).sort((x, y) => y - x);
        const total = l.reduce((t, x) => t + x, 0);
        const kind = rng.pick(["share", "needed"] as const);
        if (kind === "share") {
          const k = rng.int(1, count - 1);
          const kept = l.slice(0, k).reduce((t, x) => t + x, 0);
          const value = fracTex(kept, total);
          const item = expression(
            `The covariance matrix of some centred data has eigenvalues ${listOf(l)}. What share of the total variance do the first ${k === 1 ? "principal component explains" : `${k} principal components explain`}? Give an exact number.`.replace(
              "do the first principal component explains",
              "does the first principal component explain",
            ),
            value,
            {
              check: pyq(`F(sum(${vPy(l)}[:${k}]), sum(${vPy(l)}))`),
              explanation: `The total variance is ${total}, and the first ${k === 1 ? "component explains" : `${k} explain`} ${kept} of it: ${fracText(kept, total)}.`,
              hints: [
                "The total variance is the sum of the eigenvalues.",
                "Add the largest ones and divide by the total.",
              ],
            },
          );
          return {
            ...item,
            wrong: mistakes(value, [
              fracTex(total - kept, total),
              fracTex(l[k - 1], total),
              fracTex(kept, total - kept),
              fracTex(kept + 1, total),
            ]),
          };
        }
        const target = rng.pick([50, 75, 80, 90] as const);
        let running = 0;
        let value = 0;
        while (running * 100 < target * total) running += l[value++];
        if (value === count) continue;
        const item = number(
          `The covariance matrix of some centred data has eigenvalues ${listOf(l)}. How many principal components are needed to explain at least ${target} per cent of the variance?`,
          value,
          {
            check: `next(k for k in range(1, ${count + 1}) if 100 * sum(${vPy(l)}[:k]) >= ${target} * ${total})`,
            explanation: `The total is ${total}. Adding the eigenvalues from the largest, ${l
              .slice(0, value)
              .map((_, k) => `${k + 1} give${k === 0 ? "s" : ""} ${l.slice(0, k + 1).reduce((t, x) => t + x, 0)}`)
              .join(", ")}, and ${running}/${total} is the first share of at least ${target} per cent. So ${value}.`,
            hints: [
              "Find the total variance.",
              `Add the eigenvalues from the largest until you reach ${target} per cent.`,
            ],
          },
        );
        return {
          ...item,
          wrong: mistakes(String(value), [value - 1, value + 1, count, 1].filter((x) => x >= 1).map(String)),
        };
      }
    },
  }),
  quick({
    id: "la2.pca.variance",
    concept: "la2.pca",
    slot: "pc-components",
    seconds: 40,
    make(rng) {
      const n = rng.pick([5, 10, 17, 26, 37]);
      const per = Math.sqrt(n - 1);
      const sigma = Array.from({ length: rng.int(2, 3) }, () => rng.int(1, 6) * per).sort((x, y) => y - x);
      const which = rng.pick(["first", "second", "total"] as const);
      const lambdas = sigma.map((x) => Math.round((x * x) / (n - 1)));
      const value =
        which === "first" ? lambdas[0] : which === "second" ? lambdas[1] : lambdas.reduce((t, x) => t + x, 0);
      const words = sigma.map((x) => s(Math.round(x)));
      const item = number(
        `A centred data matrix has ${n} rows and singular values ${listOf(words.map(Number))}. What is ${
          which === "total" ? "the total variance" : `the variance along the ${which} principal component`
        }?`,
        value,
        {
          check:
            which === "total"
              ? `sum(x * x for x in ${vPy(sigma.map(Math.round))}) / (${n} - 1)`
              : `${vPy(sigma.map(Math.round))}[${which === "first" ? 0 : 1}] ** 2 / (${n} - 1)`,
          explanation: `The variance along vᵢ is σᵢ²/(n − 1), with n − 1 = ${n - 1}${which === "total" ? `; added, these give ${value}` : `: ${Math.round(sigma[which === "first" ? 0 : 1]) ** 2}/${n - 1} = ${value}`}.`,
          hints: ["C = AᵀA/(n − 1).", "Its eigenvalues are σᵢ²/(n − 1)."],
        },
      );
      const top = Math.round(sigma[which === "second" ? 1 : 0]);
      return { ...item, wrong: mistakes(String(value), [top * top, top, value * (n - 1), value + 1].map(String)) };
    },
  }),
  short({
    id: "la2.pca.component",
    concept: "la2.pca",
    slot: "pc-components",
    seconds: 100,
    make(rng) {
      const { c, l, v } = covarianceWith(rng);
      const kind = rng.pick(
        v[0] === 0 ? (["share", "variance"] as const) : (["share", "variance", "direction"] as const),
      );
      const disc = `math.isqrt((c[0][0] - c[1][1]) ** 2 + 4 * c[0][1] ** 2)`;
      if (kind === "variance") {
        return number(
          `Data has covariance matrix $${mTex(c)}$. What is the variance along its first principal component?`,
          l[0],
          {
            check: py(`(lambda c: (c[0][0] + c[1][1] + ${disc}) // 2)(${mPy(c)})`),
            explanation: `The trace is ${l[0] + l[1]} and the determinant ${l[0] * l[1]}, so the eigenvalues are ${l[0]} and ${l[1]}. The variance along the first principal component is the larger, ${l[0]}.`,
            hints: [
              "The variance along the first component is the largest eigenvalue.",
              "Use the trace and the determinant.",
            ],
          },
        );
      }
      if (kind === "share") {
        const value = fracTex(l[0], l[0] + l[1]);
        return expression(
          `Data has covariance matrix $${mTex(c)}$. What share of the total variance does its first principal component explain? Give an exact number.`,
          value,
          {
            check: pyq(`(lambda c: F((c[0][0] + c[1][1] + ${disc}) // 2, c[0][0] + c[1][1]))(${mPy(c)})`),
            explanation: `The eigenvalues are ${l[0]} and ${l[1]}, from trace ${l[0] + l[1]} and determinant ${l[0] * l[1]}. The total variance is the trace, ${l[0] + l[1]}, so the share is ${fracText(l[0], l[0] + l[1])}.`,
            hints: ["Find the eigenvalues from the trace and the determinant.", "The total variance is the trace."],
          },
        );
      }
      const value = fracTex(v[1], v[0]);
      return expression(
        `Data has covariance matrix $${mTex(c)}$. Its first principal component lies along $(1, k)$. What is $k$? Give an exact number.`,
        value,
        {
          check: pyq(
            `(lambda c, lam: null([[c[0][0] - lam, c[0][1]], [c[1][0], c[1][1] - lam]])[0][1] / null([[c[0][0] - lam, c[0][1]], [c[1][0], c[1][1] - lam]])[0][0])(${mPy(c)}, (${c[0][0]} + ${c[1][1]} + (lambda c: ${disc})(${mPy(c)})) // 2)`,
          ),
          explanation: `The eigenvalues are ${l[0]} and ${l[1]}. For ${l[0]}, C − ${l[0]}I has first row (${s(c[0][0] - l[0])}, ${s(c[0][1])}), so the eigenvector is along (${s(v[0])}, ${s(v[1])}), which is (1, ${fracText(v[1], v[0])}).`,
          hints: [
            "Find the larger eigenvalue from the trace and the determinant.",
            "Then solve (C − λI)u = 0 with u = (1, k).",
          ],
        },
      );
    },
  }),
];

export const generators = generated(templates);

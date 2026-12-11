import "server-only";
import { mistakes } from "@/content/algebra";
import { dotOf, mPy, mTex, nz, py, randomVec, rankOfWhole, s, spanningSet, vPy, vTex, vText } from "@/content/linear";
import { number, quick, short } from "@/content/make";
import { generated, type Generator } from "@/engine/learn/items";

const gcd = (a: number, b: number): number => (b === 0 ? Math.abs(a) : gcd(b, a % b));
const cross = (u: readonly number[], v: readonly number[]) => [
  u[1] * v[2] - u[2] * v[1] + 0,
  u[2] * v[0] - u[0] * v[2] + 0,
  u[0] * v[1] - u[1] * v[0] + 0,
];
/** A whole vector divided by the greatest common divisor of its entries, with its first nonzero entry positive. */
const primitive = (v: number[]) => {
  const g = v.reduce((t, x) => gcd(t, x), 0) || 1;
  const sign = Math.sign(v.find((x) => x !== 0) ?? 1);
  return v.map((x) => (sign * x) / g + 0);
};

const templates: Generator[] = [
  // Orthogonal subspaces.
  quick({
    id: "la2.orthogonal-subspaces.row-k",
    concept: "la2.orthogonal-subspaces",
    slot: "or-orthogonal",
    seconds: 40,
    make(rng) {
      for (;;) {
        const r = randomVec(rng, 3, -3, 4);
        const hide = rng.int(0, 2);
        if (r[hide] === 0 || r.filter((x) => x !== 0).length < 2) continue;
        const x = randomVec(rng, 3, -3, 4);
        const rest = r.reduce((t, a, i) => (i === hide ? t : t + a * x[i]), 0);
        if (rest % r[hide] !== 0) continue;
        const k = -rest / r[hide] + 0;
        const shown = x.map((a, i) => (i === hide ? "k" : String(a)));
        const item = number(
          `The row space of $A$ is the line through $${vTex(r)}$. For which number $k$ is $(${shown.join(", ")})$ in the null space of $A$?`,
          k,
          {
            check: `-(${rest}) / ${r[hide]}`,
            explanation: `The null space is perpendicular to the row space, so the dot product with ${vText(r)} is 0: ${s(rest)} ${r[hide] < 0 ? "−" : "+"} ${Math.abs(r[hide])}k = 0, which gives k = ${s(k)}.`,
            hints: ["The null space is perpendicular to the row space.", `Set the dot product with ${vText(r)} to 0.`],
          },
        );
        return { ...item, wrong: mistakes(String(k), [-k, rest, k + 1, r[hide]].map(String)) };
      }
    },
  }),
  quick({
    id: "la2.orthogonal-subspaces.left-null",
    concept: "la2.orthogonal-subspaces",
    slot: "or-orthogonal",
    seconds: 60,
    make(rng) {
      for (;;) {
        const c1 = randomVec(rng, 3, -2, 3);
        const c2 = randomVec(rng, 3, -2, 3);
        const y = primitive(cross(c1, c2));
        if (y.some((x) => x === 0) || y.some((x) => Math.abs(x) > 9)) continue;
        const a = [0, 1, 2].map((i) => [c1[i], c2[i]]);
        const hide = rng.int(1, 2);
        const shown = y.map((x, i) => (i === hide ? "k" : String(x)));
        const item = number(
          `For which number $k$ is $y = (${shown.join(", ")})$ in the left null space of $A = ${mTex(a)}$?`,
          y[hide],
          {
            check: py(`next(k for k in range(-20, 21) if mv(T(${mPy(a)}), [${shown.join(", ")}]) == [0, 0])`),
            explanation: `The left null space is perpendicular to the column space, so y has dot product 0 with each column. With the first column, ${vText(c1)}, that fixes k = ${s(y[hide])}, and the second column agrees.`,
            hints: [
              "The left null space is perpendicular to every column of A.",
              "Take the dot product of y with a column.",
            ],
          },
        );
        return { ...item, wrong: mistakes(String(y[hide]), [-y[hide], y[hide] + 1, y[0]].map(String)) };
      }
    },
  }),
  short({
    id: "la2.orthogonal-subspaces.missing-row",
    concept: "la2.orthogonal-subspaces",
    slot: "or-orthogonal",
    seconds: 70,
    make(rng) {
      for (;;) {
        const x = randomVec(rng, 3, -3, 4);
        const j = rng.int(0, 2);
        if (Math.abs(x[j]) !== 1 && Math.abs(x[j]) !== 2) continue;
        const r1 = randomVec(rng, 3, -3, 4);
        const k = rng.int(0, 2);
        // Make row 1 perpendicular to x by fixing one of its entries.
        if (x[k] === 0 || k === j) continue;
        const rest1 = r1.reduce((t, a, i) => (i === k ? t : t + a * x[i]), 0);
        if (rest1 % x[k] !== 0) continue;
        r1[k] = -rest1 / x[k] + 0;
        const r2 = randomVec(rng, 3, -3, 4);
        const rest2 = r2.reduce((t, a, i) => (i === j ? t : t + a * x[i]), 0);
        if (rest2 % x[j] !== 0) continue;
        r2[j] = -rest2 / x[j] + 0;
        if (rankOfWhole([r1, r2]) < 2 || x.every((a) => a === 0)) continue;
        const shown = r2.map((a, i) => (i === j ? "c" : String(a)));
        return number(
          `$x = ${vTex(x)}$ is in the null space of a $2 \\times 3$ matrix whose rows are $${vTex(r1)}$ and $(${shown.join(", ")})$. What is $c$?`,
          r2[j],
          {
            check: `-(${rest2}) / ${x[j]}`,
            explanation: `x is perpendicular to every row. The first row checks: its dot product with x is ${s(dotOf(r1, x))}. The second needs ${s(rest2)} ${x[j] < 0 ? "−" : "+"} ${Math.abs(x[j]) === 1 ? "" : Math.abs(x[j])}c = 0, so c = ${s(r2[j])}.`,
            hints: ["The null space is perpendicular to each row.", "Take the dot product of x with the second row."],
          },
        );
      }
    },
  }),
  // Orthogonal complements.
  quick({
    id: "la2.orthogonal-complement.dimension",
    concept: "la2.orthogonal-complement",
    slot: "or-complement",
    seconds: 45,
    make(rng) {
      const n = rng.int(3, 4);
      const count = rng.int(2, 3);
      const rank = rng.int(1, count);
      const vectors = spanningSet(rng, n, rank, count);
      const r = rankOfWhole(vectors);
      const value = n - r;
      const item = number(
        `$V$ is spanned by ${vectors
          .map((v) => `$${vTex(v)}$`)
          .join(", ")
          .replace(/, ([^,]*)$/, " and $1")} in $\\mathbb{R}^${n}$. What is the dimension of $V^\\perp$?`,
        value,
        {
          check: py(`len(null(${mPy(vectors)}))`),
          explanation: `V has dimension ${r}, the number of independent vectors among those spanning it, so V⊥ has dimension ${n} − ${r} = ${value}.`,
          hints: ["Find the dimension of V first.", "The dimensions of V and V⊥ add up to n."],
        },
      );
      return { ...item, wrong: mistakes(String(value), [n - count, r, value + 1, n].map(String)) };
    },
  }),
  quick({
    id: "la2.orthogonal-complement.split",
    concept: "la2.orthogonal-complement",
    slot: "or-complement",
    seconds: 50,
    make(rng) {
      for (;;) {
        const r = [nz(rng, 1, 3), nz(rng, -3, 3)];
        if (gcd(r[0], r[1]) !== 1) continue;
        const perp = [-r[1], r[0]];
        const [t, u] = [nz(rng, -2, 2), nz(rng, -2, 2)];
        const along = r.map((a) => t * a);
        const x = along.map((a, i) => a + u * perp[i] + 0);
        if (x.some((a) => Math.abs(a) > 9)) continue;
        const which = rng.pick(["on", "off"] as const);
        const k = rng.int(0, 1);
        const part = which === "on" ? along : perp.map((a) => u * a + 0);
        const item = number(
          `$x = ${vTex(x)}$ splits into a part on the line through $${vTex(r)}$ and a part perpendicular to it. What is the ${k === 0 ? "first" : "second"} entry of the part ${which === "on" ? "on the line" : "perpendicular to it"}?`,
          part[k],
          {
            check:
              which === "on"
                ? `${dotOf(x, r)} * ${r[k]} / ${dotOf(r, r)}`
                : `${x[k]} - ${dotOf(x, r)} * ${r[k]} / ${dotOf(r, r)}`,
            explanation: `The part on the line is (x · ${vText(r)}) / (${vText(r)} · ${vText(r)}) = ${s(dotOf(x, r))}/${dotOf(r, r)} times ${vText(r)}, which is ${vText(along)}. The rest, ${vText(perp.map((a) => u * a + 0))}, is perpendicular to the line.`,
            hints: ["Project x onto the line.", "The perpendicular part is x minus the projection."],
          },
        );
        const other = which === "on" ? perp.map((a) => u * a + 0) : along;
        return { ...item, wrong: mistakes(String(part[k]), [other[k], x[k], -part[k], part[1 - k]].map(String)) };
      }
    },
  }),
  short({
    id: "la2.orthogonal-complement.split3",
    concept: "la2.orthogonal-complement",
    slot: "or-complement",
    seconds: 90,
    make(rng) {
      for (;;) {
        const r = randomVec(rng, 3, -2, 3);
        if (r.filter((a) => a !== 0).length < 2) continue;
        const w = randomVec(rng, 3, -2, 3);
        const n = cross(r, w);
        if (n.every((a) => a === 0)) continue;
        const t = nz(rng, -2, 2);
        const x = r.map((a, i) => t * a + n[i] + 0);
        if (x.some((a) => Math.abs(a) > 12)) continue;
        const k = rng.int(0, 2);
        return number(
          `$A = ${mTex([r])}$. Split $x = ${vTex(x)}$ into $x_r$ in the row space of $A$ and $x_n$ in its null space. What is entry ${k + 1} of $x_n$?`,
          n[k],
          {
            check: py(
              `[${vPy(x)}[i] - F(dot(${vPy(r)}, ${vPy(x)}), dot(${vPy(r)}, ${vPy(r)})) * ${vPy(r)}[i] for i in range(3)][${k}]`,
            ),
            explanation: `The row space is the line through ${vText(r)}. x_r = (${s(dotOf(r, x))}/${dotOf(r, r)})${vText(r)} = ${vText(r.map((a) => t * a + 0))}, so x_n = x − x_r = ${vText(n)}, which is perpendicular to ${vText(r)} as it must be.`,
            hints: ["x_r is the projection of x onto the row of A.", "x_n is what is left: x − x_r."],
          },
        );
      }
    },
  }),
];

export const generators = generated(templates);

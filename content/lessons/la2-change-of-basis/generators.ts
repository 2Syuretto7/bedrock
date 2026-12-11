import "server-only";
import { mistakes } from "@/content/algebra";
import {
  det2,
  matMul,
  matVec,
  mPy,
  mTex,
  mText,
  nz,
  py,
  randomMat,
  s,
  unimodular,
  vTex,
  vText,
} from "@/content/linear";
import { number, quick, short } from "@/content/make";
import { generated, type Generator } from "@/engine/learn/items";

const binomial = (n: number, k: number): number =>
  k === 0 || k === n ? 1 : binomial(n - 1, k - 1) + binomial(n - 1, k);

/** The inverse of a 2 by 2 matrix of determinant 1 or −1, whole like it. */
const inverse2 = (m: number[][]) => {
  const d = det2(m);
  return [
    [m[1][1] / d + 0, -m[0][1] / d + 0],
    [-m[1][0] / d + 0, m[0][0] / d + 0],
  ];
};

const templates: Generator[] = [
  // Linear transformations.
  quick({
    id: "la2.linear-transformations.shift",
    concept: "la2.linear-transformations",
    slot: "cb-maps",
    seconds: 50,
    make(rng) {
      const n = rng.int(2, 3);
      const a = nz(rng, -3, 3);
      const j = rng.int(1, n);
      const i = rng.int(0, j - 1);
      const value = binomial(j, i) * a ** (j - i);
      const basis = ["1", "x", "x^2", "x^3"].slice(0, n + 1).join(", ");
      const item = number(
        `$T(p) = p(x ${a < 0 ? "-" : "+"} ${Math.abs(a)})$ on the polynomials of degree at most ${n}. What is the entry in row ${i + 1}, column ${j + 1} of its matrix in the basis $${basis}$?`,
        value,
        {
          check: `__import__("math").comb(${j}, ${i}) * (${a}) ** ${j - i}`,
          explanation: `Column ${j + 1} holds the coordinates of T(x${power(j)}) = (x ${a < 0 ? "−" : "+"} ${Math.abs(a)})${power(j)}. By the binomial theorem its coefficient of x${i === 0 ? "⁰" : power(i)} is C(${j}, ${i}) × (${s(a)})${power(j - i)} = ${s(value)}.`,
          hints: [
            `Column ${j + 1} is where the basis vector x${power(j)} goes.`,
            "Expand the shifted power and read off a coefficient.",
          ],
        },
      );
      return {
        ...item,
        wrong: mistakes(String(value), [a ** (j - i), binomial(j, i) * a, -value, binomial(j, i)].map(String)),
      };
    },
  }),
  quick({
    id: "la2.linear-transformations.compose",
    concept: "la2.linear-transformations",
    slot: "cb-maps",
    seconds: 50,
    make(rng) {
      for (;;) {
        const sm = randomMat(rng, 2, 2, -2, 3);
        const tm = randomMat(rng, 2, 2, -2, 3);
        const [i, j] = [rng.int(0, 1), rng.int(0, 1)];
        const st = matMul(sm, tm);
        const ts = matMul(tm, sm);
        if (st[i][j] === ts[i][j]) continue;
        const item = number(
          `$S$ has matrix $${mTex(sm)}$ and $T$ has matrix $${mTex(tm)}$. What is the entry in row ${i + 1}, column ${j + 1} of the matrix of $S \\circ T$, which applies $T$ first?`,
          st[i][j],
          {
            check: py(`mul(${mPy(sm)}, ${mPy(tm)})[${i}][${j}]`),
            explanation: `S ∘ T has matrix ST: T acts first, so its matrix is on the right. Row ${i + 1} of S times column ${j + 1} of T is ${s(st[i][j])}.`,
            hints: ["The map applied first is on the right of the product.", "Multiply S's matrix by T's."],
          },
        );
        return { ...item, wrong: mistakes(String(st[i][j]), [ts[i][j], st[j][i], st[i][j] + 1].map(String)) };
      }
    },
  }),
  short({
    id: "la2.linear-transformations.determinant",
    concept: "la2.linear-transformations",
    slot: "cb-maps",
    seconds: 80,
    make(rng) {
      const n = rng.int(1, 3);
      const a = rng.pick([1, 2, 3]);
      const c = rng.pick([-2, -1, 2, 3]);
      const which = rng.pick(["determinant", "trace"] as const);
      const m = Array.from({ length: n + 1 }, (_, i) =>
        Array.from({ length: n + 1 }, (_, j) => (i === j ? c : j === i + 1 ? a * j : 0)),
      );
      const value = which === "determinant" ? c ** (n + 1) : c * (n + 1);
      const cTerm = c === -1 ? "- p" : `${c < 0 ? "-" : "+"} ${Math.abs(c)}p`;
      return number(
        `$T(p) = ${a === 1 ? "" : a}p' ${cTerm}$ on the polynomials of degree at most ${n}. What is the ${which} of its matrix in the basis $${["1", "x", "x^2", "x^3"].slice(0, n + 1).join(", ")}$?`,
        value,
        {
          check: py(which === "determinant" ? `det(${mPy(m)})` : `sum(${mPy(m)}[k][k] for k in range(${n + 1}))`),
          explanation: `T(xᵏ) = ${a === 1 ? "" : a}kxᵏ⁻¹ ${c < 0 ? "−" : "+"} ${Math.abs(c) === 1 ? "" : Math.abs(c)}xᵏ, so the matrix has ${s(c)} down the diagonal, multiples of ${a} just above it, and 0 below: it is upper triangular. ${which === "determinant" ? `Its determinant is the product of the diagonal, (${s(c)})${sup(n + 1)}` : `Its trace is the sum of the diagonal, ${n + 1} × ${s(c)}`} = ${s(value)}.`,
          hints: ["Work out where each xᵏ goes.", "The matrix is triangular, and only its diagonal counts."],
        },
      );
    },
  }),
  // Change of basis.
  quick({
    id: "la2.change-of-basis.invariant",
    concept: "la2.change-of-basis",
    slot: "cb-change",
    seconds: 35,
    make(rng) {
      const a = randomMat(rng, 2, 2, -4, 5);
      const m = unimodular(rng, 2, 3);
      const which = rng.pick(["trace", "determinant"] as const);
      const value = which === "trace" ? a[0][0] + a[1][1] : det2(a);
      const item = number(`$A = ${mTex(a)}$ and $M = ${mTex(m)}$. What is the ${which} of $M^{-1}AM$?`, value, {
        check: py(
          which === "trace"
            ? `sum(mul(mul(inv(${mPy(m)}), ${mPy(a)}), ${mPy(m)})[k][k] for k in range(2))`
            : `det(mul(mul(inv(${mPy(m)}), ${mPy(a)}), ${mPy(m)}))`,
        ),
        explanation: `M⁻¹AM is similar to A, so it has the same ${which}, which needs no multiplying: ${which === "trace" ? `${s(a[0][0])} + ${s(a[1][1])}` : `${s(a[0][0])} × ${s(a[1][1])} − ${s(a[0][1])} × ${s(a[1][0])}`} = ${s(value)}.`,
        hints: ["What do similar matrices share?", `Work out the ${which} of A.`],
      });
      const other = which === "trace" ? det2(a) : a[0][0] + a[1][1];
      return {
        ...item,
        wrong: mistakes(
          String(value),
          [other, -value, which === "trace" ? a[0][1] + a[1][0] : a[0][0] * a[1][1] + a[0][1] * a[1][0]].map(String),
        ),
      };
    },
  }),
  quick({
    id: "la2.change-of-basis.coordinates",
    concept: "la2.change-of-basis",
    slot: "cb-change",
    seconds: 50,
    make(rng) {
      const m = unimodular(rng, 2, 3);
      const c = [nz(rng, -3, 3), nz(rng, -3, 3)];
      const v = matVec(m, c);
      const k = rng.int(0, 1);
      const inv = inverse2(m);
      const item = number(
        `The new basis vectors are the columns of $M = ${mTex(m)}$, whose inverse is $${mTex(inv)}$. What is the ${k === 0 ? "first" : "second"} new coordinate of $${vTex(v)}$?`,
        c[k],
        {
          check: py(`mv(inv(${mPy(m)}), [${v.join(", ")}])[${k}]`),
          explanation: `The new coordinates are M⁻¹v = ${vText(c)}. Check: ${s(c[0])} times column 1 plus ${s(c[1])} times column 2 of M is ${vText(v)}.`,
          hints: ["New coordinates are M⁻¹ times the vector.", "Multiply the given inverse by the vector."],
        },
      );
      const mv = matVec(m, v);
      return { ...item, wrong: mistakes(String(c[k]), [mv[k], v[k], c[1 - k], -c[k]].map(String)) };
    },
  }),
  short({
    id: "la2.change-of-basis.back",
    concept: "la2.change-of-basis",
    slot: "cb-change",
    seconds: 110,
    make(rng) {
      for (;;) {
        const m = unimodular(rng, 2, 3);
        const d = [nz(rng, -3, 3), nz(rng, -3, 3)];
        if (d[0] === d[1]) continue;
        const b = [
          [d[0], 0],
          [0, d[1]],
        ];
        const a = matMul(matMul(m, b), inverse2(m));
        const [i, j] = [rng.int(0, 1), rng.int(0, 1)];
        const [b1, b2] = [
          [m[0][0], m[1][0]],
          [m[0][1], m[1][1]],
        ];
        return number(
          `In the basis $${vText(b1)}, ${vText(b2)}$, a map has matrix $${mTex(b)}$. What is the entry in row ${i + 1}, column ${j + 1} of its matrix in the standard basis?`,
          a[i][j],
          {
            check: py(`mul(mul(${mPy(m)}, ${mPy(b)}), inv(${mPy(m)}))[${i}][${j}]`),
            explanation: `With the basis vectors as the columns of M, B = M⁻¹AM, so A = MBM⁻¹, with ${mText(a)}.`,
            hints: ["Solve B = M⁻¹AM for A.", "A = MBM⁻¹; find M⁻¹ first."],
          },
        );
      }
    },
  }),
];

/** x to a power in plain text: nothing for 1, superscript digits otherwise. */
function power(n: number) {
  return n === 1 ? "" : sup(n);
}

/** A whole number as superscript digits, for a power in plain text. */
function sup(n: number) {
  return String(n).replace(/\d/g, (c) => "⁰¹²³⁴⁵⁶⁷⁸⁹"[Number(c)]);
}

export const generators = generated(templates);

import "server-only";
import { mistakes } from "@/content/algebra";
import { F, fracTex, fracText, mPy, mTex, nz, randomMat, randomVec, s, vPy, vTex, vText } from "@/content/linear";
import { expression, number, quick, short } from "@/content/make";
import { generated, type Generator } from "@/engine/learn/items";

/** A polynomial for a prompt's maths, from its coefficients: 2 - x + 3x^2. */
function polyTex(c: readonly number[]): string {
  const terms = c
    .map((a, k) => ({ a, k }))
    .filter(({ a }) => a !== 0)
    .map(({ a, k }, i) => {
      const size = Math.abs(a);
      const body = k === 0 ? String(size) : `${size === 1 ? "" : size}${k === 1 ? "x" : `x^${k}`}`;
      return i === 0 ? (a < 0 ? `-${body}` : body) : `${a < 0 ? " - " : " + "}${body}`;
    });
  return terms.join("") || "0";
}

const POWER = ["the constant term", "the coefficient of $x$", "the coefficient of $x^2$", "the coefficient of $x^3$"];

const templates: Generator[] = [
  // Vector spaces.
  quick({
    id: "la2.vector-spaces.poly",
    concept: "la2.vector-spaces",
    slot: "vs-spaces",
    seconds: 45,
    make(rng) {
      const degree = rng.int(2, 3);
      const p = randomVec(rng, degree + 1, -4, 5);
      const r = randomVec(rng, degree + 1, -4, 5);
      p[degree] = nz(rng, -4, 5);
      r[degree] = nz(rng, -4, 5);
      const a = nz(rng, -3, 4);
      const b = nz(rng, -3, 4);
      const k = rng.int(0, degree);
      const value = a * p[k] + b * r[k] + 0;
      const item = number(
        `In the space of polynomials, $p = ${polyTex(p)}$ and $q = ${polyTex(r)}$. What is ${POWER[k]} in $${a === 1 ? "" : a === -1 ? "-" : a}p ${b < 0 ? "-" : "+"} ${Math.abs(b) === 1 ? "" : Math.abs(b)}q$?`,
        value,
        {
          check: `${a} * ${vPy(p)}[${k}] + ${b} * ${vPy(r)}[${k}]`,
          explanation: `Polynomials add and scale coefficient by coefficient, as vectors of coefficients do: ${s(a)} × ${s(p[k])} + ${s(b)} × ${s(r[k])} = ${s(value)}.`,
          hints: ["Treat each polynomial as the list of its coefficients.", "Work on the one coefficient asked for."],
        },
      );
      return {
        ...item,
        wrong: mistakes(
          String(value),
          [a * p[k] - b * r[k], p[k] + r[k], a * p[k] + b * r[(k + 1) % (degree + 1)]].map(String),
        ),
      };
    },
  }),
  quick({
    id: "la2.vector-spaces.matrix",
    concept: "la2.vector-spaces",
    slot: "vs-spaces",
    seconds: 45,
    make(rng) {
      const [rows, columns] = rng.pick([
        [2, 2],
        [2, 3],
        [3, 2],
      ]);
      const a = randomMat(rng, rows, columns, -5, 6);
      const b = randomMat(rng, rows, columns, -5, 6);
      const c = nz(rng, -3, 4);
      const d = nz(rng, -3, 4);
      const i = rng.int(0, rows - 1);
      const j = rng.int(0, columns - 1);
      const value = c * a[i][j] + d * b[i][j] + 0;
      const item = number(
        `In the space of $${rows} \\times ${columns}$ matrices, $A = ${mTex(a)}$ and $B = ${mTex(b)}$. What is the entry in row ${i + 1}, column ${j + 1} of $${c === 1 ? "" : c === -1 ? "-" : c}A ${d < 0 ? "-" : "+"} ${Math.abs(d) === 1 ? "" : Math.abs(d)}B$?`,
        value,
        {
          check: `${c} * ${mPy(a)}[${i}][${j}] + ${d} * ${mPy(b)}[${i}][${j}]`,
          explanation: `Matrices are vectors added and scaled entry by entry: ${s(c)} × ${s(a[i][j])} + ${s(d)} × ${s(b[i][j])} = ${s(value)}.`,
          hints: ["Only the one entry matters.", "Scale each matrix's entry, then add."],
        },
      );
      return { ...item, wrong: mistakes(String(value), [c * a[i][j] - d * b[i][j], a[i][j] + b[i][j]].map(String)) };
    },
  }),
  short({
    id: "la2.vector-spaces.odd",
    concept: "la2.vector-spaces",
    slot: "vs-spaces",
    seconds: 75,
    make(rng) {
      const x = rng.pick([2, 3, 5]);
      const y = rng.pick([2, 3, 5, 7].filter((v) => v !== x));
      const a = rng.pick([2, 3, -1, -2]);
      const b = rng.pick([1, 2, -1]);
      // x^a times y^b as an exact fraction.
      const top = (a > 0 ? x ** a : 1) * (b > 0 ? y ** b : 1);
      const bottom = (a < 0 ? x ** -a : 1) * (b < 0 ? y ** -b : 1);
      return expression(
        `On the positive real numbers, the sum is $x \\oplus y = xy$ and the multiple is $c \\odot x = x^c$, which obey the eight rules of a vector space. What is $(${a} \\odot ${x}) \\oplus (${b} \\odot ${y})$? Give an exact number.`,
        fracTex(top, bottom),
        {
          check: `${F}(${x}) ** ${a} * ${F}(${y}) ** ${b}`,
          explanation: `${s(a)} ⊙ ${x} = ${x} to the power ${s(a)}, and ${s(b)} ⊙ ${y} = ${y} to the power ${s(b)}; ⊕ multiplies them, giving ${fracText(top, bottom)}. A negative multiple is a reciprocal, as the negative of x here is 1/x.`,
          hints: ["⊙ means raise to the power.", "⊕ means multiply."],
        },
      );
    },
  }),
  // Subspaces.
  quick({
    id: "la2.subspaces.span-entry",
    concept: "la2.subspaces",
    slot: "vs-subspaces",
    seconds: 55,
    make(rng) {
      for (;;) {
        const u = randomVec(rng, 3, -3, 4);
        const v = randomVec(rng, 3, -3, 4);
        // The hidden entry is fixed by the other two only when they pin down a and b.
        const hide = rng.int(0, 2);
        const [p, r] = [0, 1, 2].filter((k) => k !== hide);
        const det = u[p] * v[r] - u[r] * v[p];
        if (det === 0) continue;
        const a = nz(rng, -3, 3);
        const b = nz(rng, -3, 3);
        const w = u.map((x, k) => a * x + b * v[k] + 0);
        const shown = w.map((x, k) => (k === hide ? "c" : String(x)));
        const item = number(
          `For which number $c$ is $(${shown.join(", ")})$ in the span of $${vTex(u)}$ and $${vTex(v)}$?`,
          w[hide],
          {
            check: `(lambda a, b: a * ${vPy(u)}[${hide}] + b * ${vPy(v)}[${hide}])(*(lambda d: ((${w[p]} * ${v[r]} - ${w[r]} * ${v[p]}) / d, (${u[p]} * ${w[r]} - ${u[r]} * ${w[p]}) / d))(${det}))`,
            explanation: `Write the vector as a${vText(u)} + b${vText(v)}. Entries ${p + 1} and ${r + 1} give a = ${s(a)} and b = ${s(b)}, so entry ${hide + 1} is ${s(a)} × ${s(u[hide])} + ${s(b)} × ${s(v[hide])} = ${s(w[hide])}.`,
            hints: ["A vector is in the span when it is a combination a u + b v.", "Two entries you know fix a and b."],
          },
        );
        return {
          ...item,
          wrong: mistakes(String(w[hide]), [w[hide] + 1, -w[hide], a * u[hide] - b * v[hide]].map(String)),
        };
      }
    },
  }),
  quick({
    id: "la2.subspaces.span-weight",
    concept: "la2.subspaces",
    slot: "vs-subspaces",
    seconds: 55,
    make(rng) {
      for (;;) {
        const u = randomVec(rng, 2, -3, 4);
        const v = randomVec(rng, 2, -3, 4);
        const det = u[0] * v[1] - u[1] * v[0];
        if (det === 0) continue;
        const a = nz(rng, -3, 3);
        const b = nz(rng, -3, 3);
        const w = [a * u[0] + b * v[0] + 0, a * u[1] + b * v[1] + 0];
        const item = number(
          `$${vTex(w)}$ is in the span of $u = ${vTex(u)}$ and $v = ${vTex(v)}$: it is $au + bv$. What is $b$?`,
          b,
          {
            check: `(${u[0]} * ${w[1]} - ${u[1]} * ${w[0]}) / ${det}`,
            explanation: `Solve a${vText(u)} + b${vText(v)} = ${vText(w)}: two equations in a and b, giving a = ${s(a)} and b = ${s(b)}.`,
            hints: ["Write the two entries as two equations in a and b.", "Eliminate a."],
          },
        );
        return { ...item, wrong: mistakes(String(b), [a, -b, b + 1].map(String)) };
      }
    },
  }),
  short({
    id: "la2.subspaces.plane",
    concept: "la2.subspaces",
    slot: "vs-subspaces",
    seconds: 90,
    make(rng) {
      for (;;) {
        const u = randomVec(rng, 3, -2, 3);
        const v = randomVec(rng, 3, -2, 3);
        const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
        if (n[2] === 0 || n[0] === 0 || n[1] === 0) continue;
        const [x, y] = [nz(rng, -3, 3), nz(rng, -3, 3)];
        // z with n · (x, y, z) = 0.
        const top = -(n[0] * x + n[1] * y);
        return expression(
          `For which number $z$ is $(${x}, ${y}, z)$ in the span of $${vTex(u)}$ and $${vTex(v)}$? Give an exact number.`,
          fracTex(top, n[2]),
          {
            check: `${F}(${top}, ${n[2]})`,
            explanation: `The span is a plane through 0. A vector perpendicular to both spanning vectors is ${vText(n)}, so the plane is ${s(n[0])}x + ${s(n[1])}y + ${s(n[2])}z = 0. With x = ${s(x)} and y = ${s(y)}, z = ${fracText(top, n[2])}.`,
            hints: [
              "The span of two independent vectors in three dimensions is a plane through 0.",
              "Find the plane's equation ax + by + cz = 0 from the two vectors, then put x and y in.",
            ],
          },
        );
      }
    },
  }),
];

export const generators = generated(templates);

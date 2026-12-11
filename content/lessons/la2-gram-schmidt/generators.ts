import "server-only";
import { mistakes } from "@/content/algebra";
import { dotOf, fracTex, fracText, nz, pyq, s, vPy, vTex, vText } from "@/content/linear";
import { expression, number, quick, short } from "@/content/make";
import { generated, type Generator } from "@/engine/learn/items";
import type { Rng } from "@/engine/review/random";

/** Whole vectors with whole lengths: Pythagorean triples and quadruples. */
const WHOLE_LENGTH: [number[], number][] = [
  [[3, 4], 5],
  [[5, 12], 13],
  [[8, 15], 17],
  [[1, 2, 2], 3],
  [[2, 3, 6], 7],
  [[1, 4, 8], 9],
  [[4, 4, 7], 9],
  [[2, 6, 9], 11],
];

/** A vector of whole length in random order with random signs, and its length. */
function wholeLength(rng: Rng, size?: number): [number[], number] {
  const choices = WHOLE_LENGTH.filter(([v]) => size === undefined || v.length === size);
  const [v, length] = rng.pick(choices);
  return [rng.shuffle(v.map((x) => (rng.int(0, 1) === 0 ? x : -x))), length];
}

/** Orthonormal bases of ℝ³ with thirds for entries: the rows of the matrix with rows (1, 2, 2), (2, 1, −2), (2, −2, 1), each shuffled the same way. */
function thirds(rng: Rng): number[][] {
  const rows = [
    [1, 2, 2],
    [2, 1, -2],
    [2, -2, 1],
  ];
  const order = rng.shuffle([0, 1, 2]);
  const signs = [0, 1, 2].map(() => (rng.int(0, 1) === 0 ? 1 : -1));
  return rng.shuffle(rows).map((r) => order.map((k, i) => signs[i] * r[k] + 0));
}

const templates: Generator[] = [
  // Orthonormal bases.
  quick({
    id: "la2.orthonormal.coordinate",
    concept: "la2.orthonormal",
    slot: "gs-orthonormal",
    seconds: 45,
    make(rng) {
      const [[p, q], r] = wholeLength(rng, 2);
      const u = [p, q];
      const w = [-q, p];
      const x = [nz(rng, -2, 2), rng.int(-2, 2)];
      const v = x.map((a) => r * a);
      const k = rng.int(0, 1);
      const c = [dotOf(u, x), dotOf(w, x)];
      const frac = (a: number) => (a < 0 ? `-\\tfrac{${-a}}{${r}}` : `\\tfrac{${a}}{${r}}`);
      const item = number(
        `$q_1 = (${frac(u[0])}, ${frac(u[1])})$ and $q_2 = (${frac(w[0])}, ${frac(w[1])})$ are an orthonormal basis. What is the ${k === 0 ? "first" : "second"} coordinate of $${vTex(v)}$ in it?`,
        c[k],
        {
          check: `(${(k === 0 ? u : w)[0]} * ${v[0]} + ${(k === 0 ? u : w)[1]} * ${v[1]}) / ${r}`,
          explanation: `In an orthonormal basis each coordinate is a dot product: q${k === 0 ? "₁" : "₂"} · ${vText(v)} = ${s(c[k])}.`,
          hints: [
            "Coordinates in an orthonormal basis are dot products.",
            `Dot the vector with q${k === 0 ? "₁" : "₂"}.`,
          ],
        },
      );
      return { ...item, wrong: mistakes(String(c[k]), [c[1 - k], r * c[k], v[k], -c[k]].map(String)) };
    },
  }),
  quick({
    id: "la2.orthonormal.length",
    concept: "la2.orthonormal",
    slot: "gs-orthonormal",
    seconds: 35,
    make(rng) {
      const [x, length] = wholeLength(rng);
      const n = x.length;
      const squared = rng.int(0, 2) === 0;
      const value = squared ? length * length : length;
      const item = number(
        `$Q$ is a $${n} \\times ${n}$ orthogonal matrix and $x = ${vTex(x)}$. What is ${squared ? "$\\|Qx\\|^2$" : "$\\|Qx\\|$"}?`,
        value,
        {
          check: squared ? `sum(a * a for a in ${vPy(x)})` : `sum(a * a for a in ${vPy(x)}) ** 0.5`,
          explanation: `An orthogonal matrix keeps lengths, so ‖Qx‖ = ‖x‖ = √${length * length} = ${length}${squared ? `, and its square is ${value}` : ""}.`,
          hints: ["What does an orthogonal matrix do to lengths?", "Find the length of x."],
        },
      );
      const sum = x.reduce((t, a) => t + a, 0);
      return {
        ...item,
        wrong: mistakes(
          String(value),
          [squared ? length : length * length, sum, x.reduce((t, a) => t + Math.abs(a), 0), value + 1].map(String),
        ),
      };
    },
  }),
  short({
    id: "la2.orthonormal.projection",
    concept: "la2.orthonormal",
    slot: "gs-orthonormal",
    seconds: 90,
    make(rng) {
      const basis = thirds(rng);
      const count = rng.int(1, 2);
      const qs = basis.slice(0, count);
      const [i, j] = [rng.int(0, 2), rng.int(0, 2)];
      const top = qs.reduce((t, q) => t + q[i] * q[j], 0);
      const names = qs.map((q, k) => `$q_${k + 1} = \\tfrac{1}{3}${vTex(q)}$`).join(" and ");
      return expression(
        `$Q$ has orthonormal ${count === 1 ? "column" : "columns"} ${names}. What is the entry in row ${i + 1}, column ${j + 1} of the projection $P = QQ^\\mathsf{T}$? Give an exact number.`,
        fracTex(top, 9),
        {
          check: pyq(`F(sum(q[${i}] * q[${j}] for q in ${JSON.stringify(qs)}), 9)`),
          explanation: `P = ${qs.map((_, k) => `q${["₁", "₂"][k]}q${["₁", "₂"][k]}ᵀ`).join(" + ")}, and its entry in row ${i + 1}, column ${j + 1} adds entry ${i + 1} times entry ${j + 1} of each q, over 9: ${fracText(top, 9)}.`,
          hints: ["QQᵀ is the sum of qᵢqᵢᵀ.", `Multiply entry ${i + 1} by entry ${j + 1} of each column, and add.`],
        },
      );
    },
  }),
  // Gram–Schmidt.
  quick({
    id: "la2.gram-schmidt.diagonal",
    concept: "la2.gram-schmidt",
    slot: "gs-qr",
    seconds: 35,
    make(rng) {
      const [a, length] = wholeLength(rng);
      const item = number(
        `$A = QR$ by Gram–Schmidt, and the first column of $A$ is $${vTex(a)}$. What is the entry $r_{11}$ of $R$?`,
        length,
        {
          check: `sum(x * x for x in ${vPy(a)}) ** 0.5`,
          explanation: `a₁ = r₁₁q₁ with q₁ a unit vector and r₁₁ > 0, so r₁₁ is the length of a₁: √${length * length} = ${length}.`,
          hints: ["a₁ is r₁₁ times a unit vector.", "Find the length of the first column."],
        },
      );
      return {
        ...item,
        wrong: mistakes(
          String(length),
          [length * length, Math.abs(a[0]), a.reduce((t, x) => t + Math.abs(x), 0)].map(String),
        ),
      };
    },
  }),
  quick({
    id: "la2.gram-schmidt.coefficient",
    concept: "la2.gram-schmidt",
    slot: "gs-qr",
    seconds: 50,
    make(rng) {
      const [a1, length] = wholeLength(rng);
      const a2 = a1.map(() => rng.int(-3, 3));
      if (!a2.some((x) => x !== 0)) a2[0] = 1;
      const top = dotOf(a1, a2);
      const value = fracTex(top, length);
      const item = expression(
        `In $A = QR$ by Gram–Schmidt, the columns of $A$ are $a_1 = ${vTex(a1)}$ and $a_2 = ${vTex(a2)}$. What is $r_{12}$? Give an exact number.`,
        value,
        {
          check: pyq(`F(dot(${vPy(a1)}, ${vPy(a2)}), ${length})`),
          explanation: `q₁ = a₁/${length}, since a₁ has length ${length}, and r₁₂ = q₁ᵀa₂ = ${s(top)}/${length} = ${fracText(top, length)}.`,
          hints: ["r₁₂ = q₁ᵀa₂, the amount of q₁ in a₂.", "q₁ is a₁ divided by its length."],
        },
      );
      return { ...item, wrong: mistakes(value, [String(top), fracTex(top, length * length), fracTex(-top, length)]) };
    },
  }),
  short({
    id: "la2.gram-schmidt.second",
    concept: "la2.gram-schmidt",
    slot: "gs-qr",
    seconds: 90,
    make(rng) {
      for (;;) {
        const n = rng.int(2, 3);
        const a1 = Array.from({ length: n }, () => rng.int(-2, 3));
        if (a1.every((x) => x === 0)) continue;
        // A whole vector perpendicular to a1, and a2 = t a1 + w, so that A2 = w.
        const w = n === 2 ? [-a1[1], a1[0]] : [a1[1] - a1[2], a1[2] - a1[0], a1[0] - a1[1]].map((x) => x + 0);
        if (w.every((x) => x === 0) || dotOf(w, a1) !== 0) continue;
        const t = nz(rng, -2, 2);
        const a2 = a1.map((x, i) => t * x + w[i] + 0);
        if (a2.some((x) => Math.abs(x) > 9)) continue;
        const k = rng.int(0, n - 1);
        return number(
          `Gram–Schmidt runs on $a_1 = ${vTex(a1)}$ and $a_2 = ${vTex(a2)}$. What is entry ${k + 1} of $A_2$, the second vector before it is divided by its length?`,
          w[k],
          {
            check: `${a2[k]} - ${dotOf(a1, a2)} * ${a1[k]} / ${dotOf(a1, a1)}`,
            explanation: `A₂ = a₂ − (a₁ · a₂ / a₁ · a₁)a₁ = a₂ − (${s(dotOf(a1, a2))}/${dotOf(a1, a1)})a₁ = ${vText(w)}, which is perpendicular to a₁.`,
            hints: [
              "Subtract from a₂ its projection onto a₁.",
              "Before normalising, the coefficient is a₁ · a₂ divided by a₁ · a₁.",
            ],
          },
        );
      }
    },
  }),
];

export const generators = generated(templates);

import "server-only";
import { mistakes } from "@/content/algebra";
import { s, vText } from "@/content/linear";
import { number, quick, short } from "@/content/make";
import { mvpy, pAt, pDiff, pLambda, pPy, pTex, pText, randomPoly, tidy, type Poly } from "@/content/multivariable";
import { generated, type Generator } from "@/engine/learn/items";
import type { Rng } from "@/engine/review/random";

/** A point with whole coordinates from −2 to 2. */
const point = (rng: Rng) => [rng.int(-2, 2), rng.int(-2, 2)];
const pointTex = (p: readonly (number | string)[]) => `(${p.join(", ")})`;

/** A small step in tenths, neither entry 0: (0.1, −0.2) and the like. */
function step(rng: Rng): number[] {
  const tenth = () => {
    const t = rng.int(1, 3) / 10;
    return rng.int(0, 1) === 0 ? t : -t;
  };
  return [tenth(), tenth()];
}

/** Rounded to nine places, so that tenths add up to what they are on paper. */
const tidyDecimal = (x: number) => Math.round(x * 1e9) / 1e9 + 0;

const gradAt = (f: Poly, at: readonly number[]) => [pAt(pDiff(f, 0), at), pAt(pDiff(f, 1), at)];

/** A map from the plane to the plane, each entry a polynomial of two or three terms of degree at most 2. */
const randomMap = (rng: Rng): [Poly, Poly] => [
  randomPoly(rng, 2, rng.int(2, 3), 2),
  randomPoly(rng, 2, rng.int(2, 3), 2),
];
const mapTex = ([f, g]: [Poly, Poly]) => `(${pTex(f)},\\ ${pTex(g)})`;
const mapLambda = ([f, g]: [Poly, Poly]) => `lambda x, y: [${pPy(f)}, ${pPy(g)}]`;
const jacobianAt = (m: [Poly, Poly], at: readonly number[]) => m.map((f) => gradAt(f, at));

const templates: Generator[] = [
  // The total derivative.
  quick({
    id: "mv.total-derivative.apply",
    concept: "mv.total-derivative",
    slot: "dl-total",
    seconds: 55,
    make(rng) {
      for (;;) {
        const f = randomPoly(rng, 2, 3);
        const at = point(rng);
        const h = [rng.int(-3, 3), rng.int(-3, 3)];
        if (h[0] === 0 || h[1] === 0) continue;
        const g = gradAt(f, at);
        const value = g[0] * h[0] + g[1] * h[1];
        const swapped = g[0] * h[1] + g[1] * h[0];
        const change = pAt(f, [at[0] + h[0], at[1] + h[1]]) - pAt(f, at);
        if (value === swapped) continue;
        const item = number(`$f(x, y) = ${pTex(f)}$. What is $Df${pointTex(at)}h$ for $h = ${pointTex(h)}$?`, value, {
          check: mvpy(`sum(g * s for g, s in zip(grad(${pLambda(f)}, [${at.join(", ")}]), [${h.join(", ")}]))`),
          explanation: `∇f = (${pText(pDiff(f, 0))}, ${pText(pDiff(f, 1))}), which at ${vText(at)} is ${vText(g)}. The derivative is the dot product with it: ${s(g[0])} × ${s(h[0])} + ${s(g[1])} × ${s(h[1])} = ${s(value)}.`,
          hints: ["Df(a)h is the gradient at a dotted with h.", "Find both partial derivatives at the point first."],
        });
        return { ...item, wrong: mistakes(String(value), [change, swapped, -value].map(String)) };
      }
    },
  }),
  quick({
    id: "mv.total-derivative.map",
    concept: "mv.total-derivative",
    slot: "dl-total",
    seconds: 60,
    make(rng) {
      for (;;) {
        const m = randomMap(rng);
        const at = point(rng);
        const h = [rng.int(-2, 2), rng.int(-2, 2)];
        if (h[0] === 0 || h[1] === 0) continue;
        const j = jacobianAt(m, at);
        const row = rng.int(0, 1);
        const image = j.map((r) => r[0] * h[0] + r[1] * h[1]);
        const transposed = [j[0][0] * h[0] + j[1][0] * h[1], j[0][1] * h[0] + j[1][1] * h[1]];
        if (image[0] === image[1] || image[row] === transposed[row]) continue;
        const value = image[row];
        const item = number(
          `$f(x, y) = ${mapTex(m)}$. What is entry ${row + 1} of $Df${pointTex(at)}h$ for $h = ${pointTex(h)}$?`,
          value,
          {
            check: mvpy(
              `sum(a * b for a, b in zip(jac(${mapLambda(m)}, [${at.join(", ")}])[${row}], [${h.join(", ")}]))`,
            ),
            explanation: `Df(a)h is the Jacobian times h. Row ${row + 1} of the Jacobian at ${vText(at)} is the gradient of the ${row === 0 ? "first" : "second"} entry, ${vText(j[row])}, and its dot product with ${vText(h)} is ${s(value)}.`,
            hints: [
              `Entry ${row + 1} of Df(a)h comes from the ${row === 0 ? "first" : "second"} entry of f alone.`,
              "Dot that entry's gradient at the point with h.",
            ],
          },
        );
        return { ...item, wrong: mistakes(String(value), [image[1 - row], transposed[row], -value].map(String)) };
      }
    },
  }),
  short({
    id: "mv.total-derivative.remainder",
    concept: "mv.total-derivative",
    slot: "dl-total",
    seconds: 100,
    make(rng) {
      for (;;) {
        const [p, q, r] = [rng.int(-3, 3), rng.int(-3, 3), rng.int(-3, 3)];
        if (q === 0 || (p === 0 && r === 0)) continue;
        const [u, v] = [rng.int(-3, 3), rng.int(-3, 3)];
        const f: Poly = [
          [p, 2, 0, 0],
          [q, 1, 1, 0],
          [r, 0, 2, 0],
          [u, 1, 0, 0],
          [v, 0, 1, 0],
        ];
        const at = point(rng);
        const h = [rng.int(-2, 2), rng.int(-2, 2)];
        if (h[0] === 0 || h[1] === 0) continue;
        const value = p * h[0] * h[0] + q * h[0] * h[1] + r * h[1] * h[1];
        if (value === 0) continue;
        const g = gradAt(f, at);
        const tidied = tidy(f);
        const after = [at[0] + h[0], at[1] + h[1]];
        return number(
          `$f(x, y) = ${pTex(tidied)}$, $a = ${pointTex(at)}$ and $h = ${pointTex(h)}$. What is $f(a + h) - f(a) - Df(a)h$?`,
          value,
          {
            check: mvpy(
              `(lambda f: f(${after.join(", ")}) - f(${at.join(", ")}) - sum(g * s for g, s in zip(grad(f, [${at.join(", ")}]), [${h.join(", ")}])))(${pLambda(tidied)})`,
            ),
            explanation: `f(a + h) = ${s(pAt(tidied, after))} and f(a) = ${s(pAt(tidied, at))}, and ∇f(a) = ${vText(g)}, so Df(a)h = ${s(g[0] * h[0] + g[1] * h[1])}. What is left, ${s(value)}, is the quadratic part of f evaluated at h: the linear map has taken every first-order change.`,
            hints: [
              "Work out f(a + h), f(a) and the gradient at a.",
              "For a quadratic, what is left over is the quadratic part of f at h.",
            ],
          },
        );
      }
    },
  }),

  // Linearisation.
  quick({
    id: "mv.linearisation.estimate",
    concept: "mv.linearisation",
    slot: "dl-linearisation",
    seconds: 50,
    make(rng) {
      for (;;) {
        const a = point(rng);
        const c = rng.int(-6, 9);
        const [p, q] = [rng.int(-5, 5), rng.int(-5, 5)];
        if (p === 0 || q === 0) continue;
        const h = step(rng);
        const value = tidyDecimal(c + p * h[0] + q * h[1]);
        const swapped = tidyDecimal(c + p * h[1] + q * h[0]);
        if (value === swapped) continue;
        const to = a.map((x, i) => tidyDecimal(x + h[i]));
        const item = number(
          `$f${pointTex(a)} = ${c}$ and $\\nabla f${pointTex(a)} = ${pointTex([p, q])}$. What is the linear estimate of $f${pointTex(to)}$?`,
          value,
          {
            check: `round(${c} + ${p} * ${h[0]} + ${q} * ${h[1]}, 9)`,
            explanation: `The step is h = ${vText(h)}, so f${vText(to)} ≈ ${s(c)} + ${s(p)} × ${s(h[0])} + ${s(q)} × ${s(h[1])} = ${s(value)}.`,
            hints: ["Work out the step h from the point to the new point.", "Add ∇f · h to the value at the point."],
          },
        );
        const change = tidyDecimal(p * h[0] + q * h[1]);
        return { ...item, wrong: mistakes(String(value), [swapped, change, tidyDecimal(c - change)].map(String)) };
      }
    },
  }),
  quick({
    id: "mv.linearisation.plane",
    concept: "mv.linearisation",
    slot: "dl-linearisation",
    seconds: 60,
    make(rng) {
      for (;;) {
        const f = randomPoly(rng, 2, 3);
        const a = point(rng);
        if (a[0] === 0 || a[1] === 0 || a[0] === a[1]) continue;
        const c = pAt(f, a);
        const [p, q] = gradAt(f, a);
        const value = c - p * a[0] - q * a[1];
        const item = number(
          `The tangent plane to $z = ${pTex(f)}$ at $${pointTex(a)}$ is $z = px + qy + k$. What is $k$?`,
          value,
          {
            check: mvpy(
              `(lambda f, a: f(*a) - sum(g * v for g, v in zip(grad(f, a), a)))(${pLambda(f)}, [${a.join(", ")}])`,
            ),
            explanation: `f${vText(a)} = ${s(c)} and ∇f${vText(a)} = ${vText([p, q])}, so the plane is z = ${s(c)} + ${s(p)}(x − ${s(a[0])}) + ${s(q)}(y − ${s(a[1])}), whose constant term is ${s(c)} − ${s(p * a[0])} − ${s(q * a[1])} = ${s(value)}.`,
            hints: ["Write the plane as f(a) + ∇f(a) · (x − a).", "Multiply out and collect the constant."],
          },
        );
        return {
          ...item,
          wrong: mistakes(String(value), [c, c + p * a[0] + q * a[1], c - p * a[1] - q * a[0]].map(String)),
        };
      }
    },
  }),
  short({
    id: "mv.linearisation.from-f",
    concept: "mv.linearisation",
    slot: "dl-linearisation",
    seconds: 110,
    make(rng) {
      for (;;) {
        const f = randomPoly(rng, 2, 3);
        const a = point(rng);
        const h = step(rng);
        const g = gradAt(f, a);
        const c = pAt(f, a);
        const value = tidyDecimal(c + g[0] * h[0] + g[1] * h[1]);
        if (value === c) continue;
        const to = a.map((x, i) => tidyDecimal(x + h[i]));
        const tenths = h.map((x) => Math.round(x * 10));
        return number(
          `Use the linearisation of $f(x, y) = ${pTex(f)}$ at $${pointTex(a)}$ to estimate $f${pointTex(to)}$.`,
          value,
          {
            check: mvpy(
              `(lambda f, a, h: f(*a) + sum(g * s for g, s in zip(grad(f, a), h)))(${pLambda(f)}, [${a.join(", ")}], [F(${tenths[0]}, 10), F(${tenths[1]}, 10)])`,
            ),
            explanation: `f${vText(a)} = ${s(c)} and ∇f = (${pText(pDiff(f, 0))}, ${pText(pDiff(f, 1))}) = ${vText(g)} there. The step is ${vText(h)}, so the estimate is ${s(c)} + ${s(g[0])} × ${s(h[0])} + ${s(g[1])} × ${s(h[1])} = ${s(value)}. The true value is ${s(tidyDecimal(pAt(f, to)))}.`,
            hints: ["Find f and its gradient at the point.", "Add the gradient dotted with the step."],
          },
        );
      }
    },
  }),

  // The Jacobian.
  quick({
    id: "mv.jacobian.entry",
    concept: "mv.jacobian",
    slot: "dl-jacobian",
    seconds: 50,
    make(rng) {
      for (;;) {
        const m = randomMap(rng);
        const at = point(rng);
        const j = jacobianAt(m, at);
        const [row, column] = [rng.int(0, 1), rng.int(0, 1)];
        const value = j[row][column];
        if (value === j[column][row] && row !== column) continue;
        if (new Set(j.flat()).size < 3) continue;
        const item = number(
          `$f(x, y) = ${mapTex(m)}$. What is the entry in row ${row + 1}, column ${column + 1} of its Jacobian at $${pointTex(at)}$?`,
          value,
          {
            check: mvpy(`jac(${mapLambda(m)}, [${at.join(", ")}])[${row}][${column}]`),
            explanation: `Row ${row + 1} belongs to the ${row === 0 ? "first" : "second"} entry, ${pText(m[row])}, and column ${column + 1} to the variable ${column === 0 ? "x" : "y"}: ∂/∂${column === 0 ? "x" : "y"} of it is ${pText(pDiff(m[row], column))}, which at ${vText(at)} is ${s(value)}.`,
            hints: [
              "Rows are the entries of f; columns are the variables.",
              "Differentiate one entry in one variable.",
            ],
          },
        );
        return {
          ...item,
          wrong: mistakes(String(value), [j[column][row], j[1 - row][column], j[row][1 - column]].map(String)),
        };
      }
    },
  }),
  quick({
    id: "mv.jacobian.linear-det",
    concept: "mv.jacobian",
    slot: "dl-jacobian",
    seconds: 40,
    make(rng) {
      for (;;) {
        const [a, b, c, d] = [rng.int(-5, 5), rng.int(-5, 5), rng.int(-5, 5), rng.int(-5, 5)];
        if ([a, b, c, d].includes(0)) continue;
        const value = a * d - b * c;
        if (value === 0 || a * d + b * c === value) continue;
        // The lesson's Try it asks for this map's Jacobian.
        if (a === 3 && b === 1 && c === 1 && d === -2) continue;
        const m: [Poly, Poly] = [
          [
            [a, 1, 0, 0],
            [b, 0, 1, 0],
          ],
          [
            [c, 1, 0, 0],
            [d, 0, 1, 0],
          ],
        ];
        const item = number(`$f(x, y) = ${mapTex(m)}$. What is the determinant of its Jacobian?`, value, {
          check: mvpy(`det(jac(${mapLambda(m)}, [0, 0]))`),
          explanation: `A linear map is its own Jacobian at every point: J has rows (${s(a)}, ${s(b)}) and (${s(c)}, ${s(d)}), so det J = ${s(a)} × ${s(d)} − ${s(b)} × ${s(c)} = ${s(value)}.`,
          hints: ["The Jacobian of a linear map is its matrix.", "det = ad − bc."],
        });
        return { ...item, wrong: mistakes(String(value), [a * d + b * c, -value, a + d].map(String)) };
      }
    },
  }),
  short({
    id: "mv.jacobian.det",
    concept: "mv.jacobian",
    slot: "dl-jacobian",
    seconds: 110,
    make(rng) {
      for (;;) {
        const m = randomMap(rng);
        const at = point(rng);
        const j = jacobianAt(m, at);
        const value = j[0][0] * j[1][1] - j[0][1] * j[1][0];
        if (value === 0 || Math.abs(value) > 200) continue;
        return number(
          `$f(x, y) = ${mapTex(m)}$. What is the determinant of its Jacobian at $${pointTex(at)}$?`,
          value,
          {
            check: mvpy(`det(jac(${mapLambda(m)}, [${at.join(", ")}]))`),
            explanation: `The rows are the gradients of the entries: ${vText(j[0])} and ${vText(j[1])} at ${vText(at)}. So det J = ${s(j[0][0])} × ${s(j[1][1])} − ${s(j[0][1])} × ${s(j[1][0])} = ${s(value)}.`,
            hints: ["Row k of the Jacobian is the gradient of entry k.", "Then det = ad − bc."],
          },
        );
      }
    },
  }),
];

export const generators = generated(templates);

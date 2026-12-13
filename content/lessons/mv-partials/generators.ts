import "server-only";
import { mistakes } from "@/content/algebra";
import { fracTex, fracText, s, vText, WHOLE_LENGTHS } from "@/content/linear";
import { expression, number, quick, short } from "@/content/make";
import {
  mvpy,
  mvpyq,
  pAt,
  pDiff,
  pLambda,
  pPy,
  pTex,
  pText,
  randomPoly,
  tidy,
  varName,
  type Poly,
} from "@/content/multivariable";
import { generated, type Generator } from "@/engine/learn/items";
import type { Rng } from "@/engine/review/random";

/** A point with whole coordinates from −3 to 3. */
const point = (rng: Rng, vars: number) => Array.from({ length: vars }, () => rng.int(-3, 3));
const pointTex = (p: readonly number[]) => `(${p.join(", ")})`;

/** Whole-length vectors of the plane: (3, 4), (5, 12) and the like, with random signs and order. */
function planeLength(rng: Rng): [number[], number] {
  const [v, length] = rng.pick(WHOLE_LENGTHS.filter(([w]) => w.length === 2));
  const ordered = rng.int(0, 1) === 0 ? v : [v[1], v[0]];
  return [ordered.map((x) => (rng.int(0, 1) === 0 ? x : -x)), length];
}

/** The polynomial with every term holding the other variable dropped: what differentiating it as if it were 0 leaves. */
const withoutOthers = (p: Poly, k: number) => tidy(p.filter((t) => t.slice(1).every((e, j) => j === k || e === 0)));
/** The polynomial with the other variables' powers set to 0: differentiating as if they were 1. */
const othersAsOne = (p: Poly, k: number) =>
  tidy(p.map((t) => t.map((e, j) => (j === 0 || j === k + 1 ? e : 0)) as typeof t));

const templates: Generator[] = [
  // Functions of several variables.
  quick({
    id: "mv.multivariable-functions.value",
    concept: "mv.multivariable-functions",
    slot: "pd-functions",
    seconds: 40,
    make(rng) {
      for (;;) {
        const f = randomPoly(rng, 2, rng.int(2, 3));
        const at = point(rng, 2);
        if (at[0] === at[1]) continue;
        const value = pAt(f, at);
        const swapped = pAt(f, [at[1], at[0]]);
        const item = number(`$f(x, y) = ${pTex(f)}$. What is $f${pointTex(at)}$?`, value, {
          check: `(${pLambda(f)})(${at.join(", ")})`,
          explanation: `Put x = ${s(at[0])} and y = ${s(at[1])} into ${pText(f)}: the terms come to ${s(value)}.`,
          hints: [`Replace x by ${s(at[0])} and y by ${s(at[1])}.`, "Work out each term, minding the signs."],
        });
        return { ...item, wrong: mistakes(String(value), [swapped, -value, value + 1, value - 2].map(String)) };
      }
    },
  }),
  quick({
    id: "mv.multivariable-functions.circle",
    concept: "mv.multivariable-functions",
    slot: "pd-functions",
    seconds: 50,
    make(rng) {
      for (;;) {
        const [p, q] = [rng.int(-4, 4), rng.int(-4, 4)];
        if (p === 0 && q === 0) continue;
        const r = rng.int(1, 6);
        const c = r * r - p * p - q * q;
        // The circle through the origin is the lesson's own Try it.
        if (c === 0) continue;
        const f: Poly = tidy([
          [1, 2, 0, 0],
          [1, 0, 2, 0],
          [-2 * p, 1, 0, 0],
          [-2 * q, 0, 1, 0],
        ]);
        const ask = rng.pick(["radius", "x", "y"] as const);
        const value = ask === "radius" ? r : ask === "x" ? p : q;
        const asked = ask === "radius" ? "What is its radius?" : `What is the ${ask}-coordinate of its centre?`;
        const item = number(`The level set $${pTex(f)} = ${c}$ is a circle. ${asked}`, value, {
          check: ask === "radius" ? `(${c} + ${p * p} + ${q * q}) ** 0.5` : `${ask === "x" ? 2 * p : 2 * q} / 2`,
          explanation: `Completing both squares gives (x − ${s(p)})² + (y − ${s(q)})² = ${c} + ${p * p} + ${q * q} = ${r * r}: the circle about (${s(p)}, ${s(q)}) of radius ${r}.`,
          hints: ["Complete the square in x and in y.", "Add the same numbers to the right-hand side."],
        });
        const slips = ask === "radius" ? [r * r, Math.abs(c), r + 1] : [-value, 2 * value, ask === "x" ? q : p];
        return { ...item, wrong: mistakes(String(value), slips.map(String)) };
      }
    },
  }),
  short({
    id: "mv.multivariable-functions.line-gap",
    concept: "mv.multivariable-functions",
    slot: "pd-functions",
    seconds: 90,
    make(rng) {
      const [[a, b], length] = planeLength(rng);
      const k = rng.int(1, 4);
      const c1 = rng.int(-5, 5);
      const c2 = c1 + k * length * rng.pick([1, -1]);
      const e = rng.int(-5, 5);
      const f: Poly = tidy([
        [a, 1, 0, 0],
        [b, 0, 1, 0],
        [e, 0, 0, 0],
      ]);
      return number(
        `The level sets of $f(x, y) = ${pTex(f)}$ are parallel lines. How far apart are the lines $f = ${c1}$ and $f = ${c2}$?`,
        k,
        {
          check: `abs(${c2} - ${c1}) / ((${a}) ** 2 + (${b}) ** 2) ** 0.5`,
          explanation: `Crossing the lines at a right angle means moving along ∇f = (${s(a)}, ${s(b)}), and f changes by |∇f| = ${length} for each unit moved. The values differ by ${Math.abs(c2 - c1)}, so the lines are ${Math.abs(c2 - c1)}/${length} = ${k} apart.`,
          hints: [
            "Which direction crosses the lines at a right angle?",
            "How much does f change per unit of distance along it?",
          ],
        },
      );
    },
  }),

  // Partial derivatives.
  quick({
    id: "mv.partial-derivatives.at-point",
    concept: "mv.partial-derivatives",
    slot: "pd-partials",
    seconds: 50,
    make(rng) {
      for (;;) {
        const f = randomPoly(rng, 2, 3);
        const at = point(rng, 2);
        const k = rng.int(0, 1);
        const value = pAt(pDiff(f, k), at);
        const other = pAt(pDiff(f, 1 - k), at);
        const zeroed = pAt(pDiff(withoutOthers(f, k), k), at);
        if (value === other) continue;
        const v = varName(k);
        const item = number(`$f(x, y) = ${pTex(f)}$. What is $f_${v}${pointTex(at)}$?`, value, {
          check: mvpy(`d(${pLambda(f)}, [${at.join(", ")}], ${k})`),
          explanation: `Holding ${varName(1 - k)} still, f_${v} = ${pText(pDiff(f, k))}, which at ${vText(at)} is ${s(value)}.`,
          hints: [
            `Differentiate in ${v}, treating ${varName(1 - k)} as a constant.`,
            `Then put x = ${s(at[0])} and y = ${s(at[1])} in.`,
          ],
        });
        return { ...item, wrong: mistakes(String(value), [other, zeroed, pAt(f, at), value + 1].map(String)) };
      }
    },
  }),
  quick({
    id: "mv.partial-derivatives.formula",
    concept: "mv.partial-derivatives",
    slot: "pd-partials",
    seconds: 50,
    make(rng) {
      for (;;) {
        const f = randomPoly(rng, 2, 3);
        const k = rng.int(0, 1);
        const right = pDiff(f, k);
        const other = pDiff(f, 1 - k);
        const asZero = pDiff(withoutOthers(f, k), k);
        const asOne = pDiff(othersAsOne(f, k), k);
        const options = [right, other, asZero, asOne].map(pTex);
        if (new Set(options).size < 3 || right.length === 0) continue;
        const v = varName(k);
        const item = expression(`$f(x, y) = ${pTex(f)}$. What is $f_${v}$?`, pTex(right), {
          check: pPy(right),
          explanation: `Hold ${varName(1 - k)} still: each of its powers is a constant factor that stays, and a term without ${v} goes. So f_${v} = ${pText(right)}.`,
          hints: [`Treat ${varName(1 - k)} as a number.`, "Held still means constant, not zero and not one."],
        });
        return { ...item, wrong: mistakes(pTex(right), options.slice(1)) };
      }
    },
  }),
  short({
    id: "mv.partial-derivatives.power",
    concept: "mv.partial-derivatives",
    slot: "pd-partials",
    seconds: 75,
    make(rng) {
      for (;;) {
        const [p, q] = [rng.int(-3, 3), rng.int(-3, 3)];
        if (p === 0 || q === 0) continue;
        const n = rng.int(2, 4);
        const at = point(rng, 2);
        const inner = p * at[0] + q * at[1];
        if (Math.abs(inner) > 4 || inner === 0) continue;
        const k = rng.int(0, 1);
        const coef = k === 0 ? p : q;
        const value = n * coef * inner ** (n - 1);
        const v = varName(k);
        const innerTex = pTex([
          [p, 1, 0, 0],
          [q, 0, 1, 0],
        ]);
        return number(`$f(x, y) = (${innerTex})^{${n}}$. What is $f_${v}${pointTex(at)}$?`, value, {
          check: mvpy(`d(lambda x, y: (${p} * x + ${q} * y) ** ${n}, [${at.join(", ")}], ${k})`),
          explanation: `By the chain rule f_${v} = ${n} × ${s(coef)} × (${innerTex.replace(/-/g, "−")})^${n - 1}. At ${vText(at)} the inside is ${s(inner)}, so f_${v} = ${n} × ${s(coef)} × ${s(inner)}^${n - 1} = ${s(value)}.`,
          hints: ["Use the chain rule on the outer power.", `The inside has ${v}-derivative ${s(coef)}.`],
        });
      }
    },
  }),

  // The gradient.
  quick({
    id: "mv.gradient.entry",
    concept: "mv.gradient",
    slot: "pd-gradient",
    seconds: 55,
    make(rng) {
      for (;;) {
        const f = randomPoly(rng, 3, 3);
        const at = point(rng, 3).map((v) => Math.max(-2, Math.min(2, v)));
        const k = rng.int(0, 2);
        const g = [0, 1, 2].map((j) => pAt(pDiff(f, j), at));
        if (new Set(g).size < 3) continue;
        const item = number(`$f(x, y, z) = ${pTex(f)}$. What is entry ${k + 1} of $\\nabla f${pointTex(at)}$?`, g[k], {
          check: mvpy(`grad(${pLambda(f, 3)}, [${at.join(", ")}])[${k}]`),
          explanation: `Entry ${k + 1} is ∂f/∂${varName(k)} = ${pText(pDiff(f, k))}, which at ${vText(at)} is ${s(g[k])}. The whole gradient there is ${vText(g)}.`,
          hints: [
            `Entry ${k + 1} of the gradient is the derivative in ${varName(k)}.`,
            "Hold the other two variables still.",
          ],
        });
        return { ...item, wrong: mistakes(String(g[k]), [...g.filter((_, j) => j !== k), pAt(f, at)].map(String)) };
      }
    },
  }),
  quick({
    id: "mv.gradient.length",
    concept: "mv.gradient",
    slot: "pd-gradient",
    seconds: 40,
    make(rng) {
      const [v0, length] = rng.pick(WHOLE_LENGTHS);
      const v = rng.shuffle(v0).map((x) => (rng.int(0, 1) === 0 ? x : -x));
      const vars = v.length;
      const e = rng.int(-6, 6);
      const f: Poly = tidy([
        ...v.map((c, j): Poly[number] => [c, j === 0 ? 1 : 0, j === 1 ? 1 : 0, j === 2 ? 1 : 0]),
        [e, 0, 0, 0],
      ]);
      const sum = v.reduce((t, x) => t + x, 0);
      const abs = v.reduce((t, x) => t + Math.abs(x), 0);
      const args = vars === 2 ? "x, y" : "x, y, z";
      const item = number(`$f(${args}) = ${pTex(f)}$. What is $|\\nabla f|$?`, length, {
        check: mvpy(`math.sqrt(sum(v * v for v in grad(${pLambda(f, vars)}, [0] * ${vars})))`),
        explanation: `∇f = ${vText(v)} at every point, the coefficients of the linear function, with length √(${v.map((x) => x * x).join(" + ")}) = ${length}.`,
        hints: [
          "The gradient of a linear function is its list of coefficients.",
          "Its length is the square root of the sum of squares.",
        ],
      });
      return { ...item, wrong: mistakes(String(length), [length * length, abs, sum, length + e].map(String)) };
    },
  }),
  short({
    id: "mv.gradient.length-squared",
    concept: "mv.gradient",
    slot: "pd-gradient",
    seconds: 80,
    make(rng) {
      for (;;) {
        const f = randomPoly(rng, 2, 3);
        const at = point(rng, 2).map((v) => Math.max(-2, Math.min(2, v)));
        const g = [pAt(pDiff(f, 0), at), pAt(pDiff(f, 1), at)];
        const value = g[0] * g[0] + g[1] * g[1];
        if (value === 0 || value > 400) continue;
        return number(`$f(x, y) = ${pTex(f)}$. What is $|\\nabla f${pointTex(at)}|^2$?`, value, {
          check: mvpy(`sum(v * v for v in grad(${pLambda(f)}, [${at.join(", ")}]))`),
          explanation: `f_x = ${pText(pDiff(f, 0))} and f_y = ${pText(pDiff(f, 1))}, so ∇f${vText(at)} = ${vText(g)}, and the sum of their squares is ${value}.`,
          hints: ["Find both partial derivatives at the point.", "Add their squares."],
        });
      }
    },
  }),

  // Directional derivatives.
  quick({
    id: "mv.directional-derivative.rate",
    concept: "mv.directional-derivative",
    slot: "pd-directional",
    seconds: 50,
    make(rng) {
      for (;;) {
        const g = [rng.int(-5, 5), rng.int(-5, 5)];
        const [v, length] = planeLength(rng);
        const top = g[0] * v[0] + g[1] * v[1];
        if (top === 0 || (g[0] === 0 && g[1] === 0)) continue;
        const value = fracTex(top, length);
        const item = expression(
          `$\\nabla f(a) = ${pointTex(g)}$. At what rate does $f$ change at $a$ in the direction of $v = ${pointTex(v)}$? Give an exact number.`,
          value,
          {
            check: mvpyq(
              `along(lambda x, y: ${g[0]} * x + ${g[1]} * y, [0, 0], [F(${v[0]}, ${length}), F(${v[1]}, ${length})])`,
            ),
            explanation: `The unit vector is u = v / ${length}, so D_u f = ∇f · v / ${length} = ${s(top)}/${length} = ${fracText(top, length)}.`,
            hints: [`|v| = ${length}: divide v by it first.`, "Then dot with the gradient."],
          },
        );
        return {
          ...item,
          wrong: mistakes(value, [String(top), fracTex(top, length * length), fracTex(-top, length)]),
        };
      }
    },
  }),
  quick({
    id: "mv.directional-derivative.extremes",
    concept: "mv.directional-derivative",
    slot: "pd-directional",
    seconds: 40,
    make(rng) {
      const [v0, length] = rng.pick(WHOLE_LENGTHS);
      const g = rng.shuffle(v0).map((x) => (rng.int(0, 1) === 0 ? x : -x));
      const greatest = rng.int(0, 1) === 0;
      const value = greatest ? length : -length;
      const item = number(
        `$\\nabla f(a) = ${pointTex(g)}$. What is the ${greatest ? "greatest" : "least"} value of $D_u f(a)$ over all unit vectors $u$?`,
        value,
        {
          check: `${greatest ? "" : "-"}(${g.map((x) => `(${x}) ** 2`).join(" + ")}) ** 0.5`,
          explanation: `D_u f = |∇f| cos θ, ${greatest ? "greatest along the gradient" : "least against it"}: ${greatest ? "" : "−"}|∇f| = ${s(value)}, since |∇f| = √(${g.map((x) => x * x).join(" + ")}) = ${length}.`,
          hints: ["D_u f(a) = |∇f(a)| cos θ.", `Where is the cosine ${greatest ? "greatest" : "least"}?`],
        },
      );
      const abs = g.reduce((t, x) => t + Math.abs(x), 0);
      return { ...item, wrong: mistakes(String(value), [-value, value * length, greatest ? abs : -abs].map(String)) };
    },
  }),
  short({
    id: "mv.directional-derivative.from-f",
    concept: "mv.directional-derivative",
    slot: "pd-directional",
    seconds: 100,
    make(rng) {
      for (;;) {
        const f = randomPoly(rng, 2, 3);
        const at = point(rng, 2).map((v) => Math.max(-2, Math.min(2, v)));
        const g = [pAt(pDiff(f, 0), at), pAt(pDiff(f, 1), at)];
        const [v, length] = planeLength(rng);
        const top = g[0] * v[0] + g[1] * v[1];
        if (top === 0) continue;
        return expression(
          `$f(x, y) = ${pTex(f)}$. What is the rate of change of $f$ at $${pointTex(at)}$ in the direction of $${pointTex(v)}$? Give an exact number.`,
          fracTex(top, length),
          {
            check: mvpyq(`along(${pLambda(f)}, [${at.join(", ")}], [F(${v[0]}, ${length}), F(${v[1]}, ${length})])`),
            explanation: `∇f = (${pText(pDiff(f, 0))}, ${pText(pDiff(f, 1))}), which at ${vText(at)} is ${vText(g)}. The unit vector is ${vText(v)}/${length}, so the rate is ${s(top)}/${length} = ${fracText(top, length)}.`,
            hints: [
              "Find the gradient at the point.",
              `Divide the direction by its length, ${length}, before dotting.`,
            ],
          },
        );
      }
    },
  }),
];

export const generators = generated(templates);

import "server-only";
import { mistakes } from "@/content/algebra";
import { fracTex, fracText, mTex, mText, s, vText } from "@/content/linear";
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
  type Poly,
} from "@/content/multivariable";
import { generated, type Generator } from "@/engine/learn/items";
import type { Rng } from "@/engine/review/random";

const pointTex = (p: readonly (number | string)[]) => `(${p.join(", ")})`;
const nonzero = (rng: Rng, lo: number, hi: number) => {
  for (;;) {
    const v = rng.int(lo, hi);
    if (v !== 0) return v;
  }
};
const gradAt = (f: Poly, at: readonly number[]) => at.map((_, k) => pAt(pDiff(f, k), at));
/** a·t + b as a polynomial in t, written with x standing for t and then renamed. */
const linear = (a: number, b: number): Poly =>
  tidy([
    [a, 1, 0, 0],
    [b, 0, 0, 0],
  ]);
const inT = (p: Poly) => pTex(p).replace(/x/g, "t");
const inTPy = (p: Poly) => pPy(p).replace(/x/g, "t");

const templates: Generator[] = [
  // The chain rule as a product of Jacobians.
  quick({
    id: "mv.multivariable-chain-rule.path",
    concept: "mv.multivariable-chain-rule",
    slot: "cr-chain",
    seconds: 70,
    make(rng) {
      for (;;) {
        const f = randomPoly(rng, 2, rng.int(2, 3), 2);
        const [a, b, c, e] = [nonzero(rng, -3, 3), rng.int(-2, 2), nonzero(rng, -2, 2), rng.int(-2, 2)];
        const x: Poly = linear(a, b);
        const y: Poly = tidy([
          [c, 2, 0, 0],
          [e, 0, 0, 0],
        ]);
        const t0 = rng.pick([-1, 1]);
        const at = [a * t0 + b, c + e];
        const velocity = [a, 2 * c * t0];
        const g = gradAt(f, at);
        const value = g[0] * velocity[0] + g[1] * velocity[1];
        const noChain = g[0] * a + g[1] * c;
        const atT = gradAt(f, [t0, t0]);
        if (value === 0 || value === noChain) continue;
        const item = number(
          `$f(x, y) = ${pTex(f)}$ and $\\gamma(t) = (${inT(x)},\\ ${inT(y)})$. What is $\\frac{d}{dt} f(\\gamma(t))$ at $t = ${t0}$?`,
          value,
          {
            check: mvpy(`round(float(d(lambda t: (${pLambda(f)})(${inTPy(x)}, ${inTPy(y)}), [${t0}], 0)), 6)`),
            explanation: `At t = ${s(t0)} the point is γ = ${vText(at)} and the velocity is γ′ = ${vText(velocity)}. There ∇f = (${pText(pDiff(f, 0))}, ${pText(pDiff(f, 1))}) = ${vText(g)}, so the rate is ${s(g[0])} × ${s(velocity[0])} + ${s(g[1])} × ${s(velocity[1])} = ${s(value)}.`,
            hints: ["Find the point γ(t) and the velocity γ′(t) first.", "Then dot ∇f at the point with the velocity."],
          },
        );
        const wrongPoint = atT[0] * velocity[0] + atT[1] * velocity[1];
        return { ...item, wrong: mistakes(String(value), [noChain, wrongPoint, -value].map(String)) };
      }
    },
  }),
  quick({
    id: "mv.multivariable-chain-rule.product",
    concept: "mv.multivariable-chain-rule",
    slot: "cr-chain",
    seconds: 50,
    make(rng) {
      for (;;) {
        const jf = [0, 1].map(() => [rng.int(-3, 3), rng.int(-3, 3)]);
        const jg = [0, 1].map(() => [rng.int(-3, 3), rng.int(-3, 3)]);
        const [i, j] = [rng.int(0, 1), rng.int(0, 1)];
        const entry = (p: number[][], q: number[][], r: number, c: number) => p[r][0] * q[0][c] + p[r][1] * q[1][c];
        const value = entry(jf, jg, i, j);
        const swapped = entry(jg, jf, i, j);
        const transposed = entry(jf, jg, j, i);
        if (value === swapped || (i !== j && value === transposed)) continue;
        const item = number(
          `$J_f(g(a)) = ${mTex(jf)}$ and $J_g(a) = ${mTex(jg)}$. What is the entry in row ${i + 1}, column ${j + 1} of $J_{f \\circ g}(a)$?`,
          value,
          {
            check: mvpy(`mul(${JSON.stringify(jf)}, ${JSON.stringify(jg)})[${i}][${j}]`),
            explanation: `J of f ∘ g is J_f J_g, outer map first. Row ${i + 1} of J_f is ${vText(jf[i])} and column ${j + 1} of J_g is ${vText([jg[0][j], jg[1][j]])}, so the entry is ${s(value)}. The other order, J_g J_f, would give ${s(swapped)}.`,
            hints: ["Multiply J_f by J_g, in that order.", `Row ${i + 1} of J_f times column ${j + 1} of J_g.`],
          },
        );
        return {
          ...item,
          wrong: mistakes(String(value), [swapped, transposed, jf[i][j] * jg[i][j]].map(String)),
        };
      }
    },
  }),
  short({
    id: "mv.multivariable-chain-rule.maps",
    concept: "mv.multivariable-chain-rule",
    slot: "cr-chain",
    seconds: 120,
    make(rng) {
      for (;;) {
        const a = [0, 1].map(() => [rng.int(-2, 2), rng.int(-2, 2)]);
        if (a[0][0] * a[1][1] - a[0][1] * a[1][0] === 0) continue;
        const f: [Poly, Poly] = [randomPoly(rng, 2, 2, 2), randomPoly(rng, 2, 2, 2)];
        const at = [rng.int(-2, 2), rng.int(-2, 2)];
        const [i, j] = [rng.int(0, 1), rng.int(0, 1)];
        const g = [a[0][0] * at[0] + a[0][1] * at[1], a[1][0] * at[0] + a[1][1] * at[1]];
        const row = gradAt(f[i], g);
        const value = row[0] * a[0][j] + row[1] * a[1][j];
        if (value === 0 || Math.abs(value) > 100) continue;
        const gTex = a.map(([p, q]) =>
          pTex(
            tidy([
              [p, 1, 0, 0],
              [q, 0, 1, 0],
            ]),
          ),
        );
        if (gTex.some((t) => t === "")) continue;
        return number(
          `$g(x, y) = (${gTex[0]},\\ ${gTex[1]})$ and $f(x, y) = (${pTex(f[0])},\\ ${pTex(f[1])})$. What is the entry in row ${i + 1}, column ${j + 1} of the Jacobian of $f \\circ g$ at $${pointTex(at)}$?`,
          value,
          {
            check: mvpy(
              `(lambda F, G: jac(lambda x, y: F(*G(x, y)), [${at.join(", ")}]))(lambda x, y: [${pPy(f[0])}, ${pPy(f[1])}], lambda x, y: [${a[0][0]} * x + ${a[0][1]} * y, ${a[1][0]} * x + ${a[1][1]} * y])[${i}][${j}]`,
            ),
            explanation: `g is linear, so J_g has ${mText(a)} everywhere, and g${vText(at)} = ${vText(g)}. Row ${i + 1} of J_f there is the gradient of ${pText(f[i])}, which is ${vText(row)}. Row ${i + 1} of J_f J_g, column ${j + 1}, is ${vText(row)} · ${vText([a[0][j], a[1][j]])} = ${s(value)}.`,
            hints: [
              "Evaluate J_f where g sends the point, not at the point itself.",
              `Then row ${i + 1} of J_f times column ${j + 1} of J_g.`,
            ],
          },
        );
      }
    },
  }),

  // Working the chain rule.
  quick({
    id: "mv.chain-rule-practice.change-vars",
    concept: "mv.chain-rule-practice",
    slot: "cr-practice",
    seconds: 75,
    make(rng) {
      for (;;) {
        const f = randomPoly(rng, 2, rng.int(2, 3), 2);
        const [a, b, c, e] = [nonzero(rng, -2, 2), nonzero(rng, -2, 2), nonzero(rng, -2, 2), nonzero(rng, -2, 2)];
        const st = [rng.int(-2, 2), rng.int(-2, 2)];
        const k = rng.int(0, 1);
        const at = [a * st[0] + b * st[1], c * st[0] + e * st[1]];
        const g = gradAt(f, at);
        const dx = k === 0 ? a : b;
        const dy = k === 0 ? c : e;
        const value = g[0] * dx + g[1] * dy;
        const oneTerm = g[0] * dx;
        const wrongPoint = gradAt(f, st);
        if (value === oneTerm || value === g[1] * dy) continue;
        const v = k === 0 ? "s" : "t";
        const xTex = pTex(
          tidy([
            [a, 1, 0, 0],
            [b, 0, 1, 0],
          ]),
        )
          .replace(/x/g, "s")
          .replace(/y/g, "t");
        const yTex = pTex(
          tidy([
            [c, 1, 0, 0],
            [e, 0, 1, 0],
          ]),
        )
          .replace(/x/g, "s")
          .replace(/y/g, "t");
        const item = number(
          `$z = ${pTex(f)}$, with $x = ${xTex}$ and $y = ${yTex}$. What is $\\frac{\\partial z}{\\partial ${v}}$ at $(s, t) = ${pointTex(st)}$?`,
          value,
          {
            check: mvpy(
              `d(lambda s, t: (${pLambda(f)})(${a} * s + ${b} * t, ${c} * s + ${e} * t), [${st.join(", ")}], ${k})`,
            ),
            explanation: `∂z/∂${v} = z_x x_${v} + z_y y_${v}, with x_${v} = ${s(dx)} and y_${v} = ${s(dy)}. At (s, t) = ${vText(st)}, (x, y) = ${vText(at)}, where (z_x, z_y) = ${vText(g)}. So ∂z/∂${v} = ${s(g[0])} × ${s(dx)} + ${s(g[1])} × ${s(dy)} = ${s(value)}.`,
            hints: [`Both x and y move when ${v} does.`, "Evaluate z_x and z_y at (x, y), not at (s, t)."],
          },
        );
        return {
          ...item,
          wrong: mistakes(String(value), [oneTerm, wrongPoint[0] * dx + wrongPoint[1] * dy, -value].map(String)),
        };
      }
    },
  }),
  quick({
    id: "mv.chain-rule-practice.affine",
    concept: "mv.chain-rule-practice",
    slot: "cr-practice",
    seconds: 50,
    make(rng) {
      for (;;) {
        const a = [0, 1].map(() => [rng.int(-3, 3), rng.int(-3, 3)]);
        const g = [nonzero(rng, -3, 3), nonzero(rng, -3, 3)];
        const k = rng.int(0, 1);
        const value = a[0][k] * g[0] + a[1][k] * g[1];
        const notTransposed = a[k][0] * g[0] + a[k][1] * g[1];
        if (value === notTransposed) continue;
        const item = number(
          `$h(x) = f(Ax + b)$ with $A = ${mTex(a)}$, and $\\nabla f(Ax + b) = ${pointTex(g)}$. What is entry ${k + 1} of $\\nabla h(x)$?`,
          value,
          {
            check: mvpy(`mv(T(${JSON.stringify(a)}), ${JSON.stringify(g)})[${k}]`),
            explanation: `∇h = Aᵀ ∇f(Ax + b). Row ${k + 1} of Aᵀ is column ${k + 1} of A, ${vText([a[0][k], a[1][k]])}, and its dot product with ${vText(g)} is ${s(value)}. Using A itself would give ${s(notTransposed)}.`,
            hints: ["∇h(x) = Aᵀ ∇f(Ax + b).", `Row ${k + 1} of Aᵀ is column ${k + 1} of A.`],
          },
        );
        return { ...item, wrong: mistakes(String(value), [notTransposed, -value, value + 1].map(String)) };
      }
    },
  }),
  short({
    id: "mv.chain-rule-practice.dot",
    concept: "mv.chain-rule-practice",
    slot: "cr-practice",
    seconds: 100,
    make(rng) {
      for (;;) {
        // u(t) = (a t + b, c t²) and v(t) = (e t², p t + q).
        const [a, b, c] = [nonzero(rng, -3, 3), rng.int(-3, 3), nonzero(rng, -2, 2)];
        const [e, p, q] = [nonzero(rng, -2, 2), nonzero(rng, -3, 3), rng.int(-3, 3)];
        const t0 = rng.pick([-2, -1, 1, 2]);
        const u = [a * t0 + b, c * t0 * t0];
        const v = [e * t0 * t0, p * t0 + q];
        const du = [a, 2 * c * t0];
        const dv = [2 * e * t0, p];
        const value = du[0] * v[0] + du[1] * v[1] + u[0] * dv[0] + u[1] * dv[1];
        if (value === 0 || Math.abs(value) > 200) continue;
        const uTex = `(${inT(linear(a, b))},\\ ${inT([[c, 2, 0, 0]])})`;
        const vTex = `(${inT([[e, 2, 0, 0]])},\\ ${inT(linear(p, q))})`;
        return number(
          `$u(t) = ${uTex}$ and $v(t) = ${vTex}$. What is $\\frac{d}{dt}(u \\cdot v)$ at $t = ${t0}$?`,
          value,
          {
            check: mvpy(
              `d(lambda t: (${a} * t + ${b}) * (${e} * t ** 2) + (${c} * t ** 2) * (${p} * t + ${q}), [${t0}], 0)`,
            ),
            explanation: `(u · v)′ = u′ · v + u · v′. At t = ${s(t0)}: u = ${vText(u)}, v = ${vText(v)}, u′ = ${vText(du)} and v′ = ${vText(dv)}, so it is ${s(du[0] * v[0] + du[1] * v[1])} + ${s(u[0] * dv[0] + u[1] * dv[1])} = ${s(value)}.`,
            hints: [
              "Use the product rule for dot products: u′ · v + u · v′.",
              "Work out u, v, u′ and v′ at the time first.",
            ],
          },
        );
      }
    },
  }),

  // Implicit differentiation.
  quick({
    id: "mv.implicit-differentiation.slope",
    concept: "mv.implicit-differentiation",
    slot: "cr-implicit",
    seconds: 60,
    make(rng) {
      for (;;) {
        const f = randomPoly(rng, 2, 3);
        const at = [nonzero(rng, -2, 2), nonzero(rng, -2, 2)];
        const [fx, fy] = gradAt(f, at);
        if (fx === 0 || fy === 0 || Math.abs(fx) === Math.abs(fy)) continue;
        const c = pAt(f, at);
        const value = fracTex(-fx, fy);
        const item = expression(
          `The curve $${pTex(f)} = ${c}$ passes through $${pointTex(at)}$. What is its slope there? Give an exact number.`,
          value,
          {
            check: mvpyq(`(lambda F: -d(F, [${at.join(", ")}], 0) / d(F, [${at.join(", ")}], 1))(${pLambda(f)})`),
            explanation: `F_x = ${pText(pDiff(f, 0))} = ${s(fx)} and F_y = ${pText(pDiff(f, 1))} = ${s(fy)} at ${vText(at)}, so dy/dx = −F_x / F_y = ${fracText(-fx, fy)}.`,
            hints: ["dy/dx = −F_x / F_y.", "Work out both partial derivatives at the point."],
          },
        );
        return { ...item, wrong: mistakes(value, [fracTex(fx, fy), fracTex(-fy, fx), fracTex(fy, fx)]) };
      }
    },
  }),
  quick({
    id: "mv.implicit-differentiation.surface",
    concept: "mv.implicit-differentiation",
    slot: "cr-implicit",
    seconds: 70,
    make(rng) {
      for (;;) {
        const f = randomPoly(rng, 3, 3, 2);
        const at = [nonzero(rng, -2, 2), nonzero(rng, -2, 2), nonzero(rng, -2, 2)];
        const g = gradAt(f, at);
        const k = rng.int(0, 1);
        if (g[k] === 0 || g[2] === 0 || Math.abs(g[k]) === Math.abs(g[2])) continue;
        const v = k === 0 ? "x" : "y";
        const value = fracTex(-g[k], g[2]);
        const item = expression(
          `Near $${pointTex(at)}$ the surface $${pTex(f)} = ${pAt(f, at)}$ is a graph $z(x, y)$. What is $\\frac{\\partial z}{\\partial ${v}}$ there? Give an exact number.`,
          value,
          {
            check: mvpyq(`(lambda F: -d(F, [${at.join(", ")}], ${k}) / d(F, [${at.join(", ")}], 2))(${pLambda(f, 3)})`),
            explanation: `∂z/∂${v} = −F_${v} / F_z. At ${vText(at)}, F_${v} = ${pText(pDiff(f, k))} = ${s(g[k])} and F_z = ${pText(pDiff(f, 2))} = ${s(g[2])}, so ∂z/∂${v} = ${fracText(-g[k], g[2])}.`,
            hints: [`∂z/∂${v} = −F_${v} / F_z.`, "Hold the other variables still in each partial derivative."],
          },
        );
        return {
          ...item,
          wrong: mistakes(value, [fracTex(g[k], g[2]), fracTex(-g[2], g[k]), fracTex(-g[1 - k], g[2])]),
        };
      }
    },
  }),
  short({
    id: "mv.implicit-differentiation.tangent",
    concept: "mv.implicit-differentiation",
    slot: "cr-implicit",
    seconds: 120,
    make(rng) {
      for (;;) {
        const f = randomPoly(rng, 2, 3, 2);
        const at = [nonzero(rng, -2, 2), nonzero(rng, -2, 2)];
        const [fx, fy] = gradAt(f, at);
        if (fx === 0 || fy === 0) continue;
        // k = b − m a with m = −F_x / F_y, so k = (b F_y + a F_x) / F_y.
        const top = at[1] * fy + at[0] * fx;
        if (top === 0) continue;
        const c = pAt(f, at);
        return expression(
          `The tangent line to $${pTex(f)} = ${c}$ at $${pointTex(at)}$ is $y = mx + k$. What is $k$? Give an exact number.`,
          fracTex(top, fy),
          {
            check: mvpyq(
              `(lambda F, a, b: b + d(F, [a, b], 0) / d(F, [a, b], 1) * a)(${pLambda(f)}, ${at[0]}, ${at[1]})`,
            ),
            explanation: `F_x = ${s(fx)} and F_y = ${s(fy)} at ${vText(at)}, so m = ${fracText(-fx, fy)}. The line passes through ${vText(at)}, so k = ${s(at[1])} − m × ${s(at[0])} = ${fracText(top, fy)}.`,
            hints: ["Find the slope m = −F_x / F_y at the point.", "Then k = y − m x at the point."],
          },
        );
      }
    },
  }),
];

export const generators = generated(templates);

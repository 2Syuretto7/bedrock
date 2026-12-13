import "server-only";
import { number, quick, short } from "@/content/make";
import { gaussPy, givenPy, normalCdf, pick, probpy, probpyr, round, three } from "@/content/probability";
import { generated, type Generator } from "@/engine/learn/items";

/** A number as an option is typed: rounded, with a plain minus sign. */
const opt = (x: number, places = 4) => String(round(x, places));

/** A number for an explanation, with a real minus sign. */
const txt = (x: number, places = 4) => String(round(x, places)).replace("-", "−");

/** A number for an explanation, bracketed when it is negative. */
const par = (x: number, places = 4) => (x < 0 ? `(${txt(x, places)})` : txt(x, places));

/** True when x sits so near a rounding boundary at 3 places that two careful computations might round it apart. */
const edgy = (x: number) => Math.abs(((x * 1000) % 1) - 0.5) < 1e-4;

/** True when x has at most three decimal places. */
const tidy = (x: number) => Math.abs(x * 1000 - Math.round(x * 1000)) < 1e-7;

/** A symmetric 2 × 2 matrix in TeX. */
const mat = (a: number, b: number, c: number) => `\\begin{pmatrix} ${a} & ${b} \\\\ ${b} & ${c} \\end{pmatrix}`;

/** a₁X₁ + a₂X₂ in TeX, with a₁ positive. */
function combo(a1: number, a2: number) {
  const first = a1 === 1 ? "X_1" : `${a1}X_1`;
  const size = Math.abs(a2) === 1 ? "" : String(Math.abs(a2));
  return `${first} ${a2 < 0 ? "-" : "+"} ${size}X_2`;
}

/** A positive definite 2 × 2 covariance matrix with whole entries, and a combination of its coordinates. */
function covariance(rng: Parameters<Generator["make"]>[0]) {
  for (;;) {
    const s11 = rng.int(1, 9);
    const s22 = rng.int(1, 9);
    const s12 = rng.int(-4, 4);
    if (s12 === 0 || s12 * s12 >= s11 * s22) continue;
    const a1 = rng.int(1, 3);
    const a2 = pick(rng, [-3, -2, -1, 1, 2, 3] as const);
    return { s11, s22, s12, a1, a2, v: a1 * a1 * s11 + a2 * a2 * s22 + 2 * a1 * a2 * s12 };
  }
}

/** A correlation in tenths, never 0. */
const RHOS = [
  -0.9, -0.8, -0.7, -0.6, -0.5, -0.4, -0.3, -0.2, -0.1, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9,
] as const;

/** A bivariate normal pair, (X, Y), with a value of Y to condition on. */
function pair(rng: Parameters<Generator["make"]>[0]) {
  const mx = rng.int(5, 30);
  const my = rng.int(10, 30);
  const sx = rng.int(1, 6);
  let sy = rng.int(1, 6);
  while (sy === sx) sy = rng.int(1, 6);
  const rho = pick(rng, RHOS);
  let d = 0;
  while (d === 0) d = rng.int(-3 * sy, 3 * sy);
  const y = my + d;
  const c = round(rho * sx * sy, 2);
  const mean = mx + (rho * sx * d) / sy;
  const S = `[[${sx * sx}, "${c}"], ["${c}", ${sy * sy}]]`;
  const m = `[${mx}, ${my}]`;
  return { mx, my, sx, sy, rho, d, y, mean, S, m, lo: mx - 15 * sx, hi: mx + 15 * sx };
}

/** The pair's description in a prompt. */
const words = (p: ReturnType<typeof pair>) =>
  `$X$ and $Y$ are jointly normal with means ${p.mx} and ${p.my}, standard deviations ${p.sx} and ${p.sy}, and $\\rho = ${p.rho}$.`;

const templates: Generator[] = [
  // The multivariate normal.
  quick({
    id: "prob.multivariate-normal.linear",
    concept: "prob.multivariate-normal",
    slot: "mn-normal",
    seconds: 50,
    make(rng) {
      for (;;) {
        const { s11, s22, s12, a1, a2, v } = covariance(rng);
        const diagonal = a1 * a1 * s11 + a2 * a2 * s22;
        // The covariance left out, its sign flipped, counted once, or the coefficients not squared.
        const wrong = three(
          String(v),
          [diagonal, diagonal - 2 * a1 * a2 * s12, diagonal + a1 * a2 * s12, a1 * s11 + a2 * s22 + 2 * a1 * a2 * s12]
            .filter((w) => w > 0)
            .map(String),
        );
        if (!wrong) continue;
        return {
          ...number(
            `$(X_1, X_2)$ is bivariate normal with covariance matrix $\\Sigma = ${mat(s11, s12, s22)}$. What is the variance of $${combo(a1, a2)}$?`,
            v,
            {
              check: probpy(`dot([${a1}, ${a2}], mv(M([[${s11}, ${s12}], [${s12}, ${s22}]]), [${a1}, ${a2}]))`),
              explanation: `With a = (${a1}, ${txt(a2)}), aᵀΣa = ${a1 * a1} × ${s11} + ${a2 * a2} × ${s22} + 2 × ${a1} × ${par(a2)} × ${par(s12)} = ${v}.`,
              hints: ["Var(aᵀX) = aᵀΣa.", "Square the coefficients on the diagonal, and count the covariance twice."],
            },
          ),
          wrong,
        };
      }
    },
  }),
  quick({
    id: "prob.multivariate-normal.correlation",
    concept: "prob.multivariate-normal",
    slot: "mn-normal",
    seconds: 45,
    make(rng) {
      for (;;) {
        const a = rng.int(1, 6);
        const b = rng.int(2, 6);
        if (a === b) continue;
        const rho = pick(rng, RHOS);
        const c = round(rho * a * b, 2);
        // The covariance itself, the variances not rooted, or one variance only.
        const wrong = three(
          opt(rho),
          [c, c / (a * a * b * b), c / (b * b), c / (a * a)]
            .filter((w) => Math.abs(w) < 1 || w === c)
            .map((w) => opt(w)),
        );
        if (!wrong) continue;
        return {
          ...number(
            `$(X_1, X_2) \\sim N(\\mu, \\Sigma)$ with $\\Sigma = ${mat(a * a, c, b * b)}$. What is the correlation of $X_1$ and $X_2$?`,
            rho,
            {
              check: probpy(
                `(lambda S: S[0][1] / math.sqrt(S[0][0] * S[1][1]))(M([[${a * a}, "${c}"], ["${c}", ${b * b}]]))`,
              ),
              explanation: `The standard deviations are √${a * a} = ${a} and √${b * b} = ${b}, so ρ = ${txt(c)}/(${a} × ${b}) = ${txt(rho)}.`,
              hints: ["The diagonal holds the variances.", "Divide the covariance by both standard deviations."],
            },
          ),
          wrong,
        };
      }
    },
  }),
  short({
    id: "prob.multivariate-normal.prob",
    concept: "prob.multivariate-normal",
    slot: "mn-normal",
    seconds: 150,
    make(rng) {
      for (;;) {
        const { s11, s22, s12, a1, a2, v } = covariance(rng);
        const m1 = rng.int(-3, 6);
        const m2 = rng.int(-3, 6);
        const mean = a1 * m1 + a2 * m2;
        const sd = Math.sqrt(v);
        const z = pick(rng, [-2, -1.5, -1, -0.5, 0.5, 1, 1.5, 2] as const);
        const c = Math.round(mean + z * sd);
        if (c === mean) continue;
        const above = rng.int(0, 1) === 1;
        const exact = (c - mean) / sd;
        const value = above ? 1 - normalCdf(exact) : normalCdf(exact);
        if (edgy(value) || value < 0.001 || value > 0.999) continue;
        return number(
          `$X_1$ and $X_2$ are jointly normal with means ${m1} and ${m2}, variances ${s11} and ${s22}, and $\\operatorname{Cov}(X_1, X_2) = ${s12}$. What is $P(${combo(a1, a2)} ${above ? ">" : "\\le"} ${c})$, to 3 decimal places?`,
          round(value, 3),
          {
            check: probpyr(
              `(lambda a, m, S: ${above ? "1 - " : ""}Phi((${c} - dot(a, m)) / math.sqrt(dot(a, mv(S, a)))))([${a1}, ${a2}], [${m1}, ${m2}], M([[${s11}, ${s12}], [${s12}, ${s22}]]))`,
              3,
            ),
            explanation: `${combo(a1, a2).replace("_1", "₁").replace("_2", "₂")} is normal, as a linear map of a normal pair, with mean ${a1} × ${par(m1)} + ${par(a2)} × ${par(m2)} = ${txt(mean)} and variance ${a1 * a1} × ${s11} + ${a2 * a2} × ${s22} + 2 × ${a1} × ${par(a2)} × ${par(s12)} = ${v}. So ${c} standardises to ${txt(exact, 3)}, and the chance is ${above ? `1 − Φ(${txt(exact, 3)})` : `Φ(${txt(exact, 3)})`} ≈ ${value.toFixed(3)}.`,
            hints: ["A combination of jointly normal variables is normal.", "Find its mean and its variance aᵀΣa."],
          },
        );
      }
    },
  }),

  // Marginals and conditionals.
  quick({
    id: "prob.gaussian-conditioning.mean",
    concept: "prob.gaussian-conditioning",
    slot: "mn-conditioning",
    seconds: 55,
    make(rng) {
      for (;;) {
        const p = pair(rng);
        if (!tidy(p.mean)) continue;
        const { mx, sx, sy, rho, d, y } = p;
        // The ratio of spreads left out or upside down, ρ left out, or no pull back at all.
        const wrong = three(
          opt(p.mean, 3),
          [mx + rho * d, mx + (rho * sy * d) / sx, mx + (sx * d) / sy, y]
            .filter((w) => rho < 0 || w >= 0)
            .map((w) => opt(w)),
        );
        if (!wrong) continue;
        return {
          ...number(`${words(p)} What is $E[X \\mid Y = ${y}]$?`, round(p.mean, 3), {
            check: probpyr(`${givenPy(p.S, p.m, y, p.lo, p.hi)}[0]`, 6),
            explanation: `E[X | Y = y] = μ_X + ρ(σ_X/σ_Y)(y − μ_Y) = ${mx} + ${par(rho)} × (${sx}/${sy}) × ${par(d)} = ${txt(p.mean, 3)}.`,
            hints: ["The conditional mean is μ_X + ρ(σ_X/σ_Y)(y − μ_Y).", "Find how far y is from μ_Y first."],
          }),
          wrong,
        };
      }
    },
  }),
  quick({
    id: "prob.gaussian-conditioning.variance",
    concept: "prob.gaussian-conditioning",
    slot: "mn-conditioning",
    seconds: 45,
    make(rng) {
      for (;;) {
        const kind = rng.int(0, 1);
        const p = pair(rng);
        const sd = kind === 1;
        const rho = sd ? pick(rng, [-0.8, -0.6, 0.6, 0.8] as const) : p.rho;
        const q = {
          ...p,
          rho,
          S: `[[${p.sx * p.sx}, "${round(rho * p.sx * p.sy, 2)}"], ["${round(rho * p.sx * p.sy, 2)}", ${p.sy * p.sy}]]`,
        };
        const { sx, sy, y } = q;
        const v = sx * sx * (1 - rho * rho);
        const right = sd ? Math.sqrt(v) : v;
        // The variance kept, ρ not squared, the spread not squared, or σ_Y in place of σ_X.
        const wrong = three(
          opt(right),
          (sd
            ? [sx * (1 - rho * rho), sx * Math.abs(rho), v, sy * Math.sqrt(1 - rho * rho)]
            : [sx * sx * (1 - Math.abs(rho)), sx * sx * rho * rho, sx * (1 - rho * rho), sy * sy * (1 - rho * rho)]
          ).map((w) => opt(w)),
        );
        if (!wrong) continue;
        return {
          ...number(
            `${words(q)} What is the ${sd ? "standard deviation" : "variance"} of $X$ given $Y = ${y}$?`,
            round(right, 4),
            {
              check: probpyr(`${sd ? "math.sqrt(" : "("}${givenPy(q.S, q.m, y, q.lo, q.hi)}[1])`, 6),
              explanation: `Var(X | Y = y) = σ_X²(1 − ρ²) = ${sx * sx} × (1 − ${txt(rho * rho)}) = ${txt(v)}${sd ? `, so the standard deviation is ${txt(right)}` : ""}, whatever y is.`,
              hints: ["The conditional variance is σ_X²(1 − ρ²).", "It does not depend on y."],
            },
          ),
          wrong,
        };
      }
    },
  }),
  short({
    id: "prob.gaussian-conditioning.prob",
    concept: "prob.gaussian-conditioning",
    slot: "mn-conditioning",
    seconds: 150,
    make(rng) {
      for (;;) {
        const p = pair(rng);
        if (!tidy(p.mean)) continue;
        const s = p.sx * Math.sqrt(1 - p.rho * p.rho);
        const z = pick(rng, [-2, -1.5, -1, -0.5, 0.5, 1, 1.5, 2] as const);
        const c = round(p.mean + z * s, 1);
        const above = rng.int(0, 1) === 1;
        const exact = (c - p.mean) / s;
        const value = above ? 1 - normalCdf(exact) : normalCdf(exact);
        if (edgy(value) || value < 0.001 || value > 0.999) continue;
        const f = gaussPy(p.S, p.m);
        const part = `mass(lambda x: f(x, ${p.y}), ${p.lo}, ${c}, 11) / mass(lambda x: f(x, ${p.y}), ${p.lo}, ${p.hi}, 11)`;
        return number(
          `${words(p)} What is $P(X ${above ? ">" : "\\le"} ${c} \\mid Y = ${p.y})$, to 3 decimal places?`,
          round(value, 3),
          {
            check: probpyr(`(lambda f: ${above ? "1 - " : ""}${part})(${f})`, 3),
            explanation: `Given Y = ${p.y}, X is normal with mean ${p.mx} + ${par(p.rho)} × (${p.sx}/${p.sy}) × ${par(p.d)} = ${txt(p.mean, 3)} and standard deviation ${p.sx}√(1 − ${txt(p.rho * p.rho)}) ≈ ${txt(s, 3)}. So ${c} standardises to ${txt(exact, 3)}, and the chance is ${above ? `1 − Φ(${txt(exact, 3)})` : `Φ(${txt(exact, 3)})`} ≈ ${value.toFixed(3)}.`,
            hints: ["Find the conditional mean and standard deviation first.", "Then standardise and use Φ."],
          },
        );
      }
    },
  }),
];

/** The generators for the multivariate normal, and its marginals and conditionals. */
export const generators = generated(templates);

import "server-only";
import { fracText } from "@/content/linear";
import { expression, number, quick, short } from "@/content/make";
import { dec, frac, normalCdf, pick, probpy, probpyq, probpyr, round, three } from "@/content/probability";
import { generated, type Generator } from "@/engine/learn/items";
import { normalQuantile } from "@/lib/viz/probability";

/** A number as an option is typed: rounded, with a plain minus sign. */
const opt = (x: number, places = 3) => String(round(x, places));

/** x^k in TeX: 1, x, x^{3}. */
const power = (k: number) => (k === 0 ? "" : k === 1 ? "x" : `x^{${k}}`);

/** Zeros, then a coefficient, as Python's list of polynomial coefficients for c x^k. */
const monomial = (k: number, c: string) => `[${"0, ".repeat(k)}${c}]`;

/** Shares of an interval for the power densities: [numerator, denominator]. */
const SHARES = [
  [1, 2],
  [1, 3],
  [2, 3],
  [1, 4],
  [3, 4],
] as const;

/** n factorial for the small n of the beta-shaped densities. */
const fact = (n: number): number => (n <= 1 ? 1 : n * fact(n - 1));

const templates: Generator[] = [
  // Densities.
  quick({
    id: "prob.densities.power",
    concept: "prob.densities",
    slot: "pc-densities",
    seconds: 50,
    make(rng) {
      for (;;) {
        const k = rng.int(1, 3);
        const b = rng.int(1, 4);
        const kind = rng.int(0, 2);
        const top = b ** (k + 1);
        const c = frac(k + 1, top);
        const density = `${c === "1" ? "" : c}${power(k)}`;
        const where = `on $[0, ${b}]$, and 0 elsewhere`;
        if (kind === 0) {
          const wrong = three(c, [frac(1, top), frac(k + 1, b ** k), frac(1, b), frac(k, top)]);
          if (!wrong) continue;
          return {
            ...expression(`$f(x) = c${power(k)}$ ${where}, is a density. What is $c$?`, c, {
              check: probpyq(`1 / pint(${monomial(k, "1")}, 0, ${b})`),
              explanation: `The area under c${k === 1 ? "x" : `x^${k}`} from 0 to ${b} is c × ${b}^${k + 1}/${k + 1} = c × ${fracText(top, k + 1)}. It must be 1, so c = ${fracText(k + 1, top)}.`,
              hints: ["A density's total area is 1.", `An antiderivative of x^${k} is x^${k + 1}/${k + 1}.`],
            }),
            wrong,
          };
        }
        if (kind === 1) {
          const [p, q] = pick(rng, SHARES);
          const t = frac(b * p, q);
          const right = frac(p ** (k + 1), q ** (k + 1));
          const wrong = three(right, [
            frac(p, q),
            frac(p ** k, q ** k),
            frac((k + 1) * p ** k, q ** k * b),
            frac(q ** (k + 1) - p ** (k + 1), q ** (k + 1)),
          ]);
          if (!wrong) continue;
          return {
            ...expression(`$X$ has density $f(x) = ${density}$ ${where}. What is $P(X \\le ${t})$?`, right, {
              check: probpyq(`pint(${monomial(k, `F(${k + 1}, ${top})`)}, 0, F(${b * p}, ${q}))`),
              explanation: `The CDF on [0, ${b}] is F(x) = ${b === 1 ? "x" : `(x/${b})`}^${k + 1}, the area so far. So P(X ≤ ${fracText(b * p, q)}) = (${fracText(p, q)})^${k + 1} = ${fracText(p ** (k + 1), q ** (k + 1))}.`,
              hints: ["Integrate the density from 0 up to the point.", "A density's height is not a probability."],
            }),
            wrong,
          };
        }
        const right = frac((k + 1) * b, k + 2);
        const wrong = three(right, [frac(b, 2), frac(k * b, k + 1), frac((k + 1) * b, k + 3), String(b)]);
        if (!wrong) continue;
        return {
          ...expression(`$X$ has density $f(x) = ${density}$ ${where}. What is $E[X]$?`, right, {
            check: probpyq(`pint(${monomial(k + 1, `F(${k + 1}, ${top})`)}, 0, ${b})`),
            explanation: `E[X] = ∫ x f(x) dx from 0 to ${b}: the integral of ${fracText(k + 1, top)} x^${k + 1}, which is ${fracText(k + 1, top)} × ${b}^${k + 2}/${k + 2} = ${fracText((k + 1) * b, k + 2)}.`,
            hints: ["E[X] = ∫ x f(x) dx.", "The density leans to the right, so the mean is past the middle."],
          }),
          wrong,
        };
      }
    },
  }),
  quick({
    id: "prob.densities.cdf",
    concept: "prob.densities",
    slot: "pc-densities",
    seconds: 50,
    make(rng) {
      for (;;) {
        const b = pick(rng, [4, 5, 10] as const);
        const m = rng.int(2, 3);
        const s = rng.int(0, b - 2);
        const t = rng.int(s + 1, b - 1);
        const kind = rng.int(0, 2);
        const Fx = (x: number) => x ** m / b ** m;
        const fx = (x: number) => (m * x ** (m - 1)) / b ** m;
        const [ask, right, mistakes] =
          kind === 0
            ? ([`P(${s} < X \\le ${t})`, Fx(t) - Fx(s), [Fx(t), Fx(t) + Fx(s), (t - s) / b, fx(t) - fx(s)]] as const)
            : kind === 1
              ? ([`P(X > ${t})`, 1 - Fx(t), [Fx(t), (b - t) / b, 1 - fx(t), fx(t)]] as const)
              : ([
                  `f(${t})`,
                  fx(t),
                  [Fx(t), (m * t ** (m - 1)) / b ** (m - 1), t ** (m - 1) / b ** m, Fx(t) / t],
                ] as const);
        const wrong = three(
          opt(right, 6),
          mistakes.filter((w) => w >= 0).map((w) => opt(w, 6)),
        );
        if (!wrong || (kind === 0 && s === 0)) continue;
        return {
          ...number(
            `$X$ has CDF $F(x) = x^{${m}}/${b ** m}$ for $0 \\le x \\le ${b}$, with $F = 0$ below 0 and $F = 1$ above ${b}. What is $${ask}$?`,
            round(right, 6),
            {
              check:
                kind === 2
                  ? probpy(`diff1(lambda h: (${t} + h) ** ${m} / F(${b ** m}))`)
                  : probpy(
                      `pint(${monomial(m - 1, `F(${m}, ${b ** m})`)}, ${kind === 0 ? s : t}, ${kind === 0 ? t : b})`,
                    ),
              explanation:
                kind === 0
                  ? `P(${s} < X ≤ ${t}) = F(${t}) − F(${s}) = ${opt(Fx(t), 6)} − ${opt(Fx(s), 6)} = ${opt(right, 6)}.`
                  : kind === 1
                    ? `P(X > ${t}) = 1 − F(${t}) = 1 − ${opt(Fx(t), 6)} = ${opt(right, 6)}.`
                    : `The density is the CDF's derivative: f(x) = ${m}${m === 2 ? "x" : "x²"}/${b ** m}, so f(${t}) = ${opt(right, 6)}. ${opt(Fx(t), 6)} is F(${t}), a probability, not the density.`,
              hints:
                kind === 2
                  ? ["f = F′.", "Differentiate xᵐ as m xᵐ⁻¹."]
                  : ["Read probabilities off the CDF.", "P(a < X ≤ b) = F(b) − F(a)."],
            },
          ),
          wrong,
        };
      }
    },
  }),
  short({
    id: "prob.densities.moments",
    concept: "prob.densities",
    slot: "pc-densities",
    seconds: 150,
    make(rng) {
      for (;;) {
        const j = rng.int(0, 4);
        const k = rng.int(1, 3);
        const kind = rng.int(0, 2);
        // The written question asks the variance for 6x(1 − x).
        if (j === 1 && k === 1 && kind === 2) continue;
        const n = j + k;
        const [p, q] =
          kind === 0
            ? [fact(n + 1), fact(j) * fact(k)]
            : kind === 1
              ? [j + 1, n + 2]
              : [(j + 1) * (k + 1), (n + 2) ** 2 * (n + 3)];
        const shape = `${power(j)}${k === 1 ? "(1 - x)" : `(1 - x)^{${k}}`}`;
        const asked = ["the constant $c$", "$E[X]$", "$\\operatorname{Var} X$"][kind];
        const poly = `[0] * ${j} + [math.comb(${k}, i) * (-1) ** i for i in range(${k + 1})]`;
        const py = [
          "1 / pint(p, 0, 1)",
          "pint([0] + p, 0, 1) / pint(p, 0, 1)",
          "pint([0, 0] + p, 0, 1) / pint(p, 0, 1) - (pint([0] + p, 0, 1) / pint(p, 0, 1)) ** 2",
        ][kind];
        const mean = fracText(j + 1, n + 2);
        return expression(
          `$X$ has density $f(x) = c\\,${shape}$ on $[0, 1]$, and 0 elsewhere, with $c$ the constant that makes it a density. What is ${asked}? Give an exact fraction.`,
          frac(p, q),
          {
            check: probpyq(`(lambda p: ${py})(${poly})`),
            explanation:
              kind === 0
                ? `Expand the shape and integrate from 0 to 1: its area is ${fracText(fact(j) * fact(k), fact(n + 1))}, so c is the reciprocal, ${fracText(p, q)}.`
                : kind === 1
                  ? `With c = ${fracText(fact(n + 1), fact(j) * fact(k))}, E[X] = c ∫ x × ${shape.replace(/[{}]/g, "")} dx = ${mean}.`
                  : `With c = ${fracText(fact(n + 1), fact(j) * fact(k))}, E[X] = ${mean} and E[X²] = ${fracText((j + 1) * (j + 2), (n + 2) * (n + 3))}, so Var X = E[X²] − E[X]² = ${fracText(p, q)}.`,
            hints:
              kind === 0
                ? ["Multiply out the brackets, then integrate term by term.", "c makes the total area 1."]
                : ["Find c first, from a total area of 1.", "Expand the brackets and integrate term by term."],
          },
        );
      }
    },
  }),

  // The uniform, exponential and normal.
  quick({
    id: "prob.continuous-families.uniform",
    concept: "prob.continuous-families",
    slot: "pc-exponential",
    seconds: 40,
    make(rng) {
      for (;;) {
        const a = rng.int(-3, 4);
        const w = rng.int(2, 10);
        const b = a + w;
        const kind = rng.int(0, 2);
        const t = rng.int(a + 1, b - 1);
        const [ask, right, mistakes, check, why] =
          kind === 0
            ? ([
                `P(X > ${t})`,
                frac(b - t, w),
                [frac(t - a, w), frac(1, w), frac(b - t, w + 1), b > 0 ? frac(b - t, b) : frac(t - a, w + 1)],
                `pint([F(1, ${w})], ${t}, ${b})`,
                `The density is 1/${w} on [${a}, ${b}], so the chance is the share of the length: (${b} − ${t})/${w} = ${fracText(b - t, w)}.`,
              ] as const)
            : kind === 1
              ? ([
                  "\\operatorname{Var} X",
                  frac(w * w, 12),
                  [frac(w, 12), frac(w * w, 3), frac(w * w, 4)],
                  `pint([0, 0, F(1, ${w})], ${a}, ${b}) - pint([0, F(1, ${w})], ${a}, ${b}) ** 2`,
                  `A uniform on an interval of length ${w} has variance ${w}²/12 = ${fracText(w * w, 12)}, wherever the interval sits.`,
                ] as const)
              : ([
                  `P(|X ${a + b < 0 ? "+" : "-"} ${frac(Math.abs(a + b), 2)}| < 1)`.replace("|X - 0|", "|X|"),
                  frac(2, w),
                  [frac(1, w), frac(2, w + 1), frac(w - 2, w), frac(1, 2)],
                  `pint([F(1, ${w})], F(${a + b}, 2) - 1, F(${a + b}, 2) + 1)`,
                  `The interval from ${fracText(a + b - 2, 2)} to ${fracText(a + b + 2, 2)} has length 2 and lies inside [${a}, ${b}], so its chance is 2/${w} = ${fracText(2, w)}.`,
                ] as const);
        if (kind === 2 && w < 3) continue;
        const wrong = three(right, [...mistakes]);
        if (!wrong) continue;
        return {
          ...expression(`$X \\sim \\text{Uniform}(${a}, ${b})$. What is $${ask}$?`, right, {
            check: probpyq(check),
            explanation: why.replace(/-(\d)/g, "−$1"),
            hints:
              kind === 1
                ? ["Var X = (b − a)²/12 for a uniform on [a, b]."]
                : ["The density is flat: 1 over the length of the interval.", "A chance is a share of the length."],
          }),
          wrong,
        };
      }
    },
  }),
  quick({
    id: "prob.continuous-families.exponential",
    concept: "prob.continuous-families",
    slot: "pc-exponential",
    seconds: 50,
    make(rng) {
      for (;;) {
        const byMean = rng.int(0, 1) === 1;
        const mean = pick(rng, [2, 4, 5, 10, 0.5] as const);
        const rate = pick(rng, [0.1, 0.2, 0.25, 0.5, 1, 2, 4] as const);
        const lam = byMean ? 1 / mean : rate;
        const given = byMean ? `$X$ is exponential with mean ${mean}` : `$X \\sim \\text{Exponential}(${rate})$`;
        const unit = byMean ? mean : 1 / rate;
        // Times on the scale of the mean.
        const s = round(unit * pick(rng, [0.5, 1, 1.5, 2] as const), 4);
        const t = round(unit * pick(rng, [0.5, 1, 2, 3] as const), 4);
        const st = round(s + t, 4);
        const kind = rng.int(0, 3);
        const tail = (x: number) => Math.exp(-lam * x);
        const [ask, exact, mistakes, py] =
          kind === 0
            ? ([
                `P(X > ${t})`,
                tail(t),
                [1 - tail(t), Math.exp(-t / lam), tail(2 * t)],
                `M(${t}, ${t} + 60 / lam)`,
              ] as const)
            : kind === 1
              ? ([
                  `P(X \\le ${t})`,
                  1 - tail(t),
                  [tail(t), 1 - Math.exp(-t / lam), lam * tail(t)],
                  `M(0, ${t})`,
                ] as const)
              : kind === 2
                ? ([
                    `P(${s} < X \\le ${st})`,
                    tail(s) - tail(st),
                    [1 - tail(t), tail(s) * tail(t), tail(st)],
                    `M(${s}, ${st})`,
                  ] as const)
                : ([
                    `P(X > ${st} \\mid X > ${s})`,
                    tail(t),
                    [tail(st), tail(s), 1 - tail(t)],
                    `M(${st}, ${st} + 60 / lam) / M(${s}, ${s} + 60 / lam)`,
                  ] as const);
        const right = round(exact);
        if (right === 0 || right === 1) continue;
        const wrong = three(
          opt(right),
          mistakes.map((m) => opt(m)).filter((m) => Number(m) > 0 && Number(m) < 1),
        );
        if (!wrong) continue;
        return {
          ...number(`${given}. What is $${ask}$, to 3 decimal places?`, right, {
            check: probpyr(
              `(lambda lam: (lambda M: ${py})(lambda a, b: mass(lambda x: lam * math.exp(-lam * x), a, b)))(${byMean ? `1 / ${mean}` : rate})`,
            ),
            explanation:
              (byMean ? `The rate is λ = 1/${mean}. ` : "") +
              (kind === 0
                ? `P(X > ${t}) = e^(−λ × ${t}) ≈ ${dec(right)}.`
                : kind === 1
                  ? `P(X ≤ ${t}) = 1 − e^(−λ × ${t}) ≈ ${dec(right)}.`
                  : kind === 2
                    ? `P(${s} < X ≤ ${st}) = e^(−λ × ${s}) − e^(−λ × ${st}) ≈ ${dec(right)}.`
                    : `The exponential forgets the first ${s}: the chance is P(X > ${t}) = e^(−λ × ${t}) ≈ ${dec(right)}.`),
            hints: [
              byMean ? "The rate is 1 over the mean." : "The tail is P(X > x) = e^(−λx).",
              kind === 3 ? "The exponential is memoryless." : "Work from the tail e^(−λx).",
            ],
          }),
          wrong,
        };
      }
    },
  }),
  quick({
    id: "prob.continuous-families.normal",
    concept: "prob.continuous-families",
    slot: "pc-normal",
    seconds: 55,
    make(rng) {
      for (;;) {
        const mu = pick(rng, [0, 10, 50, 100, 170] as const);
        const sigma = pick(rng, [2, 3, 4, 5, 10] as const);
        const z = pick(rng, [-2.5, -2, -1.5, -1, -0.5, 0.5, 1, 1.5, 2, 2.5] as const);
        const x = mu + z * sigma;
        const kind = rng.int(0, 2);
        const Phi = normalCdf;
        const slip = (x - mu) / (sigma * sigma);
        const [ask, exact, mistakes, py] =
          kind === 0
            ? ([`P(X \\le ${x})`, Phi(z), [1 - Phi(z), Phi(slip), Phi(z / 2)], `${mu} - 14 * ${sigma}, ${x}`] as const)
            : kind === 1
              ? ([
                  `P(X > ${x})`,
                  1 - Phi(z),
                  [Phi(z), 1 - Phi(slip), Phi(z / 2)],
                  `${x}, ${mu} + 14 * ${sigma}`,
                ] as const)
              : ([
                  `P(${mu - Math.abs(z) * sigma} \\le X \\le ${mu + Math.abs(z) * sigma})`,
                  2 * Phi(Math.abs(z)) - 1,
                  [Phi(Math.abs(z)), 2 * Phi(Math.abs(slip)) - 1, 1 - Phi(Math.abs(z))],
                  `${mu - Math.abs(z) * sigma}, ${mu + Math.abs(z) * sigma}`,
                ] as const);
        const right = round(exact);
        const wrong = three(
          opt(right),
          mistakes.map((m) => opt(m)).filter((m) => Number(m) > 0 && Number(m) < 1),
        );
        if (!wrong) continue;
        return {
          ...number(`$X \\sim N(${mu}, ${sigma * sigma})$. What is $${ask}$, to 3 decimal places?`, right, {
            check: probpyr(
              `mass(lambda x: math.exp(-(x - ${mu}) ** 2 / (2 * ${sigma * sigma})) / (${sigma} * math.sqrt(2 * math.pi)), ${py})`,
            ),
            explanation: (
              `σ = √${sigma * sigma} = ${sigma}, so ${kind === 2 ? `the ends are ${Math.abs(z)} standard deviations either side of the mean` : `${x} standardises to z = (${x} − ${mu})/${sigma} = ${z}`}. ` +
              (kind === 0
                ? `P(X ≤ ${x}) = Φ(${z}) ≈ ${dec(right)}.`
                : kind === 1
                  ? `P(X > ${x}) = 1 − Φ(${z}) ≈ ${dec(right)}.`
                  : `The chance is Φ(${Math.abs(z)}) − Φ(−${Math.abs(z)}) = 2Φ(${Math.abs(z)}) − 1 ≈ ${dec(right)}.`)
            ).replace(/-(\d)/g, "−$1"),
            hints: ["N(μ, σ²) names the variance; standardise with σ.", "Φ(−z) = 1 − Φ(z)."],
          }),
          wrong,
        };
      }
    },
  }),
  short({
    id: "prob.continuous-families.normal-inverse",
    concept: "prob.continuous-families",
    slot: "pc-normal",
    seconds: 100,
    make(rng) {
      for (;;) {
        const mu = pick(rng, [20, 50, 65, 100, 170, 500] as const);
        const sigma = pick(rng, [2, 4, 5, 8, 15, 25] as const);
        const q = pick(rng, [0.75, 0.8, 0.9, 0.95, 0.975, 0.99] as const);
        const kind = rng.int(0, 2);
        const z = normalQuantile(q);
        const exact = kind === 0 ? mu + sigma * z : kind === 1 ? mu - sigma * z : sigma * normalQuantile((1 + q) / 2);
        const value = round(exact, 2);
        // Keep clear of a rounding boundary, where two exact ways of working could round apart.
        if (Math.abs(Math.abs(exact * 100 - Math.round(exact * 100)) - 0.5) < 1e-6) continue;
        const pct = Math.round(q * 1000) / 10;
        const prompt =
          kind === 0
            ? `$X \\sim N(${mu}, ${sigma}^2)$. Find the value $c$ with $P(X \\le c) = ${q}$, to 2 decimal places.`
            : kind === 1
              ? `$X \\sim N(${mu}, ${sigma}^2)$. Find the value $c$ with $P(X \\ge c) = ${q}$, to 2 decimal places.`
              : `$X \\sim N(${mu}, ${sigma}^2)$. The middle ${pct} per cent of its probability lies between $${mu} - d$ and $${mu} + d$. Find $d$, to 2 decimal places.`;
        return {
          ...number(prompt, value, {
            check: probpyr(
              kind === 0
                ? `${mu} + ${sigma} * quantile(Phi, ${q}, -10, 10)`
                : kind === 1
                  ? `${mu} - ${sigma} * quantile(Phi, ${q}, -10, 10)`
                  : `${sigma} * quantile(Phi, (1 + ${q}) / 2, -10, 10)`,
              2,
            ),
            explanation:
              kind === 0
                ? `Standardise: Φ((c − ${mu})/${sigma}) = ${q}, so (c − ${mu})/${sigma} ≈ ${dec(z, 4)} and c ≈ ${value}.`
                : kind === 1
                  ? `P(X ≥ c) = ${q} means Φ((c − ${mu})/${sigma}) = ${round(1 - q, 3)}, so by symmetry (c − ${mu})/${sigma} ≈ −${dec(z, 4)} and c ≈ ${value}.`
                  : `The tails beyond ±d hold ${round((1 - q) / 2, 4)} each, so d/${sigma} is the z with Φ(z) = ${round((1 + q) / 2, 4)}, about ${dec(normalQuantile((1 + q) / 2), 4)}, and d ≈ ${value}.`,
            hints: [
              "Standardise, then find the z that Φ sends to the chance you need.",
              kind === 2 ? "Each tail holds half of what is left over." : "Φ(−z) = 1 − Φ(z).",
            ],
          }),
          key: { kind: "number", value, tolerance: 0.005 },
        };
      }
    },
  }),
];

export const generators = generated(templates);

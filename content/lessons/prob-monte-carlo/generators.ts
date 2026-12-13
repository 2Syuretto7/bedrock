import "server-only";
import { number, quick, short } from "@/content/make";
import { pick, probpy, probpyr, round, three } from "@/content/probability";
import { generated, type Generator } from "@/engine/learn/items";

/** A number as an option is typed: rounded, with a plain minus sign. */
const opt = (x: number, places = 4) => String(round(x, places));

/** A number for an explanation, with a real minus sign. */
const txt = (x: number, places = 4) => String(round(x, places)).replace("-", "−");

/** True when x sits so near a rounding boundary at `places` places that two careful computations might round it apart. */
const edgy = (x: number, places = 3) => Math.abs(((x * 10 ** places) % 1) - 0.5) < 1e-4;

/** "= x" when x is exact at 4 decimal places, and "≈ x" to 4 places otherwise. */
const equals = (x: number) =>
  Math.abs(x * 10000 - Math.round(x * 10000)) < 1e-7 ? `= ${txt(x)}` : `≈ ${x.toFixed(4)}`;

/** A whole number as subscript digits: 12 as ₁₂. */
const sub = (n: number) => String(n).replace(/\d/g, (d) => "₀₁₂₃₄₅₆₇₈₉"[Number(d)]);

/** A power as superscript digits, empty for the first power: x³. */
const sup = (n: number) => (n === 1 ? "" : String(n).replace(/\d/g, (d) => "⁰¹²³⁴⁵⁶⁷⁸⁹"[Number(d)]));

/** The exponential density with rate r, in TeX. */
const rate = (r: number) => (r === 1 ? "e^{-x}" : `${r}e^{-${r}x}`);

/** The standard normal density. */
const phi = (x: number) => Math.exp((-x * x) / 2) / Math.sqrt(2 * Math.PI);

const templates: Generator[] = [
  // Monte Carlo estimates.
  quick({
    id: "prob.monte-carlo.se",
    concept: "prob.monte-carlo",
    slot: "mo-mc",
    seconds: 50,
    make(rng) {
      for (;;) {
        const root = pick(rng, [10, 20, 25, 40, 50, 100] as const);
        const n = root * root;
        const s = rng.int(1, 20);
        const se = s / root;
        if (rng.int(0, 1) === 0) {
          // The standard deviation over n, the variance over n, or the interval's half-width.
          const wrong = three(opt(se), [opt(s / n), opt((s * s) / n), opt(1.96 * se), opt(s)]);
          if (!wrong) continue;
          return {
            ...number(
              `${n} independent draws of $g(X)$ have sample standard deviation ${s}. What is the standard error of their mean?`,
              round(se, 4),
              {
                check: probpy(`F(${s}) / F(${root})`),
                explanation: `The standard error is s/√n = ${s}/√${n} = ${s}/${root} = ${txt(se)}.`,
                hints: ["The standard error of a mean is s/√n.", `√${n} = ${root}.`],
              },
            ),
            wrong,
          };
        }
        const mean = rng.int(10, 400) / 10;
        const upper = rng.int(0, 1) === 1;
        const sign = upper ? 1 : -1;
        const end = mean + sign * 1.96 * se;
        // The standard deviation in place of the standard error, no 1.96, or the standard deviation over n.
        const wrong = three(
          opt(end),
          [mean + sign * 1.96 * s, mean + sign * se, mean + sign * ((1.96 * s) / n), mean]
            .filter((w) => w >= 0)
            .map((w) => opt(w)),
        );
        if (!wrong) continue;
        return {
          ...number(
            `The mean of ${n} Monte Carlo draws is ${mean}, and their sample standard deviation is ${s}. What is the ${upper ? "upper" : "lower"} end of the approximate 95 per cent interval?`,
            round(end, 4),
            {
              check: probpy(`F("${mean}") ${upper ? "+" : "-"} F("1.96") * ${s} / F(${root})`),
              explanation: `The standard error is ${s}/√${n} = ${txt(se)}, so the interval is ${mean} ± 1.96 × ${txt(se)}, and its ${upper ? "upper" : "lower"} end is ${txt(end)}.`,
              hints: ["Find the standard error first.", "The interval is the estimate ± 1.96 standard errors."],
            },
          ),
          wrong,
        };
      }
    },
  }),
  quick({
    id: "prob.monte-carlo.draws",
    concept: "prob.monte-carlo",
    slot: "mo-mc",
    seconds: 50,
    make(rng) {
      for (;;) {
        if (rng.int(0, 1) === 0) {
          const sigma = rng.int(1, 12);
          const per = pick(rng, [2, 4, 5, 10, 20, 50, 100] as const);
          const e = 1 / per;
          const n = (sigma * per) ** 2;
          // σ/e unsquared, twice the answer, or σ² over e.
          const wrong = three(String(n), [String(sigma * per), String(2 * n), String(sigma * sigma * per)]);
          if (!wrong) continue;
          return {
            ...number(
              `Each draw of $g(X)$ has standard deviation ${sigma}. What is the least number of draws for which the Monte Carlo estimate has standard error at most ${e}?`,
              n,
              {
                check: probpy(`math.ceil((${sigma} / F(1, ${per})) ** 2)`),
                explanation: `Need ${sigma}/√n ≤ ${e}, so √n ≥ ${sigma * per} and n ≥ ${n}.`,
                hints: [`Set ${sigma}/√n ≤ ${e}.`, "Square both sides to solve for n."],
              },
            ),
            wrong,
          };
        }
        const a = rng.int(1, 40) / 100;
        const k = pick(rng, [4, 9, 16, 25, 100] as const);
        const right = a / Math.sqrt(k);
        if (Math.abs(right * 10000 - Math.round(right * 10000)) > 1e-7) continue;
        // Divided by k, multiplied by √k, or always halved.
        const wrong = three(opt(right), [opt(a / k), opt(a * Math.sqrt(k)), opt(a / 2), opt(a)]);
        if (!wrong) continue;
        return {
          ...number(
            `A Monte Carlo estimate from $n$ draws has standard error ${a}. What will its standard error be with $${k}n$ draws?`,
            round(right, 4),
            {
              check: probpy(`F("${a}") / F(${Math.sqrt(k)})`),
              explanation: `The standard error is σ/√n, and √(${k}n) = ${Math.sqrt(k)}√n, so it is divided by ${Math.sqrt(k)}: ${txt(right)}.`,
              hints: ["The standard error falls like 1/√n.", `What is √${k}?`],
            },
          ),
          wrong,
        };
      }
    },
  }),
  short({
    id: "prob.monte-carlo.bernoulli",
    concept: "prob.monte-carlo",
    slot: "mo-mc",
    seconds: 120,
    make(rng) {
      for (;;) {
        const n = pick(rng, [100, 200, 500, 1000, 2500, 5000, 10000] as const);
        if (rng.int(0, 2) === 0) {
          const se = 4 * Math.sqrt(((Math.PI / 4) * (1 - Math.PI / 4)) / n);
          if (edgy(se, 4)) continue;
          return number(
            `$\\pi$ is estimated as 4 times the share of ${n} uniform darts in the unit square that land in the quarter circle $x^2 + y^2 \\le 1$. What is the standard error of the estimate, to 4 decimal places?`,
            round(se, 4),
            {
              check: probpyr(`4 * math.sqrt(Var({0: 1 - math.pi / 4, 1: math.pi / 4}) / ${n})`, 4),
              explanation: `A dart hits with chance π/4 ≈ 0.7854, so the share has standard error √(0.7854 × 0.2146/${n}), and four times the share has four times that: ≈ ${se.toFixed(4)}.`,
              hints: ["Find the standard error of the share first.", "Multiplying by 4 multiplies it by 4."],
            },
          );
        }
        const p = pick(rng, [0.05, 0.1, 0.2, 0.25, 0.3, 0.4, 0.5, 0.6, 0.7, 0.75, 0.8, 0.9] as const);
        const se = Math.sqrt((p * (1 - p)) / n);
        if (edgy(se, 4)) continue;
        return number(
          `A region of the unit square has area ${p}, and its area is estimated by the share of ${n} uniform darts that land in it. What is the standard error of the estimate, to 4 decimal places?`,
          round(se, 4),
          {
            check: probpyr(`math.sqrt(Var({0: 1 - F("${p}"), 1: F("${p}")}) / ${n})`, 4),
            explanation: `Each dart is a Bernoulli draw with variance ${p} × ${round(1 - p, 2)} = ${round(p * (1 - p), 4)}, so the share has standard error √(${round(p * (1 - p), 4)}/${n}) ≈ ${se.toFixed(4)}.`,
            hints: ["A hit or a miss is a Bernoulli draw with variance p(1 − p).", "Divide by n and take the root."],
          },
        );
      }
    },
  }),

  // Importance and rejection sampling.
  quick({
    id: "prob.importance-sampling.weight",
    concept: "prob.importance-sampling",
    slot: "mo-importance",
    seconds: 60,
    make(rng) {
      for (;;) {
        if (rng.int(0, 1) === 0) {
          const mu = pick(rng, [1, 1.5, 2, 2.5] as const);
          const y = mu + pick(rng, [-1, -0.5, 0, 0.5, 1] as const);
          const w = Math.exp((mu * mu) / 2 - mu * y);
          if (w < 0.001 || edgy(w, 4)) continue;
          // The weight upside down, the target's density alone, the proposal's alone, or the constant left out.
          const wrong = three(
            opt(w),
            [1 / w, phi(y), phi(y - mu), Math.exp(-mu * y)].filter((v) => v >= 0.0001).map((v) => opt(v)),
          );
          if (!wrong) continue;
          return {
            ...number(
              `To estimate a chance for a standard normal, draws come instead from $N(${mu}, 1)$. What is the importance weight $p(y)/q(y)$ of a draw $y = ${y}$, to 4 decimal places?`,
              round(w, 4),
              {
                check: probpyr(`math.exp(-(${y} ** 2) / 2) / math.exp(-((${y} - ${mu}) ** 2) / 2)`, 4),
                explanation: `The normal constants cancel: p(y)/q(y) = e^(−y²/2 + (y − ${mu})²/2) = e^(${txt((mu * mu) / 2)} − ${mu}y), and at y = ${y} that is e^(${txt((mu * mu) / 2 - mu * y)}) ≈ ${w.toFixed(4)}.`,
                hints: ["The weight is the target's density over the proposal's.", "The constants 1/√(2π) cancel."],
              },
            ),
            wrong,
          };
        }
        const a = pick(rng, [1, 2, 3] as const);
        const b = pick(rng, [0.5, 1, 2] as const);
        if (a === b) continue;
        const x = pick(rng, [0.5, 1, 1.5, 2, 3] as const);
        const w = (a / b) * Math.exp(-(a - b) * x);
        if (w < 0.001 || edgy(w, 4)) continue;
        // The weight upside down, either density alone, or the ratio of rates left out.
        const wrong = three(
          opt(w),
          [1 / w, a * Math.exp(-a * x), b * Math.exp(-b * x), Math.exp(-(a - b) * x)]
            .filter((v) => v >= 0.0001)
            .map((v) => opt(v)),
        );
        if (!wrong) continue;
        return {
          ...number(
            `$X$ has density $${rate(a)}$ on $x \\ge 0$, and draws come instead from the density $${rate(b)}$. What is the importance weight at $x = ${x}$, to 4 decimal places?`,
            round(w, 4),
            {
              check: probpyr(`(${a} * math.exp(-${a} * ${x})) / (${b} * math.exp(-${b} * ${x}))`, 4),
              explanation: `w(x) = p(x)/q(x) = (${a}/${b})e^(−${txt(a - b)}x), and at x = ${x} that is ≈ ${w.toFixed(4)}.`,
              hints: ["The weight is p/q: the target's density over the proposal's.", `Evaluate both at ${x}.`],
            },
          ),
          wrong,
        };
      }
    },
  }),
  quick({
    id: "prob.importance-sampling.reject",
    concept: "prob.importance-sampling",
    slot: "mo-importance",
    seconds: 50,
    make(rng) {
      for (;;) {
        const k = rng.int(1, 5);
        const density = `${k + 1}x${k === 1 ? "" : `^${k}`}`;
        const kind = rng.int(0, 3);
        const lead = `Rejection sampling draws from $p(x) = ${density}$ on $[0, 1]$ with uniform proposals and the smallest $M$ that works.`;
        if (kind === 0) {
          // M itself, or the share rejected.
          const right = 1 / (k + 1);
          if (edgy(right, 4)) continue;
          const wrong = three(opt(right), [opt(k + 1), opt(k / (k + 1)), opt(1 / k), opt(1 / (k + 2))]);
          if (!wrong) continue;
          return {
            ...number(`${lead} What share of proposals is accepted, to 4 decimal places?`, round(right, 4), {
              check: probpyr(`1 / max(${k + 1} * F(j, 100) ** ${k} for j in range(101))`, 4),
              explanation: `p is largest at 1, where it is ${k + 1}, so M = ${k + 1}, and a share 1/M = 1/${k + 1} ${equals(right)} is accepted.`,
              hints: ["M is the largest value of p/q, and here q = 1.", "The share accepted is 1/M."],
            }),
            wrong,
          };
        }
        const x = rng.int(1, 19) / 20;
        const right = x ** k;
        if (right < 0.01 || edgy(right, 4)) continue;
        // p alone, or the wrong power, or the chance of rejection.
        const wrong = three(opt(right), [
          opt((k + 1) * right),
          opt(x ** (k + 1)),
          opt(1 - right),
          opt(right / (k + 1)),
        ]);
        if (!wrong) continue;
        return {
          ...number(`${lead} With what chance is a proposal at $x = ${x}$ accepted?`, round(right, 4), {
            check: probpyr(
              `(lambda x: ${k + 1} * x ** ${k} / max(${k + 1} * F(j, 100) ** ${k} for j in range(101)))(F("${x}"))`,
              4,
            ),
            explanation: `M = ${k + 1}, the largest value of p, so a proposal at x is accepted with chance p(x)/M = x${sup(k)}: ${x}${sup(k)} = ${txt(right)}.`,
            hints: ["Accept with chance p(x)/(Mq(x)), with q(x) = 1.", "M is the largest value of p on [0, 1]."],
          }),
          wrong,
        };
      }
    },
  }),
  short({
    id: "prob.importance-sampling.estimate",
    concept: "prob.importance-sampling",
    slot: "mo-importance",
    seconds: 120,
    make(rng) {
      for (;;) {
        const n = rng.int(4, 5);
        const gs = Array.from({ length: n }, () => rng.int(0, 9));
        const ws = Array.from({ length: n }, () => pick(rng, [0.25, 0.5, 1, 1.5, 2, 2.5, 3] as const));
        const total = gs.reduce((a, g, i) => a + g * ws[i], 0);
        const selfNormalised = rng.int(0, 1) === 1;
        const value = selfNormalised ? total / ws.reduce((a, b) => a + b, 0) : total / n;
        if (edgy(value, 4)) continue;
        const products = gs.map((g, i) => `${g} × ${ws[i]}`).join(" + ");
        return number(
          selfNormalised
            ? `A target density is known only up to a constant. ${n === 4 ? "Four" : "Five"} draws from a proposal give values of $g$ of ${gs.join(", ")}, with unnormalised weights ${ws.join(", ")}. What is the self-normalised importance-sampling estimate of $E[g(X)]$, to 4 decimal places?`
            : `${n === 4 ? "Four" : "Five"} draws from a proposal give values of $g$ of ${gs.join(", ")}, with importance weights ${ws.join(", ")}. What is the importance-sampling estimate of $E[g(X)]$, to 4 decimal places?`,
          round(value, 4),
          {
            check: probpyr(
              `(lambda g, w: sum(a * F(b) for a, b in zip(g, w)) / ${selfNormalised ? "sum(F(b) for b in w)" : "len(g)"})([${gs.join(", ")}], [${ws.map((w) => `"${w}"`).join(", ")}])`,
              4,
            ),
            explanation: selfNormalised
              ? `Divide the weighted total by the total weight: (${products})/(${ws.join(" + ")}) = ${txt(total)}/${txt(ws.reduce((a, b) => a + b, 0))} ${equals(value)}.`
              : `Average g × w over the draws: (${products})/${n} = ${txt(total)}/${n} = ${txt(value)}.`,
            hints: [
              "Multiply each value of g by its weight.",
              selfNormalised ? "Divide by the sum of the weights." : "Divide by the number of draws.",
            ],
          },
        );
      }
    },
  }),

  // Markov chain Monte Carlo.
  quick({
    id: "prob.mcmc.accept",
    concept: "prob.mcmc",
    slot: "mo-mcmc",
    seconds: 45,
    make(rng) {
      for (;;) {
        const k = rng.int(3, 5);
        const f = Array.from({ length: k }, () => rng.int(1, 9));
        const i = rng.int(0, k - 1);
        const j = rng.int(0, k - 1);
        if (i === j || f[j] >= f[i]) continue;
        const ratio = f[j] / f[i];
        if (edgy(ratio, 4)) continue;
        const sum = f.reduce((a, b) => a + b, 0);
        // The ratio upside down, the target's chance of the new state, or the chance of refusing.
        const wrong = three(opt(ratio), [opt(f[i] / f[j]), opt(f[j] / sum), opt(1 - ratio), opt(1)]);
        if (!wrong) continue;
        return {
          ...number(
            `Metropolis targets $\\pi \\propto (${f.join(", ")})$ on states 1 to ${k}. From state ${i + 1} it proposes state ${j + 1}. With what chance is the proposal accepted, to 4 decimal places?`,
            round(ratio, 4),
            {
              check: probpyr(`min(1, F(${f[j]}, ${f[i]}))`, 4),
              explanation: `The chance is min(1, f${sub(j + 1)}/f${sub(i + 1)}) = min(1, ${f[j]}/${f[i]}) ${equals(ratio)}; the unknown total of π cancels.`,
              hints: [
                "Accept with chance min(1, f_new/f_old).",
                "A move to a less likely state is accepted only sometimes.",
              ],
            },
          ),
          wrong,
        };
      }
    },
  }),
  quick({
    id: "prob.mcmc.balance",
    concept: "prob.mcmc",
    slot: "mo-mcmc",
    seconds: 50,
    make(rng) {
      for (;;) {
        const a = rng.int(1, 9) / 10;
        const b = round(1 - a, 1);
        const p = rng.int(1, 9) / 10;
        const right = (a * p) / b;
        if (right > 1 || edgy(right, 4)) continue;
        // The same chance both ways, the ratio upside down, or the flow left undivided.
        const wrong = three(opt(right), [opt(p), opt((b * p) / a), opt(a * p)]);
        if (!wrong) continue;
        return {
          ...number(
            `A chain on two states with $\\pi = (${a}, ${b})$ has $p_{12} = ${p}$. What must $p_{21}$ be for detailed balance, to 4 decimal places?`,
            round(right, 4),
            {
              check: probpyr(`F("${a}") * F("${p}") / F("${b}")`, 4),
              explanation: `π₁p₁₂ = π₂p₂₁ gives ${a} × ${p} = ${b} × p₂₁, so p₂₁ = ${txt(a * p)}/${b} ${equals(right)}.`,
              hints: ["Detailed balance is π_i p_ij = π_j p_ji.", "Solve for p₂₁."],
            },
          ),
          wrong,
        };
      }
    },
  }),
  short({
    id: "prob.mcmc.normal",
    concept: "prob.mcmc",
    slot: "mo-mcmc",
    seconds: 120,
    make(rng) {
      for (;;) {
        const mu = rng.int(0, 5);
        const sigma = pick(rng, [1, 2, 3] as const);
        const x = mu + rng.int(-6, 6) / 2;
        const y = x + pick(rng, [-1.5, -1, -0.5, 0.5, 1, 1.5] as const);
        const exponent = ((x - mu) ** 2 - (y - mu) ** 2) / (2 * sigma * sigma);
        if (exponent >= 0) continue;
        const value = Math.exp(exponent);
        if (value < 0.001 || edgy(value)) continue;
        return number(
          `Random-walk Metropolis targets $N(${mu}, ${sigma * sigma})$. The chain is at $x = ${x}$ and proposes $y = ${y}$. With what chance is the proposal accepted, to 3 decimal places?`,
          round(value, 3),
          {
            check: probpyr(
              `min(1, math.exp(-((${y} - ${mu}) ** 2) / (2 * ${sigma * sigma})) / math.exp(-((${x} - ${mu}) ** 2) / (2 * ${sigma * sigma})))`,
              3,
            ),
            explanation: `The chance is min(1, e^(−(y − μ)²/(2σ²))/e^(−(x − μ)²/(2σ²))) = e^((${txt((x - mu) ** 2)} − ${txt((y - mu) ** 2)})/${2 * sigma * sigma}) ≈ ${value.toFixed(3)}, as y is further from the mean than x.`,
            hints: ["The normal constant cancels in the ratio.", "Compare (y − μ)² with (x − μ)²."],
          },
        );
      }
    },
  }),
];

/** The generators for Monte Carlo, importance and rejection sampling, and Markov chain Monte Carlo. */
export const generators = generated(templates);

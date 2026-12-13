import "server-only";
import { fracText } from "@/content/linear";
import { expression, number, quick, short } from "@/content/make";
import { frac, pick, probpy, probpyq, round, three } from "@/content/probability";
import { generated, type Generator } from "@/engine/learn/items";

/** A number as an option is typed: rounded, with a plain minus sign. */
const opt = (x: number, places = 4) => String(round(x, places));

/** The greatest common divisor, for fractions built here. */
const gcd = (a: number, b: number): number => (b === 0 ? Math.abs(a) : gcd(b, a % b));

/** p/q for a decimal such as 2.5: [5, 2]. */
const halves = (x: number): [number, number] => (Number.isInteger(x) ? [x, 1] : [Math.round(2 * x), 2]);

const templates: Generator[] = [
  // Markov's and Chebyshev's inequalities.
  quick({
    id: "prob.markov-chebyshev.bound",
    concept: "prob.markov-chebyshev",
    slot: "pl-inequalities",
    seconds: 45,
    make(rng) {
      for (;;) {
        const kind = rng.int(0, 2);
        if (kind === 0) {
          const m = rng.int(1, 12);
          const a = rng.int(m + 1, 5 * m + 4);
          const right = frac(m, a);
          // The complement, the threshold squared, or the mean left out.
          const wrong = three(right, [frac(a - m, a), frac(m, a * a), frac(1, a)]);
          if (!wrong) continue;
          return {
            ...expression(
              `$X \\ge 0$ has mean ${m}. What bound does Markov's inequality give on $P(X \\ge ${a})$?`,
              right,
              {
                check: probpyq(`F(${m}, ${a})`),
                explanation: `P(X ≥ ${a}) ≤ E[X]/${a} = ${m}/${a}${fracText(m, a) === `${m}/${a}` ? "" : ` = ${fracText(m, a)}`}.`,
                hints: ["Markov divides the mean by the threshold.", "E[X]/a."],
              },
            ),
            wrong,
          };
        }
        if (kind === 1) {
          const sigma = rng.int(1, 6);
          const k = rng.int(sigma + 1, 4 * sigma);
          const mu = rng.int(0, 60);
          const right = frac(sigma * sigma, k * k);
          // The standard deviation for the variance, the complement, or k left unsquared.
          const wrong = three(right, [
            frac(sigma, k),
            frac(k * k - sigma * sigma, k * k),
            frac(sigma * sigma, k * k * k),
          ]);
          if (!wrong) continue;
          return {
            ...expression(
              `$X$ has mean ${mu} and standard deviation ${sigma}. What bound does Chebyshev's inequality give on $P(|X - ${mu}| \\ge ${k})$?`,
              right,
              {
                check: probpyq(`F(${sigma}) ** 2 / F(${k}) ** 2`),
                explanation: `The variance is ${sigma * sigma}, so the bound is ${sigma * sigma}/${k}² = ${fracText(sigma * sigma, k * k)}.`,
                hints: ["Chebyshev divides the variance, not the standard deviation.", "σ²/k²."],
              },
            ),
            wrong,
          };
        }
        const c = pick(rng, [1.5, 2, 2.5, 3, 4, 5, 10] as const);
        const [cn, cd] = halves(c);
        const right = frac(cn * cn - cd * cd, cn * cn);
        // The far part, 1/c in place of 1/c², or both tails counted twice.
        const wrong = three(right, [frac(cd * cd, cn * cn), frac(cn - cd, cn), frac(cn * cn - 2 * cd * cd, cn * cn)]);
        if (!wrong) continue;
        return {
          ...expression(
            `By Chebyshev's inequality, at least what fraction of any law with a variance lies strictly within ${c} standard deviations of its mean?`,
            right,
            {
              check: probpyq(`1 - 1 / F(${cn}, ${cd}) ** 2`),
              explanation: `At most 1/${c}² = ${fracText(cd * cd, cn * cn)} lies ${c} standard deviations or more away, so at least 1 − ${fracText(cd * cd, cn * cn)} = ${fracText(cn * cn - cd * cd, cn * cn)} lies within.`,
              hints: ["Bound the chance of being far, then take the complement.", `Put k = ${c}σ.`],
            },
          ),
          wrong,
        };
      }
    },
  }),
  quick({
    id: "prob.markov-chebyshev.die",
    concept: "prob.markov-chebyshev",
    slot: "pl-inequalities",
    seconds: 55,
    make(rng) {
      for (;;) {
        const s = pick(rng, [4, 6, 8, 10, 12, 16, 20, 30] as const);
        const faces = Array.from({ length: s }, (_, i) => i + 1);
        const intro = `A fair ${s}-sided die, numbered 1 to ${s}, shows $X$.`;
        if (rng.int(0, 1) === 0) {
          const a = rng.int(Math.ceil((s + 1) / 2) + 1, s);
          // E[X]/a = ((s + 1)/2)/a.
          const right = frac(s + 1, 2 * a);
          const truth = frac(s - a + 1, s);
          const wrong = three(right, [truth, frac(2 * a - s - 1, 2 * a), frac(1, a)]);
          if (!wrong) continue;
          return {
            ...expression(`${intro} What bound does Markov's inequality give on $P(X \\ge ${a})$?`, right, {
              check: probpyq(`E(law(lambda x: x, list(range(1, ${s} + 1)))) / ${a}`),
              explanation: `E[X] = ${(s + 1) / 2}, so the bound is ${(s + 1) / 2}/${a} = ${fracText(s + 1, 2 * a)}. The true chance is ${fracText(s - a + 1, s)}: Markov knows only the mean.`,
              hints: ["Find the die's mean.", `Divide it by ${a}.`],
            }),
            wrong,
          };
        }
        // Var X = (s² − 1)/12; k is a half-integer or whole distance with the bound below 1.
        const k = pick(rng, [1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5, 6, 7, 8, 10, 12] as const);
        const [kn, kd] = halves(k);
        const varTop = s * s - 1;
        if (varTop * kd * kd >= 12 * kn * kn) continue;
        const right = frac(varTop * kd * kd, 12 * kn * kn);
        const mean = (s + 1) / 2;
        const far = faces.filter((x) => Math.abs(x - mean) >= k).length;
        if (far === 0) continue;
        const wrong = three(right, [
          frac(far, s),
          frac(12 * kn * kn - varTop * kd * kd, 12 * kn * kn),
          frac(varTop * kd, 12 * kn),
        ]);
        if (!wrong) continue;
        return {
          ...expression(
            `${intro} What bound does Chebyshev's inequality give on $P(|X - ${mean}| \\ge ${k})$?`,
            right,
            {
              check: probpyq(`Var(law(lambda x: x, list(range(1, ${s} + 1)))) / F(${kn}, ${kd}) ** 2`),
              explanation: `The die has variance (${s}² − 1)/12 = ${fracText(varTop, 12)}, so the bound is ${fracText(varTop, 12)}/${k}² = ${fracText(varTop * kd * kd, 12 * kn * kn)}. The true chance is ${fracText(far, s)}.`,
              hints: ["A fair die numbered 1 to s has variance (s² − 1)/12.", "σ²/k²."],
            },
          ),
          wrong,
        };
      }
    },
  }),
  short({
    id: "prob.markov-chebyshev.binomial",
    concept: "prob.markov-chebyshev",
    slot: "pl-inequalities",
    seconds: 120,
    make(rng) {
      for (;;) {
        const q = pick(rng, [2, 3, 4, 5, 10] as const);
        const n = q * rng.int(4, 40);
        const mean = n / q;
        const k = rng.int(2, 30);
        // A threshold the binomial can reach, within its mean of the mean.
        if (k > mean || mean + k > n) continue;
        // Var = n (1/q)(1 − 1/q) = n (q − 1)/q².
        const [vt, vb] = [n * (q - 1), q * q];
        if (vt * 1 >= vb * k * k) continue;
        const oneSided = rng.int(0, 1) === 1;
        const g = gcd(vt, vb * k * k);
        return expression(
          `$X \\sim \\text{Binomial}(${n}, \\tfrac{1}{${q}})$. What bound does Chebyshev's inequality give on $P(${oneSided ? `X \\ge ${mean + k}` : `|X - ${mean}| \\ge ${k}`})$? Give an exact fraction.`,
          frac(vt / g, (vb * k * k) / g),
          {
            check: probpyq(`Var(binom(${n}, F(1, ${q}))) / ${k} ** 2`),
            explanation: `X has mean ${mean} and variance np(1 − p) = ${n} × 1/${q} × ${q - 1}/${q} = ${fracText(vt, vb)}.${oneSided ? ` X ≥ ${mean + k} puts X at least ${k} above its mean, so its chance is at most P(|X − ${mean}| ≥ ${k}).` : ""} Chebyshev gives (${fracText(vt, vb)})/${k}² = ${fracText(vt, vb * k * k)}.`,
            hints: ["A binomial has variance np(1 − p).", oneSided ? "One tail is part of both." : "σ²/k²."],
          },
        );
      }
    },
  }),

  // The weak law of large numbers.
  quick({
    id: "prob.lln.spread",
    concept: "prob.lln",
    slot: "pl-lln",
    seconds: 45,
    make(rng) {
      for (;;) {
        const sigma = rng.int(1, 20);
        const root = pick(rng, [2, 3, 4, 5, 6, 7, 8, 10, 20] as const);
        const n = root * root;
        const givenVar = rng.int(0, 1) === 1;
        const kind = rng.int(0, 2);
        const values = [sigma / root, (sigma * sigma) / n, sigma * root, sigma / n, (sigma * sigma) / root];
        const [ask, right] =
          kind === 0
            ? ["the standard deviation of their mean", values[0]]
            : kind === 1
              ? ["the variance of their mean", values[1]]
              : ["the standard deviation of their sum", values[2]];
        const wrong = three(
          opt(right),
          values.filter((v) => v !== right).map((v) => opt(v)),
        );
        if (!wrong || !Number.isInteger(right * 10000)) continue;
        return {
          ...number(
            `$X_1, \\dots, X_{${n}}$ are independent, each with ${givenVar ? `variance ${sigma * sigma}` : `standard deviation ${sigma}`}. What is ${ask}?`,
            right,
            {
              check: probpy(
                kind === 0
                  ? `math.sqrt(sum(F(${sigma * sigma}) for _ in range(${n})) / ${n} ** 2)`
                  : kind === 1
                    ? `sum(F(${sigma * sigma}) for _ in range(${n})) / ${n} ** 2`
                    : `math.sqrt(sum(F(${sigma * sigma}) for _ in range(${n})))`,
              ),
              explanation:
                kind === 2
                  ? `Variances of independent variables add: the sum has variance ${n} × ${sigma * sigma} = ${n * sigma * sigma}, so standard deviation ${sigma * root}.`
                  : `The sum has variance ${n} × ${sigma * sigma}, and dividing by ${n} divides that by ${n}², so the mean has variance ${sigma * sigma}/${n}${kind === 0 ? ` and standard deviation ${sigma}/${root} = ${opt(right)}` : ` = ${opt(right)}`}.`,
              hints:
                kind === 2
                  ? ["Add the variances.", "Then take the square root."]
                  : [
                      "The variance of the mean is σ²/n.",
                      kind === 0 ? "Take the square root." : "Divide by n, not √n.",
                    ],
            },
          ),
          wrong,
        };
      }
    },
  }),
  quick({
    id: "prob.lln.bound",
    concept: "prob.lln",
    slot: "pl-lln",
    seconds: 50,
    make(rng) {
      for (;;) {
        const v = rng.int(1, 16);
        const n = pick(rng, [10, 20, 25, 50, 100, 200, 400, 1000] as const);
        const eps = pick(rng, [0.1, 0.2, 0.25, 0.5, 1, 2] as const);
        const right = v / (n * eps * eps);
        if (right >= 1 || right < 0.001 || round(right, 6) !== right) continue;
        // ε left unsquared, ε left out, or n taken as √n.
        const wrong = three(
          opt(right),
          [v / (n * eps), v / n, v / (Math.sqrt(n) * eps * eps), 1 - right].filter((m) => m < 1).map((m) => opt(m)),
        );
        if (!wrong) continue;
        return {
          ...number(
            `Independent draws each have variance ${v}. What bound does Chebyshev's inequality give on $P(|\\bar X_{${n}} - \\mu| \\ge ${eps})$?`,
            right,
            {
              check: probpy(`F(${v}, ${n}) / F("${eps}") ** 2`),
              explanation: `The mean of ${n} draws has variance ${v}/${n}, so the bound is (${v}/${n})/${eps}² = ${opt(right)}.`,
              hints: ["First find the variance of the mean.", "Then divide by ε²."],
            },
          ),
          wrong,
        };
      }
    },
  }),
  short({
    id: "prob.lln.sample-size",
    concept: "prob.lln",
    slot: "pl-lln",
    seconds: 150,
    make(rng) {
      for (;;) {
        const law = rng.int(0, 2);
        const eps = pick(rng, [0.02, 0.05, 0.1, 0.2, 0.25, 0.5] as const);
        const delta = pick(rng, [0.01, 0.05, 0.1, 0.2] as const);
        let words: string;
        let variance: [number, number];
        let py: string;
        let why: string;
        if (law === 0) {
          const p = pick(rng, [0.1, 0.2, 0.3, 0.5] as const);
          const p10 = Math.round(10 * p);
          words = `A coin lands heads with chance ${p}, and the proportion of heads in $n$ tosses estimates it.`;
          variance = [p10 * (10 - p10), 100];
          py = `Var(binom(1, F(${p10}, 10)))`;
          why = `one toss, as 1 or 0, has variance ${p} × ${round(1 - p, 1)} = ${fracText(...variance)}`;
        } else if (law === 1) {
          const s = pick(rng, [4, 6, 8] as const);
          words = `A fair ${s}-sided die, numbered 1 to ${s}, is thrown $n$ times, and the mean of the throws estimates ${(s + 1) / 2}.`;
          variance = [s * s - 1, 12];
          py = `Var(law(lambda x: x, list(range(1, ${s} + 1))))`;
          why = `one throw has variance (${s}² − 1)/12 = ${fracText(...variance)}`;
        } else {
          const v = rng.int(1, 9);
          words = `Independent draws each have variance ${v}, and the mean of $n$ of them estimates their mean $\\mu$.`;
          variance = [v, 1];
          py = `F(${v})`;
          why = `one draw has variance ${v}`;
        }
        const [vt, vb] = variance;
        // n ≥ σ²/(ε²δ), worked out with whole numbers: ε = e/100 and δ = d/100.
        const [e, d] = [Math.round(eps * 100), Math.round(delta * 100)];
        const [top, bottom] = [vt * 1000000, vb * e * e * d];
        const need = Math.floor((top + bottom - 1) / bottom);
        if (need > 50000 || need < 5) continue;
        return number(
          `${words} What is the least $n$ for which Chebyshev's inequality makes the chance that the estimate is off by ${eps} or more at most ${delta}?`,
          need,
          {
            check: probpy(`math.ceil(${py} / (F("${eps}") ** 2 * F("${delta}")))`),
            explanation: `${why[0].toUpperCase()}${why.slice(1)}, so the bound is σ²/(n × ${eps}²), and it is at most ${delta} when n ≥ σ²/(${eps}² × ${delta}) = ${opt(vt / vb / (eps * eps * delta), 2)}${top % bottom === 0 ? "" : `, and rounding up gives ${need}`}.`,
            hints: ["The mean of n draws has variance σ²/n.", "Solve σ²/(nε²) ≤ δ for n, and round up."],
          },
        );
      }
    },
  }),
];

export const generators = generated(templates);

import "server-only";
import { fracText } from "@/content/linear";
import { expression, number, quick, short } from "@/content/make";
import { choose, dec, frac, pick, probpy, probpyq, probpyr, round, three } from "@/content/probability";
import { generated, type Generator } from "@/engine/learn/items";

/** Random variables on two dice: words, the value on a throw (a, b), and the same in Python. */
const ON_DICE = [
  { words: "the total", of: (a: number, b: number) => a + b, py: "a + b" },
  { words: "the larger number", of: (a: number, b: number) => Math.max(a, b), py: "max(a, b)" },
  { words: "the smaller number", of: (a: number, b: number) => Math.min(a, b), py: "min(a, b)" },
  { words: "the difference, larger minus smaller", of: (a: number, b: number) => Math.abs(a - b), py: "abs(a - b)" },
  { words: "the product", of: (a: number, b: number) => a * b, py: "a * b" },
] as const;

/** Simple chances for the binomial: [numerator, denominator]. */
const CHANCES = [
  [1, 2],
  [1, 3],
  [2, 3],
  [1, 4],
  [3, 4],
  [1, 5],
  [2, 5],
] as const;

const templates: Generator[] = [
  // Random variables, mass functions and CDFs.
  quick({
    id: "prob.random-variables.dice",
    concept: "prob.random-variables",
    slot: "dv-variables",
    seconds: 50,
    make(rng) {
      for (;;) {
        const f = pick(rng, ON_DICE);
        const counts = new Map<number, number>();
        for (let a = 1; a <= 6; a++)
          for (let b = 1; b <= 6; b++) counts.set(f.of(a, b), (counts.get(f.of(a, b)) ?? 0) + 1);
        const values = [...counts.keys()].sort((x, y) => x - y);
        const v = pick(rng, values);
        const c = counts.get(v)!;
        const below = values.filter((u) => u <= v).reduce((t, u) => t + counts.get(u)!, 0);
        const cumulative = rng.int(0, 1) === 1 && below < 36;
        const right = frac(cumulative ? below : c, 36);
        const wrong = three(right, [
          frac(cumulative ? c : below, 36),
          frac(cumulative ? below - c : c + 1, 36),
          frac(cumulative ? 36 - below : Math.max(c - 1, 0), 36),
          frac(1, values.length),
        ]);
        if (!wrong) continue;
        return {
          ...expression(
            `Two fair dice are thrown and $X$ is ${f.words}. What is ${cumulative ? `$F_X(${v}) = P(X \\le ${v})$` : `$P(X = ${v})$`}?`,
            right,
            {
              check: probpyq(
                cumulative ? `cdf(law(lambda a, b: ${f.py}, dice()), ${v})` : `law(lambda a, b: ${f.py}, dice())[${v}]`,
              ),
              explanation: cumulative
                ? `${below} of the 36 throws give X at most ${v}, so F(${v}) = ${fracText(below, 36)}.`
                : `${c} of the 36 throws give X = ${v}, so P(X = ${v}) = ${fracText(c, 36)}.`,
              hints: [
                "The 36 throws are equally likely.",
                cumulative ? `Count the throws with X at most ${v}.` : `Count the throws with X = ${v}.`,
              ],
            },
          ),
          wrong,
        };
      }
    },
  }),
  quick({
    id: "prob.random-variables.table",
    concept: "prob.random-variables",
    slot: "dv-variables",
    seconds: 45,
    make(rng) {
      for (;;) {
        // Five values with chances in tenths adding up to 10.
        const start = rng.int(0, 3);
        const values = [0, 1, 2, 3, 4].map((i) => start + i);
        const cuts = [rng.int(1, 9), rng.int(1, 9), rng.int(1, 9), rng.int(1, 9)].sort((x, y) => x - y);
        const tenths = [cuts[0], cuts[1] - cuts[0], cuts[2] - cuts[1], cuts[3] - cuts[2], 10 - cuts[3]];
        if (tenths.some((t) => t === 0)) continue;
        const i = rng.int(1, 3);
        const j = rng.int(i + 1, 4);
        const kind = rng.int(0, 2);
        const sum = (from: number, to: number) => tenths.slice(from, to + 1).reduce((t, x) => t + x, 0);
        const [ask, tenth, mistakes] =
          kind === 0
            ? ([`F_X(${values[i]}.5)`, sum(0, i), [sum(0, i + 1), sum(0, i - 1), tenths[i]]] as const)
            : kind === 1
              ? ([
                  `P(${values[i]} < X \\le ${values[j]})`,
                  sum(i + 1, j),
                  [sum(i, j), sum(0, j), sum(i + 1, j - 1)],
                ] as const)
              : ([`P(X < ${values[j]})`, sum(0, j - 1), [sum(0, j), sum(0, j - 2), tenths[j]]] as const);
        const wrong = three(
          String(tenth / 10),
          mistakes.filter((m) => m >= 0).map((m) => String(m / 10)),
        );
        if (!wrong) continue;
        const table = values.map((v, k) => `$P(X = ${v}) = ${tenths[k] / 10}$`).join(", ");
        return {
          ...number(`$X$ has ${table}. What is $${ask}$?`, tenth / 10, {
            check: probpy(
              `(lambda d: ${
                kind === 0
                  ? `cdf(d, ${values[i]} + F(1, 2))`
                  : kind === 1
                    ? `cdf(d, ${values[j]}) - cdf(d, ${values[i]})`
                    : `cdf(d, ${values[j]}) - d[${values[j]}]`
              })({${values.map((v, k) => `${v}: F(${tenths[k]}, 10)`).join(", ")}})`,
            ),
            explanation:
              kind === 0
                ? `F(${values[i]}.5) = P(X ≤ ${values[i]}.5) adds the chances of the values up to ${values[i]}: ${tenth / 10}.`
                : kind === 1
                  ? `${values[i]} < X ≤ ${values[j]} holds the values ${values.slice(i + 1, j + 1).join(", ")}, with chances adding up to ${tenth / 10}.`
                  : `X < ${values[j]} leaves out ${values[j]} itself: the values up to ${values[j - 1]} have chances adding up to ${tenth / 10}.`,
            hints: ["List the values the event holds.", "Add their chances."],
          }),
          wrong,
        };
      }
    },
  }),
  short({
    id: "prob.random-variables.max-of-dice",
    concept: "prob.random-variables",
    slot: "dv-variables",
    seconds: 100,
    make(rng) {
      const n = rng.int(2, 4);
      const sides = pick(rng, [4, 6, 8] as const);
      const m = rng.int(2, sides);
      const larger = rng.int(0, 1) === 0;
      // Largest: (m^n − (m − 1)^n)/s^n. Smallest = m: ((s − m + 1)^n − (s − m)^n)/s^n.
      const [p, q] = larger
        ? [m ** n - (m - 1) ** n, sides ** n]
        : [(sides - m + 1) ** n - (sides - m) ** n, sides ** n];
      return expression(
        `${n} fair ${sides}-sided dice, numbered 1 to ${sides}, are thrown. What is the probability that the ${larger ? "largest" : "smallest"} number shown is ${m}? Give an exact fraction.`,
        frac(p, q),
        {
          check: probpyq(`law(lambda *t: ${larger ? "max" : "min"}(t), dice(${n}, ${sides}))[${m}]`),
          explanation: larger
            ? `All ${n} dice are at most ${m} with chance (${m}/${sides})^${n}, and at most ${m - 1} with chance (${m - 1}/${sides})^${n}. The difference is ${fracText(p, q)}.`
            : `All ${n} dice are at least ${m} with chance (${sides - m + 1}/${sides})^${n}, and at least ${m + 1} with chance (${sides - m}/${sides})^${n}. The difference is ${fracText(p, q)}.`,
          hints: [
            larger
              ? "Work out P(largest ≤ m): every die at most m."
              : "Work out P(smallest ≥ m): every die at least m.",
            "Then difference two of these.",
          ],
        },
      );
    },
  }),

  // The four families.
  quick({
    id: "prob.discrete-families.binomial",
    concept: "prob.discrete-families",
    slot: "dv-families",
    seconds: 55,
    make(rng) {
      for (;;) {
        const n = rng.int(3, 7);
        const [a, b] = pick(rng, CHANCES);
        const k = rng.int(0, n);
        const p = choose(n, k) * a ** k * (b - a) ** (n - k);
        const q = b ** n;
        const right = frac(p, q);
        // Leaving out C(n, k), swapping the powers, or k/n.
        const wrong = three(right, [
          frac(a ** k * (b - a) ** (n - k), q),
          frac(choose(n, k) * a ** (n - k) * (b - a) ** k, q),
          frac(choose(n, k), 2 ** n),
          frac(k, n),
        ]);
        if (!wrong) continue;
        return {
          ...expression(`$X \\sim \\text{Binomial}(${n}, \\tfrac{${a}}{${b}})$. What is $P(X = ${k})$?`, right, {
            check: probpyq(`binom(${n}, F(${a}, ${b}))[${k}]`),
            explanation: `C(${n}, ${k}) (${a}/${b})^${k} (${b - a}/${b})^${n - k} = ${choose(n, k)} × ${a ** k * (b - a) ** (n - k)}/${q} = ${fracText(p, q)}.`,
            hints: ["Use C(n, k) pᵏ (1 − p)ⁿ⁻ᵏ.", `C(${n}, ${k}) = ${choose(n, k)}.`],
          }),
          wrong,
        };
      }
    },
  }),
  quick({
    id: "prob.discrete-families.poisson",
    concept: "prob.discrete-families",
    slot: "dv-families",
    seconds: 60,
    make(rng) {
      for (;;) {
        const lambda = pick(rng, [0.5, 1, 1.5, 2, 2.5, 4, 5] as const);
        const k = rng.int(0, 4);
        const atMost = rng.int(0, 1) === 1;
        const term = (j: number) => (Math.exp(-lambda) * lambda ** j) / [1, 1, 2, 6, 24][j];
        const exact = atMost ? [0, 1, 2, 3, 4].slice(0, k + 1).reduce((t, j) => t + term(j), 0) : term(k);
        const value = round(exact);
        if (value === 0 || value === 1) continue;
        // Leaving out e^(−λ), the k! or the neighbouring term.
        const wrong = three(dec(value), [
          dec(atMost ? term(k) : lambda ** k / [1, 1, 2, 6, 24][k]),
          dec(atMost ? 1 - exact : Math.exp(-lambda) * lambda ** k),
          dec(atMost ? exact - term(k) : term(k === 0 ? 1 : k - 1)),
          dec(1 - exact),
        ]);
        if (!wrong) continue;
        return {
          ...number(
            `$X \\sim \\text{Poisson}(${lambda})$. What is $P(X ${atMost ? "\\le" : "="} ${k})$, to 3 decimal places?`,
            value,
            {
              check: probpyr(atMost ? `sum(pois(${lambda}, j) for j in range(${k + 1}))` : `pois(${lambda}, ${k})`),
              explanation: atMost
                ? `Add e^(−${lambda}) ${lambda}ʲ/j! for j = 0 to ${k}: about ${dec(value)}.`
                : `e^(−${lambda}) × ${lambda}^${k}/${k}! ≈ ${dec(value)}.`,
              hints: ["P(X = k) = e^(−λ) λᵏ/k!.", atMost ? "Add the terms from 0 to k." : "0! = 1 and 1! = 1."],
            },
          ),
          wrong,
        };
      }
    },
  }),
  short({
    id: "prob.discrete-families.geometric",
    concept: "prob.discrete-families",
    slot: "dv-families",
    seconds: 90,
    make(rng) {
      const [a, b] = pick(rng, CHANCES);
      const m = rng.int(1, 6);
      const extra = rng.int(1, 4);
      const kind = rng.int(0, 1);
      const fail = b - a;
      if (kind === 0) {
        // P(X > m + extra | X > m) = (1 − p)^extra.
        return expression(
          `$X \\sim \\text{Geometric}(\\tfrac{${a}}{${b}})$ counts the trials up to the first success. Given that $X > ${m}$, what is the probability that $X > ${m + extra}$? Give an exact fraction.`,
          frac(fail ** extra, b ** extra),
          {
            check: probpyq(
              `(1 - sum(geom_upto(F(${a}, ${b}), ${m + extra}).values())) / (1 - sum(geom_upto(F(${a}, ${b}), ${m}).values()))`,
            ),
            explanation: `P(X > ${m + extra})/P(X > ${m}) = (${fail}/${b})^${m + extra}/(${fail}/${b})^${m} = (${fail}/${b})^${extra} = ${fracText(fail ** extra, b ** extra)}: the geometric forgets the ${m} failures already seen.`,
            hints: ["Divide P(X > m + n) by P(X > m).", "P(X > k) = (1 − p)ᵏ."],
          },
        );
      }
      // P(X = m + extra | X > m) = (1 − p)^(extra − 1) p.
      return expression(
        `$X \\sim \\text{Geometric}(\\tfrac{${a}}{${b}})$ counts the trials up to the first success. Given that the first ${m} trials fail, what is the probability that the first success is trial ${m + extra}? Give an exact fraction.`,
        frac(fail ** (extra - 1) * a, b ** extra),
        {
          check: probpyq(
            `geom_upto(F(${a}, ${b}), ${m + extra})[${m + extra}] / (1 - sum(geom_upto(F(${a}, ${b}), ${m}).values()))`,
          ),
          explanation: `Given ${m} failures, the wait starts again, so this is P(X = ${extra}) = (${fail}/${b})^${extra - 1} × ${a}/${b} = ${fracText(fail ** (extra - 1) * a, b ** extra)}.`,
          hints: ["Divide P(X = m + n) by P(X > m).", "The answer is P(X = n) for a fresh wait."],
        },
      );
    },
  }),
];

export const generators = generated(templates);

import "server-only";
import { expression, number, quick, short } from "@/content/make";
import { draw, frac, opt, pick, statpy, statpyq, statpyr, three } from "@/content/statistics";
import { generated, type Generator } from "@/engine/learn/items";

/** A number written as it is typed, to four places at most, with a real minus sign for prose. */
const say = (x: number) => opt(x).replace("-", "−");
/** True when x has at most four decimal places, so it can be typed exactly. */
const exact = (x: number) => Math.abs(Number(x.toFixed(4)) - x) < 1e-12;
/** A list in words: 1, 2 and 3. */
const words = (xs: readonly number[]) => xs.join(", ").replace(/, ([^,]+)$/, " and $1");
/** Every ordered bootstrap sample of a list. */
function resamples(xs: readonly number[]): number[][] {
  let out: number[][] = [[]];
  for (let i = 0; i < xs.length; i++) out = out.flatMap((s) => xs.map((x) => [...s, x]));
  return out;
}

/** The levels a question may ask for, with the normal quantile it quotes and how a check rounds Python's. */
const LEVELS = [
  { level: 90, z: 1.645, q: 0.95, places: 3 },
  { level: 95, z: 1.96, q: 0.975, places: 2 },
  { level: 99, z: 2.576, q: 0.995, places: 3 },
] as const;

/** Questions on Confidence intervals, each made afresh from a seed. */
const templates: Generator[] = [
  // Confidence intervals.
  quick({
    id: "stats.confidence-intervals.z-interval",
    concept: "stats.confidence-intervals",
    slot: "ci-intervals",
    difficulty: -0.5,
    seconds: 50,
    make(rng) {
      for (;;) {
        const { level, z, q, places } = pick(rng, LEVELS);
        const root = pick(rng, [2, 4, 5, 10] as const);
        const n = root * root;
        const sigma = rng.int(1, 12) * pick(rng, [1, 2, 5] as const);
        const mean = rng.int(10, 200);
        const upper = rng.next() < 0.5;
        const half = (z * sigma) / root;
        const value = upper ? mean + half : mean - half;
        if (!exact(value)) continue;
        const sign = upper ? 1 : -1;
        const right = opt(value);
        const other = LEVELS.find((l) => l.level !== level)!.z;
        const wrong = three(right, [
          opt(mean + sign * z * sigma),
          opt(mean + (sign * z * sigma) / n),
          opt(mean + (sign * other * sigma) / root),
          opt(mean - sign * half),
        ]);
        if (!wrong) continue;
        return {
          ...number(
            `A sample of ${n} has mean ${mean}, and $\\sigma = ${sigma}$ is known. What is the ${upper ? "upper" : "lower"} end of the ${level} per cent z-interval for $\\mu$?`,
            value,
            {
              explanation: `The standard error is ${sigma}/√${n} = ${say(sigma / root)}, and ${level} per cent uses z = ${z}: ${mean} ${upper ? "+" : "−"} ${z} × ${say(sigma / root)} = ${say(value)}.`,
              hints: ["Find the standard error σ/√n first.", `A ${level} per cent interval uses z = ${z}.`],
              check: statpyr(`${mean} + ${sign} * round(zq(${q}), ${places}) * ${sigma} / math.sqrt(${n})`, 4),
            },
          ),
          wrong,
        };
      }
    },
  }),
  quick({
    id: "stats.confidence-intervals.width",
    concept: "stats.confidence-intervals",
    slot: "ci-intervals",
    seconds: 45,
    make(rng) {
      for (;;) {
        const n = rng.int(1, 9) * pick(rng, [10, 25, 100] as const);
        const factor = pick(rng, [4, 9, 16, 25, 0.25] as const);
        const n2 = n * factor;
        if (!Number.isInteger(n2)) continue;
        const width = rng.int(2, 40) / pick(rng, [1, 10] as const);
        const value = width / Math.sqrt(factor);
        if (!exact(value)) continue;
        const right = opt(value);
        const wrong = three(right, [
          opt(width / factor),
          opt(width * Math.sqrt(factor)),
          opt(width),
          opt(width * factor),
        ]);
        if (!wrong) continue;
        return {
          ...number(
            `A 95 per cent interval for a mean from ${n} observations has width ${width}. About how wide is the 95 per cent interval from ${n2} observations?`,
            value,
            {
              explanation: `The width shrinks like 1/√n. ${n2} is ${opt(factor)} times ${n}, so the width is divided by √${opt(factor)} = ${opt(Math.sqrt(factor))}: ${say(value)}.`,
              hints: ["How does the standard error depend on n?", "Compare √n for the two sample sizes."],
              check: statpy(`${width} * math.sqrt(F(${n}, ${n2}))`),
            },
          ),
          wrong,
        };
      }
    },
  }),
  short({
    id: "stats.confidence-intervals.sample-size",
    concept: "stats.confidence-intervals",
    slot: "ci-intervals",
    seconds: 110,
    make(rng) {
      const { level, z } = pick(rng, LEVELS);
      if (rng.next() < 0.5) {
        const sigma = rng.int(2, 20);
        const e = pick(rng, [0.5, 1, 2, 2.5] as const);
        const n = Math.ceil(((z * sigma) / e) ** 2 - 1e-9);
        return number(
          `Draws have standard deviation ${sigma}. How many are needed for the ${level} per cent z-interval for their mean to have half-width at most ${e}?`,
          n,
          {
            explanation: `${z} × ${sigma}/√n ≤ ${e} needs n ≥ (${z} × ${sigma}/${e})² = ${opt(((z * sigma) / e) ** 2)}, so n = ${n}.`,
            hints: [`Set ${z}σ/√n equal to ${e} and solve for √n.`, "Square, and round up."],
            check: statpy(`next(n for n in itertools.count(1) if ${z} * ${sigma} / math.sqrt(n) <= ${e})`),
          },
        );
      }
      const p = pick(rng, [0.1, 0.2, 0.3, 0.4, 0.5] as const);
      const e = pick(rng, [0.02, 0.03, 0.04, 0.05] as const);
      const n = Math.ceil((z * z * p * (1 - p)) / (e * e) - 1e-9);
      return number(
        `A proportion is expected to be near ${p}. How large a sample makes the ${level} per cent Wald interval's half-width at most ${e}?`,
        n,
        {
          explanation: `${z}√(${p} × ${opt(1 - p)}/n) ≤ ${e} needs n ≥ ${z}² × ${opt(p * (1 - p))}/${e}² = ${opt((z * z * p * (1 - p)) / (e * e))}, so n = ${n}.`,
          hints: ["The half-width is z√(p(1 − p)/n).", "Square both sides, solve for n and round up."],
          check: statpy(`next(n for n in itertools.count(1) if ${z} * math.sqrt(${p} * (1 - ${p}) / n) <= ${e})`),
        },
      );
    },
  }),

  // The bootstrap.
  quick({
    id: "stats.bootstrap.left-out",
    concept: "stats.bootstrap",
    slot: "ci-bootstrap",
    seconds: 50,
    make(rng) {
      for (;;) {
        const n = rng.int(2, 9);
        const kind = pick(rng, ["left out", "once", "twice", "all", "count"] as const);
        if ((kind === "all" || kind === "count") && n > 6) continue;
        if (kind === "count") {
          const right = String(n ** n);
          const factorial = [1, 1, 2, 6, 24, 120, 720][n];
          const wrong = three(right, [String(factorial), String(n * n), String(2 ** n), String(n ** (n - 1))]);
          if (!wrong) continue;
          return {
            ...number(`How many ordered bootstrap samples can be drawn from a data set of ${n} values?`, n ** n, {
              explanation: `Each of the ${n} draws can be any of the ${n} values: ${n}^${n} = ${n ** n}.`,
              hints: ["A bootstrap sample has as many draws as the data.", "Each draw is made with replacement."],
              check: statpy(`len(list(itertools.product(range(${n}), repeat=${n})))`),
            }),
            wrong,
          };
        }
        if (kind !== "all") {
          // How often one given value is drawn is binomial: n draws, each with chance 1/n.
          const none = frac((n - 1) ** n, n ** n);
          const once = frac(n * (n - 1) ** (n - 1), n ** n);
          const twice = frac(n ** n - (n - 1) ** n - n * (n - 1) ** (n - 1), n ** n);
          const [right, what, check, explanation] =
            kind === "left out"
              ? [
                  none,
                  "is left out of",
                  "binom(N, F(1, N))[0]",
                  `Each of the ${n} draws misses it with chance ${n - 1}/${n}, so all of them do with chance (${n - 1}/${n})^${n}.`,
                ]
              : kind === "once"
                ? [
                    once,
                    "appears exactly once in",
                    "binom(N, F(1, N))[1]",
                    `It is drawn once in ${n} ways, each with chance (1/${n}) × (${n - 1}/${n})^${n - 1}, so the chance is ${n} × ${n - 1}^${n - 1}/${n}^${n}.`,
                  ]
                : [
                    twice,
                    "appears at least twice in",
                    "1 - binom(N, F(1, N))[0] - binom(N, F(1, N))[1]",
                    `Take from 1 the chances that it is left out, (${n - 1}/${n})^${n}, and that it is drawn exactly once, ${n} × ${n - 1}^${n - 1}/${n}^${n}.`,
                  ];
          const wrong = three(
            right,
            [none, once, twice, frac(1, n), frac(n - 1, n), frac(1, n ** n)].filter((w) => w !== right),
          );
          if (!wrong) continue;
          return {
            ...expression(
              `Data are ${n} distinct values. What is the chance that one given value ${what} a bootstrap sample?`,
              right,
              {
                explanation,
                hints: [
                  "Each draw picks the given value with chance 1/n, independently.",
                  "The number of times it is drawn is binomial.",
                ],
                check: statpyq(check.replaceAll("N", String(n))),
              },
            ),
            wrong,
          };
        }
        const factorial = [1, 1, 2, 6, 24, 120, 720][n];
        const right = frac(factorial, n ** n);
        const wrong = three(right, [frac(1, n), frac(1, n ** n), frac(1, factorial), frac((n - 1) ** n, n ** n)]);
        if (!wrong) continue;
        return {
          ...expression(
            `What is the chance that a bootstrap sample from ${n} distinct values contains every one of them?`,
            right,
            {
              explanation: `The ${n} draws must be the ${n} values in some order: ${n}! = ${factorial} of the ${n}^${n} = ${n ** n} samples.`,
              hints: ["Count the ordered samples, then the orderings of the data among them.", `${n}!/${n}^${n}.`],
              check: statpyq(`prob(lambda *w: len(set(w)) == ${n}, list(itertools.product(range(${n}), repeat=${n})))`),
            },
          ),
          wrong,
        };
      }
    },
  }),
  quick({
    id: "stats.bootstrap.mean-variance",
    concept: "stats.bootstrap",
    slot: "ci-bootstrap",
    seconds: 60,
    make(rng) {
      for (;;) {
        const n = rng.int(3, 5);
        const xs = draw(rng, n, 0, 12);
        const sum = xs.reduce((a, b) => a + b, 0);
        const ss = xs.reduce((t, x) => t + (n * x - sum) ** 2, 0); // n² Σ(x − x̄)²
        if (ss === 0) continue;
        const right = frac(ss, n ** 4);
        const wrong = three(right, [
          frac(ss, n ** 3),
          frac(ss, n ** 3 * (n - 1)),
          frac(ss, n * n * (n - 1)),
          frac(ss, n ** 2),
        ]);
        if (!wrong) continue;
        return {
          ...expression(
            `The data are ${words(xs)}. What is the variance of the bootstrap mean, over every bootstrap sample? Give an exact fraction.`,
            right,
            {
              explanation: `The data's variance dividing by n is ${say(ss / n ** 3)}, and the bootstrap mean of ${n} independent draws has variance ${say(ss / n ** 3)}/${n} = ${say(ss / n ** 4)}.`,
              hints: [
                "One bootstrap draw has the data's variance, dividing by n.",
                "The mean of n independent draws divides it by n.",
              ],
              check: statpyq(`Var(law(lambda *w: avg(w), list(itertools.product([${xs.join(", ")}], repeat=${n}))))`),
            },
          ),
          wrong,
        };
      }
    },
  }),
  short({
    id: "stats.bootstrap.above-mean",
    concept: "stats.bootstrap",
    slot: "ci-bootstrap",
    seconds: 120,
    make(rng) {
      for (;;) {
        const n = rng.int(3, 4);
        const xs = draw(rng, n, 1, 9);
        if (new Set(xs).size < n) continue;
        const sum = xs.reduce((a, b) => a + b, 0);
        const all = resamples(xs);
        const above = all.filter((s) => n * s.reduce((a, b) => a + b, 0) > n * sum).length;
        const right = frac(above, all.length);
        return expression(
          `The data are ${words(xs)}. What is the chance that the mean of a bootstrap sample is larger than the mean of the data?`,
          right,
          {
            explanation: `The data's mean is ${say(sum / n)}, so a bootstrap sample's mean is larger when its ${n} draws add up to more than ${sum}. ${above} of the ${all.length} ordered samples do.`,
            hints: [
              `Turn the condition into one on the sum of the ${n} draws.`,
              `List or count the ${all.length} ordered samples by their sums.`,
            ],
            check: statpyq(
              `prob(lambda *w: avg(w) > avg([${xs.join(", ")}]), list(itertools.product([${xs.join(", ")}], repeat=${n})))`,
            ),
          },
        );
      }
    },
  }),
];

export const generators = generated(templates);

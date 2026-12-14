import "server-only";
import { expression, number, quick, short } from "@/content/make";
import { draw, frac, opt, pick, statpy, statpyq, three } from "@/content/statistics";
import { generated, type Generator } from "@/engine/learn/items";

/** A number written as it is typed, to four places at most, with a real minus sign for prose. */
const say = (x: number) => opt(x).replace("-", "−");
/** True when x has at most four decimal places, so it can be typed exactly. */
const exact = (x: number) => Math.abs(Number(x.toFixed(4)) - x) < 1e-12;

/** Questions on Estimators and their sampling distributions, each made afresh from a seed. */
const templates: Generator[] = [
  // Sampling distributions.
  quick({
    id: "stats.sampling-distribution.extreme",
    concept: "stats.sampling-distribution",
    slot: "se-sampling",
    difficulty: -0.5,
    seconds: 45,
    make(rng) {
      for (;;) {
        const s = pick(rng, [4, 6, 8] as const);
        const n = rng.int(2, 3);
        const k = rng.int(2, s - 1);
        const largest = rng.next() < 0.5;
        // The largest is at most k when every throw is; the smallest is at least k when every throw is.
        const good = largest ? k : s - k + 1;
        const right = frac(good ** n, s ** n);
        const wrong = three(right, [
          frac(good, s),
          frac(s ** n - good ** n, s ** n),
          frac(n * good, n * s + 1),
          frac(good ** (n - 1), s ** (n - 1)),
        ]);
        if (!wrong) continue;
        const what = largest ? `the largest is at most ${k}` : `the smallest is at least ${k}`;
        return {
          ...expression(
            `${n === 2 ? "Two" : "Three"} fair ${s}-sided dice are thrown. What is the chance that ${what}?`,
            right,
            {
              explanation: `${largest ? "The largest is at most" : "The smallest is at least"} ${k} exactly when every throw is, and each throw is with chance ${good}/${s}. The throws are independent, so the chance is (${good}/${s})^${n}.`,
              hints: [
                `When is ${largest ? "the largest" : "the smallest"} of the throws ${largest ? "at most" : "at least"} ${k}?`,
                "Every throw must be. Multiply.",
              ],
              check: statpyq(`prob(lambda *w: ${largest ? `max(w) <= ${k}` : `min(w) >= ${k}`}, dice(${n}, ${s}))`),
            },
          ),
          wrong,
        };
      }
    },
  }),
  quick({
    id: "stats.sampling-distribution.proportion",
    concept: "stats.sampling-distribution",
    slot: "se-sampling",
    seconds: 50,
    make(rng) {
      for (;;) {
        const [a, b] = pick(rng, [
          [1, 2],
          [1, 3],
          [2, 3],
          [1, 4],
        ] as const);
        const n = rng.int(3, 5);
        const k = rng.int(1, n - 1);
        const ways = [1, n, (n * (n - 1)) / 2, (n * (n - 1) * (n - 2)) / 6][Math.min(k, n - k)];
        const top = ways * a ** k * (b - a) ** (n - k);
        const right = frac(top, b ** n);
        const wrong = three(right, [
          frac(a ** k * (b - a) ** (n - k), b ** n),
          frac(ways * a ** k, b ** k),
          frac(k, n),
          frac(ways * (b - a) ** k * a ** (n - k), b ** n),
        ]);
        if (!wrong) continue;
        return {
          ...expression(
            `A survey asks ${n} people chosen at random, and each answers yes with chance ${a}/${b}, independently. What is the chance that the proportion answering yes is exactly ${k}/${n}?`,
            right,
            {
              explanation: `The proportion is ${k}/${n} when exactly ${k} of the ${n} say yes. That happens in ${ways} orders, each with chance (${a}/${b})^${k} × (${b - a}/${b})^${n - k}.`,
              hints: [`The proportion is ${k}/${n} when the count of yeses is ${k}.`, "The count is binomial."],
              check: statpyq(`binom(${n}, F(${a}, ${b}))[${k}]`),
            },
          ),
          wrong,
        };
      }
    },
  }),
  short({
    id: "stats.sampling-distribution.mean-of-two",
    concept: "stats.sampling-distribution",
    slot: "se-sampling",
    seconds: 75,
    make(rng) {
      const s = pick(rng, [4, 6, 8] as const);
      const top = rng.int(2, 2 * s - 1); // the mean is at most top/2
      let count = 0;
      for (let x = 1; x <= s; x++) for (let y = 1; y <= s; y++) if (x + y <= top) count++;
      const m = top / 2;
      return expression(
        `Two fair ${s}-sided dice are thrown and $\\bar X$ is the mean of the two throws. What is $P(\\bar X \\le ${opt(m)})$?`,
        frac(count, s * s),
        {
          explanation: `The mean is at most ${opt(m)} when the total is at most ${top}. Of the ${s * s} equally likely pairs, ${count} have a total of ${top} or less, so the chance is ${count}/${s * s}.`,
          hints: [
            `Turn the condition on the mean into one on the total.`,
            `Count the pairs whose total is at most ${top}.`,
          ],
          check: statpyq(`prob(lambda a, b: F(a + b, 2) <= F(${top}, 2), dice(2, ${s}))`),
        },
      );
    },
  }),

  // Standard error.
  quick({
    id: "stats.standard-error.basic",
    concept: "stats.standard-error",
    slot: "se-error",
    difficulty: -1,
    seconds: 40,
    make(rng) {
      for (;;) {
        const root = rng.int(2, 12);
        const n = root * root;
        const sigma = rng.int(1, 12) * pick(rng, [1, 2, 5, 10] as const);
        const se = sigma / root;
        if (!exact(se)) continue;
        const right = opt(se);
        const wrong = three(right, [
          opt(sigma / n),
          opt(sigma * root),
          opt((sigma * sigma) / n),
          opt(sigma / (root - 1)),
        ]);
        if (!wrong) continue;
        return {
          ...number(
            `Draws have standard deviation ${sigma}. What is the standard error of the mean of ${n} draws?`,
            se,
            {
              explanation: `The standard error is σ/√n = ${sigma}/√${n} = ${sigma}/${root} = ${say(se)}.`,
              hints: ["The variance of the mean is σ²/n.", "Take the square root."],
              check: statpy(`math.sqrt(F(${sigma}) ** 2 / ${n})`),
            },
          ),
          wrong,
        };
      }
    },
  }),
  quick({
    id: "stats.standard-error.scale",
    concept: "stats.standard-error",
    slot: "se-error",
    seconds: 45,
    make(rng) {
      for (;;) {
        const n = rng.int(1, 9) * pick(rng, [10, 25, 100] as const);
        const k = rng.int(2, 5);
        const e = pick(rng, [0.02, 0.03, 0.04, 0.05, 0.06, 0.1] as const);
        const right = String(n * k * k);
        const wrong = three(right, [String(n * k), String(n * k * k * k), String(n * 2 * k), String(n + k * k)]);
        if (!wrong) continue;
        const target = e / k;
        if (!exact(target)) continue;
        return {
          ...number(
            `A poll of ${n} people has standard error ${e}. How many people would make the standard error ${say(target)}?`,
            n * k * k,
            {
              explanation: `The standard error shrinks as 1/√n. Dividing it by ${k} needs ${k}² = ${k * k} times the people: ${n} × ${k * k} = ${n * k * k}.`,
              hints: ["How does the standard error depend on n?", `Dividing the error by ${k} multiplies n by ${k}².`],
              check: statpy(`${n} * (F("${e}") / F("${say(target)}")) ** 2`),
            },
          ),
          wrong,
        };
      }
    },
  }),
  short({
    id: "stats.standard-error.needed",
    concept: "stats.standard-error",
    slot: "se-error",
    seconds: 90,
    make(rng) {
      const a = rng.int(1, 5); // p = a/10
      const b = pick(rng, [10, 15, 20, 25, 30, 40, 50] as const); // e = b/1000
      // n ≥ p(1 − p)/e² = a(10 − a) × 10⁴ / b².
      const num = a * (10 - a) * 10_000;
      const n = Math.ceil(num / (b * b));
      return number(
        `A proportion is expected to be near ${a / 10}. What is the smallest sample size that makes the standard error of the sample proportion at most ${b / 1000}?`,
        n,
        {
          explanation: `The standard error is √(p(1 − p)/n). Asking for at most ${b / 1000} means n ≥ ${a / 10} × ${(10 - a) / 10} / ${b / 1000}² = ${opt(num / (b * b))}, so n = ${n}.`,
          hints: ["Write the standard error of a proportion.", "Square both sides and solve for n; round up."],
          check: statpy(`math.ceil(F(${a}, 10) * F(${10 - a}, 10) / F(${b}, 1000) ** 2)`),
        },
      );
    },
  }),

  // Bias, variance and mean squared error.
  quick({
    id: "stats.bias-variance.mse",
    concept: "stats.bias-variance",
    slot: "se-bias",
    difficulty: -1,
    seconds: 40,
    make(rng) {
      for (;;) {
        const bias = rng.int(1, 6) * pick(rng, [-1, 1] as const) * pick(rng, [1, 0.1] as const);
        const v = rng.int(1, 30) * pick(rng, [1, 0.1] as const);
        const forward = rng.next() < 0.6;
        if (forward) {
          const mse = v + bias * bias;
          const right = opt(mse);
          const wrong = three(right, [
            opt(v + bias),
            opt(v - bias * bias),
            opt(v + Math.abs(bias)),
            opt((v + bias) ** 2),
          ]);
          if (!wrong) continue;
          return {
            ...number(
              `An estimator has bias ${say(bias)} and variance ${say(v)}. What is its mean squared error?`,
              mse,
              {
                explanation: `MSE = variance + bias² = ${say(v)} + ${say(bias * bias)} = ${say(mse)}.`,
                hints: ["The mean squared error splits into two parts.", "Square the bias."],
                check: statpy(`F("${opt(v)}") + F("${opt(bias)}") ** 2`),
              },
            ),
            wrong,
          };
        }
        const mse = v + bias * bias;
        const right = opt(v);
        const wrong = three(right, [opt(mse - Math.abs(bias)), opt(mse + bias * bias), opt(mse), opt(Math.sqrt(mse))]);
        if (!wrong) continue;
        return {
          ...number(`An estimator has mean squared error ${say(mse)} and bias ${say(bias)}. What is its variance?`, v, {
            explanation: `MSE = variance + bias², so the variance is ${say(mse)} − ${say(bias * bias)} = ${say(v)}.`,
            hints: ["The mean squared error splits into two parts.", "Take the squared bias away."],
            check: statpy(`F("${opt(mse)}") - F("${opt(bias)}") ** 2`),
          }),
          wrong,
        };
      }
    },
  }),
  quick({
    id: "stats.bias-variance.weights",
    concept: "stats.bias-variance",
    slot: "se-bias",
    seconds: 50,
    make(rng) {
      for (;;) {
        const w = rng.int(1, 9); // weights w/10 and (10 − w)/10
        if (w === 5) continue;
        const s = rng.int(1, 5);
        const v = ((w * w + (10 - w) * (10 - w)) / 100) * s * s;
        const right = opt(v);
        const wrong = three(right, [
          opt(s * s),
          opt((s * s) / 2),
          opt(((w * w) / 100) * s * s),
          opt((((10 - w) * (10 - w)) / 100) * s * s),
        ]);
        if (!wrong) continue;
        return {
          ...number(
            `Two independent draws $X_1, X_2$ each have variance ${s * s}. What is the variance of the estimator $${w / 10}X_1 + ${(10 - w) / 10}X_2$?`,
            v,
            {
              explanation: `For independent draws, Var(aX₁ + bX₂) = (a² + b²)σ² = (${opt((w * w) / 100)} + ${opt(((10 - w) * (10 - w)) / 100)}) × ${s * s} = ${say(v)}. Equal weights would give the least, ${opt((s * s) / 2)}.`,
              hints: ["Constants come out of a variance squared.", "Variances of independent draws add."],
              check: statpy(
                `Var(law(lambda x, y: F(${w}, 10) * x + F(${10 - w}, 10) * y, list(itertools.product([-${s}, ${s}], repeat=2))))`,
              ),
            },
          ),
          wrong,
        };
      }
    },
  }),
  short({
    id: "stats.bias-variance.shrink",
    concept: "stats.bias-variance",
    slot: "se-bias",
    seconds: 120,
    make(rng) {
      for (;;) {
        const n = rng.int(2, 4);
        const s = rng.int(1, 4);
        const mu = rng.int(1, 5);
        const c = pick(rng, [0.5, 0.6, 0.8, 0.9] as const);
        const mse = (c * c * s * s) / n + (1 - c) ** 2 * mu * mu;
        if (!exact(mse)) continue;
        return number(
          `Draws have mean ${mu} and variance ${s * s}. An estimator of the mean is $${c}\\bar X$, where $\\bar X$ is the mean of ${n} draws. What is its mean squared error?`,
          mse,
          {
            explanation: `Its bias is (${c} − 1) × ${mu} = ${say((c - 1) * mu)} and its variance ${c}² × ${s * s}/${n} = ${say((c * c * s * s) / n)}. The MSE is ${say((c * c * s * s) / n)} + ${say((1 - c) ** 2 * mu * mu)} = ${say(mse)}.`,
            hints: ["Find its bias and its variance separately.", "MSE = variance + bias²."],
            check: statpy(
              `E(law(lambda *w: (F("${c}") * avg(w) - ${mu}) ** 2, list(itertools.product([${mu - s}, ${mu + s}], repeat=${n}))))`,
            ),
          },
        );
      }
    },
  }),

  // Consistency, and dividing by n − 1.
  quick({
    id: "stats.consistency.expected",
    concept: "stats.consistency",
    slot: "se-consistency",
    seconds: 50,
    make(rng) {
      for (;;) {
        const n = pick(rng, [2, 4, 5, 8, 10] as const);
        const s = rng.int(1, 6);
        const value = ((n - 1) * s * s) / n;
        if (!exact(value)) continue;
        const right = opt(value);
        const wrong = three(right, [
          opt(s * s),
          opt((n * s * s) / (n - 1)),
          opt((n - 1) * s * s),
          opt(((n - 1) * s) / n),
        ]);
        if (!wrong) continue;
        return {
          ...number(
            `Draws have variance ${s * s}. What is the expected value of the sample variance that divides by $n$, for samples of ${n}?`,
            value,
            {
              explanation: `Dividing by n gives an expected value of (n − 1)σ²/n = ${n - 1} × ${s * s}/${n} = ${say(value)}, a little below ${s * s}.`,
              hints: [
                "The sum of squared deviations from the sample mean has expected value (n − 1)σ².",
                "Divide that by n.",
              ],
              check: statpy(
                `E(law(lambda *w: sum((x - avg(w)) ** 2 for x in w) / ${n}, list(itertools.product([-${s}, ${s}], repeat=${n}))))`,
              ),
            },
          ),
          wrong,
        };
      }
    },
  }),
  quick({
    id: "stats.consistency.convert",
    concept: "stats.consistency",
    slot: "se-consistency",
    seconds: 50,
    make(rng) {
      for (;;) {
        const n = rng.int(4, 6);
        const xs = draw(rng, n, 1, 15);
        const m = xs.reduce((a, b) => a + b, 0) / n;
        const ss = xs.reduce((a, x) => a + (x - m) ** 2, 0);
        const [biased, unbiased] = [ss / n, ss / (n - 1)];
        if (ss === 0 || !exact(biased) || !exact(unbiased)) continue;
        const right = opt(unbiased);
        const wrong = three(right, [
          opt(biased * ((n - 1) / n)),
          opt(biased),
          opt(biased * n),
          opt(Math.sqrt(unbiased)),
        ]);
        if (!wrong) continue;
        return {
          ...number(
            `A sample of ${n} has variance ${say(biased)} when you divide by $n$. What is its variance when you divide by $n - 1$?`,
            unbiased,
            {
              explanation: `Both divide the same sum of squared deviations, ${say(ss)}, so the answer is ${say(biased)} × ${n}/${n - 1} = ${say(unbiased)}.`,
              hints: ["Both versions divide the same sum.", `Multiply by ${n}, then divide by ${n - 1}.`],
              check: statpy(`svar([${xs.join(", ")}])`),
            },
          ),
          wrong,
        };
      }
    },
  }),
  short({
    id: "stats.consistency.max-misses",
    concept: "stats.consistency",
    slot: "se-consistency",
    seconds: 100,
    make(rng) {
      const alpha = pick(rng, [0.2, 0.1, 0.05, 0.02, 0.01] as const);
      if (rng.next() < 0.5) {
        const s = pick(rng, [3, 4, 5, 6, 8, 10, 12, 20] as const);
        let n = 1;
        while (((s - 1) / s) ** n >= alpha) n++;
        return number(
          `The largest of $n$ throws of a fair die with ${s} faces estimates the number of faces. What is the least $n$ for which it falls short of ${s} with chance below ${alpha}?`,
          n,
          {
            explanation: `It falls short only when no throw shows ${s}, which has chance (${s - 1}/${s})^n. That is first below ${alpha} at n = ${n}.`,
            hints: [
              `When is the largest throw less than ${s}?`,
              `Find when (${s - 1}/${s})^n first drops below ${alpha}.`,
            ],
            check: statpy(`next(n for n in itertools.count(1) if F(${s - 1}, ${s}) ** n < F("${alpha}"))`),
          },
        );
      }
      const d = pick(rng, [0.05, 0.1, 0.2, 0.25, 0.5] as const);
      let n = 1;
      while ((1 - d) ** n >= alpha) n++;
      return number(
        `The largest of $n$ draws from the uniform distribution on $[0, \\theta]$ estimates $\\theta$. What is the least $n$ for which it falls more than $${d}\\theta$ below $\\theta$ with chance below ${alpha}?`,
        n,
        {
          explanation: `It falls that far below only when every draw is below ${opt(1 - d)}θ, which has chance ${opt(1 - d)}^n. That is first below ${alpha} at n = ${n}.`,
          hints: [
            "When is the largest draw that far below θ?",
            `Every draw must be below ${opt(1 - d)}θ; find when ${opt(1 - d)}^n drops below ${alpha}.`,
          ],
          check: statpy(`next(n for n in itertools.count(1) if (1 - F("${d}")) ** n < F("${alpha}"))`),
        },
      );
    },
  }),
];

export const generators = generated(templates);

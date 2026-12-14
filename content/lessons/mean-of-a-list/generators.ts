import "server-only";
import { expression, number, quick, short } from "@/content/make";
import {
  draw,
  frac,
  listed,
  meanOf,
  medianOf,
  opt,
  pick,
  quantileOf,
  statpy,
  statpyq,
  three,
  total,
} from "@/content/statistics";
import { generated, type Generator } from "@/engine/learn/items";

/** True when a ÷ b has at most two decimal places, so it can be typed exactly. */
const tidy = (a: number, b: number) => (a * 100) % b === 0;
/** A number written as it is typed, to four places at most, with a real minus sign for prose. */
const say = (x: number) => opt(x).replace("-", "−");

/** Questions on Describing data, each made afresh from a seed. */
const templates: Generator[] = [
  // The mean.
  quick({
    id: "stats.mean.of-list",
    concept: "stats.mean",
    slot: "dd-mean",
    difficulty: -1,
    seconds: 40,
    make(rng) {
      for (;;) {
        const n = rng.int(4, 7);
        const xs = draw(rng, n, rng.next() < 0.3 ? -9 : 1, 30);
        const sum = total(xs);
        if (!tidy(sum, n)) continue;
        const right = opt(sum / n);
        const wrong = three(right, [String(sum), opt(sum / (n - 1)), opt(medianOf(xs)), opt(sum / (n + 1))]);
        if (!wrong) continue;
        return {
          ...number(`What is the mean of ${listed(xs)}?`, sum / n, {
            explanation: `The ${n} values add up to ${say(sum)}, so the mean is ${say(sum)}/${n} = ${say(sum / n)}.`,
            hints: ["Add the values up.", `Divide by how many there are: ${n}.`],
            check: statpy(`avg([${xs.join(", ")}])`),
          }),
          wrong,
        };
      }
    },
  }),
  quick({
    id: "stats.mean.pooled",
    concept: "stats.mean",
    slot: "dd-mean",
    seconds: 50,
    make(rng) {
      for (;;) {
        const [n1, n2] = [rng.int(1, 9) * pick(rng, [10, 20, 50, 100] as const), rng.int(1, 9) * 10];
        if (n1 === n2) continue;
        const [t1, t2] = [rng.int(10, 95), rng.int(10, 95)];
        if (t1 === t2) continue;
        // Means in hundredths, so 0.42 is 42.
        const top = n1 * t1 + n2 * t2;
        if (top % (n1 + n2) !== 0) continue;
        const pooled = top / (n1 + n2) / 100;
        const right = opt(pooled);
        const wrong = three(right, [
          opt((t1 + t2) / 200),
          opt((n2 * t1 + n1 * t2) / (n1 + n2) / 100),
          opt((t1 + t2) / 100),
        ]);
        if (!wrong) continue;
        const [m1, m2] = [(t1 / 100).toFixed(2), (t2 / 100).toFixed(2)];
        return {
          ...number(
            `A model is scored on two test sets: ${n1} examples with mean score ${m1}, and ${n2} examples with mean score ${m2}. What is its mean score over all ${n1 + n2}?`,
            pooled,
            {
              explanation: `The totals are ${n1} × ${m1} and ${n2} × ${m2}, which add up to ${opt(top / 100)}; shared over ${n1 + n2} examples that is ${right}. The plain mean of the two means, ${opt((t1 + t2) / 200)}, would count both sets alike.`,
              hints: ["Turn each mean back into a total.", "Divide the grand total by the number of examples."],
              check: statpy(`(${n1} * F('${m1}') + ${n2} * F('${m2}')) / ${n1 + n2}`),
            },
          ),
          wrong,
        };
      }
    },
  }),
  short({
    id: "stats.mean.missing",
    concept: "stats.mean",
    slot: "dd-mean",
    seconds: 75,
    make(rng) {
      if (rng.next() < 0.5) {
        const n = rng.int(3, 6);
        const known = draw(rng, n - 1, 1, 20);
        const m = rng.int(3, 20);
        const x = n * m - total(known);
        return number(`The mean of ${listed([...known, "$x$"])} is ${m}. What is $x$?`, x, {
          explanation: `${n} numbers with a mean of ${m} add up to ${n} × ${m} = ${n * m}. The others add up to ${total(known)}, so x = ${n * m} − ${total(known)} = ${say(x)}.`,
          hints: [
            "Knowing the mean and the count tells you the sum.",
            "Compare the sum you need with the sum you have.",
          ],
          check: statpy(`${n} * ${m} - sum([${known.join(", ")}])`),
        });
      }
      const n = rng.int(3, 9);
      const m = rng.int(2, 20);
      let m2 = m + pick(rng, [-3, -2, -1, 1, 2, 3, 4] as const);
      if (m2 <= 0) m2 = m + 1;
      const value = (n + 1) * m2 - n * m;
      return number(
        `${n} numbers have a mean of ${m}. One more number is added, and the mean of all ${n + 1} becomes ${m2}. What number was added?`,
        value,
        {
          explanation: `Before, the ${n} numbers added up to ${n} × ${m} = ${n * m}. After, the ${n + 1} add up to ${n + 1} × ${m2} = ${(n + 1) * m2}. The new number is the difference, ${say(value)}.`,
          hints: ["Knowing the mean and the count tells you the sum.", "Work out the sum before and after."],
          check: statpy(`${n + 1} * ${m2} - ${n} * ${m}`),
        },
      );
    },
  }),

  // The running mean.
  quick({
    id: "stats.running-mean.next",
    concept: "stats.running-mean",
    slot: "dd-running",
    seconds: 45,
    make(rng) {
      for (;;) {
        const n = rng.int(2, 19);
        const m = rng.int(2, 30);
        const x = rng.int(0, 60);
        const top = n * m + x;
        if (top % (n + 1) !== 0 || x === m) continue;
        const next = top / (n + 1);
        const right = opt(next);
        const wrong = three(right, [opt((m + x) / 2), opt(top / n), opt(m + (x - m) / n), opt(m + x)]);
        if (!wrong) continue;
        return {
          ...number(
            `After ${n} values the running mean is ${m}. Value ${n + 1} is ${x}. What is the running mean now?`,
            next,
            {
              explanation: `mₖ = mₖ₋₁ + (xₖ − mₖ₋₁)/k = ${m} + (${x} − ${m})/${n + 1} = ${right}. Equally, the total goes from ${n * m} to ${top}, shared over ${n + 1}.`,
              hints: [
                "The new value moves the mean by a share 1/k of the gap, where k is the new count.",
                `The old total is ${n} × ${m}.`,
              ],
              check: statpy(`(${n} * ${m} + ${x}) / F(${n + 1})`),
            },
          ),
          wrong,
        };
      }
    },
  }),
  quick({
    id: "stats.running-mean.ema",
    concept: "stats.running-mean",
    slot: "dd-running",
    seconds: 45,
    make(rng) {
      for (;;) {
        // β in hundredths, the average and the value in tenths, so the answer has at most three places.
        const b = pick(rng, [50, 80, 90, 95] as const);
        const [e, x] = [rng.int(5, 60), rng.int(5, 60)];
        if (e === x) continue;
        const next = (b * e + (100 - b) * x) / 1000;
        const right = opt(next);
        const wrong = three(right, [
          opt(((100 - b) * e + b * x) / 1000),
          opt((e + x) / 20),
          opt((b * e) / 1000 + x / 10),
        ]);
        if (!wrong) continue;
        const [beta, avg, value] = [(b / 100).toFixed(2), (e / 10).toFixed(1), (x / 10).toFixed(1)];
        return {
          ...number(
            `An exponential moving average with $\\beta = ${beta}$ reads ${avg}. The next value is ${value}. What does it read now?`,
            next,
            {
              explanation: `e = βe + (1 − β)x = ${beta} × ${avg} + ${((100 - b) / 100).toFixed(2)} × ${value} = ${right}.`,
              hints: ["eₖ = βeₖ₋₁ + (1 − β)xₖ.", "β multiplies the old average, not the new value."],
              check: statpy(`F('${beta}') * F('${avg}') + (1 - F('${beta}')) * F('${value}')`),
            },
          ),
          wrong,
        };
      }
    },
  }),
  short({
    id: "stats.running-mean.needed",
    concept: "stats.running-mean",
    slot: "dd-running",
    seconds: 75,
    make(rng) {
      const n = pick(rng, [9, 19, 49, 99] as const);
      const mt = rng.int(10, 40);
      const m2t = mt + pick(rng, [-3, -2, -1, 1, 2, 3] as const);
      const [m, m2] = [mt / 10, m2t / 10];
      const [before, after] = [(n * mt) / 10, ((n + 1) * m2t) / 10];
      const value = ((n + 1) * m2t - n * mt) / 10;
      return number(
        `After ${n} steps, the running mean of a training loss is ${m.toFixed(1)}. What value must step ${n + 1} log for the running mean to become exactly ${m2.toFixed(1)}?`,
        value,
        {
          explanation: `After ${n} steps the total is ${n} × ${m} = ${opt(before)}. A running mean of ${m2} after ${n + 1} steps needs a total of ${opt(after)}, so step ${n + 1} must log ${say(value)}. Late in a run it takes an extreme value to move the running mean at all.`,
          hints: ["Work out the total so far, and the total you need.", "The new step must make up the difference."],
          check: statpy(`${n + 1} * F('${m2}') - ${n} * F('${m}')`),
        },
      );
    },
  }),

  // The median and quantiles.
  quick({
    id: "stats.quantiles.median",
    concept: "stats.quantiles",
    slot: "dd-quantiles",
    difficulty: -1,
    seconds: 40,
    make(rng) {
      for (;;) {
        const n = rng.int(5, 10);
        const xs = draw(rng, n, 1, 60);
        if (new Set(xs).size < n) continue;
        const med = medianOf(xs);
        const right = opt(med);
        const s = [...xs].sort((a, b) => a - b);
        const unsorted = n % 2 === 1 ? xs[(n - 1) / 2] : (xs[n / 2 - 1] + xs[n / 2]) / 2;
        const wrong = three(right, [
          opt(unsorted),
          opt(Math.round(meanOf(xs) * 100) / 100),
          String(s[Math.floor(n / 2)]),
          String(s[Math.floor((n - 1) / 2)]),
        ]);
        if (!wrong) continue;
        return {
          ...number(`What is the median of ${listed(xs)}?`, med, {
            explanation: `Sorted, the values are ${s.join(", ")}. ${n % 2 === 1 ? `With ${n} of them the median is the middle one, ${right}.` : `With ${n} of them the median is the mean of the middle two, (${s[n / 2 - 1]} + ${s[n / 2]})/2 = ${right}.`}`,
            hints: [
              "Sort them first.",
              n % 2 === 1 ? "Take the middle value." : "With an even count, take the mean of the middle two.",
            ],
            check: statpy(`st.median([${xs.join(", ")}])`),
          }),
          wrong,
        };
      }
    },
  }),
  quick({
    id: "stats.quantiles.quartile",
    concept: "stats.quantiles",
    slot: "dd-quantiles",
    seconds: 60,
    make(rng) {
      for (;;) {
        const n = rng.int(5, 12);
        const s = [...new Set(draw(rng, n, 1, 50))].sort((a, b) => a - b);
        if (s.length < 5) continue;
        const q = pick(rng, [0.25, 0.75] as const);
        const value = quantileOf(s, q);
        const right = opt(value);
        // Positions nq or (n + 1)q − 1, as other conventions place them, and the median.
        const at = (h: number) => quantileOf(s, Math.min(1, Math.max(0, h / (s.length - 1))));
        const wrong = three(right, [opt(at(s.length * q)), opt(at((s.length + 1) * q - 1)), opt(medianOf(s))]);
        if (!wrong) continue;
        const h = (s.length - 1) * q;
        return {
          ...number(
            `The q-quantile sits at position $(n - 1)q$ of the sorted list, counting from 0, between neighbours. What is the ${q === 0.25 ? "lower" : "upper"} quartile of ${listed(s)}?`,
            value,
            {
              explanation: `With n = ${s.length}, the position is ${s.length - 1} × ${q} = ${h}. ${Number.isInteger(h) ? `Position ${h} holds ${s[h]}.` : `That is ${opt(h - Math.floor(h))} of the way from ${s[Math.floor(h)]}, at position ${Math.floor(h)}, to ${s[Math.floor(h) + 1]}: ${right}.`}`,
              hints: [
                "Work out (n − 1)q.",
                "Positions count from 0; a fraction means part of the way to the next value.",
              ],
              check: statpy(`st.quantiles([${s.join(", ")}], n=4, method='inclusive')[${q === 0.25 ? 0 : 2}]`),
            },
          ),
          wrong,
        };
      }
    },
  }),
  short({
    id: "stats.quantiles.outliers",
    concept: "stats.quantiles",
    slot: "dd-quantiles",
    seconds: 120,
    make(rng) {
      for (;;) {
        const n = pick(rng, [9, 11, 13] as const);
        const base = draw(rng, n - 2, 20, 40);
        const extra = [
          rng.int(0, 1) ? rng.int(60, 120) : rng.int(25, 35),
          rng.int(0, 1) ? rng.int(0, 5) : rng.int(25, 35),
        ];
        const s = [...base, ...extra].sort((a, b) => a - b);
        const [q1, q3] = [quantileOf(s, 0.25), quantileOf(s, 0.75)];
        const iqr = q3 - q1;
        if (iqr === 0) continue;
        const [low, high] = [q1 - 1.5 * iqr, q3 + 1.5 * iqr];
        // Keep clear of the fences, so no value sits on one.
        if (s.some((x) => Math.abs(x - low) < 1e-9 || Math.abs(x - high) < 1e-9)) continue;
        const count = s.filter((x) => x < low || x > high).length;
        return number(
          `Using quartiles at positions $(n - 1)q$ of the sorted list, how many of these ${n} values lie beyond the fences of the 1.5 × IQR rule? ${s.join(", ")}`,
          count,
          {
            explanation: `The quartiles are ${opt(q1)} and ${opt(q3)}, so the IQR is ${opt(iqr)} and the fences are ${opt(low)} and ${opt(high)}. ${count === 0 ? "No value lies beyond them." : `Beyond them: ${s.filter((x) => x < low || x > high).join(", ")}.`}`,
            hints: [
              `With n = ${n}, the quartiles are at positions ${(n - 1) / 4} and ${(3 * (n - 1)) / 4}.`,
              "The fences are 1.5 IQRs below Q₁ and above Q₃.",
            ],
            check: statpy(
              `(lambda s: (lambda q1, q3: sum(1 for x in s if x < q1 - F(3, 2) * (q3 - q1) or x > q3 + F(3, 2) * (q3 - q1)))(q7(s, F(1, 4)), q7(s, F(3, 4))))([${s.join(", ")}])`,
            ),
          },
        );
      }
    },
  }),

  // Variance and standard deviation.
  quick({
    id: "stats.spread.variance",
    concept: "stats.spread",
    slot: "dd-spread",
    seconds: 75,
    make(rng) {
      for (;;) {
        const n = rng.int(3, 5);
        const xs = draw(rng, n, 0, 12);
        const sum = total(xs);
        const ss = total(xs.map((x) => (n * x - sum) ** 2)); // n² Σ(x − x̄)²
        if (ss === 0) continue;
        const right = frac(ss, n * n * n);
        const wrong = three(right, [frac(ss, n * n * (n - 1)), frac(ss, n * n), frac(total(xs.map((x) => x * x)), n)]);
        if (!wrong) continue;
        return {
          ...expression(`What is the variance, dividing by $n$, of ${listed(xs)}? Give an exact fraction.`, right, {
            explanation: `The mean is ${opt(sum / n)}. The squared deviations from it add up to ${opt(ss / (n * n))}, and dividing by n = ${n} gives ${opt(ss / (n * n * n))}.`,
            hints: ["Find the mean first.", `Add the squared deviations and divide by ${n}, not ${n - 1}.`],
            check: statpyq(`pvar([${xs.join(", ")}])`),
          }),
          wrong,
        };
      }
    },
  }),
  quick({
    id: "stats.spread.zscore",
    concept: "stats.spread",
    slot: "dd-spread",
    seconds: 40,
    make(rng) {
      for (;;) {
        const m = rng.int(20, 90);
        const s = pick(rng, [2, 4, 5, 8, 10, 12, 15, 20] as const);
        const z = pick(rng, [-2.5, -2, -1.5, -1, -0.5, 0.5, 1, 1.5, 2, 2.5, 3] as const);
        const x = m + z * s;
        if (!Number.isInteger(x) || x < 0) continue;
        const right = opt(z);
        const wrong = three(right, [opt(x - m), opt((x - m) / (s * s)), opt(x / s), opt(-z)]);
        if (!wrong) continue;
        return {
          ...number(`Data have mean ${m} and standard deviation ${s}. What is the z-score of the value ${x}?`, z, {
            explanation: `z = (x − x̄)/s = (${x} − ${m})/${s} = ${say(z)}: ${Math.abs(z)} standard deviations ${z < 0 ? "below" : "above"} the mean.`,
            hints: ["Subtract the mean.", "Divide by the standard deviation, not the variance."],
            check: statpy(`F(${x} - ${m}, ${s})`),
          }),
          wrong,
        };
      }
    },
  }),
  short({
    id: "stats.spread.scale",
    concept: "stats.spread",
    slot: "dd-spread",
    seconds: 60,
    make(rng) {
      const s = rng.int(2, 12);
      const m = rng.int(-20, 50);
      const b = pick(rng, [-3, -2, -0.5, 0.5, 2, 3, 4, 10] as const);
      const a = rng.int(-30, 30);
      const askVariance = rng.next() < 0.5;
      const value = askVariance ? b * b * s * s : Math.abs(b) * s;
      return number(
        `Data $x_1, \\dots, x_n$ have mean ${say(m)} and standard deviation ${s}. Each is turned into $y_i = ${a} ${b < 0 ? "-" : "+"} ${Math.abs(b)}x_i$. What is the ${askVariance ? "variance" : "standard deviation"} of the $y_i$?`,
        value,
        {
          explanation: `Adding ${a} moves the data without spreading it; multiplying by ${say(b)} multiplies every deviation by ${say(b)}, so the standard deviation becomes |${say(b)}| × ${s} = ${opt(Math.abs(b) * s)}${askVariance ? ` and the variance ${opt(b * b * s * s)}` : ""}.`,
          hints: [
            "A shift changes no deviation.",
            askVariance ? "Variances scale by b²." : "Standard deviations scale by |b|.",
          ],
          check: statpy(
            `(lambda ys: ${askVariance ? "pvar(ys)" : "math.sqrt(pvar(ys))"})([${a} + F('${b}') * v for v in [${m - s}, ${m + s}]])`,
          ),
        },
      );
    },
  }),
];

export const generators = generated(templates);

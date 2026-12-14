import "server-only";
import { expression, number, quick, short } from "@/content/make";
import { frac, opt, pick, round, statpy, statpyq, statpyr, three } from "@/content/statistics";
import { generated, type Generator } from "@/engine/learn/items";

/** A number written as it is typed, to four places at most, with a real minus sign for prose. */
const say = (x: number) => opt(x).replace("-", "−");
/** True when x has at most four decimal places, so it can be typed exactly. */
const exact = (x: number) => Math.abs(Number(x.toFixed(4)) - x) < 1e-12;
/** True when x is not within a hair of a rounding boundary at `places` decimal places. */
const safe = (x: number, places: number) => {
  const scaled = Math.abs(x) * 10 ** places;
  return Math.abs(scaled - Math.floor(scaled) - 0.5) > 0.01;
};
/** A list in words: 1, 2 and 3. */
const words = (xs: readonly (number | string)[]) => xs.join(", ").replace(/, ([^,]+)$/, " and $1");

/** Questions on Comparing groups, each made afresh from a seed. */
const templates: Generator[] = [
  // Two groups.
  quick({
    id: "stats.t-tests.se-difference",
    concept: "stats.t-tests",
    slot: "cg-tests",
    seconds: 60,
    make(rng) {
      for (;;) {
        const [n1, n2] = [rng.int(2, 20) * 5, rng.int(2, 20) * 5];
        const [s1, s2] = [rng.int(2, 15), rng.int(2, 15)];
        const [v1, v2] = [(s1 * s1) / n1, (s2 * s2) / n2];
        const se = Math.sqrt(v1 + v2);
        if (!safe(se, 3) || v1 === v2) continue;
        const shown = round(se, 3);
        const right = String(shown);
        const wrong = three(right, [
          String(round(v1 + v2, 3)),
          String(round(Math.sqrt(v1) + Math.sqrt(v2), 3)),
          String(round(Math.sqrt(Math.abs(v1 - v2)), 3)),
          String(round(Math.sqrt((s1 * s1 + s2 * s2) / (n1 + n2)), 3)),
        ]);
        if (!wrong) continue;
        return {
          ...number(
            `Two independent groups have ${n1} and ${n2} members, with standard deviations ${s1} and ${s2}. What is the standard error of the difference of their means, to three decimal places?`,
            shown,
            {
              explanation: `√(${s1}²/${n1} + ${s2}²/${n2}) = √(${opt(v1)} + ${opt(v2)}) ≈ ${shown}. The variances add; the standard errors do not.`,
              hints: ["Work out each mean's variance, σ²/n.", "Add them, then take the square root."],
              check: statpyr(`math.sqrt(F(${s1 * s1}, ${n1}) + F(${s2 * s2}, ${n2}))`, 3),
            },
          ),
          key: { kind: "number", value: shown, tolerance: 0.0005 },
          wrong,
        };
      }
    },
  }),
  quick({
    id: "stats.t-tests.paired",
    concept: "stats.t-tests",
    slot: "cg-tests",
    difficulty: -0.5,
    seconds: 45,
    make(rng) {
      for (;;) {
        const root = pick(rng, [3, 4, 5, 6, 8, 10] as const);
        const n = root * root;
        const sd = rng.int(1, 12) / pick(rng, [1, 2, 10] as const);
        const mean = rng.int(-20, 20) / pick(rng, [1, 2, 10] as const);
        if (mean === 0) continue;
        const t = (mean * root) / sd;
        if (!exact(t)) continue;
        const right = opt(t);
        const wrong = three(right, [opt(mean / sd), opt((mean * n) / sd), opt(mean / (sd * root)), opt(-t)]);
        if (!wrong) continue;
        return {
          ...number(
            `${n} paired differences have mean ${say(mean)} and standard deviation ${say(sd)}. What is the paired t statistic?`,
            t,
            {
              explanation: `T = d̄/(s_d/√n) = ${say(mean)}/(${say(sd)}/${root}) = ${say(t)}.`,
              hints: ["The standard error of the mean difference is s_d/√n.", `√${n} = ${root}.`],
              check: statpy(`F("${opt(mean)}") / (F("${opt(sd)}") / math.isqrt(${n}))`),
            },
          ),
          wrong,
        };
      }
    },
  }),
  short({
    id: "stats.t-tests.permutation",
    concept: "stats.t-tests",
    slot: "cg-tests",
    seconds: 120,
    make(rng) {
      for (;;) {
        const [na, nb] = pick(rng, [
          [2, 2],
          [2, 3],
          [3, 2],
          [3, 3],
        ] as const);
        const pool = Array.from({ length: na + nb }, () => rng.int(1, 20));
        if (new Set(pool).size < pool.length) continue;
        const [a, b] = [pool.slice(0, na), pool.slice(na)];
        const total = pool.reduce((s, x) => s + x, 0);
        const diff = (sumA: number) => sumA * nb - (total - sumA) * na; // na·nb × the difference of means
        const observed = diff(a.reduce((s, x) => s + x, 0));
        if (observed <= 0) continue;
        let count = 0;
        let splits = 0;
        const walk = (from: number, left: number, sum: number) => {
          if (left === 0) {
            splits++;
            if (diff(sum) >= observed) count++;
            return;
          }
          for (let i = from; i <= pool.length - left; i++) walk(i + 1, left - 1, sum + pool[i]);
        };
        walk(0, na, 0);
        const shown = (observed / (na * nb)).toFixed(2).replace(/\.?0+$/, "");
        return expression(
          `Group A is ${words(a)}; group B is ${words(b)}. What is the one-sided permutation p-value for A's mean being higher?`,
          frac(count, splits),
          {
            explanation: `There are ${na + nb} choose ${na} = ${splits} ways to choose group A. A's mean is ${shown} higher in the observed split, and ${count} of the ${splits} splits put A at least that far ahead.`,
            hints: [
              `List the ${splits} ways to choose ${na} of the ${na + nb} values for A.`,
              "Count those whose difference of means is at least the observed one.",
            ],
            check: statpyq(
              `(lambda a, b: (lambda pool: (lambda d: F(sum(1 for c in itertools.combinations(range(len(pool)), len(a)) if d([pool[i] for i in c]) >= d(a)), math.comb(len(pool), len(a))))(lambda g: F(sum(g), len(a)) - F(sum(pool) - sum(g), len(b))))(a + b))([${a.join(", ")}], [${b.join(", ")}])`,
            ),
          },
        );
      }
    },
  }),

  // Multiple comparisons.
  quick({
    id: "stats.multiple-comparisons.levels",
    concept: "stats.multiple-comparisons",
    slot: "cg-multiple",
    difficulty: -0.5,
    seconds: 40,
    make(rng) {
      for (;;) {
        const m = pick(rng, [4, 5, 8, 10, 20, 25, 40, 50, 100] as const);
        const alpha = pick(rng, [0.05, 0.1, 0.01] as const);
        if (rng.next() < 0.5) {
          const value = alpha / m;
          if (!exact(value)) continue;
          const right = opt(value);
          const wrong = three(right, [opt(alpha), opt(alpha * m), opt(alpha / (m - 1)), opt(1 - (1 - alpha) / m)]);
          if (!wrong) continue;
          return {
            ...number(
              `Bonferroni's correction is used for ${m} tests with a family-wise level of ${alpha}. What level does each test use?`,
              value,
              {
                explanation: `Each test uses α/m = ${alpha}/${m} = ${say(value)}.`,
                hints: ["Bonferroni divides the level among the tests.", "Each test uses α/m."],
                check: statpy(`F("${alpha}") / ${m}`),
              },
            ),
            wrong,
          };
        }
        const k = rng.int(1, Math.min(m, 10));
        const value = (k * alpha) / m;
        if (!exact(value)) continue;
        const right = opt(value);
        const wrong = three(right, [opt(alpha / m), opt(alpha), opt((k * alpha) / (m - k + 1)), opt(k * alpha)]);
        if (!wrong) continue;
        const nth = [
          "",
          "smallest",
          "second smallest",
          "third smallest",
          "fourth smallest",
          "fifth smallest",
          "sixth smallest",
          "seventh smallest",
          "eighth smallest",
          "ninth smallest",
          "tenth smallest",
        ][k];
        return {
          ...number(
            `Benjamini–Hochberg is run on ${m} p-values with $q = ${alpha}$. What threshold does it compare the ${nth} p-value with?`,
            value,
            {
              explanation: `The k-th smallest is compared with kq/m = ${k} × ${alpha}/${m} = ${say(value)}.`,
              hints: ["The threshold for the k-th smallest is kq/m.", `Here k = ${k}, q = ${alpha} and m = ${m}.`],
              check: statpy(`${k} * F("${alpha}") / ${m}`),
            },
          ),
          wrong,
        };
      }
    },
  }),
  quick({
    id: "stats.multiple-comparisons.fwer",
    concept: "stats.multiple-comparisons",
    slot: "cg-multiple",
    seconds: 50,
    make(rng) {
      for (;;) {
        const m = rng.int(2, 30);
        const alpha = pick(rng, [0.05, 0.1, 0.01] as const);
        const value = 1 - (1 - alpha) ** m;
        if (!safe(value, 3)) continue;
        const shown = round(value, 3);
        const right = String(shown);
        const wrong = three(right, [
          String(round(Math.min(1, m * alpha), 3)),
          String(alpha),
          String(round((1 - alpha) ** m, 3)),
          String(round(alpha ** m, 3)),
        ]);
        if (!wrong) continue;
        return {
          ...number(
            `${m} independent tests of true null hypotheses are each run at level ${alpha}. What is the chance of at least one false alarm, to three decimal places?`,
            shown,
            {
              explanation: `All ${m} fail to reject with chance ${1 - alpha}^${m} ≈ ${round((1 - alpha) ** m, 3)}, so at least one rejects with chance about ${shown}.`,
              hints: ["Find the chance that none rejects.", "Take it from 1."],
              check: statpyr(`1 - (1 - F("${alpha}")) ** ${m}`, 3),
            },
          ),
          key: { kind: "number", value: shown, tolerance: 0.0005 },
          wrong,
        };
      }
    },
  }),
  short({
    id: "stats.multiple-comparisons.bh-count",
    concept: "stats.multiple-comparisons",
    slot: "cg-multiple",
    seconds: 110,
    make(rng) {
      for (;;) {
        const m = rng.int(4, 8);
        const q = pick(rng, [0.05, 0.1] as const);
        const ps = Array.from({ length: m }, () => pick(rng, [rng.int(1, 60), rng.int(1, 300)] as const) / 1000).sort(
          (x, y) => x - y,
        );
        if (new Set(ps).size < m) continue;
        // No p-value on a threshold, so that floating point cannot tip a comparison.
        if (ps.some((p) => Array.from({ length: m }, (_, k) => ((k + 1) * q) / m).some((t) => Math.abs(p - t) < 1e-9)))
          continue;
        let k = 0;
        ps.forEach((p, i) => {
          if (p <= ((i + 1) * q) / m) k = i + 1;
        });
        const order = [...ps].sort(() => rng.next() - 0.5);
        return number(
          `${m} tests give p-values ${words(order.map((p) => opt(p)))}. How many hypotheses does Benjamini–Hochberg reject at $q = ${q}$?`,
          k,
          {
            explanation: `Sorted, the p-values are ${ps.map((p) => opt(p)).join(", ")}, and the thresholds k × ${q}/${m} are ${ps.map((_, i) => opt(((i + 1) * q) / m)).join(", ")}. The largest k whose p-value is at most its threshold is ${k}, so ${k} ${k === 1 ? "is" : "are"} rejected.`,
            hints: [
              "Sort the p-values and work out kq/m for each rank k.",
              "Find the largest k whose p-value is under its threshold; reject all ranked up to it.",
            ],
            check: statpy(
              `(lambda ps, q: max([k for k in range(1, len(ps) + 1) if sorted(ps)[k - 1] <= k * q / len(ps)], default=0))([${order.map((p) => `F("${opt(p)}")`).join(", ")}], F("${q}"))`,
            ),
          },
        );
      }
    },
  }),
];

export const generators = generated(templates);

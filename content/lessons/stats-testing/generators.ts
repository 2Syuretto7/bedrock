import "server-only";
import { expression, number, quick, short } from "@/content/make";
import { choose, frac, opt, pick, round, statpy, statpyq, statpyr, three } from "@/content/statistics";
import { generated, type Generator } from "@/engine/learn/items";
import { normalCdf, normalQuantile } from "@/lib/viz/probability";

/** A number written as it is typed, to four places at most, with a real minus sign for prose. */
const say = (x: number) => opt(x).replace("-", "−");
/** True when x has at most four decimal places, so it can be typed exactly. */
const exact = (x: number) => Math.abs(Number(x.toFixed(4)) - x) < 1e-12;
/** True when x is not within a hair of a rounding boundary at `places` decimal places. */
const safe = (x: number, places: number) => {
  const scaled = Math.abs(x) * 10 ** places;
  return Math.abs(scaled - Math.floor(scaled) - 0.5) > 0.01;
};

/** Questions on Hypothesis tests, each made afresh from a seed. */
const templates: Generator[] = [
  // Null hypotheses and p-values.
  quick({
    id: "stats.hypothesis-tests.z-statistic",
    concept: "stats.hypothesis-tests",
    slot: "ht-tests",
    difficulty: -1,
    seconds: 45,
    make(rng) {
      for (;;) {
        const root = pick(rng, [3, 4, 5, 6, 8, 10] as const);
        const n = root * root;
        const sigma = rng.int(1, 6) * pick(rng, [1, 2, 5] as const);
        const mu0 = rng.int(10, 100);
        const gap = rng.int(-30, 30) / 10;
        if (gap === 0) continue;
        const mean = mu0 + gap;
        const z = (gap * root) / sigma;
        if (!exact(z) || !exact(mean)) continue;
        const right = opt(z);
        const wrong = three(right, [
          opt(gap / sigma),
          opt((gap * n) / sigma),
          opt(-z),
          opt((gap * root) / (sigma * sigma)),
        ]);
        if (!wrong) continue;
        return {
          ...number(
            `${n} draws with known $\\sigma = ${sigma}$ average ${say(mean)}. What is the z statistic for $H_0: \\mu = ${mu0}$?`,
            z,
            {
              explanation: `The standard error is ${sigma}/√${n} = ${say(sigma / root)}, so Z = (${say(mean)} − ${mu0})/${say(sigma / root)} = ${say(z)}.`,
              hints: ["Divide the gap from μ₀ by the standard error.", "The standard error is σ/√n."],
              check: statpy(`(F("${opt(mean)}") - ${mu0}) / (F(${sigma}) / math.isqrt(${n}))`),
            },
          ),
          wrong,
        };
      }
    },
  }),
  quick({
    id: "stats.hypothesis-tests.coin",
    concept: "stats.hypothesis-tests",
    slot: "ht-tests",
    seconds: 55,
    make(rng) {
      for (;;) {
        const n = rng.int(5, 12);
        const upper = rng.next() < 0.5;
        // Heads for the upper tail, or few heads for the lower: k or more, or k or fewer.
        const k = upper ? rng.int(n - 2, n) : rng.int(0, 2);
        let tail = 0;
        for (let j = upper ? k : 0; j <= (upper ? n : k); j++) tail += choose(n, j);
        const right = frac(tail, 2 ** n);
        const wrong = three(right, [
          frac(choose(n, k), 2 ** n),
          frac(2 * tail, 2 ** n),
          frac(tail - choose(n, k), 2 ** n),
          frac(1, 2 ** n),
        ]);
        if (!wrong) continue;
        const range = upper ? `${k} to ${n} heads` : `0 to ${k} heads`;
        return {
          ...expression(
            `${k === 0 ? `A coin never lands heads in ${n} tosses` : `A coin lands heads ${k} ${k === 1 ? "time" : "times"} in ${n} tosses`}. What is the one-sided p-value for $H_0: p = 1/2$ against $p ${upper ? ">" : "<"} 1/2$?`,
            right,
            {
              explanation: `Count every result at least as extreme: ${range}, ${tail} of the 2^${n} = ${2 ** n} sequences, so the p-value is ${tail}/${2 ** n}.`,
              hints: [
                `Results at least as extreme have ${k} or ${upper ? "more" : "fewer"} heads.`,
                `Each sequence has chance 1/${2 ** n}.`,
              ],
              check: statpyq(`sum(binom(${n}, F(1, 2))[j] for j in range(${upper ? k : 0}, ${upper ? n + 1 : k + 1}))`),
            },
          ),
          wrong,
        };
      }
    },
  }),
  short({
    id: "stats.hypothesis-tests.p-from-z",
    concept: "stats.hypothesis-tests",
    slot: "ht-tests",
    seconds: 60,
    make(rng) {
      for (;;) {
        const z = rng.int(5, 35) / 10;
        const two = rng.next() < 0.5;
        const p = two ? 2 * (1 - normalCdf(z)) : 1 - normalCdf(z);
        if (!safe(p, 3)) continue;
        const shown = round(p, 3);
        return {
          ...number(
            `A z statistic is ${z}. What is the ${two ? "two-sided" : "one-sided"} p-value, to three decimal places?`,
            shown,
            {
              explanation: two ? `P(|Z| ≥ ${z}) = 2(1 − Φ(${z})) ≈ ${shown}.` : `P(Z ≥ ${z}) = 1 − Φ(${z}) ≈ ${shown}.`,
              hints: [
                `Find the chance beyond ${z} in one tail.`,
                two ? "Two-sided counts both tails." : "One-sided counts one tail.",
              ],
              check: statpyr(`${two ? 2 : 1} * (1 - Phi(${z}))`, 3),
            },
          ),
          key: { kind: "number", value: shown, tolerance: 0.0005 },
        };
      }
    },
  }),

  // Errors and power.
  quick({
    id: "stats.errors-power.counts",
    concept: "stats.errors-power",
    slot: "ht-power",
    difficulty: -0.5,
    seconds: 45,
    make(rng) {
      for (;;) {
        const alpha = pick(rng, [0.01, 0.05, 0.1] as const);
        const truths = rng.int(1, 20) * 50;
        const falses = rng.int(1, 10) * 20;
        const power = pick(rng, [0.5, 0.6, 0.7, 0.8, 0.9] as const);
        const asks = pick(rng, ["false", "true"] as const);
        const value = asks === "false" ? truths * alpha : falses * power;
        if (!exact(value)) continue;
        const right = opt(value);
        const wrong = three(right, [
          opt(truths * alpha + falses * power),
          opt(asks === "false" ? falses * alpha : falses * (1 - power)),
          opt(asks === "false" ? truths * (1 - alpha) : truths * power),
          opt(asks === "false" ? (truths + falses) * alpha : (truths + falses) * power),
        ]);
        if (!wrong) continue;
        return {
          ...number(
            `${truths + falses} hypotheses are tested at level ${alpha}: ${truths} of the nulls are true, and ${falses} are false, against which the tests have power ${power}. How many ${asks === "false" ? "false alarms" : "real effects found"} do you expect?`,
            value,
            {
              explanation:
                asks === "false"
                  ? `Each true null is rejected with chance ${alpha}: ${truths} × ${alpha} = ${say(value)}.`
                  : `Each false null is rejected with chance ${power}, the power: ${falses} × ${power} = ${say(value)}.`,
              hints: [
                asks === "false" ? "A false alarm rejects a true null." : "A real find rejects a false null.",
                asks === "false" ? "Its chance is the level." : "Its chance is the power.",
              ],
              check: statpy(asks === "false" ? `${truths} * F("${alpha}")` : `${falses} * F("${power}")`),
            },
          ),
          wrong,
        };
      }
    },
  }),
  quick({
    id: "stats.errors-power.power",
    concept: "stats.errors-power",
    slot: "ht-power",
    seconds: 55,
    make(rng) {
      for (;;) {
        const [alpha, z] = pick(rng, [
          [0.1, 1.282],
          [0.05, 1.645],
          [0.01, 2.326],
        ] as const);
        const shift = rng.int(2, 16) / 4;
        const value = 1 - normalCdf(z - shift);
        if (!safe(value, 3)) continue;
        const shown = round(value, 3);
        const right = String(shown);
        const wrong = three(right, [
          String(round(1 - shown, 3)),
          String(round(1 - normalCdf(shift), 3)),
          String(alpha),
          String(round(normalCdf(shift), 3)),
        ]);
        if (!wrong) continue;
        return {
          ...number(
            `A one-sided z-test at level ${alpha} faces an effect with $\\delta\\sqrt n/\\sigma = ${shift}$. What is its power, to three decimal places?`,
            shown,
            {
              explanation: `The test rejects when Z > ${z}, and under the effect Z is normal with mean ${shift}: 1 − Φ(${z} − ${shift}) ≈ ${shown}.`,
              hints: [`Power = 1 − Φ(z₁₋α − δ√n/σ), with z₁₋α = ${z}.`, "1 − Φ(−x) = Φ(x)."],
              check: statpyr(`1 - Phi(${z} - ${shift})`, 3),
            },
          ),
          key: { kind: "number", value: shown, tolerance: 0.0005 },
          wrong,
        };
      }
    },
  }),
  short({
    id: "stats.errors-power.sample-size",
    concept: "stats.errors-power",
    slot: "ht-power",
    seconds: 120,
    make(rng) {
      for (;;) {
        const effect = pick(rng, [0.1, 0.2, 0.25, 0.3, 0.4, 0.5, 0.8, 1] as const);
        const alpha = pick(rng, [0.05, 0.01] as const);
        const wanted = pick(rng, [0.8, 0.9] as const);
        const need = ((normalQuantile(1 - alpha) + normalQuantile(wanted)) / effect) ** 2;
        // Away from a whole number, so rounding the quantiles cannot change the answer.
        if (Math.abs(need - Math.round(need)) < 0.02) continue;
        const n = Math.ceil(need);
        return number(
          `A one-sided z-test at level ${alpha} should have power ${wanted} against an effect of ${effect} standard deviations. How many draws does it need?`,
          n,
          {
            explanation: `n = ((z₁₋α + z₁₋β)/${effect})² = ((${opt(normalQuantile(1 - alpha), 3)} + ${opt(normalQuantile(wanted), 3)})/${effect})² ≈ ${opt(need, 2)}, so ${n} draws.`,
            hints: ["n = ((z₁₋α + z₁₋β)σ/δ)².", "Round up."],
            check: statpy(
              `next(n for n in itertools.count(1) if 1 - Phi(zq(${1 - alpha}) - ${effect} * math.sqrt(n)) >= ${wanted})`,
            ),
          },
        );
      }
    },
  }),
];

export const generators = generated(templates);

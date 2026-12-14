import "server-only";
import { expression, number, quick, short } from "@/content/make";
import { choose, draw, frac, opt, pick, statpy, statpyq, statpyr, three } from "@/content/statistics";
import { generated, type Generator } from "@/engine/learn/items";

/** A number written as it is typed, to four places at most, with a real minus sign for prose. */
const say = (x: number) => opt(x).replace("-", "−");
/** True when x has at most four decimal places, so it can be typed exactly. */
const exact = (x: number) => Math.abs(Number(x.toFixed(4)) - x) < 1e-12;
/** A sequence of tosses in words: heads, tails, heads. */
const tosses = (xs: readonly number[]) => xs.map((x) => (x === 1 ? "heads" : "tails")).join(", ");

/** Questions on Maximum likelihood, each made afresh from a seed. */
const templates: Generator[] = [
  // The likelihood.
  quick({
    id: "stats.likelihood.sequence",
    concept: "stats.likelihood",
    slot: "ml-likelihood",
    difficulty: -1,
    seconds: 45,
    make(rng) {
      for (;;) {
        const [a, b] = pick(rng, [
          [1, 3],
          [2, 3],
          [1, 4],
          [3, 4],
          [2, 5],
          [3, 5],
          [1, 5],
        ] as const);
        const n = rng.int(3, 5);
        const xs = draw(rng, n, 0, 1);
        const k = xs.filter((x) => x === 1).length;
        if (k === 0 || k === n) continue;
        const right = frac(a ** k * (b - a) ** (n - k), b ** n);
        const wrong = three(right, [
          frac(a ** k, b ** k),
          frac(a ** (n - k) * (b - a) ** k, b ** n),
          frac(choose(n, k) * a ** k * (b - a) ** (n - k), b ** n),
          frac(a ** k * (b - a) ** (n - k), b ** (n - 1)),
        ]);
        if (!wrong) continue;
        return {
          ...expression(
            `${n} tosses of a coin come out ${tosses(xs)}. What is the likelihood of $p = ${a}/${b}$, the chance of heads, for this sequence?`,
            right,
            {
              explanation: `The chance of the sequence is p for each head and 1 − p for each tail: (${a}/${b})^${k} × (${b - a}/${b})^${n - k}.`,
              hints: ["Multiply one chance for each toss.", `A tail has chance 1 − p = ${b - a}/${b}.`],
              check: statpyq(`math.prod(F(${a}, ${b}) if x == 1 else 1 - F(${a}, ${b}) for x in [${xs.join(", ")}])`),
            },
          ),
          wrong,
        };
      }
    },
  }),
  quick({
    id: "stats.likelihood.ratio",
    concept: "stats.likelihood",
    slot: "ml-likelihood",
    seconds: 60,
    make(rng) {
      for (;;) {
        const n = rng.int(2, 5);
        const k = rng.int(1, n);
        const [a1, a2] = [rng.int(1, 9), rng.int(1, 9)];
        if (a1 === a2) continue;
        const ratio = (x: number, y: number) => frac(a1 ** x * (10 - a1) ** y, a2 ** x * (10 - a2) ** y);
        const right = ratio(k, n - k);
        const wrong = three(right, [
          ratio(n - k, k),
          frac(a1 ** k, a2 ** k),
          frac(a2 ** k * (10 - a2) ** (n - k), a1 ** k * (10 - a1) ** (n - k)),
          frac(a1, a2),
        ]);
        if (!wrong) continue;
        return {
          ...expression(
            `${k} heads in ${n} tosses. How many times as likely are the data if $p = ${a1 / 10}$ as if $p = ${a2 / 10}$? Give an exact fraction.`,
            right,
            {
              explanation: `The ratio is (${a1 / 10}/${a2 / 10})^${k} × (${(10 - a1) / 10}/${(10 - a2) / 10})^${n - k}; any binomial coefficient is in both and cancels.`,
              hints: ["Write each likelihood as pᵏ(1 − p)ⁿ⁻ᵏ.", "Divide; constants cancel."],
              check: statpyq(`binom(${n}, F(${a1}, 10))[${k}] / binom(${n}, F(${a2}, 10))[${k}]`),
            },
          ),
          wrong,
        };
      }
    },
  }),
  short({
    id: "stats.likelihood.poisson-difference",
    concept: "stats.likelihood",
    slot: "ml-likelihood",
    seconds: 120,
    make(rng) {
      for (;;) {
        const xs = draw(rng, rng.int(3, 5), 0, 6);
        const [l1, l2] = [rng.int(1, 6), rng.int(1, 6)];
        if (l1 === l2) continue;
        const sum = xs.reduce((a, b) => a + b, 0);
        const value = sum * Math.log(l1 / l2) - xs.length * (l1 - l2);
        const shown = Number(value.toFixed(3)) + 0;
        if (Math.abs(Math.abs(value * 1000 - Math.trunc(value * 1000)) - 0.5) < 0.01) continue;
        return {
          ...number(
            `Counts of ${xs.join(", ").replace(/, (\d+)$/, " and $1")} are modelled as Poisson. What is $\\ell(${l1}) - \\ell(${l2})$, the log-likelihood at $\\lambda = ${l1}$ less that at $\\lambda = ${l2}$, to three decimal places?`,
            shown,
            {
              explanation: `ℓ(λ) = Σx log λ − nλ plus a constant that cancels. Σx = ${sum} and n = ${xs.length}, so the difference is ${sum} log(${l1}/${l2}) − ${xs.length} × (${l1} − ${l2}) ≈ ${say(shown)}.`,
              hints: ["The log x! terms do not depend on λ and cancel.", "Use Σx and n only."],
              check: statpyr(`sum(math.log(pois(${l1}, x)) - math.log(pois(${l2}, x)) for x in [${xs.join(", ")}])`, 3),
            },
          ),
          key: { kind: "number", value: shown, tolerance: 0.0005 },
        };
      }
    },
  }),

  // Maximum likelihood estimates.
  quick({
    id: "stats.mle.closed-form",
    concept: "stats.mle",
    slot: "ml-mle",
    difficulty: -0.5,
    seconds: 45,
    make(rng) {
      for (;;) {
        const model = pick(rng, ["coin", "poisson", "exponential"] as const);
        if (model === "coin") {
          const n = pick(rng, [10, 20, 25, 40, 50, 80] as const);
          const k = rng.int(1, n - 1);
          const right = opt(k / n);
          if (!exact(k / n)) continue;
          const wrong = three(right, [String(k), opt((n - k) / n), "0.5", opt(k / (n + 1))]);
          if (!wrong) continue;
          return {
            ...number(
              `A coin shows ${k} heads in ${n} tosses. What is the maximum likelihood estimate of the chance of heads?`,
              k / n,
              {
                explanation: `ℓ(p) = ${k} log p + ${n - k} log(1 − p) peaks at the proportion of heads, ${k}/${n} = ${say(k / n)}.`,
                hints: ["Set the derivative of the log-likelihood to 0.", "The estimate is a proportion."],
                check: statpyr(`argmax(lambda p: ${k} * math.log(p) + ${n - k} * math.log(1 - p), 0.0001, 0.9999)`, 4),
              },
            ),
            wrong,
          };
        }
        const n = rng.int(3, 5);
        const xs = model === "poisson" ? draw(rng, n, 0, 9) : draw(rng, n, 1, 12);
        const sum = xs.reduce((a, b) => a + b, 0);
        if (sum === 0) continue;
        const sorted = [...xs].sort((a, b) => a - b);
        const median = n % 2 ? sorted[(n - 1) / 2] : (sorted[n / 2 - 1] + sorted[n / 2]) / 2;
        const listed = xs.join(", ").replace(/, (\d+)$/, " and $1");
        if (model === "poisson") {
          if (!exact(sum / n)) continue;
          const right = opt(sum / n);
          const wrong = three(right, [String(sum), opt(median), opt(n / sum), opt(sum / (n - 1))]);
          if (!wrong) continue;
          return {
            ...number(
              `Counts of ${listed} are modelled as Poisson. What is the maximum likelihood estimate of $\\lambda$?`,
              sum / n,
              {
                explanation: `ℓ′(λ) = Σx/λ − n = ${sum}/λ − ${n} is 0 at λ = x̄ = ${say(sum / n)}.`,
                hints: ["ℓ(λ) = Σx log λ − nλ, plus a constant.", "Set its derivative to 0."],
                check: statpyr(`argmax(lambda l: sum(x * math.log(l) - l for x in [${xs.join(", ")}]), 0.001, 20)`, 4),
              },
            ),
            wrong,
          };
        }
        if (!exact(n / sum)) continue;
        const right = opt(n / sum);
        const wrong = three(right, [opt(sum / n), opt(1 / sum), opt(1 / median), opt((n - 1) / sum)]);
        if (!wrong) continue;
        return {
          ...number(
            `Waiting times of ${listed} minutes are modelled as exponential with rate $\\lambda$. What is the maximum likelihood estimate of $\\lambda$?`,
            n / sum,
            {
              explanation: `ℓ′(λ) = n/λ − Σx = ${n}/λ − ${sum} is 0 at λ = ${n}/${sum} = ${say(n / sum)}, one over the mean wait.`,
              hints: ["ℓ(λ) = n log λ − λΣx.", "The rate is one over the mean."],
              check: statpyr(`argmax(lambda l: sum(math.log(l) - l * x for x in [${xs.join(", ")}]), 0.0001, 10)`, 4),
            },
          ),
          wrong,
        };
      }
    },
  }),
  quick({
    id: "stats.mle.invariance",
    concept: "stats.mle",
    slot: "ml-mle",
    seconds: 50,
    make(rng) {
      for (;;) {
        const p = pick(rng, [0.2, 0.25, 0.4, 0.5, 0.6, 0.75, 0.8] as const);
        const what = pick(rng, ["odds", "square", "differ", "mean wait"] as const);
        if (what === "mean wait") {
          const lambda = pick(rng, [0.1, 0.2, 0.25, 0.4, 0.5, 0.8, 2, 4, 5] as const);
          const right = opt(1 / lambda);
          const wrong = three(right, [opt(lambda), opt(lambda * lambda), opt(1 / (lambda * lambda)), opt(1 - lambda)]);
          if (!wrong) continue;
          return {
            ...number(
              `The maximum likelihood estimate of an exponential rate is ${lambda} a minute. What is the maximum likelihood estimate of the mean wait $1/\\lambda$, in minutes?`,
              1 / lambda,
              {
                explanation: `By invariance the estimate of 1/λ is 1/λ̂ = 1/${lambda} = ${say(1 / lambda)}.`,
                hints: ["Relabelling the parameter relabels the peak.", "Put the estimate into 1/λ."],
                check: statpy(`1 / F("${lambda}")`),
              },
            ),
            wrong,
          };
        }
        const [value, words, formula] =
          what === "odds"
            ? [p / (1 - p), "the odds $p/(1 - p)$", `F("${p}") / (1 - F("${p}"))`]
            : what === "square"
              ? [p * p, "the chance $p^2$ that two tosses are both heads", `F("${p}") ** 2`]
              : [2 * p * (1 - p), "the chance $2p(1 - p)$ that two tosses differ", `2 * F("${p}") * (1 - F("${p}"))`];
        if (!exact(value)) continue;
        const right = opt(value);
        const wrong = three(right, [opt(p), opt(1 - p), opt((1 - p) / p), opt(p * (1 - p)), opt(2 * p)]);
        if (!wrong) continue;
        return {
          ...number(
            `The maximum likelihood estimate of a coin's chance of heads is ${p}. What is the maximum likelihood estimate of ${words}?`,
            value,
            {
              explanation: `By invariance, put p̂ = ${p} into the formula: ${say(value)}.`,
              hints: ["Relabelling the parameter relabels the peak.", `Put ${p} in for p.`],
              check: statpy(formula),
            },
          ),
          wrong,
        };
      }
    },
  }),
  short({
    id: "stats.mle.successes",
    concept: "stats.mle",
    slot: "ml-mle",
    seconds: 100,
    make(rng) {
      for (;;) {
        if (rng.next() < 0.5) {
          const xs = draw(rng, rng.int(3, 5), 1, 8);
          const sum = xs.reduce((a, b) => a + b, 0);
          const value = xs.length / sum;
          if (!exact(value) || value === 1) continue;
          return number(
            `A geometric law counts the trials up to and including the first success. Observations are ${xs.join(", ").replace(/, (\d+)$/, " and $1")}. What is the maximum likelihood estimate of the chance of success?`,
            value,
            {
              explanation: `ℓ(p) = ${xs.length} log p + ${sum - xs.length} log(1 − p): ${xs.length} successes and ${sum - xs.length} failures in ${sum} trials. It peaks at ${xs.length}/${sum} = ${say(value)}.`,
              hints: ["P(X = k) = (1 − p)ᵏ⁻¹p.", "Count the successes and the failures across all the observations."],
              check: statpyr(
                `argmax(lambda p: sum((k - 1) * math.log(1 - p) + math.log(p) for k in [${xs.join(", ")}]), 0.0001, 0.9999)`,
                4,
              ),
            },
          );
        }
        const m = pick(rng, [4, 5, 10] as const);
        const ks = draw(rng, rng.int(2, 4), 0, m);
        const total = ks.reduce((a, b) => a + b, 0);
        const value = total / (m * ks.length);
        if (total === 0 || total === m * ks.length || !exact(value)) continue;
        return number(
          `${ks.length} batches of ${m} trials have ${ks.join(", ").replace(/, (\d+)$/, " and $1")} successes, every trial succeeding with the same chance, independently. What is the maximum likelihood estimate of that chance?`,
          value,
          {
            explanation: `Up to constants the likelihood is p^${total}(1 − p)^${m * ks.length - total}, so the estimate is ${total}/${m * ks.length} = ${say(value)}.`,
            hints: ["Multiply the batches' binomial likelihoods.", "Collect the powers of p and of 1 − p."],
            check: statpyr(
              `argmax(lambda p: sum(math.log(math.comb(${m}, k) * p ** k * (1 - p) ** (${m} - k)) for k in [${ks.join(", ")}]), 0.0001, 0.9999)`,
              4,
            ),
          },
        );
      }
    },
  }),

  // Fisher information.
  quick({
    id: "stats.fisher-information.one-draw",
    concept: "stats.fisher-information",
    slot: "ml-fisher",
    seconds: 45,
    make(rng) {
      for (;;) {
        if (rng.next() < 0.5) {
          const lambda = pick(rng, [0.5, 1, 2, 4, 5, 8, 10, 20, 25] as const);
          const right = opt(1 / lambda);
          const wrong = three(right, [
            opt(lambda),
            opt(1 / (lambda * lambda)),
            opt(Math.sqrt(lambda)),
            opt(lambda * lambda),
          ]);
          if (!wrong) continue;
          return {
            ...number(`What is the Fisher information of one Poisson count at $\\lambda = ${lambda}$?`, 1 / lambda, {
              explanation: `The second derivative of x log λ − λ is −x/λ², whose mean is −λ/λ² = −1/λ. So I(λ) = 1/${lambda} = ${say(1 / lambda)}.`,
              hints: ["Differentiate x log λ − λ twice in λ.", "Take minus its mean, using E[X] = λ."],
              check: statpy(`-sum(pois(${lambda}, k) * (-k / ${lambda} ** 2) for k in range(400))`),
            }),
            wrong,
          };
        }
        const p = pick(rng, [0.2, 0.5, 0.8] as const);
        const m = rng.int(1, 8);
        const value = m / (p * (1 - p));
        const right = opt(value);
        const wrong = three(right, [
          opt(m * p * (1 - p)),
          opt(1 / (p * (1 - p))),
          opt(m / p),
          opt(m / (p * (1 - p)) ** 2),
        ]);
        if (!wrong) continue;
        const what = m === 1 ? "one toss of a coin" : `one binomial count of ${m} trials`;
        return {
          ...number(`What is the Fisher information of ${what} with $p = ${p}$?`, value, {
            explanation:
              m === 1
                ? `I(p) = 1/(p(1 − p)) = 1/${opt(p * (1 - p))} = ${say(value)}.`
                : `${m} independent trials each carry 1/(p(1 − p)) = ${opt(1 / (p * (1 - p)))}, and information adds: ${say(value)}.`,
            hints: ["One toss carries 1/(p(1 − p)).", "Information adds over independent trials."],
            check: statpy(
              `-E(binom(${m}, F("${p}")), lambda k: -k / F("${p}") ** 2 - (${m} - k) / (1 - F("${p}")) ** 2)`,
            ),
          }),
          wrong,
        };
      }
    },
  }),
  quick({
    id: "stats.fisher-information.se",
    concept: "stats.fisher-information",
    slot: "ml-fisher",
    seconds: 55,
    make(rng) {
      for (;;) {
        const model = pick(rng, ["coin", "poisson", "exponential"] as const);
        if (model === "coin") {
          const p = pick(rng, [0.1, 0.2, 0.5] as const);
          const n = pick(rng, [16, 25, 36, 64, 100, 400, 900, 1600, 2500] as const);
          const se = Math.sqrt(p * (1 - p)) / Math.sqrt(n);
          const right = opt(se);
          if (!exact(se)) continue;
          const wrong = three(right, [
            opt((p * (1 - p)) / n),
            opt(Math.sqrt(p) / Math.sqrt(n)),
            opt(Math.sqrt(p * (1 - p)) / n),
            opt(1 / Math.sqrt(n)),
          ]);
          if (!wrong) continue;
          const k = Math.round(p * n);
          return {
            ...number(
              `A coin shows ${k} heads in ${n} tosses. What standard error does Fisher information give $\\hat p$?`,
              se,
              {
                explanation: `p̂ = ${p} and nI(p̂) = ${n}/(${p} × ${opt(1 - p)}), so the standard error is √(${opt(p * (1 - p))}/${n}) = ${say(se)}.`,
                hints: ["Find p̂, then I(p̂) = 1/(p̂(1 − p̂)).", "The standard error is 1/√(nI)."],
                check: statpy(
                  `1 / math.sqrt(${n} * -E({1: F("${p}"), 0: 1 - F("${p}")}, lambda x: -x / F("${p}") ** 2 - (1 - x) / (1 - F("${p}")) ** 2))`,
                ),
              },
            ),
            wrong,
          };
        }
        if (model === "poisson") {
          const lambda = rng.int(1, 9);
          const m = pick(rng, [2, 4, 5, 10, 20] as const);
          const n = lambda * m * m;
          const se = 1 / m;
          const right = opt(se);
          const wrong = three(right, [
            opt(lambda / n),
            opt(1 / Math.sqrt(n)),
            opt(Math.sqrt(lambda) / n),
            opt(lambda / Math.sqrt(n)),
          ]);
          if (!wrong) continue;
          return {
            ...number(
              `${n} Poisson counts have mean ${lambda}. What standard error does Fisher information give $\\hat\\lambda$?`,
              se,
              {
                explanation: `λ̂ = ${lambda} and I(λ) = 1/λ, so the standard error is √(λ̂/n) = √(${lambda}/${n}) = ${say(se)}.`,
                hints: ["I(λ) = 1/λ for a Poisson count.", "The standard error is 1/√(nI(λ̂))."],
                check: statpy(
                  `1 / math.sqrt(${n} * -sum(pois(${lambda}, k) * (-k / ${lambda} ** 2) for k in range(300)))`,
                ),
              },
            ),
            wrong,
          };
        }
        const mean = pick(rng, [2, 4, 5, 10] as const);
        const root = pick(rng, [5, 10, 20] as const);
        const n = root * root;
        const se = 1 / mean / root;
        const right = opt(se);
        if (!exact(se)) continue;
        const wrong = three(right, [opt(mean / root), opt(1 / mean / n), opt(1 / (mean * mean) / root), opt(1 / root)]);
        if (!wrong) continue;
        return {
          ...number(
            `${n} waiting times, modelled as exponential, have mean ${mean} minutes. What standard error does Fisher information give $\\hat\\lambda$?`,
            se,
            {
              explanation: `λ̂ = 1/${mean} = ${opt(1 / mean)} and I(λ) = 1/λ², so the standard error is λ̂/√n = ${opt(1 / mean)}/${root} = ${say(se)}.`,
              hints: ["λ̂ is one over the mean wait.", "I(λ) = 1/λ², so the standard error is λ̂/√n."],
              check: statpy(`1 / math.sqrt(${n} / F(1, ${mean}) ** 2)`),
            },
          ),
          wrong,
        };
      }
    },
  }),
  short({
    id: "stats.fisher-information.needed",
    concept: "stats.fisher-information",
    slot: "ml-fisher",
    seconds: 100,
    make(rng) {
      const e = pick(rng, [0.01, 0.02, 0.025, 0.05, 0.1] as const);
      if (rng.next() < 0.5) {
        const lambda = rng.int(1, 9);
        const n = Math.ceil(lambda / (e * e) - 1e-9);
        return number(
          `A Poisson rate is thought to be near ${lambda}. How many observations make the standard error of $\\hat\\lambda$ at most ${e}?`,
          n,
          {
            explanation: `I(λ) = 1/λ, so the standard error is √(λ/n). √(${lambda}/n) ≤ ${e} needs n ≥ ${lambda}/${e}² = ${n}.`,
            hints: ["The standard error is 1/√(nI(λ)) with I(λ) = 1/λ.", "Square both sides and solve for n."],
            check: statpy(`next(n for n in itertools.count(1) if F(${lambda}, n) <= F("${e}") ** 2)`),
          },
        );
      }
      const p = pick(rng, [0.1, 0.2, 0.3, 0.4, 0.5] as const);
      const n = Math.ceil((p * (1 - p)) / (e * e) - 1e-9);
      return number(
        `A coin's chance of heads is thought to be near ${p}. How many tosses make the standard error of $\\hat p$ from Fisher information at most ${e}?`,
        n,
        {
          explanation: `I(p) = 1/(p(1 − p)), so the standard error is √(p(1 − p)/n). That is at most ${e} when n ≥ ${opt(p * (1 - p))}/${e}², so n = ${n}.`,
          hints: ["The standard error is √(p(1 − p)/n).", "Square both sides and solve for n; round up."],
          check: statpy(`next(n for n in itertools.count(1) if F("${p}") * (1 - F("${p}")) / n <= F("${e}") ** 2)`),
        },
      );
    },
  }),
];

export const generators = generated(templates);

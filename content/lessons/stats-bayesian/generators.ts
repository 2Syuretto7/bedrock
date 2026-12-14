import "server-only";
import { expression, number, quick, short } from "@/content/make";
import { frac, opt, pick, statpy, statpyq, statpyr, three } from "@/content/statistics";
import { generated, type Generator } from "@/engine/learn/items";

/** A chance of heads, as numerator and denominator. */
type Chance = readonly [number, number];
/** A string of H and T in words: heads, tails and heads; or heads both times, tails every time. */
function said(seq: string): string {
  const words = [...seq].map((c) => (c === "H" ? "heads" : "tails"));
  if (seq.length > 1 && words.every((w) => w === words[0]))
    return `${words[0]} ${seq.length === 2 ? "both times" : "every time"}`;
  return words.join(", ").replace(/, ([a-z]+)$/, " and $1");
}
/** k heads in n tosses, in words. */
const heads = (k: number, n: number) =>
  k === 0
    ? `never lands heads in ${n} tosses`
    : k === n
      ? `lands heads in all ${n} tosses`
      : `lands heads ${k === 1 ? "once" : `${k} times`} in ${n} tosses`;
/** p/q in words, with its lowest terms when they differ: 6/16 = 3/8. */
const reduced = (p: number, q: number) => {
  const low = ratio([p, q]);
  return low === `${p}/${q}` ? low : `${p}/${q} = ${low}`;
};
/** How many times, in words. */
const times = (n: number) => (n === 1 ? "once" : n === 2 ? "twice" : `${["three", "four"][n - 3]} times`);
/** A random string of H and T of length n. */
const seqOf = (rng: { next(): number }, n: number) =>
  Array.from({ length: n }, () => (rng.next() < 0.5 ? "H" : "T")).join("");
/** The likelihood of a string of tosses under chance c/d, times dⁿ: a whole number. */
const like = ([c, d]: Chance, seq: string) => [...seq].reduce((t, s) => t * (s === "H" ? c : d - c), 1);
/** A chance in words, in lowest terms: 2/4 is 1/2. */
const ratio = ([c, d]: Chance) => frac(c, d).replace(/\\frac\{(\d+)\}\{(\d+)\}/, "$1/$2");
/** Python's Fraction for a chance. */
const pyF = ([c, d]: Chance) => `F(${c}, ${d})`;

/** Questions on Bayesian inference, each made afresh from a seed. */
const templates: Generator[] = [
  // Priors and posteriors.
  quick({
    id: "stats.priors-posteriors.two-coins",
    concept: "stats.priors-posteriors",
    slot: "by-posterior",
    difficulty: -0.5,
    seconds: 55,
    make(rng) {
      for (;;) {
        const biased = pick(rng, [
          [1, 4],
          [3, 4],
          [1, 3],
          [2, 3],
          [1, 5],
          [2, 5],
          [3, 5],
          [4, 5],
        ] as const);
        const [r, s] = pick(rng, [
          [1, 2],
          [1, 3],
          [2, 3],
          [1, 4],
          [3, 4],
        ] as const);
        const n = rng.int(1, 3);
        const seq = seqOf(rng, n);
        const [c, d] = biased;
        // Likelihood times prior, both over the common denominator s · dⁿ · 2ⁿ.
        const top = r * like(biased, seq) * 2 ** n;
        const other = (s - r) * d ** n;
        const right = frac(top, top + other);
        const wrong = three(right, [
          frac(r, s),
          frac(like(biased, seq) * 2 ** n, like(biased, seq) * 2 ** n + d ** n),
          frac(other, top + other),
          frac(r * like(biased, seq), s * d ** n),
        ]);
        if (!wrong) continue;
        const prior =
          r * 2 === s
            ? "One of them is drawn at random"
            : `The ${c}/${d} coin is drawn with probability ${r}/${s}, the fair one otherwise`;
        return {
          ...expression(
            `A bag holds a fair coin and a coin that lands heads with chance ${c}/${d}. ${prior}, and tossed ${times(n)}, showing ${said(seq)}. What is the posterior probability that it is the ${c}/${d} coin?`,
            right,
            {
              explanation: `The tosses have likelihood ${[...seq].map((t) => (t === "H" ? `${c}/${d}` : `${d - c}/${d}`)).join(" × ")} under the ${c}/${d} coin and ${n === 1 ? "1/2" : `(1/2)^${n}`} under the fair one. Multiply each by its prior, ${r}/${s} and ${s - r}/${s}, and scale the two products to add up to 1.`,
              hints: ["Posterior is proportional to likelihood times prior.", "Divide by the sum of the two products."],
              check: statpyq(
                `post({F(1, 2): 1 - F(${r}, ${s}), ${pyF(biased)}: F(${r}, ${s})}, tosses("${seq}"))[${pyF(biased)}]`,
              ),
            },
          ),
          wrong,
        };
      }
    },
  }),
  quick({
    id: "stats.priors-posteriors.summary",
    concept: "stats.priors-posteriors",
    slot: "by-posterior",
    difficulty: -0.5,
    seconds: 45,
    make(rng) {
      for (;;) {
        if (rng.next() < 0.5) {
          const start = rng.int(0, 4);
          const step = pick(rng, [1, 2, 5] as const);
          const values = [start, start + step, start + 2 * step];
          const first = rng.int(1, 7);
          const second = rng.int(1, 9 - first);
          const ps = [first, second, 10 - first - second];
          const mean = values.reduce((t, v, i) => t + (v * ps[i]) / 10, 0);
          const right = opt(mean);
          const mode = values[ps.indexOf(Math.max(...ps))];
          const wrong = three(right, [
            opt(mode),
            opt(values.reduce((t, v) => t + v, 0) / 3),
            opt(values.reduce((t, v) => t + v, 0)),
            opt(values[2]),
          ]);
          if (!wrong) continue;
          const p = ps.map((x) => opt(x / 10));
          return {
            ...number(
              `A posterior gives $\\theta = ${values[0]}$, ${values[1]} and ${values[2]} probabilities ${p[0]}, ${p[1]} and ${p[2]}. What is the posterior mean of $\\theta$?`,
              mean,
              {
                explanation: `The posterior mean weights each value by its probability: ${values.map((v, i) => `${v} × ${p[i]}`).join(" + ")} = ${right}.`,
                hints: ["Weight each value by its posterior probability.", "Add up value times probability."],
                check: statpy(`E({${values.map((v, i) => `${v}: F("${p[i]}")`).join(", ")}})`),
              },
            ),
            wrong,
          };
        }
        const lo = rng.int(0, 10);
        const width = pick(rng, [2, 4, 5, 8, 10, 20] as const);
        const hi = lo + width;
        const level = pick(rng, [80, 90, 95] as const);
        const upper = rng.next() < 0.5;
        const q = upper ? (100 + level) / 200 : (100 - level) / 200;
        const value = lo + width * q;
        const right = opt(value);
        const wrong = three(right, [
          opt(lo + (width * level) / 100),
          opt(lo + width * (1 - q)),
          opt(upper ? hi : lo),
          opt(lo + width * (upper ? 1 - level / 100 : level / 100)),
        ]);
        if (!wrong) continue;
        return {
          ...number(
            `The posterior for $\\theta$ is uniform on $[${lo}, ${hi}]$. What is the ${upper ? "upper" : "lower"} end of its ${level} per cent equal-tailed credible interval?`,
            value,
            {
              explanation: `An equal-tailed ${level} per cent interval leaves ${opt((100 - level) / 2)} per cent of the posterior in each tail, so its ${upper ? "upper" : "lower"} end is the ${opt(q)} quantile: ${lo} + ${opt(q)} × ${width} = ${right}.`,
              hints: [
                `Each tail holds half of the ${100 - level} per cent left out.`,
                "A quantile of a uniform posterior is that fraction of the way along.",
              ],
              check: statpyr(`quantile(lambda x: mass(lambda t: F(1, ${width}), ${lo}, x, 3), ${q}, ${lo}, ${hi})`, 6),
            },
          ),
          wrong,
        };
      }
    },
  }),
  short({
    id: "stats.priors-posteriors.predictive",
    concept: "stats.priors-posteriors",
    slot: "by-posterior",
    seconds: 120,
    make(rng) {
      for (;;) {
        const d = pick(rng, [3, 4, 5] as const);
        const all = Array.from({ length: d - 1 }, (_, i) => i + 1);
        const chances: Chance[] = (all.length > 3 ? all.filter(() => rng.next() < 0.75) : all).map((c) => [c, d]);
        if (chances.length < 2) continue;
        const weights = rng.next() < 0.5 ? chances.map(() => 1) : chances.map(() => rng.int(1, 3));
        if (weights.every((w) => w === weights[0]) && weights[0] !== 1) continue;
        const total = weights.reduce((a, b) => a + b, 0);
        const seq = seqOf(rng, rng.int(1, 3));
        const next = rng.next() < 0.7 ? "H" : "T";
        const top = chances.reduce((t, ch, i) => t + weights[i] * like(ch, seq + next), 0);
        const bottom = d * chances.reduce((t, ch, i) => t + weights[i] * like(ch, seq), 0);
        const words = chances.map(ratio);
        const list = `${words.slice(0, -1).join(", ")} or ${words.at(-1)}`;
        const priors = weights.every((w) => w === 1)
          ? `each with prior probability 1/${chances.length}`
          : `with prior probabilities ${weights
              .map((w) => ratio([w, total]))
              .join(", ")
              .replace(/, ([^,]+)$/, " and $1")}`;
        const outcome = next === "H" ? "heads" : "tails";
        return expression(
          `A coin's chance of heads is ${list}, ${priors}. It is tossed ${times(seq.length)}, showing ${said(seq)}. What is the chance that the next toss lands ${outcome}?`,
          frac(top, bottom),
          {
            explanation: `Find the posterior of each chance after ${said(seq)}, proportional to prior times likelihood, then average the chance of ${outcome} over it: the next toss is ${outcome} with chance Σ P(${outcome} | p) × P(p | data).`,
            hints: [
              "Work out the posterior of each chance first.",
              `Average the chance of ${outcome} over the posterior, by total probability.`,
            ],
            check: statpyq(
              `(lambda pr: sum(w * tosses("${seq}${next}")(p) for p, w in pr.items()) / sum(w * tosses("${seq}")(p) for p, w in pr.items()))({${chances
                .map((ch, i) => `${pyF(ch)}: F(${weights[i]}, ${total})`)
                .join(", ")}})`,
            ),
          },
        );
      }
    },
  }),

  // Conjugate priors.
  quick({
    id: "stats.conjugacy.beta-mean",
    concept: "stats.conjugacy",
    slot: "by-conjugacy",
    difficulty: -0.5,
    seconds: 45,
    make(rng) {
      for (;;) {
        const a = rng.int(1, 6);
        const b = rng.int(1, 6);
        const n = rng.int(2, 12);
        const k = rng.int(0, n);
        const right = frac(a + k, a + b + n);
        const wrong = three(right, [
          frac(k, n),
          frac(a, a + b),
          frac(b + n - k, a + b + n),
          frac(a + k - 1, a + b + n - 2),
          frac(a + k, a + b + n + 2),
        ]);
        if (!wrong) continue;
        return {
          ...expression(
            `A coin's chance of heads has prior Beta(${a}, ${b}). It ${heads(k, n)}. What is the posterior mean of its chance of heads?`,
            right,
            {
              explanation: `The posterior is Beta(${a} + ${k}, ${b} + ${n - k}) = Beta(${a + k}, ${b + n - k}), whose mean is ${reduced(a + k, a + b + n)}.`,
              hints: ["Add the heads to a and the tails to b.", "Beta(a, b) has mean a/(a + b)."],
              check: statpyq(`pmean(bpost(${a}, ${b}, ${k}, ${n}))`),
            },
          ),
          wrong,
        };
      }
    },
  }),
  quick({
    id: "stats.conjugacy.map",
    concept: "stats.conjugacy",
    slot: "by-conjugacy",
    seconds: 50,
    make(rng) {
      for (;;) {
        const a = rng.int(1, 5);
        const b = rng.int(1, 5);
        const n = rng.int(2, 10);
        const k = rng.int(0, n);
        if (a + k < 2 || b + n - k < 2) continue;
        const right = frac(a + k - 1, a + b + n - 2);
        const wrong = three(right, [
          frac(a + k, a + b + n),
          frac(k, n),
          frac(a + k, a + b + n - 2),
          ...(a > 1 && b > 1 ? [frac(a - 1, a + b - 2)] : []),
          frac(a + k - 1, a + b + n),
        ]);
        if (!wrong) continue;
        return {
          ...expression(
            `A coin's chance of heads has prior Beta(${a}, ${b}), and it ${heads(k, n)}. What is the MAP estimate of its chance of heads?`,
            right,
            {
              explanation: `The posterior is Beta(${a + k}, ${b + n - k}), whose mode is (${a + k} − 1)/(${a + k} + ${b + n - k} − 2) = ${reduced(a + k - 1, a + b + n - 2)}.`,
              hints: ["Find the posterior first.", "Beta(a, b) has its mode at (a − 1)/(a + b − 2)."],
              check: statpyq(
                `F(argmax(lambda p: peval(bpost(${a}, ${b}, ${k}, ${n}), p), 0, 1)).limit_denominator(1000)`,
              ),
            },
          ),
          wrong,
        };
      }
    },
  }),
  short({
    id: "stats.conjugacy.gamma-normal",
    concept: "stats.conjugacy",
    slot: "by-conjugacy",
    seconds: 120,
    make(rng) {
      if (rng.next() < 0.5) {
        const shape = rng.int(1, 5);
        const rate = rng.int(1, 3);
        const counts = Array.from({ length: rng.int(2, 4) }, () => rng.int(0, 9));
        const sum = counts.reduce((t, x) => t + x, 0);
        const listed = `${counts.slice(0, -1).join(", ")} and ${counts.at(-1)}`;
        return expression(
          `The rate $\\lambda$ of a Poisson count has prior Gamma(${shape}, ${rate}), with shape ${shape} and rate ${rate}. Counts of ${listed} are seen. What is the posterior mean of $\\lambda$?`,
          frac(shape + sum, rate + counts.length),
          {
            explanation: `The posterior is Gamma(${shape} + ${sum}, ${rate} + ${counts.length}) = Gamma(${shape + sum}, ${rate + counts.length}): the total count adds to the shape, and the number of counts to the rate. Its mean is ${reduced(shape + sum, rate + counts.length)}.`,
            hints: [
              "Add the total count to the shape, and the number of counts to the rate.",
              "Gamma(α, β) has mean α/β.",
            ],
            check: statpyq(
              `F((lambda f: mean_of(f, 0, 80, 12) / mass(f, 0, 80, 12))(lambda l: l ** ${shape - 1} * math.exp(-${rate} * l) * math.prod(math.exp(-l) * l ** x / math.factorial(x) for x in [${counts.join(", ")}]))).limit_denominator(1000)`,
            ),
          },
        );
      }
      const m = rng.int(0, 20);
      const tau2 = pick(rng, [1, 2, 4, 9] as const);
      const sigma2 = pick(rng, [1, 4, 9] as const);
      const xs = Array.from({ length: rng.int(1, 4) }, () => rng.int(0, 24));
      const n = xs.length;
      const sum = xs.reduce((t, x) => t + x, 0);
      const listed = n === 1 ? `is ${xs[0]}` : `are ${xs.slice(0, -1).join(", ")} and ${xs.at(-1)}`;
      const count = ["One observation", "Two observations", "Three observations", "Four observations"][n - 1];
      const lo = Math.min(m, ...xs) - 30;
      const hi = Math.max(m, ...xs) + 30;
      return expression(
        `A mean $\\mu$ has prior $N(${m}, ${tau2})$, with variance ${tau2}. ${count} from $N(\\mu, ${sigma2})$, with variance ${sigma2}, ${listed}. What is the posterior mean of $\\mu$?`,
        frac(m * sigma2 + tau2 * sum, sigma2 + n * tau2),
        {
          explanation: `Precisions add: the prior's is 1/${tau2} and the data's ${ratio([n, sigma2])}, with mean ${ratio([sum, n])}. The posterior mean weights each mean by its precision: (${ratio([m, tau2])} + ${ratio([sum, sigma2])})/(1/${tau2} + ${ratio([n, sigma2])}) = ${ratio([m * sigma2 + tau2 * sum, sigma2 + n * tau2])}.`,
          hints: ["Precisions, one over a variance, add.", "The posterior mean is a precision-weighted average."],
          check: statpyq(
            `F((lambda f: mean_of(f, ${lo}, ${hi}, 12) / mass(f, ${lo}, ${hi}, 12))(lambda u: math.exp(-(u - ${m}) ** 2 / ${2 * tau2} - sum((x - u) ** 2 for x in [${xs.join(", ")}]) / ${2 * sigma2}))).limit_denominator(1000)`,
          ),
        },
      );
    },
  }),
];

export const generators = generated(templates);

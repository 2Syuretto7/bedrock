import "server-only";
import { infopy, infopyr, lg, offered, opt, pick, round, say, typed } from "@/content/information";
import { quick, retry, short } from "@/content/make";
import { generated, type Generator } from "@/engine/learn/items";

/** The differential entropy of the standard normal in nats, as the lesson quotes it. */
const STANDARD = 1.419;
const TRUE_STANDARD = Math.log(2 * Math.PI * Math.E) / 2;
/** A logarithm to three places, as a question quotes it. */
const ln = (x: number) => round(Math.log(x));
/** True when working with the rounded values a question gives lands on the same third decimal as working exactly. */
const agree = (rounded: number, truth: number) => round(rounded) === round(truth);

/** Questions on Entropy of continuous variables, each made afresh from a seed. */
const templates: Generator[] = [
  // Differential entropy.
  quick({
    id: "info.differential-entropy.recorded",
    concept: "info.differential-entropy",
    slot: "ct-differential",
    seconds: 55,
    make: (rng) =>
      retry(() => {
        const [k, m] = [rng.int(-2, 6), rng.int(1, 8)];
        if (k + m <= 0) return null;
        const start = rng.int(0, 9);
        const end = start + 2 ** k;
        const what = pick(rng, ["voltage", "weight", "pitch"]);
        return offered(
          `A ${what} is uniform between ${opt(start)} and ${opt(end)}, and only the cell of width $\\frac{1}{${2 ** m}}$ it falls in is recorded. What is the entropy of the record, in bits?`,
          k + m,
          [m, Math.abs(k - m), Math.abs(k), k + m + 1, 2 ** Math.min(k + m, 10), k + m - 1],
          {
            explanation: `The ${what} covers a width of ${say(2 ** k)}, which is ${2 ** (k + m)} cells, all equally likely. log₂ ${2 ** (k + m)} = ${k + m}: ${say(k)} for the density and ${m} for the precision.`,
            hints: ["How many cells are there?", "They are equally likely."],
            check: infopy(`cells(lambda x: (x - ${start}) / ${2 ** k}, ${start}, ${end}, 1 / ${2 ** m})`),
          },
        );
      }),
  }),
  quick({
    id: "info.differential-entropy.scaled",
    concept: "info.differential-entropy",
    slot: "ct-differential",
    seconds: 50,
    make: (rng) =>
      retry(() => {
        const H = rng.int(-15, 30) / 10;
        const a = pick(rng, [2, 3, 5, 10, 20]);
        const b = rng.int(1, 9);
        const divided = rng.next() < 0.4;
        const value = divided ? H - ln(a) : H + ln(a);
        return offered(
          `$h(X) = ${H}$ nats and $\\ln ${a} \\approx ${ln(a)}$. What is $h\\!\\left(${divided ? `\\frac{X}{${a}}` : `${a}X`} + ${b}\\right)$, in nats, to 3 decimal places?`,
          round(value),
          [H, divided ? H + ln(a) : H - ln(a), value + b, divided ? H / a : H * a, ln(a), value + ln(b + 1)].map((x) =>
            round(x),
          ),
          {
            explanation: `The shift by ${b} changes nothing. ${divided ? `Dividing by ${a} takes away` : `Multiplying by ${a} adds`} ln ${a}: ${say(H)} ${divided ? "−" : "+"} ${ln(a)} = ${say(round(value))}.`,
            hints: ["Does moving a density along change its heights?", "Scaling by a factor adds its logarithm."],
            check: infopyr(
              `(lambda w, s: math.log((w * s + ${b}) - (0 * s + ${b})))(math.exp(${H}), ${divided ? `1 / ${a}` : a})`,
            ),
          },
        );
      }),
  }),
  short({
    id: "info.differential-entropy.two-pieces",
    concept: "info.differential-entropy",
    slot: "ct-differential",
    seconds: 105,
    make: (rng) =>
      retry(() => {
        const [i, j] = [rng.int(-2, 5), rng.int(-2, 5)];
        if (i === j) return null;
        const [a, b] = [2 ** i, 2 ** j];
        const from = Math.ceil(a) + rng.int(1, 6);
        const H = 1 + (i + j) / 2;
        return typed(
          `Half the time $X$ is uniform on $[0, ${opt(a)}]$, and half the time it is uniform on $[${from}, ${opt(from + b)}]$. What is its differential entropy, in bits?`,
          H,
          {
            explanation: `The density is 1/${opt(2 * a)} on the first piece and 1/${opt(2 * b)} on the second, so log₂ (1/f) is ${say(i + 1)} and ${say(j + 1)}. Each piece has chance ½: the average is ${say(H)}.`,
            hints: [
              "How high is the density on each piece? Each holds half the area.",
              "Average log₂ of 1/f over the two.",
            ],
            check: infopy(
              `(romberg(lambda x: -${1 / (2 * a)} * math.log2(${1 / (2 * a)}), 0.0, float(${a}), 4) + romberg(lambda x: -${1 / (2 * b)} * math.log2(${1 / (2 * b)}), float(${from}), float(${from + b}), 4))`,
            ),
          },
        );
      }),
  }),

  // The normal has the most.
  quick({
    id: "info.normal-entropy.wider",
    concept: "info.normal-entropy",
    slot: "ct-normal",
    seconds: 50,
    make: (rng) =>
      retry(() => {
        const k = rng.int(1, 5);
        const sd = pick(rng, [0.5, 1, 2, 3, 5]);
        const byVariance = rng.next() < 0.6;
        const [one, two] = byVariance ? [sd ** 2, (sd * 2 ** k) ** 2] : [sd, sd * 2 ** k];
        const word = byVariance ? "variances" : "standard deviations";
        return offered(
          `Two normals have ${word} ${opt(one)} and ${opt(two)}. By how many bits is the differential entropy of the wider one greater?`,
          k,
          [2 * k, 2 ** k, 4 ** k, k / 2, k + 1, lg(two)].map((x) => round(x)),
          {
            explanation: `${byVariance ? `The standard deviations are ${opt(sd)} and ${opt(sd * 2 ** k)}. ` : ""}The wider one is ${2 ** k} times as wide, and scaling by ${2 ** k} adds log₂ ${2 ** k} = ${k}.`,
            hints: [
              byVariance ? "Turn the variances into standard deviations." : "How many times as wide is it?",
              "Scaling by a adds log₂ a bits.",
            ],
            check: infopy(
              `round((dent(npdf(0, ${sd * 2 ** k}), ${-12 * sd * 2 ** k}, ${12 * sd * 2 ** k}, 10) - dent(npdf(0, ${sd}), ${-12 * sd}, ${12 * sd}, 10)) / math.log(2), 7)`,
            ),
          },
        );
      }),
  }),
  quick({
    id: "info.normal-entropy.shortfall",
    concept: "info.normal-entropy",
    slot: "ct-normal",
    difficulty: 0.5,
    seconds: 65,
    make: (rng) =>
      retry(() => {
        const s = pick(rng, [2, 3, 4, 5, 10]);
        const top = STANDARD + ln(s);
        if (!agree(top, TRUE_STANDARD + Math.log(s))) return null;
        const H = round(top - rng.int(3, 18) / 20, 2);
        const D = round(top - H);
        return offered(
          `$X$ has variance ${s * s} and $h(X) = ${H}$ nats. The standard normal has 1.419 nats, and $\\ln ${s} \\approx ${ln(s)}$. How far is $X$'s density $f$ from the normal $g$ with the same mean and variance: what is $D(f \\| g)$, in nats, to 3 decimal places?`,
          D,
          [Math.abs(H - STANDARD), top, STANDARD + 2 * ln(s) - H, H, top + H].map((x) => round(x)),
          {
            explanation: `That normal has 1.419 + ${ln(s)} = ${round(top)} nats. The divergence is the gap between the entropies: ${round(top)} − ${H} = ${D}.`,
            hints: [
              "First find the entropy of the normal with this variance.",
              "The divergence is how far h(X) falls short of it.",
            ],
            check: infopyr(`dent(npdf(0, ${s}), ${-12 * s}, ${12 * s}, 10) - ${H}`),
          },
        );
      }),
  }),
  short({
    id: "info.normal-entropy.value",
    concept: "info.normal-entropy",
    slot: "ct-normal",
    seconds: 85,
    make: (rng) =>
      retry(() => {
        const s = pick(rng, [2, 3, 4, 5, 6, 7, 8, 10]);
        const m = rng.int(-20, 20);
        const n = pick(rng, [1, 1, 2, 3]);
        const total = n * (STANDARD + ln(s));
        if (m === 0 || !agree(total, n * (TRUE_STANDARD + Math.log(s)))) return null;
        return typed(
          `${n === 1 ? `$X$ is normal with mean ${m} and variance ${s * s}. The standard normal has 1.419 nats of differential entropy, and $\\ln ${s} \\approx ${ln(s)}$. What is $h(X)$` : `A vector has ${n} independent coordinates, each normal with mean ${m} and variance ${s * s}. The standard normal has 1.419 nats of differential entropy, and $\\ln ${s} \\approx ${ln(s)}$. What is the differential entropy of the vector`}, in nats, to 3 decimal places?`,
          round(total),
          {
            explanation: `The mean does not matter. The standard deviation is ${s}, so ${n === 1 ? "h(X)" : "each coordinate"} is 1.419 + ${ln(s)} = ${round(STANDARD + ln(s))}${n === 1 ? "" : `, and ${n} independent ones have ${n} times that: ${round(total)}`}.`,
            hints: [
              "Write it as a standard normal, scaled and shifted.",
              n === 1
                ? "Use the standard deviation, not the variance."
                : "Independent coordinates add their entropies.",
            ],
            check: infopyr(`${n} * dent(npdf(${m}, ${s}), ${m - 12 * s}, ${m + 12 * s}, 10)`),
          },
        );
      }),
  }),

  // Two normals.
  quick({
    id: "info.normal-kl.same-variance",
    concept: "info.normal-kl",
    slot: "ct-kl",
    seconds: 55,
    make: (rng) =>
      retry(() => {
        const variance = pick(rng, [0.5, 1, 2, 4, 5, 8]);
        const gap = rng.int(1, 8);
        const m = rng.int(-6, 6);
        const [one, two] = rng.next() < 0.5 ? [m, m + gap] : [m + gap, m];
        const D = (gap * gap) / (2 * variance);
        return offered(
          `Two normals have variance ${variance}, and means ${one} and ${two}. What is the KL divergence of one from the other, in nats?`,
          D,
          [2 * D, (gap * gap) / 2, gap / (2 * variance), gap / variance, D / 2, (gap * gap) / (2 * variance ** 2)],
          {
            explanation: `With equal variances it is the squared gap over twice the variance: ${gap}²/(2 × ${variance}) = ${say(D)}. It is the same both ways round.`,
            hints: ["With equal variances only the gap between the means matters.", "Square it, then divide by 2σ²."],
            check: infopy(
              `round(dkl(npdf(${one}, math.sqrt(${variance})), npdf(${two}, math.sqrt(${variance})), ${one} - 11 * math.sqrt(${variance}), ${one} + 11 * math.sqrt(${variance}), 10), 7)`,
            ),
          },
        );
      }),
  }),
  quick({
    id: "info.normal-kl.from-standard",
    concept: "info.normal-kl",
    slot: "ct-kl",
    difficulty: 0.5,
    seconds: 80,
    make: (rng) =>
      retry(() => {
        const variance = pick(rng, [0.1, 0.2, 0.25, 0.5, 2, 3, 4, 5]);
        const m = pick(rng, [-3, -2, -1, 0, 1, 2, 3]);
        const D = (m * m + variance - 1 - ln(variance)) / 2;
        if (!agree(D, (m * m + variance - 1 - Math.log(variance)) / 2)) return null;
        return offered(
          `A code is normal with mean ${m} and variance ${variance}. Take $\\ln ${variance} \\approx ${ln(variance)}$. What is its KL divergence from the standard normal, $D(\\text{code} \\| \\text{standard})$, in nats, to 3 decimal places?`,
          round(D),
          [2 * D, D + 0.5, (m * m + variance - 1 + ln(variance)) / 2, (m * m + variance) / 2, D + Math.abs(m)].map(
            (x) => Math.abs(round(x)),
          ),
          {
            explanation: `½ (μ² + σ² − 1 − ln σ²) = ½ (${m * m} + ${variance} − 1 ${ln(variance) < 0 ? "+" : "−"} ${Math.abs(ln(variance))}) = ${round(D)}.`,
            hints: ["Use the form for a divergence from the standard normal.", "Mind the sign of the logarithm."],
            check: infopyr(
              `dkl(npdf(${m}, math.sqrt(${variance})), npdf(0, 1), ${m} - 11 * math.sqrt(${variance}), ${m} + 11 * math.sqrt(${variance}), 10)`,
            ),
          },
        );
      }),
  }),
  short({
    id: "info.normal-kl.general",
    concept: "info.normal-kl",
    slot: "ct-kl",
    seconds: 115,
    make: (rng) =>
      retry(() => {
        const s1 = pick(rng, [1, 2, 3, 4]);
        const k = pick(rng, [2, 3, 5]);
        const wider = rng.next() < 0.6;
        const s2 = wider ? s1 * k : s1 / k;
        const gap = rng.int(0, 5);
        const m = rng.int(-4, 4);
        const middle = (s1 ** 2 + gap ** 2) / (2 * s2 ** 2);
        const log = (wider ? 1 : -1) * ln(k);
        const D = log + middle - 0.5;
        if (!Number.isInteger(s2) || !agree(D, (wider ? 1 : -1) * Math.log(k) + middle - 0.5)) return null;
        return typed(
          `$f$ is normal with mean ${m} and standard deviation ${s1}, and $g$ with mean ${m + gap} and standard deviation ${s2}. Take $\\ln ${k} \\approx ${ln(k)}$. What is $D(f \\| g)$ in nats, to 3 decimal places?`,
          round(D),
          {
            explanation: `ln (${s2}/${s1}) = ${say(log)}, and (${s1 ** 2} + ${gap ** 2})/(2 × ${s2 ** 2}) = ${say(middle, 4)}. So D = ${say(log)} + ${say(middle, 4)} − 0.5 = ${say(round(D))}.`,
            hints: [
              "Three parts: the log of σ₂/σ₁, the spread of f about the mean of g, and −½.",
              "Divide by twice the variance of g, not of f.",
            ],
            check: infopyr(`dkl(npdf(${m}, ${s1}), npdf(${m + gap}, ${s2}), ${m - 11 * s1}, ${m + 11 * s1}, 10)`),
          },
        );
      }),
  }),
];

export const generators = generated(templates);

import "server-only";
import {
  chances,
  crossEntropy,
  entropy,
  half,
  halfText,
  halvings,
  infopy,
  kl,
  listed,
  offered,
  opt,
  pick,
  pylist,
  say,
  typed,
} from "@/content/information";
import { counted, quick, retry, short } from "@/content/make";
import { generated, type Generator } from "@/engine/learn/items";
import type { Rng } from "@/engine/review/random";

/** Two different lists of the same length, each of chances that are powers of a half, as the powers. */
function twoLaws(rng: Rng): [number[], number[]] | null {
  const n = rng.int(4, 5);
  const laws = halvings(n, 4);
  const [p, q] = [rng.shuffle([...pick(rng, laws)]), rng.shuffle([...pick(rng, laws)])];
  return p.every((k, i) => k === q[i]) ? null : [p, q];
}

const values = (powers: readonly number[]) => powers.map((k) => 2 ** -k);
const law = (powers: readonly number[]) => `(${powers.map(half).join(", ")})`;
const py = (powers: readonly number[]) => pylist(powers.map(halfText));
/** The terms of Σ w·v with w = 1/2ᵏ, for an explanation: 1/2 × 2 + 1/4 × (−1). */
const terms = (weights: readonly number[], vs: readonly number[]) =>
  weights.map((k, i) => `${halfText(k)} × ${vs[i] < 0 ? `(${say(vs[i])})` : vs[i]}`).join(" + ");

/** Questions on KL divergence and cross-entropy, each made afresh from a seed. */
const templates: Generator[] = [
  // KL divergence.
  quick({
    id: "info.kl.powers",
    concept: "info.kl",
    slot: "kl-divergence",
    seconds: 80,
    make: (rng) =>
      retry(() => {
        const laws = twoLaws(rng);
        if (!laws) return null;
        const [p, q] = laws;
        const logs = p.map((k, i) => q[i] - k);
        const D = kl(values(p), values(q));
        return offered(
          `On ${p.length} values, $p = ${law(p)}$ and $q = ${law(q)}$. What is $D(p \\| q)$, in bits?`,
          D,
          [
            crossEntropy(values(p), values(q)),
            entropy(values(p)),
            logs.reduce((a, b) => a + Math.abs(b), 0) / p.length,
            2 * D,
            D + 0.25,
            D / 2,
          ].map((x) => Number(opt(x))),
          {
            explanation: `The logs of p/q are ${listed(logs)}. Weighted by p: ${terms(p, logs)} = ${say(D)}.`,
            hints: ["Find log₂ of p/q for each value; some are negative.", "Weight each by p."],
            check: infopy(`kl(${py(p)}, ${py(q)})`),
          },
        );
      }),
  }),
  quick({
    id: "info.kl.from-uniform",
    concept: "info.kl",
    slot: "kl-divergence",
    seconds: 50,
    make: (rng) =>
      retry(() => {
        const k = rng.int(2, 8);
        const tenths = rng.int(2, 10 * k - 2);
        const back = rng.next() < 0.4;
        const [H, D] = [tenths / 10, (10 * k - tenths) / 10];
        if (H === D) return null;
        const things = pick(rng, ["values", "letters", "outcomes"]);
        return offered(
          back
            ? `$X$ takes ${2 ** k} ${things}, and its KL divergence from the uniform distribution on them, $D(p \\| u)$, is ${counted(D, "bit")}. What is $H(X)$, in bits?`
            : `$X$ takes ${2 ** k} ${things} and has entropy ${counted(H, "bit")}. With $u$ the uniform distribution on them, what is $D(p \\| u)$, in bits?`,
          back ? H : D,
          back ? [k + D, D, k, 2 ** k - D] : [k + H, H, k, 2 ** k - H],
          {
            explanation: `Under u every one has surprise ${k}, so D(p‖u) = ${k} − H(X). Here ${D} = ${k} − ${H}.`,
            hints: [
              "What is the surprise of each one under u?",
              "The divergence is the surprise under u less the entropy.",
            ],
            check: infopy(`math.log2(${2 ** k}) - float(num("${back ? D : H}"))`),
          },
          2,
        );
      }),
  }),
  short({
    id: "info.kl.missing-chance",
    concept: "info.kl",
    slot: "kl-divergence",
    seconds: 120,
    make: (rng) =>
      retry(() => {
        const laws = twoLaws(rng);
        if (!laws) return null;
        const [p, q] = laws;
        const seen = q.slice(0, -1);
        const D = kl(values(p), values(q));
        const logs = p.map((k, i) => q[i] - k);
        return typed(
          `On ${p.length} values, $p = ${law(p)}$, and the first ${seen.length} chances of $q$ are ${chances(seen)}. What is $D(p \\| q)$, in bits?`,
          D,
          {
            explanation: `q's last chance is ${halfText(q.at(-1)!)}. The logs of p/q are ${listed(logs)}, so D = ${terms(p, logs)} = ${say(D)}.`,
            hints: ["The chances of q add to 1.", "Then average log₂ of p/q, weighted by p."],
            check: infopy(`(lambda q: kl(${py(p)}, q + [1 - sum(q)]))(fr(${py(seen)}))`),
          },
        );
      }),
  }),

  // Cross-entropy.
  quick({
    id: "info.cross-entropy.powers",
    concept: "info.cross-entropy",
    slot: "kl-cross",
    seconds: 75,
    make: (rng) =>
      retry(() => {
        const laws = twoLaws(rng);
        if (!laws) return null;
        const [p, q] = laws;
        const [cross, H] = [crossEntropy(values(p), values(q)), entropy(values(p))];
        return offered(
          `Symbols come with chances $p = ${law(p)}$, and a model gives them $q = ${law(q)}$. What is the model's cross-entropy $H(p, q)$, in bits?`,
          cross,
          [
            H,
            cross - H,
            crossEntropy(values(q), values(p)),
            entropy(values(q)),
            q.reduce((a, b) => a + b, 0) / q.length,
            cross + 0.25,
          ].map((x) => Number(opt(x))),
          {
            explanation: `The surprises under q are ${listed(q)}. Weighted by p: ${terms(p, q)} = ${say(cross)}.`,
            hints: ["The model's surprises come from q.", "How often each one is felt comes from p."],
            check: infopy(`ent(${py(p)}) + kl(${py(p)}, ${py(q)})`),
          },
        );
      }),
  }),
  quick({
    id: "info.cross-entropy.parts",
    concept: "info.cross-entropy",
    slot: "kl-cross",
    difficulty: -0.5,
    seconds: 45,
    make: (rng) =>
      retry(() => {
        const [H, D] = [rng.int(5, 60) / 10, rng.int(1, 30) / 10];
        const cross = Number(opt(H + D));
        const kind = rng.int(0, 2);
        if (H === D) return null;
        const what = pick(rng, ["token", "character", "pixel"]);
        const prompt = [
          `Text has an entropy of ${counted(H, "bit")} a ${what}, and a model's KL divergence from it is ${counted(D, "bit")} a ${what}. What is the model's cross-entropy loss, in bits a ${what}?`,
          `A model's cross-entropy loss is ${counted(cross, "bit")} a ${what}, on data with an entropy of ${counted(H, "bit")} a ${what}. How much of the loss, in bits a ${what}, could better training remove?`,
          `A model's cross-entropy loss is ${counted(cross, "bit")} a ${what}, and its KL divergence from the truth is ${D}. What is the lowest loss any model could have, in bits a ${what}?`,
        ][kind];
        return offered(
          prompt,
          [cross, D, H][kind],
          [
            [Math.abs(H - D), H, D, H * D],
            [cross, H, 0, cross + H],
            [cross + D, D, 0, cross],
          ][kind].map((x) => Number(opt(x, 2))),
          {
            explanation: `Loss = entropy + divergence: ${cross} = ${H} + ${D}. Only the divergence depends on the model.`,
            hints: [
              "The loss has two parts, and they add.",
              "One part belongs to the data, and the other to the model.",
            ],
            check: infopy(
              [`num("${H}") + num("${D}")`, `num("${cross}") - num("${H}")`, `num("${cross}") - num("${D}")`][kind],
            ),
          },
          2,
        );
      }),
  }),
  short({
    id: "info.cross-entropy.batch",
    concept: "info.cross-entropy",
    slot: "kl-cross",
    seconds: 85,
    make: (rng) =>
      retry(() => {
        const n = pick(rng, [4, 5]);
        const powers = Array.from({ length: n }, () => rng.int(1, 7));
        const total = powers.reduce((a, b) => a + b, 0);
        if (new Set(powers).size < 3) return null;
        const what = pick(rng, ["right labels", "tokens that came next", "right answers"]);
        return typed(
          `On ${n} examples a model gives the ${what} the chances ${chances(powers)}. What is its average cross-entropy loss, in bits?`,
          total / n,
          {
            explanation: `The losses, in bits, are ${listed(powers)}. Their mean is ${total}/${n} = ${say(total / n)}.`,
            hints: ["The loss on one example is the surprise at what happened.", "Take the mean of the losses."],
            check: infopy(`sum(bits(p) for p in ${py(powers)}) / ${n}`),
          },
        );
      }),
  }),

  // Forward and reverse.
  quick({
    id: "info.kl-direction.finite-one",
    concept: "info.kl-direction",
    slot: "kl-ways",
    seconds: 55,
    make: (rng) =>
      retry(() => {
        const a = rng.int(0, 4);
        const b = a + rng.int(1, 5);
        const wide = rng.next() < 0.5;
        // The one on fewer values must come first for the divergence to be finite.
        const [big, small] = wide ? ["p", "q"] : ["q", "p"];
        return offered(
          `$${big}$ is uniform on ${2 ** b} values, and $${small}$ ${a === 0 ? "always takes the same one of them" : `is uniform on ${2 ** a} of them`}. One of $D(p \\| q)$ and $D(q \\| p)$ is infinite. What is the other, in bits?`,
          b - a,
          [b, a, 2 ** (b - a), a + b, b - a + 1, (b - a) / 2],
          {
            explanation: `D(${big}‖${small}) is infinite, as ${small} rules out values that ${big} takes. In D(${small}‖${big}) the ratio is ${2 ** (b - a)} on every value of ${small}, and log₂ ${2 ** (b - a)} = ${b - a}.`,
            hints: [
              "The average is taken over the first of the two. Which can come first?",
              "The ratio of the chances is the same on all its values.",
            ],
            check: infopy(
              `kl([F(1, ${2 ** a})] * ${2 ** a} + [0] * ${2 ** b - 2 ** a}, [F(1, ${2 ** b})] * ${2 ** b})`,
            ),
          },
        );
      }),
  }),
  quick({
    id: "info.kl-direction.best-normal",
    concept: "info.kl-direction",
    slot: "kl-ways",
    difficulty: 0.5,
    seconds: 75,
    make: (rng) =>
      retry(() => {
        const mid = rng.int(-5, 5);
        const gap = rng.int(1, 6);
        const within = pick(rng, [0.25, 0.5, 1, 2]);
        const [m1, m2] = [mid - gap, mid + gap];
        const total = within + gap * gap;
        const askMean = rng.next() < 0.3;
        return offered(
          `Half the time $X$ comes from a normal with mean $${m1}$ and half from one with mean $${m2}$, both with variance ${within}. A single normal $q$ is fitted to the law $p$ of $X$ by making $D(p \\| q)$ least. What is the ${askMean ? "mean" : "variance"} of $q$?`,
          askMean ? mid : total,
          askMean
            ? [m1, m2, m1 + m2, gap, mid + 1]
            : [within, gap * gap, within + gap, 2 * within, within + 4 * gap * gap, total / 2],
          {
            explanation: askMean
              ? `The best normal by D(p‖q) has the mean of p, which is halfway between ${say(m1)} and ${say(m2)}: ${say(mid)}. It covers both peaks.`
              : `The best normal by D(p‖q) has the variance of p: ${within} within a peak, plus ${gap}² = ${gap * gap} between the peaks, each ${gap} from the mean. That is ${say(total)}.`,
            hints: [
              "The best normal this way round copies two numbers of p.",
              askMean
                ? "Average the two means."
                : "By the law of total variance, add the spread within to the spread between.",
            ],
            check: infopy(
              `(lambda f, m: round(romberg(lambda x: ${askMean ? "x" : "(x - m) ** 2"} * f(x), ${mid - gap - 16}.0, ${mid + gap + 16}.0, 11), 6))(lambda x: (npdf(${m1}, math.sqrt(${within}))(x) + npdf(${m2}, math.sqrt(${within}))(x)) / 2, ${mid})`,
            ),
          },
        );
      }),
  }),
  short({
    id: "info.kl-direction.which-order",
    concept: "info.kl-direction",
    slot: "kl-ways",
    seconds: 115,
    make: (rng) =>
      retry(() => {
        const laws = twoLaws(rng);
        if (!laws) return null;
        const [truth, model] = laws;
        const forward = rng.next() < 0.5;
        const [a, b] = forward ? [truth, model] : [model, truth];
        const [D, other] = [kl(values(a), values(b)), kl(values(b), values(a))];
        if (Math.abs(D - other) < 1e-9) return null;
        const logs = a.map((k, i) => b[i] - k);
        return typed(
          `The truth is $p = ${law(truth)}$ and a model is $q = ${law(model)}$. What is the ${forward ? "forward divergence, the one that maximum likelihood makes small" : "reverse divergence, the one averaged over the model's own samples"}, in bits?`,
          D,
          {
            explanation: `It is D(${forward ? "p‖q" : "q‖p"}). The logs of ${forward ? "p/q" : "q/p"} are ${listed(logs)}, and weighted by ${forward ? "p" : "q"} they give ${terms(a, logs)} = ${say(D)}. The other way round it is ${say(other)}.`,
            hints: [
              "Over which distribution is the average taken? It goes first.",
              "Then it goes on top of the ratio.",
            ],
            check: infopy(`kl(${py(a)}, ${py(b)})`),
          },
        );
      }),
  }),
];

export const generators = generated(templates);

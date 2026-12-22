import "server-only";
import {
  binaryEntropy,
  chances,
  halfText,
  infopy,
  infopyr,
  offered,
  opt,
  pick,
  pylist,
  round,
  say,
  typed,
} from "@/content/information";
import { counted, quick, retry, short } from "@/content/make";
import { generated, type Generator } from "@/engine/learn/items";

/** h(p) to three places, as a question quotes it. */
const h = (p: number) => round(binaryEntropy(p));

/** Models over the letters a, b and c, in tenths, and as the check writes one. */
const TENTHS = [
  [5, 3, 2],
  [5, 4, 1],
  [6, 2, 2],
  [6, 3, 1],
  [4, 4, 2],
  [4, 5, 1],
  [2, 5, 3],
  [2, 2, 6],
  [8, 1, 1],
  [3, 5, 2],
];
const pymodel = (ps: readonly (number | string)[]) => `{${ps.map((p, i) => `"${"abc"[i]}": "${p}"`).join(", ")}}`;

/** Questions on Compression and language models, each made afresh from a seed. */
const templates: Generator[] = [
  // Entropy rate.
  quick({
    id: "info.entropy-rate.weighed",
    concept: "info.entropy-rate",
    slot: "cp-rate",
    seconds: 65,
    make: (rng) =>
      retry(() => {
        const a = rng.int(1, 9);
        const shares = [a / 10, (10 - a) / 10];
        const rows = [rng.int(0, 20) / 10, rng.int(0, 20) / 10];
        const rate = shares[0] * rows[0] + shares[1] * rows[1];
        if (rows[0] === rows[1] || a === 5) return null;
        const [what, one, two] = pick(rng, [
          ["machine", "busy", "idle"],
          ["road", "clear", "jammed"],
          ["text", "in a word", "in a number"],
          ["game", "in play", "stopped"],
        ]);
        return offered(
          `A ${what} is modelled by a Markov chain. In the long run it is ${one} for ${shares[0]} of the steps and ${two} for ${shares[1]}. The next step has ${counted(rows[0], "bit")} of entropy when it is ${one}, and ${rows[1]} when it is ${two}. What is the entropy rate, in bits a step?`,
          Number(opt(rate)),
          [
            (rows[0] + rows[1]) / 2,
            rows[0] + rows[1],
            shares[1] * rows[0] + shares[0] * rows[1],
            h(shares[0]),
            rate + 0.1,
          ].map((x) => Number(opt(x))),
          {
            explanation: `Weigh each entropy by how often it applies: ${shares[0]} × ${rows[0]} + ${shares[1]} × ${rows[1]} = ${say(rate)}.`,
            hints: ["How often does each entropy apply?", "Take the weighted average."],
            check: infopy(`avg_len(${pylist(shares)}, [num("${rows[0]}"), num("${rows[1]}")])`),
          },
        );
      }),
  }),
  quick({
    id: "info.entropy-rate.predictable",
    concept: "info.entropy-rate",
    slot: "cp-rate",
    difficulty: 0.5,
    seconds: 60,
    make: (rng) =>
      retry(() => {
        const a = rng.int(1, 6);
        const every = rng.int(2, 8);
        const shape = rng.int(0, 1);
        const rate = a / every;
        const symbols = 2 ** a;
        return offered(
          shape
            ? `A source picks one of ${symbols} symbols at random, evenly, writes it ${every} times in a row, and picks again. What is its entropy rate, in bits for each symbol written?`
            : `Records of ${every} symbols follow one another. In each the first symbol is any of ${symbols}, evenly and afresh, and the other ${every - 1 === 1 ? "one is" : `${every - 1} are`} worked out from it. What is the entropy rate, in bits a symbol?`,
          Number(opt(rate, 3)),
          [a, a * every, 1 / every, every / a, a / (every + 1), a / 2].map((x) => round(x)),
          {
            explanation: `Every ${every} symbols hold only log₂ ${symbols} = ${a} new ${a === 1 ? "bit" : "bits"}: ${a} ÷ ${every} = ${round(rate)} for each.`,
            hints: [`How many new bits are there in ${every} symbols?`, "Divide by the symbols they are spread over."],
            check: infopyr(`ent([F(1, ${symbols})] * ${symbols}) / ${every}`),
          },
        );
      }),
  }),
  short({
    id: "info.entropy-rate.chain",
    concept: "info.entropy-rate",
    slot: "cp-rate",
    seconds: 120,
    make: (rng) =>
      retry(() => {
        // Leaving chances whose ratio gives simple long-run shares.
        const a = pick(rng, [0.05, 0.1, 0.2, 0.25, 0.3, 0.4, 0.5]);
        const b = pick(rng, [0.05, 0.1, 0.2, 0.25, 0.3, 0.4, 0.5, 0.6, 0.8]);
        const first = b / (a + b);
        const shown = Number(opt(first));
        const [ha, hb] = [h(a), h(b)];
        const rate = first * binaryEntropy(a) + (1 - first) * binaryEntropy(b);
        const quoted = round(shown * ha + (1 - shown) * hb, 2);
        if (a === b || Math.abs(shown - first) > 1e-9 || quoted !== round(rate, 2)) return null;
        const [what, one, two] = pick(rng, [
          ["user", "active", "away"],
          ["server", "up", "down"],
          ["sky", "clear", "cloudy"],
        ]);
        const told = [...new Set([a, b])].sort((x, y) => x - y);
        return typed(
          `A ${what} that is ${one} is ${two} at the next step with chance ${a}. One that is ${two} is ${one} at the next step with chance ${b}. Take ${told.map((x) => `$h(${x}) \\approx ${h(x)}$`).join(" and ")}. What is the entropy rate of this chain in bits a step, to 2 decimal places?`,
          round(rate, 2),
          {
            explanation: `In the long run as many steps leave each state as enter it, so it is ${one} for ${b}/(${a} + ${b}) = ${shown} of the time. The rate is ${shown} × ${ha} + ${say(1 - shown)} × ${hb} = ${round(rate, 2)}.`,
            hints: [
              `What share p of the time is it ${one}? The flow out, p × ${a}, equals the flow back, (1 − p) × ${b}.`,
              "Weigh the entropy of each row by its share.",
            ],
            check: infopyr(`rate([[1 - num("${a}"), num("${a}")], [num("${b}"), 1 - num("${b}")]])`, 2),
          },
        );
      }),
  }),

  // Arithmetic coding.
  quick({
    id: "info.arithmetic-coding.width",
    concept: "info.arithmetic-coding",
    slot: "cp-coder",
    seconds: 60,
    make: (rng) =>
      retry(() => {
        const ps = pick(rng, TENTHS).map((x) => x / 10);
        const word = Array.from({ length: 3 }, () => rng.int(0, 2));
        const text = word.map((i) => "abc"[i]).join("");
        const width = word.reduce((w, i) => w * ps[i], 1);
        if (new Set(word).size === 1) return null;
        const last = ps[word[2]];
        return offered(
          `An arithmetic coder's model gives $a$, $b$ and $c$ chances of ${ps.join(", ").replace(/, ([^,]*)$/, " and $1")} at every step. How wide is the interval that is left after $${text}$?`,
          width,
          [
            word.reduce((w, i) => w + ps[i], 0) / 3,
            width / last,
            1 - width,
            last,
            width * last,
            word.reduce((w, i) => w + ps[i], 0),
          ].map((x) => round(x)),
          {
            explanation: `Each letter multiplies the width by its chance: ${word.map((i) => ps[i]).join(" × ")} = ${say(width)}.`,
            hints: ["What does each letter do to the width?", "It ends as wide as the chance of the message."],
            check: infopy(`(lambda i: i[1] - i[0])(interval(${pymodel(ps)}, "${text}"))`),
          },
        );
      }),
  }),
  quick({
    id: "info.arithmetic-coding.length",
    concept: "info.arithmetic-coding",
    slot: "cp-coder",
    difficulty: 0.5,
    seconds: 70,
    make: (rng) =>
      retry(() => {
        const [j, k] = [rng.int(1, 3), rng.int(3, 7)];
        const [m, n] = [rng.int(1, 9) * 100, rng.int(1, 9) * 10];
        if (j >= k) return null;
        const total = m * j + n * k;
        return offered(
          `A model reads a message of ${m + n} symbols. To ${m} of them it gave a chance of $\\frac{1}{${2 ** j}}$ as they came, and to the other ${n} a chance of $\\frac{1}{${2 ** k}}$. About how many bits does arithmetic coding take for the message?`,
          total,
          [m + n, (m + n) * k, m * k + n * j, (m + n) * j, total + m + n, total / 8].map((x) => round(x, 0)),
          {
            explanation: `The surprises are ${j} and ${k} bits: ${m} × ${j} + ${n} × ${k} = ${total}. The overhead is less than 2 bits for the whole message.`,
            hints: ["What is the surprise of each kind of symbol?", "Surprises add."],
            check: infopy(`${m} * bits("1/${2 ** j}") + ${n} * bits("1/${2 ** k}")`),
          },
          2,
        );
      }),
  }),
  short({
    id: "info.arithmetic-coding.low-end",
    concept: "info.arithmetic-coding",
    slot: "cp-coder",
    seconds: 100,
    make: (rng) =>
      retry(() => {
        const ps = pick(rng, TENTHS).map((x) => x / 10);
        const word = Array.from({ length: rng.int(2, 3) }, () => rng.int(0, 2));
        const text = word.map((i) => "abc"[i]).join("");
        const steps: string[] = [];
        let [low, width] = [0, 1];
        for (const i of word) {
          low += width * ps.slice(0, i).reduce((a, b) => a + b, 0);
          width *= ps[i];
          steps.push(`${say(low)} to ${say(low + width)}`);
        }
        if (word.slice(1).every((i) => i === 0)) return null;
        const top = rng.next() < 0.4;
        const value = top ? low + width : low;
        return typed(
          `An arithmetic coder's model gives $a$, $b$ and $c$ chances of ${ps.join(", ").replace(/, ([^,]*)$/, " and $1")} at every step, with their parts in that order from the bottom. At which number does the interval left by $${text}$ ${top ? "end" : "start"}?`,
          value,
          {
            explanation: `The intervals run from ${steps.join(", then from ")}.`,
            hints: [
              "Cut the interval from 0 to 1, and keep the part of the first letter.",
              "Cut that part in the same shares for the next letter.",
            ],
            check: infopy(`interval(${pymodel(ps)}, "${text}")[${top ? 1 : 0}]`),
          },
          6,
        );
      }),
  }),

  // Perplexity and bits per byte.
  quick({
    id: "info.perplexity.average",
    concept: "info.perplexity",
    slot: "cp-perplexity",
    seconds: 65,
    make: (rng) =>
      retry(() => {
        const n = rng.int(2, 4);
        const ks = Array.from({ length: n }, () => rng.int(0, 6));
        const mean = ks.reduce((a, b) => a + b, 0) / n;
        if (!Number.isInteger(mean) || mean === 0 || new Set(ks).size === 1) return null;
        const value = 2 ** mean;
        const naive = ks.reduce((a, k) => a + 2 ** k, 0) / n;
        const inverse = n / ks.reduce((a, k) => a + 2 ** -k, 0);
        return offered(
          `A model gave the ${n} tokens of a text chances of ${chances(ks)}. What is its perplexity on the text?`,
          value,
          [naive, mean, inverse, value * 2, value / 2, ks.reduce((a, b) => a + b, 0)].map((x) => round(x, 2)),
          {
            explanation: `The surprises are ${ks.join(", ")} bits, ${mean} on average, and 2 to the power ${mean} is ${value}.`,
            hints: ["What is the surprise of each token?", "Average the surprises first, then take 2 to that power."],
            check: infopy(`perp(${pylist(ks.map(halfText))})`),
          },
        );
      }),
  }),
  quick({
    id: "info.perplexity.per-byte",
    concept: "info.perplexity",
    slot: "cp-perplexity",
    difficulty: 0.5,
    seconds: 60,
    make: (rng) =>
      retry(() => {
        const bytes = pick(rng, [2, 2.5, 4, 5]);
        const each = rng.int(4, 20) / 10;
        const loss = Number(opt(bytes * each));
        const times = 8 / each;
        const asked = rng.int(0, 1);
        if (asked === 1 && Math.abs(times * 100 - Math.round(times * 100)) > 1e-6) return null;
        const value = asked ? times : each;
        return offered(
          `On some text a model loses ${counted(loss, "bit")} a token, and a token covers ${bytes} bytes on average. ${asked ? "Used as a compressor, how many times smaller would it make the text?" : "How many bits per byte is that?"}`,
          Number(opt(value)),
          (asked
            ? [8 / loss, each, (8 * bytes) / each, times / 2, 1 / each]
            : [loss * bytes, loss, bytes / loss, each / 8, each * 2]
          ).map((x) => round(x, 2)),
          {
            explanation: `${loss} ÷ ${bytes} = ${counted(each, "bit")} per byte.${asked ? ` A plain byte takes 8 bits, and 8 ÷ ${each} = ${say(times)}.` : ""}`,
            hints: [
              "How many bytes share the bits of one token?",
              asked ? "A byte of text takes 8 bits as it stands." : "Divide the loss by the bytes of a token.",
            ],
            check: infopy(asked ? `8 / (num("${loss}") / num("${bytes}"))` : `num("${loss}") / num("${bytes}")`),
          },
        );
      }),
  }),
  short({
    id: "info.perplexity.compressed",
    concept: "info.perplexity",
    slot: "cp-perplexity",
    seconds: 85,
    make: (rng) =>
      retry(() => {
        const k = rng.int(2, 7);
        const tokens = rng.int(2, 60) * 1000;
        const perplexity = 2 ** k;
        const kb = (tokens * k) / 8;
        if (!Number.isInteger(kb)) return null;
        const what = pick(rng, ["novel", "log", "set of notes", "code base", "transcript"]);
        return typed(
          `A ${what} is ${tokens.toLocaleString("en-IN")} tokens long. A model has a perplexity of ${perplexity} on it, and drives an arithmetic coder. About how many bytes does the compressed file take?`,
          kb,
          {
            explanation: `A perplexity of ${perplexity} is a loss of log₂ ${perplexity} = ${k} bits a token. ${tokens} × ${k} = ${tokens * k} bits, which is ${kb} bytes.`,
            hints: [
              "How many bits a token is that perplexity?",
              "Find the bits of the whole file, then turn them into bytes.",
            ],
            check: infopy(`${tokens} * math.log2(${perplexity}) / 8`),
          },
        );
      }),
  }),
];

export const generators = generated(templates);

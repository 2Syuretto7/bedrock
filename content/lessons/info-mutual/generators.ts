import "server-only";
import {
  binaryEntropy,
  chances,
  entropy,
  halfText,
  halvings,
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
import { quick, retry, short } from "@/content/make";
import { generated, type Generator } from "@/engine/learn/items";

/** h(p) to three places, as a question quotes it. */
const h = (p: number) => round(binaryEntropy(p));

/** Questions on Mutual information and channels, each made afresh from a seed. */
const templates: Generator[] = [
  // Mutual information.
  quick({
    id: "info.mutual-information.parts",
    concept: "info.mutual-information",
    slot: "mu-mutual",
    seconds: 45,
    make: (rng) =>
      retry(() => {
        const shared = rng.int(1, 20) / 10;
        const [left, right] = [rng.int(1, 25) / 10, rng.int(1, 25) / 10];
        if (left === right || left === shared || right === shared) return null;
        const [hx, hy, pair] = [shared + left, shared + right, shared + left + right].map((x) => Number(opt(x)));
        const kind = rng.int(0, 2);
        const [prompt, wrong, sum] = (
          [
            [`$H(X) = ${hx}$ and $H(X \\mid Y) = ${left}$ bits.`, [hx + left, left, hx], `${hx} − ${left}`],
            [
              `$H(X) = ${hx}$, $H(Y) = ${hy}$ and $H(X, Y) = ${pair}$ bits.`,
              [hx + hy, pair - hx, pair - hy],
              `${hx} + ${hy} − ${pair}`,
            ],
            [
              `$H(X, Y) = ${pair}$, $H(X \\mid Y) = ${left}$ and $H(Y \\mid X) = ${right}$ bits.`,
              [pair - left, pair - right, left + right],
              `${pair} − ${left} − ${right}`,
            ],
          ] as [string, number[], string][]
        )[kind];
        return offered(
          `${prompt} What is $I(X; Y)$, in bits?`,
          shared,
          [...wrong, shared + 1].map((x) => Number(opt(x))),
          {
            explanation: `I(X; Y) is the part the two share: ${sum} = ${shared}.`,
            hints: [
              "The pair holds what only X has, what only Y has, and what they share.",
              "Mutual information is the shared part.",
            ],
            check: infopy(
              [
                `num("${hx}") - num("${left}")`,
                `num("${hx}") + num("${hy}") - num("${pair}")`,
                `num("${pair}") - num("${left}") - num("${right}")`,
              ][kind],
            ),
          },
        );
      }),
  }),
  quick({
    id: "info.mutual-information.shared-bits",
    concept: "info.mutual-information",
    slot: "mu-mutual",
    difficulty: 0.5,
    seconds: 60,
    make: (rng) =>
      retry(() => {
        // Two windows on a string of fair bits, and how far they overlap.
        const n = rng.int(8, 16);
        const [a, b] = [rng.int(2, n - 1), rng.int(2, n - 1)];
        const overlap = Math.max(0, a + b - n);
        if (overlap === 0 && rng.next() < 0.8) return null;
        return offered(
          `A key is ${n} independent fair bits. $X$ is its first ${a} bits, and $Y$ its last ${b}. What is $I(X; Y)$, in bits?`,
          overlap,
          [n - a, n - b, Math.min(a, b), a + b, overlap + 1, Math.abs(a - b), n].filter((x) => x !== overlap),
          {
            explanation: `H(X) + H(Y) − H(X, Y) = ${a} + ${b} − ${Math.min(n, a + b)} = ${overlap}${overlap === 0 ? ". They share no bit, so they are independent" : `, the ${overlap === 1 ? "bit" : "bits"} in both`}.`,
            hints: ["How many of the bits do both see?", "Independent bits that only one sees add nothing."],
            check: infopy(`len(set(range(${a})) & set(range(${n - b}, ${n}))) * ent(["1/2", "1/2"])`),
          },
        );
      }),
  }),
  short({
    id: "info.mutual-information.dial",
    concept: "info.mutual-information",
    slot: "mu-mutual",
    seconds: 95,
    make: (rng) =>
      retry(() => {
        const a = rng.int(3, 7);
        const law = rng.shuffle([...pick(rng, [...halvings(3, 2), ...halvings(4, 3), ...halvings(5, 4)])]);
        const H = entropy(law.map((k) => 2 ** -k));
        const n = 2 ** a;
        return typed(
          `$X$ is one of ${n} positions on a dial, each equally likely. What is read, $Y$, is ${listedSteps(law.length)} steps further round, with chances ${chances(law)} in that order. What is $I(X; Y)$, in bits?`,
          a - H,
          {
            explanation: `Y is uniform too, so H(Y) = ${a}. Given X, only the steps are unknown: H(Y | X) = ${law.map((k) => `${k}/${2 ** k}`).join(" + ")} = ${say(H)}. So I = ${a} − ${say(H)} = ${say(a - H)}.`,
            hints: [
              "How is Y spread when X is uniform?",
              "Given X, the only thing left to learn is how far the reading moved.",
            ],
            check: infopy(
              `(lambda law_, n: ent([F(1, n)] * n) - ent(law_) if n > 16 else mi(through([F(1, n)] * n, [[dict(enumerate(law_)).get((y - x) % n, 0) for y in range(n)] for x in range(n)])))(fr(${pylist(law.map(halfText))}), ${n})`,
            ),
          },
        );
      }),
  }),

  // Data processing.
  quick({
    id: "info.data-processing.narrowest",
    concept: "info.data-processing",
    slot: "mu-processing",
    seconds: 60,
    make: (rng) =>
      retry(() => {
        const k = rng.int(2, 12);
        const symbols = rng.int(1, 4);
        const seen = rng.int(4, 60);
        const cap = k * symbols;
        const most = Math.min(cap, seen);
        if (cap === seen) return null;
        const [thing, made] = pick(rng, [
          ["a report", "an answer"],
          ["a scene", "a caption"],
          ["a tune", "a copy"],
        ]);
        return offered(
          `A sensor's reading holds ${seen} bits about ${thing}. It is stored as ${symbols === 1 ? "one symbol" : `${symbols} symbols, each`} out of ${2 ** k}, and ${made} is made from what is stored. At most how many bits can ${made.replace(/^an? /, "the ")} hold about ${thing.replace(/^a /, "the ")}?`,
          most,
          [Math.max(cap, seen), cap + seen, k, 2 ** k, Math.abs(cap - seen), most + 1],
          {
            explanation: `What is stored has at most ${symbols === 1 ? "" : `${symbols} × `}log₂ ${2 ** k} = ${cap} bits of entropy, and it came from a reading with ${seen}. Nothing later in the chain can hold more than the least of these: ${most}.`,
            hints: ["How much entropy can the stored symbols have?", "A chain passes no more than its narrowest link."],
            check: infopy(`min(${symbols} * math.log2(${2 ** k}), ${seen})`),
          },
        );
      }),
  }),
  quick({
    id: "info.data-processing.losses",
    concept: "info.data-processing",
    slot: "mu-processing",
    difficulty: 0.5,
    seconds: 60,
    make: (rng) =>
      retry(() => {
        const losses = [1, 2, 3].slice(0, rng.int(2, 3)).map(() => pick(rng, [0.1, 0.2, 0.25, 0.4, 0.5]));
        const through = losses.reduce((p, e) => p * (1 - e), 1);
        const sum = losses.reduce((a, b) => a + b, 0);
        return offered(
          `A fair bit is passed down ${losses.length} links in a row, which lose it with chances ${losses.slice(0, -1).join(", ")} and ${losses.at(-1)}. A lost bit is seen to be lost. What is the mutual information between the bit and what comes out at the end, in bits?`,
          through,
          [
            1 - sum > 0 ? 1 - sum : 0,
            1 - losses[0],
            1 - through,
            Math.min(...losses.map((e) => 1 - e)),
            losses.reduce((p, e) => p * e, 1),
          ].map((x) => Number(opt(x))),
          {
            explanation: `The bit survives them all with chance ${losses.map((e) => say(1 - e)).join(" × ")} = ${say(through)}. Then all of it is known, and otherwise none.`,
            hints: [
              "With what chance does it survive every link?",
              "A bit that arrives is worth 1 bit, and a lost one 0.",
            ],
            check: infopy(
              `mi(through(["1/2", "1/2"], (lambda f: f(f, [[1, 0, 0], [0, 0, 1]], ${pylist(losses)}))(lambda f, W, es: W if not es else f(f, after(W, [[1 - num(es[0]), num(es[0]), 0], [0, 1, 0], [0, num(es[0]), 1 - num(es[0])]]), es[1:]))))`,
            ),
          },
        );
      }),
  }),
  short({
    id: "info.data-processing.flips",
    concept: "info.data-processing",
    slot: "mu-processing",
    seconds: 120,
    make: (rng) =>
      retry(() => {
        const [f, g] = [pick(rng, [0.05, 0.1, 0.2, 0.25, 0.3, 0.4]), pick(rng, [0.05, 0.1, 0.2, 0.25, 0.3, 0.4])];
        const both = f * (1 - g) + g * (1 - f);
        const value = 1 - binaryEntropy(both);
        const quoted = [...new Set([both, f, g, f + g].map((x) => Number(opt(x))))]
          .filter((x) => x < 0.5)
          .sort((x, y) => x - y);
        if (round(1 - h(both), 2) !== round(value, 2) || quoted.length < 3) return null;
        const who = pick(rng, ["A fair bit is", "One of two equally likely answers is"]);
        return typed(
          `${who} passed on by two people. The first turns it round with chance ${f}, and the second turns round what they hear with chance ${g}. Take ${quoted.map((x) => `$h(${x}) \\approx ${h(x)}$`).join(", ")}. What is the mutual information between what went in and what comes out in bits, to 2 decimal places?`,
          round(value, 2),
          {
            explanation: `It comes out wrong when exactly one of them turns it round: ${f} × ${say(1 - g)} + ${say(1 - f)} × ${g} = ${say(both)}. So I = 1 − h(${say(both)}) = 1 − ${h(both)}, which is ${round(value, 2)}.`,
            hints: [
              "With what chance does it come out different from what went in?",
              "If both turn it round, it comes out right.",
            ],
            check: infopyr(`mi(through(["1/2", "1/2"], after(bsc("${f}"), bsc("${g}"))))`, 2),
          },
        );
      }),
  }),

  // Channels and capacity.
  quick({
    id: "info.channels.neighbours",
    concept: "info.channels",
    slot: "mu-channels",
    seconds: 60,
    make: (rng) =>
      retry(() => {
        const a = rng.int(2, 8);
        const b = rng.int(1, a - 1);
        const what = pick(rng, [
          ["dial", "positions", "position"],
          ["keyboard", "keys", "key"],
          ["colour wheel", "colours", "colour"],
        ]);
        return offered(
          `A ${what[0]} has ${2 ** a} ${what[1]} in a ring. The ${what[2]} chosen arrives as itself or as ${b === 1 ? "the next one" : `one of the next ${2 ** b - 1}`} round, all ${2 ** b} equally likely. What is the capacity, in bits a use?`,
          a - b,
          [a, b, a + b, a / b, a - b + 1, 2 ** (a - b)].map((x) => round(x, 2)),
          {
            explanation: `The noise has log₂ ${2 ** b} = ${b} ${b === 1 ? "bit" : "bits"} whatever is chosen, and the output at most log₂ ${2 ** a} = ${a}. So C = ${a} − ${b} = ${a - b}.`,
            hints: ["How much entropy does the noise put in?", "How much can the output have at most?"],
            check: infopy(`ent([F(1, ${2 ** a})] * ${2 ** a}) - ent([F(1, ${2 ** b})] * ${2 ** b})`),
          },
        );
      }),
  }),
  quick({
    id: "info.channels.flip-or-erase",
    concept: "info.channels",
    slot: "mu-channels",
    difficulty: 0,
    seconds: 45,
    make: (rng) =>
      retry(() => {
        const f = pick(rng, [0.01, 0.02, 0.05, 0.1, 0.15, 0.2, 0.25, 0.3, 0.4, 0.6, 0.75, 0.8, 0.9, 0.95, 0.98]);
        const flips = rng.next() < 0.6;
        const C = flips ? 1 - h(f) : 1 - f;
        return offered(
          `A line ${flips ? "flips" : "erases"} each bit with chance ${f}${flips ? "" : ", and an erased bit is seen to be missing"}. Take $h(${f}) \\approx ${h(f)}$ if you need it. What is the line's capacity, in bits a use?`,
          Number(opt(C, 3)),
          (flips ? [1 - f, h(f), f, Math.abs(1 - 2 * f)] : [1 - h(f), f, h(f), Math.abs(1 - 2 * f)]).map((x) =>
            round(x),
          ),
          {
            explanation: flips
              ? `C = 1 − h(${f}) = ${opt(C, 3)}.${f > 0.5 ? " A line that is mostly wrong is as good as one that is mostly right." : ""}`
              : `C = 1 − ${f} = ${opt(C, 3)}. The receiver knows which bits are missing, so h plays no part.`,
            hints: [
              "Does the receiver know which bits went wrong?",
              flips
                ? "Take the entropy of the noise from the most the output can have."
                : "What share of the bits arrive?",
            ],
            check: infopyr(`cap(${flips ? "bsc" : "bec"}("${f}"))`),
          },
        );
      }),
  }),
  short({
    id: "info.channels.erased-symbols",
    concept: "info.channels",
    slot: "mu-channels",
    seconds: 95,
    make: (rng) =>
      retry(() => {
        const law = rng.shuffle([...pick(rng, [...halvings(3, 2), ...halvings(4, 3), ...halvings(5, 4)])]);
        const lost = pick(rng, [0.1, 0.2, 0.25, 0.4, 0.5, 0.75]);
        const H = entropy(law.map((k) => 2 ** -k));
        if (new Set(law).size === 1) return null;
        return typed(
          `A link loses each symbol with chance ${lost}, whatever it is, and shows a gap in its place. The symbols sent have chances ${chances(law)}. What is the mutual information between what is sent and what is seen, in bits a symbol?`,
          (1 - lost) * H,
          {
            explanation: `H(X) = ${say(H)}. A symbol that arrives removes all of it, and a gap removes none, so I = ${say(1 - lost)} × ${say(H)} = ${say((1 - lost) * H, 5)}.`,
            hints: ["Find the entropy of a symbol first.", "What does a gap tell you about which symbol was lost?"],
            check: infopy(
              `mi([[p * (1 - num("${lost}")) if i == j else 0 for j in range(${law.length})] + [p * num("${lost}")] for i, p in enumerate(fr(${pylist(law.map(halfText))}))])`,
            ),
          },
          6,
        );
      }),
  }),

  // Channel coding.
  quick({
    id: "info.channel-coding.limits",
    concept: "info.channel-coding",
    slot: "mu-coding",
    seconds: 50,
    make: (rng) =>
      retry(() => {
        const lost = pick(rng, [0.1, 0.2, 0.25, 0.4, 0.5, 0.6, 0.75, 0.8]);
        const C = Number(opt(1 - lost));
        const n = rng.int(1, 30) * 200;
        const k = Number(opt(n * C));
        const back = rng.next() < 0.5;
        if (!Number.isInteger(k)) return null;
        return offered(
          back
            ? `A link loses each packet with chance ${lost}, and the receiver sees which are missing. What is the least number of packets, in the long run, that will carry ${k} packets of data reliably?`
            : `A link loses each packet with chance ${lost}, and the receiver sees which are missing. In ${n} packets sent, how many packets of data can be carried reliably, at best, in the long run?`,
          back ? n : k,
          back
            ? [k * (1 + lost), k, k / lost, k * C, 2 * n].map((x) => round(x, 0))
            : [n * lost, n, n / 2, n * C * C, n / C].map((x) => round(x, 0)),
          {
            explanation: `The capacity is 1 − ${lost} = ${C} for each packet sent. ${back ? `${k} ÷ ${C} = ${n}` : `${n} × ${C} = ${k}`}.`,
            hints: ["What is the capacity of this link?", "The rate may come as near to the capacity as you like."],
            check: infopy(back ? `${k} / (1 - num("${lost}"))` : `${n} * (1 - num("${lost}"))`),
          },
          2,
        );
      }),
  }),
  quick({
    id: "info.channel-coding.majority",
    concept: "info.channel-coding",
    slot: "mu-coding",
    difficulty: 0.5,
    seconds: 80,
    make: (rng) =>
      retry(() => {
        const f = rng.int(2, 48) / 100;
        const wrong = 3 * f * f * (1 - f) + f ** 3;
        return offered(
          `Each bit is sent three times over a line that flips a bit with chance ${f}, and the majority is taken. With what chance is a bit read wrongly, to 4 decimal places?`,
          round(wrong, 4),
          [3 * f * f * (1 - f), f ** 3, f * f, 3 * f * f, f / 3, 1 - wrong].map((x) => round(x, 4)),
          {
            explanation: `Two flips have chance 3 × ${f}² × ${say(1 - f)} = ${say(3 * f * f * (1 - f), 6)}, and three ${f}³ = ${say(f ** 3, 6)}. Together ${round(wrong, 4)}.`,
            hints: ["How many copies must flip for the majority to be wrong?", "Two flips can happen in three ways."],
            check: infopyr(`sum(q for k, q in binom(3, "${f}").items() if k >= 2)`, 4),
          },
        );
      }),
  }),
  short({
    id: "info.channel-coding.repeats",
    concept: "info.channel-coding",
    slot: "mu-coding",
    seconds: 85,
    make: (rng) =>
      retry(() => {
        const [lost, text] = pick(rng, [
          [0.1, "0.1"],
          [0.5, "0.5"],
          [0.25, "0.25"],
          [0.2, "0.2"],
          [0.01, "0.01"],
        ] as [number, string][]);
        const least = pick(rng, [50, 100, 500, 1000, 5000, 10000]);
        const n = Array.from({ length: 40 }, (_, i) => i + 1).find((i) => lost ** i <= (1 / least) * (1 + 1e-9))!;
        const speed = pick(rng, [60, 120, 600, 1200]);
        if (n < 2 || speed % n !== 0) return null;
        return typed(
          `A link erases each bit with chance ${text}. To be safe, each message bit is repeated just often enough that all its copies are lost at most once in ${least.toLocaleString("en-IN")} times. The link sends ${speed} bits a second. How many message bits a second does this get through?`,
          speed / n,
          {
            explanation: `All ${n} copies are lost with chance ${text} to the power ${n}, which is at most 1/${least}, and ${n - 1} would not do. So ${speed} ÷ ${n} = ${speed / n} a second. The capacity would allow ${say(speed * (1 - lost))}.`,
            hints: [
              "With what chance are n copies all lost?",
              "Find the smallest n that will do, then divide the speed by it.",
            ],
            check: infopy(`F(${speed}, next(n for n in range(1, 99) if F("${text}") ** n <= F(1, ${least})))`),
          },
        );
      }),
  }),
];

/** The steps a dial's reading may move, in words: 0, 1 or 2. */
function listedSteps(n: number): string {
  const steps = Array.from({ length: n }, (_, i) => String(i));
  return `${steps.slice(0, -1).join(", ")} or ${steps.at(-1)}`;
}

export const generators = generated(templates);

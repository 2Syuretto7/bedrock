/**
 * What the visuals of Information theory show, worked out here so the
 * components only draw it, and checked against Python in
 * tests/unit/viz-information.test.ts: the surprise and entropy of four
 * outcomes, the entropy of a pair split into its parts, a normal fitted to
 * two peaks by each KL divergence, the entropy of a density cut into cells,
 * what a noisy channel lets through, Huffman's joins, and the interval an
 * arithmetic coder narrows. The generators of the module's questions use
 * the same small functions (content/information.ts).
 */
import { normalCdf, ratio, show } from "@/lib/viz/probability";

export { ratio, show };

/** An amount of information in words: "1 bit", "1.75 bits". */
export const inBits = (x: number) => `${show(x)} ${show(x) === "1" ? "bit" : "bits"}`;

/** The base-2 logarithm, exact at powers of 2. */
export const lg = (x: number) => Math.log2(x);

const sum = (xs: readonly number[]) => xs.reduce((a, b) => a + b, 0);

/** The surprise of an event with chance p, in bits. */
export const surprise = (p: number) => (p === 1 ? 0 : -lg(p));

/** Entropy in bits of a list of probabilities; a chance of 0 adds nothing. */
export const entropy = (ps: readonly number[]) => sum(ps.map((p) => (p > 0 ? p * surprise(p) : 0)));

/** The entropy in bits of a coin that lands heads with chance p. */
export const binaryEntropy = (p: number) => entropy([p, 1 - p]);

/** Cross-entropy in bits: the average surprise under q when p is true. Infinite when q rules out something p can do. */
export const crossEntropy = (p: readonly number[], q: readonly number[]) =>
  sum(p.map((v, i) => (v > 0 ? v * surprise(q[i]) : 0)));

/** The KL divergence D(p‖q) in bits. */
export const kl = (p: readonly number[], q: readonly number[]) =>
  sum(p.map((v, i) => (v > 0 ? (q[i] > 0 ? v * lg(v / q[i]) : Infinity) : 0)));

/* Four outcomes. */

export const FOUR_PRESETS = {
  Even: [2, 2, 2, 2],
  Halving: [4, 2, 1, 1],
  "One favourite": [7, 1, 1, 1],
  Certain: [4, 0, 0, 0],
} as const;
export type FourPreset = keyof typeof FOUR_PRESETS;
export const FOUR_NAMES = Object.keys(FOUR_PRESETS) as FourPreset[];

/** Four outcomes with whole-number weights: each one's chance, surprise and share of the entropy, and the entropy itself. */
export function fourOutcomes(weights: readonly number[]) {
  const total = sum(weights);
  const rows = weights.map((w) => {
    const p = total === 0 ? 0 : w / total;
    return { p, text: total === 0 ? "0" : ratio(w, total), surprise: p > 0 ? surprise(p) : null };
  });
  return {
    rows: rows.map((r) => ({ ...r, share: r.surprise === null ? 0 : r.p * r.surprise })),
    entropy: entropy(rows.map((r) => r.p)),
    most: lg(weights.length),
    total,
  };
}

/* A pair's entropy, split two ways. */

export type PairLaw = {
  words: string;
  xs: string[];
  ys: string[];
  /** Whole-number weights: cells[i][j] is X = xs[i] and Y = ys[j]. */
  cells: number[][];
};

export const PAIR_LAWS: Record<string, PairLaw> = {
  Weather: {
    words: "X is the weather, and Y is whether a friend carries an umbrella, as they do half the time when it rains.",
    xs: ["Rain", "Dry"],
    ys: ["Umbrella", "None"],
    cells: [
      [1, 1],
      [0, 2],
    ],
  },
  Independent: {
    words: "X is a fair coin and Y a spinner with three quarters of it red. Neither knows of the other.",
    xs: ["Heads", "Tails"],
    ys: ["Red", "Blue"],
    cells: [
      [3, 1],
      [3, 1],
    ],
  },
  "Even or odd": {
    words: "X is 1, 2, 3 or 4, each equally likely, and Y says whether X is even or odd.",
    xs: ["1", "2", "3", "4"],
    ys: ["Odd", "Even"],
    cells: [
      [1, 0],
      [0, 1],
      [1, 0],
      [0, 1],
    ],
  },
  "Rare alarm": {
    words: "X is a machine's state, and Y an alarm that rings one time in four.",
    xs: ["Broken", "Working"],
    ys: ["Alarm", "Quiet"],
    cells: [
      [1, 0],
      [1, 6],
    ],
  },
};
export const PAIR_NAMES = Object.keys(PAIR_LAWS);

/** The entropies of a pair, joint, apart and conditional, with the entropy of X left by each value of Y. */
export function pairView(name: string) {
  const law = PAIR_LAWS[name];
  const total = sum(law.cells.flat());
  const joint = law.cells.map((row) => row.map((c) => c / total));
  const px = joint.map(sum);
  const py = law.ys.map((_, j) => sum(joint.map((row) => row[j])));
  const given = py.map((p, j) => entropy(joint.map((row) => row[j] / p)));
  const [hx, hy, hxy] = [entropy(px), entropy(py), entropy(joint.flat())];
  const xGivenY = sum(py.map((p, j) => p * given[j]));
  const yGivenX = sum(px.map((p, i) => p * entropy(joint[i].map((c) => c / p))));
  return {
    law,
    text: law.cells.map((row) => row.map((c) => ratio(c, total))),
    pxText: law.cells.map((row) => ratio(sum(row), total)),
    pyText: law.ys.map((_, j) => ratio(sum(law.cells.map((row) => row[j])), total)),
    px,
    py,
    given,
    hx,
    hy,
    hxy,
    xGivenY,
    yGivenX,
  };
}

/* A normal fitted to two peaks. */

/** The points the two distributions live on: −6 to 6 in steps of a quarter. */
export const PEAK_POINTS = Array.from({ length: 49 }, (_, i) => -6 + i / 4);
const bell = (x: number, m: number, s: number) => Math.exp(-((x - m) ** 2) / (2 * s * s)) / s;
const normalised = (ws: number[]) => {
  const total = sum(ws);
  return ws.map((w) => w / total);
};

export const PEAK_TARGETS = { "Equal peaks": 0.5, "One peak larger": 0.7 } as const;
export type PeakTarget = keyof typeof PEAK_TARGETS;
export const PEAK_NAMES = Object.keys(PEAK_TARGETS) as PeakTarget[];

/** The target p: bells of spread 0.75 at −2.5 and 2.5, the first with this share of the chance. */
export function peakTarget(name: PeakTarget): number[] {
  const share = PEAK_TARGETS[name];
  return normalised(PEAK_POINTS.map((x) => share * bell(x, -2.5, 0.75) + (1 - share) * bell(x, 2.5, 0.75)));
}

/** The model q: one bell with this middle and spread. */
export const peakModel = (m: number, s: number) => normalised(PEAK_POINTS.map((x) => bell(x, m, s)));

export const FIT_MIDDLES = { min: -4, max: 4, step: 0.25 };
export const FIT_SPREADS = { min: 0.5, max: 3.5, step: 0.25 };

export type Fit = { m: number; s: number; forward: number; reverse: number };

export function fitAt(name: PeakTarget, m: number, s: number): Fit {
  const [p, q] = [peakTarget(name), peakModel(m, s)];
  return { m, s, forward: kl(p, q), reverse: kl(q, p) };
}

/** The slider settings with the least D(p‖q), or the least D(q‖p); of equals, the leftmost. */
export function bestFit(name: PeakTarget, direction: "forward" | "reverse"): Fit {
  const p = peakTarget(name);
  let best: Fit | null = null;
  for (let m = FIT_MIDDLES.min; m <= FIT_MIDDLES.max; m += FIT_MIDDLES.step) {
    for (let s = FIT_SPREADS.min; s <= FIT_SPREADS.max; s += FIT_SPREADS.step) {
      const q = peakModel(m, s);
      const at = { m, s, forward: kl(p, q), reverse: kl(q, p) };
      if (!best || at[direction] < best[direction] - 1e-9) best = at;
    }
  }
  return best!;
}

/* A density cut into cells. */

/**
 * Four densities: where a draw can fall, as far as counts (`lo` to `hi`);
 * its CDF; its differential entropy in bits; and the part drawn (`from` to
 * `to`, up to a height of `top`).
 */
export const CELL_DENSITIES = {
  "Normal, σ = 1": { lo: -8, hi: 8, cdf: normalCdf, h: lg(2 * Math.PI * Math.E) / 2, from: -4, to: 4, top: 0.42 },
  "Exponential, rate 1": { lo: 0, hi: 32, cdf: (x: number) => 1 - Math.exp(-x), h: lg(Math.E), from: 0, to: 6, top: 1 },
  "Uniform, 0 to 2": { lo: 0, hi: 2, cdf: (x: number) => x / 2, h: 1, from: 0, to: 2, top: 1 },
  "Uniform, 0 to ½": { lo: 0, hi: 1, cdf: (x: number) => Math.min(2 * x, 1), h: -1, from: 0, to: 2, top: 2 },
} as const;
export type CellDensity = keyof typeof CELL_DENSITIES;
export const CELL_NAMES = Object.keys(CELL_DENSITIES) as CellDensity[];
export const CELL_MOST = 6;

/** The entropy, in bits, of which cell of width 2⁻ᵏ a draw falls in, beside k and the density's own h. */
export function cellView(name: CellDensity, k: number) {
  const { lo, hi, cdf, h } = CELL_DENSITIES[name];
  const width = 2 ** -k;
  const count = Math.round((hi - lo) / width);
  const cells = Array.from({ length: count }, (_, i) => ({
    x: lo + i * width,
    p: cdf(lo + (i + 1) * width) - cdf(lo + i * width),
  }));
  const H = entropy(cells.map((c) => c.p));
  return { cells, width, entropy: H, left: H - k, h };
}

/* A noisy channel. */

export const CHANNELS = {
  Flips: "A bit arrives flipped with this chance, 0 or 1 alike.",
  Erasures: "A bit arrives as a question mark with this chance, and otherwise as it was sent.",
  "Only 1s flip": "A 0 always arrives. A 1 arrives as 0 with this chance.",
} as const;
export type ChannelName = keyof typeof CHANNELS;
export const CHANNEL_NAMES = Object.keys(CHANNELS) as ChannelName[];

/** The chances of each output for the inputs 0 and 1. */
export function channelRows(name: ChannelName, f: number): [number[], number[]] {
  if (name === "Flips")
    return [
      [1 - f, f],
      [f, 1 - f],
    ];
  if (name === "Erasures")
    return [
      [1 - f, f, 0],
      [0, f, 1 - f],
    ];
  return [
    [1, 0],
    [f, 1 - f],
  ];
}

/** What the output says about the input, in bits, when 1 is sent with chance p. */
export function throughChannel(rows: [number[], number[]], p: number) {
  const out = rows[0].map((v, j) => (1 - p) * v + p * rows[1][j]);
  const hy = entropy(out);
  const noise = (1 - p) * entropy(rows[0]) + p * entropy(rows[1]);
  return { hy, noise, shared: Math.max(0, hy - noise) };
}

/** The capacity of a channel with two inputs, and the chance of a 1 that reaches it, by ternary search on a concave curve. */
export function capacity(rows: [number[], number[]]) {
  let [lo, hi] = [0, 1];
  for (let i = 0; i < 100; i++) {
    const [a, b] = [lo + (hi - lo) / 3, hi - (hi - lo) / 3];
    if (throughChannel(rows, a).shared < throughChannel(rows, b).shared) lo = a;
    else hi = b;
  }
  const p = (lo + hi) / 2;
  return { bits: throughChannel(rows, p).shared, p };
}

/* Huffman's joins. */

export const HUFFMAN_SOURCES = {
  Halving: [8, 4, 2, 1, 1],
  Uneven: [8, 4, 4, 2, 2],
  Even: [1, 1, 1, 1, 1, 1],
  "One favourite": [16, 1, 1, 1, 1],
} as const;
export type HuffmanSource = keyof typeof HUFFMAN_SOURCES;
export const HUFFMAN_NAMES = Object.keys(HUFFMAN_SOURCES) as HuffmanSource[];
export const HUFFMAN_LETTERS = ["a", "b", "c", "d", "e", "f"];

export type HuffmanNode = { weight: number; letters: string; children?: [HuffmanNode, HuffmanNode] };

/**
 * The trees standing after each join, from every symbol alone to one tree.
 * The two lightest are joined each time; of equal weights, a tree made
 * earlier goes first, so a single symbol is taken before a joined pair.
 */
export function huffmanStages(weights: readonly number[]): HuffmanNode[][] {
  let trees: { node: HuffmanNode; made: number }[] = weights.map((weight, i) => ({
    node: { weight, letters: HUFFMAN_LETTERS[i] },
    made: i,
  }));
  const stages = [trees.map((t) => t.node)];
  for (let made = weights.length; trees.length > 1; made++) {
    const order = [...trees].sort((a, b) => a.node.weight - b.node.weight || a.made - b.made);
    const [first, second] = order;
    const node: HuffmanNode = {
      weight: first.node.weight + second.node.weight,
      letters: second.node.letters + first.node.letters,
      children: [second.node, first.node],
    };
    // The joined tree stands where the first of its two parts stood, so the letters keep their order as far as they can.
    const at = Math.min(trees.indexOf(first), trees.indexOf(second));
    trees = trees.flatMap((t, i) => (i === at ? [{ node, made }] : t === first || t === second ? [] : [t]));
    stages.push(trees.map((t) => t.node));
  }
  return stages;
}

/** Each letter's codeword so far: its path down from the root of the tree it is in, 0 to the left and 1 to the right. */
export function codewords(trees: readonly HuffmanNode[]): Record<string, string> {
  const out: Record<string, string> = {};
  const walk = (node: HuffmanNode, path: string) => {
    if (!node.children) out[node.letters] = path;
    else node.children.forEach((child, bit) => walk(child, path + bit));
  };
  for (const tree of trees) walk(tree, "");
  return out;
}

/* Arithmetic coding. */

export const CODER_LETTERS = ["a", "b", "c"] as const;
export type CoderLetter = (typeof CODER_LETTERS)[number];
export const CODER_MODELS = {
  "a 0.7, b 0.2, c 0.1": [7, 2, 1],
  "a 0.4, b 0.3, c 0.3": [4, 3, 3],
  "a 0.1, b 0.2, c 0.7": [1, 2, 7],
} as const;
export type CoderModel = keyof typeof CODER_MODELS;
export const CODER_MODEL_NAMES = Object.keys(CODER_MODELS) as CoderModel[];
export const CODER_MOST = 10;

/* Whole numbers of any size: ten letters' interval over their bits' would overflow an ordinary number's 53 bits. */
const [ZERO, ONE, TWO, TEN, MILLION] = [0, 1, 2, 10, 1_000_000].map(BigInt);

/** The shortest string of bits whose interval [m/2ᵏ, (m + 1)/2ᵏ) lies inside [low, low + width), both over `whole`. */
export function shortestBits(low: bigint, width: bigint, whole: bigint): string {
  for (let k = 0, scale = ONE; ; k++, scale *= TWO) {
    // The first multiple of 1/2ᵏ at or above the low end.
    const m = (low * scale + whole - ONE) / whole;
    if ((m + ONE) * whole <= (low + width) * scale) return k === 0 ? "" : m.toString(2).padStart(k, "0");
  }
}

/** The interval a message leaves under a model, exact in tenths of tenths, and the shortest bits that name it. */
export function coderView(name: CoderModel, message: string) {
  const model = CODER_MODELS[name];
  let [low, width, whole] = [ZERO, ONE, ONE];
  for (const letter of message) {
    const i = CODER_LETTERS.indexOf(letter as CoderLetter);
    const before = BigInt(sum(model.slice(0, i)));
    low = low * TEN + width * before;
    width *= BigInt(model[i]);
    whole *= TEN;
  }
  const decimal = (n: bigint) => {
    const digits = n.toString().padStart(message.length + 1, "0");
    const cut = digits.length - message.length;
    return message.length === 0 ? digits : `${digits.slice(0, cut)}.${digits.slice(cut)}`.replace(/\.?0+$/, "");
  };
  const chance = Number(width) / Number(whole);
  const cost = sum([...message].map((c) => surprise(model[CODER_LETTERS.indexOf(c as CoderLetter)] / 10)));
  const bits = shortestBits(low, width, whole);
  // Where the bits' own interval lies inside the message's, as shares of its width.
  const part = (n: bigint, d: bigint) => Number((n * MILLION) / d) / 1_000_000;
  const scale = TWO ** BigInt(bits.length);
  const m = bits === "" ? ZERO : BigInt(`0b${bits}`);
  return {
    low: decimal(low),
    high: decimal(low + width),
    chance,
    cost,
    bits,
    enough: message === "" ? 0 : Math.ceil(cost - 1e-9) + 1,
    from: part(m * whole - low * scale, width * scale),
    to: part((m + ONE) * whole - low * scale, width * scale),
    parts: model.map((w) => w / 10),
  };
}

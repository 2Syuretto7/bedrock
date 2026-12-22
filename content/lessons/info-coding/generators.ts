import "server-only";
import {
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
import type { Rng } from "@/engine/review/random";

/** The weights of the trees that Huffman's algorithm makes by joining, in order. */
function joins(weights: readonly number[]): number[] {
  let trees = [...weights];
  const made: number[] = [];
  while (trees.length > 1) {
    trees.sort((a, b) => a - b);
    made.push(trees[0] + trees[1]);
    trees = [trees[0] + trees[1], ...trees.slice(2)];
  }
  return made;
}

/** Whole counts that add up to `total`, each at least `least`, in falling order. */
function counts(rng: Rng, n: number, total: number, least: number): number[] {
  const cuts = Array.from({ length: n - 1 }, () => rng.int(0, total - n * least)).sort((a, b) => a - b);
  return [...cuts, total - n * least].map((c, i) => c - (cuts[i - 1] ?? 0) + least).sort((a, b) => b - a);
}

/** Four letters' codewords in a prefix code, and how the question lists them. */
const CODES = [
  ["0", "10", "110", "111"],
  ["1", "01", "001", "000"],
  ["00", "01", "10", "11"],
  ["0", "11", "101", "100"],
  ["01", "1", "000", "001"],
];

/** Questions on Source coding, each made afresh from a seed. */
const templates: Generator[] = [
  // Prefix codes.
  quick({
    id: "info.prefix-codes.room",
    concept: "info.prefix-codes",
    slot: "co-prefix",
    seconds: 60,
    make: (rng) =>
      retry(() => {
        const lengths = Array.from({ length: rng.int(2, 4) }, () => rng.int(1, 4)).sort((a, b) => a - b);
        const m = rng.int(Math.max(3, lengths.at(-1)!), 7);
        const free = 1 - lengths.reduce((a, l) => a + 2 ** -l, 0);
        if (free <= 0) return null;
        const room = free * 2 ** m;
        return offered(
          `A prefix code has codewords of lengths ${lengths.slice(0, -1).join(", ")} and ${lengths.at(-1)}. At most how many codewords of length ${m} can be added?`,
          room,
          [2 ** m - room, 2 ** m, 2 ** m - lengths.length, room / 2, room * 2, room + 1].filter(Number.isInteger),
          {
            explanation: `The codewords take up ${lengths.map((l) => `1/${2 ** l}`).join(" + ")} = ${say(1 - free, 6)} of the tree. The rest holds ${say(free, 6)} × ${2 ** m} = ${room} of the strings of length ${m}.`,
            hints: ["What share of the tree is still free?", `Each new codeword takes up 1/${2 ** m} of it.`],
            check: infopy(`(1 - kraft([${lengths.join(", ")}])) * ${2 ** m}`),
          },
        );
      }),
  }),
  quick({
    id: "info.prefix-codes.count",
    concept: "info.prefix-codes",
    slot: "co-prefix",
    difficulty: 0,
    seconds: 50,
    make: (rng) =>
      retry(() => {
        const code = pick(rng, CODES);
        const message = Array.from({ length: rng.int(4, 8) }, () => rng.int(0, 3));
        const bits = message.map((s) => code[s]).join("");
        const n = message.length;
        return offered(
          `A code has $a = ${code[0]}$, $b = ${code[1]}$, $c = ${code[2]}$ and $d = ${code[3]}$. How many letters do the bits ${bits} spell?`,
          n,
          [n - 1, n + 1, n + 2, bits.length, Math.floor(bits.length / 3)],
          {
            explanation: `They read ${message.map((s) => code[s]).join(", ")}, which is ${message.map((s) => "abcd"[s]).join("")}: ${n} letters.`,
            hints: [
              "Read from the left, and stop as soon as you have a codeword.",
              "No codeword begins another, so there is only one way.",
            ],
            check: infopy(
              `(lambda f: f(f, "${bits}"))(lambda f, s: 0 if s == "" else 1 + f(f, s[next(len(w) for w in ${pylist(code)} if s.startswith(w)):]))`,
            ),
          },
        );
      }),
  }),
  short({
    id: "info.prefix-codes.digits",
    concept: "info.prefix-codes",
    slot: "co-prefix",
    seconds: 85,
    make: (rng) =>
      retry(() => {
        const r = pick(rng, [2, 3, 4, 5, 10]);
        const n1 = rng.int(1, Math.min(r - 1, 6));
        const n2 = rng.int(0, Math.min(r * (r - n1) - 1, 7));
        const m = rng.int(3, r === 2 ? 7 : r <= 5 ? 4 : 3);
        const room = Math.round(r ** m * (1 - n1 / r - n2 / r ** 2));
        if (room < 1) return null;
        const has = (n: number, l: number) => `${n === 1 ? "one codeword" : `${n} codewords`} of length ${l}`;
        return typed(
          `A code writes its codewords with ${r} different digits, and no codeword begins another. It has ${has(n1, 1)}${n2 ? ` and ${has(n2, 2)}` : ""}. At most how many codewords of length ${m} can it have as well?`,
          room,
          {
            explanation: `A codeword of length l takes up 1/${r}ˡ of the tree. Of the ${r ** m} strings of length ${m}, each codeword of length 1 rules out ${r ** (m - 1)}${n2 ? `, and each of length 2 rules out ${r ** (m - 2)}` : ""}. That leaves ${room}.`,
            hints: [
              `The tree splits into ${r} at every step.`,
              `How many strings of length ${m} begin with a given codeword of length 1?`,
            ],
            check: infopy(`(1 - kraft([1] * ${n1} + [2] * ${n2}, ${r})) * ${r ** m}`),
          },
        );
      }),
  }),

  // The source coding theorem.
  quick({
    id: "info.source-coding.average",
    concept: "info.source-coding",
    slot: "co-limit",
    seconds: 55,
    make: (rng) =>
      retry(() => {
        const lengths = pick(rng, [
          [1, 2, 2],
          [1, 2, 3, 3],
          [2, 2, 2, 2],
          [1, 3, 3, 3, 3],
          [2, 2, 2, 3, 3],
        ]);
        const ps = counts(rng, lengths.length, 20, 1).map((c) => (c * 5) / 100);
        const L = ps.reduce((a, p, i) => a + p * lengths[i], 0);
        const plain = lengths.reduce((a, l) => a + l, 0);
        const H = entropy(ps);
        if (new Set(lengths).size === 1 || L - H < 0.02) return null;
        const reversed = ps.reduce((a, p, i) => a + p * lengths[lengths.length - 1 - i], 0);
        return offered(
          `Symbols have chances ${ps.slice(0, -1).join(", ")} and ${ps.at(-1)}, and codewords of lengths ${lengths.slice(0, -1).join(", ")} and ${lengths.at(-1)}, in the same order. How many bits a symbol does the code average?`,
          Number(opt(L)),
          [plain / lengths.length, reversed, H, plain, lengths.at(-1)!].map((x) => round(x, 2)),
          {
            explanation: `${ps.map((p, i) => `${p} × ${lengths[i]}`).join(" + ")} = ${say(L)}. The entropy, ${round(H, 2)}, is the least that any code could average.`,
            hints: ["Weigh each length by how often it is used.", "Add chance times length."],
            check: infopy(`avg_len(${pylist(ps)}, [${lengths.join(", ")}])`),
          },
        );
      }),
  }),
  quick({
    id: "info.source-coding.stale",
    concept: "info.source-coding",
    slot: "co-limit",
    difficulty: 0.5,
    seconds: 75,
    make: (rng) =>
      retry(() => {
        const built = rng.shuffle([...pick(rng, [...halvings(3, 2), ...halvings(4, 3), ...halvings(4, 3)])]);
        const now = rng.shuffle([...built]);
        const waste = now.reduce((a, k, i) => a + 2 ** -k * (built[i] - k), 0);
        if (waste === 0) return null;
        const H = entropy(now.map((k) => 2 ** -k));
        return offered(
          `A code was built for chances ${chances(built)}, and wasted nothing. Now the chances are ${chances(now)}, in the same order. How many bits a symbol does the old code waste?`,
          waste,
          [H + waste, H, 0, waste * 2, waste / 2, waste + 0.5],
          {
            explanation: `Its lengths are ${built.join(", ")}, so it now averages ${say(H + waste)} bits, and the entropy is ${say(H)}. The waste is the divergence between the two, ${say(waste)}.`,
            hints: [
              "What lengths does the old code have?",
              "Find its average under the new chances, and take away the entropy.",
            ],
            check: infopy(`kl(${pylist(now.map(halfText))}, ${pylist(built.map(halfText))})`),
          },
        );
      }),
  }),
  short({
    id: "info.source-coding.sent",
    concept: "info.source-coding",
    slot: "co-limit",
    seconds: 95,
    make: (rng) =>
      retry(() => {
        const law = rng.shuffle([...pick(rng, [...halvings(3, 2), ...halvings(4, 3), ...halvings(5, 4)])]);
        const H = entropy(law.map((k) => 2 ** -k));
        const lost = pick(rng, [0, 0.2, 0.25, 0.4, 0.5]);
        const n = rng.int(2, 20) * 1000;
        const uses = (n * H) / (1 - lost);
        if (Math.abs(uses - Math.round(uses)) > 1e-6) return null;
        const shown = n.toLocaleString("en-IN");
        return typed(
          `A machine gives ${shown} independent readings an hour, with chances ${chances(law)}. ${lost ? `They are sent down a line that erases each bit with chance ${lost}, and must arrive reliably.` : "They are sent down a perfect line."} At the very least, how many bits an hour must the line be able to send?`,
          Math.round(uses),
          {
            explanation: `Each reading has ${say(H)} bits of entropy, so the readings need ${say(n * H)} bits an hour.${lost ? ` The line's capacity is ${say(1 - lost)} for each bit sent, and ${say(n * H)} ÷ ${say(1 - lost)} = ${Math.round(uses)}.` : ""}`,
            hints: [
              "How far can the readings be squeezed?",
              lost
                ? "Then divide by what the line carries for each bit sent."
                : "Multiply the entropy by the number of readings.",
            ],
            check: infopy(`round(${n} * ent(${pylist(law.map(halfText))}) / (1 - ${lost}), 6)`),
          },
        );
      }),
  }),

  // Huffman coding.
  quick({
    id: "info.huffman.next-join",
    concept: "info.huffman",
    slot: "co-huffman",
    seconds: 60,
    make: (rng) =>
      retry(() => {
        const ws = counts(rng, rng.int(5, 6), 100, 4);
        const made = joins(ws);
        const order = rng.shuffle([...ws]);
        const asc = [...ws].sort((a, b) => a - b);
        return offered(
          `Symbols come up ${order.slice(0, -1).join(", ")} and ${order.at(-1)} times in a text of 100. What is the weight of the second tree that Huffman's algorithm makes by joining?`,
          made[1],
          [asc[2] + asc[3], made[0], made[2], asc[0] + asc[1] + asc[2], asc[0] + asc[2]],
          {
            explanation: `First ${asc[0]} + ${asc[1]} = ${made[0]}. The trees left weigh ${[made[0], ...asc.slice(2)].sort((a, b) => a - b).join(", ")}, and the two lightest make ${made[1]}.`,
            hints: ["Make the first join, and put the new tree back with the rest.", "Which two are the lightest now?"],
            check: infopy(
              `(lambda s: (lambda t: t[0] + t[1])(sorted([s[0] + s[1]] + s[2:])))(sorted([${order.join(", ")}]))`,
            ),
          },
        );
      }),
  }),
  quick({
    id: "info.huffman.average",
    concept: "info.huffman",
    slot: "co-huffman",
    difficulty: 0.5,
    seconds: 80,
    make: (rng) =>
      retry(() => {
        const ws = counts(rng, 4, 20, 1).map((c) => c * 5);
        const total = joins(ws).reduce((a, b) => a + b, 0);
        const ps = ws.map((w) => w / 100);
        const L = total / 100;
        const H = entropy(ps);
        return offered(
          `Four symbols have chances ${ps.slice(0, 3).join(", ")} and ${ps[3]}. How many bits a symbol does Huffman's code average?`,
          L,
          [H, 2, 2.25, L - 1, L + 0.25, L - ps[0]].map((x) => round(x, 2)),
          {
            explanation: `The joins weigh ${joins(ws)
              .map((w) => say(w / 100))
              .join(", ")}, which add to ${say(L)}. The entropy is ${round(H, 2)}.`,
            hints: ["Join the two lightest, three times.", "Add the weights of the joined trees."],
            check: infopy(`best(${pylist(ps)})`),
          },
        );
      }),
  }),
  short({
    id: "info.huffman.saved",
    concept: "info.huffman",
    slot: "co-huffman",
    seconds: 115,
    make: (rng) =>
      retry(() => {
        const ws = counts(rng, rng.int(5, 6), 100, 3);
        const total = joins(ws).reduce((a, b) => a + b, 0);
        const saved = 300 - total;
        if (saved < 10) return null;
        const order = rng.shuffle(ws.map((w, i) => [w, "abcdef"[i]] as const));
        return typed(
          `A text of 100 letters has ${order.map(([w, s]) => `${w} $${s}$s`).join(", ")}. With 3 bits for every letter it takes 300 bits. How many bits does Huffman's code save?`,
          saved,
          {
            explanation: `The ${ws.length - 1} joins weigh ${joins(ws).join(", ")}, which add to ${total} bits. That saves 300 − ${total} = ${saved}.`,
            hints: [
              "Join the two lightest until one tree is left.",
              "Add the weights of all the joined trees, and compare with 300.",
            ],
            check: infopyr(`300 - best([${order.map(([w]) => w).join(", ")}])`, 0),
          },
        );
      }),
  }),
];

export const generators = generated(templates);

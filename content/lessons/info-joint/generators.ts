import "server-only";
import {
  chances,
  frac,
  halfText,
  halvings,
  infopy,
  jointTex,
  offered,
  opt,
  pick,
  say,
  typed,
} from "@/content/information";
import { counted, quick, retry, short } from "@/content/make";
import { generated, type Generator } from "@/engine/learn/items";

/** Questions on Joint and conditional entropy, each made afresh from a seed. */
const templates: Generator[] = [
  // Joint and conditional entropy.
  quick({
    id: "info.joint-entropy.states",
    concept: "info.joint-entropy",
    slot: "jt-joint",
    seconds: 65,
    make: (rng) =>
      retry(() => {
        const states = pick(rng, [
          [1, 1],
          [1, 2, 2],
          [2, 2, 2, 2],
        ] as const);
        const left = states.map(() => rng.int(0, 5));
        const H = states.reduce<number>((sum, k, i) => sum + left[i] / 2 ** k, 0);
        if (new Set(left).size === 1) return null;
        const plain = left.reduce((a, b) => a + b, 0);
        const own = states.reduce<number>((sum, k) => sum + k / 2 ** k, 0);
        return offered(
          `A machine is in one of ${states.length} states, $Y$, with chances ${chances(states)}. The output $X$ is spread evenly over some values, and in those states, in that order, there are ${left
            .slice(0, -1)
            .map((k) => 2 ** k)
            .join(", ")} and ${2 ** left.at(-1)!} of them. What is $H(X \\mid Y)$, in bits?`,
          H,
          [plain / states.length, H + own, plain, Math.max(...left), own, H + 0.5].map((x) => Number(opt(x, 3))),
          {
            explanation: `The entropies left in the states are, in bits, ${left.join(", ")}. Weighted by the chances of the states: ${states.map((k, i) => `${halfText(k)} × ${left[i]}`).join(" + ")} = ${say(H)}.`,
            hints: ["Equally likely values have entropy log₂ of how many there are.", "Average over the states."],
            check: infopy(
              `sum(F(1, 2 ** k) * ent([F(1, 2 ** m)] * 2 ** m) for k, m in ${JSON.stringify(states.map((k, i) => [k, left[i]]))})`,
            ),
          },
        );
      }),
  }),
  quick({
    id: "info.joint-entropy.remainder",
    concept: "info.joint-entropy",
    slot: "jt-joint",
    difficulty: 0.5,
    seconds: 60,
    make: (rng) =>
      retry(() => {
        const a = rng.int(3, 10);
        const b = rng.int(1, a - 1);
        const top = rng.next() < 0.5;
        const value = a - b;
        return offered(
          `$X$ is a whole number from 0 to ${2 ** a - 1}, each equally likely. ${top ? `$Y$ is $X$ divided by ${2 ** b}, with the remainder thrown away.` : `$Y$ is the remainder when $X$ is divided by ${2 ** b}.`} What is $H(X \\mid Y)$, in bits?`,
          top ? b : value,
          [top ? value : b, a, 0, top ? b + 1 : value + 1, top ? b - 1 : value - 1, a + b],
          {
            explanation: `${top ? `Each value of Y is shared by ${2 ** b} numbers, one for each remainder` : `Each remainder is shared by ${2 ** (a - b)} of the ${2 ** a} numbers`}, all equally likely, so log₂ ${top ? 2 ** b : 2 ** (a - b)} = ${counted(top ? b : value, "bit")} of entropy will be left.`,
            hints: ["Pick a value of Y. How many values of X give it?", "They are equally likely."],
            check: infopy(
              `hxgy(joint([[1 if y == ${top ? "x // m" : "x % m"} else 0 for y in range(${top ? 2 ** Math.min(3, a - b) : 2 ** Math.min(3, b)})] for m in [${top ? 2 ** Math.min(3, b) : 2 ** Math.min(3, b)}] for x in range(${2 ** (Math.min(3, b) + Math.min(3, a - b))})])) ${top ? `+ ${b - Math.min(3, b)}` : `+ ${value - Math.min(3, value)}`}`,
            ),
          },
        );
      }),
  }),
  short({
    id: "info.joint-entropy.table",
    concept: "info.joint-entropy",
    slot: "jt-joint",
    seconds: 100,
    make: (rng) =>
      retry(() => {
        // Rows whose chances and splits are powers of a half, so every logarithm is whole.
        const rows = rng.shuffle([...pick(rng, [...halvings(2, 1), ...halvings(3, 2), ...halvings(4, 3)])]);
        const splits = rows.map(() =>
          pick(rng, [
            [0, null, null],
            [1, 1, null],
            [1, null, 1],
            [1, 2, 2],
            [2, 1, 2],
          ] as const),
        );
        const cell = (r: number, k: number | null) => (k === null ? 0 : 2 ** (6 - r - k));
        const cells = rows.map((r, i) => splits[i].map((k) => cell(r, k)));
        const given = splits.map((s) => s.reduce<number>((sum, k) => sum + (k === null ? 0 : k / 2 ** k), 0));
        const H = rows.reduce((sum, r, i) => sum + given[i] / 2 ** r, 0);
        const smallest = Math.min(...cells.flat().filter((c) => c > 0));
        if (H === 0 || new Set(given).size === 1 || smallest < 2) return null;
        return typed(
          `The joint chances are:${jointTex(cells.map((row) => row.map((c) => frac(c, 64))))}What is $H(Y \\mid X)$, in bits?`,
          H,
          {
            explanation: `The rows have chances ${rows.map(halfText).join(", ")} and, each divided by its total, entropies ${given.map((g) => say(g)).join(", ")}. So H(Y | X) = ${rows.map((r, i) => `${halfText(r)} × ${say(given[i])}`).join(" + ")} = ${say(H, 5)}.`,
            hints: ["Divide each row by its total, and find its entropy.", "Average, weighted by the rows' totals."],
            check: infopy(`hygx(joint(${JSON.stringify(cells)}))`),
          },
          5,
        );
      }),
  }),

  // The chain rule.
  quick({
    id: "info.chain-rule.parts",
    concept: "info.chain-rule",
    slot: "jt-chain",
    seconds: 45,
    make: (rng) =>
      retry(() => {
        const hx = rng.int(4, 40) / 10;
        const rest = rng.int(1, 25) / 10;
        const pair = hx + rest;
        const [x, y] = pick(rng, [
          ["X", "Y"],
          ["Y", "X"],
        ]);
        const kind = rng.int(0, 2);
        if (hx === rest) return null;
        const value = [pair, rest, hx][kind];
        const prompt = [
          `$H(${x}) = ${opt(hx)}$ and $H(${y} \\mid ${x}) = ${opt(rest)}$ bits. What is $H(X, Y)$?`,
          `$H(X, Y) = ${opt(pair)}$ and $H(${x}) = ${opt(hx)}$ bits. What is $H(${y} \\mid ${x})$?`,
          `$H(X, Y) = ${opt(pair)}$ and $H(${y} \\mid ${x}) = ${opt(rest)}$ bits. What is $H(${x})$?`,
        ][kind];
        const wrong = [
          [Math.abs(hx - rest), hx, hx * rest, rest],
          [pair + hx, pair, hx, pair / hx],
          [pair + rest, pair, rest, pair / rest],
        ][kind];
        return offered(
          prompt,
          Number(opt(value)),
          wrong.map((w) => Number(opt(w, 2))),
          {
            explanation: `H(X, Y) = H(${x}) + H(${y} | ${x}), and here ${opt(pair)} = ${opt(hx)} + ${opt(rest)}.`,
            hints: [`Learn ${x} first, then ${y}.`, "The two parts add up to the entropy of the pair."],
            check: infopy(
              [
                `num("${opt(hx)}") + num("${opt(rest)}")`,
                `num("${opt(pair)}") - num("${opt(hx)}")`,
                `num("${opt(pair)}") - num("${opt(rest)}")`,
              ][kind],
            ),
          },
        );
      }),
  }),
  quick({
    id: "info.chain-rule.bounds",
    concept: "info.chain-rule",
    slot: "jt-chain",
    difficulty: 0.5,
    seconds: 45,
    make: (rng) =>
      retry(() => {
        const [a, b] = [rng.int(2, 16) / 2, rng.int(2, 16) / 2];
        const most = rng.next() < 0.5;
        if (a === b) return null;
        const value = most ? a + b : Math.max(a, b);
        return offered(
          `$H(X) = ${a}$ and $H(Y) = ${b}$ bits. What is the ${most ? "largest" : "smallest"} that $H(X, Y)$ could be?`,
          value,
          most
            ? [Math.max(a, b), a * b, (a + b) / 2, a + b + 1]
            : [Math.min(a, b), Math.abs(a - b), a + b, (a + b) / 2],
          {
            explanation: most
              ? `H(X, Y) = H(X) + H(Y | X), and H(Y | X) is at most H(Y). So it is at most ${a} + ${b} = ${value}, when X and Y are independent.`
              : `H(X, Y) = H(X) + H(Y | X) is at least H(X), and in the same way at least H(Y). So it is at least ${value}, the larger, when that variable decides the other.`,
            hints: [
              most ? "How large can H(Y | X) be?" : "Can a pair hold less than one of its parts?",
              most ? "When does one tell you nothing about the other?" : "Check it against both H(X) and H(Y).",
            ],
            check: infopy(most ? `F("${a}") + F("${b}")` : `max(F("${a}"), F("${b}"))`),
          },
        );
      }),
  }),
  short({
    id: "info.chain-rule.other-way",
    concept: "info.chain-rule",
    slot: "jt-chain",
    seconds: 85,
    make: (rng) =>
      retry(() => {
        const [hx, hy] = [rng.int(8, 40) / 10, rng.int(8, 40) / 10];
        const shared = rng.int(1, 30) / 10;
        if (shared >= Math.min(hx, hy) || hx === hy) return null;
        const [x, y] = pick(rng, [
          ["X", "Y"],
          ["Y", "X"],
        ]);
        const given = hy - shared;
        return typed(
          `$H(${x}) = ${opt(hx)}$, $H(${y}) = ${opt(hy)}$ and $H(${y} \\mid ${x}) = ${opt(given)}$ bits. What is $H(${x} \\mid ${y})$?`,
          Number(opt(hx - shared)),
          {
            explanation: `The pair has H(${x}) + H(${y} | ${x}) = ${opt(hx + given)} bits. Take away H(${y}): ${opt(hx + given)} − ${opt(hy)} = ${opt(hx - shared)}.`,
            hints: [
              "The chain rule gives the entropy of the pair from two of these.",
              "Then use it the other way round.",
            ],
            check: infopy(`num("${opt(hx)}") + num("${opt(given)}") - num("${opt(hy)}")`),
          },
        );
      }),
  }),
];

export const generators = generated(templates);

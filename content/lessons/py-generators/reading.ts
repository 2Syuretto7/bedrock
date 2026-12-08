import "server-only";
import { GAP, gapNumber, gapOf, quick, retry, short, type Fill } from "@/content/make";
import type { Generator } from "@/engine/learn/items";

/**
 * Reading questions on generators that running the code cannot answer, as
 * Arnav asked: each program has a gap, and the output says what fills it.
 */
const NAMES = ["steps", "counts", "ticks", "walk", "numbers"];

const list = (xs: (number | string | null)[]) =>
  `[${xs.map((x) => (x === null ? "None" : typeof x === "string" ? `'${x}'` : String(x))).join(", ")}]`;
const range = (n: number) => Array.from({ length: n }, (_, k) => k);

export const reading: Generator[] = [
  quick({
    id: "py.generators.gap-yield",
    concept: "py.generators",
    slot: "gn-yield",
    seconds: 75,
    make(rng) {
      return retry(() => {
        const name = rng.pick(NAMES);
        const n = rng.int(2, 4);
        const m = rng.int(2, 5);
        const end = rng.pick(["end", "done", "stop"]);
        const ks = range(n);
        const fills: Fill[] = [
          { fill: "yield k", prints: list([...ks, end]) },
          { fill: `yield k * ${m}`, prints: list([...ks.map((k) => k * m), end]) },
          { fill: "yield k + 1", prints: list([...ks.map((k) => k + 1), end]) },
          { fill: "yield", prints: list([...ks.map(() => null), end]) },
          { fill: "return k", prints: "[]" },
          { fill: "continue", prints: list([end]) },
          { fill: "print(k)", prints: [...ks.map(String), list([end])].join("\n") },
        ];
        const [right, ...others] = rng.shuffle(fills);
        const program = [
          `def ${name}(n):`,
          "    for k in range(n):",
          `        ${GAP}`,
          `    yield "${end}"`,
          "",
          `print(list(${name}(${n})))`,
        ].join("\n");
        return gapOf(rng, program + "\n", right, others, {
          explanation: `Each yield hands one value to list and the function waits there for the next; a bare yield hands over None, and return ends the generator at once, with nothing more handed over. With \`${right.fill}\`, ${right.fill === "print(k)" ? "each k is printed as the loop runs, and " : ""}list gets ${right.prints!.split("\n").at(-1)}.`,
          hints: [`How many values come before '${end}'?`, "Does the loop hand anything over, and if so, what?"],
        });
      });
    },
  }),
  quick({
    id: "py.generators.gap-next",
    concept: "py.generators",
    slot: "gn-yield",
    seconds: 60,
    make(rng) {
      return retry(() => {
        const name = rng.pick(NAMES);
        const [a, b, c] = rng.shuffle([2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 3);
        const fills: Fill[] = [
          { fill: "next(gen)", prints: String(b) },
          { fill: "next(gen); next(gen)", prints: String(c) },
          { fill: `gen = ${name}()`, prints: String(a) },
          { fill: "list(gen)", prints: "StopIteration" },
          { fill: "print(next(gen))", prints: `${a}\n${b}` },
          { fill: `next(${name}())`, prints: String(a) },
        ];
        const right = fills[rng.int(0, 2)];
        const program = [
          `def ${name}():`,
          `    yield ${a}`,
          `    yield ${b}`,
          `    yield ${c}`,
          "",
          `gen = ${name}()`,
          GAP,
          "print(next(gen))",
        ].join("\n");
        return gapOf(rng, program + "\n", right, fills, {
          explanation: `Each next(gen) runs the generator on to its next yield and hands that value back, so values already taken are gone; a new generator, ${name}(), starts again from the top. \`${right.fill}\` leaves ${right.prints} as the next value.`,
          hints: ["How many values has gen handed over before the last line?", `Does ${name}() make a new generator?`],
        });
      });
    },
  }),
  short({
    id: "py.generators.gap-sum",
    concept: "py.generators",
    slot: "gn-pipeline",
    seconds: 120,
    make(rng) {
      const name = rng.pick(NAMES);
      const square = rng.int(0, 1) === 1;
      const m = rng.int(2, 5);
      const n = rng.int(2, square ? 6 : 8);
      const ks = range(n);
      const total = ks.reduce((s, k) => s + (square ? k * k : k * m), 0);
      const program = [
        `def ${name}(n):`,
        "    for k in range(n):",
        `        yield ${square ? "k * k" : `k * ${m}`}`,
        "",
        `print(sum(${name}(${GAP})))`,
      ].join("\n");
      return gapNumber(
        "This program prints what is shown below. What whole number goes in the gap?",
        program + "\n",
        n,
        String(total),
        {
          explanation: `${name}(${n}) yields ${ks.map((k) => (square ? k * k : k * m)).join(", ")}, one for each k from 0 to ${n - 1}, and sum adds them as they come: ${total}.`,
          hints: [
            "Write out what the generator yields for k = 0, 1, 2, and so on.",
            "Keep adding until the total is the one printed.",
          ],
        },
      );
    },
  }),
];

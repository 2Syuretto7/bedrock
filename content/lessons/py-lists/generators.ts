import "server-only";
import { mistakes } from "@/content/algebra";
import { counted, number, output, program, quick, short, slow } from "@/content/make";
import { generated, type Generator } from "@/engine/learn/items";
import type { Rng } from "@/engine/review/random";
import { listText, type Item } from "@/lib/viz/collections";

const lines = (xs: string[]) => xs.join("\n") + "\n";

/** n different whole numbers from lo to hi, in a random order. */
function distinct(rng: Rng, n: number, lo: number, hi: number): number[] {
  const pool = Array.from({ length: hi - lo + 1 }, (_, i) => lo + i);
  return rng.shuffle(pool).slice(0, n);
}

const WORDS = ["ant", "bee", "cat", "dog", "eel", "fox", "gnu", "hen", "owl", "yak"];

/** A list as Python writes it in code: the same as it prints. */
const code = (xs: readonly Item[]) => listText(xs);

const templates: Generator[] = [
  // A list of values.
  quick({
    id: "py.lists.index",
    concept: "py.lists",
    slot: "ls-index",
    difficulty: -0.5,
    seconds: 40,
    make(rng) {
      const n = rng.int(5, 7);
      const xs = distinct(rng, n, 1, 60);
      const i = rng.int(1, n - 1);
      const j = -rng.int(1, n - 1);
      const at = (k: number) => xs[k < 0 ? k + n : k];
      const right = `${at(i)} ${at(j)}`;
      const item = output(lines([`xs = ${code(xs)}`, `print(xs[${i}], xs[${j}])`]), right, {
        explanation: `Indexes count from 0 at the front, so xs[${i}] is item number ${i + 1}, ${at(i)}. Negative indexes count from −1 at the back, so xs[${j}] is ${at(j)}.`,
        hints: ["Which item is at index 0?", "Index −1 is the last item."],
      });
      return {
        ...item,
        wrong: mistakes(right, [`${at(i - 1)} ${at(j)}`, `${at(i)} ${at(j - 1)}`, `${at(i - 1)} ${at(j - 1)}`]),
      };
    },
  }),
  quick({
    id: "py.lists.slice",
    concept: "py.lists",
    slot: "ls-slice",
    seconds: 45,
    make(rng) {
      const n = rng.int(5, 7);
      const xs = rng.shuffle(WORDS).slice(0, n);
      const form = rng.pick(["both", "stop", "start"] as const);
      const a = form === "stop" ? 0 : rng.int(1, n - 3);
      const b = form === "start" ? n : rng.int(a + 2, n - 1);
      const text = form === "both" ? `${a}:${b}` : form === "stop" ? `:${b}` : `${a}:`;
      const right = listText(xs.slice(a, b));
      const item = output(lines([`xs = ${code(xs)}`, `print(xs[${text}])`]), right, {
        explanation:
          form === "start"
            ? `xs[${text}] starts at index ${a} and runs to the end of the list.`
            : `xs[${text}] ${form === "stop" ? "starts at the front" : `starts at index ${a}`} and stops just before index ${b}, so it takes ${b - a} items. A slice of a list is a list.`,
        hints: ["Which index does the slice start at?", "Is the item at the stop index taken?"],
      });
      return {
        ...item,
        wrong: mistakes(right, [
          listText(xs.slice(a, b + 1)),
          listText(xs.slice(a + 1, b + 1)),
          listText(xs.slice(Math.max(0, a - 1), b)),
          xs.slice(a, b).join(" "),
        ]),
      };
    },
  }),
  short({
    id: "py.lists.length",
    concept: "py.lists",
    slot: "ls-ops",
    seconds: 75,
    make(rng) {
      const n = rng.int(5, 8);
      const xs = distinct(rng, n, 1, 40);
      const a = rng.int(0, 2);
      const b = rng.int(a + 1, n - 1);
      const k = rng.int(1, 3);
      const times = rng.int(2, 3);
      const ys = [...xs.slice(a, b), ...xs.slice(-k)];
      const value = ys.length * times;
      return number("What number does `n` hold after this runs?", value, {
        code: lines([`xs = ${code(xs)}`, `ys = xs[${a}:${b}] + xs[-${k}:]`, `n = len(ys * ${times})`]),
        run: { value: "n" },
        explanation: `xs[${a}:${b}] has ${counted(b - a, "item")} and xs[-${k}:] has ${k}, so ys has ${ys.length}. Repeating it ${times} times makes a list of ${value}.`,
        hints: ["How many items does each slice take?", "What does * do to the length of a list?"],
      });
    },
  }),
  slow({
    id: "py.lists.write",
    concept: "py.lists",
    slot: "ls-write",
    make(rng) {
      const xs = distinct(rng, rng.int(4, 6), 1, 50);
      const spec = rng.pick([
        {
          name: "rotate",
          ask: "returns a new list with the first item of `xs` moved to the end, so `rotate([1, 2, 3])` is `[2, 3, 1]`. The empty list gives `[]`",
          body: "return xs[1:] + xs[:1]",
          f: (v: number[]) => [...v.slice(1), ...v.slice(0, 1)],
        },
        {
          name: "every_other",
          ask: "returns a new list of every other item of `xs`, starting with the first, so `every_other([1, 2, 3, 4, 5])` is `[1, 3, 5]`",
          body: "return xs[::2]",
          f: (v: number[]) => v.filter((_, i) => i % 2 === 0),
        },
        {
          name: "backwards",
          ask: "returns a new list of the items of `xs` in reverse order, so `backwards([1, 2, 3])` is `[3, 2, 1]`",
          body: "return xs[::-1]",
          f: (v: number[]) => [...v].reverse(),
        },
      ]);
      const other = [7, 8, 9, 10, 11, 12];
      return program(
        `Define \`${spec.name}(xs)\` that ${spec.ask}. It leaves \`xs\` itself unchanged. Then print \`${spec.name}(${code(xs)})\`.`,
        {
          fileName: `${spec.name}.py`,
          starterCode: `def ${spec.name}(xs):\n    return xs\n`,
          tests: `def test_examples():\n    expect_equal(${spec.name}(${code(other)}), ${code(spec.f(other))})\n    expect_equal(${spec.name}([4]), [4])\n    expect_equal(${spec.name}([]), [])\n\n\ndef test_leaves_the_argument_alone():\n    xs = [1, 2, 3]\n    ${spec.name}(xs)\n    expect_equal(xs, [1, 2, 3])\n\n\ndef test_program():\n    expect_equal(output(), "${code(spec.f(xs))}\\n")\n`,
        },
        `def ${spec.name}(xs):\n    ${spec.body}\n\n\nprint(${spec.name}(${code(xs)}))\n`,
        ["A slice makes a new list, and never fails, even on an empty list.", "Think of start, stop and step."],
      );
    },
  }),

  // Building a list, and the built-ins for lists.
  quick({
    id: "py.list-loops.build",
    concept: "py.list-loops",
    slot: "lb-build",
    seconds: 45,
    make(rng) {
      const a = rng.int(0, 3);
      const b = a + rng.int(3, 5);
      const rule = rng.pick([
        { code: (v: string) => `${v} * ${3}`, f: (v: number) => v * 3 },
        { code: (v: string) => `${v} + 10`, f: (v: number) => v + 10 },
        { code: (v: string) => `${v} * ${v}`, f: (v: number) => v * v },
      ]);
      const values = (from: number, to: number) => Array.from({ length: to - from }, (_, i) => rule.f(from + i));
      const right = listText(values(a, b));
      const item = output(
        lines(["out = []", `for n in range(${a}, ${b}):`, `    out.append(${rule.code("n")})`, "print(out)"]),
        right,
        {
          explanation: `range(${a}, ${b}) gives ${Array.from({ length: b - a }, (_, i) => a + i).join(", ")}, and each pass appends ${rule.code("n")} for one of them to the end of the list.`,
          hints: [`Which values does range(${a}, ${b}) give?`, "Each pass adds one item to the end."],
        },
      );
      return {
        ...item,
        wrong: mistakes(right, [
          listText(values(a, b + 1)),
          listText(values(a + 1, b + 1)),
          String(rule.f(b - 1)),
          listText(values(a, b - 1)),
        ]),
      };
    },
  }),
  quick({
    id: "py.list-loops.builtins",
    concept: "py.list-loops",
    slot: "lb-builtins",
    seconds: 40,
    make(rng) {
      const xs = distinct(rng, rng.int(4, 6), 1, 30);
      const pair = rng.pick(["min max", "sum len", "max sum"] as const);
      const total = xs.reduce((s, v) => s + v, 0);
      const lo = Math.min(...xs);
      const hi = Math.max(...xs);
      const [call, right, wrong] =
        pair === "min max"
          ? ["min(xs), max(xs)", `${lo} ${hi}`, [`${hi} ${lo}`, `${xs[0]} ${xs[xs.length - 1]}`, `${lo} ${total}`]]
          : pair === "sum len"
            ? [
                "sum(xs), len(xs)",
                `${total} ${xs.length}`,
                [`${xs.length} ${total}`, `${total} ${xs.length - 1}`, `${hi} ${xs.length}`],
              ]
            : [
                "max(xs), sum(xs)",
                `${hi} ${total}`,
                [`${xs[xs.length - 1]} ${total}`, `${hi} ${total - hi}`, `${lo} ${total}`],
              ];
      const item = output(lines([`xs = ${code(xs)}`, `print(${call})`]), right, {
        explanation: `The smallest item is ${lo}, the largest ${hi}, the total ${total}, and there are ${xs.length} items.`,
        hints: ["min and max look at the values, not the positions.", "len counts the items."],
      });
      return { ...item, wrong: mistakes(right, wrong) };
    },
  }),
  short({
    id: "py.list-loops.filter",
    concept: "py.list-loops",
    slot: "lb-build",
    seconds: 75,
    make(rng) {
      const xs = distinct(rng, rng.int(5, 7), 1, 40);
      // Only a test that some items pass, so the loop has something to append.
      const test = rng.pick(
        [
          { code: `x > ${20}`, f: (v: number) => v > 20, say: "more than 20" },
          { code: "x % 2 == 1", f: (v: number) => v % 2 === 1, say: "odd" },
          { code: `x < ${15}`, f: (v: number) => v < 15, say: "less than 15" },
        ].filter((t) => xs.some(t.f)),
      );
      const kept = xs.filter(test.f);
      const total = kept.reduce((s, v) => s + v, 0);
      return output(
        lines([
          "kept = []",
          `for x in ${code(xs)}:`,
          `    if ${test.code}:`,
          "        kept.append(x)",
          "print(kept, sum(kept))",
        ]),
        `${listText(kept)} ${total}`,
        {
          explanation: `Only the items that are ${test.say} are appended, in the order the loop meets them: ${listText(kept)}, which add up to ${total}.`,
          hints: ["Which items pass the test?", "They are appended in the order they come."],
        },
      );
    },
  }),
  slow({
    id: "py.list-loops.write",
    concept: "py.list-loops",
    slot: "ls-write",
    make(rng) {
      const xs = distinct(rng, rng.int(4, 6), 1, 20);
      const limit = rng.int(5, 15);
      const spec = rng.pick([
        {
          name: "count_above",
          params: "xs, limit",
          ask: "returns how many items of `xs` are greater than `limit`",
          call: `count_above(${code(xs)}, ${limit})`,
          value: String(xs.filter((v) => v > limit).length),
          tests: `expect_equal(count_above([5, 12, 7, 20], 6), 3)\n    expect_equal(count_above([1, 2], 5), 0)\n    expect_equal(count_above([], 0), 0)`,
          body: "count = 0\n    for x in xs:\n        if x > limit:\n            count = count + 1\n    return count",
          start: "count = 0\n    return count",
        },
        {
          name: "running_totals",
          params: "xs",
          ask: "returns a new list whose items are the running totals of `xs`: the first item, then the first two added, and so on, so `running_totals([3, 1, 2])` is `[3, 4, 6]`",
          call: `running_totals(${code(xs)})`,
          value: listText(xs.map((_, i) => xs.slice(0, i + 1).reduce((s, v) => s + v, 0))),
          tests: `expect_equal(running_totals([5, 5, 5]), [5, 10, 15])\n    expect_equal(running_totals([2, -2, 7]), [2, 0, 7])\n    expect_equal(running_totals([]), [])`,
          body: "totals = []\n    total = 0\n    for x in xs:\n        total = total + x\n        totals.append(total)\n    return totals",
          start: "totals = []\n    return totals",
        },
        {
          name: "doubled",
          params: "xs",
          ask: "returns a new list with every item of `xs` doubled, leaving `xs` itself unchanged",
          call: `doubled(${code(xs)})`,
          value: listText(xs.map((v) => v * 2)),
          tests: `expect_equal(doubled([1, 2, 3]), [2, 4, 6])\n    expect_equal(doubled([0, -4]), [0, -8])\n    expect_equal(doubled([]), [])`,
          body: "out = []\n    for x in xs:\n        out.append(2 * x)\n    return out",
          start: "out = []\n    return out",
        },
      ]);
      return program(
        `Define \`${spec.name}(${spec.params})\` that ${spec.ask}. Then print \`${spec.call}\`.`,
        {
          fileName: `${spec.name}.py`,
          starterCode: `def ${spec.name}(${spec.params}):\n    ${spec.start}\n`,
          tests: `def test_examples():\n    ${spec.tests}\n\n\ndef test_program():\n    expect_equal(output(), "${spec.value}\\n")\n`,
        },
        `def ${spec.name}(${spec.params}):\n    ${spec.body}\n\n\nprint(${spec.call})\n`,
        [
          "Start with what you would return for an empty list.",
          "Loop over xs, and update what you return on each pass.",
        ],
      );
    },
  }),
];

export const generators = generated(templates);

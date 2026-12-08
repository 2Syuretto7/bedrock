import "server-only";
import { mistakes } from "@/content/algebra";
import { number, output, program, quick, short, slow } from "@/content/make";
import { generated, type Generator } from "@/engine/learn/items";
import type { Rng } from "@/engine/review/random";
import { itemRepr, listText, type Item } from "@/lib/viz/collections";
import { strRepr } from "@/lib/viz/python";
import { reading } from "./reading";

const lines = (xs: string[]) => xs.join("\n") + "\n";

/** n different whole numbers from lo to hi, in a random order. */
function distinct(rng: Rng, n: number, lo: number, hi: number): number[] {
  const pool = Array.from({ length: hi - lo + 1 }, (_, i) => lo + i);
  return rng.shuffle(pool).slice(0, n);
}

/** A tuple as Python prints it: (1, 'a'), or (5,) with one item. */
const tupleText = (xs: readonly Item[]) =>
  xs.length === 1 ? `(${itemRepr(xs[0])},)` : `(${xs.map(itemRepr).join(", ")})`;

/** A table of whole numbers as Python prints it. */
const gridText = (g: readonly (readonly number[])[]) => `[${g.map((row) => listText(row)).join(", ")}]`;

const sum = (xs: readonly number[]) => xs.reduce((s, v) => s + v, 0);

const WORDS = ["ox", "cat", "emu", "yak", "owl", "bee", "gnu", "eel", "hen", "fox"];
const NAMES = ["Asha", "Ravi", "Meera", "Kabir", "Isha", "Arjun", "Diya", "Rohan"];

function grid(rng: Rng, rows: number, cols: number): number[][] {
  const values = distinct(rng, rows * cols, 0, 40);
  return Array.from({ length: rows }, (_, r) => values.slice(r * cols, (r + 1) * cols));
}

const templates: Generator[] = [
  // Tuples.
  quick({
    id: "py.tuples.unpack",
    concept: "py.tuples",
    slot: "tp-unpack",
    seconds: 40,
    make(rng) {
      const [x, y, z] = distinct(rng, 3, 1, 20);
      const kind = rng.pick(["rotate", "swap", "update"] as const);
      if (kind === "update") {
        const right = `${y} ${x + y}`;
        const item = output(lines([`a, b = ${x}, ${y}`, "a, b = b, a + b", "print(a, b)"]), right, {
          explanation: `The right side is worked out first with the old values, as (${y}, ${x} + ${y}), and only then given to a and b.`,
          hints: ["Work out the whole right side before changing any name.", "It uses the old a and b."],
        });
        return { ...item, wrong: mistakes(right, [`${y} ${2 * y}`, `${y} ${x}`, `${x + y} ${y}`, `${x} ${y}`]) };
      }
      if (kind === "swap") {
        const right = `${z} ${y} ${x}`;
        const item = output(lines([`a, b, c = ${x}, ${y}, ${z}`, "a, c = c, a", "print(a, b, c)"]), right, {
          explanation: `a, c = c, a makes the tuple (${z}, ${x}) from the old values first, then gives ${z} to a and ${x} to c. b is untouched.`,
          hints: ["Work out the right side first.", "Which names change?"],
        });
        return {
          ...item,
          wrong: mistakes(right, [`${z} ${y} ${z}`, `${x} ${y} ${z}`, `${x} ${y} ${x}`, `${y} ${x} ${z}`]),
        };
      }
      const right = `${y} ${z} ${x}`;
      const item = output(
        lines([`t = (${x}, ${y}, ${z})`, "a, b, c = t", "a, b, c = b, c, a", "print(a, b, c)"]),
        right,
        {
          explanation: `t unpacks into a = ${x}, b = ${y}, c = ${z}. The next line makes (${y}, ${z}, ${x}) from those values first, then unpacks it again.`,
          hints: ["Write down a, b and c after the second line.", "Then work out the whole right side of the third."],
        },
      );
      return {
        ...item,
        wrong: mistakes(right, [`${z} ${x} ${y}`, `${x} ${y} ${z}`, `${y} ${z} ${y}`, `${z} ${y} ${x}`]),
      };
    },
  }),
  quick({
    id: "py.tuples.pairs",
    concept: "py.tuples",
    slot: "tp-pairs",
    seconds: 45,
    make(rng) {
      const kind = rng.pick(["enumerate", "zip-sum", "zip-list"] as const);
      if (kind === "enumerate") {
        const words = rng.shuffle(WORDS).slice(0, rng.int(4, 5));
        const start = rng.int(0, 2);
        const kept = words.map((w, i) => [i, w] as const).filter(([i]) => i >= start && i % 2 === 0);
        const right = kept.map(([i, w]) => `${i} ${w}`).join("\n");
        const item = output(
          lines([
            `words = ${listText(words)}`,
            "for i, w in enumerate(words):",
            `    if i % 2 == 0 and i >= ${start}:`,
            "        print(i, w)",
          ]),
          right,
          {
            explanation: `enumerate pairs each word with its index from 0, and the test keeps the even indexes from ${start} on: ${kept.map(([i]) => i).join(", ")}.`,
            hints: ["Which index does enumerate give the first word?", "Which indexes pass the test?"],
          },
        );
        const oneUp = words.map((w, i) => [i + 1, w] as const).filter(([i]) => i >= start && i % 2 === 0);
        return {
          ...item,
          wrong: mistakes(
            right,
            [
              oneUp.map(([i, w]) => `${i} ${w}`).join("\n"),
              kept.map(([i, w]) => `${w} ${i}`).join("\n"),
              words
                .map((w, i) => [i, w] as const)
                .filter(([i]) => i >= start && i % 2 === 1)
                .map(([i, w]) => `${i} ${w}`)
                .join("\n"),
              kept.map(([, w]) => w).join("\n"),
            ].filter((w) => w !== ""),
          ),
        };
      }
      const xs = distinct(rng, rng.int(3, 4), 1, 20);
      // Never the same length, so zip always has a shorter list to stop at.
      const ys = distinct(rng, rng.pick([2, 3, 4, 5].filter((k) => k !== xs.length)), 1, 20);
      const n = Math.min(xs.length, ys.length);
      if (kind === "zip-sum") {
        const right = listText(xs.slice(0, n).map((x, i) => x + ys[i]));
        const item = output(
          lines([`xs = ${listText(xs)}`, `ys = ${listText(ys)}`, "print([a + b for a, b in zip(xs, ys)])"]),
          right,
          {
            explanation: `zip pairs the items in step and stops at the end of the shorter list, so there are ${n} pairs, and each pair is added.`,
            hints: ["How many pairs does zip make?", "Add the two items of each pair."],
          },
        );
        return {
          ...item,
          wrong: mistakes(right, [
            listText([...xs.slice(0, n).map((x, i) => x + ys[i]), ...(xs.length > n ? xs.slice(n) : ys.slice(n))]),
            String(sum(xs.slice(0, n)) + sum(ys.slice(0, n))),
            listText([...xs, ...ys]),
            listText(xs.slice(0, n).map((x, i) => x * ys[i])),
          ]),
        };
      }
      const letters = "abcdefg".slice(0, ys.length);
      const right = `[${xs
        .slice(0, Math.min(xs.length, letters.length))
        .map((x, i) => tupleText([x, letters[i]]))
        .join(", ")}]`;
      const m = Math.min(xs.length, letters.length);
      const item = output(lines([`print(list(zip(${listText(xs)}, ${strRepr(letters)})))`]), right, {
        explanation: `zip pairs a number with a character, in step, and stops after ${m} pair${m === 1 ? "" : "s"}, at the end of the shorter.`,
        hints: ["What does zip make of the first item of each?", "What happens when one runs out?"],
      });
      return {
        ...item,
        wrong: mistakes(right, [
          `[${xs
            .slice(0, m)
            .flatMap((x, i) => [String(x), strRepr(letters[i])])
            .join(", ")}]`,
          `[${tupleText(xs)}, ${tupleText([...letters])}]`,
          `[${xs.map((x, i) => tupleText([x, letters[i] ?? ""])).join(", ")}]`,
          `[${xs
            .slice(0, m)
            .map((x, i) => tupleText([letters[i], x]))
            .join(", ")}]`,
        ]),
      };
    },
  }),
  short({
    id: "py.tuples.return",
    concept: "py.tuples",
    slot: "tp-unpack",
    seconds: 75,
    make(rng) {
      const xs = distinct(rng, rng.int(3, 5), 1, 30);
      const kind = rng.pick(["spread", "split", "divide"] as const);
      if (kind === "divide") {
        const a = rng.int(20, 99);
        const b = rng.int(3, 9);
        const value = (a % b) * 100 + Math.floor(a / b);
        return number("What number does `n` hold after this runs?", value, {
          code: lines([
            "def divide(a, b):",
            "    return a // b, a % b",
            "",
            `q, r = divide(${a}, ${b})`,
            "n = r * 100 + q",
          ]),
          run: { value: "n" },
          explanation: `divide returns (${Math.floor(a / b)}, ${a % b}), unpacked into q = ${Math.floor(a / b)} and r = ${a % b}. So n = ${a % b} × 100 + ${Math.floor(a / b)} = ${value}.`,
          hints: ["What tuple does divide return?", "Which name gets which value?"],
        });
      }
      if (kind === "split") {
        const k = rng.int(1, xs.length - 1);
        const value = sum(xs.slice(0, k)) - sum(xs.slice(k));
        return number("What number does `n` hold after this runs?", value, {
          code: lines([
            "def halves(xs, k):",
            "    return xs[:k], xs[k:]",
            "",
            `front, back = halves(${listText(xs)}, ${k})`,
            "n = sum(front) - sum(back)",
          ]),
          run: { value: "n" },
          explanation: `halves returns two lists, ${listText(xs.slice(0, k))} and ${listText(xs.slice(k))}, which add up to ${sum(xs.slice(0, k))} and ${sum(xs.slice(k))}. So n = ${value}.`,
          hints: ["What two lists does halves return?", "front gets the first, back the second."],
        });
      }
      const lo = Math.min(...xs);
      const hi = Math.max(...xs);
      return number("What number does `n` hold after this runs?", hi * 10 - lo, {
        code: lines([
          "def spread(values):",
          "    return min(values), max(values)",
          "",
          `low, high = spread(${listText(xs)})`,
          "n = high * 10 - low",
        ]),
        run: { value: "n" },
        explanation: `spread returns (${lo}, ${hi}), so low = ${lo} and high = ${hi}, and n = ${hi} × 10 − ${lo} = ${hi * 10 - lo}.`,
        hints: ["What tuple does spread return?", "Which name gets the smaller value?"],
      });
    },
  }),
  slow({
    id: "py.tuples.write",
    concept: "py.tuples",
    slot: "tp-write",
    make(rng) {
      const a = rng.int(20, 99);
      const b = rng.int(3, 9);
      const xs = distinct(rng, rng.int(3, 5), 1, 50);
      const pairs = NAMES.slice(0, 3).map((n, i) => [n, xs[i]] as const);
      const spec = rng.pick([
        {
          name: "divide",
          params: "a, b",
          ask: "returns a tuple of the whole number of times `b` goes into `a` and the remainder, so `divide(17, 5)` is `(3, 2)`",
          call: `divide(${a}, ${b})`,
          printed: tupleText([Math.floor(a / b), a % b]),
          tests: `expect_equal(divide(17, 5), (3, 2))\n    expect_equal(divide(10, 2), (5, 0))\n    expect_equal(divide(3, 7), (0, 3))`,
          body: "return a // b, a % b",
          start: "return 0",
        },
        {
          name: "ends",
          params: "xs",
          ask: "returns a tuple of the first and last items of the list `xs`, or `(None, None)` when `xs` is empty",
          call: `ends(${listText(xs)})`,
          printed: tupleText([xs[0], xs[xs.length - 1]]),
          tests: `expect_equal(ends([4, 5, 6]), (4, 6))\n    expect_equal(ends([9]), (9, 9))\n    expect_equal(ends([]), (None, None))`,
          body: "if len(xs) == 0:\n        return None, None\n    return xs[0], xs[-1]",
          start: "return xs",
        },
        {
          name: "flipped",
          params: "pairs",
          ask: "returns a new list with the two values of each pair in the list `pairs` swapped, so `flipped([(1, 2)])` is `[(2, 1)]`",
          call: `flipped(${`[${pairs.map(([n, v]) => tupleText([n, v])).join(", ")}]`})`,
          printed: `[${pairs.map(([n, v]) => tupleText([v, n])).join(", ")}]`,
          tests: `expect_equal(flipped([(1, 2)]), [(2, 1)])\n    expect_equal(flipped([("a", 1), ("b", 2)]), [(1, "a"), (2, "b")])\n    expect_equal(flipped([]), [])`,
          body: "return [(second, first) for first, second in pairs]",
          start: "return pairs",
        },
      ]);
      return program(
        `Define \`${spec.name}(${spec.params})\` that ${spec.ask}. Then print \`${spec.call}\`.`,
        {
          fileName: `${spec.name}.py`,
          starterCode: `def ${spec.name}(${spec.params}):\n    ${spec.start}\n`,
          tests: `def test_examples():\n    ${spec.tests}\n\n\ndef test_program():\n    expect_equal(output(), ${strRepr(spec.printed + "\n")})\n`,
        },
        `def ${spec.name}(${spec.params}):\n    ${spec.body}\n\n\nprint(${spec.call})\n`,
        [
          "Return several values with commas between them: they come back as one tuple.",
          "Unpack a pair into two names to swap or use them.",
        ],
      );
    },
  }),

  // Nested data.
  quick({
    id: "py.nested.index",
    concept: "py.nested",
    slot: "ns-index",
    difficulty: -0.5,
    seconds: 40,
    make(rng) {
      const rows = rng.int(2, 3);
      const cols = rng.int(3, 4);
      const g = grid(rng, rows, cols);
      const r = rng.int(0, rows - 1);
      const c = rng.int(0, cols - 1);
      const s = rng.int(0, rows - 1);
      const right = `${g[r][c]} ${g[s][cols - 1]}`;
      const item = output(lines([`grid = ${gridText(g)}`, `print(grid[${r}][${c}], grid[${s}][-1])`]), right, {
        explanation: `grid[${r}] is row ${r}, ${listText(g[r])}, and its item ${c} is ${g[r][c]}. grid[${s}] is ${listText(g[s])}, and its last item is ${g[s][cols - 1]}.`,
        hints: ["The first index picks a row.", "The second index picks an item of that row."],
      });
      const swap = c < rows && r < cols ? g[c][r] : g[rows - 1 - r][c];
      return {
        ...item,
        wrong: mistakes(right, [
          `${swap} ${g[s][cols - 1]}`,
          `${g[r][c]} ${g[rows - 1][s]}`,
          `${g[r][(c + 1) % cols]} ${g[s][cols - 1]}`,
          `${g[r][c]} ${g[s][0]}`,
        ]),
      };
    },
  }),
  quick({
    id: "py.nested.rows",
    concept: "py.nested",
    slot: "ns-index",
    seconds: 45,
    make(rng) {
      const rows = rng.int(2, 4);
      const cols = rng.int(2, 3);
      const g = grid(rng, rows, cols);
      const kind = rng.pick(["column", "sums", "maxes"] as const);
      const c = rng.int(0, cols - 1);
      const [code, value, say] =
        kind === "column"
          ? [
              `[row[${c}] for row in grid]`,
              g.map((row) => row[c]),
              `item ${c} from each row, which gathers column ${c}`,
            ]
          : kind === "sums"
            ? ["[sum(row) for row in grid]", g.map(sum), "the sum of each row"]
            : ["[max(row) for row in grid]", g.map((row) => Math.max(...row)), "the largest item of each row"];
      const right = listText(value);
      const item = output(lines([`grid = ${gridText(g)}`, `print(${code})`]), right, {
        explanation: `On each pass, row is one of the inner lists, and the comprehension takes ${say}: ${right}.`,
        hints: ["What is row on each pass?", "There is one item in the new list for each row."],
      });
      return {
        ...item,
        wrong: mistakes(right, [
          listText(g[Math.min(c, rows - 1)]),
          listText(Array.from({ length: cols }, (_, j) => sum(g.map((row) => row[j])))),
          listText(g.map((row) => row[(c + 1) % cols])),
          String(sum(value)),
          listText(g.map((row) => row[0])),
        ]),
      };
    },
  }),
  short({
    id: "py.nested.records",
    concept: "py.nested",
    slot: "ns-records",
    seconds: 80,
    make(rng) {
      const names = rng.shuffle(NAMES).slice(0, rng.int(3, 4));
      const scores = distinct(rng, names.length, 40, 99);
      const limit = rng.pick([...scores].sort((a, b) => a - b).slice(1, -1));
      const kind = rng.pick(["count", "sum"] as const);
      const recs = names.map((n, i) => `    {"name": "${n}", "score": ${scores[i]}},`);
      const kept = scores.filter((s) => s >= limit);
      const value = kind === "count" ? kept.length : sum(kept);
      return number("What number does `n` hold after this runs?", value, {
        code: lines([
          "records = [",
          ...recs,
          "]",
          kind === "count"
            ? `n = len([r for r in records if r["score"] >= ${limit}])`
            : `n = sum([r["score"] for r in records if r["score"] >= ${limit}])`,
        ]),
        run: { value: "n" },
        explanation: `Each r is one record, a dictionary. The scores of ${limit} or more are ${kept.join(", ")}, so ${kind === "count" ? `there are ${value} of them` : `they add up to ${value}`}.`,
        hints: ["What is r on each pass?", `Which records have a score of ${limit} or more?`],
      });
    },
  }),
  slow({
    id: "py.nested.write",
    concept: "py.nested",
    slot: "tp-write",
    make(rng) {
      const g = grid(rng, rng.int(2, 3), rng.int(2, 3));
      const rows = rng.int(2, 4);
      const cols = rng.int(2, 4);
      const fill = rng.int(0, 9);
      const spec = rng.pick([
        {
          name: "row_sums",
          params: "grid",
          ask: "returns a list of the sums of the rows of the list of lists `grid`, so `row_sums([[1, 2], [3, 4]])` is `[3, 7]`",
          call: `row_sums(${gridText(g)})`,
          printed: listText(g.map(sum)),
          tests: `expect_equal(row_sums([[1, 2], [3, 4]]), [3, 7])\n    expect_equal(row_sums([[5], [], [1, 1, 1]]), [5, 0, 3])\n    expect_equal(row_sums([]), [])`,
          body: "return [sum(row) for row in grid]",
          start: "return []",
        },
        {
          name: "make_grid",
          params: "rows, cols, value",
          ask: "returns a new list of `rows` lists, each holding `cols` copies of `value`. Every row must be a list of its own, so that changing one row leaves the others alone",
          call: `make_grid(${rows}, ${cols}, ${fill})`,
          printed: gridText(Array.from({ length: rows }, () => Array(cols).fill(fill))),
          tests: `expect_equal(make_grid(2, 3, 0), [[0, 0, 0], [0, 0, 0]])\n    expect_equal(make_grid(0, 4, 1), [])\n    g = make_grid(2, 2, 7)\n    g[0][0] = 1\n    expect_equal(g, [[1, 7], [7, 7]])`,
          body: "return [[value] * cols for _ in range(rows)]",
          start: "return [[value] * cols] * rows",
        },
        {
          name: "transpose",
          params: "grid",
          ask: "returns a new list of lists whose rows are the columns of `grid`, a list of rows all the same length, so `transpose([[1, 2, 3], [4, 5, 6]])` is `[[1, 4], [2, 5], [3, 6]]`",
          call: `transpose(${gridText(g)})`,
          printed: gridText(g[0].map((_, j) => g.map((row) => row[j]))),
          tests: `expect_equal(transpose([[1, 2, 3], [4, 5, 6]]), [[1, 4], [2, 5], [3, 6]])\n    expect_equal(transpose([[7]]), [[7]])`,
          body: "return [[row[c] for row in grid] for c in range(len(grid[0]))]",
          start: "return grid",
        },
      ]);
      return program(
        `Define \`${spec.name}(${spec.params})\` that ${spec.ask}. Then print \`${spec.call}\`.`,
        {
          fileName: `${spec.name}.py`,
          starterCode: `def ${spec.name}(${spec.params}):\n    ${spec.start}\n`,
          tests: `def test_examples():\n    ${spec.tests}\n\n\ndef test_program():\n    expect_equal(output(), ${strRepr(spec.printed + "\n")})\n`,
        },
        `def ${spec.name}(${spec.params}):\n    ${spec.body}\n\n\nprint(${spec.call})\n`,
        [
          "Build the new list row by row, with a loop or a comprehension.",
          "A comprehension can hold another comprehension.",
        ],
      );
    },
  }),
];

export const generators = generated([...templates, ...reading]);

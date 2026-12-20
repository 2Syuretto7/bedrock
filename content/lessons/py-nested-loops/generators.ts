import "server-only";
import { number, output, program, quick, short, slow, withTries } from "@/content/make";
import { generated, type Generator } from "@/engine/learn/items";

const lines = (xs: string[]) => xs.join("\n") + "\n";
const call = (start: number, stop: number) => (start === 0 ? `range(${stop})` : `range(${start}, ${stop})`);

/** The inner ranges a triangle of passes can use, with how many passes each gives for outer value i of n. */
const TRIANGLES = [
  { inner: "range(i)", passes: (i: number) => i },
  { inner: "range(i + 1)", passes: (i: number) => i + 1 },
  { inner: "range(i, n)", passes: (i: number, n: number) => n - i },
  { inner: "range(i + 1, n)", passes: (i: number, n: number) => n - i - 1 },
] as const;

const templates: Generator[] = [
  // Loops inside loops.
  quick({
    id: "py.nested-loops.pairs",
    concept: "py.nested-loops",
    slot: "nl-pairs",
    difficulty: -0.5,
    make(rng) {
      const [outer, inner] = rng.pick([
        ["i", "j"],
        ["a", "b"],
        ["row", "col"],
        ["x", "y"],
      ]);
      const p = rng.int(0, 3);
      const q = rng.int(0, 3);
      const a = rng.int(2, 3);
      const b = rng.int(2, 3);
      const out: string[] = [];
      for (let i = p; i < p + a; i++) for (let j = q; j < q + b; j++) out.push(`${i} ${j}`);
      return output(
        lines([
          `for ${outer} in ${call(p, p + a)}:`,
          `    for ${inner} in ${call(q, q + b)}:`,
          `        print(${outer}, ${inner})`,
        ]),
        out.join("\n"),
        {
          explanation: `For each value of ${outer}, the inner loop runs all the way through its ${b} values of ${inner} before ${outer} moves on. So ${inner} changes fastest, and there are ${a} × ${b} = ${a * b} lines.`,
          hints: ["Which loop finishes its values first?", `Write out the lines for the first value of ${outer}.`],
        },
      );
    },
  }),
  quick({
    id: "py.nested-loops.triangle",
    concept: "py.nested-loops",
    slot: "nl-rows",
    make(rng) {
      const n = rng.int(2, 5);
      const ch = rng.pick(["*", "#", "+", "o", "x"]);
      const down = rng.next() < 0.5;
      const rows = down ? Array.from({ length: n }, (_, k) => n - k) : Array.from({ length: n }, (_, k) => k + 1);
      return output(
        lines([
          `for row in ${down ? `range(${n}, 0, -1)` : `range(1, ${n + 1})`}:`,
          '    line = ""',
          "    for col in range(row):",
          `        line = line + "${ch}"`,
          "    print(line)",
        ]),
        rows.map((r) => ch.repeat(r)).join("\n"),
        {
          explanation: `row takes the values ${rows.join(", ")}. For each, line starts empty and the inner loop adds one ${ch} per value of range(row), so each line has row copies of ${ch}.`,
          hints: ["What values does row take, and in what order?", "line starts empty on every row."],
        },
      );
    },
  }),
  quick({
    id: "py.nested-loops.total",
    concept: "py.nested-loops",
    slot: "nl-pairs",
    seconds: 50,
    make(rng) {
      const a = rng.int(2, 5);
      const b = rng.int(2, 5);
      const op = rng.pick([
        { code: "i * j", f: (i: number, j: number) => i * j },
        { code: "i + j", f: (i: number, j: number) => i + j },
        { code: "1", f: () => 1 },
      ]);
      let total = 0;
      for (let i = 1; i <= a; i++) for (let j = 1; j <= b; j++) total += op.f(i, j);
      return output(
        lines([
          "total = 0",
          `for i in range(1, ${a + 1}):`,
          `    for j in range(1, ${b + 1}):`,
          `        total = total + ${op.code}`,
          "print(total)",
        ]),
        String(total),
        {
          explanation: `total is set once, before both loops, so it keeps every addition. The inner body runs for each of the ${a} × ${b} pairs (i, j), adding ${op.code} each time, which comes to ${total}.`,
          hints: ["How many pairs (i, j) are there?", `Work out ${op.code} for each row of i and add them up.`],
        },
      );
    },
  }),
  short({
    id: "py.nested-loops.inner-break",
    seconds: 210,
    concept: "py.nested-loops",
    slot: "nl-break",
    make(rng) {
      const a = rng.int(3, 4);
      const b = rng.int(3, 5);
      const rule = rng.pick([
        { test: "j == i", stops: (i: number, j: number) => j === i },
        { test: "j > i", stops: (i: number, j: number) => j > i },
        { test: "i + j == " + (a - 1), stops: (i: number, j: number) => i + j === a - 1 },
        { test: "j * i > 2", stops: (i: number, j: number) => j * i > 2 },
      ]);
      const after = rng.pick(["done", "end"]);
      const out: string[] = [];
      for (let i = 0; i < a; i++) {
        for (let j = 0; j < b; j++) {
          if (rule.stops(i, j)) break;
          out.push(`${i} ${j}`);
        }
      }
      out.push(after);
      return output(
        lines([
          `for i in range(${a}):`,
          `    for j in range(${b}):`,
          `        if ${rule.test}:`,
          "            break",
          "        print(i, j)",
          `print("${after}")`,
        ]),
        out.join("\n"),
        {
          explanation: `break ends only the inner loop, so each value of i still gets its turn. For each i, the pairs print until the first j with ${rule.test}, and then the outer loop moves on to the next i. ${after} prints once, after both loops.`,
          hints: ["Which loop does break end?", `Work through i = 0, 1, … in turn, stopping j where ${rule.test}.`],
        },
      );
    },
  }),
  slow({
    id: "py.nested-loops.write-dice",
    concept: "py.nested-loops",
    slot: "nl-write",
    make(rng) {
      const sides = rng.pick([4, 6, 8]);
      const target = rng.int(3, 2 * sides - 1);
      const waysTo = (faces: number, sum: number) => {
        let count = 0;
        for (let f = 1; f <= faces; f++) for (let s = 1; s <= faces; s++) if (f + s === sum) count++;
        return count;
      };
      const ways = waysTo(sides, target);
      return program(
        `Two dice each show 1 to \`sides\`. With two nested loops, set \`ways\` to how many of the pairs (first, second) add up to \`target\`. Then print \`Ways to make ${target}: ${ways}\` from it.`,
        {
          fileName: "dice.py",
          starterCode: `sides = ${sides}\ntarget = ${target}\n`,
          tests: withTries(
            `def test_values_unchanged():\n    expect_equal((sides, target), (${sides}, ${target}))\n\n\ndef test_ways():\n    expect_equal(ways, ${ways})\n\n\ndef test_line():\n    expect_equal(output(), "Ways to make ${target}: ${ways}\\n")\n`,
            [
              [6, 7],
              [sides, 2],
              [sides, 2 * sides],
              [10, 11],
              [4, 9],
            ].map(([faces, sum]) => ({
              set: { sides: `${faces}`, target: `${sum}` },
              names: { ways: `${waysTo(faces, sum)}` },
              prints: `Ways to make ${sum}: ${waysTo(faces, sum)}\n`,
            })),
          ),
        },
        `sides = ${sides}\ntarget = ${target}\nways = 0\nfor first in range(1, sides + 1):\n    for second in range(1, sides + 1):\n        if first + second == target:\n            ways = ways + 1\nprint(f"Ways to make {target}: {ways}")\n`,
        ["Each die runs over range(1, sides + 1).", "Count with an accumulator set before both loops."],
      );
    },
  }),
  slow({
    id: "py.nested-loops.write-table",
    concept: "py.nested-loops",
    slot: "nl-write",
    make(rng) {
      const rows = rng.int(2, 5);
      const cols = rng.int(2, 5);
      const sep = rng.pick([" ", ",", "-"]);
      const want = Array.from({ length: rows }, (_, r) =>
        Array.from({ length: cols }, (_, c) => String((r + 1) * (c + 1))).join(sep),
      );
      return program(
        `Print a times table with \`rows\` lines. Line r (counting from 1) holds r × 1, r × 2, … up to r × \`cols\`, joined by \`"${sep}"\`, such as \`${want[want.length - 1]}\` for the last line here. Build each line with an inner loop.`,
        {
          fileName: "table.py",
          starterCode: `rows = ${rows}\ncols = ${cols}\n`,
          tests: withTries(
            `def test_sizes_unchanged():\n    expect_equal((rows, cols), (${rows}, ${cols}))\n\n\ndef test_lines():\n    expect_equal(output(), "${want.join("\\n")}\\n")\n`,
            [
              [1, 1],
              [cols + 1, rows + 2],
              [3, 7],
            ].map(([r, c]) => ({
              set: { rows: `${r}`, cols: `${c}` },
              prints: Array.from(
                { length: r },
                (_, i) => Array.from({ length: c }, (_, j) => String((i + 1) * (j + 1))).join(sep) + "\n",
              ).join(""),
            })),
          ),
        },
        `rows = ${rows}\ncols = ${cols}\nfor r in range(1, rows + 1):\n    line = ""\n    for c in range(1, cols + 1):\n        if c > 1:\n            line = line + "${sep}"\n        line = line + str(r * c)\n    print(line)\n`,
        [
          "The outer loop makes the lines and the inner loop fills each one.",
          `Add "${sep}" before every number except the first on its line.`,
        ],
      );
    },
  }),

  // Counting passes.
  quick({
    id: "py.loop-counting.rect",
    concept: "py.loop-counting",
    slot: "nl-count",
    difficulty: -0.5,
    seconds: 40,
    make(rng) {
      const p = rng.int(0, 3);
      const a = rng.int(2, 9);
      const q = rng.int(0, 3);
      const b = rng.int(2, 9);
      const passes = a * b;
      const item = number("How many lines does this program print?", passes, {
        code: lines([`for i in ${call(p, p + a)}:`, `    for j in ${call(q, q + b)}:`, "        print(i + j)"]),
        run: "lines",
        explanation: `The outer range gives ${a} numbers and the inner one ${b}, and the inner loop runs in full on every outer pass, so the print runs ${a} × ${b} = ${passes} times.`,
        hints: ["How many numbers does each range give?", "Passes of nested loops multiply."],
      });
      return {
        ...item,
        wrong: [...new Set([String(a + b), String((p + a) * (q + b)), String((a + 1) * (b + 1))])].filter(
          (w) => w !== String(passes),
        ),
      };
    },
  }),
  quick({
    id: "py.loop-counting.single",
    concept: "py.loop-counting",
    slot: "nl-count",
    seconds: 40,
    make(rng) {
      const step = rng.int(2, 6);
      const start = rng.int(0, 9);
      const stop = start + rng.int(10, 40);
      const count = Math.ceil((stop - start) / step);
      const item = number("How many lines does this program print?", count, {
        code: lines([`for k in range(${start}, ${stop}, ${step}):`, "    print(k)"]),
        run: "lines",
        explanation: `The range starts at ${start} and goes up in steps of ${step}, stopping before ${stop}. That gives ${count} numbers, the last being ${start + (count - 1) * step}.`,
        hints: [
          "Which is the last number the range gives below the stop?",
          "Count the steps from the start to it, then add one.",
        ],
      });
      return {
        ...item,
        wrong: [...new Set([String(count + 1), String(count - 1), String(stop - start)])].filter(
          (w) => w !== String(count) && w !== "0",
        ),
      };
    },
  }),
  short({
    id: "py.loop-counting.triangle",
    seconds: 105,
    concept: "py.loop-counting",
    slot: "nl-triangle",
    make(rng) {
      const n = rng.int(4, 12);
      const t = rng.pick(TRIANGLES);
      let passes = 0;
      for (let i = 0; i < n; i++) passes += Math.max(0, t.passes(i, n));
      return number("How many lines does this program print?", passes, {
        code: lines([`n = ${n}`, "for i in range(n):", `    for j in ${t.inner}:`, "        print(i, j)"]),
        run: "lines",
        explanation: `The inner loop runs a different number of times on each pass of the outer one. Adding them for i from 0 to ${n - 1} gives ${passes}, which is about half of ${n} × ${n}.`,
        hints: [
          "How many times does the inner loop run when i is 0? When i is the last value?",
          "The counts go up or down by one each row. Add them.",
        ],
      });
    },
  }),
  short({
    id: "py.loop-counting.halving",
    seconds: 120,
    concept: "py.loop-counting",
    slot: "nl-count",
    make(rng) {
      const d = rng.pick([2, 3, 10]);
      const start = rng.int(50, 5000);
      let n = start;
      let steps = 0;
      while (n > 1) {
        n = Math.floor(n / d);
        steps++;
      }
      return number("What number does `steps` hold after this runs?", steps, {
        code: lines([`n = ${start}`, "steps = 0", "while n > 1:", `    n = n // ${d}`, "    steps = steps + 1"]),
        run: { value: "steps" },
        explanation: `Each pass divides n by ${d}, dropping any remainder, and the loop ends once n is 1 or less. From ${start} that takes ${steps} passes. Dividing shrinks a number fast, so even a large start needs only a few passes.`,
        hints: [`Divide by ${d}, dropping the remainder, until you reach 1 or less.`, "Count the divisions."],
      });
    },
  }),
  slow({
    id: "py.loop-counting.write-pairs",
    concept: "py.loop-counting",
    slot: "nl-write",
    make(rng) {
      const n = rng.int(4, 30);
      const [things, pairsOf] = rng.pick([
        ["items", "pairs"],
        ["teams", "matches"],
        ["people", "handshakes"],
        ["towns", "roads"],
      ]);
      const pairs = (n * (n - 1)) / 2;
      return program(
        `Every two of \`n\` ${things} meet once. With \`for i in range(n):\` and an inner loop, visit every pair (i, j) with i < j once, counting them in \`pairs\` with an accumulator. Then print \`${n} ${things} make ${pairs} ${pairsOf}\`.`,
        {
          fileName: "pairs.py",
          starterCode: `n = ${n}\n`,
          tests: withTries(
            `def test_n_unchanged():\n    expect_equal(n, ${n})\n\n\ndef test_pairs():\n    expect_equal(pairs, ${pairs})\n\n\ndef test_line():\n    expect_equal(output(), "${n} ${things} make ${pairs} ${pairsOf}\\n")\n`,
            [0, 1, 2, n + rng.int(1, 20)].map((m) => ({
              set: { n: `${m}` },
              names: { pairs: `${(m * (m - 1)) / 2}` },
              prints: `${m} ${things} make ${(m * (m - 1)) / 2} ${pairsOf}\n`,
            })),
          ),
        },
        `n = ${n}\npairs = 0\nfor i in range(n):\n    for j in range(i + 1, n):\n        pairs = pairs + 1\nprint(f"{n} ${things} make {pairs} ${pairsOf}")\n`,
        [
          "For each i, j only needs the numbers after it: range(i + 1, n).",
          "Set pairs to 0 before both loops and add 1 in the inner one.",
        ],
      );
    },
  }),
];

export const generators = generated(templates);

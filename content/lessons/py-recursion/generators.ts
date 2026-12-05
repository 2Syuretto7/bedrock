import "server-only";
import { mistakes } from "@/content/algebra";
import { number, output, program, quick, short, slow } from "@/content/make";
import { generated, type Generator } from "@/engine/learn/items";

const lines = (xs: string[]) => xs.join("\n") + "\n";

/** Counts the calls a function makes of itself, for tests that a function is recursive. */
const CALLS_ITSELF = `def calls_itself(f, *args):
    name = f.__name__
    seen = []

    def watch(*a):
        seen.append(a)
        return f(*a)

    f.__globals__[name] = watch
    try:
        f(*args)
    finally:
        f.__globals__[name] = f
    return len(seen)
`;

const templates: Generator[] = [
  // Recursion.
  quick({
    id: "py.recursion.reduce",
    concept: "py.recursion",
    slot: "rc-idea",
    seconds: 45,
    make(rng) {
      const spec = rng.pick([
        {
          name: "total",
          base: 0,
          step: "n + ",
          value: (n: number) => (n * (n + 1)) / 2,
          words: "adds n, n − 1, … down to 1",
        },
        {
          name: "product",
          base: 1,
          step: "n * ",
          value: (n: number) => Array.from({ length: n }, (_, k) => k + 1).reduce((a, b) => a * b, 1),
          words: "multiplies n, n − 1, … down to 1",
        },
        {
          name: "evens",
          base: 0,
          step: "2 * n + ",
          value: (n: number) => n * (n + 1),
          words: "adds 2n, 2(n − 1), … down to 2",
        },
      ]);
      const n = rng.int(3, spec.name === "product" ? 6 : 9);
      const name = `${spec.name}${rng.pick(["", "_down", "_all"])}`;
      return output(
        lines([
          `def ${name}(n):`,
          "    if n == 0:",
          `        return ${spec.base}`,
          `    return ${spec.step}${name}(n - 1)`,
          "",
          `print(${name}(${n}))`,
        ]),
        String(spec.value(n)),
        {
          explanation: `Each call ${spec.words.includes("multiplies") ? "multiplies by" : "adds"} its own term and leaves the rest to the call on n − 1, down to the base case, n = 0, which returns ${spec.base}. So ${name}(${n}) ${spec.words.replace("n, n − 1", `${n}, ${n - 1}`).replace("2n, 2(n − 1)", `${2 * n}, ${2 * (n - 1)}`)}: ${spec.value(n)}.`,
          hints: [`Write ${name}(${n}) in terms of ${name}(${n - 1}).`, "Keep going down to the base case."],
        },
      );
    },
  }),
  quick({
    id: "py.recursion.print-order",
    concept: "py.recursion",
    slot: "rc-trace",
    seconds: 45,
    make(rng) {
      const n = rng.int(2, 5);
      const before = rng.next() < 0.5;
      const step = rng.pick([1, 2]);
      const values: number[] = [];
      for (let k = n * step; k > 0; k -= step) values.push(k);
      const out = before ? values : [...values].reverse();
      const name = rng.pick(["walk", "count", "step", "visit"]);
      const item = output(
        lines([
          `def ${name}(n):`,
          "    if n <= 0:",
          "        return",
          ...(before ? ["    print(n)", `    ${name}(n - ${step})`] : [`    ${name}(n - ${step})`, "    print(n)"]),
          "",
          `${name}(${n * step})`,
        ]),
        out.join("\n"),
        {
          explanation: before
            ? `Each call prints its n before making the smaller call, so the numbers come out as the calls go down: ${out.join(", ")}.`
            : `Each call makes the smaller call first and prints only once it has returned, so the deepest call prints first: ${out.join(", ")}.`,
          hints: ["Does each call print before or after its own call?", "Which call finishes first?"],
        },
      );
      const wrong = [[...out].reverse(), out.slice(0, -1), [...out, 0]].map((w) => w.join("\n"));
      return { ...item, wrong: mistakes(out.join("\n"), wrong) };
    },
  }),
  short({
    id: "py.recursion.divide",
    concept: "py.recursion",
    slot: "rc-design",
    seconds: 75,
    make(rng) {
      const d = rng.pick([2, 3, 10]);
      const n = d === 2 ? rng.int(20, 300) : d === 3 ? rng.int(30, 1000) : rng.int(100, 99999);
      let steps = 0;
      for (let m = n; m > 1; m = Math.floor(m / d)) steps++;
      return output(
        lines([
          "def steps(n):",
          "    if n <= 1:",
          "        return 0",
          `    return 1 + steps(n // ${d})`,
          "",
          `print(steps(${n}))`,
        ]),
        String(steps),
        {
          explanation: `Each call above 1 adds 1 and passes n // ${d} on. From ${n}, it takes ${steps} division${steps === 1 ? "" : "s"} to reach 1 or less, so the answer is ${steps}.`,
          hints: [`Write out the arguments: ${n}, ${Math.floor(n / d)}, …`, "The call with 1 or less returns 0."],
        },
      );
    },
  }),
  slow({
    id: "py.recursion.write-repeat",
    concept: "py.recursion",
    slot: "rc-write",
    make(rng) {
      const text = rng.pick(["ab", "ha", "xo", "na", "do", "ta", "ki", "zu", "mo", "pe"]);
      const n = rng.int(2, 7);
      return program(
        `Define a recursive function \`repeat(text, n)\` that returns \`text\` written \`n\` times in a row, and the empty string when \`n\` is 0, without using \`*\` on text and without loops. Then print \`repeat("${text}", ${n})\`.`,
        {
          fileName: "repeat.py",
          starterCode: 'def repeat(text, n):\n    return ""\n',
          tests: `${CALLS_ITSELF}\n\ndef test_values():\n    expect_equal((repeat("x", 0), repeat("x", 1), repeat("ab", 3)), ("", "x", "ababab"))\n\n\ndef test_is_recursive():\n    expect_equal(calls_itself(repeat, "x", 4) >= 1, True)\n\n\ndef test_program():\n    expect_equal(output(), "${text.repeat(n)}\\n")\n`,
        },
        `def repeat(text, n):\n    if n == 0:\n        return ""\n    return text + repeat(text, n - 1)\n\n\nprint(repeat("${text}", ${n}))\n`,
        ["The base case is n = 0.", "text written n times is text followed by text written n − 1 times."],
      );
    },
  }),

  // The call stack.
  quick({
    id: "py.call-stack.lines",
    concept: "py.call-stack",
    slot: "cs-stack",
    seconds: 45,
    make(rng) {
      const d = rng.pick([1, 2, 3]);
      const n = rng.int(4, 12);
      let calls = 0;
      for (let m = n; ; m -= d) {
        calls++;
        if (m <= 0) break;
      }
      const item = number("How many lines does this program print?", calls, {
        code: lines([
          "def down(n):",
          '    print("call", n)',
          "    if n <= 0:",
          "        return 0",
          `    return 1 + down(n - ${d})`,
          "",
          `down(${n})`,
        ]),
        run: "lines",
        explanation: `Every call prints one line. The calls go ${n}, ${n - d}, … down to the first value at or below 0, ${n - (calls - 1) * d}, which is the base case: ${calls} calls, so ${calls} lines.`,
        hints: ["Write out the argument of each call.", "The base case's call prints too."],
      });
      return { ...item, wrong: [String(calls - 1), String(calls + 1), String(n)].filter((w) => w !== String(calls)) };
    },
  }),
  quick({
    id: "py.call-stack.trace",
    concept: "py.call-stack",
    slot: "cs-stack",
    seconds: 60,
    make(rng) {
      const n = rng.int(2, 5);
      const name = rng.pick(["visit", "enter", "nest", "dive"]);
      const [open, close] = rng.pick([
        ["start", "end"],
        ["in", "out"],
        ["enter", "leave"],
      ]);
      const out = [
        ...Array.from({ length: n }, (_, k) => `${open} ${n - k}`),
        ...Array.from({ length: n }, (_, k) => `${close} ${k + 1}`),
      ];
      const ends = Array.from({ length: n }, (_, k) => `${close} ${n - k}`);
      const starts = out.slice(0, n);
      const paired = starts.flatMap((line, k) => [line, ends[k]]);
      const item = output(
        lines([
          `def ${name}(n):`,
          `    print("${open}", n)`,
          "    if n > 1:",
          `        ${name}(n - 1)`,
          `    print("${close}", n)`,
          "",
          `${name}(${n})`,
        ]),
        out.join("\n"),
        {
          explanation: `Each call prints ${open}, then waits on the stack while the smaller call runs. ${name}(1) makes no call, so it is the first to print ${close}; then the waiting calls finish in turn, newest first.`,
          hints: [
            `Does ${name}(${n}) finish before or after ${name}(${n - 1})?`,
            "The last call to start is the first to finish.",
          ],
        },
      );
      return {
        ...item,
        wrong: mistakes(out.join("\n"), [
          [...starts, ...ends].join("\n"),
          paired.join("\n"),
          [...starts, ...ends].reverse().join("\n"),
        ]),
      };
    },
  }),
  short({
    id: "py.call-stack.branching",
    concept: "py.call-stack",
    slot: "cs-stack",
    seconds: 90,
    make(rng) {
      const twice = rng.next() < 0.5;
      const n = twice ? rng.int(2, 4) : rng.int(3, 6);
      const name = rng.pick(["f", "g", "split", "grow"]);
      const calls = (m: number): number =>
        twice ? (m <= 0 ? 1 : 1 + 2 * calls(m - 1)) : m < 2 ? 1 : 1 + calls(m - 1) + calls(m - 2);
      const total = calls(n);
      return number("How many lines does this program print?", total, {
        code: lines(
          twice
            ? [
                `def ${name}(n):`,
                "    print(n)",
                "    if n <= 0:",
                "        return 1",
                `    return ${name}(n - 1) + ${name}(n - 1)`,
                "",
                `${name}(${n})`,
              ]
            : [
                `def ${name}(n):`,
                "    print(n)",
                "    if n < 2:",
                "        return n",
                `    return ${name}(n - 1) + ${name}(n - 2)`,
                "",
                `${name}(${n})`,
              ],
        ),
        run: "lines",
        explanation: twice
          ? `Every call prints one line, and each call above 0 makes two calls on n − 1, so the calls double at each level: 1 + 2 + 4 + … for ${n + 1} levels, ${total} calls in all.`
          : `Every call prints one line. The calls for n are 1 plus the calls for n − 1 and for n − 2, starting from 1 call each for 0 and 1. Working up to ${n} gives ${total}.`,
        hints: ["Count the calls for small n first.", "Each call prints exactly one line."],
      });
    },
  }),
  slow({
    id: "py.call-stack.write-loop",
    concept: "py.call-stack",
    slot: "rc-write",
    make(rng) {
      const spec = rng.pick([
        {
          name: "sum_odds",
          what: "1 + 3 + 5 + … , the first `n` odd numbers",
          recursive: "def sum_odds(n):\n    if n == 0:\n        return 0\n    return 2 * n - 1 + sum_odds(n - 1)\n",
          loop: "def sum_odds(n):\n    running = 0\n    for k in range(1, n + 1):\n        running = running + 2 * k - 1\n    return running\n",
          f: (n: number) => n * n,
        },
        {
          name: "sum_squares",
          what: "1² + 2² + … + `n`²",
          recursive: "def sum_squares(n):\n    if n == 0:\n        return 0\n    return n * n + sum_squares(n - 1)\n",
          loop: "def sum_squares(n):\n    running = 0\n    for k in range(1, n + 1):\n        running = running + k * k\n    return running\n",
          f: (n: number) => (n * (n + 1) * (2 * n + 1)) / 6,
        },
        {
          name: "count_threes",
          what: "how many of 1, 2, … , `n` are multiples of 3, counting them one at a time",
          recursive:
            "def count_threes(n):\n    if n == 0:\n        return 0\n    if n % 3 == 0:\n        return 1 + count_threes(n - 1)\n    return count_threes(n - 1)\n",
          loop: "def count_threes(n):\n    found = 0\n    for k in range(1, n + 1):\n        if k % 3 == 0:\n            found = found + 1\n    return found\n",
          f: (n: number) => Math.floor(n / 3),
        },
      ]);
      const n = rng.int(20, 90) * 100;
      return program(
        `This recursive \`${spec.name}(n)\` returns ${spec.what}, but for large \`n\` it stops with \`RecursionError\`. Rewrite it with a loop so it works for any \`n\`. Then print \`${spec.name}(${n})\`.`,
        {
          fileName: "loop.py",
          starterCode: spec.recursive,
          tests: `def test_small():\n    expect_equal((${spec.name}(0), ${spec.name}(1), ${spec.name}(6)), (${spec.f(0)}, ${spec.f(1)}, ${spec.f(6)}))\n\n\ndef test_large():\n    expect_equal(${spec.name}(5000), ${spec.f(5000)})\n\n\ndef test_program():\n    expect_equal(output(), "${spec.f(n)}\\n")\n`,
        },
        `${spec.loop}\n\nprint(${spec.name}(${n}))\n`,
        ["An accumulator and a for loop over range(1, n + 1) do the same work.", "A loop adds no frames to the stack."],
      );
    },
  }),
];

export const generators = generated(templates);

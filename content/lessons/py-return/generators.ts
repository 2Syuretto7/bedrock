import "server-only";
import { number, output, program, quick, short, slow } from "@/content/make";
import { generated, type Generator } from "@/engine/learn/items";

const lines = (xs: string[]) => xs.join("\n") + "\n";

const CAPTURE = `import contextlib
import io


def printed_by(call):
    buffer = io.StringIO()
    with contextlib.redirect_stdout(buffer):
        call()
    return buffer.getvalue()
`;

/** m * x + c, as Python code. */
const linear = (x: string, m: number, c: number) =>
  `${m === 1 ? x : `${m} * ${x}`}${c === 0 ? "" : c < 0 ? ` - ${-c}` : ` + ${c}`}`;

const templates: Generator[] = [
  // Returning a value.
  quick({
    id: "py.return.sum-of-calls",
    concept: "py.return",
    slot: "rt-return",
    difficulty: -0.5,
    seconds: 45,
    make(rng) {
      const name = rng.pick(["score", "price", "step", "points"]);
      const m = rng.int(2, 6);
      const c = rng.int(-5, 9);
      const a = rng.int(1, 9);
      const b = rng.int(1, 9);
      const f = (x: number) => m * x + c;
      const op = rng.pick(["+", "-", "*"] as const);
      const value = op === "+" ? f(a) + f(b) : op === "-" ? f(a) - f(b) : f(a) * f(b);
      return output(
        lines([`def ${name}(n):`, `    return ${linear("n", m, c)}`, "", `print(${name}(${a}) ${op} ${name}(${b}))`]),
        String(value),
        {
          explanation: `${name}(${a}) returns ${f(a)} and ${name}(${b}) returns ${f(b)}. Each call is replaced by its value, so the program prints ${f(a)} ${op} ${f(b)} = ${value}.`,
          hints: ["Work out what each call returns.", "Replace each call by its value, then do the sum."],
        },
      );
    },
  }),
  quick({
    id: "py.return.print-or-return",
    concept: "py.return",
    slot: "rt-print",
    seconds: 45,
    make(rng) {
      const n = rng.int(2, 30);
      const k = rng.int(2, 5);
      const returns = rng.next() < 0.5;
      const name = rng.pick(["times", "scaled", "grow", "boost"]);
      const value = n * k;
      const out = returns ? [String(value + 1)] : [String(value), "None"];
      return output(
        lines([
          `def ${name}(n):`,
          returns ? `    return n * ${k}` : `    print(n * ${k})`,
          "",
          `result = ${name}(${n})`,
          returns ? "print(result + 1)" : "print(result)",
        ]),
        out.join("\n"),
        {
          explanation: returns
            ? `${name} returns ${value}, so result is ${value} and the program prints ${value + 1}.`
            : `${name} prints ${value} itself but has no return, so the call hands back None. result is None, and printing it prints None.`,
          hints: [`Does ${name} return a value, or print one?`, "A call with no return gives back None."],
        },
      );
    },
  }),
  short({
    id: "py.return.nested",
    concept: "py.return",
    slot: "rt-use",
    seconds: 75,
    make(rng) {
      const m1 = rng.int(2, 4);
      const c1 = rng.int(-3, 5);
      const m2 = rng.int(2, 4);
      const c2 = rng.int(-3, 5);
      const x = rng.int(1, 6);
      const f = (v: number) => m1 * v + c1;
      const g = (v: number) => m2 * v + c2;
      const outerFirst = rng.next() < 0.5;
      const call = outerFirst ? `f(g(${x}))` : `g(f(${x}))`;
      const inner = outerFirst ? g(x) : f(x);
      const value = outerFirst ? f(inner) : g(inner);
      return output(
        lines([
          "def f(x):",
          `    return ${linear("x", m1, c1)}`,
          "",
          "def g(x):",
          `    return ${linear("x", m2, c2)}`,
          "",
          `print(${call})`,
        ]),
        String(value),
        {
          explanation: `The inner call is worked out first: ${outerFirst ? "g" : "f"}(${x}) is ${inner}. Then ${outerFirst ? "f" : "g"}(${inner}) is ${value}.`,
          hints: ["Which call is worked out first?", "Replace the inner call by its value."],
        },
      );
    },
  }),
  slow({
    id: "py.return.write-convert",
    concept: "py.return",
    slot: "rt-write",
    make(rng) {
      const spec = rng.pick([
        {
          name: "to_seconds",
          params: "hours, minutes, seconds",
          what: "the total number of seconds in that many hours, minutes and seconds",
          body: "hours * 3600 + minutes * 60 + seconds",
          f: (a: number, b: number, c: number) => a * 3600 + b * 60 + c,
        },
        {
          name: "to_paise",
          params: "rupees, paise, coins",
          what: "the total in paise of that many rupees, that many paise, and that many two-rupee coins",
          body: "rupees * 100 + paise + coins * 200",
          f: (a: number, b: number, c: number) => a * 100 + b + c * 200,
        },
        {
          name: "to_centimetres",
          params: "metres, centimetres, millimetres",
          what: "the total in centimetres, as a float, of that many metres, centimetres and millimetres",
          body: "metres * 100 + centimetres + millimetres / 10",
          f: (a: number, b: number, c: number) => a * 100 + b + c / 10,
        },
      ]);
      const [a, b, c] = [rng.int(1, 9), rng.int(0, 59), rng.int(0, 9)];
      const value = spec.f(a, b, c);
      const shown =
        spec.name === "to_centimetres" ? (Number.isInteger(value) ? `${value}.0` : String(value)) : String(value);
      return program(
        `Define \`${spec.name}(${spec.params})\` so that it returns ${spec.what}, printing nothing itself. Then print \`${spec.name}(${a}, ${b}, ${c})\`.`,
        {
          fileName: "convert.py",
          starterCode: `def ${spec.name}(${spec.params}):\n    pass\n`,
          tests: `${CAPTURE}\n\ndef test_values():\n    expect_close(${spec.name}(1, 0, 0), ${spec.f(1, 0, 0)})\n    expect_close(${spec.name}(0, 1, 0), ${spec.f(0, 1, 0)})\n    expect_close(${spec.name}(0, 0, 1), ${spec.f(0, 0, 1)})\n\n\ndef test_prints_nothing_itself():\n    expect_equal(printed_by(lambda: ${spec.name}(1, 2, 3)), "")\n\n\ndef test_program():\n    expect_equal(output(), "${shown}\\n")\n`,
        },
        `def ${spec.name}(${spec.params}):\n    return ${spec.body}\n\n\nprint(${spec.name}(${a}, ${b}, ${c}))\n`,
        ["Work out the total in the smallest unit and return it.", "The program prints what the call returns."],
      );
    },
  }),

  // Returning early, and None.
  quick({
    id: "py.early-return.first-multiple",
    concept: "py.early-return",
    slot: "rt-early",
    seconds: 45,
    make(rng) {
      const k = rng.int(3, 9);
      const start = rng.int(10, 60);
      const span = rng.int(3, 12);
      let found = -1;
      for (let n = start; n < start + span; n++) {
        if (n % k === 0) {
          found = n;
          break;
        }
      }
      return output(
        lines([
          "def first_multiple(k, start, stop):",
          "    for n in range(start, stop):",
          "        if n % k == 0:",
          "            return n",
          "    return -1",
          "",
          `print(first_multiple(${k}, ${start}, ${start + span}))`,
        ]),
        String(found),
        {
          explanation:
            found === -1
              ? `No number from ${start} up to ${start + span - 1} is a multiple of ${k}, so the loop ends without returning and the last line returns -1.`
              : `The loop tries ${start}, ${start + 1}, … and returns the first multiple of ${k} it meets, ${found}, ending the call at once.`,
          hints: [`Which numbers from ${start} upwards are multiples of ${k}?`, "Is the first one before the stop?"],
        },
      );
    },
  }),
  quick({
    id: "py.early-return.clamp",
    concept: "py.early-return",
    slot: "rt-early",
    seconds: 45,
    make(rng) {
      const low = rng.int(0, 20);
      const high = low + rng.int(5, 30);
      const values = rng.shuffle([low - rng.int(1, 9), high + rng.int(1, 9), rng.int(low, high)]).slice(0, 2);
      const clamp = (x: number) => (x < low ? low : x > high ? high : x);
      return output(
        lines([
          "def clamp(x, low, high):",
          "    if x < low:",
          "        return low",
          "    if x > high:",
          "        return high",
          "    return x",
          "",
          `print(${values.map((v) => `clamp(${v}, ${low}, ${high})`).join(", ")})`,
        ]),
        values.map(clamp).join(" "),
        {
          explanation: `Each call returns at the first return it reaches: low when x is below ${low}, high when x is above ${high}, and otherwise x itself. So the calls give ${values.map(clamp).join(" and ")}.`,
          hints: ["For each call, which test holds first?", "A value between low and high comes back as it is."],
        },
      );
    },
  }),
  short({
    id: "py.early-return.passes",
    concept: "py.early-return",
    slot: "rt-early",
    seconds: 75,
    make(rng) {
      const step = rng.int(2, 7);
      const target = rng.int(20, 90);
      let printed = 0;
      for (let n = step; ; n += step) {
        printed++;
        if (n >= target) break;
      }
      return number("How many lines does this program print?", printed, {
        code: lines([
          "def reach(target, step):",
          "    total = 0",
          "    while True:",
          "        total = total + step",
          "        print(total)",
          "        if total >= target:",
          "            return total",
          "",
          `reach(${target}, ${step})`,
        ]),
        run: "lines",
        explanation: `Each pass adds ${step} and prints the total, and the return ends the call once the total reaches ${target}. The totals printed are ${step}, ${2 * step}, … up to ${printed * step}: ${printed} lines.`,
        hints: [
          `What is the first multiple of ${step} that is at least ${target}?`,
          "The print comes before the test.",
        ],
      });
    },
  }),
  slow({
    id: "py.early-return.write-divisor",
    concept: "py.early-return",
    slot: "rt-write",
    make(rng) {
      const pick = (lo: number, hi: number) => rng.int(lo, hi);
      const [a, b] = [pick(10, 99) * 2 + 1, pick(100, 400)];
      const smallest = (n: number) => {
        for (let d = 2; d < n; d++) if (n % d === 0) return d;
        return n;
      };
      return program(
        `Define \`smallest_divisor(n)\` that returns the smallest number greater than 1 that divides \`n\` exactly, returning as soon as it finds one. For a prime, that is \`n\` itself. Then print \`smallest_divisor(${a})\` and \`smallest_divisor(${b})\` on one line.`,
        {
          fileName: "divisor.py",
          starterCode: "def smallest_divisor(n):\n    return 2\n",
          tests: `def test_values():\n    expect_equal([smallest_divisor(n) for n in (4, 9, 13, 35, 49, 97)], [2, 3, 13, 5, 7, 97])\n\n\ndef test_program():\n    expect_equal(output(), "${smallest(a)} ${smallest(b)}\\n")\n`,
        },
        `def smallest_divisor(n):\n    for d in range(2, n):\n        if n % d == 0:\n            return d\n    return n\n\n\nprint(smallest_divisor(${a}), smallest_divisor(${b}))\n`,
        ["Try each d from 2 upwards, and return the first that divides n.", "If none does, the loop ends: return n."],
      );
    },
  }),
];

export const generators = generated(templates);

import "server-only";
import { mistakes } from "@/content/algebra";
import { number, output, quick, short, word } from "@/content/make";
import { generated, type Generator } from "@/engine/learn/items";
import type { Rng } from "@/engine/review/random";
import { listText } from "@/lib/viz/collections";

const lines = (xs: string[]) => xs.join("\n") + "\n";
const rangeCall = (a: number, b: number, s: number) => (s === 1 ? `range(${a}, ${b})` : `range(${a}, ${b}, ${s})`);
const ERRORS = ["IndexError", "ValueError", "ZeroDivisionError", "KeyError", "TypeError"];

/** n different whole numbers from lo to hi, in a random order. */
function distinct(rng: Rng, n: number, lo: number, hi: number): number[] {
  const pool = Array.from({ length: hi - lo + 1 }, (_, i) => lo + i);
  return rng.shuffle(pool).slice(0, n);
}

/** Programs that are right for ordinary input and stop with an error on an empty one. */
const EMPTY_CASES: ((rng: Rng) => { code: string; error: string; why: string })[] = [
  (rng) => {
    const name = rng.pick(["mean", "average", "middle"]);
    return {
      code: lines([`def ${name}(xs):`, "    return sum(xs) / len(xs)", "", `print(${name}([]))`]),
      error: "ZeroDivisionError",
      why: "sum([]) and len([]) are both 0, and dividing by 0 raises ZeroDivisionError.",
    };
  },
  (rng) => {
    const xs = distinct(rng, 3, 2, 9);
    const limit = rng.int(10, 20);
    return {
      code: lines([`xs = [x for x in ${listText(xs)} if x > ${limit}]`, "print(min(xs))"]),
      error: "ValueError",
      why: `No item is more than ${limit}, so xs is empty, and min of an empty list raises ValueError.`,
    };
  },
  (rng) => {
    const line = rng.pick(['""', '"   "', '"\\n"']);
    return {
      code: lines([`words = ${line}.split()`, "print(words[0])"]),
      error: "IndexError",
      why: "A line with no words splits into the empty list, which has no index 0, so words[0] raises IndexError.",
    };
  },
  (rng) => {
    const word = rng.pick(["cat", "sun", "map", "pen"]);
    return {
      code: lines(["counts = {}", `print(counts["${word}"])`]),
      error: "KeyError",
      why: `The dictionary is empty, so it has no key "${word}", and looking it up with square brackets raises KeyError.`,
    };
  },
  (rng) => {
    const name = rng.pick(["stack", "queue", "todo"]);
    return {
      code: lines([`${name} = []`, `print(${name}.pop())`]),
      error: "IndexError",
      why: "pop takes the last item, and an empty list has none, so it raises IndexError.",
    };
  },
  (rng) => {
    const text = rng.pick(['""', '" "']);
    return {
      code: lines([`text = ${text}`, "print(int(text) + 1)"]),
      error: "ValueError",
      why: "int needs digits to read, and text with none raises ValueError.",
    };
  },
];

/** The length of the shortest list a function takes without a ZeroDivisionError, found by calling it. */
const shortestRun = (name: string) =>
  `(lambda g: (exec(${JSON.stringify(
    `def _works(n):\n    try:\n        ${name}(list(range(n)))\n        return True\n    except ZeroDivisionError:\n        return False\n`,
  )}, g), min(n for n in range(0, 30) if g["_works"](n)))[1])(globals())`;

const templates: Generator[] = [
  // Off-by-one errors.
  quick({
    id: "py.off-by-one.count",
    concept: "py.off-by-one",
    slot: "ob-fence",
    seconds: 35,
    make(rng) {
      const a = rng.int(0, 20);
      const s = rng.pick([1, 1, 2, 3, 4, 5]);
      const b = a + s * rng.int(4, 12) + rng.int(0, s - 1);
      const call = rangeCall(a, b, s);
      const value = Math.ceil((b - a) / s);
      const item = number(`How many numbers does \`${call}\` give?`, value, {
        explanation:
          s === 1
            ? `range(a, b) gives b − a numbers, from ${a} up to ${b - 1}: ${b} − ${a} = ${value}.`
            : `It gives ${a}, ${a + s}, ${a + 2 * s} and so on while the number is below ${b}: the last is ${a + s * (value - 1)}, so there are ${value}.`,
        hints: [`Is ${b} one of them?`, s === 1 ? "Which is the last number it gives?" : "Find the last one first."],
        check: `len(${call})`,
      });
      return {
        ...item,
        wrong: mistakes(String(value), [
          String(value + 1),
          String(value - 1),
          String(b - a),
          String(b - a + 1),
          String(Math.floor((b - a) / s) + 1),
          String(b),
        ]),
      };
    },
  }),
  quick({
    id: "py.off-by-one.last",
    concept: "py.off-by-one",
    slot: "ob-range",
    seconds: 35,
    make(rng) {
      const a = rng.int(0, 15);
      const s = rng.pick([1, 2, 3, 5]);
      const b = a + s * rng.int(3, 9) + rng.pick([0, 0, 1]);
      const call = rangeCall(a, b, s);
      const last = a + s * (Math.ceil((b - a) / s) - 1);
      const item = number(`What is the last number \`${call}\` gives?`, last, {
        explanation: `range stops before its stop, so ${b} is never given. Stepping by ${s} from ${a}, the last number below ${b} is ${last}.`,
        hints: [
          "Does range ever give its stop?",
          s === 1 ? "What comes just before the stop?" : `Step by ${s} from ${a}.`,
        ],
        check: `${call}[-1]`,
      });
      return {
        ...item,
        wrong: mistakes(String(last), [
          String(b),
          String(b - 1),
          String(last + s),
          String(last - s),
          String(Math.ceil((b - a) / s)),
        ]),
      };
    },
  }),
  quick({
    id: "py.off-by-one.slice",
    concept: "py.off-by-one",
    slot: "ob-range",
    seconds: 40,
    make(rng) {
      const n = rng.int(6, 8);
      const xs = distinct(rng, n, 1, 40);
      const a = rng.int(1, 3);
      const b = rng.int(a + 2, n - 1);
      const right = listText(xs.slice(a, b));
      const item = output(lines([`xs = ${listText(xs)}`, `print(xs[${a}:${b}])`]), right, {
        explanation: `The slice starts at index ${a} and stops before index ${b}, so it takes ${b - a} items: ${right}.`,
        hints: ["Index 0 is the first item.", "Does a slice include its stop?"],
      });
      return {
        ...item,
        wrong: mistakes(right, [
          listText(xs.slice(a, b + 1)),
          listText(xs.slice(a - 1, b)),
          listText(xs.slice(a + 1, b + 1)),
          listText(xs.slice(a - 1, b - 1)),
        ]),
      };
    },
  }),
  short({
    id: "py.off-by-one.posts",
    concept: "py.off-by-one",
    slot: "ob-fence",
    seconds: 60,
    make(rng) {
      const s = rng.pick([2, 3, 4, 5, 6, 8, 10]);
      const gaps = rng.int(6, 25);
      const length = s * gaps;
      const thing = rng.pick([
        { what: "fence", post: "post" },
        { what: "road", post: "lamp" },
        { what: "track", post: "marker" },
      ]);
      return number(
        `A ${thing.what} ${length} metres long has a ${thing.post} at each end and one every ${s} metres between. How many ${thing.post}s does it have?`,
        gaps + 1,
        {
          explanation: `${length} ÷ ${s} = ${gaps} gaps, and there is one more ${thing.post} than gap: ${gaps + 1}, at 0, ${s}, ${2 * s} and so on up to ${length}.`,
          hints: [`How many gaps of ${s} metres are there?`, `Are there more ${thing.post}s or gaps?`],
          check: `len(range(0, ${length} + 1, ${s}))`,
        },
      );
    },
  }),

  // Edge cases.
  quick({
    id: "py.edge-cases.boundary",
    concept: "py.edge-cases",
    slot: "ec-ends",
    seconds: 45,
    make(rng) {
      const t = rng.int(30, 75);
      const op = rng.pick([">", ">="] as const);
      const name = rng.pick(["passed", "allowed", "enough"]);
      const marks = rng.shuffle([t - 1, t, t + 1]);
      const test = (m: number, o: string) => (o === ">" ? m > t : m >= t);
      const show = (o: string) => marks.map((m) => (test(m, o) ? "True" : "False")).join("\n");
      const right = show(op);
      const item = output(
        lines([
          `def ${name}(x):`,
          `    return x ${op} ${t}`,
          "",
          `for x in ${listText(marks)}:`,
          `    print(${name}(x))`,
        ]),
        right,
        {
          explanation: `Only ${t}, the value on the boundary, depends on the choice of comparison: ${t} ${op} ${t} is ${test(t, op) ? "True" : "False"}. Below it is False and above it True either way.`,
          hints: [`Is ${t} ${op} ${t}?`, "Check each value in the order the loop takes them."],
        },
      );
      return {
        ...item,
        wrong: mistakes(right, [
          show(op === ">" ? ">=" : ">"),
          marks.map(() => "True").join("\n"),
          marks.map((m) => (m < t ? "True" : "False")).join("\n"),
          marks.map((m) => (m <= t ? "True" : "False")).join("\n"),
        ]),
      };
    },
  }),
  quick({
    id: "py.edge-cases.empty",
    concept: "py.edge-cases",
    slot: "ec-empty",
    seconds: 30,
    make(rng) {
      const { code, error, why } = rng.pick(EMPTY_CASES)(rng);
      const item = word("This program stops with an error. What is the error's name?", error, {
        code,
        explanation: why,
        hints: ["What does the program hold when the error happens?", "Which value is empty?"],
        run: "error",
      });
      return { ...item, wrong: mistakes(error, rng.shuffle(ERRORS.filter((e) => e !== error))) };
    },
  }),
  quick({
    id: "py.edge-cases.ties",
    concept: "py.edge-cases",
    slot: "ec-ends",
    seconds: 45,
    make(rng) {
      const top = rng.int(10, 20);
      const others = distinct(rng, 3, 1, top - 1);
      const xs = rng.shuffle([top, top, ...others]);
      const op = rng.pick([">", ">="] as const);
      const first = xs.indexOf(top);
      const last = xs.lastIndexOf(top);
      const right = String(op === ">" ? first : last);
      const item = output(
        lines([
          `xs = ${listText(xs)}`,
          "where = 0",
          "for i in range(len(xs)):",
          `    if xs[i] ${op} xs[where]:`,
          "        where = i",
          "print(where)",
        ]),
        right,
        {
          explanation:
            op === ">"
              ? `With >, an equal value does not replace the best, so the first ${top}, at index ${first}, stays.`
              : `With >=, an equal value replaces the best, so the last ${top}, at index ${last}, takes over.`,
          hints: ["Does an equal value replace the best?", `Where are the two ${top}s?`],
        },
      );
      return {
        ...item,
        wrong: mistakes(right, [
          String(op === ">" ? last : first),
          String(top),
          String(xs.length - 1),
          "0",
          String(op === ">" ? first + 1 : last + 1),
          String(xs.length),
        ]),
      };
    },
  }),
  short({
    id: "py.edge-cases.shortest",
    concept: "py.edge-cases",
    slot: "ec-empty",
    seconds: 75,
    make(rng) {
      const k = rng.int(1, 4);
      const j = rng.int(1, 4);
      const name = rng.pick(["trimmed", "middle_mean", "fair_mean"]);
      const value = k + j + 1;
      return number(
        `What is the length of the shortest list \`${name}\` can be given without raising an error?`,
        value,
        {
          code: lines([`def ${name}(xs):`, `    kept = sorted(xs)[${k}:-${j}]`, "    return sum(kept) / len(kept)"]),
          explanation: `The slice drops ${k} from the front and ${j} from the end, so it keeps len(xs) − ${k + j} items when there are more than ${k + j}. With ${k + j} or fewer it keeps none and divides by 0; with ${value} it keeps one.`,
          hints: ["How many items does the slice drop altogether?", "When is kept empty?"],
          run: { value: shortestRun(name) },
        },
      );
    },
  }),
];

export const generators = generated(templates);

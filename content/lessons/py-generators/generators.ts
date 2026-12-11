import "server-only";
import { mistakes } from "@/content/algebra";
import { number, output, program, quick, short, slow } from "@/content/make";
import { generated, type Generator } from "@/engine/learn/items";
import { listText } from "@/lib/viz/collections";
import { strRepr } from "@/lib/viz/python";
import { reading } from "./reading";

const lines = (xs: string[]) => xs.join("\n") + "\n";
const tuple = (a: string | number, b: string | number) =>
  `(${typeof a === "string" ? strRepr(a) : a}, ${typeof b === "string" ? strRepr(b) : b})`;

const WORDS = ["apple", "kiwi", "fig", "plum", "pear", "lime", "date", "mango"];

const templates: Generator[] = [
  // Iterators.
  quick({
    id: "py.iterators.taken",
    concept: "py.iterators",
    slot: "it-protocol",
    seconds: 45,
    make(rng) {
      const items =
        rng.int(0, 1) === 1
          ? rng.shuffle(WORDS).slice(0, rng.int(4, 6))
          : rng.shuffle([2, 3, 5, 7, 11, 13, 17, 19]).slice(0, rng.int(4, 6));
      const taken = rng.int(0, items.length - 2);
      const next = items[taken];
      const rest = items.slice(taken + 1);
      const show = (x: string | number) => (typeof x === "string" ? x : String(x));
      const right = `${show(next)} ${listText(rest)}`;
      const item = output(
        lines([
          `it = iter(${listText(items)})`,
          ...Array.from({ length: taken }, () => "next(it)"),
          "print(next(it), list(it))",
        ]),
        right,
        {
          explanation: `${taken === 0 ? "Nothing has been taken yet, so" : `${taken} ${taken === 1 ? "item has" : "items have"} been taken, so`} next gives ${show(next)}, and list takes what is left after it.`,
          hints: ["Count the calls of next before the print.", "An iterator never goes back to its start."],
        },
      );
      return {
        ...item,
        wrong: mistakes(right, [
          `${show(items[Math.max(0, taken - 1)])} ${listText(items.slice(taken))}`,
          `${show(next)} ${listText(items)}`,
          `${show(next)} ${listText(items.slice(taken))}`,
          `${show(next)} []`,
        ]),
      };
    },
  }),
  quick({
    id: "py.iterators.twice",
    concept: "py.iterators",
    slot: "it-lazy",
    seconds: 45,
    make(rng) {
      const kept = rng.int(0, 1) === 1;
      const kind = rng.pick(["map", "filter", "zip", "enumerate"] as const);
      const nums = Array.from({ length: rng.int(3, 6) }, () => rng.int(1, 9));
      const words = rng.shuffle(WORDS).slice(0, rng.int(2, 5));
      const made = {
        map: { code: `map(str, ${listText(nums)})`, count: nums.length, what: "map" },
        filter: {
          code: `filter(lambda x: x % 2 == 0, ${listText(nums)})`,
          count: nums.filter((x) => x % 2 === 0).length,
          what: "filter",
        },
        zip: {
          code: `zip(${listText(words)}, ${listText(nums)})`,
          count: Math.min(words.length, nums.length),
          what: "zip",
        },
        enumerate: { code: `enumerate(${listText(words)})`, count: words.length, what: "enumerate" },
      }[kind];
      const right = kept ? `${made.count} ${made.count}` : `${made.count} 0`;
      const item = output(
        lines([`items = ${kept ? `list(${made.code})` : made.code}`, "print(len(list(items)), len(list(items)))"]),
        right,
        {
          explanation: kept
            ? `The items are kept in a list, which can be gone over any number of times: ${made.count} both times.`
            : `${made.what} returns an iterator. The first list takes all ${made.count} of its items and uses it up, so the second gets none.`,
          hints: ["Is items a list, or an iterator?", "What is left of an iterator after list has read it?"],
        },
      );
      return {
        ...item,
        wrong: mistakes(right, [
          kept ? `${made.count} 0` : `${made.count} ${made.count}`,
          "0 0",
          `${made.count + 1} 0`,
          `${made.count} 1`,
        ]),
      };
    },
  }),
  short({
    id: "py.iterators.zip-order",
    concept: "py.iterators",
    slot: "it-lazy",
    seconds: 90,
    make(rng) {
      const word = rng.pick(["abcdef", "python", "kernel", "tensor", "matrix"]).slice(0, rng.int(4, 6));
      const nums = Array.from({ length: rng.int(2, word.length - 1) }, (_, i) => i + 1);
      const lettersFirst = rng.int(0, 1) === 1;
      const pairs = nums.map((n, i) => (lettersFirst ? tuple(word[i], n) : tuple(n, word[i])));
      // zip asks its arguments in order; when letters come first, one more letter is taken before the numbers run out.
      const used = lettersFirst ? nums.length + 1 : nums.length;
      const after = used < word.length ? strRepr(word[used]) : "None";
      return output(
        lines([
          `letters = iter(${strRepr(word)})`,
          `pairs = list(zip(${lettersFirst ? `letters, ${listText(nums)}` : `${listText(nums)}, letters`}))`,
          "print(pairs, repr(next(letters, None)))",
        ]),
        `[${pairs.join(", ")}] ${after}`,
        {
          explanation: lettersFirst
            ? `zip asks letters first for each pair. After ${nums.length} pairs it takes ${strRepr(word[nums.length])} from letters before finding the numbers used up, so that letter is lost, and next gives ${after}.`
            : `zip asks the numbers first for each pair. When they are used up it stops before asking letters again, so no letter is lost, and next gives ${after}.`,
          hints: [
            "zip asks its arguments for an item in the order they are given.",
            "Which argument runs out, and what has been taken from letters by then?",
          ],
        },
      );
    },
  }),
  slow({
    id: "py.iterators.write",
    concept: "py.iterators",
    slot: "gn-write",
    make(rng) {
      const value = rng.pick(["ha", "go", "na", "hey", "yes"]);
      const times = rng.int(2, 6);
      const items = rng.shuffle(["x", "y", "z", "w"]).slice(0, rng.int(2, 3));
      const rounds = rng.int(2, 4);
      const start = rng.pick([3, 5, 6, 7, 9, 10, 11, 12, 13]);
      const collatz = [start];
      while (collatz[collatz.length - 1] !== 1) {
        const n = collatz[collatz.length - 1];
        collatz.push(n % 2 === 0 ? n / 2 : 3 * n + 1);
      }
      const spec = rng.pick([
        {
          name: "Repeat",
          params: "value, times",
          ask: "an iterator that gives `value` exactly `times` times",
          use: `print(list(Repeat(${strRepr(value)}, ${times})))`,
          printed: listText(Array.from({ length: times }, () => value)),
          init: "self.value = value\n        self.left = times",
          next: "if self.left == 0:\n            raise StopIteration\n        self.left -= 1\n        return self.value",
          tests:
            'expect_equal(list(Repeat(1, 3)), [1, 1, 1])\n    expect_equal(list(Repeat("a", 0)), [])\n    r = Repeat(5, 2)\n    expect_equal(next(r), 5)\n    expect_equal(list(r), [5])',
        },
        {
          name: "Cycle",
          params: "items, rounds",
          ask: "an iterator that goes through the list `items` from start to end, `rounds` times over; `items` may be empty",
          use: `print(list(Cycle(${listText(items)}, ${rounds})))`,
          printed: listText(Array.from({ length: rounds }, () => items).flat()),
          init: "self.items = items\n        self.position = 0\n        self.total = len(items) * rounds",
          next: "if self.position >= self.total:\n            raise StopIteration\n        item = self.items[self.position % len(self.items)]\n        self.position += 1\n        return item",
          tests:
            'expect_equal(list(Cycle([1, 2], 3)), [1, 2, 1, 2, 1, 2])\n    expect_equal(list(Cycle([1], 0)), [])\n    expect_equal(list(Cycle([], 4)), [])\n    c = Cycle(["a"], 2)\n    expect_equal(next(c), "a")\n    expect_equal(list(c), ["a"])',
        },
        {
          name: "Collatz",
          params: "n",
          ask: "an iterator that gives `n`, then half of it, as a whole number, if it is even, or three times it plus one if it is odd, and so on, ending with the first 1",
          use: `print(list(Collatz(${start})))`,
          printed: listText(collatz),
          init: "self.n = n\n        self.done = False",
          next: "if self.done:\n            raise StopIteration\n        value = self.n\n        if value == 1:\n            self.done = True\n        elif value % 2 == 0:\n            self.n = value // 2\n        else:\n            self.n = 3 * value + 1\n        return value",
          tests:
            "expect_equal(list(Collatz(1)), [1])\n    expect_equal(list(Collatz(6)), [6, 3, 10, 5, 16, 8, 4, 2, 1])\n    c = Collatz(4)\n    expect_equal(next(c), 4)\n    expect_equal(list(c), [2, 1])",
        },
      ]);
      return program(
        `Complete the class \`${spec.name}\`, ${spec.ask}. Then run:\n\n\`\`\`python\n${spec.use}\n\`\`\``,
        {
          fileName: `${spec.name.toLowerCase()}.py`,
          starterCode: `class ${spec.name}:\n    def __init__(self, ${spec.params}):\n        pass\n\n    def __iter__(self):\n        return self\n\n    def __next__(self):\n        raise StopIteration\n`,
          tests: `def test_examples():\n    ${spec.tests}\n\n\ndef test_program():\n    expect_equal(output(), ${strRepr(spec.printed + "\n")})\n`,
        },
        `class ${spec.name}:\n    def __init__(self, ${spec.params}):\n        ${spec.init}\n\n    def __iter__(self):\n        return self\n\n    def __next__(self):\n        ${spec.next}\n\n\n${spec.use}\n`,
        [
          "Keep in __init__ whatever __next__ needs to know where it is.",
          "__next__ raises StopIteration when there is nothing left, and otherwise moves on and returns one item.",
        ],
      );
    },
  }),

  // Generators.
  quick({
    id: "py.generators.pauses",
    concept: "py.generators",
    slot: "gn-yield",
    seconds: 55,
    make(rng) {
      const words = rng.shuffle(["start", "middle", "end", "ready", "steady", "go"]).slice(0, 3);
      const values = rng.shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 3);
      const pulls = rng.int(1, 3);
      const printed = ["made"];
      for (let i = 0; i < pulls; i++) printed.push(words[i], String(values[i]));
      const right = printed.join("\n");
      const item = output(
        lines([
          "def g():",
          ...words.flatMap((w, i) => [`    print(${strRepr(w)})`, `    yield ${values[i]}`]),
          "",
          "gen = g()",
          'print("made")',
          ...Array.from({ length: pulls }, () => "print(next(gen))"),
        ]),
        right,
        {
          explanation: `Calling g runs none of its body, so "made" comes first. ${pulls === 1 ? "The one call of next runs" : `Each of the ${pulls} calls of next runs`} the body as far as the next yield, printing one word and handing out one value.`,
          hints: ["What runs when g() is called?", "How far does each next run the body?"],
        },
      );
      const allFirst = [...words.slice(0, pulls), "made", ...values.slice(0, pulls).map(String)].join("\n");
      const early = [words[0], "made", String(values[0]), ...printed.slice(3)].join("\n");
      return {
        ...item,
        wrong: mistakes(right, [
          allFirst,
          early,
          pulls < 3 ? [...printed, words[pulls]].join("\n") : ["made", ...values.map(String)].join("\n"),
          ["made", ...values.slice(0, pulls).map(String)].join("\n"),
        ]),
      };
    },
  }),
  quick({
    id: "py.generators.expression",
    concept: "py.generators",
    slot: "gn-pipeline",
    seconds: 55,
    make(rng) {
      const lo = rng.int(1, 5);
      const hi = lo + rng.int(6, 12);
      const m = rng.int(2, 4);
      const k = rng.int(2, 5);
      const items = Array.from({ length: hi - lo }, (_, i) => lo + i)
        .filter((n) => n % m === 0)
        .map((n) => n * k);
      const first = items[0];
      const rest = items.slice(1).reduce((t, x) => t + x, 0);
      const right = `${first} ${rest}`;
      const item = output(
        lines([`gen = (n * ${k} for n in range(${lo}, ${hi}) if n % ${m} == 0)`, "print(next(gen), sum(gen))"]),
        right,
        {
          explanation: `The generator gives ${items.join(", ")}. next takes ${first}, and sum adds what is left: ${rest}.`,
          hints: ["List the items the generator would give.", "What is left for sum after next?"],
        },
      );
      return {
        ...item,
        wrong: mistakes(right, [`${first} ${first + rest}`, `${first} 0`, `${items[1] ?? first} ${rest}`]),
      };
    },
  }),
  short({
    id: "py.generators.how-far",
    concept: "py.generators",
    slot: "gn-pipeline",
    seconds: 90,
    make(rng) {
      const kind = rng.pick(["square", "triple"] as const);
      const f = kind === "square" ? (x: number) => x * x : (x: number) => 3 * x;
      const threshold = rng.int(10, 60);
      const wanted = rng.int(1, 3);
      let calls = 0;
      let found = 0;
      for (let x = 1; found < wanted; x++) {
        calls = x;
        if (f(x) > threshold) found += 1;
      }
      return number("What number does `n` hold after this runs?", calls, {
        code: lines([
          "from itertools import count",
          "",
          "seen = []",
          "",
          `def ${kind}(x):`,
          "    seen.append(x)",
          `    return ${kind === "square" ? "x * x" : "3 * x"}`,
          "",
          `big = (y for y in map(${kind}, count(1)) if y > ${threshold})`,
          `taken = [next(big) for _ in range(${wanted})]`,
          "n = len(seen)",
        ]),
        run: { value: "n" },
        explanation: `Nothing is worked out until next asks. Each next pulls x = 1, 2, 3, … through ${kind} until a value over ${threshold} comes out; the ${wanted === 1 ? "first comes" : `first ${wanted} come`} by x = ${calls}, so ${kind} has been called ${calls} times, even though count(1) never ends.`,
        hints: [`Which x gives the first value over ${threshold}?`, "Nothing runs further than the last next needed."],
      });
    },
  }),
  slow({
    id: "py.generators.write",
    concept: "py.generators",
    slot: "gn-write",
    make(rng) {
      const nums = Array.from({ length: rng.int(4, 6) }, () => rng.int(1, 9));
      const words = Array.from({ length: rng.int(5, 7) }, () => rng.pick(["red", "blue", "green", "gold"]));
      const stop = rng.pick(words.slice(1));
      const running: number[] = [];
      nums.reduce((t, x) => (running.push(t + x), t + x), 0);
      const spec = rng.pick([
        {
          name: "running_total",
          params: "xs",
          ask: "yields the running total of the numbers in `xs`: the first, then the first two added, and so on",
          use: `print(list(running_total(${listText(nums)})))`,
          printed: listText(running),
          body: "total = 0\n    for value in xs:\n        total += value\n        yield total",
          tests:
            "expect_equal(list(running_total([1, 2, 3])), [1, 3, 6])\n    expect_equal(list(running_total([])), [])\n    expect_equal(list(running_total(n for n in range(4))), [0, 1, 3, 6])",
        },
        {
          name: "pairs",
          params: "xs",
          ask: "yields each item of `xs` with the one after it, as a tuple: for `[1, 2, 3]`, `(1, 2)` and then `(2, 3)`",
          use: `print(list(pairs(${listText(nums)})))`,
          printed: `[${nums
            .slice(1)
            .map((x, i) => tuple(nums[i], x))
            .join(", ")}]`,
          body: "previous = None\n    first = True\n    for value in xs:\n        if not first:\n            yield (previous, value)\n        previous = value\n        first = False",
          tests:
            'expect_equal(list(pairs([1, 2, 3])), [(1, 2), (2, 3)])\n    expect_equal(list(pairs([7])), [])\n    expect_equal(list(pairs(c for c in "abc")), [("a", "b"), ("b", "c")])',
        },
        {
          name: "unique",
          params: "xs",
          ask: "yields each item of `xs` the first time it appears, and skips it after that",
          use: `print(list(unique(${listText(words)})))`,
          printed: listText([...new Set(words)]),
          body: "met = set()\n    for value in xs:\n        if value not in met:\n            met.add(value)\n            yield value",
          tests:
            'expect_equal(list(unique([3, 1, 3, 2, 1])), [3, 1, 2])\n    expect_equal(list(unique([])), [])\n    expect_equal(list(unique(c for c in "banana")), ["b", "a", "n"])',
        },
        {
          name: "take_until",
          params: "xs, stop",
          ask: "yields the items of `xs` in order until it meets one equal to `stop`, which it does not yield, and then ends",
          use: `print(list(take_until(${listText(words)}, ${strRepr(stop)})))`,
          printed: listText(words.slice(0, words.indexOf(stop))),
          body: "for value in xs:\n        if value == stop:\n            return\n        yield value",
          tests:
            'expect_equal(list(take_until([1, 2, 0, 3], 0)), [1, 2])\n    expect_equal(list(take_until([1, 2], 9)), [1, 2])\n    expect_equal(list(take_until((c for c in "abc"), "a")), [])',
        },
      ]);
      return program(
        `Write a generator function \`${spec.name}(${spec.params})\` that ${spec.ask}. It should work on any iterable, a generator included. Then run:\n\n\`\`\`python\n${spec.use}\n\`\`\``,
        {
          fileName: `${spec.name}.py`,
          starterCode: `def ${spec.name}(${spec.params}):\n    return []\n`,
          tests: `def test_examples():\n    ${spec.tests}\n\n\ndef test_is_a_generator():\n    import types\n    expect_equal(isinstance(${spec.name}(${spec.params === "xs" ? "[1]" : "[1], 1"}), types.GeneratorType), True)\n\n\ndef test_program():\n    expect_equal(output(), ${strRepr(spec.printed + "\n")})\n`,
        },
        `def ${spec.name}(${spec.params}):\n    ${spec.body}\n\n\n${spec.use}\n`,
        [
          "Loop over xs once, and yield each value as soon as it is ready.",
          "Keep whatever you need to remember between items in local names: the generator keeps them while it pauses.",
        ],
      );
    },
  }),

  // itertools.
  quick({
    id: "py.itertools.slice-count",
    concept: "py.itertools",
    slot: "itx-tools",
    seconds: 50,
    make(rng) {
      const start = rng.int(0, 9);
      const step = rng.int(2, 5);
      const n = rng.int(2, 5);
      const taken = Array.from({ length: n }, (_, i) => start + i * step);
      const after = start + n * step;
      const right = `${listText(taken)} ${after}`;
      const item = output(
        lines([
          "from itertools import count, islice",
          "",
          `c = count(${start}, ${step})`,
          `print(list(islice(c, ${n})), next(c))`,
        ]),
        right,
        {
          explanation: `count(${start}, ${step}) counts from ${start} in steps of ${step} for ever. islice takes the first ${n} and stops, and the counter carries on from where it was left, so next gives ${after}.`,
          hints: ["What does the second argument of count do?", "Where does the counter carry on from after islice?"],
        },
      );
      return {
        ...item,
        wrong: mistakes(right, [
          `${listText(taken)} ${start}`,
          `${listText([...taken, after])} ${after + step}`,
          `${listText(Array.from({ length: n }, (_, i) => start + i))} ${start + n}`,
        ]),
      };
    },
  }),
  quick({
    id: "py.itertools.runs",
    concept: "py.itertools",
    slot: "itx-tools",
    seconds: 55,
    make(rng) {
      const letters = rng.shuffle(["a", "b", "c"]);
      const runs: [string, number][] = [];
      let last = "";
      for (let i = 0; i < rng.int(3, 5); i++) {
        const ch = rng.pick(letters.filter((l) => l !== last));
        runs.push([ch, rng.int(1, 3)]);
        last = ch;
      }
      const text = runs.map(([ch, k]) => ch.repeat(k)).join("");
      const sorted = rng.int(0, 1) === 1;
      const counted = (s: string): [string, number][] => {
        const out: [string, number][] = [];
        for (const ch of s) {
          if (out.length && out[out.length - 1][0] === ch) out[out.length - 1][1]++;
          else out.push([ch, 1]);
        }
        return out;
      };
      const groups = counted(sorted ? [...text].sort().join("") : text);
      const show = (gs: [string, number][]) => `[${gs.map(([ch, k]) => `(${strRepr(ch)}, ${k})`).join(", ")}]`;
      const right = show(groups);
      const item = output(
        lines([
          "from itertools import groupby",
          "",
          `text = ${strRepr(text)}`,
          `print([(k, len(list(g))) for k, g in groupby(${sorted ? "sorted(text)" : "text"})])`,
        ]),
        right,
        {
          explanation: sorted
            ? "Sorting first puts every equal character together, so each letter makes one group."
            : "groupby groups equal characters only where they stand next to each other, so a letter that comes back later starts a group of its own.",
          hints: [
            "Which characters stand next to each other?",
            sorted ? "What does sorting do to the order?" : "Does groupby look ahead for more of a letter?",
          ],
        },
      );
      return {
        ...item,
        wrong: mistakes(right, [
          show(counted(sorted ? text : [...text].sort().join(""))),
          show(groups.map(([ch]) => [ch, 1])),
        ]),
      };
    },
  }),
  short({
    id: "py.itertools.pairs",
    concept: "py.itertools",
    slot: "itx-tools",
    seconds: 75,
    make(rng) {
      const a = rng.int(2, 6);
      const b = rng.int(2, 6);
      const target = rng.int(2, a + b - 2);
      const rule = rng.pick(["==", "<="] as const);
      let value = 0;
      for (let x = 0; x < a; x++)
        for (let y = 0; y < b; y++) if (rule === "==" ? x + y === target : x + y <= target) value++;
      return number("What number does `n` hold after this runs?", value, {
        code: lines([
          "from itertools import product",
          "",
          `n = sum(1 for x, y in product(range(${a}), range(${b})) if x + y ${rule} ${target})`,
        ]),
        run: { value: "n" },
        explanation: `product gives all ${a} × ${b} = ${a * b} pairs (x, y) with x from 0 to ${a - 1} and y from 0 to ${b - 1}. Counting those with x + y ${rule} ${target} gives ${value}.`,
        hints: ["How many pairs does product make?", "For each x, how many y fit?"],
      });
    },
  }),
  slow({
    id: "py.itertools.write",
    concept: "py.itertools",
    slot: "gn-write",
    make(rng) {
      const letters = rng.shuffle(["a", "b", "c", "d"]).slice(0, rng.int(2, 3));
      const digits = rng.int(2, 3);
      const limit = rng.int(20, 90);
      const n = rng.int(2, 4);
      const squares: number[] = [];
      for (let k = 1; squares.length < n; k++) if (k * k > limit) squares.push(k * k);
      const spec = rng.pick([
        {
          name: "codes",
          ask: '`codes(letters, n)`, which uses `itertools.product` to return every code made of one of the letters followed by a digit from 1 to `n`, as strings, in order: `codes("ab", 2)` is `["a1", "a2", "b1", "b2"]`',
          use: `print(codes(${strRepr(letters.join(""))}, ${digits}))`,
          printed: listText(letters.flatMap((l) => Array.from({ length: digits }, (_, i) => `${l}${i + 1}`))),
          starter: "from itertools import product\n\n\ndef codes(letters, n):\n    return []",
          body: 'from itertools import product\n\n\ndef codes(letters, n):\n    return [f"{a}{b}" for a, b in product(letters, range(1, n + 1))]',
          tests:
            'expect_equal(codes("x", 3), ["x1", "x2", "x3"])\n    expect_equal(codes("", 3), [])\n    expect_equal(codes("pq", 1), ["p1", "q1"])',
        },
        {
          name: "squares_over",
          ask: "`squares_over(limit, n)`, which uses `itertools.count` and `itertools.islice` to return a list of the first `n` square numbers, 1, 4, 9 and so on, that are larger than `limit`",
          use: `print(squares_over(${limit}, ${n}))`,
          printed: listText(squares),
          starter: "from itertools import count, islice\n\n\ndef squares_over(limit, n):\n    return []",
          body: "from itertools import count, islice\n\n\ndef squares_over(limit, n):\n    big = (k * k for k in count(1) if k * k > limit)\n    return list(islice(big, n))",
          tests:
            "expect_equal(squares_over(0, 3), [1, 4, 9])\n    expect_equal(squares_over(10, 2), [16, 25])\n    expect_equal(squares_over(5, 0), [])",
        },
        {
          name: "longest_run",
          ask: "`longest_run(xs)`, which uses `itertools.groupby` to return the length of the longest run of equal items next to each other in the list `xs`, and 0 for an empty list",
          use: `print(longest_run(${listText(letters.flatMap((l, i) => Array(i + 1).fill(l)))}))`,
          printed: String(letters.length),
          starter: "from itertools import groupby\n\n\ndef longest_run(xs):\n    return 0",
          body: "from itertools import groupby\n\n\ndef longest_run(xs):\n    return max((len(list(g)) for _, g in groupby(xs)), default=0)",
          tests:
            'expect_equal(longest_run([1, 1, 2, 1]), 2)\n    expect_equal(longest_run([]), 0)\n    expect_equal(longest_run(["a"]), 1)\n    expect_equal(longest_run([3, 3, 3, 2, 2, 3]), 3)',
        },
      ]);
      return program(
        `Write ${spec.ask}. Then run \`${spec.use}\`.`,
        {
          fileName: `${spec.name}.py`,
          starterCode: `${spec.starter}\n`,
          tests: `def test_examples():\n    ${spec.tests}\n\n\ndef test_program():\n    expect_equal(output(), ${strRepr(spec.printed + "\n")})\n`,
        },
        `${spec.body}\n\n\n${spec.use}\n`,
        ["Import the tool from itertools, and let it do the looping.", "Test the empty case by hand before running."],
      );
    },
  }),
];

export const generators = generated([...templates, ...reading]);

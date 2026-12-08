import "server-only";
import { mistakes } from "@/content/algebra";
import { number, output, program, quick, short, slow } from "@/content/make";
import { generated, type Generator } from "@/engine/learn/items";
import type { Rng } from "@/engine/review/random";
import { searchTrace } from "@/lib/viz/algorithms";
import { listText } from "@/lib/viz/collections";

const lines = (xs: string[]) => xs.join("\n") + "\n";

/** A list that counts how many times its items are read, so a test can hold a search to its looks. */
const COUNTING = `class Counting:
    def __init__(self, xs):
        self.xs = xs
        self.looks = 0

    def __len__(self):
        return len(self.xs)

    def __getitem__(self, i):
        self.looks += 1
        return self.xs[i]
`;

/** n different whole numbers in order, from about `start`, with gaps of 1 to `gap`. */
function ascending(rng: Rng, n: number, start: number, gap: number): number[] {
  const xs = [start + rng.int(0, gap)];
  while (xs.length < n) xs.push(xs[xs.length - 1] + rng.int(1, gap));
  return xs;
}

/** n whole numbers in order with repeats: each of a few values appears one to three times. */
function withRepeats(rng: Rng, n: number): number[] {
  const xs: number[] = [];
  let v = rng.int(1, 9);
  while (xs.length < n) {
    const copies = rng.pick([1, 1, 2, 3]);
    for (let i = 0; i < copies && xs.length < n; i++) xs.push(v);
    v += rng.int(1, 6);
  }
  return xs;
}

const bisectLeft = (xs: readonly number[], v: number) => xs.filter((x) => x < v).length;
const bisectRight = (xs: readonly number[], v: number) => xs.filter((x) => x <= v).length;

/** A value that is not in xs: between two of its items, or beyond either end. */
function missingFor(rng: Rng, xs: readonly number[]): number {
  const missing = Array.from({ length: xs[xs.length - 1] + 3 }, (_, v) => v).filter((v) => !xs.includes(v));
  return rng.pick(missing);
}

/** A target for a search of xs: one of its items two times in three, and otherwise a value it lacks. */
const targetFor = (rng: Rng, xs: readonly number[]) => (rng.int(0, 2) > 0 ? rng.pick(xs) : missingFor(rng, xs));

/** The binary search the lesson writes, run on xs for target, with a line instead of the return. */
function searchLoop(xs: readonly number[], target: number, before: string[], during: string[], after: string[]) {
  return [
    `xs = ${listText([...xs])}`,
    ...before,
    "lo, hi = 0, len(xs) - 1",
    "while lo <= hi:",
    "    mid = (lo + hi) // 2",
    ...during,
    `    if xs[mid] == ${target}:`,
    "        break",
    `    elif xs[mid] < ${target}:`,
    "        lo = mid + 1",
    "    else:",
    "        hi = mid - 1",
    ...after,
  ];
}

const WORDS = [
  "adam",
  "batch",
  "cuda",
  "decay",
  "dropout",
  "epoch",
  "gelu",
  "grad",
  "kernel",
  "logit",
  "loss",
  "mask",
  "norm",
  "query",
  "relu",
  "seed",
  "shard",
  "token",
  "value",
  "warmup",
];

/** How many days a lorry with this limit needs, taking parcels from the front while the next fits. */
function daysNeeded(weights: readonly number[], limit: number): number {
  let days = 1;
  let load = 0;
  for (const w of weights) {
    if (load + w > limit) {
      days++;
      load = 0;
    }
    load += w;
  }
  return days;
}

const templates: Generator[] = [
  // Binary search.
  quick({
    id: "ds.binary-search.looks",
    concept: "ds.binary-search",
    slot: "bs-trace",
    seconds: 60,
    make(rng) {
      const xs = ascending(rng, rng.int(9, 15), rng.int(0, 30), rng.int(2, 9));
      const target = targetFor(rng, xs);
      const { steps, looks, answer } = searchTrace("Find a value", xs, target);
      const mids = steps.filter((s) => s.mid !== null).map((s) => s.mid);
      const item = output(
        lines(searchLoop(xs, target, ["looks = 0"], ["    looks += 1"], ["print(looks)"])),
        String(looks),
        {
          explanation:
            answer === -1
              ? `${target} is not in the list. The search looks at positions ${mids.join(", ")} before lo passes hi: ${looks} looks.`
              : `The search looks at positions ${mids.join(", ")}, and xs[${answer}] is ${target}: ${looks} looks.`,
          hints: ["Write down lo, hi and mid for each pass.", "Count a look for every pass, the last one included."],
        },
      );
      const position = answer === -1 ? bisectLeft(xs, target) : answer;
      return { ...item, wrong: mistakes(String(looks), [looks + 1, looks - 1, position, xs.length].map(String)) };
    },
  }),
  quick({
    id: "ds.binary-search.bound",
    concept: "ds.binary-search",
    slot: "bs-cost",
    seconds: 45,
    make(rng) {
      const n = rng.int(1, 9) * 10 ** rng.int(2, 9) + rng.pick([0, 0, rng.int(1, 999)]);
      const most = n.toString(2).length;
      const shown = n.toLocaleString("en-GB");
      const item = number(
        `A sorted list holds ${shown} items. At most how many items does binary search look at to find a target, or to find that it is missing?`,
        most,
        {
          check: `(${n}).bit_length()`,
          explanation: `At most ⌊log₂ n⌋ + 1 looks. 2^${most - 1} = ${(2 ** (most - 1)).toLocaleString("en-GB")} ≤ ${shown} < 2^${most}, so ⌊log₂ n⌋ = ${most - 1} and the most is ${most}.`,
          hints: ["Which power of 2 is at or just below n?", "Add one for the last look."],
        },
      );
      return {
        ...item,
        wrong: mistakes(String(most), [most - 1, most + 1, Math.ceil(n / 2), most + 2].map(String)),
      };
    },
  }),
  short({
    id: "ds.binary-search.trace",
    concept: "ds.binary-search",
    slot: "bs-trace",
    seconds: 90,
    make(rng) {
      const xs = ascending(rng, rng.int(8, 14), rng.int(0, 20), rng.int(2, 8));
      const absent = rng.int(0, 1) === 0;
      const target = absent ? missingFor(rng, xs) : rng.pick(xs);
      const { steps, answer } = searchTrace("Find a value", xs, target);
      const mids = steps.filter((s) => s.mid !== null).map((s) => s.mid as number);
      const end = steps[steps.length - 1];
      if (rng.int(0, 1) === 0 || answer !== -1) {
        return output(
          lines(searchLoop(xs, target, ["mids = []"], ["    mids.append(mid)"], ["print(mids)"])),
          listText(mids),
          {
            explanation: `${mids.map((m) => `mid ${m} holds ${xs[m]}${xs[m] === target ? ", the target" : xs[m] < target ? ", too small" : ", too big"}`).join("; ")}.${answer === -1 ? " Then lo passes hi and the loop ends." : ""}`,
            hints: ["Work out mid from lo and hi at every pass.", "Move lo past mid or hi below it, as the item says."],
          },
        );
      }
      return output(lines(searchLoop(xs, target, [], [], ["print(lo, hi)"])), `${end.lo} ${end.hi}`, {
        explanation: `${mids.map((m) => `mid ${m} holds ${xs[m]}, too ${xs[m] < target ? "small" : "big"}`).join("; ")}. The loop ends with lo = ${end.lo} past hi = ${end.hi}: lo is where ${target} would go.`,
        hints: ["Trace each pass.", "The loop stops only when lo is greater than hi."],
      });
    },
  }),
  slow({
    id: "ds.binary-search.write",
    concept: "ds.binary-search",
    slot: "bs-correct",
    make(rng) {
      const kind = rng.pick(["contains", "lookup", "words"] as const);
      if (kind === "contains") {
        const xs = ascending(rng, rng.int(6, 10), rng.int(0, 20), rng.int(2, 9));
        const t = targetFor(rng, xs);
        return program(
          `Define \`contains(xs, target)\` that returns \`True\` when \`target\` is in the sorted list \`xs\` and \`False\` otherwise, by binary search, so that it reads about \`log₂ n\` items rather than all of them as \`in\` does. Then print \`contains(${listText(xs)}, ${t})\`.`,
          {
            fileName: "contains.py",
            starterCode: "def contains(xs, target):\n    return target in xs\n",
            tests: `${COUNTING}\n\ndef test_examples():\n    xs = [2, 4, 8, 16, 32]\n    for x in xs:\n        expect_equal(contains(xs, x), True)\n    for x in [0, 3, 33]:\n        expect_equal(contains(xs, x), False)\n    expect_equal(contains([], 1), False)\n\n\ndef test_reads_few_items():\n    xs = Counting(list(range(0, 300_000, 3)))\n    expect_equal(contains(xs, 123_457), False)\n    expect_equal(xs.looks <= 36, True, f"read {xs.looks} items")\n\n\ndef test_program():\n    expect_equal(output(), ${JSON.stringify(`${xs.includes(t) ? "True" : "False"}\n`)})\n`,
          },
          `def contains(xs, target):\n    low, high = 0, len(xs) - 1\n    while low <= high:\n        middle = (low + high) // 2\n        if xs[middle] == target:\n            return True\n        elif xs[middle] < target:\n            low = middle + 1\n        else:\n            high = middle - 1\n    return False\n\n\nprint(contains(${listText(xs)}, ${t}))\n`,
          ["Keep lo and hi around the part still in doubt.", "Return as soon as xs[mid] is the target."],
        );
      }
      if (kind === "lookup") {
        const keys = ascending(rng, rng.int(5, 8), rng.int(100, 400), rng.int(3, 40));
        const values = rng.shuffle(WORDS).slice(0, keys.length);
        const pairs = keys.map((k, i) => `(${k}, "${values[i]}")`);
        const key = targetFor(rng, keys);
        const at = keys.indexOf(key);
        return program(
          `Define \`lookup(pairs, key)\`, where \`pairs\` is a list of \`(key, value)\` tuples sorted by key with no key twice. It returns the value that goes with \`key\`, or \`None\` when no pair has it, by binary search on the keys. Then print \`lookup([${pairs.join(", ")}], ${key})\`.`,
          {
            fileName: "lookup.py",
            starterCode: "def lookup(pairs, key):\n    return None\n",
            tests: `${COUNTING}\n\ndef test_examples():\n    pairs = [(1, "a"), (4, "b"), (9, "c")]\n    expect_equal(lookup(pairs, 4), "b")\n    expect_equal(lookup(pairs, 1), "a")\n    expect_equal(lookup(pairs, 9), "c")\n    expect_equal(lookup(pairs, 5), None)\n    expect_equal(lookup([], 5), None)\n\n\ndef test_reads_few_items():\n    pairs = Counting([(k, str(k)) for k in range(0, 200_000, 2)])\n    expect_equal(lookup(pairs, 100_000), "100000")\n    expect_equal(pairs.looks <= 36, True, f"read {pairs.looks} items")\n\n\ndef test_program():\n    expect_equal(output(), ${JSON.stringify(`${at === -1 ? "None" : values[at]}\n`)})\n`,
          },
          `def lookup(pairs, key):\n    low, high = 0, len(pairs) - 1\n    while low <= high:\n        middle = (low + high) // 2\n        k, v = pairs[middle]\n        if k == key:\n            return v\n        elif k < key:\n            low = middle + 1\n        else:\n            high = middle - 1\n    return None\n\n\nprint(lookup([${pairs.join(", ")}], ${key}))\n`,
          ["Compare key with the key of the pair at mid.", "Read pairs[mid] once and unpack it."],
        );
      }
      const words = [...rng.shuffle(WORDS).slice(0, rng.int(6, 10))].sort();
      const word = rng.int(0, 2) > 0 ? rng.pick(words) : rng.pick(WORDS.filter((w) => !words.includes(w)));
      const at = words.indexOf(word);
      const shown = listText(words);
      return program(
        `Define \`position(words, word)\` that returns the position of \`word\` in \`words\`, a list of words in alphabetical order with none twice, or \`-1\` when it is not there. Use binary search: strings compare alphabetically with \`<\`. Then print \`position(${shown}, "${word}")\`.`,
        {
          fileName: "position.py",
          starterCode: "def position(words, word):\n    return -1\n",
          tests: `${COUNTING}\n\ndef test_examples():\n    words = ["ant", "bee", "cat", "dog"]\n    for i, w in enumerate(words):\n        expect_equal(position(words, w), i)\n    expect_equal(position(words, "cow"), -1)\n    expect_equal(position(words, "zebra"), -1)\n    expect_equal(position([], "ant"), -1)\n\n\ndef test_reads_few_items():\n    words = Counting([f"w{i:06d}" for i in range(100_000)])\n    expect_equal(position(words, "w076543"), 76543)\n    expect_equal(words.looks <= 36, True, f"read {words.looks} items")\n\n\ndef test_program():\n    expect_equal(output(), ${JSON.stringify(`${at}\n`)})\n`,
        },
        `def position(words, word):\n    low, high = 0, len(words) - 1\n    while low <= high:\n        middle = (low + high) // 2\n        if words[middle] == word:\n            return middle\n        elif words[middle] < word:\n            low = middle + 1\n        else:\n            high = middle - 1\n    return -1\n\n\nprint(position(${shown}, "${word}"))\n`,
        ["The search in the lesson works on anything that compares with <.", "Return -1 once lo passes hi."],
      );
    },
  }),

  // Searching for a boundary.
  quick({
    id: "ds.bisect.left-right",
    concept: "ds.bisect",
    slot: "bi-module",
    seconds: 40,
    make(rng) {
      const xs = withRepeats(rng, rng.int(6, 10));
      const v = rng.int(0, 3) > 0 ? rng.pick(xs) : rng.int(xs[0] - 1, xs[xs.length - 1] + 1);
      const left = rng.int(0, 1) === 0;
      const name = left ? "bisect_left" : "bisect_right";
      const right = left ? bisectLeft(xs, v) : bisectRight(xs, v);
      const other = left ? bisectRight(xs, v) : bisectLeft(xs, v);
      const item = output(
        lines(["import bisect", "", `xs = ${listText(xs)}`, `print(bisect.${name}(xs, ${v}))`]),
        String(right),
        {
          explanation: left
            ? `bisect_left gives the first position whose item is at least ${v}: position ${right}${right < xs.length ? `, which holds ${xs[right]}` : ", past the end"}.`
            : `bisect_right gives the first position whose item is more than ${v}: position ${right}${right < xs.length ? `, which holds ${xs[right]}` : ", past the end"}.`,
          hints: [
            left
              ? "bisect_left lands before any copies of the value."
              : "bisect_right lands after any copies of the value.",
            "Count positions from 0.",
          ],
        },
      );
      return { ...item, wrong: mistakes(String(right), [other, right + 1, right - 1, -1].map(String)) };
    },
  }),
  quick({
    id: "ds.bisect.count",
    concept: "ds.bisect",
    slot: "bi-module",
    seconds: 55,
    make(rng) {
      const xs = withRepeats(rng, rng.int(7, 11));
      const a = rng.pick(xs);
      const b = rng.pick(xs.filter((x) => x >= a));
      const count = bisectRight(xs, b) - bisectLeft(xs, a);
      const item = output(
        lines([
          "import bisect",
          "",
          `xs = ${listText(xs)}`,
          `print(bisect.bisect_right(xs, ${b}) - bisect.bisect_left(xs, ${a}))`,
        ]),
        String(count),
        {
          explanation: `bisect_right(xs, ${b}) is ${bisectRight(xs, b)}, just after the last ${b}, and bisect_left(xs, ${a}) is ${bisectLeft(xs, a)}, the first ${a}. The difference counts the items from ${a} to ${b}: ${count}.`,
          hints: ["Work out each call on its own.", "Which items lie between the two positions?"],
        },
      );
      return {
        ...item,
        wrong: mistakes(
          String(count),
          [bisectLeft(xs, b) - bisectLeft(xs, a), bisectRight(xs, b) - bisectRight(xs, a), count + 1, count - 1].map(
            String,
          ),
        ),
      };
    },
  }),
  short({
    id: "ds.bisect.answer",
    concept: "ds.bisect",
    slot: "bi-answer",
    seconds: 100,
    make(rng) {
      if (rng.int(0, 1) === 0) {
        const cube = rng.int(0, 1) === 0;
        const n = cube ? rng.int(30, 9000) : rng.int(30, 2000);
        const p = cube ? 3 : 2;
        let r = 0;
        while ((r + 1) ** p <= n) r++;
        const power = cube ? "mid * mid * mid" : "mid * mid";
        return output(
          lines([
            "def root(n):",
            "    lo, hi = 0, n + 1",
            "    while lo < hi:",
            "        mid = (lo + hi) // 2",
            `        if ${power} > n:`,
            "            hi = mid",
            "        else:",
            "            lo = mid + 1",
            "    return lo - 1",
            "",
            "",
            `print(root(${n}))`,
          ]),
          String(r),
          {
            explanation: `The loop ends on the smallest whole number whose ${cube ? "cube" : "square"} is more than ${n}, and root answers one less: ${r}${cube ? "³" : "²"} = ${r ** p} ≤ ${n} < ${(r + 1) ** p} = ${r + 1}${cube ? "³" : "²"}, so ${r}.`,
            hints: ["What does the loop find: the first mid for which what holds?", "Then take one away."],
          },
        );
      }
      const weights = Array.from({ length: rng.int(5, 8) }, () => rng.int(1, 9));
      const days = rng.int(2, 4);
      let limit = Math.max(...weights);
      while (daysNeeded(weights, limit) > days) limit++;
      const shown = `${weights.slice(0, -1).join(", ")} and ${weights[weights.length - 1]}`;
      return number(
        `${weights.length} parcels weigh ${shown} kg and must leave in that order. Each day a lorry takes parcels from the front of the queue for as long as the day's load, with the next one added, stays at or below its limit. What is the smallest whole-kilogram limit that ships them all in ${days} days?`,
        limit,
        {
          check: `(lambda ws: min(c for c in range(max(ws), sum(ws) + 1) if (lambda c: __import__('functools').reduce(lambda s, w: (s[0] + 1, w) if s[1] + w > c else (s[0], s[1] + w), ws, (1, 0))[0])(c) <= ${days}))([${weights.join(", ")}])`,
          explanation: `With ${limit} kg the parcels fit in ${daysNeeded(weights, limit)} ${daysNeeded(weights, limit) === 1 ? "day" : "days"}; with ${limit - 1} kg they ${limit - 1 < Math.max(...weights) ? "cannot all be carried, as the heaviest weighs more" : `need ${daysNeeded(weights, limit - 1)}`}. A larger limit never needs more days, so ${limit} is the boundary.`,
          hints: [
            "The limit is at least the heaviest parcel.",
            "Try a limit, fill each day in turn, and count the days.",
          ],
        },
      );
    },
  }),
  slow({
    id: "ds.bisect.write",
    concept: "ds.bisect",
    slot: "bi-answer",
    make(rng) {
      const kind = rng.pick(["last", "cube", "flags"] as const);
      if (kind === "last") {
        const xs = withRepeats(rng, rng.int(6, 9));
        const v = rng.int(xs[0] - 2, xs[xs.length - 1] + 2);
        const answer = bisectRight(xs, v) - 1;
        return program(
          `Define \`last_at_most(xs, v)\` that returns the position of the last item of the sorted list \`xs\` that is at most \`v\`, or \`-1\` when every item is more than \`v\`. Write the boundary search yourself, without the \`bisect\` module, so that it reads about \`log₂ n\` items. Then print \`last_at_most(${listText(xs)}, ${v})\`.`,
          {
            fileName: "last.py",
            starterCode: "def last_at_most(xs, v):\n    return -1\n",
            tests: `${COUNTING}\n\ndef test_examples():\n    xs = [2, 4, 4, 4, 7]\n    expect_equal(last_at_most(xs, 4), 3)\n    expect_equal(last_at_most(xs, 5), 3)\n    expect_equal(last_at_most(xs, 1), -1)\n    expect_equal(last_at_most(xs, 7), 4)\n    expect_equal(last_at_most(xs, 100), 4)\n    expect_equal(last_at_most([], 3), -1)\n\n\ndef test_reads_few_items():\n    xs = Counting(list(range(0, 200_000, 2)))\n    expect_equal(last_at_most(xs, 100_001), 50_000)\n    expect_equal(xs.looks <= 36, True, f"read {xs.looks} items")\n\n\ndef test_program():\n    expect_equal(output(), ${JSON.stringify(`${answer}\n`)})\n`,
          },
          `def last_at_most(xs, v):\n    low, high = 0, len(xs)\n    while low < high:\n        middle = (low + high) // 2\n        if xs[middle] <= v:\n            low = middle + 1\n        else:\n            high = middle\n    return low - 1\n\n\nprint(last_at_most(${listText(xs)}, ${v}))\n`,
          [
            "Find the first position whose item is more than v.",
            "The last item at most v is just before that boundary.",
          ],
        );
      }
      if (kind === "cube") {
        const n = rng.int(10, 999_999);
        let r = 0;
        while ((r + 1) ** 3 <= n) r++;
        return program(
          `Define \`cube_root(n)\` that returns the largest whole number \`r\` with \`r ** 3 <= n\`, for a whole number \`n >= 0\`. Search on the answer between 0 and \`n\`, with whole numbers only, so that it is exact even for numbers of sixty digits, where \`n ** (1 / 3)\` is not. Then print \`cube_root(${n})\`.`,
          {
            fileName: "cube_root.py",
            starterCode: "def cube_root(n):\n    return round(n ** (1 / 3))\n",
            tests: `def test_small():\n    for n, r in [(0, 0), (1, 1), (7, 1), (8, 2), (26, 2), (27, 3), (1000, 10), (999, 9)]:\n        expect_equal(cube_root(n), r, f"cube_root({n})")\n\n\ndef test_huge():\n    r = 10 ** 20 + 12345\n    expect_equal(cube_root(r ** 3), r)\n    expect_equal(cube_root(r ** 3 - 1), r - 1)\n    expect_equal(cube_root((r + 1) ** 3 - 1), r)\n\n\ndef test_program():\n    expect_equal(output(), ${JSON.stringify(`${r}\n`)})\n`,
          },
          `def cube_root(n):\n    low, high = 0, n + 1\n    while low < high:\n        middle = (low + high) // 2\n        if middle ** 3 > n:\n            high = middle\n        else:\n            low = middle + 1\n    return low - 1\n\n\nprint(cube_root(${n}))\n`,
          ["Find the first whole number whose cube is more than n.", "The answer is one less than that boundary."],
        );
      }
      const k = rng.int(0, 30);
      const total = k + rng.int(0, 30);
      return program(
        `A list of booleans is \`False\` up to some position and \`True\` from there on. Define \`first_true(flags)\` that returns the position of the first \`True\`, or \`len(flags)\` when there is none, reading about \`log₂ n\` items. Then print \`first_true([False] * ${k} + [True] * ${total - k})\`.`,
        {
          fileName: "first_true.py",
          starterCode: "def first_true(flags):\n    return 0\n",
          tests: `${COUNTING}\n\ndef test_examples():\n    expect_equal(first_true([False, False, True, True]), 2)\n    expect_equal(first_true([True]), 0)\n    expect_equal(first_true([False, False]), 2)\n    expect_equal(first_true([]), 0)\n\n\ndef test_reads_few_items():\n    flags = Counting([False] * 65_432 + [True] * 34_568)\n    expect_equal(first_true(flags), 65_432)\n    expect_equal(flags.looks <= 36, True, f"read {flags.looks} items")\n\n\ndef test_program():\n    expect_equal(output(), ${JSON.stringify(`${k}\n`)})\n`,
        },
        `def first_true(flags):\n    low, high = 0, len(flags)\n    while low < high:\n        middle = (low + high) // 2\n        if flags[middle]:\n            high = middle\n        else:\n            low = middle + 1\n    return low\n\n\nprint(first_true([False] * ${k} + [True] * ${total - k}))\n`,
        ["Keep lo and hi either side of the first True.", "When flags[mid] is True, the answer is mid or before it."],
      );
    },
  }),
];

export const generators = generated(templates);

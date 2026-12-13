import "server-only";
import { mistakes } from "@/content/algebra";
import { bug, counted, number, quick, retry, short } from "@/content/make";
import { generated, type Generator } from "@/engine/learn/items";
import type { Rng } from "@/engine/review/random";

const lines = (xs: string[]) => xs.join("\n") + "\n";

/** Wrong whole-number answers that are not the answer, none of them below zero. */
function near(answer: number, tries: number[]) {
  return mistakes(String(answer), tries.map(String)).filter((w) => Number(w) >= 0);
}

/** A float as Python prints it, for the moderate values these programs give. */
const pyFloat = (x: number) => (Number.isInteger(x) ? x.toFixed(1) : String(x));

/** A list of strings as Python prints it. */
const pyList = (xs: string[]) => `[${xs.map((x) => `'${x}'`).join(", ")}]`;

/** Programs from changes under review, each with one wrong line, what it prints and what it should print. */
function scenario(rng: Rng) {
  const kind = rng.pick(["mean", "count", "dedupe"] as const);
  if (kind === "mean") {
    const n = rng.pick([2, 3, 4]);
    const xs = rng.shuffle([2, 4, 6, 8, 10, 12, 14, 16]).slice(0, rng.pick([5, 8]));
    const window = xs.slice(-n);
    const sum = window.reduce((a, b) => a + b, 0);
    const program = lines([
      "def mean_of_last(xs, n):",
      "    window = xs[-n:]",
      "    return sum(window) / len(xs)",
      "",
      "",
      `print(mean_of_last([${xs.join(", ")}], ${n}))`,
    ]);
    return {
      program,
      fix: { line: 3, to: "return sum(window) / len(window)", others: [1, 2, 6] },
      should: pyFloat(sum / n),
      does: pyFloat(sum / xs.length),
      explanation: `The mean of the last ${n} divides their sum by how many there are, len(window), not by the length of the whole list.`,
    };
  }
  if (kind === "count") {
    const limit = rng.pick([5, 10, 50]);
    const xs = rng.shuffle([limit - 3, limit, limit + 2, limit, limit + 7, limit - 1]).slice(0, 5);
    if (!xs.includes(limit)) xs[0] = limit;
    const program = lines([
      "def count_above(xs, limit):",
      "    count = 0",
      "    for x in xs:",
      "        if x >= limit:",
      "            count += 1",
      "    return count",
      "",
      "",
      `print(count_above([${xs.join(", ")}], ${limit}))`,
    ]);
    return {
      program,
      fix: { line: 4, to: "if x > limit:", others: [2, 3, 5] },
      should: String(xs.filter((x) => x > limit).length),
      does: String(xs.filter((x) => x >= limit).length),
      explanation: `Above ${limit} means more than ${limit}, so a value equal to ${limit} must not count: x > limit, not x >= limit.`,
    };
  }
  const items = rng.pick([
    ["a", "b", "a", "c", "b"],
    ["lr", "seed", "lr", "lr", "steps"],
    ["x", "y", "y", "z", "x"],
  ]);
  const unique = items.filter((x, i) => items.indexOf(x) === i);
  const repeats = items.filter((x, i) => items.indexOf(x) !== i);
  const program = lines([
    "def dedupe(items):",
    "    seen = set()",
    "    out = []",
    "    for item in items:",
    "        if item in seen:",
    "            out.append(item)",
    "        seen.add(item)",
    "    return out",
    "",
    "",
    `print(dedupe([${items.map((x) => `"${x}"`).join(", ")}]))`,
  ]);
  return {
    program,
    fix: { line: 5, to: "if item not in seen:", others: [2, 6, 7] },
    should: pyList(unique),
    does: pyList(repeats),
    explanation:
      "The test is the wrong way round: it keeps an item only when it has been seen before, which collects the repeats. It should keep an item the first time it appears: if item not in seen.",
  };
}

/** Lists for the median question, with how the change's median fares on each. */
const MEDIAN_CASES: { list: number[]; wrong: boolean }[] = [
  { list: [3, 1, 2], wrong: false },
  { list: [9, 4, 7, 1, 5], wrong: false },
  { list: [5], wrong: false },
  { list: [4, 1, 3, 2], wrong: true },
  { list: [2, 2, 8, 8], wrong: true },
  { list: [1, 3, 3, 5], wrong: false },
  { list: [10, 20], wrong: true },
  { list: [], wrong: true },
];

/** Old versions of clip, each wrong somewhere. */
const OLD_CLIPS: { body: string[]; at: (x: number, lo: number, hi: number) => number }[] = [
  {
    body: ["    if x < lo:", "        return lo", "    if x >= hi:", "        return hi - 1", "    return x"],
    at: (x, lo, hi) => (x < lo ? lo : x >= hi ? hi - 1 : x),
  },
  {
    body: ["    if x < lo:", "        return hi", "    if x > hi:", "        return hi", "    return x"],
    at: (x, lo, hi) => (x < lo ? hi : x > hi ? hi : x),
  },
  {
    body: ["    if x <= lo:", "        return lo + 1", "    if x > hi:", "        return hi", "    return x"],
    at: (x, lo, hi) => (x <= lo ? lo + 1 : x > hi ? hi : x),
  },
];

const templates: Generator[] = [
  // Reviewing.
  quick({
    id: "design.reviewing.bug",
    concept: "design.reviewing",
    slot: "rv-order",
    seconds: 50,
    make(rng) {
      return retry(() => {
        const s = scenario(rng);
        if (s.should === s.does) return null;
        return bug(rng, s.program, s.fix, s.should, s.does, {
          explanation: s.explanation,
          hints: ["Run the program in your head on the values in the last line.", "Which line decides the answer?"],
        });
      });
    },
  }),
  quick({
    id: "design.reviewing.edges",
    concept: "design.reviewing",
    slot: "rv-order",
    seconds: 60,
    make(rng) {
      return retry(() => {
        const cases = rng.shuffle(MEDIAN_CASES).slice(0, 5);
        const answer = cases.filter((c) => c.wrong).length;
        if (answer === 0 || answer === cases.length) return null;
        const wrong = near(answer, [answer + 1, answer - 1, cases.filter((c) => c.list.length === 0).length, 5]).filter(
          (w) => Number(w) > 0,
        );
        if (wrong.length < 3) return null;
        const code = lines([
          "import statistics",
          "",
          "",
          "def median(xs):",
          "    xs = sorted(xs)",
          "    return xs[len(xs) // 2]",
          "",
          "",
          "wrong = 0",
          `for xs in [${cases.map((c) => `[${c.list.join(", ")}]`).join(", ")}]:`,
          "    try:",
          "        if median(xs) != statistics.median(xs):",
          "            wrong += 1",
          "    except IndexError:",
          "        wrong += 1",
        ]);
        const bad = cases.filter((c) => c.wrong).map((c) => `[${c.list.join(", ")}]`);
        return {
          ...number(
            "A pull request adds `median`, and its one test, on `[3, 1, 2]`, passes. Checked against `statistics.median`, how many of these lists get a wrong answer or an error?",
            answer,
            {
              code,
              run: { value: "wrong" },
              explanation: `An even-length list has two middle values, whose mean is the median, but the change takes the upper one, and an empty list raises IndexError. ${bad.join(", ")} ${answer === 1 ? "goes" : "go"} wrong: ${answer}. A list whose two middle values are equal comes out right by luck.`,
              hints: ["Odd lengths are fine.", "For an even length, are the two middle values equal?"],
            },
          ),
          wrong,
        };
      });
    },
  }),
  short({
    id: "design.reviewing.regression",
    concept: "design.reviewing",
    slot: "rv-comments",
    seconds: 75,
    difficulty: 0.5,
    make(rng) {
      return retry(() => {
        const old = rng.pick(OLD_CLIPS);
        const [lo, hi] = rng.pick([
          [0, 10],
          [1, 5],
          [10, 20],
        ]);
        const pool = [lo - 5, lo, lo + 1, Math.floor((lo + hi) / 2), hi - 1, hi, hi + 5];
        const cases = rng
          .shuffle(pool)
          .slice(0, 4)
          .sort((a, b) => a - b);
        const right = (x: number) => Math.max(lo, Math.min(x, hi));
        const failing = cases.filter((x) => old.at(x, lo, hi) !== right(x));
        if (failing.length === 0 || failing.length === cases.length) return null;
        const code = lines([
          "def clip_old(x, lo, hi):",
          ...old.body,
          "",
          "",
          "def clip_new(x, lo, hi):",
          "    return max(lo, min(x, hi))",
          "",
          "",
          `cases = [${cases.join(", ")}]`,
        ]);
        return number(
          `A pull request replaces \`clip_old\` with \`clip_new\`, and adds a test for each value in \`cases\`, with lo = ${lo} and hi = ${hi}, expecting what \`clip_new\` gives. How many of those tests fail on the old code, and so test the fix?`,
          failing.length,
          {
            code,
            run: { value: `sum(clip_old(x, ${lo}, ${hi}) != clip_new(x, ${lo}, ${hi}) for x in cases)` },
            explanation: `The two disagree at ${failing.join(", ")}, so ${counted(failing.length, "test")} would fail on the old code. The others pass either way, and test nothing about the fix.`,
            hints: [
              "Work out clip_old and clip_new for each case.",
              "Look hardest at lo, hi and the values beyond them.",
            ],
          },
        );
      });
    },
  }),

  // Pull requests.
  quick({
    id: "design.pull-requests.diffstat",
    concept: "design.pull-requests",
    slot: "pr-small",
    seconds: 55,
    make(rng) {
      return retry(() => {
        const base = rng
          .shuffle([
            "import json",
            "def load(path):",
            "    with open(path) as f:",
            "        return json.load(f)",
            "def save(path, data):",
            "    with open(path, 'w') as f:",
            "        json.dump(data, f)",
            "VERSION = 3",
          ])
          .slice(0, 6);
        const fresh = ["def size(path):", "    return len(load(path))", "VERSION = 4", "LIMIT = 100"];
        const insert = rng.int(0, 2);
        const remove = rng.int(0, 2);
        const change = rng.int(0, 1);
        const kept = [...base];
        const removedAt = rng.shuffle(kept.map((_, i) => i)).slice(0, remove + change);
        const changedAt = removedAt.slice(remove);
        const now = kept.flatMap((line, i) =>
          changedAt.includes(i) ? [`${line}  # changed`] : removedAt.includes(i) ? [] : [line],
        );
        const added = rng.shuffle(fresh).slice(0, insert);
        const newLines = [...now, ...added];
        const answer = insert + change;
        if (answer === 0) return null;
        const wrong = near(answer, [insert, answer + remove, answer + 1, newLines.length - base.length]).filter(
          (w) => Number(w) > 0,
        );
        if (wrong.length < 3) return null;
        const literal = (xs: string[]) => `[\n${xs.map((x) => `    ${JSON.stringify(x)},`).join("\n")}\n]`;
        const code = lines([`old = ${literal(base)}`, `new = ${literal(newLines)}`]);
        return {
          ...number(
            "A diff compares `old` and `new` line by line. How many lines does it add? A changed line counts as one removed and one added.",
            answer,
            {
              code,
              run: { value: 'sum(1 for line in __import__("difflib").ndiff(old, new) if line.startswith("+ "))' },
              explanation: `${counted(insert, "new line")} at the end, and ${counted(change, "changed line")}, each of which the diff shows as removed and added again: ${answer} added.`,
              hints: [
                "Match the lines that are the same in both.",
                "A line with anything changed is a different line.",
              ],
            },
          ),
          wrong,
        };
      });
    },
  }),
  quick({
    id: "design.pull-requests.flaky",
    concept: "design.pull-requests",
    slot: "pr-flaky",
    seconds: 55,
    make(rng) {
      return retry(() => {
        const p = rng.pick([1, 2, 3, 4, 5, 8, 10, 15]);
        const n = rng.pick([3, 4, 5, 6, 8, 10, 12, 20]);
        const exact = 100 * (1 - (1 - p / 100) ** n);
        if (Math.abs((exact % 1) - 0.5) < 0.01) return null;
        const answer = Math.round(exact);
        const wrong = near(answer, [Math.min(100, p * n), p, answer + 5, 100 - answer]).filter(
          (w) => Number(w) > 0 && Number(w) <= 100,
        );
        if (wrong.length < 3 || answer === 0) return null;
        return {
          ...number(
            `A flaky test fails in ${p}% of runs, independently. Each pull request runs it ${n} times across its CI jobs. To the nearest per cent, what is the chance that a pull request sees it fail at least once?`,
            answer,
            {
              check: `round(100 * (1 - (1 - ${p} / 100) ** ${n}))`,
              explanation: `All ${n} runs pass with chance ${(1 - p / 100).toFixed(2)} ** ${n}, so at least one fails with chance 1 minus that: about ${answer}%. A small flake rate, multiplied across runs, blocks a real share of pull requests.`,
              hints: ["Work out the chance that every run passes.", `Then take it from 1.`],
            },
          ),
          wrong,
        };
      });
    },
  }),
  short({
    id: "design.pull-requests.bisect",
    concept: "design.pull-requests",
    slot: "pr-small",
    seconds: 50,
    difficulty: 0.5,
    make(rng) {
      const n = rng.int(12, 2000);
      const answer = Math.ceil(Math.log2(n));
      return number(
        `A bug came in with one of the last ${n} commits: the release before them was good, and the newest of them is bad. git bisect tests the commit in the middle of those that could be first bad each time. At most, how many commits must it test to be sure which one brought the bug in?`,
        answer,
        {
          check: `__import__("math").ceil(__import__("math").log2(${n}))`,
          explanation: `Each test halves what is left, so ${n} commits take at most the number of halvings to get down to one: ${answer}, since 2 ** ${answer} = ${2 ** answer} is the first power of 2 to reach ${n}. Small commits, each about one thing, make the one bisect finds easy to read.`,
          hints: ["Each test halves the commits that could be first bad.", "Which power of 2 first reaches the count?"],
        },
      );
    },
  }),
];

export const generators = generated(templates);

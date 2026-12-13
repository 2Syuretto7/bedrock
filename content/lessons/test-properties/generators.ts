import "server-only";
import { mistakes } from "@/content/algebra";
import { number, output, quick, retry, short, word } from "@/content/make";
import { generated, type Generator } from "@/engine/learn/items";
import type { Rng } from "@/engine/review/random";
import { listText } from "@/lib/viz/collections";

const lines = (xs: string[]) => xs.join("\n") + "\n";

type Kind = "round trip" | "idempotence" | "oracle" | "invariant" | "metamorphic";
const KINDS: Kind[] = ["round trip", "idempotence", "oracle", "invariant", "metamorphic"];
const ACCEPT: Record<Kind, string[]> = {
  "round trip": ["round-trip", "a round trip"],
  idempotence: ["idempotent", "idempotency"],
  oracle: ["an oracle", "differential"],
  invariant: ["an invariant"],
  metamorphic: ["metamorphic relation", "a metamorphic relation"],
};

/**
 * A property for the learner to name: `$` and `@` stand for its variables,
 * whose names are picked from `names`. `setup` defines whatever the property
 * calls, so the bank can check it holds on `samples`.
 */
type Property = {
  kind: Kind;
  /** The function the property is about. */
  of: string;
  text: string;
  every: string;
  names: [string, string?][];
  setup: string[];
  samples: string;
  /** For the explanation: what the property compares. */
  why: string;
};

const PROPERTIES: Property[] = [
  // Round trips.
  {
    kind: "round trip",
    of: "json.dumps",
    text: "json.loads(json.dumps($)) == $",
    every: "list of whole numbers",
    names: [["xs"], ["items"], ["values"]],
    setup: ["import json"],
    samples: "[[], [1, 2], [3, -4, 5]]",
    why: "json.loads undoes json.dumps, so going there and back must give the input",
  },
  {
    kind: "round trip",
    of: "bytes.hex",
    text: "bytes.fromhex($.hex()) == $",
    every: "bytes value",
    names: [["data"], ["raw"], ["blob"]],
    setup: [],
    samples: '[b"", b"\\x00\\xff", b"abc"]',
    why: "bytes.fromhex undoes .hex(), so going there and back must give the input",
  },
  {
    kind: "round trip",
    of: "str",
    text: "int(str($)) == $",
    every: "whole number",
    names: [["n"], ["k"], ["count"]],
    setup: [],
    samples: "[0, -7, 12345]",
    why: "int undoes str on a whole number, so going there and back must give the input",
  },
  {
    kind: "round trip",
    of: "quote",
    text: "unquote(quote($)) == $",
    every: "string",
    names: [["s"], ["text"], ["path"]],
    setup: ["from urllib.parse import quote, unquote"],
    samples: '["", "a b", "x/y?z=1&e"]',
    why: "unquote undoes quote, so going there and back must give the input",
  },
  {
    kind: "round trip",
    of: "zlib.compress",
    text: "zlib.decompress(zlib.compress($)) == $",
    every: "bytes value",
    names: [["data"], ["raw"], ["payload"]],
    setup: ["import zlib"],
    samples: '[b"", b"aaaa", b"hello"]',
    why: "zlib.decompress undoes zlib.compress, so going there and back must give the input",
  },
  // Idempotence.
  {
    kind: "idempotence",
    of: "str.strip",
    text: "$.strip().strip() == $.strip()",
    every: "string",
    names: [["s"], ["line"], ["text"]],
    setup: [],
    samples: '["", "  a b ", "x"]',
    why: "strip is applied to its own output and must change nothing more",
  },
  {
    kind: "idempotence",
    of: "sorted",
    text: "sorted(sorted($)) == sorted($)",
    every: "list of whole numbers",
    names: [["xs"], ["items"], ["values"]],
    setup: [],
    samples: "[[], [2, 1], [3, 1, 2, 1]]",
    why: "sorted is applied to its own output and must change nothing more",
  },
  {
    kind: "idempotence",
    of: "squash",
    text: "squash(squash($)) == squash($)",
    every: "string",
    names: [["s"], ["line"], ["text"]],
    setup: ["def squash(s):", '    return " ".join(s.split())'],
    samples: '["", "  a   b ", "x"]',
    why: "squash is applied to its own output and must change nothing more",
  },
  {
    kind: "idempotence",
    of: "normpath",
    text: "normpath(normpath($)) == normpath($)",
    every: "path string",
    names: [["p"], ["path"], ["name"]],
    setup: ["from os.path import normpath"],
    samples: '["a//b/../c", "./x", "/"]',
    why: "normpath is applied to its own output and must change nothing more",
  },
  {
    kind: "idempotence",
    of: "dedupe",
    text: "dedupe(dedupe($)) == dedupe($)",
    every: "list",
    names: [["xs"], ["items"], ["tags"]],
    setup: ["def dedupe(xs):", "    return list(dict.fromkeys(xs))"],
    samples: '[[], [1, 1, 2], ["b", "a", "b"]]',
    why: "dedupe is applied to its own output and must change nothing more",
  },
  // Oracles.
  {
    kind: "oracle",
    of: "my_sort",
    text: "my_sort($) == sorted($)",
    every: "list of whole numbers",
    names: [["xs"], ["items"], ["values"]],
    setup: [
      "def my_sort(xs):",
      "    out = []",
      "    for x in xs:",
      "        k = len(out)",
      "        while k > 0 and out[k - 1] > x:",
      "            k -= 1",
      "        out.insert(k, x)",
      "    return out",
    ],
    samples: "[[], [2, 1], [3, 1, 2, 1]]",
    why: "sorted is a trusted version that my_sort must agree with on every input",
  },
  {
    kind: "oracle",
    of: "fast_median",
    text: "fast_median($) == statistics.median($)",
    every: "non-empty list of whole numbers",
    names: [["xs"], ["values"], ["times"]],
    setup: [
      "import statistics",
      "def fast_median(xs):",
      "    s = sorted(xs)",
      "    m = len(s) // 2",
      "    return s[m] if len(s) % 2 else (s[m - 1] + s[m]) / 2",
    ],
    samples: "[[1], [3, 1, 2], [4, 1, 3, 2]]",
    why: "statistics.median is a trusted version that fast_median must agree with on every input",
  },
  {
    kind: "oracle",
    of: "isqrt_newton",
    text: "isqrt_newton($) == math.isqrt($)",
    every: "whole number from 0 up",
    names: [["n"], ["k"], ["size"]],
    setup: [
      "import math",
      "def isqrt_newton(n):",
      "    x = n",
      "    while x * x > n:",
      "        x = (x + n // x) // 2",
      "    return x",
    ],
    samples: "[0, 1, 15, 16, 99]",
    why: "math.isqrt is a trusted version that isqrt_newton must agree with on every input",
  },
  {
    kind: "oracle",
    of: "count_bits",
    text: 'count_bits($) == bin($).count("1")',
    every: "whole number from 0 up",
    names: [["n"], ["k"], ["mask"]],
    setup: ["def count_bits(n):", "    c = 0", "    while n:", "        n &= n - 1", "        c += 1", "    return c"],
    samples: "[0, 1, 7, 8, 255]",
    why: 'bin(n).count("1") is a slow, plainly right version that count_bits must agree with on every input',
  },
  // Invariants.
  {
    kind: "invariant",
    of: "my_sort",
    text: "len(my_sort($)) == len($)",
    every: "list of whole numbers",
    names: [["xs"], ["items"], ["values"]],
    setup: ["def my_sort(xs):", "    return sorted(xs)"],
    samples: "[[], [2, 1], [3, 1, 2, 1]]",
    why: "my_sort runs once, and the length of its output must equal the length of its input",
  },
  {
    kind: "invariant",
    of: "shuffle_copy",
    text: "Counter(shuffle_copy($)) == Counter($)",
    every: "list",
    names: [["xs"], ["cards"], ["items"]],
    setup: [
      "from collections import Counter",
      "import random",
      "def shuffle_copy(xs):",
      "    out = list(xs)",
      "    random.Random(0).shuffle(out)",
      "    return out",
    ],
    samples: '[[], [1, 1, 2], ["b", "a"]]',
    why: "shuffle_copy runs once, and the items of its output, counted, must equal those of its input",
  },
  {
    kind: "invariant",
    of: "rotate",
    text: "sum(rotate($, 3)) == sum($)",
    every: "list of whole numbers",
    names: [["xs"], ["ring"], ["values"]],
    setup: [
      "def rotate(xs, k):",
      "    if not xs:",
      "        return []",
      "    k %= len(xs)",
      "    return xs[k:] + xs[:k]",
    ],
    samples: "[[], [5], [1, 2, 3, 4]]",
    why: "rotate runs once, and the total of its output must equal the total of its input",
  },
  {
    kind: "invariant",
    of: "dedupe",
    text: "set(dedupe($)) == set($)",
    every: "list",
    names: [["xs"], ["items"], ["tags"]],
    setup: ["def dedupe(xs):", "    return list(dict.fromkeys(xs))"],
    samples: '[[], [1, 1, 2], ["b", "a", "b"]]',
    why: "dedupe runs once, and the set of items in its output must equal the set in its input",
  },
  // Metamorphic relations.
  {
    kind: "metamorphic",
    of: "count_words",
    text: "count_words($.upper()) == count_words($)",
    every: "string",
    names: [["s"], ["text"], ["line"]],
    setup: ["def count_words(s):", "    return len(s.split())"],
    samples: '["", "a b", "Hello  world again"]',
    why: "count_words runs twice, on a text and on that text in capitals, and the two results must be equal, though neither right answer is known",
  },
  {
    kind: "metamorphic",
    of: "total",
    text: "total($ + @) == total($) + total(@)",
    every: "two lists of whole numbers",
    names: [
      ["xs", "ys"],
      ["a", "b"],
      ["left", "right"],
    ],
    setup: ["def total(xs):", "    return sum(xs)"],
    samples: "[[], [1], [2, 3]]",
    why: "total runs three times, on two lists and on the two joined, and the results must add up, though no right answer is known",
  },
  {
    kind: "metamorphic",
    of: "distance",
    text: "distance($, @) == distance(@, $)",
    every: "two strings",
    names: [
      ["a", "b"],
      ["s", "t"],
      ["first", "second"],
    ],
    setup: [
      "def distance(a, b):",
      "    row = list(range(len(b) + 1))",
      "    for i, x in enumerate(a, 1):",
      "        prev, row[0] = row[0], i",
      "        for j, y in enumerate(b, 1):",
      "            prev, row[j] = row[j], min(row[j] + 1, row[j - 1] + 1, prev + (x != y))",
      "    return row[-1]",
    ],
    samples: '["", "cat", "cart"]',
    why: "distance runs twice, with its arguments swapped, and the two results must be equal, though neither right answer is known",
  },
  {
    kind: "metamorphic",
    of: "longest_run",
    text: "longest_run($[::-1]) == longest_run($)",
    every: "string",
    names: [["s"], ["text"], ["dna"]],
    setup: [
      "def longest_run(s):",
      "    best = run = 0",
      "    for k, c in enumerate(s):",
      "        run = run + 1 if k and s[k - 1] == c else 1",
      "        best = max(best, run)",
      "    return best",
    ],
    samples: '["", "abba", "aaab"]',
    why: "longest_run runs twice, on a text and on it reversed, and the two results must be equal, though neither right answer is known",
  },
];

function propertyCheck(p: Property, a: string, b: string | undefined): string {
  const setup = JSON.stringify(lines(p.setup));
  const text = p.text.replaceAll("$", a).replaceAll("@", b ?? "");
  const holds = b
    ? `all((lambda ${a}, ${b}: ${text})(u, v) for u in ${p.samples} for v in ${p.samples})`
    : `all((lambda ${a}: ${text})(u) for u in ${p.samples})`;
  return `[exec(${setup}, globals()), ${JSON.stringify(p.kind)} if ${holds} else "broken"][1]`;
}

/** Buggy sorts, each with the properties it fails on INPUTS. */
const SORT_BUGS: { body: string[]; fails: string[]; why: string }[] = [
  { body: ["    return xs"], fails: ["in_order", "first_is_least"], why: "returns its input as it is" },
  {
    body: ["    return sorted(xs, reverse=True)"],
    fails: ["in_order", "first_is_least"],
    why: "sorts largest first",
  },
  {
    body: ["    return sorted(set(xs))"],
    fails: ["same_length", "same_items", "same_total"],
    why: "drops repeated items",
  },
  {
    body: ["    return [min(xs)] * len(xs) if xs else []"],
    fails: ["same_items", "same_total"],
    why: "repeats the smallest item",
  },
  {
    body: ["    return sorted(xs)[:-1]"],
    fails: ["same_length", "same_items", "same_total"],
    why: "drops the largest item",
  },
  {
    body: ["    out = sorted(xs)", "    return out[:1] + out[1:][::-1]"],
    fails: ["in_order"],
    why: "keeps the smallest first but puts the rest largest first",
  },
  {
    body: ["    out = sorted(xs)", "    return out[:1] + out[:-1]"],
    fails: ["same_items", "same_total"],
    why: "writes the smallest twice and drops the largest",
  },
];

const SORT_PROPERTIES: Record<string, string> = {
  in_order: "    return all(a <= b for a, b in zip(out, out[1:]))",
  same_length: "    return len(out) == len(xs)",
  same_items: "    return sorted(out) == sorted(xs)",
  no_new_items: "    return all(x in xs for x in out)",
  same_total: "    return sum(out) == sum(xs)",
  first_is_least: "    return not out or out[0] == min(xs)",
};
const SORT_INPUTS = "[[3, 1, 2], [5, 5, 1], [], [7], [2, 9, 4, 9, 1]]";

/** Families of code with a property that some inputs break: the code, the inputs as Python, and which break it. */
type Breakable = { code: string[]; inputs: string[]; broken: boolean[]; why: string; hints: string[] };

function codecFamily(rng: Rng): Breakable {
  const letters = rng.shuffle(["a", "b", "x", "z", "q", "m"]);
  const inputs: string[] = [];
  const broken: boolean[] = [];
  for (let k = 0; k < 6; k++) {
    const runs = rng.int(1, 2);
    const parts: string[] = [];
    let longest = 0;
    for (let r = 0; r < runs; r++) {
      const length = rng.pick([1, 2, 3, 5, 8, 9, 10, 11, 12, 15]);
      parts.push(`"${letters[(k + r) % letters.length]}" * ${length}`);
      longest = Math.max(longest, length);
    }
    inputs.push(parts.join(" + "));
    broken.push(longest >= 10);
  }
  return {
    code: [
      "def encode(text):",
      '    out = ""',
      "    k = 0",
      "    while k < len(text):",
      "        run = 1",
      "        while k + run < len(text) and text[k + run] == text[k]:",
      "            run += 1",
      "        out += str(run) + text[k]",
      "        k += run",
      "    return out",
      "",
      "",
      "def decode(code):",
      '    out = ""',
      "    for k in range(0, len(code), 2):",
      "        out += int(code[k]) * code[k + 1]",
      "    return out",
      "",
      "",
      "def holds(text):",
      "    try:",
      "        return decode(encode(text)) == text",
      "    except Exception:",
      "        return False",
    ],
    inputs,
    broken,
    why: "decode reads one digit of count, so a text breaks the round trip exactly when it has a run of ten or more of one letter, whose count takes two digits",
    hints: ["How many digits does decode read for each count?", "Which inputs have a run of ten or more?"],
  };
}

function averageFamily(rng: Rng): Breakable {
  const inputs: string[] = [];
  const broken: boolean[] = [];
  for (let k = 0; k < 6; k++) {
    const xs = Array.from({ length: rng.int(1, 4) }, () => rng.int(1, 9));
    inputs.push(listText(xs));
    broken.push(xs.reduce((a, b) => a + b, 0) % xs.length !== 0);
  }
  return {
    code: [
      "def average(xs):",
      "    return sum(xs) // len(xs)",
      "",
      "",
      "def holds(xs):",
      "    return average(xs) * len(xs) == sum(xs)",
    ],
    inputs,
    broken,
    why: "// rounds down, so the property breaks exactly when the total is not a whole multiple of the length",
    hints: ["When does // lose something?", "Check whether each total divides by its length."],
  };
}

function leapFamily(rng: Rng): Breakable {
  const pool = [1600, 1700, 1800, 1900, 2000, 2100, 2200, 2400, 1996, 2004, 2023, 2024, 1999, 2012, 1914, 1948];
  const years = rng.shuffle(pool).slice(0, 6);
  return {
    code: [
      "import calendar",
      "",
      "",
      "def is_leap(year):",
      "    return year % 4 == 0",
      "",
      "",
      "def holds(year):",
      "    return is_leap(year) == calendar.isleap(year)",
    ],
    inputs: years.map(String),
    broken: years.map((y) => y % 100 === 0 && y % 400 !== 0),
    why: "calendar.isleap leaves out a century year unless it divides by 400, and is_leap does not, so the oracle disagrees on exactly those years",
    hints: [
      "Which years does the Gregorian calendar leave out?",
      "A century year is a leap year only if it divides by 400.",
    ],
  };
}

function tidyFamily(rng: Rng): Breakable {
  const inputs: string[] = [];
  const broken: boolean[] = [];
  for (let k = 0; k < 6; k++) {
    const runs = [rng.int(1, 5), rng.int(1, 2)];
    const words = rng.shuffle(["a", "b", "c", "d"]);
    inputs.push(`"${words[0]}${"-".repeat(runs[0])}${words[1]}${"-".repeat(runs[1])}${words[2]}"`);
    broken.push(Math.max(...runs) >= 3);
  }
  return {
    code: [
      "def tidy(s):",
      '    return s.replace("--", "-")',
      "",
      "",
      "def holds(s):",
      "    return tidy(tidy(s)) == tidy(s)",
    ],
    inputs,
    broken,
    why: 'replace works through "--" pairs once, left to right, so a run of three or more dashes still has two after one tidy, and a second tidy changes it again',
    hints: ['What does one replace make of "a---b"?', "Count the dashes left after one tidy."],
  };
}

const BREAKABLE = [codecFamily, averageFamily, leapFamily, tidyFamily];

/** The simple list shrinker the shrink-run question shows, run in TypeScript. */
function shrinkList(start: number[], fails: (xs: number[]) => boolean): number[] {
  let xs = start;
  for (;;) {
    let next: number[] | null = null;
    for (let k = 0; k < xs.length && next === null; k++) {
      const smaller = [...xs.slice(0, k), ...xs.slice(k + 1)];
      if (fails(smaller)) next = smaller;
    }
    if (next === null) {
      for (let k = 0; k < xs.length && next === null; k++) {
        const smaller = [...xs.slice(0, k), Math.floor(xs[k] / 2), ...xs.slice(k + 1)];
        if (xs[k] > 0 && fails(smaller)) next = smaller;
      }
    }
    if (next === null) return xs;
    xs = next;
  }
}

const SHRINKER = [
  "def shrink(xs, fails):",
  "    while True:",
  "        for k in range(len(xs)):",
  "            smaller = xs[:k] + xs[k + 1:]",
  "            if fails(smaller):",
  "                xs = smaller",
  "                break",
  "        else:",
  "            for k in range(len(xs)):",
  "                smaller = xs[:k] + [xs[k] // 2] + xs[k + 1:]",
  "                if xs[k] > 0 and fails(smaller):",
  "                    xs = smaller",
  "                    break",
  "            else:",
  "                return xs",
];

const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0);
const pyList = (xs: number[]) => `[${xs.join(", ")}]`;

const templates: Generator[] = [
  // Properties.
  quick({
    id: "test.properties.kind",
    concept: "test.properties",
    slot: "pr-kinds",
    seconds: 35,
    make(rng) {
      const p = rng.pick(PROPERTIES);
      const [a, b] = rng.pick(p.names);
      const text = p.text.replaceAll("$", a).replaceAll("@", b ?? "");
      const vars = b ? `\`${a}\` and \`${b}\`` : `\`${a}\``;
      return {
        ...word(
          `A property of \`${p.of}\`: \`${text}\` for every ${p.every} ${vars}. Which kind of property is it?`,
          p.kind,
          {
            accept: ACCEPT[p.kind],
            check: propertyCheck(p, a, b),
            explanation: `${p.why[0].toUpperCase()}${p.why.slice(1)}: ${p.kind === "metamorphic" ? "a metamorphic relation" : p.kind === "oracle" ? "an oracle" : p.kind === "invariant" ? "an invariant" : p.kind === "round trip" ? "a round trip" : "idempotence"}.`,
            hints: [
              `How many times is ${p.of} run, and on what?`,
              "Is a right answer known, or only how two results relate?",
            ],
          },
        ),
        wrong: rng.shuffle(KINDS.filter((k) => k !== p.kind)).slice(0, 3),
      };
    },
  }),
  quick({
    id: "test.properties.catches",
    concept: "test.properties",
    slot: "pr-random",
    seconds: 60,
    make(rng) {
      const bug = rng.pick(SORT_BUGS);
      const passing = Object.keys(SORT_PROPERTIES).filter((p) => !bug.fails.includes(p));
      const failing = rng.pick(bug.fails);
      const shown = rng.shuffle([failing, ...rng.shuffle(passing).slice(0, 3)]);
      const code = lines([
        "def my_sort(xs):",
        ...bug.body,
        ...shown.flatMap((p) => ["", "", `def ${p}(xs, out):`, SORT_PROPERTIES[p]]),
        "",
        "",
        `INPUTS = ${SORT_INPUTS}`,
      ]);
      return {
        ...word(
          "`my_sort` should sort a list. Each property is checked on every list in `INPUTS`, with `out = my_sort(xs)`. Which property fails on at least one of them?",
          failing,
          {
            code,
            run: {
              value: `"/".join(p.__name__ for p in [${shown.join(", ")}] if not all(p(xs, my_sort(list(xs))) for xs in INPUTS))`,
            },
            explanation: `This my_sort ${bug.why}. That breaks ${failing}, while ${shown
              .filter((p) => p !== failing)
              .join(", ")
              .replace(
                /, ([^,]*)$/,
                " and $1",
              )} still hold on every input: each property catches some wrong sorts and misses others.`,
            hints: [
              "Work out what this my_sort returns for [3, 1, 2] and [5, 5, 1].",
              "Then check each property on that.",
            ],
          },
        ),
        wrong: shown.filter((p) => p !== failing),
      };
    },
  }),
  short({
    id: "test.properties.count-fails",
    concept: "test.properties",
    slot: "pr-random",
    seconds: 90,
    make(rng) {
      return retry(() => {
        const family = rng.pick(BREAKABLE)(rng);
        const count = family.broken.filter(Boolean).length;
        if (count === 0 || count === family.inputs.length) return null;
        const code = lines([...family.code, "", "", "INPUTS = [", ...family.inputs.map((i) => `    ${i},`), "]"]);
        return number("For how many of the inputs in `INPUTS` does `holds` return False?", count, {
          code,
          run: { value: "sum(1 for x in INPUTS if not holds(x))" },
          explanation: `${family.why[0].toUpperCase()}${family.why.slice(1)}. ${count} of the ${family.inputs.length} inputs do.`,
          hints: family.hints,
        });
      });
    },
  }),

  // Hypothesis and shrinking.
  quick({
    id: "test.hypothesis.shrunk-int",
    concept: "test.hypothesis",
    slot: "hy-shrink",
    seconds: 45,
    make(rng) {
      return retry(() => {
        const family = rng.int(0, 4);
        const k = rng.int(5, 60);
        const m = rng.int(3, 9);
        const conditions: { text: string; fails: (n: number) => boolean }[] = [
          { text: `n > ${k}`, fails: (n) => n > k },
          { text: `n * n > ${k * 3}`, fails: (n) => n * n > k * 3 },
          { text: `n % ${m} == 0 and n > ${k}`, fails: (n) => n % m === 0 && n > k },
          { text: `len(str(n)) >= ${(k % 3) + 2}`, fails: (n) => String(n).length >= (k % 3) + 2 },
          { text: `n * (n + 1) // 2 > ${k * 2}`, fails: (n) => (n * (n + 1)) / 2 > k * 2 },
        ];
        const c = conditions[family];
        let answer = 0;
        while (!c.fails(answer)) answer += 1;
        const wrong = mistakes(String(answer), [
          String(answer - 1),
          String(answer + 1),
          String(answer * 2),
          "0",
          String(k),
        ]).filter((w) => Number(w) >= 0);
        if (wrong.length < 3) return null;
        return {
          ...number(
            `A Hypothesis test with \`@given(st.integers(min_value=0))\` fails exactly when \`${c.text}\`. It shrinks a failing number towards 0, and for a condition this simple it reports the smallest number that fails. Which number is that?`,
            answer,
            {
              check: `min(n for n in range(0, 100000) if ${c.text})`,
              explanation: `${answer} is the smallest whole number for which ${c.text} is true; ${answer - 1} and everything below it pass, so shrinking can go no further.`,
              hints: [
                "Try the numbers just below and above your guess.",
                "Shrinking moves towards 0 while the test still fails.",
              ],
            },
          ),
          wrong: wrong.slice(0, 4),
        };
      });
    },
  }),
  quick({
    id: "test.hypothesis.shrunk-list",
    concept: "test.hypothesis",
    slot: "hy-shrink",
    seconds: 50,
    make(rng) {
      const k = rng.int(2, 30);
      const l = rng.int(2, 4);
      const zeros = (n: number) => Array.from({ length: n }, () => 0);
      const families: { text: string; answer: number[]; wrong: number[][] }[] = [
        { text: `sum(xs) > ${k}`, answer: [k + 1], wrong: [[k], [k + 1, 0], [0, k + 1], [k + 2]] },
        { text: `any(x > ${k} for x in xs)`, answer: [k + 1], wrong: [[k], [0, k + 1], [k + 2], [k + 1, 0]] },
        { text: `len(xs) >= ${l}`, answer: zeros(l), wrong: [zeros(l - 1), zeros(l + 1), Array(l).fill(1), []] },
        { text: "len(set(xs)) < len(xs)", answer: [0, 0], wrong: [[0], [1, 1], [0, 1], [0, 0, 0]] },
        {
          text: "xs != sorted(xs)",
          answer: [1, 0],
          wrong: [
            [0, 1],
            [2, 1],
            [1, 0, 0],
            [1, 1],
          ],
        },
        {
          text: `max(xs, default=0) - min(xs, default=0) > ${k}`,
          answer: [0, k + 1],
          wrong: [[k + 1, 0], [0, k], [k + 1], [1, k + 2]],
        },
        {
          text: `len(xs) >= ${l} and sum(xs) > ${k}`,
          answer: [...zeros(l - 1), k + 1],
          wrong: [[k + 1, ...zeros(l - 1)], zeros(l), [...zeros(l - 1), k], [k + 1]],
        },
      ];
      const f = rng.pick(families);
      const answer = pyList(f.answer);
      return {
        ...word(
          `A Hypothesis test with \`@given(st.lists(st.integers(min_value=0)))\` fails exactly when \`${f.text}\`. It reports the simplest failing list: the shortest, and among those, the one whose first number is smallest, then its second, and so on. Which list is that?`,
          answer,
          {
            accept: [answer.replaceAll(" ", "")],
            check: `str(next(list(c) for n in range(5) for c in __import__("itertools").product(range(${k + 3}), repeat=n) if (lambda xs: ${f.text})(list(c))))`,
            explanation: `No shorter list fails, and of the lists of length ${f.answer.length} that fail, ${answer} comes first: shrinking removes items first, then makes each number as small as it can, from the left.`,
            hints: [
              "First find how few items a failing list can have.",
              "Then make each number, from the left, as small as it can be.",
            ],
          },
        ),
        wrong: mistakes(
          answer,
          f.wrong.map((w) => pyList(w)),
        ).slice(0, 4),
      };
    },
  }),
  short({
    id: "test.hypothesis.shrink-run",
    concept: "test.hypothesis",
    slot: "hy-shrink",
    seconds: 120,
    make(rng) {
      return retry(() => {
        const start = Array.from({ length: rng.int(3, 4) }, () => rng.int(1, 30));
        const k = rng.int(4, 25);
        const conditions: { text: string; fails: (xs: number[]) => boolean }[] = [
          { text: `sum(xs) > ${k}`, fails: (xs) => sum(xs) > k },
          { text: `max(xs, default=0) > ${k}`, fails: (xs) => Math.max(0, ...xs) > k },
          { text: `len(xs) >= 2 and sum(xs) > ${k}`, fails: (xs) => xs.length >= 2 && sum(xs) > k },
        ];
        const c = rng.pick(conditions);
        if (!c.fails(start)) return null;
        const end = shrinkList(start, c.fails);
        if (end.length === start.length && end.every((x, i) => x === start[i])) return null;
        return output(
          lines([...SHRINKER, "", "", `print(shrink(${pyList(start)}, lambda xs: ${c.text}))`]),
          pyList(end),
          {
            explanation: `First it deletes items while the list still fails, then halves numbers while it still fails, and stops when no single change fails: at ${pyList(end)}. Halving can overshoot, so a shrinker this simple need not reach the smallest failing list.`,
            hints: [
              "Each round tries every deletion before any halving.",
              "After a change is kept, the next round starts again from the first item.",
            ],
          },
        );
      });
    },
  }),
];

export const generators = generated(templates);

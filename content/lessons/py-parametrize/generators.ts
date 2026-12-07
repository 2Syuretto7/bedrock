import "server-only";
import { mistakes } from "@/content/algebra";
import { number, quick, short, word } from "@/content/make";
import { generated, type Generator } from "@/engine/learn/items";
import type { Rng } from "@/engine/review/random";

const lines = (xs: string[]) => xs.join("\n") + "\n";

// ---------------------------------------------------------------------------
// parametrize

/** A function of one whole number from 0 up, written with a bug, and what it should give. */
type Family = {
  name: string;
  should: string;
  code: string;
  right: (x: number) => number;
  buggy: (x: number) => number;
};

const FAMILIES: Family[] = [
  {
    name: "half",
    should: "half of x, rounded down",
    code: "return x // 2 + x % 2",
    right: (x) => Math.floor(x / 2),
    buggy: (x) => Math.floor(x / 2) + (x % 2),
  },
  {
    name: "tens",
    should: "the tens digit of x",
    code: "return x // 10",
    right: (x) => Math.floor(x / 10) % 10,
    buggy: (x) => Math.floor(x / 10),
  },
  {
    name: "pages",
    should: "how many pages of 10 lines x lines need, counting a page only partly filled",
    code: "return x // 10 + 1",
    right: (x) => Math.ceil(x / 10),
    buggy: (x) => Math.floor(x / 10) + 1,
  },
  {
    name: "cap",
    should: "x, but never more than 50",
    code: "return min(x, 49)",
    right: (x) => Math.min(x, 50),
    buggy: (x) => Math.min(x, 49),
  },
  {
    name: "digits",
    should: "how many digits x has",
    code: "return 1 + x // 10",
    right: (x) => String(x).length,
    buggy: (x) => 1 + Math.floor(x / 10),
  },
];

const INPUTS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 15, 20, 25, 34, 47, 99, 105, 230];

type Row = { x: number; want: number; passes: boolean };

/** n rows of a table for the family, on different inputs in a random order, with at least `fail` failing and at least `pass` passing. */
function rows(rng: Rng, f: Family, n: number, need: { fail?: number; pass?: number; exactFail?: number }): Row[] {
  for (;;) {
    const rs = rng
      .shuffle(INPUTS)
      .slice(0, n)
      .map((x) => ({ x, want: f.right(x), passes: f.buggy(x) === f.right(x) }));
    const failed = rs.filter((r) => !r.passes).length;
    const passed = n - failed;
    if (need.exactFail !== undefined && failed !== need.exactFail) continue;
    if (failed >= (need.fail ?? 0) && passed >= (need.pass ?? 0)) return rs;
  }
}

function table(f: Family, rs: Row[]): string {
  return lines([
    "import pytest",
    "",
    "",
    `def ${f.name}(x):`,
    `    ${f.code}`,
    "",
    "",
    '@pytest.mark.parametrize("x, want", [',
    ...rs.map((r) => `    (${r.x}, ${r.want}),`),
    "])",
    `def test_${f.name}(x, want):`,
    `    assert ${f.name}(x) == want`,
  ]);
}

const caseName = (f: Family, r: Row) => `test_${f.name}[${r.x}-${r.want}]`;

const NAMES = ["word", "n", "price", "size", "level", "count", "mode", "text"];

const VALUE_POOL = ['"a"', '"bc"', '"def"', "0", "1", "2", "5", "10", "True", "None", "0.5", '"x y"'];

/** a % b == 0 for each pair: how parametrize lines over a and over b run. */
function dividesFile(as: number[], bs: number[]): string {
  return lines([
    "import pytest",
    "",
    "",
    `@pytest.mark.parametrize("a", [${as.join(", ")}])`,
    `@pytest.mark.parametrize("b", [${bs.join(", ")}])`,
    "def test_divides(a, b):",
    "    assert a % b == 0",
  ]);
}

const A_POOL = [6, 8, 9, 10, 12, 14, 15, 16, 18, 20, 21, 24, 25, 27, 28, 30, 35, 36, 40, 45];
const B_POOL = [2, 3, 4, 5, 6, 7, 9];

// ---------------------------------------------------------------------------
// Choosing cases

/** A charge that changes at one boundary: `low` below `at`, `high` from `at` up. */
type Step = { name: string; param: string; at: number; low: number; high: number; unit: string };

function step(rng: Rng): Step {
  return rng.pick<Step>([
    { name: "ticket", param: "age", at: rng.int(3, 18), low: 0, high: rng.pick([60, 80, 120]), unit: "" },
    { name: "postage", param: "grams", at: rng.pick([100, 250, 500, 750]), low: 30, high: 50, unit: " grams" },
    { name: "delivery", param: "total", at: rng.pick([300, 500, 999, 1500]), low: 40, high: 0, unit: "" },
    { name: "late_fee", param: "days", at: rng.int(2, 30), low: 0, high: rng.pick([10, 25, 50]), unit: " days" },
  ]);
}

/** A condition for the low charge, as `param op limit`, and whether it holds for v. */
type Cond = { op: "<" | "<="; limit: number };
const condText = (s: Step, c: Cond) => `${s.param} ${c.op} ${c.limit}`;
const holds = (c: Cond, v: number) => (c.op === "<" ? v < c.limit : v <= c.limit);
const condPy = (c: Cond) => `(lambda v: v ${c.op} ${c.limit})`;

/** Ways of writing the boundary wrongly: each differs from `param < at` at exactly one whole number. */
const slips = (at: number): Cond[] => [
  { op: "<=", limit: at },
  { op: "<", limit: at + 1 },
  { op: "<", limit: at - 1 },
  { op: "<=", limit: at - 2 },
];

/** A score banded in three: `top` from `hi`, `mid` from `lo`, `low` below; one condition may be written wrongly. */
type Bands = { name: string; hi: number; lo: number; words: [string, string, string] };
type BandCond = { op: ">=" | ">"; limit: number };

function bands(rng: Rng): Bands {
  const lo = rng.int(3, 12) * 5;
  const hi = lo + rng.int(2, 6) * 5;
  return rng.pick<Bands>([
    { name: "level", hi, lo, words: ["gold", "silver", "bronze"] },
    { name: "grade", hi, lo, words: ["A", "B", "C"] },
    { name: "badge", hi, lo, words: ["expert", "skilled", "novice"] },
  ]);
}

const bandOf = (b: Bands, top: BandCond, mid: BandCond, s: number) =>
  (top.op === ">=" ? s >= top.limit : s > top.limit)
    ? b.words[0]
    : (mid.op === ">=" ? s >= mid.limit : s > mid.limit)
      ? b.words[1]
      : b.words[2];

function bandCode(b: Bands, top: BandCond, mid: BandCond): string[] {
  return [
    `def ${b.name}(score):`,
    `    if score ${top.op} ${top.limit}:`,
    `        return "${b.words[0]}"`,
    `    elif score ${mid.op} ${mid.limit}:`,
    `        return "${b.words[1]}"`,
    "    else:",
    `        return "${b.words[2]}"`,
  ];
}

/** One of the two conditions written with > for >=, or with its limit one too high or too low. */
function bandSlip(rng: Rng, b: Bands): { top: BandCond; mid: BandCond; which: "top" | "mid" } {
  const which = rng.pick(["top", "mid"] as const);
  const at = which === "top" ? b.hi : b.lo;
  const wrong = rng.pick<BandCond>([
    { op: ">", limit: at },
    { op: ">=", limit: at + 1 },
    { op: ">=", limit: at - 1 },
    { op: ">", limit: at - 2 },
  ]);
  return which === "top"
    ? { top: wrong, mid: { op: ">=", limit: b.lo }, which }
    : { top: { op: ">=", limit: b.hi }, mid: wrong, which };
}

const RIGHT_TOP = (b: Bands): BandCond => ({ op: ">=", limit: b.hi });
const RIGHT_MID = (b: Bands): BandCond => ({ op: ">=", limit: b.lo });

const bandPy = (b: Bands, top: BandCond, mid: BandCond) =>
  `(lambda s: "${b.words[0]}" if s ${top.op} ${top.limit} else "${b.words[1]}" if s ${mid.op} ${mid.limit} else "${b.words[2]}")`;

/** A function that should handle an edge, written without it, and cases with what it should give. */
type Edge = {
  name: string;
  param: string;
  should: string;
  code: string[];
  cases: { arg: string; want: string; passes: boolean }[];
};

const EDGES: Edge[] = [
  {
    name: "last",
    param: "xs",
    should: "the last item of a list, or None for an empty list",
    code: ["def last(xs):", "    return xs[-1]"],
    cases: [
      { arg: "[]", want: "None", passes: false },
      { arg: "[5]", want: "5", passes: true },
      { arg: "[1, 2]", want: "2", passes: true },
      { arg: "[3, 3, 3]", want: "3", passes: true },
      { arg: "[0, 7]", want: "7", passes: true },
      { arg: "[None]", want: "None", passes: true },
    ],
  },
  {
    name: "average",
    param: "xs",
    should: "the mean of a list of numbers, or 0 for an empty list",
    code: ["def average(xs):", "    return sum(xs) / len(xs)"],
    cases: [
      { arg: "[]", want: "0", passes: false },
      { arg: "[4]", want: "4", passes: true },
      { arg: "[1, 2]", want: "1.5", passes: true },
      { arg: "[-3, 3]", want: "0", passes: true },
      { arg: "[2, 4, 6]", want: "4", passes: true },
    ],
  },
  {
    name: "initial",
    param: "name",
    should: 'the first letter of a name as a capital, or "" for an empty name',
    code: ["def initial(name):", "    return name[0].upper()"],
    cases: [
      { arg: '""', want: '""', passes: false },
      { arg: '"ada"', want: '"A"', passes: true },
      { arg: '"B"', want: '"B"', passes: true },
      { arg: '"x y"', want: '"X"', passes: true },
      { arg: '" lee"', want: '"L"', passes: false },
    ],
  },
  {
    name: "biggest",
    param: "xs",
    should: "the largest number in a list that is never empty",
    code: [
      "def biggest(xs):",
      "    best = 0",
      "    for x in xs:",
      "        if x > best:",
      "            best = x",
      "    return best",
    ],
    cases: [
      { arg: "[3, 9, 2]", want: "9", passes: true },
      { arg: "[-4, -1, -7]", want: "-1", passes: false },
      { arg: "[5]", want: "5", passes: true },
      { arg: "[-2]", want: "-2", passes: false },
      { arg: "[0, -3]", want: "0", passes: true },
      { arg: "[8, 8]", want: "8", passes: true },
    ],
  },
  {
    name: "count_words",
    param: "text",
    should: "how many words a text has, with any number of spaces between them",
    code: ["def count_words(text):", '    return len(text.split(" "))'],
    cases: [
      { arg: '"one"', want: "1", passes: true },
      { arg: '"one two"', want: "2", passes: true },
      { arg: '""', want: "0", passes: false },
      { arg: '"a  b"', want: "2", passes: false },
      { arg: '"x y z"', want: "3", passes: true },
      { arg: '" hi"', want: "1", passes: false },
    ],
  },
];

const templates: Generator[] = [
  // parametrize.
  quick({
    id: "py.parametrize.count",
    concept: "py.parametrize",
    slot: "pp-table",
    seconds: 45,
    make(rng) {
      const stacked = rng.next() < 0.5;
      const [first, second] = rng.shuffle(NAMES).slice(0, 2);
      const sizes = [rng.int(2, 5), stacked ? rng.int(2, 4) : 0];
      const values = (k: number) => rng.shuffle(VALUE_POOL).slice(0, k).join(", ");
      const plain = rng.int(0, 2);
      const code = lines([
        "import pytest",
        "",
        "",
        `@pytest.mark.parametrize("${first}", [${values(sizes[0])}])`,
        ...(stacked ? [`@pytest.mark.parametrize("${second}", [${values(sizes[1])}])`] : []),
        `def test_each(${stacked ? `${first}, ${second}` : first}):`,
        `    assert ${first} == ${first}`,
        ...Array.from({ length: plain }, (_, k) => ["", "", `def test_plain_${k + 1}():`, "    assert True"]).flat(),
      ]);
      const cases = stacked ? sizes[0] * sizes[1] : sizes[0];
      const total = cases + plain;
      const right = String(total);
      const item = number("How many tests does pytest collect from this file?", total, {
        code,
        run: { pytest: "collected" },
        explanation: `${
          stacked
            ? `The two parametrize lines multiply: ${sizes[0]} values of ${first} with each of ${sizes[1]} values of ${second} make ${cases} tests.`
            : `test_each runs once for each of its ${cases} cases.`
        }${plain > 0 ? ` The ${plain === 1 ? "plain test adds" : `${plain} plain tests add`} ${plain}, so ${total}.` : ""}`,
        hints: ["Each case is a test of its own.", "Two parametrize lines on one test run every pair."],
      });
      return {
        ...item,
        wrong: mistakes(right, [
          String(sizes[0] + sizes[1] + plain),
          String(cases),
          String(1 + plain),
          String(total + 1),
          String(total - 1),
        ]).filter((w) => Number(w) > 0),
      };
    },
  }),
  quick({
    id: "py.parametrize.failing",
    concept: "py.parametrize",
    slot: "pp-names",
    seconds: 50,
    make(rng) {
      const f = rng.pick(FAMILIES);
      const rs = rows(rng, f, 4, { exactFail: 1 });
      const bad = rs.find((r) => !r.passes) as Row;
      const item = word(
        `\`${f.name}(x)\` should give ${f.should}. pytest runs this file and one test fails. What name does pytest give it?`,
        caseName(f, bad),
        {
          code: table(f, rs),
          run: { pytest: "failing" },
          explanation: `${f.name}(${bad.x}) gives ${f.buggy(bad.x)}, not ${bad.want}. pytest names a case after the test and its values joined by a hyphen, so ${caseName(f, bad)}.`,
          hints: [`Work out what ${f.name} gives for each case.`, "A case's name holds all its values."],
        },
      );
      const others = rs.filter((r) => r !== bad).map((r) => caseName(f, r));
      return { ...item, wrong: [...rng.shuffle(others).slice(0, 2), `test_${f.name}[${bad.x}]`] };
    },
  }),
  quick({
    id: "py.parametrize.progress",
    concept: "py.parametrize",
    slot: "pp-table",
    seconds: 50,
    make(rng) {
      const f = rng.pick(FAMILIES);
      const n = rng.int(4, 5);
      const rs = rows(rng, f, n, { fail: 1, pass: 1 });
      const progress = rs.map((r) => (r.passes ? "." : "F")).join("");
      const item = word(
        `\`${f.name}(x)\` should give ${f.should}. What progress line does pytest -q print for this file, without the percentage?`,
        progress,
        {
          code: table(f, rs),
          run: { pytest: "progress" },
          explanation: `Each case runs in the order of the list: ${rs
            .map((r) => `${f.name}(${r.x}) gives ${f.buggy(r.x)}, ${r.passes ? "a dot" : `not ${r.want}, an F`}`)
            .join("; ")}. So ${progress}.`,
          hints: ["Each case is a test, run in the order of the list.", `What does ${f.name} give for each?`],
        },
      );
      const flip = (k: number) => progress.slice(0, k) + (progress[k] === "." ? "F" : ".") + progress.slice(k + 1);
      const wrong = rng
        .shuffle([...Array(n).keys()].map(flip))
        .concat([progress.split("").reverse().join("")])
        .filter((w) => w !== progress && w.includes("F"));
      return { ...item, wrong: [...new Set(wrong)].slice(0, 3) };
    },
  }),
  short({
    id: "py.parametrize.pairs",
    concept: "py.parametrize",
    slot: "pp-table",
    seconds: 90,
    make(rng) {
      const as = rng.shuffle(A_POOL).slice(0, rng.int(3, 4));
      const bs = rng.shuffle(B_POOL).slice(0, rng.int(2, 3));
      const passed = as.reduce((n, a) => n + bs.filter((b) => a % b === 0).length, 0);
      return number("pytest runs this file. How many tests pass?", passed, {
        code: dividesFile(as, bs),
        run: { pytest: "passed" },
        explanation: `Every value of a runs with every value of b, ${as.length * bs.length} tests in all. A test passes when b divides a: ${as
          .map((a) => {
            const ds = bs.filter((b) => a % b === 0);
            return `${a} by ${ds.length > 0 ? ds.join(" and ") : "none of them"}`;
          })
          .join("; ")}. That makes ${passed}.`,
        hints: ["How many pairs of a and b are there?", "For each a, which values of b divide it?"],
      });
    },
  }),
  short({
    id: "py.parametrize.pair-name",
    concept: "py.parametrize",
    slot: "pp-names",
    seconds: 75,
    make(rng) {
      for (;;) {
        const as = rng.shuffle(A_POOL).slice(0, 2);
        const bs = rng.shuffle(B_POOL).slice(0, 2);
        const failing = as.flatMap((a) => bs.filter((b) => a % b !== 0).map((b) => ({ a, b })));
        if (failing.length !== 1) continue;
        const { a, b } = failing[0];
        const name = `test_divides[${b}-${a}]`;
        return word("pytest runs this file and one test fails. Type the name pytest gives it.", name, {
          code: dividesFile(as, bs),
          run: { pytest: "failing" },
          explanation: `${b} does not divide ${a}, so that pair fails. With two parametrize lines, the values of the one nearest the def come first in the name: b, then a, so ${name}.`,
          hints: ["Which pair has a remainder?", "Which parametrize line's values come first in the name?"],
        });
      }
    },
  }),

  // Choosing cases.
  quick({
    id: "py.test-cases.catch",
    concept: "py.test-cases",
    slot: "pp-boundary",
    seconds: 45,
    make(rng) {
      const s = step(rng);
      const slip = rng.pick(slips(s.at));
      const right: Cond = { op: "<", limit: s.at };
      const candidates = [s.at - 2, s.at - 1, s.at, s.at + 1].filter((v) => v >= 0);
      const catches = candidates.filter((v) => holds(slip, v) !== holds(right, v));
      const answer = catches[0];
      const values = candidates.join(", ");
      const item = number(
        `\`${s.name}(${s.param})\` should charge ${s.low} below ${s.at}${s.unit} and ${s.high} from ${s.at} up, but it is written with \`if ${condText(s, slip)}:\` for the charge of ${s.low}. Which of ${values} would catch the bug in a test?`,
        answer,
        {
          check: `[v for v in [${values}] if ${condPy(slip)}(v) != (v < ${s.at})][0]`,
          explanation: `${condText(s, slip)} and ${s.param} < ${s.at} disagree only at ${answer}: there this version charges ${
            holds(slip, answer) ? s.low : s.high
          } where it should charge ${holds(right, answer) ? s.low : s.high}. Every other value gets the same charge from both.`,
          hints: [`For which value do ${condText(s, slip)} and ${s.param} < ${s.at} give different answers?`],
        },
      );
      return { ...item, wrong: candidates.filter((v) => v !== answer).map(String) };
    },
  }),
  quick({
    id: "py.test-cases.failed",
    concept: "py.test-cases",
    slot: "pp-boundary",
    seconds: 60,
    make(rng) {
      const b = bands(rng);
      const { top, mid } = bandSlip(rng, b);
      const pool = [
        b.lo - 1,
        b.lo,
        b.lo + 1,
        b.hi - 1,
        b.hi,
        b.hi + 1,
        b.lo - 10,
        b.hi + 10,
        Math.round((b.lo + b.hi) / 2),
      ];
      const marks = [...new Set(rng.shuffle(pool))].slice(0, 5).sort((x, y) => x - y);
      const want = (s: number) => bandOf(b, RIGHT_TOP(b), RIGHT_MID(b), s);
      const fails = marks.filter((s) => bandOf(b, top, mid, s) !== want(s));
      const code = lines([
        "import pytest",
        "",
        "",
        ...bandCode(b, top, mid),
        "",
        "",
        '@pytest.mark.parametrize("score, want", [',
        ...marks.map((s) => `    (${s}, "${want(s)}"),`),
        "])",
        `def test_${b.name}(score, want):`,
        `    assert ${b.name}(score) == want`,
      ]);
      const right = String(fails.length);
      const item = number(
        `\`${b.name}(score)\` should give "${b.words[0]}" from ${b.hi}, "${b.words[1]}" from ${b.lo}, and "${b.words[2]}" below. pytest runs this file. How many tests fail?`,
        fails.length,
        {
          code,
          run: { pytest: "failed" },
          explanation: `This version differs from the right one only near the boundary it gets wrong. ${
            fails.length === 0
              ? "None of the scores in the table is where it differs, so every case passes and the bug goes unseen."
              : `It gives the wrong word for ${fails.join(" and ")}, so ${fails.length} ${fails.length === 1 ? "case fails" : "cases fail"}.`
          }`,
          hints: ["Which condition differs from the description?", "Which scores in the table sit where it differs?"],
        },
      );
      return { ...item, wrong: mistakes(right, [String(fails.length + 1), "0", "1", "2", "5"]) };
    },
  }),
  quick({
    id: "py.test-cases.edges",
    concept: "py.test-cases",
    slot: "pp-write",
    seconds: 60,
    make(rng) {
      for (;;) {
        const e = rng.pick(EDGES);
        const cs = rng.shuffle(e.cases).slice(0, 4);
        const failed = cs.filter((c) => !c.passes).length;
        if (failed === 0) continue;
        const code = lines([
          "import pytest",
          "",
          "",
          ...e.code,
          "",
          "",
          `@pytest.mark.parametrize("${e.param}, want", [`,
          ...cs.map((c) => `    (${c.arg}, ${c.want}),`),
          "])",
          `def test_${e.name}(${e.param}, want):`,
          `    assert ${e.name}(${e.param}) == want`,
        ]);
        const right = String(failed);
        const item = number(
          `\`${e.name}(${e.param})\` should give ${e.should}. pytest runs this file. How many tests fail?`,
          failed,
          {
            code,
            run: { pytest: "failed" },
            explanation: `${cs
              .filter((c) => !c.passes)
              .map((c) => `${e.name}(${c.arg}) does not give ${c.want}`)
              .join(
                ", and ",
              )}: ${failed === 1 ? "that edge fails" : "those edges fail"}. An error inside a test fails it as a wrong answer does.`,
            hints: ["Which cases are edges: empty, negative, or oddly spaced?", "An error raised in a test fails it."],
          },
        );
        return { ...item, wrong: mistakes(right, [String(failed + 1), String(failed - 1), "0", "4", "2"]) };
      }
    },
  }),
  short({
    id: "py.test-cases.survivors",
    concept: "py.test-cases",
    slot: "pp-write",
    seconds: 90,
    make(rng) {
      const s = step(rng);
      const table = [...new Set([s.at - rng.int(3, 9), rng.pick([s.at - 1, s.at]), s.at + rng.int(5, 20)])].filter(
        (v) => v >= 0,
      );
      const charge = (c: Cond, v: number) => (holds(c, v) ? s.low : s.high);
      const right: Cond = { op: "<", limit: s.at };
      const versions = rng.shuffle([...slips(s.at), { op: "<", limit: s.at + rng.int(2, 4) } as Cond]).slice(0, 4);
      const survivors = versions.filter((c) => table.every((v) => charge(c, v) === charge(right, v)));
      const cases = table.map((v) => `${v} → ${charge(right, v)}`).join(", ");
      return number(
        `\`${s.name}(${s.param})\` should charge ${s.low} below ${s.at}${s.unit} and ${s.high} from ${s.at} up. Its table holds ${cases}. The charge of ${s.low} could be wrongly written with any of these conditions: ${versions
          .map((c) => `\`${condText(s, c)}\``)
          .join(", ")}. How many of them pass every case in the table?`,
        survivors.length,
        {
          check: `sum(all(((${s.low}) if c(v) else (${s.high})) == ((${s.low}) if v < ${s.at} else (${s.high})) for v in [${table.join(", ")}]) for c in [${versions.map(condPy).join(", ")}])`,
          explanation: `${versions
            .map((c) => {
              const miss = table.find((v) => charge(c, v) !== charge(right, v));
              return miss === undefined
                ? `${condText(s, c)} gets every case right`
                : `${condText(s, c)} is caught by ${miss}`;
            })
            .join("; ")}. So ${survivors.length} ${survivors.length === 1 ? "passes" : "pass"}.`,
          hints: [
            "Work out each version's charge for each value in the table.",
            "A version passes if it gets all of them right.",
          ],
        },
      );
    },
  }),
  short({
    id: "py.test-cases.which-score",
    concept: "py.test-cases",
    slot: "pp-boundary",
    seconds: 75,
    make(rng) {
      const b = bands(rng);
      const { top, mid } = bandSlip(rng, b);
      const differs = [...Array(101).keys()].filter(
        (s) => bandOf(b, top, mid, s) !== bandOf(b, RIGHT_TOP(b), RIGHT_MID(b), s),
      );
      const at = differs[0];
      return number(
        `\`${b.name}(score)\` should give "${b.words[0]}" from ${b.hi}, "${b.words[1]}" from ${b.lo}, and "${b.words[2]}" below, for scores 0 to 100. Exactly one score gets the wrong word from this version. Which score is it, the one case a test needs to catch the bug?`,
        at,
        {
          code: lines(bandCode(b, top, mid)),
          run: { value: `[s for s in range(101) if ${b.name}(s) != ${bandPy(b, RIGHT_TOP(b), RIGHT_MID(b))}(s)][0]` },
          explanation: `Compare each condition with the description. This version gives "${bandOf(b, top, mid, at)}" for ${at}, where it should give "${bandOf(b, RIGHT_TOP(b), RIGHT_MID(b), at)}"; every other score gets the right word.`,
          hints: [
            "Which of the two conditions differs from the description?",
            "At which one score does it decide differently?",
          ],
        },
      );
    },
  }),
];

/** Fresh questions for One test, many cases, made from a seed. */
export const generators = generated(templates);

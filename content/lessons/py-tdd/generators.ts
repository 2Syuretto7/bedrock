import "server-only";
import { mistakes } from "@/content/algebra";
import { number, quick, short, word } from "@/content/make";
import { generated, type Generator } from "@/engine/learn/items";
import type { Rng } from "@/engine/review/random";

const lines = (xs: string[]) => xs.join("\n") + "\n";

// ---------------------------------------------------------------------------
// Tests first: functions at stages of being written, a test at a time

/** A function at one stage of being written tests first: its code, and what it gives. */
type Stage = { code: string[]; gives: (n: number) => string };

type Staged = {
  name: string;
  should: string;
  /** Python's text for the right answer, as a lambda's body in n. */
  rightPy: string;
  right: (n: number) => string;
  stages: Stage[];
  inputs: number[];
};

const suffix = (n: number) =>
  [11, 12, 13].includes(n % 100) ? "th" : n % 10 === 1 ? "st" : n % 10 === 2 ? "nd" : n % 10 === 3 ? "rd" : "th";
const byLast = (n: number) => (n % 10 === 1 ? "st" : n % 10 === 2 ? "nd" : n % 10 === 3 ? "rd" : "th");

const LAST_DIGIT = [
  "    last = n % 10",
  "    if last == 1:",
  '        return f"{n}st"',
  "    if last == 2:",
  '        return f"{n}nd"',
  "    if last == 3:",
  '        return f"{n}rd"',
  '    return f"{n}th"',
];

const fizz = (n: number) => (n % 15 === 0 ? "FizzBuzz" : n % 3 === 0 ? "Fizz" : n % 5 === 0 ? "Buzz" : String(n));

const STAGED: Staged[] = [
  {
    name: "ordinal",
    should: "n with st, nd, rd or th after it, as 1st, 2nd, 3rd, 4th, 11th and 21st",
    rightPy: 'f"{n}th" if n % 100 in (11, 12, 13) else f"{n}" + {1: "st", 2: "nd", 3: "rd"}.get(n % 10, "th")',
    right: (n) => `${n}${suffix(n)}`,
    stages: [
      { code: ["def ordinal(n):", '    return f"{n}th"'], gives: (n) => `${n}th` },
      { code: ["def ordinal(n):", ...LAST_DIGIT], gives: (n) => `${n}${byLast(n)}` },
      {
        code: ["def ordinal(n):", "    if n in (11, 12, 13):", '        return f"{n}th"', ...LAST_DIGIT],
        gives: (n) => `${n}${[11, 12, 13].includes(n) ? "th" : byLast(n)}`,
      },
    ],
    inputs: [1, 2, 3, 4, 5, 10, 11, 12, 13, 21, 22, 23, 101, 102, 111, 112, 113],
  },
  {
    name: "fizz",
    should: "Fizz for a multiple of 3, Buzz for a multiple of 5, FizzBuzz for both, and otherwise n as text",
    rightPy: '"FizzBuzz" if n % 15 == 0 else "Fizz" if n % 3 == 0 else "Buzz" if n % 5 == 0 else str(n)',
    right: fizz,
    stages: [
      { code: ["def fizz(n):", "    return str(n)"], gives: (n) => String(n) },
      {
        code: ["def fizz(n):", "    if n % 3 == 0:", '        return "Fizz"', "    return str(n)"],
        gives: (n) => (n % 3 === 0 ? "Fizz" : String(n)),
      },
      {
        code: [
          "def fizz(n):",
          "    if n % 3 == 0:",
          '        return "Fizz"',
          "    if n % 5 == 0:",
          '        return "Buzz"',
          "    return str(n)",
        ],
        gives: (n) => (n % 3 === 0 ? "Fizz" : n % 5 === 0 ? "Buzz" : String(n)),
      },
    ],
    inputs: [1, 2, 3, 4, 5, 6, 7, 9, 10, 15, 20, 25, 30, 45, 60],
  },
];

type Row = { n: number; want: string; passes: boolean };

function stagedRows(rng: Rng, f: Staged, stage: Stage, n: number): Row[] {
  return rng
    .shuffle(f.inputs)
    .slice(0, n)
    .map((x) => ({ n: x, want: f.right(x), passes: stage.gives(x) === f.right(x) }));
}

function stagedFile(f: Staged, stage: Stage, rows: Row[]): string {
  return lines([
    "import pytest",
    "",
    "",
    ...stage.code,
    "",
    "",
    '@pytest.mark.parametrize("n, want", [',
    ...rows.map((r) => `    (${r.n}, "${r.want}"),`),
    "])",
    `def test_${f.name}(n, want):`,
    `    assert ${f.name}(n) == want`,
  ]);
}

/** Stand-ins written first, returning the same thing whatever they are given, and tests some of which want just that. */
const STUBS: { name: string; param: string; stub: string; cases: { arg: string; want: string }[] }[] = [
  {
    name: "total",
    param: "prices",
    stub: "0",
    cases: [
      { arg: "[]", want: "0" },
      { arg: "[4]", want: "4" },
      { arg: "[3, -3]", want: "0" },
      { arg: "[10, 5]", want: "15" },
      { arg: "[0]", want: "0" },
      { arg: "[2, 2, 2]", want: "6" },
    ],
  },
  {
    name: "shout",
    param: "text",
    stub: '""',
    cases: [
      { arg: '""', want: '""' },
      { arg: '"hi"', want: '"HI!"' },
      { arg: '"ok"', want: '"OK!"' },
      { arg: '"a b"', want: '"A B!"' },
    ],
  },
  {
    name: "is_even",
    param: "n",
    stub: "False",
    cases: [
      { arg: "3", want: "False" },
      { arg: "4", want: "True" },
      { arg: "0", want: "True" },
      { arg: "7", want: "False" },
      { arg: "-2", want: "True" },
      { arg: "11", want: "False" },
    ],
  },
  {
    name: "first",
    param: "items",
    stub: "None",
    cases: [
      { arg: "[]", want: "None" },
      { arg: "[5, 6]", want: "5" },
      { arg: '["a"]', want: '"a"' },
      { arg: "[None, 1]", want: "None" },
      { arg: "[0]", want: "0" },
    ],
  },
];

// ---------------------------------------------------------------------------
// Planted bugs: functions, mutants of them, and mutants that change nothing

type Mutant = { code: string; f: (x: number) => unknown };
type Mutated = {
  name: string;
  param: string;
  right: Mutant;
  mutants: Mutant[];
  equivalents: Mutant[];
  /** Values the tests may use, and the whole numbers the function is for. */
  pool: number[];
  domain: [number, number];
};

const MUTATED: Mutated[] = [
  {
    name: "is_adult",
    param: "age",
    right: { code: "age >= 18", f: (a) => a >= 18 },
    mutants: [
      { code: "age > 18", f: (a) => a > 18 },
      { code: "age >= 19", f: (a) => a >= 19 },
      { code: "age >= 17", f: (a) => a >= 17 },
      { code: "age <= 18", f: (a) => a <= 18 },
      { code: "age == 18", f: (a) => a === 18 },
    ],
    equivalents: [
      { code: "age > 17", f: (a) => a > 17 },
      { code: "not age < 18", f: (a) => !(a < 18) },
    ],
    pool: [0, 5, 16, 17, 18, 19, 21, 40, 65],
    domain: [0, 120],
  },
  {
    name: "in_band",
    param: "x",
    right: { code: "10 <= x <= 20", f: (x) => 10 <= x && x <= 20 },
    mutants: [
      { code: "10 < x <= 20", f: (x) => 10 < x && x <= 20 },
      { code: "10 <= x < 20", f: (x) => 10 <= x && x < 20 },
      { code: "11 <= x <= 20", f: (x) => 11 <= x && x <= 20 },
      { code: "10 <= x <= 21", f: (x) => 10 <= x && x <= 21 },
      { code: "10 <= x or x <= 20", f: (x) => 10 <= x || x <= 20 },
    ],
    equivalents: [
      { code: "9 < x < 21", f: (x) => 9 < x && x < 21 },
      { code: "x >= 10 and x <= 20", f: (x) => x >= 10 && x <= 20 },
    ],
    pool: [0, 5, 9, 10, 11, 15, 19, 20, 21, 30],
    domain: [0, 40],
  },
  {
    name: "fee",
    param: "days",
    right: { code: "0 if days <= 3 else 5 * (days - 3)", f: (d) => (d <= 3 ? 0 : 5 * (d - 3)) },
    mutants: [
      { code: "0 if days <= 4 else 5 * (days - 3)", f: (d) => (d <= 4 ? 0 : 5 * (d - 3)) },
      { code: "0 if days <= 3 else 5 * (days - 2)", f: (d) => (d <= 3 ? 0 : 5 * (d - 2)) },
      { code: "0 if days <= 3 else 5 * days", f: (d) => (d <= 3 ? 0 : 5 * d) },
      { code: "0 if days <= 3 else 4 * (days - 3)", f: (d) => (d <= 3 ? 0 : 4 * (d - 3)) },
      { code: "0 if days <= 3 else 5 * (days - 4)", f: (d) => (d <= 3 ? 0 : 5 * (d - 4)) },
    ],
    equivalents: [
      { code: "0 if days < 4 else 5 * (days - 3)", f: (d) => (d < 4 ? 0 : 5 * (d - 3)) },
      { code: "0 if days < 3 else 5 * (days - 3)", f: (d) => (d < 3 ? 0 : 5 * (d - 3)) },
      { code: "0 if days <= 3 else 5 * days - 15", f: (d) => (d <= 3 ? 0 : 5 * d - 15) },
    ],
    pool: [0, 1, 2, 3, 4, 5, 7, 10],
    domain: [0, 40],
  },
  {
    name: "is_teen",
    param: "age",
    right: { code: "13 <= age <= 19", f: (a) => 13 <= a && a <= 19 },
    mutants: [
      { code: "13 < age <= 19", f: (a) => 13 < a && a <= 19 },
      { code: "13 <= age < 19", f: (a) => 13 <= a && a < 19 },
      { code: "12 <= age <= 19", f: (a) => 12 <= a && a <= 19 },
      { code: "13 <= age <= 20", f: (a) => 13 <= a && a <= 20 },
      { code: "13 <= age or age <= 19", f: (a) => 13 <= a || a <= 19 },
    ],
    equivalents: [
      { code: "12 < age < 20", f: (a) => 12 < a && a < 20 },
      { code: "age >= 13 and age <= 19", f: (a) => a >= 13 && a <= 19 },
    ],
    pool: [8, 12, 13, 15, 19, 20, 25],
    domain: [0, 40],
  },
];

/** A pass mark at a random score, with its mutants: a new family for each threshold. */
function passMark(t: number): Mutated {
  return {
    name: "passed",
    param: "score",
    right: { code: `score >= ${t}`, f: (x) => x >= t },
    mutants: [
      { code: `score > ${t}`, f: (x) => x > t },
      { code: `score >= ${t + 1}`, f: (x) => x >= t + 1 },
      { code: `score >= ${t - 1}`, f: (x) => x >= t - 1 },
      { code: `score <= ${t}`, f: (x) => x <= t },
      { code: `score == ${t}`, f: (x) => x === t },
    ],
    equivalents: [
      { code: `score > ${t - 1}`, f: (x) => x > t - 1 },
      { code: `not score < ${t}`, f: (x) => !(x < t) },
    ],
    pool: [...new Set([0, t - 10, t - 2, t - 1, t, t + 1, t + 2, t + 10, 100])].filter((x) => x >= 0 && x <= 100),
    domain: [0, 100],
  };
}

/** One of the functions to mutate, the pass mark at a random score among them. */
const pickMutated = (rng: Rng) => (rng.next() < 0.4 ? passMark(rng.int(4, 18) * 5) : rng.pick(MUTATED));

const pyValue = (v: unknown) => (typeof v === "boolean" ? (v ? "True" : "False") : String(v));
const lambda = (m: Mutated, x: Mutant) => `(lambda ${m.param}: ${x.code})`;
const range = ([a, b]: [number, number]) => Array.from({ length: b - a + 1 }, (_, k) => a + k);

function mutantFile(m: Mutated, x: Mutant, values: number[]): string {
  return lines([
    "import pytest",
    "",
    "",
    `def ${m.name}(${m.param}):`,
    `    return ${x.code}`,
    "",
    "",
    `@pytest.mark.parametrize("${m.param}, want", [`,
    ...values.map((v) => `    (${v}, ${pyValue(m.right.f(v))}),`),
    "])",
    `def test_${m.name}(${m.param}, want):`,
    `    assert ${m.name}(${m.param}) == want`,
  ]);
}

const caught = (m: Mutated, x: Mutant, values: number[]) => values.some((v) => x.f(v) !== m.right.f(v));
const differsAt = (m: Mutated, x: Mutant) => range(m.domain).filter((v) => x.f(v) !== m.right.f(v));

const templates: Generator[] = [
  // Tests first.
  quick({
    id: "py.tdd.red",
    concept: "py.tdd",
    slot: "td-cycle",
    seconds: 60,
    make(rng) {
      const f = rng.pick(STAGED);
      const k = rng.int(0, f.stages.length - 1);
      const stage = f.stages[k];
      const rows = stagedRows(rng, f, stage, rng.int(4, 5));
      const red = rows.filter((r) => !r.passes).length;
      const right = String(red);
      const item = number(
        `\`${f.name}(n)\` should give ${f.should}. Its tests were written first, and this is the code so far. pytest runs this file. How many tests are red?`,
        red,
        {
          code: stagedFile(f, stage, rows),
          run: { pytest: "failed" },
          explanation: `${rows
            .map((r) => `${f.name}(${r.n}) gives ${stage.gives(r.n)}${r.passes ? "" : `, not ${r.want}`}`)
            .join(
              "; ",
            )}. So ${red} ${red === 1 ? "test is" : "tests are"} red, each a case the code does not handle yet.`,
          hints: [`Work out what this ${f.name} gives for each case.`],
        },
      );
      return {
        ...item,
        wrong: mistakes(right, [
          String(rows.length - red),
          String(red + 1),
          String(red - 1),
          "0",
          String(rows.length),
          String(red + 2),
        ]).filter((w) => Number(w) >= 0),
      };
    },
  }),
  quick({
    id: "py.tdd.which-red",
    concept: "py.tdd",
    slot: "td-green",
    seconds: 60,
    make(rng) {
      for (;;) {
        const f = rng.pick(STAGED);
        const stage = rng.pick(f.stages);
        const rows = stagedRows(rng, f, stage, 4);
        const red = rows.filter((r) => !r.passes);
        if (red.length !== 1) continue;
        const name = (r: Row) => `test_${f.name}[${r.n}-${r.want}]`;
        const item = word(
          `\`${f.name}(n)\` should give ${f.should}. This is the code so far, and four new cases. Which test is red? Give the name pytest gives it.`,
          name(red[0]),
          {
            code: stagedFile(f, stage, rows),
            run: { pytest: "failing" },
            explanation: `${f.name}(${red[0].n}) gives ${stage.gives(red[0].n)}, not ${red[0].want}; the other three are right already. So ${name(red[0])} is the red test, the next one to make pass.`,
            hints: [`Which case does this ${f.name} not handle yet?`],
          },
        );
        return { ...item, wrong: rows.filter((r) => r !== red[0]).map(name) };
      }
    },
  }),
  quick({
    id: "py.tdd.stub",
    concept: "py.tdd",
    slot: "td-cycle",
    seconds: 45,
    make(rng) {
      for (;;) {
        const s = rng.pick(STUBS);
        const cases = rng.shuffle(s.cases).slice(0, 4);
        const passed = cases.filter((c) => c.want === s.stub).length;
        if (passed === 0 || passed === 4) continue;
        const code = lines([
          "import pytest",
          "",
          "",
          `def ${s.name}(${s.param}):`,
          `    return ${s.stub}`,
          "",
          "",
          `@pytest.mark.parametrize("${s.param}, want", [`,
          ...cases.map((c) => `    (${c.arg}, ${c.want}),`),
          "])",
          `def test_${s.name}(${s.param}, want):`,
          `    assert ${s.name}(${s.param}) == want`,
        ]);
        const right = String(passed);
        const item = number(
          `The tests were written first, and \`${s.name}\` is only a stub so far. pytest runs this file. How many tests pass?`,
          passed,
          {
            code,
            run: { pytest: "passed" },
            explanation: `The stub returns ${s.stub} whatever it is given, so the ${passed === 1 ? "case that wants" : `${passed} cases that want`} ${s.stub} ${passed === 1 ? "passes" : "pass"} before any real code exists. The others are red, and they are what make the code do its work.`,
            hints: [`Which cases want ${s.stub}?`],
          },
        );
        return { ...item, wrong: mistakes(right, [String(4 - passed), "0", "4", String(passed + 1)]) };
      }
    },
  }),
  short({
    id: "py.tdd.first-wrong",
    concept: "py.tdd",
    slot: "td-green",
    seconds: 75,
    make(rng) {
      for (;;) {
        const f = rng.pick(STAGED);
        const stage = rng.pick(f.stages);
        const candidates = rng.shuffle(f.inputs).slice(0, 6);
        const wrongs = candidates.filter((n) => stage.gives(n) !== f.right(n));
        if (wrongs.length === 0 || wrongs.length > 3) continue;
        const first = wrongs[0];
        return number(
          `\`${f.name}(n)\` should give ${f.should}. This is the code so far. Of ${candidates.join(", ")}, in that order, which is the first number it gets wrong, the next test to write?`,
          first,
          {
            code: lines(stage.code),
            run: {
              value: `[n for n in [${candidates.join(", ")}] if ${f.name}(n) != (lambda n: ${f.rightPy})(n)][0]`,
            },
            explanation: `${candidates
              .slice(0, candidates.indexOf(first) + 1)
              .map(
                (n) => `${f.name}(${n}) gives ${stage.gives(n)}${n === first ? `, but should give ${f.right(n)}` : ""}`,
              )
              .join("; ")}. So ${first} is the first it gets wrong.`,
            hints: [`Work through the numbers in order: what does this ${f.name} give for each?`],
          },
        );
      }
    },
  }),

  // Planted bugs.
  quick({
    id: "py.mutants.kills",
    concept: "py.mutants",
    slot: "td-mutants",
    seconds: 55,
    make(rng) {
      const m = pickMutated(rng);
      const x = rng.pick(m.mutants);
      const values = rng
        .shuffle(m.pool)
        .slice(0, rng.int(4, 5))
        .sort((a, b) => a - b);
      const failed = values.filter((v) => x.f(v) !== m.right.f(v)).length;
      const right = String(failed);
      const item = number(
        `\`${m.name}(${m.param})\` should be \`${m.right.code}\`. This is a mutant of it: \`${x.code}\`. pytest runs this file. How many tests fail?`,
        failed,
        {
          code: mutantFile(m, x, values),
          run: { pytest: "failed" },
          explanation: `${values
            .map((v) => `at ${v} the mutant gives ${pyValue(x.f(v))} and the right code ${pyValue(m.right.f(v))}`)
            .join(
              "; ",
            )}. So ${failed} ${failed === 1 ? "test fails" : "tests fail"}${failed === 0 ? ", and the mutant survives" : ", and the mutant is caught"}.`,
          hints: ["Where does the mutant differ from the right code?", "Which of those values are in the table?"],
        },
      );
      return {
        ...item,
        wrong: mistakes(right, [
          String(values.length - failed),
          String(failed + 1),
          String(failed - 1),
          "0",
          "1",
          String(failed + 2),
        ]).filter((w) => Number(w) >= 0),
      };
    },
  }),
  quick({
    id: "py.mutants.progress",
    concept: "py.mutants",
    slot: "td-mutants",
    seconds: 55,
    make(rng) {
      for (;;) {
        const m = pickMutated(rng);
        const x = rng.pick(m.mutants);
        const values = rng
          .shuffle(m.pool)
          .slice(0, 4)
          .sort((a, b) => a - b);
        const progress = values.map((v) => (x.f(v) === m.right.f(v) ? "." : "F")).join("");
        if (!progress.includes("F")) continue;
        const item = word(
          `\`${m.name}(${m.param})\` should be \`${m.right.code}\`. A mutant makes it \`${x.code}\`. What progress line does pytest -q print for this file, without the percentage?`,
          progress,
          {
            code: mutantFile(m, x, values),
            run: { pytest: "progress" },
            explanation: `A case fails where the mutant gives a different answer from the right code: ${values
              .map((v) => `${v} ${x.f(v) === m.right.f(v) ? "passes" : "fails"}`)
              .join(", ")}. So ${progress}.`,
            hints: ["Where does the mutant differ from the right code?"],
          },
        );
        const flip = (k: number) => progress.slice(0, k) + (progress[k] === "." ? "F" : ".") + progress.slice(k + 1);
        const wrong = [...new Set([0, 1, 2, 3].map(flip))].filter((w) => w !== progress && w.includes("F"));
        return { ...item, wrong: rng.shuffle(wrong).slice(0, 3) };
      }
    },
  }),
  quick({
    id: "py.mutants.caught-count",
    concept: "py.mutants",
    slot: "td-write",
    seconds: 75,
    make(rng) {
      const m = pickMutated(rng);
      const values = rng
        .shuffle(m.pool)
        .slice(0, 3)
        .sort((a, b) => a - b);
      const xs = rng.shuffle(m.mutants).slice(0, 4);
      const n = xs.filter((x) => caught(m, x, values)).length;
      const right = String(n);
      const item = number(
        `\`${m.name}(${m.param})\` is \`${m.right.code}\`, and its tests try ${values.join(", ")}. How many of these mutants do the tests catch: ${xs
          .map((x) => `\`${x.code}\``)
          .join(", ")}?`,
        n,
        {
          check: `sum(any(m(v) != ${lambda(m, m.right)}(v) for v in [${values.join(", ")}]) for m in [${xs.map((x) => lambda(m, x)).join(", ")}])`,
          explanation: `${xs
            .map((x) => {
              const at = values.find((v) => x.f(v) !== m.right.f(v));
              return at === undefined ? `${x.code} survives` : `${x.code} is caught at ${at}`;
            })
            .join("; ")}. So ${n} ${n === 1 ? "is" : "are"} caught.`,
          hints: ["For each mutant, does any of the tested values give a different answer?"],
        },
      );
      return {
        ...item,
        wrong: mistakes(right, [String(4 - n), "4", "0", String(n + 1), String(n - 1), "1", "2"]).filter(
          (w) => Number(w) >= 0,
        ),
      };
    },
  }),
  short({
    id: "py.mutants.killer",
    concept: "py.mutants",
    slot: "td-mutants",
    seconds: 60,
    make(rng) {
      const m = pickMutated(rng);
      const single = m.mutants.filter((x) => differsAt(m, x).length === 1);
      const x = rng.pick(single);
      const at = differsAt(m, x)[0];
      return number(
        `\`${m.name}(${m.param})\` should be \`${m.right.code}\`, for whole numbers from ${m.domain[0]} to ${m.domain[1]}. A mutant makes it \`${x.code}\`. Exactly one value catches it. Which?`,
        at,
        {
          check: `[v for v in range(${m.domain[0]}, ${m.domain[1] + 1}) if ${lambda(m, x)}(v) != ${lambda(m, m.right)}(v)][0]`,
          explanation: `The mutant agrees with the right code everywhere except at ${at}, where it gives ${pyValue(x.f(at))} instead of ${pyValue(m.right.f(at))}. A test with ${at} catches it.`,
          hints: ["Compare the two conditions at the edge where each changes."],
        },
      );
    },
  }),
  quick({
    id: "py.mutants.equivalent",
    concept: "py.mutants",
    slot: "td-write",
    seconds: 75,
    make(rng) {
      const m = pickMutated(rng);
      const eq = rng.pick(m.equivalents);
      const xs = rng.shuffle([eq, ...rng.shuffle(m.mutants).slice(0, 3)]);
      const k = xs.indexOf(eq) + 1;
      const item = number(
        `Four mutants of \`${m.name}(${m.param})\`, which is \`${m.right.code}\`, for whole numbers from ${m.domain[0]} to ${m.domain[1]}: ${xs
          .map((x, i) => `${i + 1} is \`${x.code}\``)
          .join(", ")}. Which one is equivalent, so that no test can catch it? Give its number.`,
        k,
        {
          check: `[k for k, m in enumerate([${xs.map((x) => lambda(m, x)).join(", ")}], 1) if all(m(v) == ${lambda(m, m.right)}(v) for v in range(${m.domain[0]}, ${m.domain[1] + 1}))][0]`,
          explanation: `${eq.code} gives the same answer as ${m.right.code} for every whole number, so it changes nothing. Each of the others differs somewhere: ${xs
            .filter((x) => x !== eq)
            .map((x) => `${x.code} at ${differsAt(m, x)[0]}`)
            .join(", ")}.`,
          hints: ["For each mutant, look for a whole number where it and the right code differ."],
        },
      );
      return { ...item, wrong: ["1", "2", "3", "4"].filter((w) => w !== String(k)) };
    },
  }),
  short({
    id: "py.mutants.survivor",
    concept: "py.mutants",
    slot: "td-write",
    seconds: 90,
    make(rng) {
      for (;;) {
        const m = pickMutated(rng);
        const values = rng
          .shuffle(m.pool)
          .slice(0, 3)
          .sort((a, b) => a - b);
        const xs = rng.shuffle(m.mutants).slice(0, 4);
        const survivors = xs.filter((x) => !caught(m, x, values));
        if (survivors.length !== 1) continue;
        const k = xs.indexOf(survivors[0]) + 1;
        const first = differsAt(m, survivors[0])[0];
        return number(
          `\`${m.name}(${m.param})\` is \`${m.right.code}\`, for whole numbers from ${m.domain[0]} to ${m.domain[1]}, and its tests try ${values.join(", ")}. Of these mutants, ${xs
            .map((x, i) => `${i + 1} is \`${x.code}\``)
            .join(", ")}, exactly one survives. What is the smallest whole number a new test could try to catch it?`,
          first,
          {
            check: `(lambda right, survivor: min(v for v in range(${m.domain[0]}, ${m.domain[1] + 1}) if survivor(v) != right(v)))(${lambda(m, m.right)}, next(f for f in [${xs.map((x) => lambda(m, x)).join(", ")}] if all(f(v) == ${lambda(m, m.right)}(v) for v in [${values.join(", ")}])))`,
            explanation: `${xs
              .map((x, i) => {
                const at = values.find((v) => x.f(v) !== m.right.f(v));
                return at === undefined ? `${i + 1} agrees on every tested value` : `${i + 1} is caught at ${at}`;
              })
              .join(
                "; ",
              )}. So mutant ${k} survives, and the smallest value where it differs from the right code is ${first}: a test there would catch it.`,
            hints: [
              "For each mutant, find a tested value where it differs, if there is one.",
              "For the one that survives, where does it part ways with the right code?",
            ],
          },
        );
      }
    },
  }),
];

/** Fresh questions for Tests first, made from a seed. */
export const generators = generated(templates);

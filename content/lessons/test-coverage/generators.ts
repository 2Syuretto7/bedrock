import "server-only";
import { mistakes } from "@/content/algebra";
import { number, quick, retry, short, word } from "@/content/make";
import { coverageOf, keptByCoverage } from "@/content/tpd";
import { generated, type Generator } from "@/engine/learn/items";
import type { Rng } from "@/engine/review/random";
import { coverReport, coverSource, type CoverFunction, type CoverStatement } from "@/lib/viz/coverage";

const lines = (xs: string[]) => xs.join("\n") + "\n";
const pyBool = (b: boolean) => (b ? "True" : "False");

/** A function for the coverage questions, made of plain lines and one-line ifs, with the calls its tests make. */
type Made<A> = { f: CoverFunction<A>; calls: A[]; callText: (a: A) => string };

type Order = { amount: number; member: boolean; coupon: boolean };
type Number_ = { n: number; loud: boolean };

function priceFunction(rng: Rng): Made<Order> {
  const limit = rng.pick([50, 100, 200]);
  const off = rng.pick([10, 15, 25]);
  const ifs: CoverStatement<Order>[] = rng
    .shuffle([
      { text: `if amount > ${limit}:`, body: `total -= ${off}`, when: (o: Order) => o.amount > limit },
      { text: "if member:", body: "total = total * 9 // 10", when: (o: Order) => o.member },
      { text: "if coupon:", body: "total -= 5", when: (o: Order) => o.coupon },
      { text: "if amount % 2 == 1:", body: "total += 1", when: (o: Order) => o.amount % 2 === 1 },
    ])
    .slice(0, rng.int(2, 3));
  const calls = Array.from({ length: rng.int(1, 3) }, () => ({
    amount: rng.pick([40, 75, 120, 300, 64, 151]),
    member: rng.int(0, 1) === 1,
    coupon: rng.int(0, 1) === 1,
  }));
  return {
    f: {
      header: "def price(amount, member, coupon):",
      body: [{ text: "total = amount" }, ...ifs, { text: "return total" }],
    },
    calls,
    callText: (o) => `price(${o.amount}, ${pyBool(o.member)}, ${pyBool(o.coupon)})`,
  };
}

function labelFunction(rng: Rng): Made<Number_> {
  const big = rng.pick([10, 100, 1000]);
  const ifs: CoverStatement<Number_>[] = rng
    .shuffle([
      { text: "if n < 0:", body: 'text = "minus " + text', when: (x: Number_) => x.n < 0 },
      { text: "if n % 2 == 0:", body: 'text += " even"', when: (x: Number_) => x.n % 2 === 0 },
      { text: `if abs(n) > ${big}:`, body: 'text += " big"', when: (x: Number_) => Math.abs(x.n) > big },
      { text: "if loud:", body: "text = text.upper()", when: (x: Number_) => x.loud },
    ])
    .slice(0, rng.int(2, 3));
  const calls = Array.from({ length: rng.int(1, 3) }, () => ({
    n: rng.pick([-7, -12, 3, 8, 15, 2048, -5000]),
    loud: rng.int(0, 1) === 1,
  }));
  return {
    f: { header: "def label(n, loud):", body: [{ text: "text = str(abs(n))" }, ...ifs, { text: "return text" }] },
    calls,
    callText: (x) => `label(${x.n}, ${pyBool(x.loud)})`,
  };
}

/** One of the two families, with its source, its calls as Python, and the report with and without --branch. */
function coverCase(rng: Rng) {
  const made: Made<Order> | Made<Number_> = rng.int(0, 1) === 0 ? priceFunction(rng) : labelFunction(rng);
  const { f, calls, callText } = made as Made<unknown>;
  const source = lines(coverSource(f));
  const texts = calls.map(callText);
  return {
    source,
    texts,
    lines: coverReport(f, calls, false),
    branches: coverReport(f, calls, true),
    listed: texts
      .map((t) => `\`${t}\``)
      .join(", ")
      .replace(/, ([^,]*)$/, " and $1"),
  };
}

/** Mutants of grade's condition, marks >= P, and the condition each puts in its place. */
const GRADE_MUTANTS: { text: (p: number) => string; holds: (m: number, p: number) => boolean }[] = [
  { text: (p) => `marks > ${p}`, holds: (m, p) => m > p },
  { text: (p) => `marks >= ${p + 1}`, holds: (m, p) => m >= p + 1 },
  { text: (p) => `marks >= ${p - 1}`, holds: (m, p) => m >= p - 1 },
  { text: (p) => `marks <= ${p}`, holds: (m, p) => m <= p },
  { text: (p) => `marks < ${p}`, holds: (m, p) => m < p },
  { text: (p) => `marks != ${p}`, holds: (m, p) => m !== p },
  { text: (p) => `marks == ${p}`, holds: (m, p) => m === p },
];

/** Functions with mutants, some equivalent, and the inputs on which a brute-force search compares them. */
const EQUIVALENT_FAMILIES: {
  name: string;
  params: string;
  original: string[];
  equivalent: { change: string; lines: string[] }[];
  different: { change: string; lines: string[] }[];
  domain: string;
  why: string;
}[] = [
  {
    name: "largest",
    params: "xs",
    original: [
      "    best = xs[0]",
      "    for x in xs[1:]:",
      "        if x > best:",
      "            best = x",
      "    return best",
    ],
    equivalent: [
      {
        change: "> to >=",
        lines: [
          "    best = xs[0]",
          "    for x in xs[1:]:",
          "        if x >= best:",
          "            best = x",
          "    return best",
        ],
      },
      {
        change: "xs[1:] to xs",
        lines: [
          "    best = xs[0]",
          "    for x in xs:",
          "        if x > best:",
          "            best = x",
          "    return best",
        ],
      },
    ],
    different: [
      {
        change: "xs[0] to xs[-1]",
        lines: [
          "    best = xs[-1]",
          "    for x in xs[1:]:",
          "        if x > best:",
          "            best = x",
          "    return best",
        ],
      },
      {
        change: "xs[1:] to xs[2:]",
        lines: [
          "    best = xs[0]",
          "    for x in xs[2:]:",
          "        if x > best:",
          "            best = x",
          "    return best",
        ],
      },
      {
        change: "xs[0] to 0",
        lines: [
          "    best = 0",
          "    for x in xs[1:]:",
          "        if x > best:",
          "            best = x",
          "    return best",
        ],
      },
      {
        change: "> to <",
        lines: [
          "    best = xs[0]",
          "    for x in xs[1:]:",
          "        if x < best:",
          "            best = x",
          "    return best",
        ],
      },
    ],
    domain: '[(list(xs),) for n in range(1, 4) for xs in __import__("itertools").product(range(-2, 3), repeat=n)]',
    why: "largest returns the largest of a non-empty list",
  },
  {
    name: "size",
    params: "x",
    original: ["    return x if x > 0 else -x"],
    equivalent: [
      { change: "> to >=", lines: ["    return x if x >= 0 else -x"] },
      { change: "x > 0 to -x < 0", lines: ["    return x if -x < 0 else -x"] },
    ],
    different: [
      { change: "0 to 1", lines: ["    return x if x > 1 else -x"] },
      { change: "-x to x", lines: ["    return x if x > 0 else x"] },
      { change: "> to <", lines: ["    return x if x < 0 else -x"] },
      { change: "-x to x - 1", lines: ["    return x if x > 0 else x - 1"] },
    ],
    domain: "[(x,) for x in range(-6, 7)]",
    why: "size returns how far a whole number is from 0",
  },
  {
    name: "is_even",
    params: "n",
    original: ["    return n % 2 == 0"],
    equivalent: [
      { change: "== 0 to != 1", lines: ["    return n % 2 != 1"] },
      { change: "== 0 to < 1", lines: ["    return n % 2 < 1"] },
    ],
    different: [
      { change: "2 to 3", lines: ["    return n % 3 == 0"] },
      { change: "== to !=", lines: ["    return n % 2 != 0"] },
      { change: "% to //", lines: ["    return n // 2 == 0"] },
      { change: "0 to 1", lines: ["    return n % 2 == 1"] },
    ],
    domain: "[(n,) for n in range(-8, 9)]",
    why: "is_even says whether a whole number, negative ones included, is even",
  },
  {
    name: "total_below",
    params: "n",
    original: ["    s = 0", "    k = 0", "    while k < n:", "        s += k", "        k += 1", "    return s"],
    equivalent: [
      {
        change: "< to !=",
        lines: ["    s = 0", "    k = 0", "    while k != n:", "        s += k", "        k += 1", "    return s"],
      },
      {
        change: "k = 0 to k = s",
        lines: ["    s = 0", "    k = s", "    while k < n:", "        s += k", "        k += 1", "    return s"],
      },
    ],
    different: [
      {
        change: "< to <=",
        lines: ["    s = 0", "    k = 0", "    while k <= n:", "        s += k", "        k += 1", "    return s"],
      },
      {
        change: "s = 0 to s = 1",
        lines: ["    s = 1", "    k = 0", "    while k < n:", "        s += k", "        k += 1", "    return s"],
      },
      {
        change: "+= 1 to += 2",
        lines: ["    s = 0", "    k = 0", "    while k < n:", "        s += k", "        k += 2", "    return s"],
      },
      {
        change: "+= k to += 1",
        lines: ["    s = 0", "    k = 0", "    while k < n:", "        s += 1", "        k += 1", "    return s"],
      },
    ],
    domain: "[(n,) for n in range(0, 9)]",
    why: "total_below adds up 0, 1, 2 and so on, below n, for n from 0 up",
  },
];

/** A fuzz target that checks two bytes in turn, and what each input runs of it. */
function guidedTarget(first: string, second: string) {
  const code = [
    "def target(data):",
    "    if len(data) == 0:",
    '        return "empty"',
    `    if data[0] != ord("${first}"):`,
    '        return "other"',
    "    if len(data) == 1:",
    `        return "${first}"`,
    `    if data[1] != ord("${second}"):`,
    `        return "${first}?"`,
    `    return "${first}${second}"`,
  ];
  /** Which return an input reaches: the lines run differ only by it. */
  const path = (text: string) =>
    text.length === 0 ? 0 : text[0] !== first ? 1 : text.length === 1 ? 2 : text[1] !== second ? 3 : 4;
  return { code, path };
}

const templates: Generator[] = [
  // Coverage.
  quick({
    id: "test.coverage.miss",
    concept: "test.coverage",
    slot: "cv-lines",
    seconds: 60,
    make(rng) {
      return retry(() => {
        const c = coverCase(rng);
        const miss = c.lines.miss;
        if (miss === 0) return null;
        const wrong = mistakes(String(miss), [
          String(miss + 1),
          String(miss - 1),
          String(c.lines.stmts - miss),
          String(c.lines.stmts),
        ]).filter((w) => Number(w) >= 0);
        return {
          ...number(
            `The tests call ${c.listed}, under \`coverage run\`. How many statements does \`coverage report\` count as missed for this file?`,
            miss,
            {
              code: c.source,
              run: { value: coverageOf(c.source, c.texts, false, "miss") },
              explanation: `Every if line runs, but an if's body runs only when some call makes its condition true. ${miss === 1 ? "One body never runs" : `${miss} bodies never run`}: line${miss === 1 ? "" : "s"} ${c.lines.missing}.`,
              hints: [
                "For each if, does any call make its condition true?",
                "The def line, the if lines and the return always run here.",
              ],
            },
          ),
          wrong,
        };
      });
    },
  }),
  quick({
    id: "test.coverage.arc",
    concept: "test.coverage",
    slot: "cv-branches",
    seconds: 60,
    make(rng) {
      // Only a few sets of calls leave exactly one arc missing and every line run, so look harder than retry does.
      for (let attempt = 0; attempt < 5000; attempt++) {
        const c = coverCase(rng);
        const missing = c.branches.missing;
        if (!/^\d+->\d+$/.test(missing)) continue;
        const [from] = missing.split("->").map(Number);
        const ifLines = c.source
          .split("\n")
          .map((l, k) => ({ l, k: k + 1 }))
          .filter(({ l }) => l.trim().startsWith("if "))
          .map(({ k }) => k);
        const arcs = ifLines.flatMap((k) => [`${k}->${k + 1}`, `${k}->${k + 2}`]);
        const other = missing === `${from}->${from + 1}` ? `${from}->${from + 2}` : `${from}->${from + 1}`;
        return {
          ...word(
            `The tests call ${c.listed}, under \`coverage run --branch\`. Every line runs, and the Missing column lists one arc. Which?`,
            missing,
            {
              code: c.source,
              accept: [missing.replace("->", " -> ")],
              run: { value: coverageOf(c.source, c.texts, true, "missing") },
              explanation: `The if on line ${from} goes the same way for every call, so its other way, ${missing}, is never taken; ${other} is.`,
              hints: [
                "For each if, check which way each call sends it.",
                "An arc is an if's line and the line it would go on to.",
              ],
            },
          ),
          wrong: rng.shuffle([other, ...arcs.filter((a) => a !== missing && a !== other)]).slice(0, 3),
        };
      }
      throw new Error("No set of calls leaves exactly one arc missing");
    },
  }),
  short({
    id: "test.coverage.percent",
    concept: "test.coverage",
    slot: "cv-branches",
    seconds: 100,
    make(rng) {
      return retry(() => {
        const c = coverCase(rng);
        const b = c.branches;
        if (b.cover === 100) return null;
        const run = b.stmts - b.miss;
        return number(
          `The tests call ${c.listed}, under \`coverage run --branch\`. What whole-number percentage does the Cover column show for this file?`,
          b.cover,
          {
            code: c.source,
            run: { value: coverageOf(c.source, c.texts, true, "cover") },
            explanation: `${run} of the ${b.stmts} statements run. With --branch, each if adds two ways, ${b.branches} in all, and Cover counts lines and ways together, so it is (${run} + ways taken) / (${b.stmts} + ${b.branches}), which rounds to ${b.cover} per cent.`,
            hints: [
              "Count the statements that run, and for each if, the ways any call takes.",
              "Cover is (lines run + ways taken) / (lines + ways).",
            ],
          },
        );
      });
    },
  }),

  // Mutation testing.
  quick({
    id: "test.mutation.score",
    concept: "test.mutation",
    slot: "mut-score",
    seconds: 45,
    make(rng) {
      return retry(() => {
        const killable = rng.pick([40, 50, 80, 100, 120, 150, 200]);
        const score = rng.pick([60, 70, 75, 80, 85, 90, 95]);
        const killed = (killable * score) / 100;
        if (!Number.isInteger(killed)) return null;
        const equivalent = rng.int(2, 12);
        const total = killable + equivalent;
        const naive = Math.round((100 * killed) / total);
        return {
          ...number(
            `A tool makes ${total} mutants. The tests kill ${killed}, and of those that survive, ${equivalent} turn out to be equivalent. What is the mutation score, as a whole-number percentage?`,
            score,
            {
              check: `${killed} / (${total} - ${equivalent}) * 100`,
              explanation: `Equivalent mutants cannot be killed, so they leave the count: ${killed} of ${killable}, ${score} per cent.`,
              hints: ["Which mutants could no test kill?", "Divide the killed by the mutants that could be killed."],
            },
          ),
          wrong: mistakes(String(score), [
            String(naive),
            String(100 - score),
            String(Math.round((100 * (killed + equivalent)) / total)),
          ]),
        };
      });
    },
  }),
  quick({
    id: "test.mutation.killed",
    concept: "test.mutation",
    slot: "mut-score",
    seconds: 70,
    make(rng) {
      return retry(() => {
        const p = rng.pick([35, 40, 50, 60]);
        const tested = rng
          .shuffle([5, p - 1, p, p + 1, p + 30, 100])
          .slice(0, rng.int(2, 3))
          .sort((a, b) => a - b);
        const mutants = rng.shuffle(GRADE_MUTANTS).slice(0, 4);
        const killed = mutants.filter((m) => tested.some((x) => m.holds(x, p) !== x >= p)).length;
        if (killed === 0 || killed === 4) return null;
        const code = lines([
          "def grade(marks):",
          `    return "pass" if marks >= ${p} else "fail"`,
          ...mutants.flatMap((m, k) => [
            "",
            "",
            `def mutant_${k + 1}(marks):`,
            `    return "pass" if ${m.text(p)} else "fail"`,
          ]),
          "",
          "",
          "def check(grade):",
          ...tested.map((x) => `    assert grade(${x}) == "${x >= p ? "pass" : "fail"}"`),
          "",
          "",
          "def killed(mutant):",
          "    try:",
          "        check(mutant)",
          "    except AssertionError:",
          "        return True",
          "    return False",
        ]);
        return {
          ...number("`check` is the test suite. How many of the four mutants does it kill?", killed, {
            code,
            run: { value: "sum(killed(m) for m in [mutant_1, mutant_2, mutant_3, mutant_4])" },
            explanation: `A mutant is killed when it grades one of the tested marks, ${tested.join(", ")}, differently from grade. ${killed} of the four do; the rest agree with grade on every tested mark, though not on every mark.`,
            hints: [
              "For each mutant, check its answer on each mark the suite tests.",
              `Mutants that change the boundary differ only near ${p}.`,
            ],
          }),
          wrong: mistakes(String(killed), ["0", "1", "2", "3", "4"]).slice(0, 4),
        };
      });
    },
  }),
  short({
    id: "test.mutation.equivalent",
    concept: "test.mutation",
    slot: "mut-score",
    seconds: 120,
    make(rng) {
      const family = rng.pick(EQUIVALENT_FAMILIES);
      const equivalent = rng.pick(family.equivalent);
      const mutants = rng.shuffle([equivalent, ...rng.shuffle(family.different).slice(0, 3)]);
      const answer = mutants.indexOf(equivalent) + 1;
      const code = lines([
        `def ${family.name}(${family.params}):`,
        ...family.original,
        ...mutants.flatMap((m, k) => ["", "", `def mutant_${k + 1}(${family.params}):`, ...m.lines]),
      ]);
      return number(
        `${family.why[0].toUpperCase()}${family.why.slice(1)}. Which of the four mutants is equivalent, so that no test can kill it? Give its number.`,
        answer,
        {
          code,
          run: {
            value: `(lambda ks: ks[0] if len(ks) == 1 else -1)([k for k, m in enumerate([mutant_1, mutant_2, mutant_3, mutant_4], 1) if all(m(*a) == ${family.name}(*a) for a in ${family.domain})])`,
          },
          explanation: `Mutant ${answer}, which changes ${equivalent.change}, gives the same answer as ${family.name} on every input it is meant for. Each of the others gives a different answer on some input, so a test on that input kills it.`,
          hints: [
            "For each mutant, look for an input where its answer differs.",
            "Try the edges: 0, equal values, negative numbers.",
          ],
        },
      );
    },
  }),

  // Fuzzing.
  quick({
    id: "test.fuzzing.odds",
    concept: "test.fuzzing",
    slot: "fz-guided",
    seconds: 45,
    make(rng) {
      return retry(() => {
        const alphabet = rng.pick([
          { size: 2, what: "bits, 0 or 1" },
          { size: 4, what: "letters of DNA, A, C, G or T" },
          { size: 10, what: "digits" },
          { size: 16, what: "hexadecimal digits" },
          { size: 26, what: "lowercase letters" },
          { size: 256, what: "bytes" },
        ]);
        const k = rng.int(2, 4);
        if (alphabet.size === 256 && k >= 3) return null;
        const guided = rng.int(0, 1) === 1;
        const blind = alphabet.size ** k;
        const steered = k * alphabet.size;
        const answer = guided ? steered : blind;
        return {
          ...number(
            `A crash needs an input that starts with one particular string of ${k} ${alphabet.what}. ${
              guided
                ? "A coverage-guided fuzzer meets an if for each place, so getting one more right runs a new line, and it keeps that input and tries random values for the next place."
                : "A blind fuzzer tries random strings of that length."
            } On average, about how many tries does it take?`,
            answer,
            {
              check: guided ? `${k} * ${alphabet.size}` : `${alphabet.size} ** ${k}`,
              explanation: guided
                ? `Each place takes about ${alphabet.size} tries, one place after another: ${k} × ${alphabet.size} = ${steered}.`
                : `All ${k} places must be right at once, a chance of 1 in ${alphabet.size}^${k}: about ${blind} tries.`,
              hints: [
                "How many values can each place take?",
                guided
                  ? "The places are found one at a time, so add."
                  : "Every place must be right at once, so multiply.",
              ],
            },
          ),
          wrong: mistakes(String(answer), [
            String(guided ? blind : steered),
            String(alphabet.size ** (k - 1)),
            String(guided ? (k + 1) * alphabet.size : alphabet.size * k * k),
            String(answer * 2),
          ]).slice(0, 3),
        };
      });
    },
  }),
  quick({
    id: "test.fuzzing.crashes",
    concept: "test.fuzzing",
    slot: "fz-guided",
    seconds: 70,
    make(rng) {
      return retry(() => {
        const versions = rng.int(0, 1) === 0;
        if (versions) {
          const pool: [string, boolean][] = [
            ['b"1.2"', false],
            ['b"10"', true],
            ['b"a.b"', true],
            ['b"3.4.5"', true],
            ['b"7.0"', false],
            ['b"12.34"', false],
            ['b"."', true],
            ['b"5."', true],
            ['b"0.9"', false],
            ['b"\\xff.1"', true],
            ['b"2.x"', true],
            ['b"40.2"', false],
          ];
          const corpus = rng.shuffle(pool).slice(0, 6);
          const count = corpus.filter(([, crash]) => crash).length;
          if (count === 0 || count === 6) return null;
          return {
            ...number("How many of the inputs in `CORPUS` make `crashes` return True?", count, {
              code: lines([
                "def parse_version(data):",
                '    text = data.decode("ascii")',
                '    major, minor = text.split(".")',
                "    return int(major), int(minor)",
                "",
                "",
                "def crashes(data):",
                "    try:",
                "        parse_version(data)",
                "    except Exception:",
                "        return True",
                "    return False",
                "",
                "",
                `CORPUS = [${corpus.map(([b]) => b).join(", ")}]`,
              ]),
              run: { value: "sum(crashes(d) for d in CORPUS)" },
              explanation: `An input parses only if it is ASCII with exactly one dot and digits on both sides. ${count} of the six are not, so they raise UnicodeDecodeError or ValueError.`,
              hints: [
                "What does split give for no dot, or two?",
                "int of an empty string or a letter raises ValueError.",
              ],
            }),
            wrong: mistakes(String(count), [String(count - 1), String(count + 1), String(6 - count)]).filter(
              (w) => Number(w) >= 0,
            ),
          };
        }
        const corpus = Array.from({ length: 6 }, () => {
          const size = rng.int(0, 4);
          const first = rng.int(0, 4);
          return size === 0 ? [] : [first, ...Array.from({ length: size - 1 }, () => rng.int(60, 90))];
        });
        const crash = (d: number[]) => d.length === 0 || d.length <= 1 + d[0];
        const count = corpus.filter(crash).length;
        if (count === 0 || count === 6) return null;
        return {
          ...number("How many of the inputs in `CORPUS` make `crashes` return True?", count, {
            code: lines([
              "def read_record(data):",
              "    size = data[0]",
              "    name = data[1 : 1 + size]",
              "    return name, data[1 + size]",
              "",
              "",
              "def crashes(data):",
              "    try:",
              "        read_record(data)",
              "    except Exception:",
              "        return True",
              "    return False",
              "",
              "",
              `CORPUS = [${corpus.map((d) => `bytes([${d.join(", ")}])`).join(", ")}]`,
            ]),
            run: { value: "sum(crashes(d) for d in CORPUS)" },
            explanation: `An input crashes when it is empty, or too short to hold its name and the byte after it: its length is at most 1 + data[0]. ${count} of the six are.`,
            hints: [
              "data[0] says how long the name is.",
              "data[1 + size] needs the input to be at least 2 + size bytes long.",
            ],
          }),
          wrong: mistakes(String(count), [String(count - 1), String(count + 1), String(6 - count)]).filter(
            (w) => Number(w) >= 0,
          ),
        };
      });
    },
  }),
  short({
    id: "test.fuzzing.corpus",
    concept: "test.fuzzing",
    slot: "fz-guided",
    seconds: 100,
    make(rng) {
      return retry(() => {
        const [first, second] = rng.shuffle(["F", "U", "P", "K", "Z", "Q"]).slice(0, 2);
        const t = guidedTarget(first, second);
        const pool = [
          "",
          "x",
          "q",
          first,
          `${first}x`,
          `${first}${second}`,
          `${first}${second}!`,
          `x${first}`,
          `${first}${first}`,
          `${second}${first}`,
        ];
        const inputs = Array.from({ length: 6 }, () => rng.pick(pool));
        const seen = new Set<number>();
        let kept = 0;
        for (const i of inputs) {
          const p = t.path(i);
          if (!seen.has(p)) {
            kept += 1;
            seen.add(p);
          }
        }
        if (kept < 2 || kept === inputs.length) return null;
        const literal = (s: string) => `b"${s}"`;
        return number(
          "A coverage-guided fuzzer, its corpus empty at the start, runs `target` on these inputs in order, and keeps each one that runs a line of `target` that no earlier input ran. How many does it keep?",
          kept,
          {
            code: lines([...t.code, "", "", `INPUTS = [${inputs.map(literal).join(", ")}]`]),
            run: { value: keptByCoverage("target", "INPUTS") },
            explanation: `Each input runs the lines down to one of the five returns, and only reaching a return no earlier input reached runs a new line. ${kept} of the six do.`,
            hints: [
              "Work out which return each input reaches.",
              "An input that reaches a return already reached adds nothing new.",
            ],
          },
        );
      });
    },
  }),
];

export const generators = generated(templates);

import "server-only";
import { number, output, quick, short, word } from "@/content/make";
import { generated, type Generator } from "@/engine/learn/items";

/**
 * A quantified sentence, as the questions print it, in Python over a
 * domain of two values, 0 and 1: P[x] and Q[x] for one-place predicates,
 * L[x][y] for a two-place one.
 */
function quantPy(sentence: string): string {
  let rest = sentence.trim();
  let negated = false;
  if (/^¬[∀∃]/.test(rest)) {
    negated = true;
    rest = rest.slice(1);
  }
  const quantifiers: [string, string][] = [];
  for (let m = /^([∀∃])([a-z])\s*/.exec(rest); m; m = /^([∀∃])([a-z])\s*/.exec(rest)) {
    quantifiers.push([m[1], m[2]]);
    rest = rest.slice(m[0].length);
  }
  const atom = (text: string) => {
    const m = /^(¬?)([A-Z])\(([^)]*)\)$/.exec(text.trim());
    if (!m) throw new Error(`Not an atom: ${text}`);
    const args = m[3].split(",").map((a) => `[${a.trim()}]`);
    return `${m[1] ? "not " : ""}${m[2]}${args.join("")}`;
  };
  const binary = rest.startsWith("(") ? /^\((.*?\))\s*([∧∨→])\s*(.*)\)$/.exec(rest) : null;
  let body: string;
  if (binary) {
    const [, a, op, b] = binary;
    body =
      op === "∧"
        ? `(${atom(a)}) and (${atom(b)})`
        : op === "∨"
          ? `(${atom(a)}) or (${atom(b)})`
          : `(not (${atom(a)})) or (${atom(b)})`;
  } else body = atom(rest);
  let out = body;
  for (const [q, v] of [...quantifiers].reverse()) out = `${q === "∀" ? "all" : "any"}((${out}) for ${v} in (0, 1))`;
  return negated ? `(not ${out})` : out;
}

/**
 * A Python check for "which option is the negation": the one option that
 * is the opposite of the sentence in every interpretation of P, Q and L
 * over a domain of two, 256 in all.
 */
function negationCheck(sentence: string, options: { label: string; sentence: string }[]): string {
  const list = options.map((o) => `(${JSON.stringify(o.label)}, lambda P, Q, L: ${quantPy(o.sentence)})`).join(", ");
  const every = `(lambda R2: [(P, Q, (L0, L1)) for P in R2 for Q in R2 for L0 in R2 for L1 in R2])(list(__import__("itertools").product([True, False], repeat=2)))`;
  return `(lambda I, s: (lambda hits: hits[0] if len(hits) == 1 else "several")([t for t, f in [${list}] if all(f(P, Q, L) == (not s(P, Q, L)) for P, Q, L in I)]))(${every}, lambda P, Q, L: ${quantPy(sentence)})`;
}

/** Sentences to negate, with their negation and three tempting wrong answers. */
const NEGATIONS: { sentence: string; right: string; wrong: string[] }[] = [
  { sentence: "∀x P(x)", right: "∃x ¬P(x)", wrong: ["∀x ¬P(x)", "∃x P(x)", "¬∃x ¬P(x)"] },
  { sentence: "∃x P(x)", right: "∀x ¬P(x)", wrong: ["∃x ¬P(x)", "∀x P(x)", "¬∀x ¬P(x)"] },
  {
    sentence: "∀x (P(x) → Q(x))",
    right: "∃x (P(x) ∧ ¬Q(x))",
    wrong: ["∀x (P(x) → ¬Q(x))", "∃x (P(x) → ¬Q(x))", "∃x (¬P(x) ∧ Q(x))"],
  },
  {
    sentence: "∃x (P(x) ∧ Q(x))",
    right: "∀x (¬P(x) ∨ ¬Q(x))",
    wrong: ["∃x (P(x) ∧ ¬Q(x))", "∀x (¬P(x) ∧ ¬Q(x))", "∃x (¬P(x) ∨ ¬Q(x))"],
  },
  {
    sentence: "∃x (P(x) ∨ Q(x))",
    right: "∀x (¬P(x) ∧ ¬Q(x))",
    wrong: ["∃x (¬P(x) ∧ ¬Q(x))", "∀x (¬P(x) ∨ ¬Q(x))", "∀x (P(x) ∧ Q(x))"],
  },
  { sentence: "∀x ∃y L(x, y)", right: "∃x ∀y ¬L(x, y)", wrong: ["∃x ∃y ¬L(x, y)", "∀x ∃y ¬L(x, y)", "∃x ∀y L(x, y)"] },
  { sentence: "∃x ∀y L(x, y)", right: "∀x ∃y ¬L(x, y)", wrong: ["∀x ∀y ¬L(x, y)", "∃x ∃y ¬L(x, y)", "∀x ∃y L(x, y)"] },
  { sentence: "∀x ∀y L(x, y)", right: "∃x ∃y ¬L(x, y)", wrong: ["∀x ∀y ¬L(x, y)", "∃x ∀y ¬L(x, y)", "∀x ∃y ¬L(x, y)"] },
  { sentence: "∃x ∃y L(x, y)", right: "∀x ∀y ¬L(x, y)", wrong: ["∃x ∃y ¬L(x, y)", "∀x ∃y ¬L(x, y)", "∃x ∀y ¬L(x, y)"] },
  { sentence: "∀x ∃y ¬L(x, y)", right: "∃x ∀y L(x, y)", wrong: ["∃x ∀y ¬L(x, y)", "∀x ∀y L(x, y)", "∃x ∃y L(x, y)"] },
];

/** The letters a question prints for P, Q and L, as one, two and two-place predicates. */
const RENAMES: { P: string; Q: string; L: string }[] = [
  { P: "P", Q: "Q", L: "L" },
  { P: "A", Q: "B", L: "R" },
  { P: "E", Q: "O", L: "S" },
  { P: "F", Q: "G", L: "T" },
];
const rename = (s: string, to: { P: string; Q: string; L: string }) =>
  s.replace(/\b([PQL])\(/g, (_, k: "P" | "Q" | "L") => `${to[k]}(`);

/** Statements about x and y, for counting and for counterexamples, in words, in JavaScript and in Python. */
type Pred = { text: string; holds: (x: number, y: number) => boolean; py: string };

/** Over {1, …, n}: how many x make the sentence true, and the smallest that makes it false. */
const countWhere = (n: number, f: (x: number) => boolean) =>
  Array.from({ length: n }, (_, i) => i + 1).filter(f).length;
const range1 = (n: number) => Array.from({ length: n }, (_, i) => i + 1);
const some = (n: number, f: (y: number) => boolean) => range1(n).some(f);
const every = (n: number, f: (y: number) => boolean) => range1(n).every(f);

function gcd(a: number, b: number): number {
  return b === 0 ? a : gcd(b, a % b);
}

/** Things with a property and its opposite, for negating “every”, “some” and “no” in words. */
const THINGS: [string, string, string][] = [
  ["test", "passes", "fails"],
  ["light", "is on", "is off"],
  ["door", "is locked", "is open"],
  ["student", "was present", "was absent"],
  ["seat", "is taken", "is free"],
  ["coin", "shows heads", "shows tails"],
  ["file", "is empty", "has data"],
  ["switch", "is up", "is down"],
  ["box", "is full", "has room"],
  ["answer", "is right", "is wrong"],
  ["task", "is done", "is pending"],
  ["cell", "is filled", "is blank"],
];

const templates: Generator[] = [
  quick({
    id: "logic.quantifiers.negate",
    concept: "logic.quantifier-negation",
    slot: "pf-negate",
    seconds: 40,
    make(rng) {
      const shape = rng.pick(NEGATIONS);
      const names = rng.pick(RENAMES);
      const sentence = rename(shape.sentence, names);
      const right = rename(shape.right, names);
      const wrong = shape.wrong.map((w) => rename(w, names));
      const item = word(
        `Which sentence is the negation of ${sentence}, with the not moved in as far as it goes?`,
        right,
        {
          explanation: `A not swaps each quantifier it passes, ∀ for ∃ and ∃ for ∀, and lands on what they quantify: ¬${sentence} is ${right}.${
            shape.sentence.includes("→") || shape.sentence.includes("∧") || shape.sentence.includes("∨")
              ? " Inside, ¬(A → B) is A ∧ ¬B, ¬(A ∧ B) is ¬A ∨ ¬B, and ¬(A ∨ B) is ¬A ∧ ¬B, the last two De Morgan's laws."
              : ""
          }`,
          hints: ["Move the not past one quantifier at a time, swapping each."],
          check: negationCheck(
            shape.sentence,
            [shape.right, ...shape.wrong].map((o) => ({ label: rename(o, names), sentence: o })),
          ),
        },
      );
      return { ...item, wrong };
    },
  }),
  quick({
    id: "logic.quantifiers.count",
    concept: "logic.quantifiers",
    slot: "pf-all-some",
    seconds: 45,
    make(rng) {
      const n = rng.int(8, 16);
      const k = rng.int(4, n - 2);
      const preds: { q: "∃" | "∀"; p: Pred }[] = [
        { q: "∃", p: { text: `x + y = ${k + 2}`, holds: (x, y) => x + y === k + 2, py: `x + y == ${k + 2}` } },
        { q: "∃", p: { text: `x · y = ${2 * k}`, holds: (x, y) => x * y === 2 * k, py: `x * y == ${2 * k}` } },
        { q: "∃", p: { text: "y = 2x", holds: (x, y) => y === 2 * x, py: "y == 2 * x" } },
        { q: "∃", p: { text: "x = y²", holds: (x, y) => x === y * y, py: "x == y * y" } },
        {
          q: "∃",
          p: {
            text: "1 < y < x and y divides x",
            holds: (x, y) => 1 < y && y < x && x % y === 0,
            py: "1 < y < x and x % y == 0",
          },
        },
        { q: "∀", p: { text: `x + y > ${k}`, holds: (x, y) => x + y > k, py: `x + y > ${k}` } },
        { q: "∀", p: { text: `x · y ≥ ${k}`, holds: (x, y) => x * y >= k, py: `x * y >= ${k}` } },
        { q: "∀", p: { text: `y ≠ x + ${k}`, holds: (x, y) => y !== x + k, py: `y != x + ${k}` } },
      ];
      const { q, p } = rng.pick(preds);
      const ok = (x: number) => (q === "∃" ? some(n, (y) => p.holds(x, y)) : every(n, (y) => p.holds(x, y)));
      const value = countWhere(n, ok);
      const which = range1(n).filter(ok);
      const listed =
        which.length === 0
          ? "no value of x"
          : which.length === 1
            ? `x = ${which[0]} alone`
            : `the ${which.length} values ${which.slice(0, -1).join(", ")} and ${which[which.length - 1]}`;
      return number(`Over the domain {1, 2, …, ${n}}, for how many x is ${q}y (${p.text}) true?`, value, {
        explanation: `${q === "∃" ? `∃y (${p.text}) is true for x when at least one y from 1 to ${n} makes it true` : `∀y (${p.text}) is true for x when every y from 1 to ${n} makes it true, the hardest y included`}, and that holds for ${listed}.`,
        hints: [
          q === "∃"
            ? "For each x, is there a y in the domain that works?"
            : "For each x, which y is the hardest to satisfy?",
        ],
        check: `sum(1 for x in range(1, ${n + 1}) if ${q === "∃" ? "any" : "all"}((${p.py}) for y in range(1, ${n + 1})))`,
      });
    },
  }),
  short({
    id: "logic.quantifiers.counterexample",
    concept: "logic.nested-quantifiers",
    slot: "pf-order",
    seconds: 75,
    make(rng) {
      const n = rng.int(8, 14);
      const options: (() => { p: Pred; why: (x: number) => string })[] = [
        () => {
          const k = rng.pick([6, 8, 10, 12, 18, 20, 24, 30]);
          return {
            p: { text: `x · y = ${k}`, holds: (x, y) => x * y === k, py: `x * y == ${k}` },
            why: (x) =>
              k % x === 0
                ? `y would have to be ${k} ÷ ${x} = ${k / x}, which is past ${n}, the end of the domain`
                : `${x} does not divide ${k}, so no whole number y gives x · y = ${k}`,
          };
        },
        () => ({
          p: { text: "y = 2x", holds: (x, y) => y === 2 * x, py: "y == 2 * x" },
          why: (x) => `2 × ${x} = ${2 * x} is past ${n}, the end of the domain`,
        }),
        () => {
          const k = rng.int(2, 4);
          return {
            p: { text: `y > x + ${k}`, holds: (x, y) => y > x + k, py: `y > x + ${k}` },
            why: (x) => `y would have to be more than ${x + k}, and the domain stops at ${n}`,
          };
        },
        () => {
          const m = rng.pick([4, 6, 8, 9, 10, 12].filter((v) => v <= n + 1));
          return {
            p: {
              text: `x · y leaves 1 over on division by ${m}`,
              holds: (x, y) => (x * y) % m === 1,
              py: `x * y % ${m} == 1`,
            },
            why: (x) =>
              `${x} and ${m} share the factor ${gcd(x, m)}, so x · y and ${m} do too, and x · y can never be 1 more than a multiple of ${m}`,
          };
        },
      ];
      const { p, why } = rng.pick(options)();
      const x = range1(n).find((v) => !some(n, (y) => p.holds(v, y)));
      if (x === undefined) throw new Error(`No counterexample to ∀x ∃y (${p.text}) up to ${n}`);
      return number(
        `Over the domain {1, 2, …, ${n}}, the sentence ∀x ∃y (${p.text}) is false. What is the smallest x for which no y in the domain works?`,
        x,
        {
          explanation: `Every x below ${x} has a y that works, but for x = ${x}, ${why(x)}.`,
          hints: ["Try x = 1, 2, 3, … in turn, and look for a y that works for each."],
          check: `min(x for x in range(1, ${n + 1}) if not any((${p.py}) for y in range(1, ${n + 1})))`,
        },
      );
    },
  }),
  quick({
    id: "logic.quantifiers.python",
    concept: "logic.quantifiers",
    slot: "pf-all-some",
    seconds: 45,
    make(rng) {
      const name = rng.pick(["marks", "ages", "scores", "sizes", "times"]);
      const values = Array.from({ length: 4 }, () => rng.int(1, 40));
      const tests = [
        (k: number) => ({ text: `v > ${k}`, f: (v: number) => v > k }),
        (k: number) => ({ text: `v < ${k}`, f: (v: number) => v < k }),
        () => ({ text: "v % 2 == 0", f: (v: number) => v % 2 === 0 }),
        () => ({ text: "v % 3 != 0", f: (v: number) => v % 3 !== 0 }),
      ];
      const bound = () => rng.pick([...values, Math.min(...values) - 1, Math.max(...values) + 1]);
      const a = rng.pick(tests)(bound());
      const b = rng.pick(tests)(bound());
      const first = values.every(a.f);
      const second = values.some(b.f);
      const show = (t: boolean) => (t ? "True" : "False");
      const expected = `${show(first)}\n${show(second)}`;
      const code = `${name} = [${values.join(", ")}]
print(all(${a.text} for v in ${name}))
print(any(${b.text} for v in ${name}))
`;
      const item = output(code, expected, {
        explanation: `all is ∀: it prints ${show(first)}, as ${first ? `every value passes ${a.text}` : `${values.find((v) => !a.f(v))} fails ${a.text}`}. any is ∃: it prints ${show(second)}, as ${second ? `${values.find((v) => b.f(v))} passes ${b.text}` : `no value passes ${b.text}`}.`,
        hints: ["all needs every value to pass; any needs just one."],
      });
      const combos = ["True\nTrue", "True\nFalse", "False\nTrue", "False\nFalse"].filter((c) => c !== expected);
      return { ...item, wrong: combos };
    },
  }),
  quick({
    id: "logic.quantifier-negation.words",
    concept: "logic.quantifier-negation",
    slot: "pf-negate",
    seconds: 35,
    make(rng) {
      const [thing, has, lacks] = rng.pick(THINGS);
      const form = rng.pick(["every", "some", "no"] as const);
      const said = { every: `every ${thing} ${has}`, some: `some ${thing} ${has}`, no: `no ${thing} ${has}` }[form];
      const right = { every: `some ${thing} ${lacks}`, some: `every ${thing} ${lacks}`, no: `some ${thing} ${has}` }[
        form
      ];
      const accept = {
        every: [`not every ${thing} ${has}`],
        some: [`no ${thing} ${has}`],
        no: [],
      }[form];
      const wrong = {
        every: [`every ${thing} ${lacks}`, `no ${thing} ${has}`, `some ${thing} ${has}`],
        some: [`some ${thing} ${lacks}`, `no ${thing} ${lacks}`, `every ${thing} ${has}`],
        no: [`every ${thing} ${has}`, `no ${thing} ${lacks}`, `some ${thing} ${lacks}`],
      }[form];
      const why = {
        every: `“Every ${thing} ${has}” is a ∀, and its negation is an ∃ with the not inside: some ${thing} does not, that is, some ${thing} ${lacks}.`,
        some: `“Some ${thing} ${has}” is an ∃, and its negation is a ∀ with the not inside: every ${thing} ${lacks}, which is the same as no ${thing} ${has}.`,
        no: `“No ${thing} ${has}” is ¬∃, so its negation drops the not: some ${thing} ${has}.`,
      }[form];
      // Each option as a test on which of three things have the property, H, to find the one that is always ¬said.
      const meaning = (text: string) =>
        text.startsWith("every ")
          ? `all(${text.endsWith(` ${has}`) ? "h" : "not h"} for h in H)`
          : text.startsWith("some ")
            ? `any(${text.endsWith(` ${has}`) ? "h" : "not h"} for h in H)`
            : `not any(${text.endsWith(` ${has}`) ? "h" : "not h"} for h in H)`;
      const options = [right, ...wrong].map((o) => `(${JSON.stringify(o)}, lambda H: ${meaning(o)})`).join(", ");
      const check = `(lambda rows: [t for t, f in [${options}] if all(f(H) == (not (${meaning(said)})) for H in rows)])(list(__import__("itertools").product([True, False], repeat=3)))[0]`;
      const item = word(`What is the negation of “${said}”?`, right, {
        check,
        accept,
        explanation: `${why} A sentence and its negation are never both true and never both false.`,
        hints: [
          "A not swaps ∀ and ∃ and moves inside.",
          form === "no" ? "“No A is B” is “not (some A is B)”." : "Which quantifier does the sentence use?",
        ],
      });
      return { ...item, wrong };
    },
  }),
  short({
    id: "logic.quantifier-negation.witness",
    concept: "logic.quantifier-negation",
    slot: "pf-negate",
    seconds: 60,
    make(rng) {
      const m = rng.pick([5, 7, 10, 13, 17]);
      const r = rng.int(2, m - 1);
      const a = ((m - ((r * r) % m)) % m) + m * rng.int(0, 2) || m;
      const n = range1(4 * m).find((v) => (v * v + a) % m === 0)!;
      return number(
        `Over the whole numbers 1, 2, 3, …, the claim ∀n (n² + ${a} is not a multiple of ${m}) is false. What is the smallest n that makes its negation true?`,
        n,
        {
          explanation: `The negation is ∃n (n² + ${a} is a multiple of ${m}). ${n === 1 ? "" : `For n from 1 to ${n - 1}, n² + ${a} is not a multiple of ${m}, but `}n = ${n} gives ${n * n + a} = ${m} × ${(n * n + a) / m}, so ${n} is the smallest n that makes it true.`,
          hints: ["Write the negation: the not turns ∀ into ∃.", `Try n = 1, 2, 3, … and divide n² + ${a} by ${m}.`],
          check: `min(n for n in range(1, ${4 * m + 1}) if (n * n + ${a}) % ${m} == 0)`,
        },
      );
    },
  }),
  quick({
    id: "logic.nested-quantifiers.columns",
    concept: "logic.nested-quantifiers",
    slot: "pf-order",
    seconds: 45,
    make(rng) {
      const n = rng.int(6, 12);
      const k = rng.int(2, n - 2);
      const preds: Pred[] = [
        { text: `x + y > ${k}`, holds: (x, y) => x + y > k, py: `x + y > ${k}` },
        { text: `x · y ≥ ${k}`, holds: (x, y) => x * y >= k, py: `x * y >= ${k}` },
        { text: "y² ≥ x", holds: (x, y) => y * y >= x, py: "y * y >= x" },
        { text: `x · y ≥ x + ${k}`, holds: (x, y) => x * y >= x + k, py: `x * y >= x + ${k}` },
        { text: `y ≥ x − ${k}`, holds: (x, y) => y >= x - k, py: `y >= x - ${k}` },
      ];
      const p = rng.pick(preds);
      const ys = range1(n).filter((y) => every(n, (x) => p.holds(x, y)));
      const value = ys.length;
      return number(
        `Over the domain {1, 2, …, ${n}}, how many y make ∀x (${p.text}) true, one y that works for every x at once?`,
        value,
        {
          explanation: `For each y, the hardest x decides: ∀x (${p.text}) needs every x from 1 to ${n} to pass. ${value === 0 ? "No y passes that test" : value === 1 ? `Only y = ${ys[0]} passes it` : `It holds for y from ${ys[0]} to ${ys[ys.length - 1]}`}, so the count is ${value}.`,
          hints: ["Fix y, then ask which x is the hardest to satisfy.", "Count the y that pass with that x."],
          check: `sum(1 for y in range(1, ${n + 1}) if all((${p.py}) for x in range(1, ${n + 1})))`,
        },
      );
    },
  }),
  quick({
    id: "logic.nested-quantifiers.order",
    concept: "logic.nested-quantifiers",
    slot: "pf-order",
    seconds: 45,
    make(rng) {
      const k = rng.int(1, 4);
      const c = rng.int(2, 5);
      const shapes: { relation: string; py: string; forward: boolean; stuck: number }[] = [
        { relation: `y = x + ${k}`, py: `y == x + ${k}`, forward: true, stuck: 0 },
        { relation: `x = y + ${k}`, py: `x == y + ${k}`, forward: false, stuck: 0 },
        { relation: `y = ${c}x`, py: `y == ${c} * x`, forward: true, stuck: 1 },
        { relation: `x = ${c}y`, py: `x == ${c} * y`, forward: false, stuck: 1 },
        { relation: `y > x + ${k}`, py: `y > x + ${k}`, forward: true, stuck: 0 },
        { relation: `x > y + ${k}`, py: `x > y + ${k}`, forward: false, stuck: 0 },
        { relation: "y = x²", py: "y == x * x", forward: true, stuck: 2 },
        { relation: "x = y²", py: "x == y * y", forward: false, stuck: 2 },
      ];
      const { relation, py, forward, stuck } = rng.pick(shapes);
      // Each order over the whole numbers, with the outer letter up to 10 and the inner up to 100, so that an
      // inner ∃ always has room to answer an outer ∀ and an inner ∀ always reaches past an outer ∃.
      const check = `(lambda R: " / ".join(o for o, f in [("∀x ∃y", lambda: all(any(R(x, y) for y in range(101)) for x in range(11))), ("∃y ∀x", lambda: any(all(R(x, y) for x in range(101)) for y in range(11))), ("∀y ∃x", lambda: all(any(R(x, y) for x in range(101)) for y in range(11))), ("∃x ∀y", lambda: any(all(R(x, y) for y in range(101)) for x in range(11)))] if f()))(lambda x, y: ${py})`;
      const orders = ["∀x ∃y", "∃y ∀x", "∀y ∃x", "∃x ∀y"];
      const right = forward ? "∀x ∃y" : "∀y ∃x";
      const item = word(
        `Over the whole numbers 0, 1, 2, …, which quantifiers, put in front of (${relation}), make a true sentence: ∀x ∃y, ∃y ∀x, ∀y ∃x or ∃x ∀y?`,
        right,
        {
          accept: [right.replace(" ", "")],
          check,
          explanation: forward
            ? `Each x has a y that works, worked out from x, so ∀x ∃y (${relation}) is true. No single y works for every x, so ∃y ∀x is false; y = ${stuck} has no x that works, so ∀y ∃x is false; and no x works with every y, so ∃x ∀y is false.`
            : `Each y has an x that works, worked out from y, so ∀y ∃x (${relation}) is true. No single x works for every y, so ∃x ∀y is false; x = ${stuck} has no y that works, so ∀x ∃y is false; and no y works with every x, so ∃y ∀x is false.`,
          hints: ["Which letter can be worked out from the other?", "In ∀a ∃b, b may depend on a."],
        },
      );
      return { ...item, wrong: orders.filter((o) => o !== right) };
    },
  }),
];

/** Fresh questions for For all and there exists, made from a seed. */
export const generators = generated(templates);

import "server-only";
import { pyOf, pyProduct } from "@/content/logic";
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

/** Claims of the form “if P, then Q” about a whole number n, with each part's negation. */
const CLAIMS: { p: string; q: string; notP: string; notQ: string }[] = [
  { p: "n² is odd", q: "n is odd", notP: "n² is even", notQ: "n is even" },
  { p: "n is a multiple of 6", q: "n is even", notP: "n is not a multiple of 6", notQ: "n is odd" },
  {
    p: "n² is a multiple of 3",
    q: "n is a multiple of 3",
    notP: "n² is not a multiple of 3",
    notQ: "n is not a multiple of 3",
  },
  { p: "n³ is even", q: "n is even", notP: "n³ is odd", notQ: "n is odd" },
  { p: "5n + 3 is even", q: "n is odd", notP: "5n + 3 is odd", notQ: "n is even" },
  { p: "n² + 1 is even", q: "n is odd", notP: "n² + 1 is odd", notQ: "n is even" },
  {
    p: "n is a multiple of 4",
    q: "n² is a multiple of 16",
    notP: "n is not a multiple of 4",
    notQ: "n² is not a multiple of 16",
  },
  { p: "n + 1 is odd", q: "n is even", notP: "n + 1 is even", notQ: "n is odd" },
];

/** Each method of proof for “if P, then Q”: what it assumes and what it reaches, with R for “n is even”. */
const METHODS = {
  "direct proof": { parts: [["P", "Q"]], accept: ["direct", "a direct proof"] },
  contrapositive: {
    parts: [["~Q", "~P"]],
    accept: ["proof by contrapositive", "the contrapositive", "contraposition"],
  },
  contradiction: { parts: [["P & ~Q", "_|_"]], accept: ["proof by contradiction", "by contradiction"] },
  cases: {
    parts: [
      ["R", "P -> Q"],
      ["~R", "P -> Q"],
    ],
    accept: ["proof by cases", "by cases"],
  },
} as const;
type Method = keyof typeof METHODS;

/**
 * A Python check for "which method is this proof": the one method whose
 * pattern of assumptions and results the proof's parts fit, by truth table
 * over P, Q and R.
 */
function methodCheck(parts: readonly (readonly [string, string])[]): string {
  const fn = (s: string) => `(lambda P, Q, R: ${pyOf(s)})`;
  const given = `[${parts.map(([a, r]) => `(${fn(a)}, ${fn(r)})`).join(", ")}]`;
  const same = `lambda f, g: all(f(*v) == g(*v) for v in ${pyProduct(3)})`;
  const rules = [
    `("direct proof", len(g) == 1 and same(g[0][0], ${fn("P")}) and same(g[0][1], ${fn("Q")}))`,
    `("contrapositive", len(g) == 1 and same(g[0][0], ${fn("~Q")}) and same(g[0][1], ${fn("~P")}))`,
    `("contradiction", len(g) == 1 and same(g[0][0], ${fn("P & ~Q")}) and same(g[0][1], ${fn("_|_")}))`,
    `("cases", len(g) > 1 and same(lambda *v: any(a(*v) for a, _ in g), lambda *v: True) and all(same(r, ${fn("P -> Q")}) for _, r in g))`,
  ];
  return `(lambda g, same: (lambda hits: hits[0] if len(hits) == 1 else "several")([k for k, ok in [${rules.join(", ")}] if ok]))(${given}, ${same})`;
}

/** A step of a direct proof that writes an expression as d(…) + r: the expression, and how to read the brackets. */
const STEPS: {
  what: string;
  text: (a: number, b: number) => string;
  py: (a: number, b: number) => string;
  d: number;
  r: number;
  inside: (a: number, b: number) => number;
  two: boolean;
}[] = [
  {
    what: "the product of two odd numbers is odd",
    text: (m, n) => `(2m + 1)(2n + 1) is written as 2(…) + 1. With m = ${m} and n = ${n}`,
    py: (m, n) => `(2 * ${m} + 1) * (2 * ${n} + 1)`,
    d: 2,
    r: 1,
    inside: (m, n) => 2 * m * n + m + n,
    two: true,
  },
  {
    what: "the sum of two odd numbers is even",
    text: (m, n) => `(2m + 1) + (2n + 1) is written as 2(…). With m = ${m} and n = ${n}`,
    py: (m, n) => `(2 * ${m} + 1) + (2 * ${n} + 1)`,
    d: 2,
    r: 0,
    inside: (m, n) => m + n + 1,
    two: true,
  },
  {
    what: "an odd number plus an even number is odd",
    text: (m, n) => `(2m + 1) + 2n is written as 2(…) + 1. With m = ${m} and n = ${n}`,
    py: (m, n) => `(2 * ${m} + 1) + 2 * ${n}`,
    d: 2,
    r: 1,
    inside: (m, n) => m + n,
    two: true,
  },
  {
    what: "the square of an odd number is odd",
    text: (k) => `(2k + 1)² is written as 2(…) + 1. With k = ${k}`,
    py: (k) => `(2 * ${k} + 1) ** 2`,
    d: 2,
    r: 1,
    inside: (k) => 2 * k * k + 2 * k,
    two: false,
  },
  {
    what: "a square never leaves 2 over on division by 3",
    text: (k) => `in the case n = 3k + 1, n² is written as 3(…) + 1. With k = ${k}`,
    py: (k) => `(3 * ${k} + 1) ** 2`,
    d: 3,
    r: 1,
    inside: (k) => 3 * k * k + 2 * k,
    two: false,
  },
  {
    what: "a square never leaves 2 over on division by 3",
    text: (k) => `in the case n = 3k + 2, n² is written as 3(…) + 1. With k = ${k}`,
    py: (k) => `(3 * ${k} + 2) ** 2`,
    d: 3,
    r: 1,
    inside: (k) => 3 * k * k + 4 * k + 1,
    two: false,
  },
];

function isPrime(n: number): boolean {
  if (n < 2) return false;
  for (let d = 2; d * d <= n; d++) if (n % d === 0) return false;
  return true;
}
const smallestFactor = (n: number) => {
  for (let d = 2; d * d <= n; d++) if (n % d === 0) return d;
  return n;
};
const PY_PRIME = "(lambda m: m > 1 and all(m % d for d in range(2, int(m ** 0.5) + 1)))";

const templates: Generator[] = [
  quick({
    id: "logic.quantifiers.negate",
    concept: "logic.quantifiers",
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
    slot: "pf-order",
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
    concept: "logic.quantifiers",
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
  // Methods of proof.
  quick({
    id: "logic.proof-methods.name",
    concept: "logic.proof-methods",
    slot: "pf-indirect",
    seconds: 40,
    make(rng) {
      const c = rng.pick(CLAIMS);
      const method = rng.pick(Object.keys(METHODS) as Method[]);
      const does: Record<Method, string> = {
        "direct proof": `assumes that ${c.p} and shows that ${c.q}`,
        contrapositive: `assumes that ${c.notQ} and shows that ${c.notP}`,
        contradiction: `assumes that ${c.p} and that ${c.notQ}, and reaches a contradiction`,
        cases: `splits into the cases n even and n odd, and shows in each that if ${c.p}, then ${c.q}`,
      };
      const why: Record<Method, string> = {
        "direct proof": "A direct proof assumes the if part and reaches the then part.",
        contrapositive: "It proves the contrapositive, “if not Q, then not P”, which is equivalent to “if P, then Q”.",
        contradiction:
          "It assumes the claim is false, the if part true and the then part false, and reaches a contradiction: proof by contradiction.",
        cases: "Every whole number is even or odd, so the two cases cover them all: proof by cases.",
      };
      const item = word(
        `To prove “if ${c.p}, then ${c.q}”, a proof ${does[method]}. Which method of proof is that?`,
        method,
        {
          accept: [...METHODS[method].accept],
          explanation: why[method],
          hints: ["What does the proof assume at the start, and what does it reach?"],
          check: methodCheck(METHODS[method].parts),
        },
      );
      return { ...item, wrong: (Object.keys(METHODS) as Method[]).filter((m) => m !== method) };
    },
  }),
  quick({
    id: "logic.proof-methods.algebra",
    concept: "logic.proof-methods",
    slot: "pf-direct",
    seconds: 45,
    make(rng) {
      const step = rng.pick(STEPS);
      const a = rng.int(2, 9);
      const b = step.two ? rng.int(2, 9) : 0;
      const value = step.inside(a, b);
      return number(`In a proof that ${step.what}, ${step.text(a, b)}, what number is in the brackets?`, value, {
        explanation: `The expression is ${step.d} × ${value}${step.r ? ` + ${step.r}` : ""} = ${step.d * value + step.r}, so the brackets hold ${value}. In the proof they hold an expression in the letters, a whole number whatever the letters are, which is what makes the result ${step.d === 2 ? (step.r ? "odd" : "even") : "1 more than a multiple of 3"}.`,
        hints: ["Work out the expression for these numbers, then undo the multiply and the add."],
        check: `(${step.py(a, b)} - ${step.r}) // ${step.d} if (${step.py(a, b)} - ${step.r}) % ${step.d} == 0 else "not whole"`,
      });
    },
  }),
  short({
    id: "logic.proof-methods.disprove",
    concept: "logic.proof-methods",
    slot: "pf-indirect",
    seconds: 120,
    make(rng) {
      const kind = rng.pick(["linear", "linear", "euler"] as const);
      let claim: string;
      let from: number;
      let f: (k: number) => number;
      let py: string;
      let shortcut: string;
      if (kind === "linear") {
        const a = rng.pick([4, 6, 8, 10, 12, 14, 16, 18, 20, 30]);
        const b = rng.pick([1, 3, 5, 7, 9, 11, 13].filter((v) => v < a && gcd(v, a) === 1 && isPrime(a + v)));
        claim = `${a}k + ${b}`;
        from = 1;
        f = (k) => a * k + b;
        py = `${a} * k + ${b}`;
        shortcut = "Look for a k that makes the number a multiple of a small prime, such as 3, 5 or 7.";
      } else {
        const c = rng.pick([2, 3, 5]);
        const minus = rng.next() < 0.5;
        claim = minus ? `k² − k + ${c}` : `k² + k + ${c}`;
        from = 0;
        f = minus ? (k) => k * k - k + c : (k) => k * k + k + c;
        py = minus ? `k * k - k + ${c}` : `k * k + k + ${c}`;
        shortcut = `Try k = ${c}: every term is then a multiple of ${c}. Is a smaller k a counterexample too?`;
      }
      let k = from;
      while (isPrime(f(k))) k += 1;
      const value = f(k);
      const factor = smallestFactor(value);
      return number(
        `Disprove the claim that ${claim} is prime for every whole number k from ${from} upwards: what is the smallest k that is a counterexample?`,
        k,
        {
          explanation: `For ${k - 1 === from ? `k = ${from}` : `k = ${from} to ${k - 1}`}, ${claim} is prime, but k = ${k} gives ${value} = ${factor} × ${value / factor}, which is not. One counterexample disproves the claim.`,
          hints: [
            `Work out ${claim} for k = ${from}, ${from + 1}, ${from + 2}, … and test each for a factor.`,
            shortcut,
          ],
          check: `next(k for k in range(${from}, 1000) if not ${PY_PRIME}(${py}))`,
        },
      );
    },
  }),
];

function gcd(a: number, b: number): number {
  return b === 0 ? a : gcd(b, a % b);
}

/** Fresh questions for For all, there exists, and proof, made from a seed. */
export const generators = generated(templates);

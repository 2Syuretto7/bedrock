import "server-only";
import { mistakes } from "@/content/algebra";
import { counted, number, quick, short } from "@/content/make";
import { generated, type Generator } from "@/engine/learn/items";

const PRODUCT = "__import__('itertools').product";

/** Relations on {1, ..., n} given by a rule, as TeX, Python and a test. */
const RULES = [
  { tex: "a < b", python: "a < b", holds: (a: number, b: number) => a < b },
  { tex: "a \\le b", python: "a <= b", holds: (a: number, b: number) => a <= b },
  { tex: "a \\mid b", python: "b % a == 0", holds: (a: number, b: number) => b % a === 0 },
  { tex: "a + b \\text{ is even}", python: "(a + b) % 2 == 0", holds: (a: number, b: number) => (a + b) % 2 === 0 },
  { tex: "|a - b| = 1", python: "abs(a - b) == 1", holds: (a: number, b: number) => Math.abs(a - b) === 1 },
  { tex: "|a - b| \\le 1", python: "abs(a - b) <= 1", holds: (a: number, b: number) => Math.abs(a - b) <= 1 },
  { tex: "a \\ne b", python: "a != b", holds: (a: number, b: number) => a !== b },
  { tex: "a = b", python: "a == b", holds: (a: number, b: number) => a === b },
  { tex: "a \\le 2b", python: "a <= 2 * b", holds: (a: number, b: number) => a <= 2 * b },
] as const;

/** Relations to test for being a partial order, each on a small set of its own. */
const ORDER_RULES = [
  {
    set: [1, 2, 3, 4, 5, 6, 7, 8],
    tex: "a \\mid b",
    python: "b % a == 0",
    holds: (a: number, b: number) => b % a === 0,
  },
  { set: [-2, -1, 1, 2], tex: "a \\mid b", python: "b % a == 0", holds: (a: number, b: number) => b % a === 0 },
  { set: [1, 2, 3, 4, 5, 6, 7], tex: "a \\le b", python: "a <= b", holds: (a: number, b: number) => a <= b },
  { set: [1, 2, 3, 4, 5, 6, 7], tex: "a < b", python: "a < b", holds: (a: number, b: number) => a < b },
  {
    set: [-2, -1, 0, 1, 2],
    tex: "|a| \\le |b|",
    python: "abs(a) <= abs(b)",
    holds: (a: number, b: number) => Math.abs(a) <= Math.abs(b),
  },
  { set: [1, 2, 3, 4, 5, 6], tex: "a \\le b + 1", python: "a <= b + 1", holds: (a: number, b: number) => a <= b + 1 },
  {
    set: [1, 2, 3, 4, 5, 6],
    tex: "a = b \\text{ or } a < b - 1",
    python: "a == b or a < b - 1",
    holds: (a: number, b: number) => a === b || a < b - 1,
  },
  { set: [2, 3, 4, 6, 8, 12], tex: "a \\mid b", python: "b % a == 0", holds: (a: number, b: number) => b % a === 0 },
  { set: [1, 2, 3, 4, 5, 6], tex: "a \\ge b", python: "a >= b", holds: (a: number, b: number) => a >= b },
  {
    set: [1, 2, 3, 4, 5, 6],
    tex: "a + b \\text{ is even}",
    python: "(a + b) % 2 == 0",
    holds: (a: number, b: number) => (a + b) % 2 === 0,
  },
] as const;

/** A set of consecutive whole numbers in TeX: listed in full when short, with dots when long. */
const upto = (lo: number, hi: number) =>
  hi - lo >= 4
    ? `\\{${lo}, ${lo + 1}, \\dots, ${hi}\\}`
    : `\\{${Array.from({ length: hi - lo + 1 }, (_, i) => lo + i).join(", ")}\\}`;

/** Divisors of n, in order. */
const divisorsOf = (n: number) => Array.from({ length: n }, (_, i) => i + 1).filter((d) => n % d === 0);

/** Numbers with enough divisors to make a Hasse diagram worth drawing. */
const RICH = [12, 18, 20, 24, 28, 30, 36, 40, 42, 45, 48, 54, 60, 66, 70, 72, 84, 90, 96, 100, 105, 108, 120, 126];

/** Ways to sort the numbers 1 to n into classes, as TeX, Python and a value. */
const LABELS = [
  {
    say: (k: number) => `x mod ${k}`,
    words: (k: number) => `leave the same remainder on division by ${k}`,
    of: (x: number, k: number) => x % k,
    python: (k: number) => `x % ${k}`,
  },
  {
    say: (k: number) => `⌊x / ${k}⌋`,
    words: (k: number) => `give the same whole-number quotient on division by ${k}`,
    of: (x: number, k: number) => Math.floor(x / k),
    python: (k: number) => `x // ${k}`,
  },
  {
    say: (k: number) => `x² mod ${k}`,
    words: (k: number) => `have squares that leave the same remainder on division by ${k}`,
    of: (x: number, k: number) => (x * x) % k,
    python: (k: number) => `x * x % ${k}`,
  },
  {
    say: (k: number) => `gcd(x, ${k})`,
    words: (k: number) => `have the same greatest common divisor with ${k}`,
    of: (x: number, k: number) => {
      let [p, q] = [x, k];
      while (q) [p, q] = [q, p % q];
      return p;
    },
    python: (k: number) => `__import__('math').gcd(x, ${k})`,
  },
] as const;

const templates: Generator[] = [
  // Relations and their properties.
  quick({
    id: "dm.relations.pairs",
    concept: "dm.relations",
    slot: "rl-props",
    seconds: 50,
    make(rng) {
      const rule = rng.pick(RULES);
      const n = rng.int(3, 6);
      const pairs: [number, number][] = [];
      for (let a = 1; a <= n; a++) for (let b = 1; b <= n; b++) if (rule.holds(a, b)) pairs.push([a, b]);
      const value = pairs.length;
      const item = number(
        `On $${upto(1, n)}$, the relation $R$ is $\\{(a, b) : ${rule.tex}\\}$. How many ordered pairs are in $R$?`,
        value,
        {
          check: `sum(1 for a in range(1, ${n + 1}) for b in range(1, ${n + 1}) if ${rule.python})`,
          explanation: `Of the ${n * n} ordered pairs, ${value} satisfy the rule${value <= 8 ? `: ${pairs.map(([a, b]) => `(${a}, ${b})`).join(", ")}` : ""}.`,
          hints: [
            "Go through a = 1, 2, … and count the b that fit each.",
            "Ordered pairs: (1, 2) and (2, 1) are different.",
          ],
        },
      );
      const unordered = pairs.filter(([a, b]) => a <= b).length;
      return {
        ...item,
        wrong: mistakes(String(value), [String(n * n), String(unordered), String(n * n - value), String(value + n)]),
      };
    },
  }),
  quick({
    id: "dm.relations.closure",
    concept: "dm.relations",
    slot: "rl-props",
    seconds: 50,
    make(rng) {
      const n = rng.int(3, 5);
      const all: [number, number][] = [];
      for (let a = 1; a <= n; a++) for (let b = 1; b <= n; b++) all.push([a, b]);
      const R = rng
        .shuffle(all)
        .slice(0, rng.int(3, n + 2))
        .sort((p, q) => p[0] - q[0] || p[1] - q[1]);
      const has = (a: number, b: number) => R.some(([x, y]) => x === a && y === b);
      const kind = rng.pick(["reflexive", "symmetric", "both"] as const);
      const missingDiagonal = Array.from({ length: n }, (_, i) => i + 1).filter((a) => !has(a, a)).length;
      const missingReverse = R.filter(([a, b]) => !has(b, a)).length;
      const value =
        kind === "reflexive"
          ? missingDiagonal
          : kind === "symmetric"
            ? missingReverse
            : missingDiagonal + missingReverse;
      const words = kind === "both" ? "reflexive and symmetric" : kind;
      const item = number(
        `On $${upto(1, n)}$, $R = \\{${R.map(([a, b]) => `(${a}, ${b})`).join(", ")}\\}$. What is the smallest number of pairs that must be added to make $R$ ${words}?`,
        value,
        {
          check: `(lambda R, A: ${kind === "symmetric" ? "0" : "sum(1 for a in A if (a, a) not in R)"} + ${kind === "reflexive" ? "0" : "sum(1 for a, b in R if (b, a) not in R)"})(${`{${R.map(([a, b]) => `(${a}, ${b})`).join(", ")}}`}, range(1, ${n + 1}))`,
          explanation:
            kind === "reflexive"
              ? `Every (a, a) must be in. ${missingDiagonal} of the ${n} are missing, so ${counted(value, "pair")} must be added.`
              : kind === "symmetric"
                ? `Every pair needs its reverse. ${counted(missingReverse, "pair")} of R ${missingReverse === 1 ? "lacks its" : "lack their"} reverse, so ${counted(value, "pair")} must be added.`
                : `${missingDiagonal} of the pairs (a, a) are missing, and ${missingReverse} of R's pairs lack their reverse. A reverse is never a pair (a, a), so ${missingDiagonal} + ${missingReverse} = ${value}.`,
          hints: ["Which pairs does the property demand?", "Which of them are missing from R?"],
        },
      );
      return {
        ...item,
        wrong: mistakes(String(value), [
          String(kind === "reflexive" ? missingReverse : missingDiagonal),
          String(n),
          String(n * n - R.length),
          String(value + 1),
        ]),
      };
    },
  }),
  short({
    id: "dm.relations.properties",
    concept: "dm.relations",
    slot: "rl-props",
    seconds: 120,
    make(rng) {
      const rule = rng.pick(RULES);
      const n = rng.int(3, 7);
      const A = Array.from({ length: n }, (_, i) => i + 1);
      const reflexive = A.every((a) => rule.holds(a, a));
      const symmetric = A.every((a) => A.every((b) => !rule.holds(a, b) || rule.holds(b, a)));
      const transitive = A.every((a) =>
        A.every((b) => A.every((c) => !(rule.holds(a, b) && rule.holds(b, c)) || rule.holds(a, c))),
      );
      const value = (reflexive ? 4 : 0) + (symmetric ? 2 : 0) + (transitive ? 1 : 0);
      const R = `{(a, b) for a in range(1, ${n + 1}) for b in range(1, ${n + 1}) if ${rule.python}}`;
      return number(
        `On $${upto(1, n)}$, $a \\mathrel{R} b$ when $${rule.tex}$. Score 4 if $R$ is reflexive, 2 if it is symmetric and 1 if it is transitive, and add them. What is the total?`,
        value,
        {
          check: `(lambda R, A: 4 * all((a, a) in R for a in A) + 2 * all((b, a) in R for a, b in R) + all((a, d) in R for a, b in R for c, d in R if b == c))(${R}, range(1, ${n + 1}))`,
          explanation: `${
            reflexive
              ? "Reflexive: every a has a R a, so 4."
              : `Not reflexive: ${A.find((a) => !rule.holds(a, a))} is not related to itself.`
          } ${
            symmetric
              ? "Symmetric: a R b always gives b R a, so 2."
              : (() => {
                  const [a, b] = A.flatMap((x) => A.map((y) => [x, y])).find(
                    ([x, y]) => rule.holds(x, y) && !rule.holds(y, x),
                  ) as number[];
                  return `Not symmetric: ${a} R ${b} but not ${b} R ${a}.`;
                })()
          } ${
            transitive
              ? "Transitive: a R b and b R c always give a R c, so 1."
              : (() => {
                  const [a, b, c] = A.flatMap((x) => A.flatMap((y) => A.map((z) => [x, y, z]))).find(
                    ([x, y, z]) => rule.holds(x, y) && rule.holds(y, z) && !rule.holds(x, z),
                  ) as number[];
                  return `Not transitive: ${a} R ${b} and ${b} R ${c} but not ${a} R ${c}.`;
                })()
          } The total is ${value}.`,
          hints: [
            "Test each property in turn, looking for a counterexample.",
            "Reflexive asks about the pairs (a, a).",
          ],
        },
      );
    },
  }),

  // Equivalence relations and their classes.
  quick({
    id: "dm.relations.classes",
    concept: "dm.equivalence-classes",
    slot: "rl-classes",
    seconds: 45,
    make(rng) {
      const k = rng.int(3, 7);
      const top = rng.int(12, 30);
      const r = rng.int(1, k);
      const kind = rng.pick(["size", "count"] as const);
      const members = Array.from({ length: top }, (_, i) => i + 1).filter((x) => x % k === r % k);
      const value = kind === "size" ? members.length : k;
      const item = number(
        `On $${upto(1, top)}$, $x \\sim y$ when $x$ and $y$ leave the same remainder on division by ${k}. ${kind === "size" ? `How many elements does the class $[${r}]$ have?` : "How many equivalence classes are there?"}`,
        value,
        {
          check:
            kind === "size"
              ? `len([x for x in range(1, ${top + 1}) if x % ${k} == ${r} % ${k}])`
              : `len({x % ${k} for x in range(1, ${top + 1})})`,
          explanation:
            kind === "size"
              ? `[${r}] is the numbers with the same remainder as ${r}: ${members.join(", ")}. That is ${value}.`
              : `There is one class for each remainder 0 to ${k - 1}, and each turns up among 1 to ${top}: ${k} classes.`,
          hints:
            kind === "size"
              ? ["Which numbers leave the same remainder as the one in the brackets?"]
              : ["How many remainders can division leave?"],
        },
      );
      return {
        ...item,
        wrong: mistakes(String(value), [
          String(Math.floor(top / k)),
          String(Math.ceil(top / k)),
          String(k - 1),
          String(top - k),
          String(value + 1),
        ]),
      };
    },
  }),
  quick({
    id: "dm.equivalence-classes.count",
    concept: "dm.equivalence-classes",
    slot: "rl-classes",
    seconds: 50,
    make(rng) {
      const label = rng.pick(LABELS);
      const k = rng.int(3, 12);
      const top = rng.int(10, 40);
      const values = Array.from({ length: top }, (_, i) => label.of(i + 1, k));
      const value = new Set(values).size;
      const item = number(
        `On $${upto(1, top)}$, $x \\sim y$ when $x$ and $y$ ${label.words(k)}. How many equivalence classes are there?`,
        value,
        {
          check: `len({${label.python(k)} for x in range(1, ${top + 1})})`,
          explanation: `There is one class for each value of ${label.say(k)} that occurs: ${[...new Set(values)].sort((p, q) => p - q).join(", ")}. That is ${counted(value, "class", "classes")}.`,
          hints: [
            "Two elements are in one class exactly when they give the same value.",
            "Count the different values.",
          ],
        },
      );
      return {
        ...item,
        wrong: mistakes(String(value), [
          String(k),
          String(top),
          String(value + 1),
          String(value - 1),
          String(Math.ceil(top / k)),
        ]),
      };
    },
  }),
  short({
    id: "dm.relations.equivalence",
    concept: "dm.equivalence-classes",
    slot: "rl-classes",
    seconds: 90,
    make(rng) {
      const count = rng.int(2, 4);
      const sizes = Array.from({ length: count }, () => rng.int(1, 5));
      const total = sizes.reduce((s, x) => s + x, 0);
      const kind = rng.pick(["pairs", "others"] as const);
      const value =
        kind === "pairs" ? sizes.reduce((s, x) => s + x * x, 0) : sizes.reduce((s, x) => s + x * (x - 1), 0);
      const labels = sizes.flatMap((size, i) => Array.from({ length: size }, () => i));
      return number(
        `An equivalence relation on a set of ${total} elements has ${count} classes, of sizes ${sizes.join(", ")}. How many ordered pairs $(a, b)$ ${kind === "pairs" ? "are in the relation" : "with $a \\ne b$ are in the relation"}?`,
        value,
        {
          check: `(lambda cls: sum(1 for a in range(${total}) for b in range(${total}) if cls[a] == cls[b]${kind === "pairs" ? "" : " and a != b"}))(${JSON.stringify(labels)})`,
          explanation: `a ∼ b exactly when a and b are in the same class. A class of k elements gives ${kind === "pairs" ? "k × k ordered pairs" : "k × (k − 1) ordered pairs of different elements"}: ${sizes.map((x) => (kind === "pairs" ? `${x * x}` : `${x * (x - 1)}`)).join(" + ")} = ${value}.`,
          hints: ["When are two elements related?", "Count the pairs inside each class, then add."],
        },
      );
    },
  }),

  // Partial orders.
  quick({
    id: "dm.partial-orders.cover",
    concept: "dm.partial-orders",
    slot: "po-hasse",
    seconds: 50,
    make(rng) {
      const n = rng.pick(RICH);
      const D = divisorsOf(n);
      const covers = D.flatMap((a) =>
        D.filter((b) => b !== a && b % a === 0 && !D.some((c) => c !== a && c !== b && c % a === 0 && b % c === 0)).map(
          (b) => [a, b],
        ),
      );
      const kind = rng.pick(["lines", "elements", "above-two"] as const);
      const value =
        kind === "lines" ? covers.length : kind === "elements" ? D.length : covers.filter(([a]) => a === 2).length;
      const asked =
        kind === "lines"
          ? "How many lines has its Hasse diagram?"
          : kind === "elements"
            ? "How many dots has its Hasse diagram?"
            : "In its Hasse diagram, how many lines go up from 2?";
      const item = number(`The divisors of ${n} are ordered by divisibility. ${asked}`, value, {
        check: `(lambda D: ${kind === "elements" ? "len(D)" : `sum(1 for a in D for b in D if ${kind === "above-two" ? "a == 2 and " : ""}a != b and b % a == 0 and not any(c not in (a, b) and c % a == 0 and b % c == 0 for c in D))`})([d for d in range(1, ${n + 1}) if ${n} % d == 0])`,
        explanation:
          kind === "elements"
            ? `One dot for each divisor: ${D.join(", ")}, ${D.length} in all.`
            : kind === "lines"
              ? `A line joins a to b when b is a prime times a and both divide ${n}: ${covers.map(([a, b]) => `${a}–${b}`).join(", ")}. That is ${counted(value, "line")}.`
              : `From 2, a line goes up to each divisor of ${n} that is 2 times a prime: ${
                  covers
                    .filter(([a]) => a === 2)
                    .map(([, b]) => b)
                    .join(", ") || "none"
                }. That is ${counted(value, "line")}.`,
        hints: ["List the divisors first.", "A line joins a to b when b is a times a single prime."],
      });
      const all = D.flatMap((a) => D.filter((b) => b !== a && b % a === 0)).length;
      return {
        ...item,
        wrong: mistakes(String(value), [
          String(all),
          String(D.length),
          String(covers.length),
          String(value + 1),
          String(value - 1),
        ]),
      };
    },
  }),
  quick({
    id: "dm.partial-orders.between",
    concept: "dm.partial-orders",
    slot: "po-hasse",
    seconds: 50,
    make(rng) {
      const n = rng.pick(RICH);
      const D = divisorsOf(n);
      const a = rng.pick(D.filter((d) => d < n));
      const b = rng.pick(D.filter((d) => d % a === 0 && d !== a));
      const value = D.filter((d) => d % a === 0 && b % d === 0).length;
      const item = number(
        `The divisors of ${n} are ordered by divisibility. How many divisors $d$ of ${n} have $${a} \\mid d$ and $d \\mid ${b}$, the two ends included?`,
        value,
        {
          check: `sum(1 for d in range(1, ${n + 1}) if ${n} % d == 0 and d % ${a} == 0 and ${b} % d == 0)`,
          explanation: `They are the multiples of ${a} that divide ${b}: ${D.filter((d) => d % a === 0 && b % d === 0).join(", ")}. That is ${value}.`,
          hints: [`Which multiples of ${a} divide ${b}?`, `They are ${a} times the divisors of ${b / a}.`],
        },
      );
      return {
        ...item,
        wrong: mistakes(String(value), [
          String(value - 2),
          String(value + 1),
          String(divisorsOf(b).length),
          String(b / a),
        ]),
      };
    },
  }),
  short({
    id: "dm.partial-orders.properties",
    concept: "dm.partial-orders",
    slot: "po-hasse",
    seconds: 120,
    make(rng) {
      const rule = rng.pick(ORDER_RULES);
      const A: number[] = rule.set.slice(0, rng.int(3, rule.set.length));
      const holds = rule.holds;
      const reflexive = A.every((a) => holds(a, a));
      const antisymmetric = A.every((a) => A.every((b) => a === b || !(holds(a, b) && holds(b, a))));
      const transitive = A.every((a) => A.every((b) => A.every((c) => !(holds(a, b) && holds(b, c)) || holds(a, c))));
      const value = (reflexive ? 4 : 0) + (antisymmetric ? 2 : 0) + (transitive ? 1 : 0);
      const set = `\\{${A.join(", ")}\\}`;
      return number(
        `On $${set}$, $a \\preceq b$ when $${rule.tex}$. Score 4 if it is reflexive, 2 if it is antisymmetric and 1 if it is transitive, and add them. What is the total?`,
        value,
        {
          check: `(lambda A: 4 * all(${rule.python.replace(/\bb\b/g, "a")} for a in A) + 2 * all(a == b or not ((${rule.python}) and (${rule.python.replace(/\ba\b/g, "t").replace(/\bb\b/g, "a").replace(/\bt\b/g, "b")})) for a in A for b in A) + all(not ((${rule.python}) and (${rule.python.replace(/\ba\b/g, "t").replace(/\bb\b/g, "c").replace(/\bt\b/g, "b")})) or (${rule.python.replace(/\bb\b/g, "c")}) for a in A for b in A for c in A))(${JSON.stringify(A)})`,
          explanation: `${reflexive ? "Reflexive, 4." : `Not reflexive: ${A.find((a) => !holds(a, a))} is not related to itself.`} ${
            antisymmetric
              ? "Antisymmetric, 2: no two different elements are each related to the other."
              : (() => {
                  const [a, b] = A.flatMap((x) => A.map((y) => [x, y])).find(
                    ([x, y]) => x !== y && holds(x, y) && holds(y, x),
                  ) as number[];
                  return `Not antisymmetric: ${a} ⪯ ${b} and ${b} ⪯ ${a}, but ${a} ≠ ${b}.`;
                })()
          } ${
            transitive
              ? "Transitive, 1."
              : (() => {
                  const [a, b, c] = A.flatMap((x) => A.flatMap((y) => A.map((z) => [x, y, z]))).find(
                    ([x, y, z]) => holds(x, y) && holds(y, z) && !holds(x, z),
                  ) as number[];
                  return `Not transitive: ${a} ⪯ ${b} and ${b} ⪯ ${c}, but not ${a} ⪯ ${c}.`;
                })()
          } The total is ${value}${value === 7 ? ", so it is a partial order" : ""}.`,
          hints: [
            "Test each property, looking for a counterexample.",
            "Antisymmetric asks about two different elements related both ways.",
          ],
        },
      );
    },
  }),
];

export const generators = generated(templates);

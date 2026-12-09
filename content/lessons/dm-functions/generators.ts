import "server-only";
import { mistakes } from "@/content/algebra";
import { number, quick, short } from "@/content/make";
import { generated, type Generator } from "@/engine/learn/items";

const PRODUCT = "__import__('itertools').product";

const falling = (n: number, m: number) => Array.from({ length: m }, (_, i) => n - i).reduce((p, x) => p * x, 1);
const binom = (n: number, k: number): number => (k < 0 || k > n ? 0 : k === 0 ? 1 : (binom(n - 1, k - 1) * n) / k);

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

/** A set of consecutive whole numbers in TeX: listed in full when short, with dots when long. */
const upto = (lo: number, hi: number) =>
  hi - lo >= 4
    ? `\\{${lo}, ${lo + 1}, \\dots, ${hi}\\}`
    : `\\{${Array.from({ length: hi - lo + 1 }, (_, i) => lo + i).join(", ")}\\}`;

const templates: Generator[] = [
  // Functions.
  quick({
    id: "dm.functions.count",
    concept: "dm.functions",
    slot: "fn-count",
    seconds: 45,
    make(rng) {
      const m = rng.int(2, 5);
      const n = rng.int(m, 7);
      const injective = rng.int(0, 1) === 1;
      const value = injective ? falling(n, m) : n ** m;
      const item = number(
        `How many ${injective ? "injective functions" : "functions"} are there from a set of ${m} elements to a set of ${n} elements?`,
        value,
        {
          check: injective
            ? `sum(1 for f in ${PRODUCT}(range(${n}), repeat=${m}) if len(set(f)) == ${m})`
            : `len(list(${PRODUCT}(range(${n}), repeat=${m})))`,
          explanation: injective
            ? `The images must all differ: ${Array.from({ length: m }, (_, i) => n - i).join(" × ")} = ${value}.`
            : `Each of the ${m} elements has ${n} possible images, so there are ${n}^${m} = ${value}.`,
          hints: [
            "Choose an image for each element in turn.",
            injective ? "Each image must differ from those before." : "The images may repeat.",
          ],
        },
      );
      return {
        ...item,
        wrong: mistakes(String(value), [
          String(m ** n),
          String(injective ? n ** m : falling(n, m)),
          String(binom(n, m)),
          String(m * n),
        ]),
      };
    },
  }),
  quick({
    id: "dm.functions.image",
    concept: "dm.functions",
    slot: "fn-kinds",
    seconds: 50,
    make(rng) {
      const k = rng.int(3, 7);
      const a = rng.int(1, k - 1);
      const b = rng.int(0, k - 1);
      const top = rng.int(5, 9);
      const images = Array.from({ length: top }, (_, i) => (a * (i + 1) + b) % k);
      const size = new Set(images).size;
      const kind = rng.pick(["image", "missed"] as const);
      const value = kind === "image" ? size : k - size;
      const item = number(
        `$f : ${upto(1, top)} \\to ${upto(0, k - 1)}$ is $f(x) = (${a === 1 ? "" : a}x${b === 0 ? "" : ` + ${b}`}) \\bmod ${k}$. How many elements of the codomain are ${kind === "image" ? "in the image" : "not in the image"}?`,
        value,
        {
          check: `${kind === "image" ? "" : `${k} - `}len({(${a} * x + ${b}) % ${k} for x in range(1, ${top + 1})})`,
          explanation: `The outputs for x = 1 to ${top} are ${images.join(", ")}, so the image is {${[...new Set(images)].sort((p, q) => p - q).join(", ")}}, ${size} of the ${k} elements of the codomain.`,
          hints: ["Work out the outputs one at a time.", "The image is the set of outputs."],
        },
      );
      return {
        ...item,
        wrong: mistakes(String(value), [
          String(kind === "image" ? k - size : size),
          String(top),
          String(k),
          String(value + 1),
        ]),
      };
    },
  }),
  short({
    id: "dm.functions.pigeonhole",
    concept: "dm.functions",
    slot: "fn-count",
    seconds: 75,
    make(rng) {
      const kind = rng.pick(["guarantee", "fullest"] as const);
      if (kind === "guarantee") {
        const boxes = rng.int(3, 12);
        const r = rng.int(2, 5);
        const thing = rng.pick([
          { many: "socks", box: "colours" },
          { many: "beads", box: "colours" },
          { many: "integers", box: "remainders" },
          { many: "marbles", box: "colours" },
        ]);
        const value = boxes * (r - 1) + 1;
        const boxWords =
          thing.box === "remainders"
            ? `the ${boxes} possible remainders on division by ${boxes}`
            : `${boxes} ${thing.box}, and plenty of each,`;
        return number(
          `With ${boxWords}, how many ${thing.many} must be taken to be certain that ${r} of them share ${thing.box === "remainders" ? "a remainder" : `one of the ${thing.box}`}?`,
          value,
          {
            check: `max(n for n in range(200) if -(-n // ${boxes}) < ${r}) + 1`,
            explanation: `${boxes * (r - 1)} could be ${r - 1} of each of the ${boxes}, with no ${r} alike. One more forces ${r} in some box: ${value}.`,
            hints: ["What is the most you could take with no box getting enough?", "Then add one."],
          },
        );
      }
      const items = rng.int(20, 90);
      const boxes = rng.int(3, 9);
      const value = Math.ceil(items / boxes);
      return number(
        `${items} letters go into ${boxes} pigeonholes, however they are shared out. What is the largest m such that some pigeonhole must hold at least m letters?`,
        value,
        {
          check: `-(-${items} // ${boxes})`,
          explanation: `If every pigeonhole held ${value - 1} or fewer, they would hold at most ${boxes * (value - 1)} < ${items}. So some holds at least ⌈${items}/${boxes}⌉ = ${value}, and sharing them out evenly shows no more is certain.`,
          hints: ["Share the letters out as evenly as possible.", "The answer is a division rounded up."],
        },
      );
    },
  }),
  short({
    id: "dm.functions.kinds",
    concept: "dm.functions",
    slot: "fn-count",
    seconds: 120,
    make(rng) {
      const kind = rng.pick(["onto", "not-injective", "fixed", "increasing"] as const);
      const m = rng.int(2, 5);
      const n = kind === "onto" ? rng.int(2, 3) : rng.int(Math.max(2, m), 6);
      const mm = kind === "onto" ? rng.int(n, 5) : m;
      let value: number;
      let words: string;
      let test: string;
      let why: string;
      if (kind === "onto") {
        value = n === 2 ? 2 ** mm - 2 : 3 ** mm - 3 * 2 ** mm + 3;
        words = `surjective functions from a set of ${mm} elements onto a set of ${n}`;
        test = `len(set(f)) == ${n}`;
        why =
          n === 2
            ? `All 2^${mm} = ${2 ** mm} functions, less the 2 that send everything to one element: ${value}.`
            : `By inclusion–exclusion on the elements missed: 3^${mm} − 3 × 2^${mm} + 3 × 1 = ${value}.`;
      } else if (kind === "not-injective") {
        value = n ** mm - falling(n, mm);
        words = `functions from a set of ${mm} elements to a set of ${n} that are not injective`;
        test = `len(set(f)) < ${mm}`;
        why = `All ${n}^${mm} = ${n ** mm} functions, less the ${falling(n, mm)} injective ones: ${value}.`;
      } else if (kind === "fixed") {
        value = n ** (mm - 1);
        words = `functions $f$ from $${upto(1, mm)}$ to $${upto(1, n)}$ with $f(1) = 1$`;
        test = "f[0] == 0";
        why = `f(1) is fixed, and ${mm === 2 ? "the other element" : `each of the other ${mm - 1} elements`} has ${n} choices: ${n}^${mm - 1} = ${value}.`;
      } else {
        value = binom(n, mm);
        words = `strictly increasing functions from $${upto(1, mm)}$ to $${upto(1, n)}$`;
        test = `all(f[i] < f[i + 1] for i in range(${mm - 1}))`;
        why = `A strictly increasing function is fixed by its set of ${mm} different values, which it takes in order: C(${n}, ${mm}) = ${value}.`;
      }
      return number(`How many ${words} are there?`, value, {
        check: `sum(1 for f in ${PRODUCT}(range(${n}), repeat=${mm}) if ${test})`,
        explanation: why,
        hints: [
          "Count all the functions first, or think what fixes one.",
          "Then take away, or choose, what the question asks.",
        ],
      });
    },
  }),

  // Relations.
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
    id: "dm.relations.classes",
    concept: "dm.relations",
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
  short({
    id: "dm.relations.equivalence",
    concept: "dm.relations",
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
];

export const generators = generated(templates);

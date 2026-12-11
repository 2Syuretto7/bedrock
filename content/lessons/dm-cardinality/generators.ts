import "server-only";
import { mistakes } from "@/content/algebra";
import { number, quick, short, word } from "@/content/make";
import { generated, type Generator } from "@/engine/learn/items";

/** The place of n in the listing 0, 1, −1, 2, −2, …, counting from 0. */
const integerPlace = (n: number) => (n > 0 ? 2 * n - 1 : -2 * n);

/** The integer at place k of the listing 0, 1, −1, 2, −2, …. */
const integerAt = (k: number) => (k % 2 === 1 ? (k + 1) / 2 : -k / 2);

const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));

/** The positive fractions in lowest terms, by p + q and then p, as pairs. */
const FRACTIONS: [number, number][] = [];
for (let s = 2; s <= 16; s++) for (let p = 1; p < s; p++) if (gcd(p, s - p) === 1) FRACTIONS.push([p, s - p]);

/** Rules for f(a) = {b : rule}, as TeX, Python and a test, for Cantor's set D. */
const CANTOR_RULES = [
  { tex: "a \\mid b", python: "b % a == 0", holds: (a: number, b: number) => b % a === 0 },
  { tex: "b < a", python: "b < a", holds: (a: number, b: number) => b < a },
  { tex: "b \\le a", python: "b <= a", holds: (a: number, b: number) => b <= a },
  {
    tex: "a + b \\text{ is a multiple of } 3",
    python: "(a + b) % 3 == 0",
    holds: (a: number, b: number) => (a + b) % 3 === 0,
  },
  {
    tex: "a + b \\text{ is a multiple of } 4",
    python: "(a + b) % 4 == 0",
    holds: (a: number, b: number) => (a + b) % 4 === 0,
  },
  {
    tex: "ab \\text{ is a multiple of } 3",
    python: "(a * b) % 3 == 0",
    holds: (a: number, b: number) => (a * b) % 3 === 0,
  },
  { tex: "b \\ge 2a - 3", python: "b >= 2 * a - 3", holds: (a: number, b: number) => b >= 2 * a - 3 },
  { tex: "b^2 > a + 4", python: "b * b > a + 4", holds: (a: number, b: number) => b * b > a + 4 },
  { tex: "|a - b| \\ge 2", python: "abs(a - b) >= 2", holds: (a: number, b: number) => Math.abs(a - b) >= 2 },
  { tex: "b \\mid a + 2", python: "(a + 2) % b == 0", holds: (a: number, b: number) => (a + 2) % b === 0 },
] as const;

/** A set of numbers in TeX. */
const set = (xs: number[]) => (xs.length === 0 ? "\\varnothing" : `\\{${xs.join(", ")}\\}`);

const templates: Generator[] = [
  // Same size, by bijections.
  quick({
    id: "dm.countable.integers",
    concept: "dm.countable",
    slot: "ca-listing",
    seconds: 45,
    make(rng) {
      const listing = "$\\mathbb{Z}$ is listed as $0, 1, -1, 2, -2, 3, -3, \\dots$, counting places from 0.";
      if (rng.int(0, 1) === 0) {
        const n = rng.pick([rng.int(4, 40), -rng.int(4, 40)]);
        const value = integerPlace(n);
        const item = number(`${listing} At which place is $${n}$?`, value, {
          check: `[0, *[x for k in range(1, 100) for x in (k, -k)]].index(${n})`,
          explanation: `Places 1 and 2 hold 1 and −1, places 3 and 4 hold 2 and −2, and so on: a positive n is at place 2n − 1 and −n at place 2n. So ${n} is at place ${value}.`,
          hints: ["Where are 1 and −1? Where are 2 and −2?", "Each k > 0 brings two places, k first and then −k."],
        });
        return {
          ...item,
          wrong: mistakes(String(value), [String(Math.abs(n)), String(value + 1), String(value - 1), String(2 * n)]),
        };
      }
      const k = rng.int(9, 79);
      const value = integerAt(k);
      const item = number(`${listing} Which integer is at place ${k}?`, value, {
        check: `[0, *[x for j in range(1, 100) for x in (j, -j)]][${k}]`,
        explanation: `A positive n is at place 2n − 1 and −n at place 2n. ${k} is ${k % 2 === 1 ? `odd, so it holds (${k} + 1)/2 = ${value}` : `even, so it holds −${k}/2 = ${value}`}.`,
        hints: ["Odd places hold the positive integers, even places the negative ones.", "Where is −n? Where is n?"],
      });
      return {
        ...item,
        wrong: mistakes(String(value), [
          String(-value),
          String(k),
          String(value + Math.sign(value)),
          String(Math.floor(k / 2)),
        ]),
      };
    },
  }),
  quick({
    id: "dm.countable.pair",
    concept: "dm.countable",
    slot: "ca-pairs",
    seconds: 50,
    make(rng) {
      const i = rng.int(0, 8);
      const j = rng.int(0, 8);
      const s = i + j;
      const before = (s * (s + 1)) / 2;
      const value = before + j;
      const item = number(
        `List $\\mathbb{N} \\times \\mathbb{N}$ by diagonals: $(0, 0), (1, 0), (0, 1), (2, 0), (1, 1), (0, 2), \\dots$, counting places from 0. At which place is $(${i}, ${j})$?`,
        value,
        {
          check: `[(s - j, j) for s in range(30) for j in range(s + 1)].index((${i}, ${j}))`,
          explanation: `(${i}, ${j}) is on the diagonal i + j = ${s}. The diagonals before it hold 1 + 2 + … + ${s} = ${before} pair${before === 1 ? "" : "s"}, and within its own it is at offset j = ${j}, so it is at place ${before} + ${j} = ${value}.`,
          hints: [
            "Which diagonal is it on, and how many pairs come before that diagonal?",
            "Within a diagonal the pairs go in order of j.",
          ],
        },
      );
      return {
        ...item,
        wrong: mistakes(String(value), [
          String(before + i),
          String(before),
          String(value + 1),
          String(((s + 1) * (s + 2)) / 2 + j),
        ]),
      };
    },
  }),
  short({
    id: "dm.countable.rationals",
    concept: "dm.countable",
    slot: "ca-pairs",
    seconds: 150,
    make(rng) {
      const choices = FRACTIONS.filter(([p, q]) => p + q >= 6 && p + q <= 12);
      const [p, q] = rng.pick(choices);
      const value = FRACTIONS.findIndex(([a, b]) => a === p && b === q) + 1;
      const earlier = FRACTIONS.filter(([a, b]) => a + b < p + q).length;
      return number(
        `The positive fractions $a/b$ in lowest terms are listed by $a + b$, and by $a$ when $a + b$ is the same: $\\tfrac11, \\tfrac12, \\tfrac21, \\tfrac13, \\tfrac31, \\dots$. Counting places from 1, at which place is $\\tfrac{${p}}{${q}}$?`,
        value,
        {
          check: `[(a, s - a) for s in range(2, 20) for a in range(1, s) if __import__('math').gcd(a, s - a) == 1].index((${p}, ${q})) + 1`,
          explanation: `The fractions with a + b below ${p + q}, in lowest terms, number ${earlier}. With a + b = ${p + q} the list runs ${FRACTIONS.filter(
            ([a, b]) => a + b === p + q && a <= p,
          )
            .map(([a, b]) => `${a}/${b}`)
            .join(", ")}, so ${p}/${q} is at place ${earlier} + ${value - earlier} = ${value}.`,
          hints: [
            `Count the fractions in lowest terms with each a + b below ${p + q}.`,
            "Leave out those such as 2/4 that are not in lowest terms.",
          ],
        },
      );
    },
  }),

  // The diagonal argument.
  quick({
    id: "dm.diagonal.flip",
    concept: "dm.diagonal",
    slot: "dg-sequences",
    seconds: 45,
    make(rng) {
      const n = rng.int(4, 6);
      const rows = Array.from({ length: n }, () => Array.from({ length: n }, () => rng.int(0, 1)));
      const diagonal = rows.map((row, k) => row[k]);
      const d = diagonal.map((bit) => 1 - bit).join("");
      const text = rows.map((row) => row.join(""));
      const item = word(
        `A list of 0–1 sequences begins ${text.map((row, k) => `$s_${k + 1} = ${row}\\dots$`).join(", ")}. The diagonal sequence $d$ has $d(k) = 1 - s_k(k)$. What are the first ${n} terms of $d$, written as a string such as ${"01".repeat(n).slice(0, n)}?`,
        d,
        {
          check: `''.join(str(1 - int(r[k])) for k, r in enumerate(${JSON.stringify(text)}))`,
          explanation: `The diagonal terms s₁(1), s₂(2), … are ${diagonal.join("")}. Flipping each gives ${d}, which differs from s_k at place k for every k.`,
          hints: ["Read the k-th term of the k-th sequence.", "Then flip each of those terms."],
        },
      );
      const flipAt = (k: number) => [...d].map((bit, i) => (i === k ? String(1 - Number(bit)) : bit)).join("");
      return {
        ...item,
        wrong: mistakes(d, [diagonal.join(""), text[0], flipAt(n - 1), flipAt(0), text[n - 1]]),
      };
    },
  }),
  quick({
    id: "dm.diagonal.cantor-set",
    concept: "dm.diagonal",
    slot: "dg-cantor",
    seconds: 50,
    make(rng) {
      const n = rng.int(4, 6);
      const A = Array.from({ length: n }, (_, i) => i + 1);
      const f = A.map(() => A.filter(() => rng.int(0, 1) === 1));
      const D = A.filter((a, i) => !f[i].includes(a));
      const value = D.reduce((x, y) => x + y, 0);
      const inOwn = A.filter((a, i) => f[i].includes(a)).reduce((x, y) => x + y, 0);
      const item = number(
        `On $A = ${set(A)}$, $f : A \\to \\mathcal{P}(A)$ has ${A.map((a, i) => `$f(${a}) = ${set(f[i])}$`).join(", ")}. What is the sum of the elements of $D = \\{a \\in A : a \\notin f(a)\\}$, or 0 if $D$ is empty?`,
        value,
        {
          check: `sum(a for a, s in zip(range(1, ${n + 1}), ${JSON.stringify(f)}) if a not in s)`,
          explanation: `D holds each a missing from its own f(a): ${D.length === 0 ? "none is, so D = ∅ and the sum is 0" : `D = {${D.join(", ")}}, with sum ${value}`}. It is none of the sets f(a), as Cantor's theorem says.`,
          hints: ["Test each a: is a in its own f(a)?", "D collects the a that are not."],
        },
      );
      return {
        ...item,
        wrong: mistakes(String(value), [
          String(inOwn),
          String(value + 1),
          String(D.length),
          String((n * (n + 1)) / 2),
          String(value + 2),
          String(value + 3),
        ]),
      };
    },
  }),
  short({
    id: "dm.diagonal.cantor-rule",
    concept: "dm.diagonal",
    slot: "dg-cantor",
    seconds: 90,
    make(rng) {
      const rule = rng.pick(CANTOR_RULES);
      const n = rng.int(6, 12);
      const A = Array.from({ length: n }, (_, i) => i + 1);
      const D = A.filter((a) => !rule.holds(a, a));
      const value = D.reduce((x, y) => x + y, 0);
      return number(
        `On $A = \\{1, 2, \\dots, ${n}\\}$, let $f(a) = \\{b \\in A : ${rule.tex}\\}$. What is the sum of the elements of $D = \\{a \\in A : a \\notin f(a)\\}$, or 0 if $D$ is empty?`,
        value,
        {
          check: `sum(a for a in range(1, ${n + 1}) if not (lambda a, b: ${rule.python})(a, a))`,
          explanation: `a ∉ f(a) exactly when the rule fails with b = a. ${D.length === 0 ? "It holds for every a, so D = ∅ and the sum is 0" : `It fails for ${D.join(", ")}, so D = {${D.join(", ")}} and the sum is ${value}`}.`,
          hints: ["Only b = a matters: put b = a in the rule.", "Collect the a for which the rule then fails."],
        },
      );
    },
  }),
];

/** Fresh questions for Sizes of infinite sets, made on demand from templates. */
export const generators = generated(templates);

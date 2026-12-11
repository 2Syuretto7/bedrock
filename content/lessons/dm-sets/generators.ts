import "server-only";
import { mistakes } from "@/content/algebra";
import { number, quick, short } from "@/content/make";
import { generated, type Generator } from "@/engine/learn/items";

const COMBS = "__import__('itertools').combinations";

/** Rules for a set given in set-builder form: the term as TeX and as Python, over n from lo to hi. */
const RULES = [
  { tex: "n^2", python: "n * n", of: (n: number) => n * n },
  { tex: "|n|", python: "abs(n)", of: (n: number) => Math.abs(n) },
  { tex: "n \\bmod 3", python: "n % 3", of: (n: number) => ((n % 3) + 3) % 3 },
  { tex: "n \\bmod 4", python: "n % 4", of: (n: number) => ((n % 4) + 4) % 4 },
  { tex: "n^2 - n", python: "n * n - n", of: (n: number) => n * n - n },
  { tex: "2n + 1", python: "2 * n + 1", of: (n: number) => 2 * n + 1 },
] as const;

const binom = (n: number, k: number): number => (k < 0 || k > n ? 0 : k === 0 ? 1 : (binom(n - 1, k - 1) * n) / k);

/** A set of consecutive whole numbers in TeX: listed in full when short, with dots when long. */
const upto = (lo: number, hi: number) =>
  hi - lo >= 4
    ? `\\{${lo}, ${lo + 1}, \\dots, ${hi}\\}`
    : `\\{${Array.from({ length: hi - lo + 1 }, (_, i) => lo + i).join(", ")}\\}`;

const PRODUCT = "__import__('itertools').product";
/** The power set of s as a list of frozensets, in Python, for the checks. */
const POWER = `(lambda s: [frozenset(c) for k in range(len(s) + 1) for c in ${COMBS}(list(s), k)])`;

/** How many positive whole numbers divide n. */
const divisors = (n: number) => Array.from({ length: n }, (_, i) => i + 1).filter((d) => n % d === 0).length;

const templates: Generator[] = [
  // Sets and subsets.
  quick({
    id: "dm.sets.builder",
    concept: "dm.sets",
    slot: "ds-notation",
    seconds: 50,
    make(rng) {
      const rule = rng.pick(RULES);
      const lo = -rng.int(1, 4);
      const hi = rng.int(2, 5);
      const values = Array.from({ length: hi - lo + 1 }, (_, i) => rule.of(lo + i));
      const size = new Set(values).size;
      const item = number(
        `How many elements does $\\{${rule.tex} : n \\in \\mathbb{Z},\\ ${lo} \\le n \\le ${hi}\\}$ have?`,
        size,
        {
          check: `len({${rule.python} for n in range(${lo}, ${hi + 1})})`,
          explanation: `There are ${values.length} values of n, giving ${values.join(", ")}. A set keeps each value once, so it has ${size} ${size === 1 ? "element" : "elements"}.`,
          hints: ["Work out the term for each n.", "Do repeated values count twice in a set?"],
        },
      );
      return {
        ...item,
        wrong: mistakes(String(size), [
          String(values.length),
          String(values.length - 1),
          String(size + 1),
          String(hi - lo),
        ]),
      };
    },
  }),
  quick({
    id: "dm.sets.rule",
    concept: "dm.sets",
    slot: "ds-notation",
    seconds: 45,
    make(rng) {
      const kind = rng.pick(["square", "divisor", "multiple", "abs"] as const);
      if (kind === "square") {
        const k = rng.int(10, 90);
        const s = Math.floor(Math.sqrt(k - 1));
        const value = 2 * s + 1;
        const item = number(`How many elements does $\\{x \\in \\mathbb{Z} : x^2 < ${k}\\}$ have?`, value, {
          check: `len([x for x in range(-${k}, ${k + 1}) if x * x < ${k}])`,
          explanation: `x² < ${k} holds for x from −${s} to ${s}, as ${s}² = ${s * s} and ${s + 1}² = ${(s + 1) * (s + 1)}. That is ${s} negative integers, 0 and ${s} positive ones: ${value}.`,
          hints: ["Which positive integers have a square small enough?", "Do negative integers and 0 count too?"],
        });
        return {
          ...item,
          wrong: mistakes(String(value), [String(s), String(2 * s), String(s + 1), String(2 * s + 2)]),
        };
      }
      if (kind === "divisor") {
        const n = rng.pick([12, 18, 20, 24, 28, 30, 36, 40, 42, 45, 48, 60, 72, 84, 90, 96, 100]);
        const value = divisors(n);
        const item = number(
          `How many elements does $\\{d \\in \\mathbb{Z} : d > 0 \\text{ and } d \\mid ${n}\\}$ have?`,
          value,
          {
            check: `len([d for d in range(1, ${n + 1}) if ${n} % d == 0])`,
            explanation: `Its elements are the positive divisors of ${n}: ${Array.from({ length: n }, (_, i) => i + 1)
              .filter((d) => n % d === 0)
              .join(", ")}. There are ${value}.`,
            hints: ["d ∣ n means d divides n.", "List the divisors in pairs, d and n ÷ d."],
          },
        );
        return {
          ...item,
          wrong: mistakes(String(value), [String(value - 2), String(value - 1), String(value + 1), String(value / 2)]),
        };
      }
      if (kind === "multiple") {
        const k = rng.int(3, 9);
        const lo = rng.int(1, 30);
        const hi = lo + rng.int(25, 70);
        const value = Math.floor(hi / k) - Math.floor((lo - 1) / k);
        const item = number(
          `How many elements does $\\{x \\in \\mathbb{Z} : ${lo} \\le x \\le ${hi} \\text{ and } ${k} \\mid x\\}$ have?`,
          value,
          {
            check: `len([x for x in range(${lo}, ${hi + 1}) if x % ${k} == 0])`,
            explanation: `The multiples of ${k} up to ${hi} number ⌊${hi}/${k}⌋ = ${Math.floor(hi / k)}, and those below ${lo} number ⌊${lo - 1}/${k}⌋ = ${Math.floor((lo - 1) / k)}, so ${Math.floor(hi / k)} − ${Math.floor((lo - 1) / k)} = ${value} lie between.`,
            hints: [`Count the multiples of ${k} up to ${hi}.`, `Take away those below ${lo}.`],
          },
        );
        return {
          ...item,
          wrong: mistakes(String(value), [String(value + 1), String(value - 1), String(Math.floor((hi - lo) / k))]),
        };
      }
      const c = rng.int(-9, 9);
      const r = rng.int(2, 9);
      const value = 2 * r + 1;
      const item = number(
        `How many elements does $\\{x \\in \\mathbb{Z} : |x ${c < 0 ? "+" : "-"} ${Math.abs(c)}| \\le ${r}\\}$ have?`,
        value,
        {
          check: `len([x for x in range(-40, 41) if abs(x - (${c})) <= ${r}])`,
          explanation: `The integers within ${r} of ${c < 0 ? `−${-c}` : c} run from ${c - r < 0 ? `−${r - c}` : c - r} to ${c + r < 0 ? `−${-(c + r)}` : c + r}: ${r} on each side and ${c < 0 ? `−${-c}` : c} itself, ${value} in all.`,
          hints: ["Which integers are at most that far from the centre?", "Count both sides and the centre."],
        },
      );
      return { ...item, wrong: mistakes(String(value), [String(2 * r), String(r + 1), String(2 * r + 2)]) };
    },
  }),
  short({
    id: "dm.sets.statements",
    concept: "dm.sets",
    slot: "ds-subsets",
    seconds: 100,
    make(rng) {
      const [a, b, c] = rng.shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 3);
      // A = {a, b, {c}}: the set {c} is an element, the number c is not.
      const tex = `A = \\{${a}, ${b}, \\{${c}\\}\\}`;
      const pool = [
        { tex: `${a} \\in A`, say: `${a} ∈ A`, python: `${a} in A`, truth: true },
        { tex: `${c} \\in A`, say: `${c} ∈ A`, python: `${c} in A`, truth: false },
        { tex: `\\{${c}\\} \\in A`, say: `{${c}} ∈ A`, python: `frozenset({${c}}) in A`, truth: true },
        { tex: `\\{${c}\\} \\subseteq A`, say: `{${c}} ⊆ A`, python: `{${c}} <= A`, truth: false },
        { tex: `\\{${a}\\} \\subseteq A`, say: `{${a}} ⊆ A`, python: `{${a}} <= A`, truth: true },
        { tex: `\\{${b}\\} \\in A`, say: `{${b}} ∈ A`, python: `frozenset({${b}}) in A`, truth: false },
        {
          tex: `\\{\\{${c}\\}\\} \\subseteq A`,
          say: `{{${c}}} ⊆ A`,
          python: `{frozenset({${c}})} <= A`,
          truth: true,
        },
        { tex: `\\{${a}, ${b}\\} \\subseteq A`, say: `{${a}, ${b}} ⊆ A`, python: `{${a}, ${b}} <= A`, truth: true },
        { tex: `\\varnothing \\in A`, say: "∅ ∈ A", python: `frozenset() in A`, truth: false },
        { tex: `\\varnothing \\subseteq A`, say: "∅ ⊆ A", python: `set() <= A`, truth: true },
      ];
      const chosen = rng.shuffle(pool).slice(0, 6);
      const value = chosen.filter((s) => s.truth).length;
      return number(`Let $${tex}$. How many of these are true? ${chosen.map((s) => `$${s.tex}$`).join(", ")}.`, value, {
        check: `(lambda A: sum([${chosen.map((s) => s.python).join(", ")}]))({${a}, ${b}, frozenset({${c}})})`,
        explanation: `A has three elements: ${a}, ${b} and the set {${c}}. ${chosen.map((s) => `${s.say} is ${s.truth ? "true" : "false"}`).join("; ")}. So ${value} are true.`,
        hints: [
          "List A's three elements exactly.",
          "∈ asks whether it is one of them; ⊆ asks whether each of its elements is.",
        ],
      });
    },
  }),

  // Operations on sets.
  quick({
    id: "dm.set-operations.two",
    concept: "dm.set-operations",
    slot: "so-count",
    seconds: 40,
    make(rng) {
      const both = rng.int(2, 9);
      const a = both + rng.int(2, 12);
      const b = both + rng.int(2, 12);
      const union = a + b - both;
      const kind = rng.pick(["union", "both"] as const);
      if (kind === "union") {
        const item = number(`$|A| = ${a}$, $|B| = ${b}$ and $|A \\cap B| = ${both}$. What is $|A \\cup B|$?`, union, {
          check: `${a} + ${b} - ${both}`,
          explanation: `|A| + |B| counts the ${both} shared elements twice, so take them off once: ${a} + ${b} − ${both} = ${union}.`,
          hints: ["Which elements does |A| + |B| count twice?"],
        });
        return {
          ...item,
          wrong: mistakes(String(union), [
            String(a + b),
            String(a + b + both),
            String(union - both),
            String(Math.max(a, b)),
          ]),
        };
      }
      const item = number(`$|A| = ${a}$, $|B| = ${b}$ and $|A \\cup B| = ${union}$. What is $|A \\cap B|$?`, both, {
        check: `${a} + ${b} - ${union}`,
        explanation: `|A ∪ B| = |A| + |B| − |A ∩ B|, so |A ∩ B| = ${a} + ${b} − ${union} = ${both}.`,
        hints: ["Write inclusion–exclusion and solve it for |A ∩ B|."],
      });
      return {
        ...item,
        wrong: mistakes(String(both), [
          String(union - a),
          String(union - b),
          String(a + b + union),
          String(Math.abs(a - b)),
        ]),
      };
    },
  }),
  quick({
    id: "dm.set-operations.multiples",
    concept: "dm.set-operations",
    slot: "so-count",
    seconds: 50,
    make(rng) {
      const [p, q] = rng.pick([
        [2, 3],
        [2, 5],
        [3, 4],
        [3, 5],
        [4, 6],
        [2, 7],
      ] as const);
      const top = rng.pick([20, 24, 30, 36, 40]);
      const U = Array.from({ length: top }, (_, i) => i + 1);
      const A = U.filter((x) => x % p === 0);
      const B = U.filter((x) => x % q === 0);
      const ops = {
        "A \\cup B": { python: "A | B", of: U.filter((x) => A.includes(x) || B.includes(x)) },
        "A \\cap B": { python: "A & B", of: U.filter((x) => A.includes(x) && B.includes(x)) },
        "A - B": { python: "A - B", of: U.filter((x) => A.includes(x) && !B.includes(x)) },
        "B - A": { python: "B - A", of: U.filter((x) => B.includes(x) && !A.includes(x)) },
        "(A \\cup B)^c": { python: "U - (A | B)", of: U.filter((x) => !A.includes(x) && !B.includes(x)) },
      } as const;
      const op = rng.pick(Object.keys(ops) as (keyof typeof ops)[]);
      const value = ops[op].of.length;
      const item = number(
        `In the universe $U = ${upto(1, top)}$, $A$ is the multiples of ${p} and $B$ the multiples of ${q}. How many elements does $${op}$ have?`,
        value,
        {
          check: `(lambda U: (lambda A, B: len(${ops[op].python}))({x for x in U if x % ${p} == 0}, {x for x in U if x % ${q} == 0}))(set(range(1, ${top + 1})))`,
          explanation: `|A| = ${A.length}, |B| = ${B.length}, and A ∩ B is the common multiples, ${ops["A \\cap B"].of.length} of them. ${
            {
              "A \\cup B": `So |A ∪ B| = ${A.length} + ${B.length} − ${ops["A \\cap B"].of.length} = ${value}.`,
              "A \\cap B": `So |A ∩ B| = ${value}.`,
              "A - B": `So |A − B| = ${A.length} − ${ops["A \\cap B"].of.length} = ${value}.`,
              "B - A": `So |B − A| = ${B.length} − ${ops["A \\cap B"].of.length} = ${value}.`,
              "(A \\cup B)^c": `So |A ∪ B| = ${A.length} + ${B.length} − ${ops["A \\cap B"].of.length} = ${top - value}, and its complement has ${top} − ${top - value} = ${value}.`,
            }[op]
          }`,
          hints: ["Count A, B and A ∩ B first.", "Which of the regions of a Venn diagram does the set cover?"],
        },
      );
      return {
        ...item,
        wrong: mistakes(
          String(value),
          (Object.keys(ops) as (keyof typeof ops)[])
            .filter((o) => o !== op)
            .map((o) => String(ops[o].of.length))
            .concat([String(A.length + B.length)]),
        ),
      };
    },
  }),
  short({
    id: "dm.set-operations.three",
    concept: "dm.set-operations",
    slot: "so-count",
    seconds: 150,
    make(rng) {
      const [p, q, r] = rng.pick([
        [2, 3, 5],
        [2, 3, 7],
        [2, 5, 7],
        [3, 4, 5],
        [3, 5, 7],
        [2, 5, 9],
      ] as const);
      const top = rng.pick([60, 70, 84, 90, 100, 105, 120]);
      const none = rng.int(0, 1) === 1;
      const div = (d: number) => Math.floor(top / d);
      const any = Array.from({ length: top }, (_, i) => i + 1).filter(
        (x) => x % p === 0 || x % q === 0 || x % r === 0,
      ).length;
      const value = none ? top - any : any;
      return number(
        `How many of the whole numbers from 1 to ${top} are divisible by ${none ? "none" : "at least one"} of ${p}, ${q} and ${r}?`,
        value,
        {
          check: `len([n for n in range(1, ${top + 1}) if ${none ? "not " : ""}(n % ${p} == 0 or n % ${q} == 0 or n % ${r} == 0)])`,
          explanation: `By inclusion–exclusion, ${div(p)} + ${div(q)} + ${div(r)} − ${div(p * q)} − ${div(p * r)} − ${div(q * r)} + ${div(p * q * r)} = ${any} are divisible by at least one${none ? `, so ${top} − ${any} = ${value} are divisible by none` : ""}. Being divisible by two of these numbers is being divisible by their product, as they share no factor.`,
          hints: [
            "Count the multiples of each, of each pair, and of all three.",
            none
              ? "Count those divisible by at least one, then take them from the total."
              : "Add the singles, take off the pairs, add back the three.",
          ],
        },
      );
    },
  }),

  // Products and power sets.
  quick({
    id: "dm.sets.subsets",
    concept: "dm.products-power-sets",
    slot: "ds-power",
    seconds: 45,
    make(rng) {
      const n = rng.int(3, 9);
      const kind = rng.pick(["all", "nonempty", "proper", "size", "at-most"] as const);
      const k = rng.int(2, n - 1);
      const list = "abcdefghi".slice(0, n).split("").join(", ");
      let atMost = 0;
      for (let j = 0; j <= k; j++) atMost += binom(n, j);
      const asked = {
        all: { words: "subsets", value: 2 ** n, test: "True" },
        nonempty: { words: "non-empty subsets", value: 2 ** n - 1, test: "len(s) > 0" },
        proper: { words: "proper subsets", value: 2 ** n - 1, test: `len(s) < ${n}` },
        size: { words: `subsets with exactly ${k} elements`, value: binom(n, k), test: `len(s) == ${k}` },
        "at-most": { words: `subsets with at most ${k} elements`, value: atMost, test: `len(s) <= ${k}` },
      }[kind];
      const item = number(`How many ${asked.words} does $\\{${list}\\}$ have?`, asked.value, {
        check: `sum(1 for k in range(${n + 1}) for s in ${COMBS}(range(${n}), k) if ${asked.test})`,
        explanation:
          kind === "size"
            ? `A subset of ${k} elements is a choice of ${k} of the ${n}, order not mattering: C(${n}, ${k}) = ${asked.value}.`
            : kind === "at-most"
              ? `Add the subsets of each size from 0 to ${k}: ${Array.from({ length: k + 1 }, (_, j) => `C(${n}, ${j})`).join(" + ")} = ${asked.value}.`
              : `Each of the ${n} elements is in or out, so there are 2^${n} = ${2 ** n} subsets${kind === "all" ? "" : kind === "nonempty" ? `, and all but the empty set are non-empty: ${asked.value}` : `, and all but the set itself are proper: ${asked.value}`}.`,
        hints: ["Decide about each element in turn.", "Which subsets does the question leave out?"],
      });
      return {
        ...item,
        wrong: mistakes(String(asked.value), [
          String(n * n),
          String(2 * n),
          String(kind === "all" ? 2 ** n - 1 : 2 ** n),
          String(2 ** (n - 1)),
          String(kind === "size" ? n * k : 2 ** n - 2),
        ]),
      };
    },
  }),
  quick({
    id: "dm.products-power-sets.size",
    concept: "dm.products-power-sets",
    slot: "pp-product",
    seconds: 45,
    make(rng) {
      const a = rng.int(2, 5);
      const b = rng.int(2, 4);
      const k = rng.int(2, 4);
      const A = `{${Array.from({ length: a }, (_, i) => i).join(", ")}}`;
      const B = `{${Array.from({ length: b }, (_, i) => 10 + i).join(", ")}}`;
      const kinds = {
        product: {
          tex: "A \\times B",
          value: a * b,
          python: `len(list(${PRODUCT}(A, B)))`,
          why: `Each of the ${a} elements of A pairs with each of the ${b} of B: ${a} × ${b} = ${a * b}.`,
          wrong: [a + b, 2 ** (a * b), a ** b],
        },
        power: {
          tex: `A^${k}`,
          value: a ** k,
          python: `len(list(${PRODUCT}(A, repeat=${k})))`,
          why: `Each of the ${k} places holds one of ${a} elements: ${a}^${k} = ${a ** k}.`,
          wrong: [a * k, k ** a, 2 ** a],
        },
        "power-of-product": {
          tex: "\\mathcal{P}(A \\times B)",
          value: 2 ** (a * b),
          python: `len(${POWER}(list(${PRODUCT}(A, B))))`,
          why: `A × B has ${a * b} elements, so it has 2^${a * b} = ${2 ** (a * b)} subsets.`,
          wrong: [2 ** (a + b), a * b, 2 ** a + 2 ** b],
        },
        "product-of-powers": {
          tex: "\\mathcal{P}(A) \\times \\mathcal{P}(B)",
          value: 2 ** (a + b),
          python: `len(list(${PRODUCT}(${POWER}(A), ${POWER}(B))))`,
          why: `𝒫(A) has 2^${a} = ${2 ** a} elements and 𝒫(B) has 2^${b} = ${2 ** b}, so the product has ${2 ** a} × ${2 ** b} = ${2 ** (a + b)}.`,
          wrong: [2 ** (a * b), 2 ** a + 2 ** b, 4 * a * b],
        },
        mixed: {
          tex: "A \\times \\mathcal{P}(B)",
          value: a * 2 ** b,
          python: `len(list(${PRODUCT}(A, ${POWER}(B))))`,
          why: `A has ${a} elements and 𝒫(B) has 2^${b} = ${2 ** b}, so the product has ${a} × ${2 ** b} = ${a * 2 ** b}.`,
          wrong: [2 ** (a * b), a + 2 ** b, 2 ** (a + b)],
        },
      } as const;
      const kind = rng.pick(Object.keys(kinds) as (keyof typeof kinds)[]);
      const asked = kinds[kind];
      const item = number(
        `$A = \\{${Array.from({ length: a }, (_, i) => i).join(", ")}\\}$ and $B = \\{${Array.from({ length: b }, (_, i) => 10 + i).join(", ")}\\}$. How many elements does $${asked.tex}$ have?`,
        asked.value,
        {
          check: `(lambda A, B: ${asked.python})(${A}, ${B})`,
          explanation: asked.why,
          hints: [
            "How many elements has each factor?",
            "A product multiplies sizes; a power set has 2 to the size of its set.",
          ],
        },
      );
      return { ...item, wrong: mistakes(String(asked.value), asked.wrong.map(String)) };
    },
  }),
  short({
    id: "dm.set-operations.pairs",
    concept: "dm.products-power-sets",
    slot: "pp-product",
    seconds: 90,
    make(rng) {
      const a = rng.int(3, 7);
      const b = rng.int(3, 7);
      const kind = rng.pick(["less", "sum-even", "equal"] as const);
      const pairs: [number, number][] = [];
      for (let x = 1; x <= a; x++) for (let y = 1; y <= b; y++) pairs.push([x, y]);
      const test = {
        less: { tex: "x < y", python: "x < y", holds: ([x, y]: [number, number]) => x < y },
        "sum-even": {
          tex: "x + y \\text{ even}",
          python: "(x + y) % 2 == 0",
          holds: ([x, y]: [number, number]) => (x + y) % 2 === 0,
        },
        equal: { tex: "x = y", python: "x == y", holds: ([x, y]: [number, number]) => x === y },
      }[kind];
      const value = pairs.filter(test.holds).length;
      const counts = Array.from(
        { length: a },
        (_, i) => pairs.filter(([x, y]) => x === i + 1 && test.holds([x, y])).length,
      );
      return number(
        `$A = ${upto(1, a)}$ and $B = ${upto(1, b)}$. How many pairs $(x, y) \\in A \\times B$ have $${test.tex}$?`,
        value,
        {
          check: `sum(1 for x in range(1, ${a + 1}) for y in range(1, ${b + 1}) if ${test.python})`,
          explanation: `A × B has ${a} × ${b} = ${a * b} pairs. Fixing x and counting the y in B that fit: ${counts.map((c, i) => `x = ${i + 1} gives ${c}`).join(", ")}, so ${counts.join(" + ")} = ${value}.`,
          hints: ["Fix x, and count the y in B that go with it.", "Then add over the values of x."],
        },
      );
    },
  }),
  short({
    id: "dm.sets.must",
    concept: "dm.products-power-sets",
    slot: "ds-power",
    seconds: 75,
    make(rng) {
      const n = rng.int(5, 8);
      const inside = rng.int(1, 2);
      const outside = rng.int(1, 2);
      const picked = rng.shuffle(Array.from({ length: n }, (_, i) => i + 1)).slice(0, inside + outside);
      const must = picked.slice(0, inside).sort((a, b) => a - b);
      const not = picked.slice(inside).sort((a, b) => a - b);
      const value = 2 ** (n - inside - outside);
      const words = (xs: number[]) => (xs.length === 1 ? `${xs[0]}` : `${xs[0]} and ${xs[1]}`);
      return number(
        `How many subsets of $${upto(1, n)}$ contain ${words(must)} but not ${not.length === 1 ? words(not) : `${not[0]} or ${not[1]}`}?`,
        value,
        {
          check: `sum(1 for k in range(${n + 1}) for s in ${COMBS}(range(1, ${n + 1}), k) if all(x in s for x in ${JSON.stringify(must)}) and not any(x in s for x in ${JSON.stringify(not)}))`,
          explanation: `${inside + outside} elements are already decided, in or out. Each of the other ${n - inside - outside} is in or out freely, so there are 2^${n - inside - outside} = ${value} subsets.`,
          hints: [
            "Which elements are already decided?",
            "How many are left to choose freely, and in how many ways each?",
          ],
        },
      );
    },
  }),
  short({
    id: "dm.sets.at-least",
    concept: "dm.products-power-sets",
    slot: "ds-power",
    seconds: 90,
    make(rng) {
      const n = rng.int(4, 10);
      const kind = rng.pick(["even", "odd", "big", "three"] as const);
      const limit = rng.int(2, n - 1);
      const test = {
        three: { words: "at least one multiple of 3", has: (x: number) => x % 3 === 0, python: "x % 3 == 0" },
        even: { words: "at least one even number", has: (x: number) => x % 2 === 0, python: "x % 2 == 0" },
        odd: { words: "at least one odd number", has: (x: number) => x % 2 === 1, python: "x % 2 == 1" },
        big: {
          words: `at least one number greater than ${limit}`,
          has: (x: number) => x > limit,
          python: `x > ${limit}`,
        },
      }[kind];
      const without = Array.from({ length: n }, (_, i) => i + 1).filter((x) => !test.has(x)).length;
      const value = 2 ** n - 2 ** without;
      return number(`How many subsets of $${upto(1, n)}$ contain ${test.words}?`, value, {
        check: `sum(1 for k in range(${n + 1}) for s in ${COMBS}(range(1, ${n + 1}), k) if any(${test.python} for x in s))`,
        explanation: `Count the opposite. The subsets with no such number are the subsets of the ${without} numbers left, 2^${without} = ${2 ** without} of them. So 2^${n} − 2^${without} = ${2 ** n} − ${2 ** without} = ${value}.`,
        hints: [
          "Count the subsets that have none, and take them away.",
          "A subset with none is a subset of which smaller set?",
        ],
      });
    },
  }),
];

export const generators = generated(templates);

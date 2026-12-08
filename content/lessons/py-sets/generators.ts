import "server-only";
import { mistakes } from "@/content/algebra";
import { number, output, program, quick, short, slow } from "@/content/make";
import { generated, type Generator } from "@/engine/learn/items";
import type { Rng } from "@/engine/review/random";
import { listText } from "@/lib/viz/collections";
import { strRepr } from "@/lib/viz/python";

const lines = (xs: string[]) => xs.join("\n") + "\n";

/** n different whole numbers from lo to hi, in a random order. */
function distinct(rng: Rng, n: number, lo: number, hi: number): number[] {
  const pool = Array.from({ length: hi - lo + 1 }, (_, i) => lo + i);
  return rng.shuffle(pool).slice(0, n);
}

const sortedNums = (xs: Iterable<number>) => [...new Set(xs)].sort((a, b) => a - b);
/** A set of numbers as code, in the order given. */
const setCode = (xs: number[]) => `{${xs.join(", ")}}`;

type Op = "|" | "&" | "-" | "^";
const OPS: Record<Op, { name: string; does: string; of: (a: number[], b: number[]) => number[] }> = {
  "|": { name: "union", does: "what is in either set", of: (a, b) => sortedNums([...a, ...b]) },
  "&": { name: "intersection", does: "what is in both", of: (a, b) => sortedNums(a.filter((x) => b.includes(x))) },
  "-": {
    name: "difference",
    does: "what is in a but not b",
    of: (a, b) => sortedNums(a.filter((x) => !b.includes(x))),
  },
  "^": {
    name: "symmetric difference",
    does: "what is in one set but not both",
    of: (a, b) => sortedNums([...a.filter((x) => !b.includes(x)), ...b.filter((x) => !a.includes(x))]),
  },
};

/** Two sets of whole numbers from 1 to 9 that share some members and not others. */
function twoSets(rng: Rng): [number[], number[]] {
  const pool = distinct(rng, rng.int(5, 7), 1, 9);
  const shared = rng.int(1, 2);
  const onlyA = rng.int(1, pool.length - shared - 1);
  const a = rng.shuffle(pool.slice(0, shared + onlyA));
  const b = rng.shuffle([...pool.slice(0, shared), ...pool.slice(shared + onlyA)]);
  return [a, b];
}

/** Values that are equal in pairs or threes across types, as code with the number each equals. */
const EQUALS: [string, number][] = [
  ["1", 1],
  ["1.0", 1],
  ["True", 1],
  ["0", 0],
  ["0.0", 0],
  ["False", 0],
  ["2", 2],
  ["2.0", 2],
  ["3", 3],
  ["-0.0", 0],
];

/** Values to add to a set, with whether each can be hashed and the type Python names when it cannot. */
const MEMBERS: { code: string; hashable: boolean }[] = [
  { code: "(1, 2)", hashable: true },
  { code: '"ab"', hashable: true },
  { code: "3.5", hashable: true },
  { code: "None", hashable: true },
  { code: '("x", 0)', hashable: true },
  { code: "((1, 2), 3)", hashable: true },
  { code: "True", hashable: true },
  { code: "[1, 2]", hashable: false },
  { code: "{1: 2}", hashable: false },
  { code: "{1, 2}", hashable: false },
  { code: "(1, [2])", hashable: false },
  { code: '["ab"]', hashable: false },
];

const WORDS = ["oak", "elm", "ash", "fir", "yew", "pine", "teak", "palm", "lime", "bay"];

const templates: Generator[] = [
  // Sets.
  quick({
    id: "py.sets.ops",
    concept: "py.sets",
    slot: "se-ops",
    seconds: 45,
    make(rng) {
      const [a, b] = twoSets(rng);
      const op = rng.pick(["|", "&", "-", "^"] as const);
      const result = OPS[op].of(a, b);
      const right = listText(result);
      const item = output(lines([`a = ${setCode(a)}`, `b = ${setCode(b)}`, `print(sorted(a ${op} b))`]), right, {
        explanation: `a ${op} b, the ${OPS[op].name}, holds ${OPS[op].does}: ${right}. sorted gives it as a list in order.`,
        hints: ["Which members do the two sets share?", `What does ${op} keep?`],
      });
      const others = (["|", "&", "-", "^"] as const).filter((o) => o !== op).map((o) => listText(OPS[o].of(a, b)));
      return {
        ...item,
        wrong: mistakes(right, [...others, listText(OPS["-"].of(b, a)), listText([...a, ...b].sort((x, y) => x - y))]),
      };
    },
  }),
  quick({
    id: "py.sets.len",
    concept: "py.sets",
    slot: "se-sets",
    seconds: 35,
    make(rng) {
      const values = distinct(rng, rng.int(3, 5), 0, 20);
      const xs = rng.shuffle([...values, ...rng.shuffle(values).slice(0, rng.int(1, 3)), rng.pick(values)]);
      const once = values.filter((v) => xs.filter((x) => x === v).length === 1).length;
      const right = `${xs.length} ${values.length}`;
      const item = output(lines([`xs = ${listText(xs)}`, "print(len(xs), len(set(xs)))"]), right, {
        explanation: `The list has ${xs.length} items, but only ${values.length} different values, and the set keeps each value once.`,
        hints: ["How many items does the list hold?", "How many different values?"],
      });
      return {
        ...item,
        wrong: mistakes(right, [
          `${xs.length} ${xs.length}`,
          `${xs.length} ${once}`,
          `${values.length} ${values.length}`,
          `${xs.length} ${values.length - 1}`,
        ]),
      };
    },
  }),
  short({
    id: "py.sets.compare",
    concept: "py.sets",
    slot: "se-ops",
    seconds: 75,
    make(rng) {
      const base = distinct(rng, 5, 1, 12);
      const a = rng.shuffle(base.slice(0, rng.int(2, 3)));
      const b = rng.shuffle(base.slice(0, 4));
      const c = rng.shuffle([...a, base[4]]);
      const tests = rng
        .shuffle<[string, boolean]>([
          ["a <= b", a.every((x) => b.includes(x))],
          ["a < b", a.every((x) => b.includes(x)) && b.length > a.length],
          ["b <= a", b.every((x) => a.includes(x))],
          ["c <= b", c.every((x) => b.includes(x))],
          ["a < c", a.every((x) => c.includes(x)) && c.length > a.length],
          ["b < b", false],
          ["a <= a", true],
        ])
        .slice(0, 4);
      const total = tests.reduce((s, [, t], i) => s + (t ? 2 ** (tests.length - 1 - i) : 0), 0);
      return number(
        "Each test that is True adds its number to `n`. What number does `n` hold after this runs?",
        total,
        {
          code: lines([
            `a = ${setCode(a)}`,
            `b = ${setCode(b)}`,
            `c = ${setCode(c)}`,
            "n = 0",
            ...tests.flatMap(([t], i) => [`if ${t}:`, `    n = n + ${2 ** (tests.length - 1 - i)}`]),
          ]),
          run: { value: "n" },
          explanation: `${tests.map(([t, v]) => `${t} is ${v ? "True" : "False"}`).join("; ")}. So n = ${total}. x <= y asks whether every member of x is in y, and x < y asks that and that y has more besides.`,
          hints: [
            "For each test, is every member of the left set in the right one?",
            "< also needs the right set to have something more.",
          ],
        },
      );
    },
  }),
  slow({
    id: "py.sets.write",
    concept: "py.sets",
    slot: "se-write",
    make(rng) {
      const want = rng.shuffle(WORDS).slice(0, 4);
      const have = rng.shuffle([
        ...want.slice(0, rng.int(1, 3)),
        ...rng.shuffle(WORDS.filter((w) => !want.includes(w))).slice(0, 2),
      ]);
      const missing = [...new Set(want.filter((w) => !have.includes(w)))].sort();
      const extra = [...new Set(have.filter((w) => !want.includes(w)))].sort();
      const spec = rng.pick([
        {
          name: "missing",
          params: "needed, got",
          ask: "returns a sorted list of the different items of the list `needed` that are not in the list `got`",
          printed: listText(missing),
          tests: `expect_equal(missing(["a", "b", "c"], ["b"]), ["a", "c"])\n    expect_equal(missing(["a", "a"], []), ["a"])\n    expect_equal(missing([], ["x"]), [])`,
          body: "return sorted(set(needed) - set(got))",
          start: "return []",
        },
        {
          name: "unexpected",
          params: "needed, got",
          ask: "returns a sorted list of the different items of the list `got` that are not in the list `needed`",
          printed: listText(extra),
          tests: `expect_equal(unexpected(["a"], ["b", "a", "c", "b"]), ["b", "c"])\n    expect_equal(unexpected(["a"], ["a"]), [])\n    expect_equal(unexpected([], []), [])`,
          body: "return sorted(set(got) - set(needed))",
          start: "return got",
        },
        {
          name: "complete",
          params: "needed, got",
          ask: "returns True when every item of the list `needed` is in the list `got`, and False otherwise",
          printed: String(missing.length === 0 ? "True" : "False"),
          tests: `expect_equal(complete(["a", "b"], ["b", "a", "c"]), True)\n    expect_equal(complete(["a", "b"], ["a"]), False)\n    expect_equal(complete([], []), True)`,
          body: "return set(needed) <= set(got)",
          start: "return False",
        },
      ]);
      const call = `${spec.name}(${listText(want)}, ${listText(have)})`;
      return program(
        `Define \`${spec.name}(${spec.params})\` that ${spec.ask}. Use sets. Then print \`${call}\`.`,
        {
          fileName: `${spec.name}.py`,
          starterCode: `def ${spec.name}(${spec.params}):\n    ${spec.start}\n`,
          tests: `def test_examples():\n    ${spec.tests}\n\n\ndef test_program():\n    expect_equal(output(), ${strRepr(spec.printed + "\n")})\n`,
        },
        `def ${spec.name}(${spec.params}):\n    ${spec.body}\n\n\nprint(${call})\n`,
        ["Make a set of each list.", "Which of |, &, - and <= asks the question you need?"],
      );
    },
  }),

  // Hashing.
  quick({
    id: "py.hashing.equal",
    concept: "py.hashing",
    slot: "hs-hashable",
    seconds: 40,
    make(rng) {
      const picked = rng.shuffle(EQUALS).slice(0, rng.int(4, 6));
      const right = String(new Set(picked.map(([, v]) => v)).size);
      const item = output(lines([`s = {${picked.map(([c]) => c).join(", ")}}`, "print(len(s))"]), right, {
        explanation: `Equal values are one member, even of different types, as 1 == 1.0 == True and 0 == 0.0 == False. These ${picked.length} values are equal to ${right} different numbers, ${[...new Set(picked.map(([, v]) => v))].join(", ")}, so the set has ${right} ${right === "1" ? "member" : "members"}.`,
        hints: ["Which of the values are equal to one another?", "Is 1 == True? Is 0 == 0.0?"],
      });
      const types = new Set(
        picked.map(([c]) => (c.includes(".") ? "float" : c === "True" || c === "False" ? "bool" : "int")),
      ).size;
      return {
        ...item,
        wrong: mistakes(right, [
          String(picked.length),
          String(types),
          String(Number(right) + 1),
          String(picked.length - 1),
        ]),
      };
    },
  }),
  quick({
    id: "py.hashing.which-line",
    concept: "py.hashing",
    slot: "hs-hashable",
    seconds: 40,
    make(rng) {
      const good = rng.shuffle(MEMBERS.filter((m) => m.hashable)).slice(0, 3);
      const bad = rng.pick(MEMBERS.filter((m) => !m.hashable));
      const at = rng.int(0, 3);
      const added = [...good.slice(0, at), bad, ...good.slice(at)];
      const kind = rng.pick(["set", "dict"] as const);
      const code = [
        kind === "set" ? "s = set()" : "d = {}",
        ...added.map((m, i) => (kind === "set" ? `s.add(${m.code})` : `d[${m.code}] = ${i}`)),
      ];
      const line = at + 2;
      const item = number("This program stops with a TypeError. On which line?", line, {
        code: lines(code),
        run: "line",
        explanation: `${bad.code} ${bad.code.startsWith("(") ? "is a tuple holding a list, and a tuple is hashable only when everything in it is" : "can change, so it cannot be hashed"}. It is added on line ${line}, and the values before it are all hashable.`,
        hints: ["Which value could change after it was added?", "A tuple is hashable only when everything in it is."],
      });
      return {
        ...item,
        wrong: mistakes(String(line), [1, 2, 3, 4, 5].filter((n) => n !== line).map(String)),
      };
    },
  }),
  short({
    id: "py.hashing.compares",
    concept: "py.hashing",
    slot: "hs-lookup",
    seconds: 75,
    make(rng) {
      const xs = distinct(rng, rng.int(5, 7), 1, 30);
      const present = rng.pick(xs);
      const absent = rng.pick(Array.from({ length: 30 }, (_, i) => i + 1).filter((v) => !xs.includes(v)));
      const looks = rng.shuffle([present, absent]);
      const cost = (x: number) => (xs.includes(x) ? xs.indexOf(x) + 1 : xs.length);
      const total = cost(looks[0]) + cost(looks[1]);
      return number(
        "`x in xs` for a list compares `x` with the items from the start until one is equal. How many comparisons do the two `in` tests make altogether?",
        total,
        {
          code: lines([`xs = ${listText(xs)}`, `for x in ${listText(looks)}:`, "    print(x in xs)"]),
          run: { value: `sum(next((i + 1 for i, y in enumerate(xs) if y == x), len(xs)) for x in ${listText(looks)})` },
          explanation: `${present} is item ${xs.indexOf(present) + 1}, so it takes ${cost(present)} ${cost(present) === 1 ? "comparison" : "comparisons"}; ${absent} is not there, so it is compared with all ${xs.length}. Altogether ${total}. A set would look in one slot for each.`,
          hints: ["Where in the list is each value?", "A value that is not there is compared with every item."],
        },
      );
    },
  }),
  slow({
    id: "py.hashing.write",
    concept: "py.hashing",
    slot: "se-write",
    make(rng) {
      const xs = Array.from({ length: 7 }, () => rng.int(1, 6));
      const seen = new Set<number>();
      const firsts: number[] = [];
      for (const x of xs) {
        if (seen.has(x)) continue;
        seen.add(x);
        firsts.push(x);
      }
      const pairs: [number, number][] = Array.from(
        { length: 5 },
        () => [rng.int(0, 2), rng.int(0, 2)] as [number, number],
      );
      const counted = new Map<string, number>();
      for (const [r, c] of pairs) counted.set(`${r},${c}`, (counted.get(`${r},${c}`) ?? 0) + 1);
      const best = Math.max(...counted.values());
      const spec = rng.pick([
        {
          name: "dedupe",
          params: "xs",
          ask: "returns a new list of the items of `xs` with every repeat left out, each value kept where it first came. Keep a set of the values met so far",
          call: `dedupe(${listText(xs)})`,
          printed: listText(firsts),
          tests: `expect_equal(dedupe([3, 1, 3, 2, 1]), [3, 1, 2])\n    expect_equal(dedupe([]), [])\n    expect_equal(dedupe(["b", "a", "b"]), ["b", "a"])`,
          body: "met = set()\n    out = []\n    for value in xs:\n        if value not in met:\n            met.add(value)\n            out.append(value)\n    return out",
          start: "return xs",
        },
        {
          name: "busiest",
          params: "cells",
          ask: "takes a list of (row, column) tuples and returns how many times the commonest one comes, or 0 for an empty list. Count them in a dictionary keyed by the tuples",
          call: `busiest(${`[${pairs.map(([r, c]) => `(${r}, ${c})`).join(", ")}]`})`,
          printed: String(best),
          tests: `expect_equal(busiest([(0, 1), (2, 2), (0, 1)]), 2)\n    expect_equal(busiest([(5, 5)]), 1)\n    expect_equal(busiest([]), 0)`,
          body: "counts = {}\n    for cell in cells:\n        counts[cell] = counts.get(cell, 0) + 1\n    return max(counts.values(), default=0)",
          start: "return 0",
        },
      ]);
      return program(
        `Define \`${spec.name}(${spec.params})\` that ${spec.ask}. Then print \`${spec.call}\`.`,
        {
          fileName: `${spec.name}.py`,
          starterCode: `def ${spec.name}(${spec.params}):\n    ${spec.start}\n`,
          tests: `def test_examples():\n    ${spec.tests}\n\n\ndef test_program():\n    expect_equal(output(), ${strRepr(spec.printed + "\n")})\n`,
        },
        `def ${spec.name}(${spec.params}):\n    ${spec.body}\n\n\nprint(${spec.call})\n`,
        [
          "Start with an empty set or dictionary before the loop.",
          "A tuple is hashable, so it can be a dictionary key or a set member; a list cannot.",
        ],
      );
    },
  }),
];

export const generators = generated(templates);

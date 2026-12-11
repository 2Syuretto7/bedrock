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

/** Counts of a string's characters, or a list's items, in the order each was first seen, as a Counter keeps them. */
function countsOf<T>(xs: Iterable<T>): [T, number][] {
  const counts = new Map<T, number>();
  for (const x of xs) counts.set(x, (counts.get(x) ?? 0) + 1);
  return [...counts.entries()];
}

/** Commonest first, equal counts in the order first seen: as most_common and a Counter's repr order them. */
const commonest = <T>(pairs: [T, number][]) => [...pairs].sort((a, b) => b[1] - a[1]);

/** A Counter as Python prints it. */
const counterRepr = (pairs: [string, number][]) =>
  pairs.length === 0
    ? "Counter()"
    : `Counter({${commonest(pairs)
        .map(([k, n]) => `${strRepr(k)}: ${n}`)
        .join(", ")}})`;

/** most_common's pairs as Python prints them. */
const pairsRepr = (pairs: [string, number][]) => `[${pairs.map(([k, n]) => `(${strRepr(k)}, ${n})`).join(", ")}]`;

type CounterOp = "+" | "-" | "&" | "|";
/**
 * Two counters combined as collections.Counter does it: key by key through
 * the first, then the keys only the second has, keeping counts above 0.
 */
function combineCounts(a: [string, number][], op: CounterOp, b: [string, number][]): [string, number][] {
  const other = new Map(b);
  const mine = new Map(a);
  const of = (x: number, y: number) =>
    op === "+" ? x + y : op === "-" ? x - y : op === "&" ? Math.min(x, y) : Math.max(x, y);
  const out: [string, number][] = [];
  for (const [k, n] of a) {
    const v = of(n, other.get(k) ?? 0);
    if (v > 0) out.push([k, v]);
  }
  if (op === "+" || op === "|") for (const [k, n] of b) if (!mine.has(k) && n > 0) out.push([k, n]);
  return out;
}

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
  // Counter and defaultdict.
  quick({
    id: "py.counters.most-common",
    concept: "py.counters",
    slot: "ct-count",
    seconds: 50,
    make(rng) {
      const letters = rng.shuffle(["a", "e", "r", "s", "t", "n", "o"]).slice(0, rng.int(3, 4));
      const text = Array.from({ length: rng.int(7, 10) }, () => rng.pick(letters)).join("");
      const k = rng.int(1, 2);
      const order = countsOf(text);
      const ranked = commonest(order);
      const right = pairsRepr(ranked.slice(0, k));
      const alphabetical = [...order].sort((p, q) => q[1] - p[1] || (p[0] < q[0] ? -1 : 1));
      const item = output(
        lines(["from collections import Counter", "", `print(Counter(${strRepr(text)}).most_common(${k}))`]),
        right,
        {
          explanation: `The counts are ${order.map(([c, n]) => `${c} ${n}`).join(", ")}, in the order each letter first comes. most_common(${k}) gives the ${k === 1 ? "commonest" : `${k} commonest`} as (letter, count) pairs, commonest first, and equal counts in the order first seen: ${right}.`,
          hints: ["Count each letter.", "Among equal counts, which letter came first in the string?"],
        },
      );
      return {
        ...item,
        wrong: mistakes(right, [
          pairsRepr(alphabetical.slice(0, k)),
          pairsRepr(ranked.slice(0, k + 1)),
          `[${ranked
            .slice(0, k)
            .map(([c]) => strRepr(c))
            .join(", ")}]`,
          pairsRepr([...ranked].reverse().slice(0, k)),
          pairsRepr(order.slice(0, k)),
        ]),
      };
    },
  }),
  quick({
    id: "py.counters.combine",
    concept: "py.counters",
    slot: "ct-count",
    seconds: 55,
    make(rng) {
      const names = rng.shuffle(["pens", "cups", "ink", "tape", "pins"]);
      const a: [string, number][] = names.slice(0, 3).map((k) => [k, rng.int(1, 4)]);
      const b: [string, number][] = rng
        .shuffle([...names.slice(1, 3), names[3]])
        .slice(0, 2)
        .map((k) => [k, rng.int(1, 4)]);
      const op = rng.pick(["+", "-", "&", "|"] as const);
      const right = counterRepr(combineCounts(a, op, b));
      const does = {
        "+": "adds the counts key by key",
        "-": "subtracts the counts key by key and keeps only those above 0",
        "&": "keeps the smaller count of each key, and only keys above 0",
        "|": "keeps the larger count of each key",
      }[op];
      const kw = (pairs: [string, number][]) => pairs.map(([k, n]) => `${k}=${n}`).join(", ");
      const item = output(
        lines([
          "from collections import Counter",
          "",
          `a = Counter(${kw(a)})`,
          `b = Counter(${kw(b)})`,
          `print(a ${op} b)`,
        ]),
        right,
        {
          explanation: `${op} ${does}, and a Counter prints its keys commonest first: ${right}.`,
          hints: ["Work key by key, a key missing from one counter counting 0 there.", "Which counts survive?"],
        },
      );
      const plain = (o: CounterOp) => {
        const keys = [...new Set([...a.map(([k]) => k), ...b.map(([k]) => k)])];
        const am = new Map(a);
        const bm = new Map(b);
        const of = (x: number, y: number) =>
          o === "+" ? x + y : o === "-" ? x - y : o === "&" ? Math.min(x, y) : Math.max(x, y);
        return keys.map((k) => [k, of(am.get(k) ?? 0, bm.get(k) ?? 0)] as [string, number]);
      };
      const keepAll = (pairs: [string, number][]) =>
        `Counter({${commonest(pairs)
          .map(([k, n]) => `${strRepr(k)}: ${n}`)
          .join(", ")}})`;
      return {
        ...item,
        wrong: mistakes(right, [
          keepAll(plain(op)),
          counterRepr(combineCounts(a, op === "-" ? "+" : op === "+" ? "-" : op === "&" ? "|" : "&", b)),
          counterRepr(combineCounts(b, op, a)),
          keepAll(a),
        ]),
      };
    },
  }),
  short({
    id: "py.counters.reads",
    concept: "py.counters",
    slot: "ct-group",
    seconds: 90,
    make(rng) {
      const xs = Array.from({ length: rng.int(5, 7) }, () => rng.int(1, 8));
      const step = rng.int(1, 2);
      const asked = rng.pick(["len", "sum"] as const);
      const seen = new Map<number, number>();
      const read = (k: number) => {
        if (!seen.has(k)) seen.set(k, 0);
        return seen.get(k)!;
      };
      for (const x of xs) if (read(x + step) === 0) seen.set(x, read(x) + 1);
      const value = asked === "len" ? seen.size : [...seen.values()].reduce((p, q) => p + q, 0);
      return number("What number does `n` hold after this runs?", value, {
        code: lines([
          "from collections import defaultdict",
          "",
          "seen = defaultdict(int)",
          `for x in ${listText(xs)}:`,
          `    if seen[x + ${step}] == 0:`,
          "        seen[x] += 1",
          `n = ${asked === "len" ? "len(seen)" : "sum(seen.values())"}`,
        ]),
        run: { value: "n" },
        explanation:
          asked === "len"
            ? `Reading seen[x + ${step}] adds that key with 0 whenever it is missing, as well as seen[x] += 1 adding x. The keys at the end are ${[...seen.keys()].join(", ")}: ${value} of them.`
            : `seen[x] goes up by 1 only when seen[x + ${step}] is still 0 at that moment. Following the loop, the counts at the end are ${[...seen.entries()].map(([k, n]) => `${k}: ${n}`).join(", ")}, which sum to ${value}.`,
        hints: ["Reading a missing key of a defaultdict adds it.", "Follow seen item by item."],
      });
    },
  }),
  slow({
    id: "py.counters.write",
    concept: "py.counters",
    slot: "se-write",
    make(rng) {
      const pool = ["asha", "ravi", "meena", "kabir", "zoya", "dev", "anil", "rohan"];
      const names = Array.from({ length: 7 }, () => rng.pick(pool.slice(0, 5)));
      const words = rng.shuffle(["apple", "avocado", "banana", "blueberry", "cherry", "apricot", "beet"]).slice(0, 5);
      const groups = new Map<string, string[]>();
      for (const w of words) groups.set(w[0], [...(groups.get(w[0]) ?? []), w]);
      const twice = [...new Set(names)].filter((n) => names.filter((m) => m === n).length > 1).sort();
      const have = rng.pick(["ban", "nab", "aabn", "bnnaa"]);
      const short = combineCounts(countsOf("banana"), "-", countsOf(have)).reduce((p, [, n]) => p + n, 0);
      const spec = rng.pick([
        {
          name: "group_by_first",
          params: "words",
          ask: "returns a dictionary from each first letter to the list of the words that start with it, in the order they came. Use a defaultdict, and return it as a plain dict",
          call: `group_by_first(${listText(words)})`,
          printed: `{${[...groups.entries()].map(([k, ws]) => `${strRepr(k)}: ${listText(ws)}`).join(", ")}}`,
          tests: `expect_equal(group_by_first(["ab", "b", "ac"]), {"a": ["ab", "ac"], "b": ["b"]})\n    expect_equal(group_by_first([]), {})\n    expect_equal(type(group_by_first(["x"])), dict)`,
          body: "groups = defaultdict(list)\n    for word in words:\n        groups[word[0]].append(word)\n    return dict(groups)",
          start: "return {}",
        },
        {
          name: "repeated",
          params: "names",
          ask: "returns a sorted list of the names that come more than once in the list `names`. Count them with a Counter",
          call: `repeated(${listText(names)})`,
          printed: listText(twice),
          tests: `expect_equal(repeated(["b", "a", "b", "c", "a", "b"]), ["a", "b"])\n    expect_equal(repeated(["x"]), [])\n    expect_equal(repeated([]), [])`,
          body: "counts = Counter(names)\n    return sorted(name for name, n in counts.items() if n > 1)",
          start: "return []",
        },
        {
          name: "missing_letters",
          params: "word, letters",
          ask: "returns how many more letters are needed to spell `word` from the letters in the string `letters`, each letter usable once. Subtract one Counter from another",
          call: `missing_letters("banana", ${strRepr(have)})`,
          printed: String(short),
          tests: `expect_equal(missing_letters("cat", "tac"), 0)\n    expect_equal(missing_letters("cool", "col"), 1)\n    expect_equal(missing_letters("aa", ""), 2)`,
          body: "short = Counter(word) - Counter(letters)\n    return sum(short.values())",
          start: "return 0",
        },
      ]);
      const imports =
        spec.name === "group_by_first" ? "from collections import defaultdict" : "from collections import Counter";
      return program(
        `Define \`${spec.name}(${spec.params})\` that ${spec.ask}. Then print \`${spec.call}\`.`,
        {
          fileName: `${spec.name}.py`,
          starterCode: `${imports}\n\n\ndef ${spec.name}(${spec.params}):\n    ${spec.start}\n`,
          tests: `def test_examples():\n    ${spec.tests}\n\n\ndef test_program():\n    expect_equal(output(), ${strRepr(spec.printed + "\n")})\n`,
        },
        `${imports}\n\n\ndef ${spec.name}(${spec.params}):\n    ${spec.body}\n\n\nprint(${spec.call})\n`,
        [
          "A Counter counts for you; a defaultdict(list) makes each list the first time its key is read.",
          "Try the examples in the tests by hand first.",
        ],
      );
    },
  }),
];

export const generators = generated(templates);

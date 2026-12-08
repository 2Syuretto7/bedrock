import "server-only";
import { mistakes } from "@/content/algebra";
import { number, output, program, quick, short, slow } from "@/content/make";
import { strRepr } from "@/lib/viz/python";
import { generated, type Generator } from "@/engine/learn/items";
import type { Rng } from "@/engine/review/random";
import { listText } from "@/lib/viz/collections";
import { reading } from "./reading";

const lines = (xs: string[]) => xs.join("\n") + "\n";

/** n different whole numbers from lo to hi, in a random order. */
function distinct(rng: Rng, n: number, lo: number, hi: number): number[] {
  const pool = Array.from({ length: hi - lo + 1 }, (_, i) => lo + i);
  return rng.shuffle(pool).slice(0, n);
}

const WORDS = ["oak", "ash", "elm", "fir", "yew", "pine", "palm", "teak", "lime", "cedar", "maple", "birch", "rowan"];
/** Words a sentence for the programs is made of. */
const SENTENCE_WORDS = [
  "read",
  "the",
  "error",
  "first",
  "then",
  "test",
  "small",
  "steps",
  "every",
  "day",
  "make",
  "it",
  "work",
  "fast",
  "early",
  "often",
  "and",
  "slowly",
];
const sum = (xs: readonly number[]) => xs.reduce((s, v) => s + v, 0);

const templates: Generator[] = [
  // Text to a list and back.
  quick({
    id: "py.split-join.split",
    concept: "py.split-join",
    slot: "sj-split",
    seconds: 40,
    make(rng) {
      const words = rng.shuffle(WORDS).slice(0, rng.int(3, 4));
      const sep = rng.pick([",", "-", ":", "/", ";"]);
      const doubled = rng.int(0, 1) === 1;
      const at = rng.int(1, words.length - 1);
      const text = words.map((w, i) => (doubled && i === at ? `${sep}${w}` : w)).join(sep);
      const pieces = text.split(sep);
      const right = listText(pieces);
      const item = output(lines([`print(${strRepr(text)}.split(${strRepr(sep)}))`]), right, {
        explanation: doubled
          ? `split(${strRepr(sep)}) cuts at every ${strRepr(sep)} exactly. Two of them side by side have nothing between them, which makes an empty string: ${right}.`
          : `split(${strRepr(sep)}) cuts at every ${strRepr(sep)} and drops the separators, leaving the ${pieces.length} pieces between them: ${right}.`,
        hints: [`How many times does ${strRepr(sep)} appear?`, "What lies between each pair of separators?"],
      });
      return {
        ...item,
        wrong: mistakes(right, [
          listText(words),
          listText([text]),
          listText(text.split(sep).flatMap((p, i) => (i === 0 ? [p] : [sep, p]))),
          listText(pieces.slice(0, -1)),
        ]),
      };
    },
  }),
  quick({
    id: "py.split-join.join",
    concept: "py.split-join",
    slot: "sj-join",
    seconds: 35,
    make(rng) {
      const words = rng.shuffle(WORDS).slice(0, rng.int(2, 4));
      const sep = rng.pick([", ", "-", "", " + ", "/", " and "]);
      const right = words.join(sep);
      const item = output(lines([`print(${strRepr(sep)}.join(${listText(words)}))`]), right, {
        explanation:
          sep === ""
            ? `Joining with the empty string puts nothing between the words: ${right}.`
            : `join puts ${strRepr(sep)} between each pair of words and nothing at the ends: ${right}.`,
        hints: ["Where does join put the separator?", "Does it go at the ends too?"],
      });
      return {
        ...item,
        wrong: mistakes(right, [
          words.join(sep) + sep.trimEnd(),
          listText(words),
          words.join(" "),
          sep.trimEnd() + words.join(sep),
          words.join(""),
        ]),
      };
    },
  }),
  short({
    id: "py.split-join.parse",
    concept: "py.split-join",
    slot: "sj-split",
    seconds: 75,
    make(rng) {
      const values = distinct(rng, rng.int(3, 4), 1, 40);
      const sep = rng.pick([" ", ",", "-", ":"]);
      const text = values.join(sep);
      const kind = rng.pick(["sum", "pick", "count"] as const);
      const call = sep === " " ? "split()" : `split(${strRepr(sep)})`;
      if (kind === "count") {
        const piece = rng.int(0, values.length - 1);
        return number("What number does `n` hold after this runs?", String(values[piece]).length + values.length, {
          code: lines([`parts = ${strRepr(text)}.${call}`, `n = len(parts) + len(parts[${piece}])`]),
          run: { value: "n" },
          explanation: `The split makes ${listText(values.map(String))}, ${values.length} strings. parts[${piece}] is the string ${strRepr(String(values[piece]))}, which has ${String(values[piece]).length} character${String(values[piece]).length === 1 ? "" : "s"}, so n = ${values.length} + ${String(values[piece]).length} = ${String(values[piece]).length + values.length}.`,
          hints: ["How many pieces does the split make?", "The pieces are strings: len counts their characters."],
        });
      }
      if (kind === "pick") {
        const [i, j] = rng.shuffle(values.map((_, k) => k)).slice(0, 2);
        return number("What number does `n` hold after this runs?", values[i] * 10 + values[j], {
          code: lines([`parts = ${strRepr(text)}.${call}`, `n = int(parts[${i}]) * 10 + int(parts[${j}])`]),
          run: { value: "n" },
          explanation: `The split makes ${listText(values.map(String))}. int turns parts[${i}] into ${values[i]} and parts[${j}] into ${values[j]}, so n = ${values[i]} × 10 + ${values[j]} = ${values[i] * 10 + values[j]}.`,
          hints: ["Which strings does the split make?", "Count the indexes from 0."],
        });
      }
      return number("What number does `n` hold after this runs?", sum(values), {
        code: lines(["n = 0", `for part in ${strRepr(text)}.${call}:`, "    n = n + int(part)"]),
        run: { value: "n" },
        explanation: `The split makes ${listText(values.map(String))}, and the loop turns each into a number and adds it: ${values.join(" + ")} = ${sum(values)}.`,
        hints: ["Which strings does the split make?", "int turns each into a number before it is added."],
      });
    },
  }),
  slow({
    id: "py.split-join.write",
    concept: "py.split-join",
    slot: "co-write",
    make(rng) {
      const sentence = rng.shuffle(SENTENCE_WORDS).slice(0, rng.int(4, 6)).join(" ");
      const words = sentence.split(" ");
      const spec = rng.pick([
        {
          name: "reverse_words",
          ask: 'returns the words of `text` in the opposite order, one space between each, so `reverse_words("one two three")` is `"three two one"`',
          value: [...words].reverse().join(" "),
          tests: `expect_equal(reverse_words("one two three"), "three two one")\n    expect_equal(reverse_words("  solo  "), "solo")\n    expect_equal(reverse_words(""), "")`,
          body: 'return " ".join(text.split()[::-1])',
        },
        {
          name: "count_words",
          ask: 'returns how many words `text` has, where words are separated by spaces, so `count_words("  to be  ")` is `2`',
          value: String(words.length),
          tests: `expect_equal(count_words("  to be  "), 2)\n    expect_equal(count_words("one"), 1)\n    expect_equal(count_words("   "), 0)`,
          body: "return len(text.split())",
        },
        {
          name: "dashed",
          ask: 'returns the words of `text` joined by dashes, with no spaces left, so `dashed(" big  red bus")` is `"big-red-bus"`',
          value: words.join("-"),
          tests: `expect_equal(dashed(" big  red bus"), "big-red-bus")\n    expect_equal(dashed("solo"), "solo")\n    expect_equal(dashed(""), "")`,
          body: 'return "-".join(text.split())',
        },
      ]);
      return program(
        `Define \`${spec.name}(text)\` that ${spec.ask}. Then print \`${spec.name}(${strRepr(sentence)})\`.`,
        {
          fileName: `${spec.name}.py`,
          starterCode: `def ${spec.name}(text):\n    return text\n`,
          tests: `def test_examples():\n    ${spec.tests}\n\n\ndef test_program():\n    expect_equal(output(), ${strRepr(spec.value + "\n")})\n`,
        },
        `def ${spec.name}(text):\n    ${spec.body}\n\n\nprint(${spec.name}(${strRepr(sentence)}))\n`,
        [
          "split() with nothing in the brackets gives the words, whatever the spaces.",
          "join turns a list of strings back into one string.",
        ],
      );
    },
  }),

  // List comprehensions.
  quick({
    id: "py.comprehensions.map",
    concept: "py.comprehensions",
    slot: "co-map",
    seconds: 45,
    make(rng) {
      const xs = distinct(rng, rng.int(3, 5), 1, 12);
      const k = rng.int(2, 5);
      const rule = rng.pick([
        { code: `x * ${k}`, f: (v: number) => v * k },
        { code: `x + ${k}`, f: (v: number) => v + k },
        { code: `x % ${k}`, f: (v: number) => v % k },
        { code: `x // ${k}`, f: (v: number) => Math.floor(v / k) },
        { code: "x * x", f: (v: number) => v * v },
      ]);
      const ys = xs.map(rule.f);
      const right = listText(ys);
      const item = output(lines([`xs = ${listText(xs)}`, `print([${rule.code} for x in xs])`]), right, {
        explanation: `The comprehension makes one item for each item x of xs, in order: ${xs.map((v, i) => `${rule.code.replace(/x/g, String(v))} = ${ys[i]}`).join(", ")}.`,
        hints: ["Work out the expression for the first item.", "There is one new item for each old one."],
      });
      return {
        ...item,
        wrong: mistakes(right, [
          listText(xs),
          String(sum(ys)),
          listText(ys.slice(1)),
          listText([...ys].reverse()),
          listText(ys.slice(0, -1)),
        ]),
      };
    },
  }),
  quick({
    id: "py.comprehensions.filter",
    concept: "py.comprehensions",
    slot: "co-filter",
    seconds: 45,
    make(rng) {
      const xs = distinct(rng, rng.int(5, 6), 1, 20);
      // The limit is one of the items, neither the least nor the greatest, so
      // the filter keeps some items and leaves some out, and >= differs from >.
      const limit = rng.pick([...xs].sort((a, b) => a - b).slice(1, -1));
      const test = rng.pick(
        [
          { code: `x > ${limit}`, f: (v: number) => v > limit, near: (v: number) => v >= limit },
          { code: `x < ${limit}`, f: (v: number) => v < limit, near: (v: number) => v <= limit },
          { code: "x % 2 == 0", f: (v: number) => v % 2 === 0, near: (v: number) => v % 2 === 1 },
          { code: "x % 3 == 0", f: (v: number) => v % 3 === 0, near: (v: number) => v % 3 !== 0 },
        ].filter((t) => xs.some(t.f) && !xs.every(t.f)),
      );
      const kept = xs.filter(test.f);
      const right = listText(kept);
      const item = output(lines([`xs = ${listText(xs)}`, `print([x for x in xs if ${test.code}])`]), right, {
        explanation: `The filter keeps the items for which ${test.code} is true, in the order they come: ${right}.`,
        hints: ["Check each item against the test.", "Does the filter change the order?"],
      });
      const bools = `[${xs.map((v) => (test.f(v) ? "True" : "False")).join(", ")}]`;
      return {
        ...item,
        wrong: mistakes(right, [
          listText(xs.filter((v) => !test.f(v))),
          bools,
          listText(xs.filter(test.near)),
          listText([...kept].sort((a, b) => a - b)),
          listText(kept.slice(1)),
          listText(xs.slice(0, 1)),
        ]),
      };
    },
  }),
  short({
    id: "py.comprehensions.trace",
    concept: "py.comprehensions",
    slot: "co-filter",
    seconds: 80,
    make(rng) {
      const a = rng.int(0, 3);
      const b = a + rng.int(5, 8);
      const k = rng.int(2, 4);
      const rule = rng.pick([
        { code: "x * x", f: (v: number) => v * v },
        { code: `x * ${k}`, f: (v: number) => v * k },
        { code: `x + ${k}`, f: (v: number) => v + k },
      ]);
      const test = rng.pick([
        { code: "x % 2 == 0", f: (v: number) => v % 2 === 0, say: "even" },
        { code: "x % 2 == 1", f: (v: number) => v % 2 === 1, say: "odd" },
        { code: `x % ${k} == 0`, f: (v: number) => v % k === 0, say: `a multiple of ${k}` },
      ]);
      const kept = Array.from({ length: b - a }, (_, i) => a + i).filter(test.f);
      const ys = kept.map(rule.f);
      const value = sum(ys);
      return number("What number does `n` hold after this runs?", value, {
        code: lines([`n = sum([${rule.code} for x in range(${a}, ${b}) if ${test.code}])`]),
        run: { value: "n" },
        explanation: `range(${a}, ${b}) gives ${a} to ${b - 1}. The filter keeps those that are ${test.say}: ${kept.join(", ")}. They become ${ys.join(", ")}, which add up to ${value}.`,
        hints: ["Which values pass the test?", "Work out the expression for those only, then add."],
      });
    },
  }),
  slow({
    id: "py.comprehensions.write",
    concept: "py.comprehensions",
    slot: "co-write",
    make(rng) {
      const xs = distinct(rng, rng.int(5, 6), 1, 15);
      const words = rng.shuffle(WORDS).slice(0, 4);
      const spec = rng.pick([
        {
          name: "odd_squares",
          arg: listText(xs),
          ask: "returns a list of the squares of the odd items of `xs`, in order, so `odd_squares([1, 2, 3])` is `[1, 9]`",
          value: listText(xs.filter((v) => v % 2 === 1).map((v) => v * v)),
          tests: `expect_equal(odd_squares([1, 2, 3]), [1, 9])\n    expect_equal(odd_squares([2, 4]), [])\n    expect_equal(odd_squares([]), [])`,
          body: "return [x * x for x in xs if x % 2 == 1]",
          start: "return []",
        },
        {
          name: "shout",
          arg: listText(words),
          ask: 'returns a new list with each word of the list `xs` in capitals with "!" on the end, so `shout(["hi"])` is `["HI!"]`',
          value: listText(words.map((w) => `${w.toUpperCase()}!`)),
          tests: `expect_equal(shout(["hi", "go"]), ["HI!", "GO!"])\n    expect_equal(shout([]), [])`,
          body: 'return [w.upper() + "!" for w in xs]',
          start: "return xs",
        },
        {
          name: "lengths",
          arg: listText(words),
          ask: 'returns a list of the lengths of the words in the list `xs`, in order, so `lengths(["to", "be", "or"])` is `[2, 2, 2]`',
          value: listText(words.map((w) => w.length)),
          tests: `expect_equal(lengths(["to", "be", "or"]), [2, 2, 2])\n    expect_equal(lengths(["a", "", "abc"]), [1, 0, 3])\n    expect_equal(lengths([]), [])`,
          body: "return [len(w) for w in xs]",
          start: "return []",
        },
      ]);
      return program(
        `Define \`${spec.name}(xs)\` that ${spec.ask}. It leaves \`xs\` unchanged. Then print \`${spec.name}(${spec.arg})\`.`,
        {
          fileName: `${spec.name}.py`,
          starterCode: `def ${spec.name}(xs):\n    ${spec.start}\n`,
          tests: `def test_examples():\n    ${spec.tests}\n\n\ndef test_program():\n    expect_equal(output(), ${strRepr(spec.value + "\n")})\n`,
        },
        `def ${spec.name}(xs):\n    ${spec.body}\n\n\nprint(${spec.name}(${spec.arg}))\n`,
        ["One line will do: a comprehension.", "What does each item become, and which items are kept?"],
      );
    },
  }),
];

export const generators = generated([...templates, ...reading]);

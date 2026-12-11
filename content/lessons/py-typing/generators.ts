import "server-only";
import { mistakes } from "@/content/algebra";
import { number, output, program, quick, short, slow, word } from "@/content/make";
import { generated, type Generator } from "@/engine/learn/items";
import type { Rng } from "@/engine/review/random";
import { listText } from "@/lib/viz/collections";
import { floatRepr, strRepr } from "@/lib/viz/python";

const lines = (xs: string[]) => xs.join("\n") + "\n";
const floats = (xs: number[]) => `[${xs.map(floatRepr).join(", ")}]`;

/** Element types for the revealed-type questions, with a list of each to start from. */
const ELEMENTS = [
  { type: "int", values: "[1, 2]" },
  { type: "str", values: '["a", "b"]' },
  { type: "float", values: "[1.5, 2.0]" },
] as const;

/** Expressions on xs: list[E] and d: dict[str, E], and the type mypy reveals for each. */
const EXPRESSIONS: { code: string; type: (e: string) => string }[] = [
  { code: "xs[0]", type: (e) => e },
  { code: "sorted(xs)", type: (e) => `list[${e}]` },
  { code: "set(xs)", type: (e) => `set[${e}]` },
  { code: "max(xs, default=None)", type: (e) => `${e} | None` },
  { code: 'd.get("k")', type: (e) => `${e} | None` },
  { code: "[str(x) for x in xs]", type: () => "list[str]" },
  { code: "{x: 0 for x in xs}", type: (e) => `dict[${e}, int]` },
  { code: "xs[:1]", type: (e) => `list[${e}]` },
  { code: "list(zip(xs, xs))", type: (e) => `list[tuple[${e}, ${e}]]` },
];

/**
 * Lines a type checker passes or stops at, each after the same few lines
 * of setup: a right version, a wrong one, and the code mypy gives the
 * wrong one.
 */
const SETUP = [
  "def half(n: int) -> float:",
  "    return n / 2",
  "",
  "xs: list[int] = [1, 2]",
  "word: str | None = None",
  "",
];
const STATEMENTS = [
  { good: "n: int = 3", bad: 'n: int = "3"', code: "assignment", why: "a str cannot be assigned to a name hinted int" },
  { good: "print(half(4))", bad: 'print(half("4"))', code: "arg-type", why: 'half asks for an int and is given "4"' },
  { good: "xs.append(3)", bad: "xs.push(3)", code: "attr-defined", why: "a list has no method push" },
  {
    good: 'print(word.upper() if word else "")',
    bad: "print(word.upper())",
    code: "union-attr",
    why: "word may be None, which has no upper",
  },
  { good: "print(half(8))", bad: "print(half(4, 2))", code: "call-arg", why: "half takes one argument, not two" },
  {
    good: "total = len(xs) + 1",
    bad: 'total = len(xs) + "1"',
    code: "operator",
    why: "an int and a str cannot be added",
  },
];

/** A program of three to five checked lines after the setup, at least one of them wrong. */
function checkedProgram(rng: Rng) {
  const picked = rng.shuffle([...STATEMENTS]).slice(0, rng.int(3, 5));
  const wrong = picked.map(() => rng.int(0, 2) === 0);
  if (!wrong.some(Boolean)) wrong[rng.int(0, picked.length - 1)] = true;
  const body = picked.map((s, i) => (wrong[i] ? s.bad : s.good));
  const bad = picked.map((s, i) => ({ ...s, line: SETUP.length + 1 + i })).filter((_, i) => wrong[i]);
  return { code: lines([...SETUP, ...body]), bad, first: SETUP.length + 1 };
}

const templates: Generator[] = [
  // Type hints.
  quick({
    id: "py.type-hints.reveal",
    concept: "py.type-hints",
    slot: "th-hints",
    seconds: 50,
    make(rng) {
      const e = rng.pick(ELEMENTS);
      const x = rng.pick(EXPRESSIONS);
      const right = x.type(e.type);
      const item = word("mypy checks this file. What type does it reveal?", right, {
        code: lines([`xs: list[${e.type}] = ${e.values}`, `d: dict[str, ${e.type}] = {}`, `reveal_type(${x.code})`]),
        run: { typecheck: "reveal" },
        explanation: `xs holds ${e.type}s, so mypy works out ${x.code} from that, without running it: ${right}.`,
        hints: ["What type is each item of xs?", `What does ${x.code} give back for such a list?`],
      });
      return {
        ...item,
        wrong: mistakes(right, [e.type, `list[${e.type}]`, `${e.type} | None`, `set[${e.type}]`, "list[str]"]),
      };
    },
  }),
  quick({
    id: "py.type-hints.runtime",
    concept: "py.type-hints",
    slot: "th-hints",
    seconds: 45,
    make(rng) {
      const k = rng.int(2, 3);
      const values = rng
        .shuffle([
          { code: strRepr(rng.pick(["ab", "xy", "no"])), shown: (v: string) => v.slice(1, -1).repeat(k) },
          { code: `[${rng.int(1, 9)}]`, shown: (v: string) => listText(Array(k).fill(Number(v.slice(1, -1)))) },
          { code: floatRepr(rng.int(1, 9) + 0.5), shown: (v: string) => floatRepr(Number(v) * k) },
        ])
        .slice(0, 2);
      const right = values.map((v) => v.shown(v.code)).join(" ");
      const item = output(
        lines([
          "def times(n: int) -> int:",
          `    return n * ${k}`,
          "",
          `print(${values.map((v) => `times(${v.code})`).join(", ")})`,
        ]),
        right,
        {
          explanation: `Python does not check hints when it runs a call, so times multiplies whatever it is given by ${k}, a string, a list or a float alike.`,
          hints: ["Does Python stop a call that breaks a hint?", `What does * ${k} do to each value?`],
        },
      );
      return {
        ...item,
        wrong: mistakes(right, [
          values.map((v) => v.code).join(" "),
          "TypeError",
          values
            .map((v) => v.shown(v.code))
            .reverse()
            .join(" "),
        ]),
      };
    },
  }),
  slow({
    id: "py.type-hints.write",
    concept: "py.type-hints",
    slot: "th-write",
    make(rng) {
      const words = rng.shuffle(["tea", "chai", "coffee", "milk", "tea", "chai"]).slice(0, rng.int(3, 5));
      const k = rng.int(2, 4);
      const nums = Array.from({ length: 3 }, () => rng.int(1, 9) + 0.5);
      const spec = rng.pick([
        {
          name: "count_words",
          ask: "`count_words(words)`, hinted to take a `list[str]` and return a `dict[str, int]`, which counts how many times each word appears",
          use: `print(count_words(${listText(words)}))`,
          printed: `{${[...new Set(words)].map((w) => `${strRepr(w)}: ${words.filter((x) => x === w).length}`).join(", ")}}`,
          starter: "def count_words(words):\n    return {}",
          body: "def count_words(words: list[str]) -> dict[str, int]:\n    counts: dict[str, int] = {}\n    for w in words:\n        counts[w] = counts.get(w, 0) + 1\n    return counts",
          tests:
            'expect_equal(count_words(["a", "b", "a"]), {"a": 2, "b": 1})\n    expect_equal(count_words([]), {})\n    expect_equal(count_words.__annotations__, {"words": list[str], "return": dict[str, int]})',
        },
        {
          name: "longest",
          ask: "`longest(words)`, hinted to take a `list[str]` and return a `str | None`, which returns the longest word, the first of them on a tie, or None for an empty list",
          use: `print(longest(${listText(words)}), longest([]))`,
          printed: `${words.reduce((a, b) => (b.length > a.length ? b : a))} None`,
          starter: "def longest(words):\n    return None",
          body: "def longest(words: list[str]) -> str | None:\n    if not words:\n        return None\n    return max(words, key=len)",
          tests:
            'expect_equal(longest(["ab", "cd", "e"]), "ab")\n    expect_equal(longest([]), None)\n    expect_equal(longest.__annotations__, {"words": list[str], "return": str | None})',
        },
        {
          name: "scaled",
          ask: `\`scaled(xs, k=2.0)\`, hinted to take a \`list[float]\` and a \`float\` and return a \`list[float]\`, which returns a new list of each number times k, leaving xs as it was`,
          use: `xs = ${floats(nums)}\nprint(scaled(xs, ${k}), xs[0])`,
          printed: `${floats(nums.map((x) => x * k))} ${floatRepr(nums[0])}`,
          starter: "def scaled(xs, k=2.0):\n    return xs",
          body: "def scaled(xs: list[float], k: float = 2.0) -> list[float]:\n    return [x * k for x in xs]",
          tests:
            'expect_equal(scaled([1.0, 2.5]), [2.0, 5.0])\n    ys = [1.0]\n    scaled(ys, 3.0)\n    expect_equal(ys, [1.0])\n    expect_equal(scaled.__annotations__, {"xs": list[float], "k": float, "return": list[float]})',
        },
      ]);
      return program(
        `Write ${spec.ask}. Then run:\n\n\`\`\`python\n${spec.use}\n\`\`\``,
        {
          fileName: `${spec.name}.py`,
          starterCode: `${spec.starter}\n`,
          tests: `def test_examples():\n    ${spec.tests}\n\n\ndef test_program():\n    expect_equal(output(), ${strRepr(spec.printed + "\n")})\n`,
        },
        `${spec.body}\n\n\n${spec.use}\n`,
        [
          "A parameter's hint follows it after a colon; the return's follows the brackets after ->.",
          "Hints change nothing at run time, so test the behaviour as usual.",
        ],
      );
    },
  }),

  // Static checking.
  quick({
    id: "py.static-checking.which-line",
    concept: "py.static-checking",
    slot: "sc-check",
    seconds: 60,
    make(rng) {
      const p = checkedProgram(rng);
      const value = p.bad[0].line;
      const item = number("mypy checks this file. On which line is the first error it reports?", value, {
        code: p.code,
        run: { typecheck: "line" },
        explanation: `Line ${value} is the first that breaks a hint: ${p.bad[0].why} [${p.bad[0].code}].`,
        hints: ["Check each line after the setup against the hints above it.", "Can word be None where it is used?"],
      });
      return {
        ...item,
        wrong: mistakes(String(value), [
          ...p.bad.slice(1).map((b) => String(b.line)),
          String(value + 1),
          String(value - 1),
          String(p.first),
        ]),
      };
    },
  }),
  quick({
    id: "py.static-checking.code",
    concept: "py.static-checking",
    slot: "sc-check",
    seconds: 55,
    make(rng) {
      const p = checkedProgram(rng);
      const right = p.bad[0].code;
      const item = word(
        "mypy checks this file. What is the code, in square brackets, of the first error it reports?",
        right,
        {
          code: p.code,
          run: { typecheck: "code" },
          explanation: `The first line that breaks a hint is line ${p.bad[0].line}: ${p.bad[0].why}, which mypy reports as [${right}].`,
          hints: [
            "Find the first line that breaks a hint.",
            "Is the problem a value's type, a missing attribute, or the number of arguments?",
          ],
        },
      );
      return {
        ...item,
        wrong: mistakes(
          right,
          STATEMENTS.map((s) => s.code),
        ),
      };
    },
  }),
  short({
    id: "py.static-checking.count",
    concept: "py.static-checking",
    slot: "sc-check",
    seconds: 90,
    make(rng) {
      const p = checkedProgram(rng);
      return number("mypy checks this file. How many errors does it report?", p.bad.length, {
        code: p.code,
        run: { typecheck: "count" },
        explanation: `${p.bad.map((b) => `Line ${b.line}: ${b.why}`).join(". ")}. That is ${p.bad.length}.`,
        hints: [
          "Check each line after the setup on its own.",
          "An int is fine where an int is asked for; look for the other mismatches.",
        ],
      });
    },
  }),
  slow({
    id: "py.static-checking.write",
    concept: "py.static-checking",
    slot: "th-write",
    make(rng) {
      const name = rng.pick(["asha", "ravi", "mira", "dev"]);
      const n = rng.int(10, 99);
      const spec = rng.pick([
        {
          id: "initial",
          ask: 'mypy reports `Value of type "str | None" is not indexable  [index]` on this function. Fix it, keeping its hints, so that it returns the name\'s first letter as a capital, or `"?"` when the name is None or empty',
          starter: "def initial(name: str | None) -> str:\n    return name[0].upper()",
          use: `print(initial(${strRepr(name)}), initial(None), initial(""))`,
          printed: `${name[0].toUpperCase()} ? ?`,
          body: 'def initial(name: str | None) -> str:\n    if not name:\n        return "?"\n    return name[0].upper()',
          tests:
            'expect_equal(initial("zoya"), "Z")\n    expect_equal(initial(None), "?")\n    expect_equal(initial(""), "?")\n    expect_equal(initial.__annotations__, {"name": str | None, "return": str})',
        },
        {
          id: "to_int",
          ask: "mypy reports `Missing return statement  [return]` on this function. Fix it, keeping its hints, so that it returns 0 for text that is not a whole number, with or without spaces round it",
          starter: "def to_int(text: str) -> int:\n    if text.strip().isdigit():\n        return int(text)",
          use: `print(to_int(" ${n} "), to_int("x${n}"))`,
          printed: `${n} 0`,
          body: "def to_int(text: str) -> int:\n    if text.strip().isdigit():\n        return int(text)\n    return 0",
          tests:
            'expect_equal(to_int("42"), 42)\n    expect_equal(to_int("4.2"), 0)\n    expect_equal(to_int(""), 0)\n    expect_equal(to_int.__annotations__, {"text": str, "return": int})',
        },
      ]);
      return program(
        `${spec.ask}. Then run \`${spec.use}\`.`,
        {
          fileName: `${spec.id}.py`,
          starterCode: `${spec.starter}\n`,
          tests: `def test_examples():\n    ${spec.tests}\n\n\ndef test_program():\n    expect_equal(output(), ${strRepr(spec.printed + "\n")})\n`,
        },
        `${spec.body}\n\n\n${spec.use}\n`,
        [
          "Find the path through the function that mypy says can go wrong.",
          "Handle that case first, and keep the hints as they are.",
        ],
      );
    },
  }),
];

export const generators = generated(templates);

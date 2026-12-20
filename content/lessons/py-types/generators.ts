import "server-only";
import { choice, number, output, program, pyText, quick, short, slow, withTries, word } from "@/content/make";
import { stops, WORDS } from "@/content/shared";
import { generated, type Generator } from "@/engine/learn/items";

const py = (b: boolean) => (b ? "True" : "False");

/** Literals with their type name and truthiness. */
const VALUES = [
  { code: "0", type: "int", truthy: false },
  { code: "7", type: "int", truthy: true },
  { code: "-1", type: "int", truthy: true },
  { code: "0.0", type: "float", truthy: false },
  { code: "2.5", type: "float", truthy: true },
  { code: '""', type: "str", truthy: false },
  { code: '" "', type: "str", truthy: true },
  { code: '"0"', type: "str", truthy: true },
  { code: '"False"', type: "str", truthy: true },
  { code: "None", type: "NoneType", truthy: false },
  { code: "False", type: "bool", truthy: false },
  { code: "True", type: "bool", truthy: true },
  { code: "3 > 2", type: "bool", truthy: true },
] as const;

/** Questions on Types, each made afresh from a seed. */
const templates: Generator[] = [
  {
    id: "py.types.type-isinstance",
    concept: "py.types",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "ty-isinstance",
    version: "1",
    make(rng) {
      const [first, second] = rng.shuffle(VALUES.filter((v) => v.type !== "NoneType"));
      const n = rng.int(2, 9);
      const lines = rng
        .shuffle([
          { code: `print(type(${first.code}))`, out: `<class '${first.type}'>` },
          { code: `print(type(${second.code}))`, out: `<class '${second.type}'>` },
          { code: `print(isinstance(${n}.0, int), isinstance(${n}.0, float))`, out: "False True" },
          { code: `print(isinstance(True, int), type(True) == int)`, out: "True False" },
          { code: `print(type("${n}") == str, type(${n} / 1))`, out: "True <class 'float'>" },
        ])
        .slice(0, 3);
      return {
        prompt: "What does this program print?",
        question: { kind: "output", code: lines.map((l) => l.code).join("\n") + "\n" },
        key: { kind: "output", expected: lines.map((l) => l.out).join("\n") },
        explanation:
          "type gives a value's type, which prints as <class 'name'>. Quotes make a str whatever is inside, / always gives a float, and a comparison gives a bool. isinstance also says yes to a type that is a kind of the one asked about, and a bool is a kind of int.",
        hints: ["Quotes make a str; a point makes a float.", "A bool is a kind of int, but its type is still bool."],
      };
    },
  },
  {
    id: "py.none.print-result",
    concept: "py.none",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "ty-is-none",
    version: "1",
    make(rng) {
      const word = rng.pick(WORDS);
      const n = rng.int(0, 9);
      if (rng.next() < 0.5) {
        const code = `result = print("${word}")\nprint(result)\nprint(result is None, result == ${n})\n`;
        return {
          prompt: "What does this program print?",
          question: { kind: "output", code },
          key: { kind: "output", expected: `${word}\nNone\nTrue False` },
          explanation: `print shows ${word} on the screen but gives back None, so result holds None. None is no value at all: it is not 0, not empty text, and only equal to itself.`,
          hints: ["What does print show, and what does it give back?", "Is None the same as 0?"],
        };
      }
      const code = `best = None\nprint(best is None)\nbest = ${n}\nprint(best is None, best)\n`;
      return {
        prompt: "What does this program print?",
        question: { kind: "output", code },
        key: { kind: "output", expected: `True\nFalse ${n}` },
        explanation: `best starts as None, so best is None is True. Once best refers to ${n}, a real value, it is False${n === 0 ? ", even though the value is 0: 0 is a number, not None" : ""}.`,
        hints: ["x is None asks whether x refers to the one None.", "Is 0 the same as None?"],
      };
    },
  },
  {
    id: "py.truthiness.bool-or",
    concept: "py.truthiness",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "ty-or-default",
    version: "1",
    make(rng) {
      const [a, b] = rng.shuffle([...VALUES]);
      // A lone space would print as an invisible line, so it is never the value printed.
      const c = rng.pick(VALUES.filter((v) => v !== a && v !== b && v.code !== '" "'));
      const fallback = `"${rng.pick(WORDS)}"`;
      const show = (v: (typeof VALUES)[number]) => {
        if (v.code === "3 > 2") return "True";
        if (v.code === '""') return "";
        if (v.code.startsWith('"')) return v.code.slice(1, -1);
        return v.code;
      };
      const lines = [
        { code: `print(bool(${a.code}), bool(${b.code}))`, out: `${py(a.truthy)} ${py(b.truthy)}` },
        {
          code: `print(${c.code === "3 > 2" ? "(3 > 2)" : c.code} or ${fallback})`,
          out: c.truthy ? show(c) : fallback.slice(1, -1),
        },
      ];
      return {
        prompt: "What does this program print?",
        question: { kind: "output", code: lines.map((l) => l.code).join("\n") + "\n" },
        key: { kind: "output", expected: lines.map((l) => l.out).join("\n") },
        explanation:
          'Zero, empty and None values are falsy: 0, 0.0, "", None and False. Everything else is truthy, including " ", "0" and "False", which are text that is not empty. a or b gives a when a is truthy, and b otherwise.',
        hints: [
          "Only zero, empty text, None and False are falsy.",
          "or gives back one of its two values, not always a bool.",
        ],
      };
    },
  },
];

const lines = (xs: string[]) => xs.join("\n") + "\n";
type Row = { code: string; out: string };
const run = (rows: Row[]) => ({
  code: lines(rows.map((r) => `print(${r.code})`)),
  out: rows.map((r) => r.out).join("\n"),
});
type Value = (typeof VALUES)[number];
/** How print shows a value from the list; never used for the lone space or the empty string. */
const printed = (v: Value) => (v.code === "3 > 2" ? "True" : v.code.startsWith('"') ? v.code.slice(1, -1) : v.code);
/** A value from the list that prints as something visible. */
const VISIBLE = VALUES.filter((v) => v.code !== '""' && v.code !== '" "');
const inList = (v: Value) => (v.code === "3 > 2" ? "(3 > 2)" : v.code);

const more: Generator[] = [
  // Every value has a type.
  quick({
    id: "py.types.type-of",
    concept: "py.types",
    slot: "ty-types",
    difficulty: -0.5,
    make(rng) {
      const [a, b] = [rng.int(2, 30), rng.int(2, 9)];
      const word = rng.pick(WORDS);
      const { code, out } = run(
        rng
          .shuffle([
            { code: `type(${a} / ${b})`, out: "<class 'float'>" },
            { code: `type(${a} // ${b})`, out: "<class 'int'>" },
            { code: `type("${a}" + "${b}")`, out: "<class 'str'>" },
            { code: `type(${a} > ${b})`, out: "<class 'bool'>" },
            { code: `type(${a} * 1.0)`, out: "<class 'float'>" },
            { code: `type(len("${word}"))`, out: "<class 'int'>" },
            { code: `type(str(${a}))`, out: "<class 'str'>" },
          ])
          .slice(0, 3),
      );
      return output(code, out, {
        explanation:
          "/ always gives a float and // between ints gives an int. Quotes make a str, a comparison gives a bool, and len gives an int. type prints as <class 'name'>.",
        hints: ["Work out what kind of value each expression gives.", "Does / ever give an int?"],
      });
    },
  }),
  quick({
    id: "py.types.names-change",
    concept: "py.types",
    slot: "ty-names",
    make(rng) {
      const name = rng.pick(["x", "value", "item", "result", "thing"]);
      const [n, word] = [rng.int(0, 99), rng.pick(WORDS)];
      return output(
        `${name} = ${n}\nprint(type(${name}))\n${name} = "${word}"\nprint(type(${name}))\n${name} = ${name} == "${word}"\nprint(type(${name}), ${name})\n`,
        `<class 'int'>\n<class 'str'>\n<class 'bool'> True`,
        {
          explanation: `Types belong to values, not names. ${name} refers to an int, then to a str, then to the bool that the comparison gives, so type reports a different type each time.`,
          hints: [`What value does ${name} refer to at each print?`, "A comparison gives a bool."],
        },
      );
    },
  }),
  quick({
    id: "py.types.isinstance",
    concept: "py.types",
    slot: "ty-isinstance",
    make(rng) {
      const n = rng.int(1, 99);
      const { code, out } = run(
        rng
          .shuffle([
            { code: `isinstance(${n}, int)`, out: "True" },
            { code: `isinstance(${n}, float)`, out: "False" },
            { code: `isinstance("${n}", int)`, out: "False" },
            { code: `isinstance(True, int)`, out: "True" },
            { code: `isinstance(${n} / 1, float)`, out: "True" },
            { code: `isinstance(${n} > 0, bool)`, out: "True" },
          ])
          .slice(0, 3),
      );
      return output(code, out, {
        explanation:
          "isinstance asks whether a value is of a type, or of a kind of it. A whole number is an int, not a float; text is a str whatever it holds; / gives a float; and a bool is a kind of int.",
        hints: ["What type is each value?", "A bool counts as a kind of int."],
      });
    },
  }),
  quick({
    id: "py.types.conversions",
    concept: "py.types",
    slot: "ty-types",
    make(rng) {
      const n = rng.int(1, 99);
      const f = `${rng.int(0, 9)}.${rng.int(1, 9)}`;
      const { code, out } = run(
        rng
          .shuffle([
            { code: `type(int("${n}"))`, out: "<class 'int'>" },
            { code: `type(float(${n}))`, out: "<class 'float'>" },
            { code: `type(str(${f}))`, out: "<class 'str'>" },
            { code: `float(${n})`, out: `${n}.0` },
            { code: `int(${f})`, out: f.split(".")[0] },
            { code: `str(${n}) + "${n}"`, out: `${n}${n}` },
          ])
          .slice(0, 3),
      );
      return output(code, out, {
        explanation:
          "int, float and str each make a new value of their type from the one they are given: int drops the fractional part, float adds .0 to a whole number, and str gives text that joins with +.",
        hints: ["What type does each conversion give?", "int of a float drops what is after the point."],
      });
    },
  }),
  short({
    id: "py.types.mixed",
    seconds: 105,
    concept: "py.types",
    slot: "ty-isinstance",
    make(rng) {
      const [a, b, k] = [rng.int(1, 20), rng.int(1, 20), rng.int(2, 4)];
      const word = rng.pick(WORDS);
      const { code, out } = run(
        rng
          .shuffle([
            { code: `type(${a} + ${b}.0), ${a} + ${b}.0`, out: `<class 'float'> ${a + b}.0` },
            { code: `type(${a} * True), ${a} * True`, out: `<class 'int'> ${a}` },
            { code: `type("${word}" * ${k}), len("${word}" * ${k})`, out: `<class 'str'> ${word.length * k}` },
            { code: `type(True + True), True + True`, out: "<class 'int'> 2" },
          ])
          .slice(0, 3),
      );
      return output(code, out, {
        explanation:
          "An int and a float give a float. A bool in arithmetic acts as the int 1 or 0, so the answer is an int. A string times a whole number repeats it and is still a str.",
        hints: ["What happens when an int meets a float?", "In arithmetic, True counts as 1."],
      });
    },
  }),
  slow({
    id: "py.types.write-is-number",
    concept: "py.types",
    slot: "ty-fix-print",
    make(rng) {
      const value = rng.pick([
        String(rng.int(0, 99)),
        `${rng.int(0, 9)}.${rng.int(1, 9)}`,
        `"${rng.int(0, 99)}"`,
        `"${rng.pick(WORDS)}"`,
        "None",
      ]);
      const isNumber = !value.startsWith('"') && value !== "None" ? "True" : "False";
      return program(
        "Set `is_number` to whether `value` is an int or a float, using `isinstance`, then print `Number: " +
          isNumber +
          "` from it.",
        {
          fileName: "number.py",
          starterCode: `value = ${value}\n`,
          tests: withTries(
            `def test_value_unchanged():\n    expect_equal(value, ${value})\n\n\ndef test_is_number():\n    expect_equal(is_number, ${isNumber})\n\n\ndef test_line():\n    expect_equal(output(), "Number: ${isNumber}\\n")\n`,
            [
              ["7", "True"],
              ["2.5", "True"],
              ['"7"', "False"],
              ["None", "False"],
              ["[1, 2]", "False"],
            ].map(([v, verdict]) => ({
              set: { value: v },
              names: { is_number: verdict },
              prints: `Number: ${verdict}\n`,
            })),
          ),
        },
        `value = ${value}\nis_number = isinstance(value, int) or isinstance(value, float)\nprint(f"Number: {is_number}")\n`,
        ["Ask isinstance twice, once for each type.", "Join the two answers with or."],
      );
    },
  }),

  // None.
  quick({
    id: "py.none.print-gives-none",
    concept: "py.none",
    slot: "ty-print-none",
    difficulty: -0.5,
    make(rng) {
      const word = rng.pick(WORDS);
      const name = rng.pick(["x", "result", "shown", "out"]);
      return output(
        `${name} = print("${word}")\nprint(${name})\nprint(type(${name}))\n`,
        `${word}\nNone\n<class 'NoneType'>`,
        {
          explanation: `print shows ${word}, but gives back None, so ${name} holds None. None prints as None, and its type is NoneType.`,
          hints: ["What does print show, and what does it give back?", "What is the type of None?"],
        },
      );
    },
  }),
  quick({
    id: "py.none.is-or-equal",
    concept: "py.none",
    slot: "ty-is-none",
    make(rng) {
      const name = rng.pick(["best", "found", "answer", "match"]);
      const n = rng.int(0, 9);
      const word = rng.pick(WORDS);
      const { code, out } = run(
        rng
          .shuffle([
            { code: `${name} is None`, out: "True" },
            { code: `${name} == ${n}`, out: "False" },
            { code: `${name} == ""`, out: "False" },
            { code: `${name} == "${word}"`, out: "False" },
            { code: `${name} == None`, out: "True" },
          ])
          .slice(0, 3),
      );
      return output(`${name} = None\n${code}`, out, {
        explanation:
          "None is no value at all: it is not 0, not empty text and not any word, so it equals only itself. is None is the usual way to ask.",
        hints: ["Is no value the same as 0, or as empty text?", "There is only one None."],
      });
    },
  }),
  quick({
    id: "py.none.crash",
    concept: "py.none",
    slot: "ty-none-error",
    make(rng) {
      const word = rng.pick(WORDS);
      const form = rng.pick([
        { code: "x + 1", error: "TypeError" },
        { code: "len(x)", error: "TypeError" },
        { code: "x.upper()", error: "AttributeError" },
        { code: "x.strip()", error: "AttributeError" },
        { code: "x * 2", error: "TypeError" },
      ]);
      return choice(
        rng,
        "What error does this stop with, after printing its first line?",
        stops(form.error),
        [stops("TypeError"), stops("AttributeError"), stops("NameError"), stops("ValueError")],
        {
          code: `x = print("${word}")\nprint(${form.code})\n`,
          run: "error",
          explanation: `x is None, because print gives back None. ${form.error === "AttributeError" ? "None has no such method, so Python stops with AttributeError." : "None cannot take part in arithmetic or have a length, so Python stops with TypeError."}`,
          hints: [
            "What does x hold after the first line?",
            "Is it a missing method, or an operation that does not suit the type?",
          ],
        },
      );
    },
  }),
  quick({
    id: "py.none.kept-value",
    concept: "py.none",
    slot: "ty-print-none",
    make(rng) {
      const n = rng.int(0, 99);
      const [a, b] = rng.pick([
        ["x", "y"],
        ["total", "shown"],
        ["score", "result"],
      ]);
      return output(`${a} = ${n}\n${b} = print(${a})\nprint(${b} is None)\nprint(${a})\n`, `${n}\nTrue\n${n}`, {
        explanation: `print(${a}) shows ${n} and gives back None, so ${b} is None. ${a} still holds ${n}: printing a value never changes it.`,
        hints: [`What does print(${a}) show, and what does it give back?`, `Does printing change ${a}?`],
      });
    },
  }),
  short({
    id: "py.none.best-so-far",
    seconds: 135,
    concept: "py.none",
    slot: "ty-is-none",
    make(rng) {
      const [s1, s2] = [rng.int(10, 99), rng.int(10, 99)];
      return output(
        `best = None\nscore = ${s1}\nprint(best is None or score > best)\nbest = score\nscore = ${s2}\nprint(best is None or score > best)\n`,
        `True\n${s2 > s1 ? "True" : "False"}`,
        {
          explanation: `At first best is None, so the or is True straight away and score > best is never worked out, which is lucky: comparing a number with None would stop with TypeError. Then best is ${s1}, so the answer is whether ${s2} > ${s1}.`,
          hints: ["or stops as soon as its left side is True.", "What is best at each print?"],
        },
      );
    },
  }),
  slow({
    id: "py.none.fix-store",
    concept: "py.none",
    slot: "ty-fix-print",
    make(rng) {
      const [a, b] = [rng.int(2, 99), rng.int(2, 99)];
      return program(
        "This program should print a total, then double it, but it crashes on its last line. Fix it so `total` holds the sum and both lines print.",
        {
          fileName: "total.py",
          starterCode: `total = print(${a} + ${b})\nprint(total * 2)\n`,
          tests: `def test_total():\n    expect_equal(total, ${a + b})\n\n\ndef test_lines():\n    expect_equal(output(), "${a + b}\\n${2 * (a + b)}\\n")\n`,
        },
        `total = ${a} + ${b}\nprint(total)\nprint(total * 2)\n`,
        ["What does print give back?", "Store the sum first, then print it."],
      );
    },
  }),
  slow({
    id: "py.none.write-missing",
    concept: "py.none",
    slot: "ty-fix-print",
    make(rng) {
      const value = rng.pick(["None", "0", "0.0", '""', "False", String(rng.int(1, 99)), `"${rng.pick(WORDS)}"`]);
      const name = rng.pick(["result", "answer", "found", "reading"]);
      const missing = value === "None" ? "True" : "False";
      return program(
        `Set \`missing\` to whether \`${name}\` is None, then print \`Missing: ${missing}\` from it. A value of 0, False or empty text is a real value, not a missing one.`,
        {
          fileName: "missing.py",
          starterCode: `${name} = ${value}\n`,
          tests: withTries(
            `def test_value_unchanged():\n    expect_equal(${name}, ${value})\n\n\ndef test_missing():\n    expect_equal(missing, ${missing})\n\n\ndef test_line():\n    expect_equal(output(), "Missing: ${missing}\\n")\n`,
            ["None", "0", '""', "False", "42"].map((v) => {
              const verdict = v === "None" ? "True" : "False";
              return { set: { [name]: v }, names: { missing: verdict }, prints: `Missing: ${verdict}\n` };
            }),
          ),
        },
        `${name} = ${value}\nmissing = ${name} is None\nprint(f"Missing: {missing}")\n`,
        [`Ask the precise question, not whether ${name} is falsy.`, "is None asks exactly whether it is None."],
      );
    },
  }),

  // What counts as true.
  quick({
    id: "py.truthiness.bool-of",
    concept: "py.truthiness",
    slot: "ty-truthy",
    difficulty: -0.5,
    make(rng) {
      const picks = rng.shuffle([...VALUES]).slice(0, 3);
      return output(
        `print(${picks.map((v) => `bool(${v.code})`).join(", ")})\n`,
        picks.map((v) => (v.truthy ? "True" : "False")).join(" "),
        {
          explanation: `Zero, empty text, None and False are falsy; everything else is truthy. ${picks.map((v) => `${v.code} is ${v.truthy ? "truthy" : "falsy"}`).join(", ")}.`,
          hints: [
            "Only zero, empty text, None and False are falsy.",
            "Text that is not empty is truthy, whatever it says.",
          ],
        },
      );
    },
  }),
  quick({
    id: "py.truthiness.or-default",
    concept: "py.short-circuit",
    slot: "ty-or-default",
    make(rng) {
      const name = rng.pick(["city", "nickname", "title", "label"]);
      const fallback = rng.pick(["Unknown", "Guest", "Untitled", "None given"]);
      const word = rng.pick(WORDS);
      const empty = rng.next() < 0.5;
      return output(
        `${name} = "${empty ? "" : word}"\nprint(${name} or "${fallback}")\n${name} = "${empty ? word : ""}"\nprint(${name} or "${fallback}")\n`,
        empty ? `${fallback}\n${word}` : `${word}\n${fallback}`,
        {
          explanation: `a or b gives a when a is truthy and b otherwise. Empty text is falsy, so it gives way to "${fallback}"; ${word} is truthy, so it is kept.`,
          hints: ["Is the text empty or not?", "or gives back one of its two values."],
        },
      );
    },
  }),
  quick({
    id: "py.truthiness.and-value",
    concept: "py.short-circuit",
    slot: "sc-value",
    make(rng) {
      const rows = Array.from({ length: 3 }, () => {
        const a = rng.next() < 0.4 ? 0 : rng.int(1, 20);
        const b = rng.next() < 0.3 ? 0 : rng.int(1, 20);
        return { code: `${a} and ${b}`, out: String(a === 0 ? a : b) };
      });
      const { code, out } = run(rows);
      return output(code, out, {
        explanation:
          "a and b gives a when a is falsy, without looking at b, and b otherwise. So a 0 on the left is given back as it is, and any other number hands over to the right.",
        hints: ["Is the left value falsy?", "and gives back one of its two values, not always a bool."],
      });
    },
  }),
  quick({
    id: "py.truthiness.count",
    concept: "py.truthiness",
    slot: "ty-truthy",
    make(rng) {
      const picks = rng.shuffle([...VALUES]).slice(0, 5);
      const count = picks.filter((v) => v.truthy).length;
      return number(`How many of these values are truthy? ${picks.map((v) => `\`${v.code}\``).join(", ")}`, count, {
        explanation: `${picks.map((v) => `${v.code} is ${v.truthy ? "truthy" : "falsy"}`).join(", ")}. So ${count} ${count === 1 ? "is" : "are"} truthy.`,
        hints: ["Only zero, empty text, None and False are falsy.", "Look closely at anything in quotes: is it empty?"],
        check: `sum(1 for v in [${picks.map(inList).join(", ")}] if v)`,
      });
    },
  }),
  quick({
    id: "py.truthiness.not",
    concept: "py.truthiness",
    slot: "ty-truthy",
    make(rng) {
      const picks = rng.shuffle([...VALUES]).slice(0, 3);
      return output(
        `print(${picks.map((v) => `not ${inList(v)}`).join(", ")})\n`,
        picks.map((v) => (v.truthy ? "False" : "True")).join(" "),
        {
          explanation: `not gives True for a falsy value and False for a truthy one. ${picks.map((v) => `${v.code} is ${v.truthy ? "truthy" : "falsy"}`).join(", ")}.`,
          hints: ["Is each value truthy or falsy?", "not flips the verdict."],
        },
      );
    },
  }),
  short({
    id: "py.truthiness.zero-trap",
    seconds: 120,
    concept: "py.short-circuit",
    slot: "sc-zero",
    make(rng) {
      const d = rng.int(5, 50);
      const n = rng.int(1, 9);
      const { code, out } = run(
        rng
          .shuffle([
            { code: `count or ${d}`, out: String(d) },
            { code: "count is None", out: "False" },
            { code: `${n} or ${d}`, out: String(n) },
            { code: "count == 0", out: "True" },
          ])
          .slice(0, 3),
      );
      return output(`count = 0\n${code}`, out, {
        explanation: `0 is falsy, so count or ${d} gives ${d}, even though 0 is a real count, not a missing one. count is None asks the precise question, and the answer is False.`,
        hints: ["Is 0 truthy or falsy?", "Is 0 the same as None?"],
      });
    },
  }),
  short({
    id: "py.truthiness.chain-or",
    seconds: 75,
    concept: "py.short-circuit",
    slot: "sc-value",
    make(rng) {
      const picks = rng.shuffle([...VISIBLE]).slice(0, 2);
      const falsy = rng.pick(VALUES.filter((v) => !v.truthy && v.code !== '""'));
      const last = rng.pick(VISIBLE);
      const chain = rng.shuffle([falsy, ...picks]);
      const first = [...chain, last].find((v) => v.truthy) ?? last;
      return output(`print(${[...chain, last].map(inList).join(" or ")})\n`, printed(first), {
        explanation:
          "A chain of or works from the left and gives back the first truthy value. If none is truthy, it gives back the last value.",
        hints: ["Check each value from the left: is it truthy?", "or gives back a value, not always True or False."],
      });
    },
  }),

  // What and and or give back. The four above that ask it keep their first ids, so their history stays with them.
  quick({
    id: "py.short-circuit.stops-early",
    concept: "py.short-circuit",
    slot: "sc-stop",
    seconds: 60,
    make(rng) {
      const word = rng.pick(["looked", "checked", "here", "seen", "ran"]);
      const n = rng.int(0, 9);
      const other = rng.pick(WORDS.filter((w) => w !== word));
      const look = `print("${word}")`;
      const rows = rng
        .shuffle([
          { code: `print(True or ${look})`, out: "True" },
          { code: `print(0 and ${look})`, out: "0" },
          { code: `print(1 and ${look})`, out: `${word}\nNone` },
          { code: `print(False or ${look})`, out: `${word}\nNone` },
          { code: `print("" or ${look})`, out: `${word}\nNone` },
          { code: `print(${n} > 4 and ${look})`, out: n > 4 ? `${word}\nNone` : "False" },
          { code: `print("${other}" or ${look})`, out: other },
          { code: `print(None and ${look})`, out: "None" },
        ])
        .slice(0, 3);
      return output(lines(rows.map((r) => r.code)), rows.map((r) => r.out).join("\n"), {
        explanation: `print gives back None after printing, so the inner print shows ${word} only when Python works out the right-hand side. It does not when the left settles the answer: a truthy left side settles or, and a falsy one settles and, and that left value is what is printed.`,
        hints: ["For each line, does the left-hand side settle the answer?", "What does print give back?"],
      });
    },
  }),
  short({
    id: "py.short-circuit.chain-and",
    concept: "py.short-circuit",
    slot: "sc-value",
    seconds: 75,
    make(rng) {
      const chain = Array.from({ length: 3 }, () => rng.pick(VISIBLE));
      const last = rng.pick(VISIBLE);
      const all = [...chain, last];
      const answer = all.find((v) => !v.truthy) ?? last;
      return output(`print(${all.map(inList).join(" and ")})\n`, printed(answer), {
        explanation:
          "A chain of and works from the left and gives back the first falsy value, without looking further. If every value is truthy, it gives back the last.",
        hints: ["Check each value from the left: is it falsy?", "and gives back a value, not always True or False."],
      });
    },
  }),
  short({
    id: "py.short-circuit.guard-order",
    concept: "py.short-circuit",
    slot: "sc-guard",
    seconds: 75,
    make(rng) {
      const safe = rng.next() < 0.5;
      const kind = rng.pick(["index", "none", "divide"] as const);
      const prompt = "What happens when this runs? Type what it prints, or the name of the error it stops with.";
      if (kind === "index") {
        const text = rng.pick(["", "", rng.pick(WORDS)]);
        const k = rng.int(1, 3);
        const fits = text.length > k;
        const code = safe
          ? `text = "${text}"\nprint(len(text) > ${k} and text[${k}])\n`
          : `text = "${text}"\nprint(text[${k}] and len(text) > ${k})\n`;
        const expected = safe ? (fits ? text[k] : "False") : fits ? "True" : "IndexError";
        return word(prompt, expected, {
          code,
          run: !safe && !fits ? "error" : "stdout",
          explanation: safe
            ? `len(text) > ${k} is worked out first. ${fits ? `It is True, so and gives back text[${k}], which is ${text[k]}.` : "It is False, so and gives back False and never indexes the text."}`
            : `text[${k}] is worked out first, before anything checks the length. ${fits ? `It is ${text[k]}, which is truthy, so and gives back the comparison, True.` : `text has no position ${k}, so the program stops with an IndexError.`}`,
          hints: ["Which side does Python work out first?", "Can the left-hand side run on this text?"],
        });
      }
      if (kind === "none") {
        const name = rng.pick([null, rng.pick(WORDS)]);
        const value = name === null ? "None" : `"${name}"`;
        const code = safe
          ? `name = ${value}\nprint(name and name.upper())\n`
          : `name = ${value}\nprint(name.upper() and name)\n`;
        const expected = safe ? (name === null ? "None" : name.toUpperCase()) : name === null ? "AttributeError" : name;
        return word(prompt, expected, {
          code,
          run: !safe && name === null ? "error" : "stdout",
          explanation: safe
            ? name === null
              ? "name is None, which is falsy, so and gives back None and never calls upper."
              : `name is truthy, so and gives back name.upper(), which is ${name.toUpperCase()}.`
            : name === null
              ? "name.upper() runs first, and None has no method upper, so the program stops with an AttributeError."
              : `name.upper() is ${name.toUpperCase()}, which is truthy, so and gives back name, ${name}.`,
          hints: ["Which side does Python work out first?", "Does None have a method upper?"],
        });
      }
      const d = rng.pick([0, 0, rng.int(2, 6)]);
      const top = d === 0 ? rng.int(10, 99) : d * rng.int(2, 9);
      const code = safe ? `d = ${d}\nprint(d != 0 and ${top} // d)\n` : `d = ${d}\nprint(${top} // d and d != 0)\n`;
      const expected = safe ? (d === 0 ? "False" : String(top / d)) : d === 0 ? "ZeroDivisionError" : "True";
      return word(prompt, expected, {
        code,
        run: !safe && d === 0 ? "error" : "stdout",
        explanation: safe
          ? d === 0
            ? "d != 0 is False, so and gives back False and never divides."
            : `d != 0 is True, so and gives back ${top} // d, which is ${top / d}.`
          : d === 0
            ? "The division is worked out first, and dividing by zero stops the program with a ZeroDivisionError."
            : `${top} // d is ${top / d}, which is truthy, so and gives back d != 0, True.`,
        hints: ["Which side does Python work out first?", "Is it safe to divide by d here?"],
      });
    },
  }),
  slow({
    id: "py.short-circuit.write-label",
    concept: "py.short-circuit",
    slot: "ty-fix-print",
    make(rng) {
      const title = rng.pick([
        "",
        "   ",
        `  ${rng.pick(WORDS)}  `,
        rng.pick(WORDS),
        ` ${rng.pick(WORDS)} ${rng.pick(WORDS)}`,
      ]);
      const name = rng.pick(["title", "heading", "caption"]);
      const shown = title.trim() || "Untitled";
      return program(
        `Set \`label\` to \`${name}\` with the spaces at its ends removed, or to \`"Untitled"\` when nothing is left, in one line with \`or\` and no \`if\`. Then print \`Label: ${shown}\` from it.`,
        {
          fileName: "label.py",
          starterCode: `${name} = "${title}"\n`,
          tests: withTries(
            `def test_text_unchanged():\n    expect_equal(${name}, "${title}")\n\n\ndef test_label():\n    expect_equal(label, "${shown}")\n\n\ndef test_line():\n    expect_equal(output(), "Label: ${shown}\\n")\n`,
            ["", "    ", "  Results  ", "Plan"].map((t) => {
              const made = t.trim() || "Untitled";
              return { set: { [name]: pyText(t) }, names: { label: pyText(made) }, prints: `Label: ${made}\n` };
            }),
          ),
        },
        `${name} = "${title}"\nlabel = ${name}.strip() or "Untitled"\nprint(f"Label: {label}")\n`,
        ["Take off the spaces at the ends first.", "Empty text is falsy, so or hands over to its right-hand side."],
      );
    },
  }),
  // What counts as true, worked out first.
  short({
    id: "py.truthiness.worked-out",
    concept: "py.truthiness",
    slot: "ty-truthy",
    seconds: 75,
    make(rng) {
      const word = rng.pick(WORDS);
      const n = rng.int(2, 9);
      const k = rng.int(1, 5);
      const rows = rng
        .shuffle([
          { code: `bool(${n * k} % ${n})`, out: "False" },
          { code: `bool(${n * k + 1} % ${n})`, out: "True" },
          { code: `bool("${word}"[${word.length}:])`, out: "False" },
          { code: `bool("${word}"[${word.length - 1}:])`, out: "True" },
          { code: `bool(" " * ${k})`, out: "True" },
          { code: `bool("${word}" * 0)`, out: "False" },
          { code: `bool(${n} - ${n})`, out: "False" },
          { code: `bool(${n} - ${n} - 1)`, out: "True" },
        ])
        .slice(0, 3);
      return output(`print(${rows.map((r) => r.code).join(", ")})\n`, rows.map((r) => r.out).join(" "), {
        explanation:
          "Work out each value first, then ask whether it is zero or empty. A remainder of 0, a slice past the end, text repeated 0 times and a difference of 0 are all falsy; spaces are characters, and -1 is not zero.",
        hints: ["What value is inside each bool(...)?", "Only zero and empty values are falsy."],
      });
    },
  }),
  slow({
    id: "py.truthiness.write-has-text",
    concept: "py.truthiness",
    slot: "ty-fix-print",
    make(rng) {
      const comment = rng.pick([
        "",
        "   ",
        ` ${rng.pick(WORDS)} `,
        rng.pick(WORDS),
        `  ${rng.int(0, 99)}  `,
        `${rng.pick(WORDS)} ${rng.pick(WORDS)}`,
      ]);
      const name = rng.pick(["comment", "note", "reply", "caption"]);
      const has = comment.trim() ? "True" : "False";
      return program(
        `Set \`has_text\` to whether \`${name}\` has anything in it besides spaces, as a bool, then print \`Has text: ${has}\` from it. Use truthiness: no comparisons needed.`,
        {
          fileName: "comment.py",
          starterCode: `${name} = "${comment}"\n`,
          tests: withTries(
            `def test_text_unchanged():\n    expect_equal(${name}, "${comment}")\n\n\ndef test_has_text_is_a_bool():\n    expect_equal(type(has_text), bool)\n\n\ndef test_has_text():\n    expect_equal(has_text, ${has})\n\n\ndef test_line():\n    expect_equal(output(), "Has text: ${has}\\n")\n`,
            ["", "   ", " ok ", "0"].map((t) => {
              const verdict = t.trim() ? "True" : "False";
              return { set: { [name]: pyText(t) }, names: { has_text: verdict }, prints: `Has text: ${verdict}\n` };
            }),
          ),
        },
        `${name} = "${comment}"\nhas_text = bool(${name}.strip())\nprint(f"Has text: {has_text}")\n`,
        ["Take off the spaces at the ends first.", "Empty text is falsy, so bool of it says False."],
      );
    },
  }),
];

export const generators = generated([...templates, ...more]);

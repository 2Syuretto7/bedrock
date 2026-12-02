import "server-only";
import { WORDS } from "@/content/shared";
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
      const lines = rng.shuffle([
        { code: `print(type(${first.code}))`, out: `<class '${first.type}'>` },
        { code: `print(type(${second.code}))`, out: `<class '${second.type}'>` },
        { code: `print(isinstance(${n}.0, int), isinstance(${n}.0, float))`, out: "False True" },
        { code: `print(isinstance(True, int), type(True) == int)`, out: "True False" },
        { code: `print(type("${n}") == str, type(${n} / 1))`, out: "True <class 'float'>" },
      ]).slice(0, 3);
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
        { code: `print(${c.code === "3 > 2" ? "(3 > 2)" : c.code} or ${fallback})`, out: c.truthy ? show(c) : fallback.slice(1, -1) },
      ];
      return {
        prompt: "What does this program print?",
        question: { kind: "output", code: lines.map((l) => l.code).join("\n") + "\n" },
        key: { kind: "output", expected: lines.map((l) => l.out).join("\n") },
        explanation:
          'Zero, empty and None values are falsy: 0, 0.0, "", None and False. Everything else is truthy, including " ", "0" and "False", which are text that is not empty. a or b gives a when a is truthy, and b otherwise.',
        hints: ["Only zero, empty text, None and False are falsy.", "or gives back one of its two values, not always a bool."],
      };
    },
  },
];

export const generators = generated(templates);

import "server-only";
import { generated, type Generator } from "@/engine/learn/items";

const PAIRS = [
  ["width", "height"],
  ["price", "count"],
  ["speed", "hours"],
  ["rows", "columns"],
  ["batch", "steps"],
] as const;

/** Questions on Variables, each made afresh from a seed. */
const templates: Generator[] = [
  {
    id: "py.variables.names",
    concept: "py.variables",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "var-names",
    version: "1",
    make(rng) {
      const [p, q] = rng.pick(PAIRS);
      const a = rng.int(3, 15);
      const b = rng.int(2, 12);
      const result = rng.pick(["total", "result", "answer"]);
      const code = `${p} = ${a}\n${q} = ${b}\n${result} = ${p} * ${q}\nprint(${result}, ${p} + ${q})\n`;
      return {
        prompt: "What does this program print?",
        question: { kind: "output", code },
        key: { kind: "output", expected: `${a * b} ${a + b}` },
        explanation: `A name stands for the value it was given. ${result} is ${p} * ${q} = ${a} × ${b} = ${a * b}, and ${p} + ${q} is ${a + b}; print puts a space between them.`,
        hints: ["Replace each name by its value.", "print puts a space between its values."],
      };
    },
  },
  {
    id: "py.assignment.reassign",
    concept: "py.assignment",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "var-update",
    version: "1",
    make(rng) {
      const a = rng.int(2, 9);
      const b = rng.int(10, 20);
      const c = rng.int(2, 5);
      const form = rng.int(0, 2);
      if (form === 0) {
        const code = `x = ${a}\nx = x + ${b}\nx = x * ${c}\nprint(x)\n`;
        return {
          prompt: "What does this program print?",
          question: { kind: "output", code },
          key: { kind: "output", expected: String((a + b) * c) },
          explanation: `Python works out the right side with the value x has now, then gives x the result. x becomes ${a}, then ${a} + ${b} = ${a + b}, then ${a + b} × ${c} = ${(a + b) * c}.`,
          hints: ["The right side uses the value x has at that moment.", "Keep a running note of x after each line."],
        };
      }
      if (form === 1) {
        const code = `a = ${a}\nb = ${b}\na = b\nb = a\nprint(a, b)\n`;
        return {
          prompt: "This program tries to swap a and b. What does it print?",
          question: { kind: "output", code },
          key: { kind: "output", expected: `${b} ${b}` },
          explanation: `After a = b, both names refer to ${b}, and ${a} is gone. Then b = a gives b the value a has now, ${b}. So both print as ${b}.`,
          hints: ["After line 3, what is a?", "Does anything still remember the first value of a?"],
        };
      }
      const code = `x = ${a}\ny = x\nx = ${b}\nprint(x, y)\n`;
      return {
        prompt: "What does this program print?",
        question: { kind: "output", code },
        key: { kind: "output", expected: `${b} ${a}` },
        explanation: `y = x gives y the value x had at that moment, ${a}. Giving x a new value afterwards does not change y.`,
        hints: ["y = x copies the value x has on that line.", "Does changing x later change y?"],
      };
    },
  },
  {
    id: "py.tracing.value",
    concept: "py.tracing",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "var-trace",
    version: "1",
    make(rng) {
      const start = rng.int(20, 40);
      const steps: { code: string; apply: (t: number) => number }[] = rng.shuffle([
        (() => {
          const k = rng.int(3, 15);
          return { code: `total = total + ${k}`, apply: (t: number) => t + k };
        })(),
        (() => {
          const k = rng.int(2, 4);
          return { code: `total = total * ${k}`, apply: (t: number) => t * k };
        })(),
        (() => {
          const k = rng.int(2, 5);
          return { code: `total = total - ${k}`, apply: (t: number) => t - k };
        })(),
        (() => {
          const k = rng.int(2, 3);
          return { code: `total = total // ${k}`, apply: (t: number) => Math.floor(t / k) };
        })(),
      ]);
      const step = rng.int(2, 5);
      const code = `step = ${step}\ntotal = ${start}\n${steps[0].code}\n${steps[1].code}\ntotal = total + step\n${steps[2].code}\n${steps[3].code}\n`;
      let traced = start;
      traced = steps[0].apply(traced);
      traced = steps[1].apply(traced);
      traced += step;
      traced = steps[2].apply(traced);
      traced = steps[3].apply(traced);
      return {
        prompt: "What is the value of `total` after this runs?",
        question: { kind: "number", code },
        key: { kind: "number", value: traced },
        explanation: "Trace it line by line, keeping a table of each name's value: each line works out its right side with the values so far, then updates total.",
        hints: ["Write down total after every line.", "// rounds down to a whole number."],
        run: { value: "total" },
      };
    },
  },
];

export const generators = generated(templates);

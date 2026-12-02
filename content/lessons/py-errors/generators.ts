import "server-only";
import { pyFloat, stops, WORDS } from "@/content/shared";
import { shuffled } from "@/engine/review/types";
import { generated, type Generator } from "@/engine/learn/items";

const ERRORS = ["SyntaxError", "NameError", "TypeError", "ValueError", "ZeroDivisionError"] as const;

/** Questions on Errors and debugging, each made afresh from a seed. */
const templates: Generator[] = [
  {
    id: "py.tracebacks.line",
    concept: "py.tracebacks",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "err-type",
    version: "1",
    make(rng) {
      const a = rng.int(3, 40);
      const b = rng.int(2, 9);
      const word = rng.pick(WORDS);
      const safe = [`label = "${word}"`, `total = count * ${b}`, `print(label, total)`, `count = count + 1`];
      const broken = rng.pick([
        `size = int("${word}")`,
        `ratio = ${a} / (count - count)`,
        `print("${word}" + ${b})`,
        `prnt("${word}")`,
      ]);
      const at = rng.int(2, 5);
      const lines = [`count = ${a}`, ...safe];
      lines.splice(at - 1, 0, broken);
      // Lines after the error never run, so the program is cut there.
      const code = lines.slice(0, Math.min(lines.length, at + 1)).join("\n") + "\n";
      return {
        prompt: "This program stops with an error. Which line does the traceback point to?",
        question: { kind: "number", code },
        key: { kind: "number", value: at },
        explanation: `Python runs the lines in order and stops at the first one that fails. The traceback names that line, line ${at}, just above the error's name and message.`,
        hints: ["Run the lines in order: which is the first that cannot work?", "The traceback's last lines give the line number, then the error."],
        run: "line",
      };
    },
  },
  {
    id: "py.error-types.name",
    concept: "py.error-types",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "err-type",
    version: "1",
    make(rng) {
      const a = rng.int(2, 99);
      const word = rng.pick(WORDS);
      const cases: Record<(typeof ERRORS)[number], string> = {
        SyntaxError: `print("${word}", ${a}\n`,
        NameError: `${word} = ${a}\nprint(${word}s)\n`,
        TypeError: `n = ${a}\nprint("Total: " + n)\n`,
        ValueError: `n = int("${a}.5")\nprint(n)\n`,
        ZeroDivisionError: `n = ${a}\nprint(n % (n - ${a}))\n`,
      };
      const right = rng.pick(ERRORS);
      const { options, correct } = shuffled(
        rng,
        stops(right),
        rng.shuffle(ERRORS.filter((e) => e !== right)).slice(0, 3).map(stops),
      );
      const why: Record<(typeof ERRORS)[number], string> = {
        SyntaxError: "The bracket opened after print is never closed, so Python cannot read the program at all: a SyntaxError, before anything runs.",
        NameError: `The program asks for ${word}s, a name that was never given a value: a NameError.`,
        TypeError: "+ cannot join text and an int: a TypeError, an operation on the wrong type of value.",
        ValueError: `int can only read whole-number text, and "${a}.5" is not one: a ValueError, the right type with a value it cannot use.`,
        ZeroDivisionError: `n - ${a} is 0, and % by 0 has no answer: a ZeroDivisionError.`,
      };
      return {
        prompt: "What happens when this runs?",
        question: { kind: "choice", options, code: cases[right] },
        key: { kind: "choice", correct, options: options.length },
        explanation: why[right],
        hints: ["Can Python read every line, brackets and quotes included?", "Is every name defined, and does every operation suit its values?"],
        run: "error",
      };
    },
  },
  {
    id: "py.debugging.no-error",
    concept: "py.debugging",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "err-logic",
    version: "1",
    make(rng) {
      const a = rng.int(4, 20);
      const b = rng.int(4, 20);
      const form = rng.int(0, 2);
      if (form === 0) {
        return {
          prompt: "This program is meant to print the mean of the two scores. What does it actually print?",
          question: { kind: "output", code: `first = ${a}\nsecond = ${b}\nmean = first + second / 2\nprint(mean)\n` },
          key: { kind: "output", expected: pyFloat(a + b / 2) },
          explanation: `/ comes before +, so the program works out ${a} + (${b} / 2) = ${pyFloat(a + b / 2)}. The fix is brackets: (first + second) / 2.`,
          hints: ["Which is done first, + or /?", "There is no error, so the program prints something; work it out."],
        };
      }
      if (form === 1) {
        return {
          prompt: "This program is meant to add up two numbers typed as text. What does it actually print?",
          question: { kind: "output", code: `first = "${a}"\nsecond = "${b}"\nprint(first + second)\n` },
          key: { kind: "output", expected: `${a}${b}` },
          explanation: `Both values are text, so + joins them: "${a}" + "${b}" is "${a}${b}". The fix is int(first) + int(second).`,
          hints: ["Are first and second numbers or text?", "What does + do to two strings?"],
        };
      }
      return {
        prompt: "This program is meant to add the bonus to the total. What does it actually print?",
        question: { kind: "output", code: `total = ${a * 10}\nbonus = ${b}\ntotal + bonus\nprint(total)\n` },
        key: { kind: "output", expected: String(a * 10) },
        explanation: `Line 3 works out total + bonus and then throws the answer away, because nothing stores it. total is still ${a * 10}. The fix is total = total + bonus.`,
        hints: ["Does line 3 change total?", "Only an assignment gives a name a new value."],
      };
    },
  },
];

export const generators = generated(templates);

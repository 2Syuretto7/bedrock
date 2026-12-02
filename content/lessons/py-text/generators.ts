import "server-only";
import { commas, pyFloat, two, WORDS } from "@/content/shared";
import { generated, type Generator } from "@/engine/learn/items";

/** Questions on Text, each made afresh from a seed. */
const templates: Generator[] = [
  {
    id: "py.strings.join-repeat-len",
    concept: "py.strings",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "tx-join",
    version: "1",
    make(rng) {
      const [w1, w2] = two(rng, WORDS);
      const n = rng.int(2, 5);
      const mark = rng.pick(["-", "=", "*", "ab"]);
      const ending = rng.pick(["s", "!", "_v2"]);
      const lines = rng.shuffle([
        { code: `print(word + "${ending}")`, out: w1 + ending },
        { code: `print("${mark}" * ${n})`, out: mark.repeat(n) },
        { code: `print(len(word + " " + "${w2}"))`, out: String(w1.length + 1 + w2.length) },
        { code: `print("${w2}\\n" + word)`, out: `${w2}\n${w1}` },
      ]).slice(0, 3);
      const outs = lines.map((line) => line.out);
      return {
        prompt: "What does this program print?",
        question: { kind: "output", code: `word = "${w1}"\n${lines.map((l) => l.code).join("\n")}\n` },
        key: { kind: "output", expected: outs.join("\n") },
        explanation:
          "+ joins two strings end to end with nothing between them, * repeats a string, and len counts every character, spaces included. \\n inside quotes is one character, a new line.",
        hints: ["+ adds no space of its own.", "len counts spaces too; \\n starts a new line."],
      };
    },
  },
  {
    id: "py.conversion.str-int-float",
    concept: "py.conversion",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "tx-convert",
    version: "1",
    make(rng) {
      const x = rng.int(12, 95);
      const y = rng.int(2, 9);
      const lines = rng.shuffle([
        { code: "print(a + str(b))", out: `${x}${y}` },
        { code: "print(int(a) + b)", out: String(x + y) },
        { code: "print(float(a) * 2)", out: pyFloat(x * 2) },
        { code: "print(a * b)", out: String(x).repeat(y) },
        { code: "print(str(b) * 3)", out: String(y).repeat(3) },
      ]).slice(0, 3);
      return {
        prompt: "What does this program print?",
        question: { kind: "output", code: `a = "${x}"\nb = ${y}\n${lines.map((l) => l.code).join("\n")}\n` },
        key: { kind: "output", expected: lines.map((l) => l.out).join("\n") },
        explanation: `a is the text "${x}", not a number. + and * on text join and repeat it; int and float turn text into a number you can do arithmetic with, and str turns a number into text.`,
        hints: ["Is a a number or text?", "What does + do to two strings, and * to a string and an int?"],
      };
    },
  },
  {
    id: "py.f-strings.formats",
    concept: "py.f-strings",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "tx-fstring",
    version: "1",
    make(rng) {
      let m = rng.int(1001, 98999);
      if (m % 10 === 0 || m % 10 === 5) m += 2;
      const loss = m / 1000;
      const places = rng.pick([1, 2]);
      const rounded = (Math.round(m / 10 ** (3 - places)) / 10 ** places).toFixed(places);
      const count = rng.int(1000, 9_999_999);
      const step = rng.int(1, 99);
      const code = `step = ${step}\nloss = ${loss}\ncount = ${count}\nprint(f"step {step} loss {loss:.${places}f}")\nprint(f"{count:,} tokens")\n`;
      return {
        prompt: "What does this program print?",
        question: { kind: "output", code },
        key: { kind: "output", expected: `step ${step} loss ${rounded}\n${commas(count)} tokens` },
        explanation: `An f-string puts each value in braces into the text. After a colon, :.${places}f rounds to ${places} decimal place${places === 1 ? "" : "s"}, and :, puts a comma between thousands.`,
        hints: [`:.${places}f rounds to ${places} decimal place${places === 1 ? "" : "s"}.`, ":, puts commas between groups of three digits."],
      };
    },
  },
];

export const generators = generated(templates);

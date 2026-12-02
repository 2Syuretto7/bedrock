import "server-only";
import { prints, two, WORDS } from "@/content/shared";
import { shuffled } from "@/engine/review/types";
import { generated, type Generator } from "@/engine/learn/items";

/** Questions on Your first program: fresh each time, from these templates, each made afresh from a seed. */
const templates: Generator[] = [
  {
    id: "py.program.stops",
    concept: "py.program",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "fp-name-error",
    version: "1",
    make(rng) {
      const [first, last] = two(rng, WORDS);
      const a = rng.int(2, 9);
      const b = rng.int(2, 9);
      const lines = [`print("${first}")`, `print(${a} * ${b})`, `print(${last})`, `print("${first} ${last}")`];
      const order = rng.next() < 0.5 ? [0, 1, 2, 3] : [1, 0, 2, 3];
      const code = order.map((i) => lines[i]).join("\n") + "\n";
      const printed = order.slice(0, 2).map((i) => (i === 0 ? first : String(a * b)));
      return {
        prompt: "What does this program print? Type every line it prints, in order.",
        question: { kind: "output", code },
        key: { kind: "output", expected: printed.join("\n") },
        explanation: `Python runs the lines from the top, one at a time. The first two print, then line 3 asks for a name, ${last}, that was never given a value: Python stops there with a NameError, so line 4 never runs.`,
        hints: ["Run the lines in order, from the top.", `Line 3 has no quotes: is ${last} text, or a name?`],
      };
    },
  },
  {
    id: "py.print.sep-end",
    concept: "py.print",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "fp-sep-end",
    version: "1",
    make(rng) {
      const [w1, w2] = two(rng, WORDS);
      const a = rng.int(2, 12);
      const b = rng.int(2, 12);
      const sep = rng.pick(["-", ":", "/", ", "]);
      const end = rng.pick(["...", " ", "! "]);
      const forms = rng.shuffle([
        { code: `print("${w1}", ${a} * ${b})`, out: `${w1} ${a * b}`, joins: false },
        { code: `print("${w2}", ${a + b}, sep="${sep}")`, out: `${w2}${sep}${a + b}`, joins: false },
        { code: `print("${w1}", end="${end}")`, out: `${w1}${end}`, joins: true },
      ]);
      const last = { code: `print("${w2}")`, out: w2 };
      let output = "";
      for (const form of forms) output += form.joins ? form.out : `${form.out}\n`;
      output += last.out;
      const code = [...forms.map((f) => f.code), last.code].join("\n") + "\n";
      return {
        prompt: "What does this program print?",
        question: { kind: "output", code },
        key: { kind: "output", expected: output },
        explanation:
          "print puts a space between its values and a new line at the end. sep= changes what goes between the values, and end= changes what goes at the end, so after end= the next print carries on along the same line.",
        hints: ["Between values, print puts sep, which is a space unless you change it.", "end= replaces the new line, so the next print starts on the same line."],
      };
    },
  },
  {
    id: "py.literals.quotes",
    concept: "py.literals",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "fp-name-error",
    version: "1",
    make(rng) {
      const a = rng.int(3, 19);
      const b = rng.int(2, 9);
      const [symbol, value] = rng.pick([
        ["+", a + b],
        ["-", a - b],
        ["*", a * b],
      ] as const);
      const quoted = rng.next() < 0.5;
      const expression = `${a} ${symbol} ${b}`;
      const right = prints(quoted ? expression : String(value));
      const { options, correct } = shuffled(rng, right, [
        prints(quoted ? String(value) : expression),
        prints(`"${expression}"`),
        prints(`${a}${symbol}${b}`),
      ]);
      return {
        prompt: "What happens when this runs?",
        question: { kind: "choice", options, code: `print(${quoted ? `"${expression}"` : expression})\n` },
        key: { kind: "choice", correct, options: options.length },
        explanation: quoted
          ? `Quotes make text. Python prints the characters between the quotes exactly as they are, ${expression}, and does no arithmetic on them. The quotes themselves are not printed.`
          : `With no quotes, ${expression} is a calculation: Python works it out and prints the value, ${value}.`,
        hints: ["Are there quotes round what is printed?", "Text in quotes is printed as it is; a calculation is worked out first."],
        run: "stdout",
      };
    },
  },
  {
    id: "py.comments.skipped",
    concept: "py.comments",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "fp-order",
    version: "1",
    make(rng) {
      const words = rng.shuffle(WORDS).slice(0, 4);
      // Each line is printed, commented out, or printed with a comment after it.
      const kinds = rng.shuffle(["print", "hidden", "trailing", rng.pick(["print", "hidden", "trailing"] as const)] as const);
      const lines = words.map((word, i) => {
        if (kinds[i] === "hidden") return `# print("${word}")`;
        if (kinds[i] === "trailing") return `print("${word}")  # print("${words[(i + 1) % 4]}")`;
        return `print("${word}")`;
      });
      const printed = words.filter((_, i) => kinds[i] !== "hidden");
      return {
        prompt: "What does this program print?",
        question: { kind: "output", code: `# ${rng.pick(["A short program", "Some output", "Try it"])}\n${lines.join("\n")}\n` },
        key: { kind: "output", expected: printed.join("\n") },
        explanation:
          "Python ignores everything from a # to the end of its line. A line that starts with # does nothing, and on a line with code before the #, only the code runs.",
        hints: ["Everything after a # is a comment.", "On a line with code and then a #, the code still runs."],
      };
    },
  },
];

export const generators = generated(templates);

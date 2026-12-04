import "server-only";
import { choice, number, output, program, quick, short, slow } from "@/content/make";
import { prints, stops, two, WORDS } from "@/content/shared";
import { shuffled } from "@/engine/review/types";
import { generated, type Generator } from "@/engine/learn/items";
import type { Rng } from "@/engine/review/random";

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
        hints: [
          "Between values, print puts sep, which is a space unless you change it.",
          "end= replaces the new line, so the next print starts on the same line.",
        ],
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
        hints: [
          "Are there quotes round what is printed?",
          "Text in quotes is printed as it is; a calculation is worked out first.",
        ],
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
      const kinds = rng.shuffle([
        "print",
        "hidden",
        "trailing",
        rng.pick(["print", "hidden", "trailing"] as const),
      ] as const);
      const lines = words.map((word, i) => {
        if (kinds[i] === "hidden") return `# print("${word}")`;
        if (kinds[i] === "trailing") return `print("${word}")  # print("${words[(i + 1) % 4]}")`;
        return `print("${word}")`;
      });
      const printed = words.filter((_, i) => kinds[i] !== "hidden");
      return {
        prompt: "What does this program print?",
        question: {
          kind: "output",
          code: `# ${rng.pick(["A short program", "Some output", "Try it"])}\n${lines.join("\n")}\n`,
        },
        key: { kind: "output", expected: printed.join("\n") },
        explanation:
          "Python ignores everything from a # to the end of its line. A line that starts with # does nothing, and on a line with code before the #, only the code runs.",
        hints: ["Everything after a # is a comment.", "On a line with code and then a #, the code still runs."],
      };
    },
  },
];

/** Three different words, for programs that print a few lines. */
const three = (rng: Rng) => rng.shuffle(WORDS).slice(0, 3) as [string, string, string];
const lines = (xs: string[]) => xs.join("\n") + "\n";

/** The questions added to make a bank of twelve or more for each idea, as in Axiom. */
const more: Generator[] = [
  // A program runs top to bottom, one line at a time.
  quick({
    id: "py.program.in-order",
    concept: "py.program",
    slot: "fp-order",
    difficulty: -1,
    seconds: 30,
    make(rng) {
      const [a, b, c] = three(rng);
      const x = rng.int(3, 12);
      const y = rng.int(3, 12);
      const order = rng.shuffle([`print("${a}")`, `print(${x} * ${y})`, `print("${b}", "${c}")`]);
      const shown = order.map((line) => (line.includes("*") ? String(x * y) : line.includes(",") ? `${b} ${c}` : a));
      return output(lines(order), shown.join("\n"), {
        explanation:
          "Python runs the lines from the first to the last, finishing each before the next, so the output comes in the order the lines are written.",
        hints: ["Start at the top and work down.", "A calculation without quotes is worked out before it is printed."],
      });
    },
  }),
  quick({
    id: "py.program.before-it-stops",
    concept: "py.program",
    slot: "fp-name-error",
    make(rng) {
      const [a, b, c] = three(rng);
      const stop = rng.int(1, 2);
      const code = [`print("${a}")`, `print("${b}")`, `print("${c}")`];
      code.splice(stop, 0, `print(${rng.pick(["total", "answer", "result", "score"])})`);
      const printed = [a, b, c].slice(0, stop);
      return output(
        lines(code),
        printed.join("\n"),
        {
          explanation: `Python runs the lines in order. Line ${stop + 1} uses a name with no quotes and no value, so Python stops there with a NameError. Everything before it has already been printed, and nothing after it runs.`,
          hints: [
            "Which line has a word with no quotes round it?",
            "Lines before the error have already run; lines after it never do.",
          ],
        },
        "This program stops with an error. What does it print before it stops?",
      );
    },
  }),
  quick({
    id: "py.program.stopping-line",
    concept: "py.program",
    slot: "fp-name-error",
    make(rng) {
      const [a, b, c] = three(rng);
      const n = rng.int(2, 9);
      const code = [
        `# ${rng.pick(["A short report", "Three lines", "Printing words"])}`,
        `print("${a}")`,
        `print(${n} * ${n})`,
        `print("${b}")`,
        `print(${c})`,
      ];
      const extra = rng.int(0, 2);
      for (let i = 0; i < extra; i++)
        code.splice(1 + i, 0, `print("${WORDS[(WORDS.indexOf(c as (typeof WORDS)[number]) + i + 1) % WORDS.length]}")`);
      const line = code.length;
      return number(
        "Python stops with a `NameError`. Which line does the error point to? Count the comment as line 1.",
        line,
        {
          code: lines(code),
          run: "line",
          explanation: `Python reads down the program one line at a time. Only line ${line} uses a word without quotes, ${c}, so Python treats it as a name, finds nothing by that name and stops there.`,
          hints: ["Look for a word with no quotes round it.", "Comments count when you number the lines."],
        },
      );
    },
  }),
  quick({
    id: "py.program.syntax-or-name",
    concept: "py.program",
    slot: "fp-name-error",
    difficulty: 0.5,
    make(rng) {
      const [a, b] = two(rng, WORDS);
      const syntax = rng.next() < 0.5;
      const code = lines([`print("${a}")`, syntax ? `print("${b})` : `print(${b})`]);
      const right = stops(syntax ? "SyntaxError" : "NameError");
      return choice(
        rng,
        "How does this program end?",
        right,
        [stops(syntax ? "NameError" : "SyntaxError"), prints(b), prints(`"${b}"`)],
        {
          code,
          run: "error",
          explanation: syntax
            ? "The second line opens a quote that never closes, so the program is not valid Python. Python finds this before running anything, so it stops with a SyntaxError and prints nothing at all."
            : `The first line prints ${a}. The second has no quotes, so Python reads ${b} as a name, finds nothing by that name, and stops with a NameError.`,
          hints: ["Check each line's quotes: are there two of them?", "A word with no quotes is read as a name."],
        },
      );
    },
  }),
  quick({
    id: "py.program.nothing-runs",
    concept: "py.program",
    slot: "fp-name-error",
    difficulty: 0.5,
    make(rng) {
      const [a, b, c] = three(rng);
      const broken = rng.int(1, 2);
      const code = [`print("${a}")`, `print("${b}")`, `print("${c}")`];
      code[broken] = rng.pick([
        `print("${[a, b, c][broken]})`,
        `print("${[a, b, c][broken]}"`,
        `print "${[a, b, c][broken]}"`,
      ]);
      return choice(
        rng,
        "How many lines does this program print?",
        "None: it stops with `SyntaxError` before it runs",
        [
          `${broken === 1 ? "One" : "Two"}, then it stops with \`SyntaxError\``,
          "Three",
          `${broken === 1 ? "Two" : "One"}, then it stops with \`NameError\``,
        ],
        {
          code: lines(code),
          explanation: `Line ${broken + 1} is not valid Python. Python reads the whole program before it runs any of it, so a SyntaxError anywhere means not even the first line runs.`,
          hints: ["Is every line valid Python?", "When does Python find a SyntaxError: before running, or on the way?"],
        },
      );
    },
  }),
  short({
    id: "py.program.trace-long",
    seconds: 180,
    concept: "py.program",
    slot: "fp-fix",
    difficulty: 1,
    make(rng) {
      const [a, b, c] = three(rng);
      const x = rng.int(2, 9);
      const y = rng.int(11, 40);
      const code = [
        `# ${rng.pick(["A log of a run", "What happens first", "Order matters"])}`,
        `print("${a}", end=" ")`,
        `print(${x} * ${y})`,
        `# print("${b}")`,
        `print("${c}", ${y} - ${x}, sep=": ")`,
        `print()`,
        `print("${b}", end="!")`,
        `print("${a}")`,
      ];
      const expected = [`${a} ${x * y}`, `${c}: ${y - x}`, "", `${b}!${a}`].join("\n");
      return output(lines(code), expected, {
        explanation:
          'Follow the lines in order. end=" " keeps the next print on the same line, the commented line never runs, sep puts ": " between the two values, print() prints an empty line, and end="!" joins the last two words.',
        hints: [
          "Take one line at a time, and write down what is printed so far.",
          "After end=..., the next print carries on along the same line.",
        ],
      });
    },
  }),
  short({
    id: "py.program.first-error",
    seconds: 135,
    concept: "py.program",
    slot: "fp-fix",
    difficulty: 1,
    make(rng) {
      const [a, b, c] = three(rng);
      const code = [`print("${a}")`, `print(${b})`, `print("${c}")`, `print(${a})`];
      const pad = rng.int(0, 2);
      for (let i = 0; i < pad; i++) code.unshift(`# ${rng.pick(["note", "step", "check"])} ${i + 1}`);
      const line = pad + 2;
      return number(
        "Two lines of this program use a name that does not exist. Which line number does Python's error point to?",
        line,
        {
          code: lines(code),
          run: "line",
          explanation: `Python runs from the top and stops at the first line it cannot carry out. Line ${line} is the first to use a word without quotes, so the error points there, and the later mistake is never reached.`,
          hints: ["Python stops at the first problem it meets.", "Comment lines still count when you number lines."],
        },
      );
    },
  }),
  slow({
    id: "py.program.write-order",
    concept: "py.program",
    slot: "fp-fix",
    difficulty: 0,
    make(rng) {
      const [a, b, c] = three(rng);
      const wrong = rng.pick([
        [1, 0, 2],
        [0, 2, 1],
        [2, 1, 0],
        [1, 2, 0],
        [2, 0, 1],
      ]);
      const words = [a, b, c];
      return program(
        `This program prints its three words in the wrong order. Change it so that it prints\n\n\`\`\`text\n${a}\n${b}\n${c}\n\`\`\`\n\nwith each word on its own line.`,
        {
          fileName: "order.py",
          starterCode: lines(wrong.map((i) => `print("${words[i]}")`)),
          tests: `def test_three_lines():\n    expect_equal(output().count("\\n"), 3)\n\n\ndef test_in_order():\n    expect_equal(output(), "${a}\\n${b}\\n${c}\\n")\n`,
        },
        lines(words.map((w) => `print("${w}")`)),
        [
          "Python prints the lines in the order they are written.",
          `Which line should come first, to print ${a} first?`,
        ],
      );
    },
  }),
  slow({
    id: "py.program.write-fix",
    concept: "py.program",
    slot: "fp-fix",
    difficulty: 1,
    make(rng) {
      const [a, b] = two(rng, WORDS);
      const n = rng.int(2, 9);
      const m = rng.int(11, 30);
      return program(
        `Fix the program so that it prints\n\n\`\`\`text\n${a}\n${b} ${n * m}\n\`\`\``,
        {
          fileName: "fix.py",
          starterCode: lines([`print(${a})`, `print("${b}" ${n} * ${m})`]),
          tests: `def test_first_line():\n    expect_equal(output().split("\\n")[0], "${a}")\n\n\ndef test_both_lines():\n    expect_equal(output(), "${a}\\n${b} ${n * m}\\n")\n`,
        },
        lines([`print("${a}")`, `print("${b}", ${n} * ${m})`]),
        [
          "Run it and read the last line of the error first.",
          "Text needs quotes, and separate values need a comma between them.",
        ],
      );
    },
  }),

  // print shows values: commas, empty lines, sep and end.
  quick({
    id: "py.print.commas",
    concept: "py.print",
    slot: "fp-two-values",
    difficulty: -1,
    seconds: 30,
    make(rng) {
      const [a, b] = two(rng, WORDS);
      const x = rng.int(2, 15);
      const y = rng.int(2, 15);
      return output(`print("${a}", ${x} + ${y}, "${b}")\n`, `${a} ${x + y} ${b}`, {
        explanation:
          "print shows its values on one line with a single space between each. The sum is worked out first, because it has no quotes.",
        hints: ["Commas separate the values print shows.", "What goes between values by default?"],
      });
    },
  }),
  quick({
    id: "py.print.empty-line",
    concept: "py.print",
    slot: "fp-two-values",
    seconds: 30,
    make(rng) {
      const [a, b, c] = three(rng);
      const gaps = rng.pick([[1], [2], [1, 2]]);
      const code: string[] = [];
      const shown: string[] = [];
      [a, b, c].forEach((w, i) => {
        code.push(`print("${w}")`);
        shown.push(w);
        if (gaps.includes(i + 1)) {
          code.push("print()");
          shown.push("");
        }
      });
      return output(
        lines(code),
        shown.join("\n"),
        {
          explanation:
            "print() with nothing in its brackets prints an empty line, and each print moves to a new line when it finishes.",
          hints: ["What does print() with empty brackets show?", "Type an empty line where the program prints one."],
        },
        "What does this program print? Type an empty line where it prints one.",
      );
    },
  }),
  quick({
    id: "py.print.sep-values",
    concept: "py.print",
    slot: "fp-sep-end",
    make(rng) {
      const [a, b, c] = three(rng);
      const sep = rng.pick(["-", "/", " | ", ", ", ""]);
      return output(`print("${a}", "${b}", "${c}", sep="${sep}")\n`, [a, b, c].join(sep), {
        explanation: `sep is what print puts between its values. Here it is "${sep}", so that goes between the words instead of a space.`,
        hints: ["sep replaces the space between values.", "Nothing goes before the first value or after the last."],
      });
    },
  }),
  quick({
    id: "py.print.end-joins",
    concept: "py.print",
    slot: "fp-sep-end",
    make(rng) {
      const [a, b, c] = three(rng);
      const end = rng.pick(["", " ", "-", "..."]);
      const joined = rng.int(1, 2);
      const code = [
        `print("${a}", end="${end}")`,
        joined === 2 ? `print("${b}", end="${end}")` : `print("${b}")`,
        `print("${c}")`,
      ];
      const shown = joined === 2 ? `${a}${end}${b}${end}${c}` : `${a}${end}${b}\n${c}`;
      return output(lines(code), shown, {
        explanation:
          "end is what print puts after its last value, a new line unless you change it. With end changed, the next print carries on along the same line.",
        hints: [
          "Which prints still end with a new line?",
          "end replaces the new line, so the next print starts on the same line.",
        ],
      });
    },
  }),
  quick({
    id: "py.print.label-sum",
    concept: "py.print",
    slot: "fp-two-values",
    seconds: 30,
    make(rng) {
      const label = rng.pick(["Total:", "Seconds:", "Steps:", "Tokens:", "Layers:"]);
      const x = rng.int(3, 12);
      const y = rng.int(3, 12);
      const z = rng.int(2, 20);
      return output(`print("${label}", ${x} * ${y}, "+", ${z})\n`, `${label} ${x * y} + ${z}`, {
        explanation: `print works out ${x} * ${y} first, because it has no quotes, then shows each value with one space between: the label, the product, the text +, and ${z}. The + is in quotes, so it is printed, not used.`,
        hints: ["Which parts are in quotes?", "One space goes between each pair of values."],
      });
    },
  }),
  slow({
    id: "py.print.write-sep",
    concept: "py.print",
    slot: "fp-write-lines",
    difficulty: 0,
    make(rng) {
      const [a, b, c] = three(rng);
      const sep = rng.pick(["-", "/", ":", " | "]);
      return program(
        `Use one \`print\` with three values and \`sep\` to print exactly\n\n\`\`\`text\n${[a, b, c].join(sep)}\n\`\`\``,
        {
          fileName: "sep.py",
          starterCode: `print("${a}", "${b}", "${c}")\n`,
          tests: `def test_one_line():\n    expect_equal(output().count("\\n"), 1)\n\n\ndef test_joined():\n    expect_equal(output(), "${[a, b, c].join(sep)}\\n")\n`,
        },
        `print("${a}", "${b}", "${c}", sep="${sep}")\n`,
        [
          "sep is set by name inside the brackets, after the values.",
          "What should go between the words instead of a space?",
        ],
      );
    },
  }),
  slow({
    id: "py.print.write-end",
    concept: "py.print",
    slot: "fp-write-lines",
    difficulty: 0.5,
    make(rng) {
      const [a, b, c] = three(rng);
      const end = rng.pick(["...", " ", "-", "!"]);
      return program(
        `This program prints three lines. Change it so the first two words share a line, joined by \`${end}\`, and the third word is on the next line:\n\n\`\`\`text\n${a}${end}${b}\n${c}\n\`\`\``,
        {
          fileName: "end.py",
          starterCode: lines([`print("${a}")`, `print("${b}")`, `print("${c}")`]),
          tests: `def test_two_lines():\n    expect_equal(output().count("\\n"), 2)\n\n\ndef test_joined():\n    expect_equal(output(), "${a}${end}${b}\\n${c}\\n")\n`,
        },
        lines([`print("${a}", end="${end}")`, `print("${b}")`, `print("${c}")`]),
        ["Which print should not finish with a new line?", "end replaces the new line print puts at the end."],
      );
    },
  }),
  short({
    id: "py.print.sep-and-end",
    seconds: 120,
    concept: "py.print",
    slot: "fp-sep-end",
    difficulty: 1,
    make(rng) {
      const [a, b, c] = three(rng);
      const sep = rng.pick(["-", "/", ", "]);
      const end = rng.pick(["; ", "...", " | "]);
      const x = rng.int(2, 9);
      const code = [
        `print("${a}", ${x} * ${x}, sep="${sep}", end="${end}")`,
        `print("${b}", "${c}", sep="${end}")`,
        `print("${a}", end="")`,
        `print()`,
      ];
      return output(lines(code), `${a}${sep}${x * x}${end}${b}${end}${c}\n${a}`, {
        explanation:
          "Each print uses its own sep and end. The first ends with its end text instead of a new line, so the second carries on along the same line. The third ends with nothing, and print() then just finishes the line.",
        hints: [
          "Work out one print at a time, and keep track of where the cursor is.",
          "sep goes between values; end goes after the last one.",
        ],
      });
    },
  }),

  // Literals: numbers and text written into a program.
  quick({
    id: "py.literals.quoted-or-not",
    concept: "py.literals",
    slot: "fp-quotes",
    difficulty: -1,
    seconds: 30,
    make(rng) {
      const x = rng.int(2, 12);
      const y = rng.int(2, 12);
      const op = rng.pick(["+", "-", "*"] as const);
      const value = op === "+" ? x + y : op === "-" ? x - y : x * y;
      const first = rng.next() < 0.5;
      const code = first
        ? [`print("${x} ${op} ${y}")`, `print(${x} ${op} ${y})`]
        : [`print(${x} ${op} ${y})`, `print("${x} ${op} ${y}")`];
      const shown = first ? [`${x} ${op} ${y}`, String(value)] : [String(value), `${x} ${op} ${y}`];
      return output(lines(code), shown.join("\n"), {
        explanation:
          "In quotes, the characters are a string and are printed exactly as written. Without quotes, Python works out the calculation and prints its value.",
        hints: ["Which line has quotes?", "A calculation without quotes is worked out first."],
      });
    },
  }),
  quick({
    id: "py.literals.text-or-name",
    concept: "py.literals",
    slot: "fp-name-error",
    make(rng) {
      const word = rng.pick(WORDS);
      const quoted = rng.next() < 0.5;
      return choice(
        rng,
        "What happens when this runs?",
        quoted ? prints(word) : stops("NameError"),
        quoted
          ? [stops("NameError"), stops("SyntaxError"), prints(`"${word}"`)]
          : [prints(word), stops("SyntaxError"), prints(`"${word}"`)],
        {
          code: `print(${quoted ? `"${word}"` : word})\n`,
          run: quoted ? "stdout" : "error",
          explanation: quoted
            ? `"${word}" is a string literal, so print shows the characters between the quotes, without the quotes.`
            : `Without quotes, ${word} is read as a name, not as text. Nothing has that name, so Python stops with a NameError.`,
          hints: ["Are there quotes round the word?", "Without quotes, Python looks for something with that name."],
        },
      );
    },
  }),
  quick({
    id: "py.literals.negative",
    concept: "py.literals",
    slot: "fp-quotes",
    seconds: 30,
    make(rng) {
      const x = rng.int(2, 9);
      const y = rng.int(10, 30);
      return output(`print(-${x}, "-${x}", ${y} + -${x})\n`, `-${x} -${x} ${y - x}`, {
        explanation: `-${x} is a number literal and "-${x}" is a string; both print the same characters. ${y} + -${x} is a calculation, worked out to ${y - x}.`,
        hints: ["A minus sign in front of a number is part of the literal.", "Which part is a calculation?"],
      });
    },
  }),
  quick({
    id: "py.literals.count-literals",
    concept: "py.literals",
    slot: "fp-quotes",
    difficulty: 0.5,
    make(rng) {
      const [a, b] = two(rng, WORDS);
      const x = rng.int(2, 9);
      const y = rng.int(2, 9);
      const forms = rng.pick([
        { code: `print("${a}", ${x}, "${b}")`, n: 3 },
        { code: `print("${a}", ${x} * ${y})`, n: 3 },
        { code: `print("${x} * ${y}", "${b}")`, n: 2 },
        { code: `print(${x}, ${y}, ${x} + ${y})`, n: 4 },
      ]);
      const code = `${forms.code}\n`;
      return number(
        "How many literals, numbers or strings written directly into the code, does this line contain?",
        forms.n,
        {
          code,
          // Python's own tokenizer counts the number and string literals.
          run: {
            value: `len([t for t in __import__("tokenize").generate_tokens(__import__("io").StringIO(${JSON.stringify(code)}).readline) if t.type in (__import__("token").NUMBER, __import__("token").STRING)])`,
          },
          explanation:
            "A literal is a value written directly into the program: each number on its own and each string in quotes counts once. Everything between one pair of quotes is a single string, however many characters it holds.",
          hints: [
            "A string in quotes is one literal, however long.",
            "Count each number that is written out on its own.",
          ],
        },
      );
    },
  }),
  slow({
    id: "py.literals.write-sum",
    concept: "py.literals",
    slot: "fp-write-seconds",
    difficulty: 0,
    make(rng) {
      const x = rng.int(12, 60);
      const y = rng.int(2, 24);
      const thing = rng.pick([
        { what: `minutes in ${y} hours`, a: 60, b: y },
        { what: `hours in ${y} days`, a: 24, b: y },
        { what: `days in ${y} weeks`, a: 7, b: y },
        { what: `seconds in ${x} minutes`, a: 60, b: x },
      ]);
      return program(
        `Print the number of ${thing.what}, as a number on a line of its own. Let Python do the multiplying.`,
        {
          fileName: "times.py",
          starterCode: `print("${thing.a} * ${thing.b}")\n`,
          tests: `def test_one_line():\n    expect_equal(output().count("\\n"), 1)\n\n\ndef test_value():\n    expect_equal(output(), "${thing.a * thing.b}\\n")\n`,
        },
        `print(${thing.a} * ${thing.b})\n`,
        ["In quotes, the sum is text and is printed as written.", "Take the quotes away so that Python works it out."],
      );
    },
  }),
  slow({
    id: "py.literals.write-label",
    concept: "py.literals",
    slot: "fp-write-seconds",
    difficulty: 0.5,
    make(rng) {
      const label = rng.pick(["Answer", "Total", "Result", "Score"]);
      const x = rng.int(3, 15);
      const y = rng.int(3, 15);
      return program(
        `Print \`${label}: ${x} * ${y} =\` followed by the value of ${x} times ${y}, all on one line, as in\n\n\`\`\`text\n${label}: ${x} * ${y} = ${x * y}\n\`\`\`\n\nLet Python work the product out.`,
        {
          fileName: "label.py",
          starterCode: `# Print the label, then the product.\n`,
          tests: `def test_one_line():\n    expect_equal(output().count("\\n"), 1)\n\n\ndef test_line():\n    expect_equal(output(), "${label}: ${x} * ${y} = ${x * y}\\n")\n`,
        },
        `print("${label}: ${x} * ${y} =", ${x} * ${y})\n`,
        [
          "One value is text, in quotes; the other is a calculation, without them.",
          "print puts a space between its values for you.",
        ],
      );
    },
  }),
  short({
    id: "py.literals.mixed",
    seconds: 135,
    concept: "py.literals",
    slot: "fp-quotes",
    difficulty: 1,
    make(rng) {
      const x = rng.int(2, 9);
      const y = rng.int(2, 9);
      const z = rng.int(10, 20);
      const code = [
        `print("${x}" , "${y}")`,
        `print(${x}, ${y}, sep="")`,
        `print("${x} + ${y}", ${x} + ${y}, sep=" = ")`,
        `print(${z} - ${x} * ${y})`,
      ];
      return output(lines(code), [`${x} ${y}`, `${x}${y}`, `${x} + ${y} = ${x + y}`, String(z - x * y)].join("\n"), {
        explanation: `Strings print as written and numbers print as their value. sep="" joins the two numbers with nothing between them, so they look like one number. The last line multiplies first, then subtracts, giving ${z - x * y}.`,
        hints: [
          "Take one line at a time.",
          "In the last line, Python multiplies before it subtracts, as in school arithmetic.",
        ],
      });
    },
  }),
  short({
    id: "py.literals.which-prints",
    seconds: 105,
    concept: "py.literals",
    slot: "fp-name-error",
    difficulty: 0.5,
    version: "2",
    make(rng) {
      const x = rng.int(2, 9);
      const y = rng.int(2, 9);
      const code = lines([`print("${x} times ${y}")`, `print("${x} * ${y}")`, `print(${x} * ${y})`]);
      return output(code, `${x} times ${y}\n${x} * ${y}\n${x * y}`, {
        explanation: `Text in quotes is printed exactly as it is written, so the first two lines print their text, the * included. Only the last line has no quotes, so Python works out ${x} * ${y} and prints ${x * y}.`,
        hints: [
          "Which lines have their text inside quotes?",
          "Python works out a calculation only when it is not in quotes.",
        ],
      });
    },
  }),

  // Comments.
  quick({
    id: "py.comments.trailing",
    concept: "py.comments",
    slot: "fp-order",
    seconds: 30,
    make(rng) {
      const [a, b] = two(rng, WORDS);
      const x = rng.int(2, 9);
      const y = rng.int(2, 9);
      return output(lines([`print("${a}")  # print("${b}")`, `print(${x} * ${y})  # ${x} + ${y}`]), `${a}\n${x * y}`, {
        explanation:
          "Code before a # runs as usual; the comment after it is skipped. So each line prints only what is in front of its #.",
        hints: ["Where does each comment start?", "Code before the # still runs."],
      });
    },
  }),
  quick({
    id: "py.comments.switched-off",
    concept: "py.comments",
    slot: "fp-order",
    seconds: 30,
    make(rng) {
      const words = rng.shuffle(WORDS).slice(0, 4);
      const off = rng.shuffle([0, 1, 2, 3]).slice(0, rng.int(1, 2));
      const code = words.map((w, i) => (off.includes(i) ? `# print("${w}")` : `print("${w}")`));
      return number("How many lines does this program print?", 4 - off.length, {
        code: lines(code),
        run: "lines",
        explanation: `A line that starts with # is a comment, and Python skips it. ${off.length} of the four lines are switched off that way, so ${4 - off.length} print.`,
        hints: ["Which lines start with #?", "A commented-out line does nothing at all."],
      });
    },
  }),
  quick({
    id: "py.comments.hash-in-text",
    concept: "py.comments",
    slot: "fp-order",
    difficulty: 0.5,
    make(rng) {
      const word = rng.pick(WORDS);
      const n = rng.int(1, 99);
      return output(lines([`print("${word} #${n}")  # a ${word}`, `# print("${n}")`]), `${word} #${n}`, {
        explanation:
          "A # inside a string is just a character of the text. The comment starts at the first # outside the quotes, and the second line is all comment.",
        hints: [
          "Is the first # inside the quotes or outside them?",
          "A comment starts at a # that is not inside a string.",
        ],
      });
    },
  }),
  quick({
    id: "py.comments.which-runs",
    concept: "py.comments",
    slot: "fp-order",
    make(rng) {
      const word = rng.pick(WORDS);
      const x = rng.int(2, 9);
      const forms = [
        { line: `print("${word}")  # ${x}`, does: word },
        { line: `print(${x})  # print("${word}")`, does: String(x) },
        { line: `print("# ${word}")`, does: `# ${word}` },
      ];
      const pick = rng.pick(forms);
      const right = prints(pick.does);
      return choice(
        rng,
        "What does this line print?",
        right,
        [prints(word), prints(String(x)), prints(`# ${word}`), prints(`${word}  # ${x}`)]
          .filter((o) => o !== right)
          .slice(0, 3),
        {
          code: `${pick.line}\n`,
          run: "stdout",
          explanation:
            "A comment runs from a # outside any quotes to the end of the line. Code in front of it runs; a # inside quotes is part of the text.",
          hints: ["Find the first # that is not inside quotes.", "Everything after it is skipped."],
        },
      );
    },
  }),
  quick({
    id: "py.comments.line-numbers",
    concept: "py.comments",
    slot: "fp-name-error",
    difficulty: 0.5,
    make(rng) {
      const [a, b] = two(rng, WORDS);
      const notes = rng.int(1, 3);
      const code = [
        ...Array.from({ length: notes }, (_, i) => `# ${["Setup", "Print a word", "Then the broken line"][i]}`),
        `print("${a}")`,
        `print(${b})`,
      ];
      return number("This program stops with a `NameError`. Which line number does the error point to?", notes + 2, {
        code: lines(code),
        run: "line",
        explanation: `Comments are skipped when the program runs, but they still take up lines in the file. The broken print is line ${notes + 2}.`,
        hints: ["Which line uses a word with no quotes?", "Count the comment lines too."],
      });
    },
  }),
  slow({
    id: "py.comments.switch-off",
    concept: "py.comments",
    slot: "fp-order",
    difficulty: 0,
    make(rng) {
      const [a, b, c] = three(rng);
      const off = rng.int(0, 2);
      const words = [a, b, c];
      const kept = words.filter((_, i) => i !== off);
      return program(
        `Switch off the line that prints \`${words[off]}\` with a comment, without deleting it, so the program prints\n\n\`\`\`text\n${kept.join("\n")}\n\`\`\``,
        {
          fileName: "comment.py",
          starterCode: lines(words.map((w) => `print("${w}")`)),
          tests: `def test_two_lines():\n    expect_equal(output().count("\\n"), 2)\n\n\ndef test_kept():\n    expect_equal(output(), "${kept.join("\\n")}\\n")\n`,
        },
        lines(words.map((w, i) => (i === off ? `# print("${w}")` : `print("${w}")`))),
        ["Put a # at the very start of the line.", "Python skips everything from the # to the end of the line."],
      );
    },
  }),
  short({
    id: "py.comments.trace",
    seconds: 150,
    concept: "py.comments",
    slot: "fp-order",
    difficulty: 1,
    make(rng) {
      const [a, b, c] = three(rng);
      const x = rng.int(2, 9);
      const code = [
        `# print("${a}")`,
        `print("${b}")  # then ${c}`,
        `print("#", ${x} * ${x})`,
        `print("${c} # ${a}")`,
        `# print(${x})`,
        `print(${x}, "${a}")  # print(${x} * 2)`,
      ];
      return output(lines(code), [b, `# ${x * x}`, `${c} # ${a}`, `${x} ${a}`].join("\n"), {
        explanation:
          "Whole-line comments do nothing, code before a trailing comment runs, and a # inside quotes is printed like any other character.",
        hints: ["For each line, find the first # outside quotes.", "A # inside a string is just text."],
      });
    },
  }),
  short({
    id: "py.comments.count-skipped",
    seconds: 120,
    concept: "py.comments",
    slot: "fp-order",
    difficulty: 0.5,
    make(rng) {
      const words = rng.shuffle(WORDS).slice(0, 5);
      const kinds = words.map(() => rng.pick(["run", "off", "trailing", "text"] as const));
      if (!kinds.includes("text")) kinds[rng.int(0, 4)] = "text";
      const code = words.map((w, i) =>
        kinds[i] === "off"
          ? `# print("${w}")`
          : kinds[i] === "trailing"
            ? `print("${w}")  # print("${w}")`
            : kinds[i] === "text"
              ? `print("# ${w}")`
              : `print("${w}")`,
      );
      const n = kinds.filter((k) => k !== "off").length;
      return number("How many lines does this program print?", n, {
        code: lines(code),
        run: "lines",
        explanation:
          "Only lines that start with # are skipped completely. A trailing comment leaves the code before it running, and a # inside quotes is just text, so those lines print too.",
        hints: ["Which lines start with #?", "A # inside a string does not start a comment."],
      });
    },
  }),
  slow({
    id: "py.comments.write-notes",
    concept: "py.comments",
    slot: "fp-order",
    difficulty: 0.5,
    make(rng) {
      const [a] = two(rng, WORDS);
      const x = rng.int(3, 12);
      return program(
        `This program should print \`${a}\` and then \`${x * 60}\`, each on its own line. Someone has written their notes as plain text, so it will not run. Turn every note into a comment, leaving the code as it is.`,
        {
          fileName: "notes.py",
          starterCode: lines([
            `Print the word first`,
            `print("${a}")`,
            `Then the minutes in ${x} hours`,
            `print(${x} * 60)`,
          ]),
          tests: `def test_word():\n    expect_equal(output().split("\\n")[0], "${a}")\n\n\ndef test_both_lines():\n    expect_equal(output(), "${a}\\n${x * 60}\\n")\n`,
        },
        lines([`# Print the word first`, `print("${a}")`, `# Then the minutes in ${x} hours`, `print(${x} * 60)`]),
        ["Which lines are not Python?", "A # at the start of a line makes the whole line a comment."],
      );
    },
  }),
  slow({
    id: "py.comments.swap",
    concept: "py.comments",
    slot: "fp-order",
    difficulty: 0.5,
    make(rng) {
      const [a, b, c] = three(rng);
      const words = [a, b, c];
      const on = rng.int(0, 2);
      let off = rng.int(0, 2);
      if (off === on) off = (on + 1) % 3;
      const wanted = words.filter((_, i) => i !== off);
      return program(
        `Change only the \`#\` signs, adding or removing them, so that the program prints\n\n\`\`\`text\n${wanted.join("\n")}\n\`\`\``,
        {
          fileName: "switch.py",
          starterCode: lines(words.map((w, i) => (i === on ? `# print("${w}")` : `print("${w}")`))),
          tests: `def test_two_lines():\n    expect_equal(output().count("\\n"), 2)\n\n\ndef test_words():\n    expect_equal(output(), "${wanted.join("\\n")}\\n")\n`,
        },
        lines(words.map((w, i) => (i === off ? `# print("${w}")` : `print("${w}")`))),
        [
          "Which line runs now that should not, and which is skipped that should run?",
          "A # at the start switches a line off; taking it away switches the line back on.",
        ],
      );
    },
  }),
];

export const generators = generated([...templates, ...more]);

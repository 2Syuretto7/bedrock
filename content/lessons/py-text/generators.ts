import "server-only";
import { choice, number, output, program, pyText, quick, short, slow, withTries } from "@/content/make";
import { commas, prints, pyFloat, stops, two, WORDS } from "@/content/shared";
import { generated, type Generator } from "@/engine/learn/items";
import { reading } from "./reading";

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
      const lines = rng
        .shuffle([
          { code: `print(word + "${ending}")`, out: w1 + ending },
          { code: `print("${mark}" * ${n})`, out: mark.repeat(n) },
          { code: `print(len(word + " " + "${w2}"))`, out: String(w1.length + 1 + w2.length) },
          { code: `print("${w2}\\n" + word)`, out: `${w2}\n${w1}` },
        ])
        .slice(0, 3);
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
      const lines = rng
        .shuffle([
          { code: "print(a + str(b))", out: `${x}${y}` },
          { code: "print(int(a) + b)", out: String(x + y) },
          { code: "print(float(a) * 2)", out: pyFloat(x * 2) },
          { code: "print(a * b)", out: String(x).repeat(y) },
          { code: "print(str(b) * 3)", out: String(y).repeat(3) },
        ])
        .slice(0, 3);
      return {
        prompt: "What does this program print?",
        question: { kind: "output", code: `a = "${x}"\nb = ${y}\n${lines.map((l) => l.code).join("\n")}\n` },
        key: { kind: "output", expected: lines.map((l) => l.out).join("\n") },
        explanation: `a is the text "${x}", not a number. + and * on text join and repeat it; int and float turn text into a number you can do arithmetic with, and str turns a number into text.`,
        hints: ["Is `a` a number or text?", "What does + do to two strings, and * to a string and an int?"],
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
        hints: [
          `:.${places}f rounds to ${places} decimal place${places === 1 ? "" : "s"}.`,
          ":, puts commas between groups of three digits.",
        ],
      };
    },
  },
];

const lines = (xs: string[]) => xs.join("\n") + "\n";
/** x with `places` decimals and commas between thousands, as Python's :,.2f shows it; x must not sit on a tie. */
const fixedCommas = (x: number, places: number) => {
  const [whole, part] = Math.abs(x).toFixed(places).split(".");
  return `${x < 0 ? "-" : ""}${commas(Number(whole))}${part ? `.${part}` : ""}`;
};
/** Whole numbers to write as text. */
const DIGITS = ["12", "7", "42", "300", "5", "64", "19", "8"] as const;

const more: Generator[] = [
  // Strings: quotes, escapes, + and *, len.
  quick({
    id: "py.strings.len",
    concept: "py.strings",
    slot: "tx-join",
    make(rng) {
      const [a, b] = two(rng, WORDS);
      const k = rng.int(2, 5);
      const rows = rng
        .shuffle([
          { code: `print(len("${a} ${b}"))`, out: String(a.length + b.length + 1) },
          { code: `print(len("${a}" * ${k}))`, out: String(a.length * k) },
          { code: `print(len("${b}" + "${a}"))`, out: String(a.length + b.length) },
        ])
        .slice(0, 2);
      return output(lines(rows.map((r) => r.code)), rows.map((r) => r.out).join("\n"), {
        explanation: `len counts every character, spaces included. "${a}" has ${a.length} characters and "${b}" has ${b.length}; joining adds their lengths, and repeating ${k} times multiplies by ${k}.`,
        hints: ["Count the characters in each word.", "A space is a character too."],
      });
    },
  }),
  quick({
    id: "py.strings.escapes",
    concept: "py.strings",
    slot: "tx-escape",
    make(rng) {
      const [a, b, c] = rng.shuffle(WORDS).slice(0, 3);
      const form = rng.int(0, 2);
      if (form === 0) {
        return output(`print("${a}\\n${b}\\n${c}")\n`, `${a}\n${b}\n${c}`, {
          explanation: "\\n is one character, a new line, so the text breaks onto a new line wherever it appears.",
          hints: ["What does \\n stand for?", "How many lines does one print make here?"],
        });
      }
      if (form === 1) {
        return output(`print("${a} \\"${b}\\" ${c}")\n`, `${a} "${b}" ${c}`, {
          explanation: '\\" puts a double quote inside a string that is itself in double quotes, without ending it.',
          hints: ['What does \\" stand for?', "Does the string end at the second quote mark?"],
        });
      }
      return output(`print("${a}\\\\n${b}")\n`, `${a}\\n${b}`, {
        explanation:
          "\\\\ is a single backslash, so \\\\n is a backslash followed by the letter n, not a new line. The text stays on one line.",
        hints: [
          "Two backslashes in the code make one in the output.",
          "Is the n after the backslashes part of an escape?",
        ],
      });
    },
  }),
  quick({
    id: "py.strings.quotes",
    concept: "py.strings",
    slot: "tx-escape",
    make(rng) {
      const [a, b] = two(rng, WORDS);
      const rows = rng.shuffle([
        { code: `print('She said "${a}"')`, out: `She said "${a}"` },
        { code: `print("It's ${b}")`, out: `It's ${b}` },
        { code: `print('${a}' + "${b}")`, out: `${a}${b}` },
      ]);
      return output(lines(rows.map((r) => r.code)), rows.map((r) => r.out).join("\n"), {
        explanation:
          "Single and double quotes make the same kind of string. Using one kind outside lets you put the other kind inside without an escape.",
        hints: [
          "Which quote marks start and end each string?",
          "A quote of the other kind inside is just a character.",
        ],
      });
    },
  }),
  quick({
    id: "py.strings.join",
    concept: "py.strings",
    slot: "tx-join",
    make(rng) {
      const [x, y] = two(rng, WORDS);
      const k = rng.int(2, 3);
      return output(
        lines([`a = "${x}"`, `b = "${y}"`, `print(a + b)`, `print(a + " " + b)`, `print(b * ${k})`]),
        `${x}${y}\n${x} ${y}\n${y.repeat(k)}`,
        {
          explanation:
            "+ joins two strings end to end, with nothing between them unless you add a space yourself. * repeats a string a whole number of times.",
          hints: ["Does + put a space between the strings?", "* repeats the string."],
        },
      );
    },
  }),
  short({
    id: "py.strings.count",
    seconds: 75,
    concept: "py.strings",
    slot: "tx-escape",
    make(rng) {
      const [a, b] = two(rng, WORDS);
      const parts = rng.shuffle([`${a}`, `${b}`, "\\n", "\\t", " "]);
      const text = parts.join("");
      const length = parts.reduce((n, p) => n + (p.startsWith("\\") ? 1 : p.length), 0);
      return number("How many characters long is `text`?", length, {
        code: `text = "${text}"\n`,
        run: { value: "len(text)" },
        explanation: `Each escape, such as \\n or \\t, is a single character, and a space counts too. ${a} has ${a.length} and ${b} has ${b.length}, so the total is ${length}.`,
        hints: ["How many characters is each escape?", "Count the space as well."],
      });
    },
  }),
  short({
    id: "py.strings.trace",
    seconds: 120,
    concept: "py.strings",
    slot: "tx-join",
    make(rng) {
      const [x, y] = two(rng, WORDS);
      const sep = rng.pick(["-", "+", "/", "."]);
      const k = rng.int(2, 3);
      const s = (x + sep).repeat(k) + y;
      return output(
        lines([`s = "${x}"`, `s = s + "${sep}"`, `s = s * ${k}`, `s = s + "${y}"`, `print(s, len(s))`]),
        `${s} ${s.length}`,
        {
          explanation: `Trace s: "${x}", then "${x}${sep}", then that repeated ${k} times, then "${y}" on the end. It has ${s.length} characters.`,
          hints: ["Keep a note of s after each line.", "len counts every character."],
        },
      );
    },
  }),
  slow({
    id: "py.strings.write-underline",
    concept: "py.strings",
    slot: "tx-write-banner",
    make(rng) {
      const [a, b] = two(rng, WORDS);
      const title = `${a[0].toUpperCase()}${a.slice(1)} ${b}`;
      const mark = rng.pick(["-", "=", "~"]);
      return program(
        `Print \`title\`, then underline it with a line of \`${mark}\` exactly as long as the title. Work the length out with \`len\`, so the program stays right if the title changes.`,
        {
          fileName: "underline.py",
          starterCode: `title = "${title}"\nprint(title)\n`,
          tests: withTries(
            `def test_title_unchanged():\n    expect_equal(title, "${title}")\n\n\ndef test_two_lines():\n    expect_equal(output().count("\\n"), 2)\n\n\ndef test_underline():\n    expect_equal(output(), title + "\\n" + "${mark}" * len(title) + "\\n")\n`,
            ["A", "Attention Is All You Need", `${b} ${a}s`].map((t) => ({
              set: { title: pyText(t) },
              prints: `${t}\n${mark.repeat(t.length)}\n`,
            })),
          ),
        },
        `title = "${title}"\nprint(title)\nprint("${mark}" * len(title))\n`,
        ["len(title) is the number of characters in the title.", "A string times a number repeats it."],
      );
    },
  }),
  slow({
    id: "py.strings.write-box",
    concept: "py.strings",
    slot: "tx-write-banner",
    difficulty: 1,
    make(rng) {
      const word = rng.pick(WORDS);
      const pad = rng.int(1, 3);
      const inner = " ".repeat(pad) + word + " ".repeat(pad);
      const edge = "+" + "-".repeat(inner.length) + "+";
      return program(
        `Print \`word\` in a box, with ${pad} ${pad === 1 ? "space" : "spaces"} each side of it, like this:\n\n\`\`\`text\n${edge}\n|${inner}|\n${edge}\n\`\`\`\n\nBuild the lines with \`+\`, \`*\` and \`len\`, so the box fits any word.`,
        {
          fileName: "box.py",
          starterCode: `word = "${word}"\nprint(word)\n`,
          tests: withTries(
            `def test_three_lines():\n    expect_equal(output().count("\\n"), 3)\n\n\ndef test_box():\n    expect_equal(output(), "${edge}\\n|${inner}|\\n${edge}\\n")\n`,
            ["a", "transformer", rng.pick(WORDS.filter((w) => w !== word))].map((w) => {
              const mid = " ".repeat(pad) + w + " ".repeat(pad);
              const rim = "+" + "-".repeat(mid.length) + "+";
              return { set: { word: pyText(w) }, prints: `${rim}\n|${mid}|\n${rim}\n` };
            }),
          ),
        },
        `word = "${word}"\nedge = "+" + "-" * (len(word) + ${2 * pad}) + "+"\nprint(edge)\nprint("|" + " " * ${pad} + word + " " * ${pad} + "|")\nprint(edge)\n`,
        [
          "How long is the middle line between the two | characters?",
          "The edge is a + then that many - then another +.",
        ],
      );
    },
  }),

  // Text is not a number: str, int and float.
  quick({
    id: "py.conversion.text-or-number",
    concept: "py.conversion",
    slot: "tx-type-error",
    make(rng) {
      const [a, b] = two(rng, DIGITS);
      const rows = rng
        .shuffle([
          { code: `print("${a}" + "${b}")`, out: `${a}${b}` },
          { code: `print(${a} + ${b})`, out: String(Number(a) + Number(b)) },
          { code: `print(int("${a}") + ${b})`, out: String(Number(a) + Number(b)) },
          { code: `print("${a}" * 2)`, out: `${a}${a}` },
        ])
        .slice(0, 3);
      return output(lines(rows.map((r) => r.code)), rows.map((r) => r.out).join("\n"), {
        explanation: `"${a}" in quotes is text, so + joins it and * repeats it. Without quotes, or after int, it is a number, so + adds.`,
        hints: ["Which values are in quotes?", "+ joins strings but adds numbers."],
      });
    },
  }),
  quick({
    id: "py.conversion.int-of-float",
    concept: "py.conversion",
    slot: "tx-convert",
    make(rng) {
      const f = `${rng.int(1, 30)}.${rng.int(1, 9)}${rng.int(0, 9)}`;
      const t = Math.trunc(Number(f));
      const rows = rng
        .shuffle([
          { code: `print(int(${f}))`, out: String(t) },
          { code: `print(int(-${f}))`, out: String(-t) },
          { code: `print(float("${t}"))`, out: pyFloat(t) },
          { code: `print(str(${t}) + "${t}")`, out: `${t}${t}` },
        ])
        .slice(0, 3);
      return output(lines(rows.map((r) => r.code)), rows.map((r) => r.out).join("\n"), {
        explanation: `int of a float drops everything after the point, moving towards zero: int(${f}) is ${t} and int(-${f}) is -${t}. float reads text as a float, and str turns a number into text.`,
        hints: [
          "Does int round, or drop the part after the point?",
          "Which way is towards zero for a negative number?",
        ],
      });
    },
  }),
  quick({
    id: "py.conversion.which-error",
    concept: "py.conversion",
    slot: "tx-convert",
    make(rng) {
      const w = rng.pick(WORDS);
      const n = rng.int(2, 99);
      const forms = [
        {
          code: `print("${w}" + ${n})`,
          ends: stops("TypeError"),
          run: "error" as const,
          why: `+ cannot join text to a number, so Python stops with TypeError.`,
        },
        {
          code: `print(int("${w}"))`,
          ends: stops("ValueError"),
          run: "error" as const,
          why: `"${w}" is not a whole number written as text, so int stops with ValueError.`,
        },
        {
          code: `print(int("${n}.5"))`,
          ends: stops("ValueError"),
          run: "error" as const,
          why: `int reads only whole numbers from text, and "${n}.5" has a point, so it stops with ValueError.`,
        },
        {
          code: `print(float("${n}.5") + 1)`,
          ends: prints(pyFloat(n + 1.5)),
          run: "stdout" as const,
          why: `float reads "${n}.5" as the number ${n}.5, and adding 1 gives ${pyFloat(n + 1.5)}.`,
        },
        {
          code: `print(str(${n}) + "${w}")`,
          ends: prints(`${n}${w}`),
          run: "stdout" as const,
          why: `str(${n}) is the text "${n}", which + can join to "${w}".`,
        },
      ];
      const form = rng.pick(forms);
      return choice(
        rng,
        "How does this program end?",
        form.ends,
        [stops("TypeError"), stops("ValueError"), prints(`${n}${w}`), prints(pyFloat(n + 1.5))],
        {
          code: `${form.code}\n`,
          run: form.run,
          explanation: form.why,
          hints: [
            "Is each value text or a number?",
            "TypeError means the kinds do not fit the operation; ValueError means the text is not a number of that kind.",
          ],
        },
      );
    },
  }),
  slow({
    id: "py.conversion.fix-log",
    concept: "py.conversion",
    slot: "tx-type-error",
    make(rng) {
      const loss = `${rng.int(0, 4)}.${rng.int(1, 9)}${rng.int(1, 9)}`;
      const step = rng.int(1, 99) * 100;
      return program(
        `This line stops with \`TypeError\`. Fix it, without changing the variables, so it prints \`step ${step} loss ${loss}\`.`,
        {
          fileName: "log.py",
          starterCode: `step = ${step}\nloss = ${loss}\nprint("step " + step + " loss " + loss)\n`,
          tests: withTries(
            `def test_values_unchanged():\n    expect_equal((step, loss), (${step}, ${loss}))\n\n\ndef test_line():\n    expect_equal(output(), "step ${step} loss ${loss}\\n")\n`,
            [
              ["1", "0.25"],
              [`${step + 100}`, "3.5"],
            ].map(([st, lo]) => ({ set: { step: st, loss: lo }, prints: `step ${st} loss ${lo}\n` })),
          ),
        },
        `step = ${step}\nloss = ${loss}\nprint("step " + str(step) + " loss " + str(loss))\n`,
        ["+ cannot join text to a number.", "str turns a number into text."],
      );
    },
  }),
  slow({
    id: "py.conversion.parse-sum",
    concept: "py.conversion",
    slot: "tx-convert",
    make(rng) {
      const a = rng.int(10, 500);
      const b = rng.int(10, 500);
      return program(
        `Two counts arrived as text. Set \`total\` to their sum, as a whole number, and print it.`,
        {
          fileName: "counts.py",
          starterCode: `first = "${a}"\nsecond = "${b}"\ntotal = first + second\nprint(total)\n`,
          tests: withTries(
            `def test_total_is_a_number():\n    expect_equal(type(total), int)\n\n\ndef test_total():\n    expect_equal(total, ${a + b})\n\n\ndef test_prints_it():\n    expect_equal(output(), "${a + b}\\n")\n`,
            [
              [7, 0],
              [1000, 234],
              [-5, 5],
            ].map(([x, y]) => ({
              set: { first: pyText(`${x}`), second: pyText(`${y}`) },
              names: { total: `${x + y}` },
              prints: `${x + y}\n`,
            })),
          ),
        },
        `first = "${a}"\nsecond = "${b}"\ntotal = int(first) + int(second)\nprint(total)\n`,
        ["What does + do to two strings?", "int reads a whole number written as text."],
      );
    },
  }),
  short({
    id: "py.conversion.trace",
    seconds: 120,
    concept: "py.conversion",
    slot: "tx-convert",
    make(rng) {
      const p = rng.int(2, 9);
      const q = rng.int(2, 9);
      const k = rng.int(2, 3);
      return output(
        lines([`a = "${p}${q}"`, `b = int(a) * ${k}`, `c = a * ${k}`, `d = float(a) + 1`, `print(b, c, d)`]),
        `${Number(`${p}${q}`) * k} ${`${p}${q}`.repeat(k)} ${pyFloat(Number(`${p}${q}`) + 1)}`,
        {
          explanation: `a is the text "${p}${q}". int(a) is the number ${p}${q}, so b is ${Number(`${p}${q}`) * k}. a * ${k} repeats the text. float(a) + 1 is a float, ${pyFloat(Number(`${p}${q}`) + 1)}.`,
          hints: ["Is each value text or a number?", "* repeats text but multiplies numbers."],
        },
      );
    },
  }),
  short({
    id: "py.conversion.towards-zero",
    seconds: 120,
    concept: "py.conversion",
    slot: "tx-convert",
    difficulty: 1,
    make(rng) {
      const b = rng.int(2, 9);
      const a = b * rng.int(1, 9) + rng.int(1, b - 1);
      const rows = rng.shuffle([
        { code: `print(int(-${a} / ${b}))`, out: String(Math.trunc(-a / b)) },
        { code: `print(-${a} // ${b})`, out: String(Math.floor(-a / b)) },
        { code: `print(int(${a} / ${b}))`, out: String(Math.trunc(a / b)) },
      ]);
      return output(lines(rows.map((r) => r.code)), rows.map((r) => r.out).join("\n"), {
        explanation: `int drops the part after the point, moving towards zero, while // always rounds down, to the left. For ${a} / ${b} they agree on ${Math.trunc(a / b)}, but for −${a} / ${b} int gives ${Math.trunc(-a / b)} and // gives ${Math.floor(-a / b)}.`,
        hints: [
          "On a number line: which way does int move, and which way does //?",
          "For negative numbers they disagree.",
        ],
      });
    },
  }),

  // f-strings and formats.
  quick({
    id: "py.f-strings.basic",
    concept: "py.f-strings",
    slot: "tx-fstring",
    difficulty: -0.5,
    make(rng) {
      const [w, v] = two(rng, WORDS);
      const n = rng.int(2, 99);
      return output(
        lines([`name = "${w}"`, `n = ${n}`, `print(f"{name} has {n} ${v}s")`, `print("{name}")`]),
        `${w} has ${n} ${v}s\n{name}`,
        {
          explanation:
            "In an f-string, each name in braces is replaced by its value. Without the f before the quote, the braces are just characters.",
          hints: ["Which string has an f before its quote?", "Braces are only filled in inside an f-string."],
        },
      );
    },
  }),
  quick({
    id: "py.f-strings.expression",
    concept: "py.f-strings",
    slot: "tx-fstring",
    make(rng) {
      const [a, b] = [rng.int(2, 50), rng.int(2, 50)];
      const op = rng.pick(["+", "*", "-"]);
      const value = op === "+" ? a + b : op === "*" ? a * b : a - b;
      return output(
        lines([`a = ${a}`, `b = ${b}`, `print(f"{a} ${op} {b} = {a ${op} b}")`]),
        `${a} ${op} ${b} = ${value}`,
        {
          explanation: `Any expression can go in the braces. Python works it out and puts its value in place, so {a ${op} b} becomes ${value}, while the ${op} outside the braces is just text.`,
          hints: ["Each pair of braces is worked out on its own.", "What is outside the braces is printed as it is."],
        },
      );
    },
  }),
  quick({
    id: "py.f-strings.shown-not-changed",
    concept: "py.f-strings",
    slot: "tx-fstring",
    make(rng) {
      let m = rng.int(10001, 99999);
      if (m % 10 === 0 || m % 10 === 5) m += 1;
      const x = m / 10000;
      const places = rng.pick([1, 2]);
      return output(
        lines([`x = ${x}`, `print(f"{x:.${places}f}")`, `print(x)`]),
        `${x.toFixed(places)}\n${pyFloat(x)}`,
        {
          explanation: `:.${places}f shows x rounded to ${places} ${places === 1 ? "place" : "places"} after the point, ${x.toFixed(places)}, but formatting never changes the value itself, so print(x) still shows every digit.`,
          hints: [
            "Does a format change the variable?",
            `:.${places}f keeps ${places} ${places === 1 ? "digit" : "digits"} after the point.`,
          ],
        },
      );
    },
  }),
  quick({
    id: "py.f-strings.percent",
    concept: "py.f-strings",
    slot: "tx-fstring",
    make(rng) {
      let k = rng.int(101, 999);
      if (k % 10 === 5) k += 1;
      const acc = k / 1000;
      const what = rng.pick(["accuracy", "recall", "coverage"]);
      return output(lines([`${what} = ${acc}`, `print(f"${what} {${what}:.0%}")`]), `${what} ${Math.round(k / 10)}%`, {
        explanation: `:.0% multiplies by 100, rounds to a whole number and adds a per cent sign: ${acc} is ${Math.round(k / 10)}%.`,
        hints: [
          ":.0% shows the value times 100 with no places after the point.",
          `What is ${acc} × 100, to the nearest whole number?`,
        ],
      });
    },
  }),
  quick({
    id: "py.f-strings.thousands",
    concept: "py.f-strings",
    slot: "tx-fstring",
    make(rng) {
      const n = rng.int(1000, 99_999_999);
      const k = rng.pick([2, 4]);
      const half = n / k + 0.5;
      return output(
        lines([`n = ${n}`, `print(f"{n:,}")`, `print(f"{n / ${k} + 0.5:,.2f}")`]),
        `${commas(n)}\n${fixedCommas(half, 2)}`,
        {
          explanation: `:, puts a comma between each group of three digits. :,.2f does that and also shows exactly two places after the point.`,
          hints: ["Count groups of three digits from the right.", ":,.2f means commas and two decimal places."],
        },
      );
    },
  }),
  quick({
    id: "py.f-strings.scientific",
    concept: "py.f-strings",
    slot: "tx-fstring",
    make(rng) {
      const [a, b, k] = [rng.int(1, 9), rng.int(0, 9), rng.int(2, 6)];
      return output(
        lines([`lr = ${a}.${b}e-${k}`, `print(f"lr {lr:.1e}")`, `print(f"lr {lr:.2e}")`]),
        `lr ${a}.${b}e-0${k}\nlr ${a}.${b}0e-0${k}`,
        {
          explanation: `:.1e shows a number in scientific notation with one digit after the point, and :.2e with two. e-0${k} means times ten to the minus ${k}.`,
          hints: [
            "The number after the point in the format says how many digits follow the point.",
            "Python writes the power with at least two digits.",
          ],
        },
      );
    },
  }),
  short({
    id: "py.f-strings.width",
    seconds: 105,
    concept: "py.f-strings",
    slot: "tx-fstring",
    make(rng) {
      const whole = rng.int(1000, 9_999_999);
      const cents = String(rng.int(0, 99)).padStart(2, "0");
      // A third place of 5 could sit exactly on a tie, which Python and JavaScript round differently.
      const x = Number(`${whole}.${cents}${rng.pick([1, 2, 3, 4, 6, 7, 8, 9])}`);
      const shown = fixedCommas(x, 2);
      return number("How many characters long is `shown`?", shown.length, {
        code: lines([`x = ${x}`, `shown = f"{x:,.2f}"`, `print(shown)`]),
        run: { value: "len(shown)" },
        explanation: `shown is the text ${shown}: the digits, a comma between each group of three, the point and two places after it. That is ${shown.length} characters.`,
        hints: ["Write out exactly what shown looks like first.", "Commas and the point are characters too."],
      });
    },
  }),
  slow({
    id: "py.f-strings.write-epoch",
    concept: "py.f-strings",
    slot: "tx-write-banner",
    make(rng) {
      const epoch = rng.int(1, 30);
      let lossK = rng.int(10001, 39999);
      if (lossK % 10 === 0 || lossK % 10 === 5) lossK += 1;
      const loss = lossK / 10000;
      let accK = rng.int(501, 989);
      if (accK % 10 === 5) accK += 1;
      const acc = accK / 1000;
      const line = `epoch ${epoch} | loss ${loss.toFixed(2)} | accuracy ${Math.round(accK / 10)}%`;
      return program(
        `Print the line \`${line}\` with one f-string built from the three variables. Keep the variables as they are.`,
        {
          fileName: "epoch.py",
          starterCode: `epoch = ${epoch}\nloss = ${loss}\naccuracy = ${acc}\nprint(epoch, loss, accuracy)\n`,
          tests: withTries(
            `def test_values_unchanged():\n    expect_equal((epoch, loss, accuracy), (${epoch}, ${loss}, ${acc}))\n\n\ndef test_line():\n    expect_equal(output(), "${line}\\n")\n`,
            [
              { set: { epoch: "1", loss: "0.5", accuracy: "0.5" }, prints: "epoch 1 | loss 0.50 | accuracy 50%\n" },
              {
                set: { epoch: "100", loss: "1.23456", accuracy: "0.987" },
                prints: "epoch 100 | loss 1.23 | accuracy 99%\n",
              },
            ],
          ),
        },
        `epoch = ${epoch}\nloss = ${loss}\naccuracy = ${acc}\nprint(f"epoch {epoch} | loss {loss:.2f} | accuracy {accuracy:.0%}")\n`,
        [
          "Write the line as it should look, with each value in braces.",
          ":.2f keeps two places, and :.0% shows a percentage.",
        ],
      );
    },
  }),
];

export const generators = generated([...templates, ...more, ...reading]);

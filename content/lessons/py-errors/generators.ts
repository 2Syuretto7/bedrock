import "server-only";
import { choice, number, output, program, pyText, quick, short, slow, withTries, word } from "@/content/make";
import { prints, pyFloat, stops, two, WORDS } from "@/content/shared";
import { shuffled } from "@/engine/review/types";
import { generated, type Generator } from "@/engine/learn/items";
import type { Rng } from "@/engine/review/random";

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
        hints: [
          "Run the lines in order: which is the first that cannot work?",
          "The traceback's last lines give the line number, then the error.",
        ],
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
        rng
          .shuffle(ERRORS.filter((e) => e !== right))
          .slice(0, 3)
          .map(stops),
      );
      const why: Record<(typeof ERRORS)[number], string> = {
        SyntaxError:
          "The bracket opened after print is never closed, so Python cannot read the program at all: a SyntaxError, before anything runs.",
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
        hints: [
          "Can Python read every line, brackets and quotes included?",
          "Is every name defined, and does every operation suit its values?",
        ],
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

const lines = (xs: string[]) => xs.join("\n") + "\n";
/** A line that crashes when it runs, and the error it stops with. */
const CRASHES = (rng: Rng) => {
  const n = rng.int(2, 99);
  const w = rng.pick(WORDS);
  return rng.pick([
    { code: `print("${w}" + ${n})`, error: "TypeError" },
    { code: `print(int("${w}"))`, error: "ValueError" },
    { code: `print(${n} // (${n} - ${n}))`, error: "ZeroDivisionError" },
    { code: `print(${w}_count)`, error: "NameError" },
    { code: `print(len(${n}))`, error: "TypeError" },
  ]);
};

const LAST_WORDS: Record<string, string> = {
  TypeError: "The operation does not suit the type of value it was given, so the last line names a TypeError.",
  ValueError: "int was given text of the right type but not a whole number, so the last line names a ValueError.",
  ZeroDivisionError: "The number on the right works out to 0, so the last line names a ZeroDivisionError.",
  NameError: "The name was never given a value, so the last line names a NameError.",
};

const more: Generator[] = [
  // Reading a traceback.
  quick({
    id: "py.tracebacks.printed-before",
    concept: "py.tracebacks",
    slot: "err-partial",
    make(rng) {
      const [a, b, c] = rng.shuffle(WORDS).slice(0, 3);
      const x = rng.int(2, 12);
      const crash = CRASHES(rng);
      const before = rng.int(1, 3);
      const all = [`print("${a}")`, `print(${x} * ${x})`, `print("${b}", "${c}")`];
      const shown = [a, String(x * x), `${b} ${c}`];
      const code = [...all.slice(0, before), crash.code, ...all.slice(before)];
      return output(
        lines(code),
        shown.slice(0, before).join("\n"),
        {
          explanation: `Python runs one line at a time. Line ${before + 1} stops it with ${crash.error}, so the ${before === 1 ? "line" : `${before} lines`} above it ${before === 1 ? "has" : "have"} already printed and nothing below it runs.`,
          hints: [
            "Which line is the first that cannot work?",
            "Lines above the crash have run; lines below it never do.",
          ],
        },
        "This program stops with an error. What does it print before it stops?",
      );
    },
  }),
  quick({
    id: "py.tracebacks.syntax-first",
    concept: "py.tracebacks",
    slot: "err-syntax",
    make(rng) {
      const [a, b] = two(rng, WORDS);
      const n = rng.int(2, 50);
      const syntax = rng.pick([`print("${b}"`, `print("${b})`, `print "${b}"`]);
      const runtime = rng.pick([`print(${a}_total)`, `print("${a}" + ${n})`, `print(${n} / 0)`]);
      const syntaxLater = rng.next() < 0.5;
      const code = syntaxLater ? [`print("${a}")`, runtime, syntax] : [`print("${a}")`, syntax, runtime];
      return choice(
        rng,
        "This program has two mistakes. How does it end?",
        "It prints nothing and stops with `SyntaxError`",
        [
          `It prints \`${a}\` and stops with \`${runtime.includes("_total") ? "NameError" : runtime.includes("/ 0") ? "ZeroDivisionError" : "TypeError"}\``,
          `It prints \`${a}\` and stops with \`SyntaxError\``,
          "It prints nothing and stops with `NameError`",
        ],
        {
          code: lines(code),
          run: "error",
          explanation: `Python reads the whole file before running any of it. Line ${code.indexOf(syntax) + 1} is not valid Python, so the run never starts${syntaxLater ? ", even though the mistake on line 2 comes first" : ""}: nothing is printed, and the error is a SyntaxError.`,
          hints: [
            "When does Python find a SyntaxError: before the run, or during it?",
            "Does any line run if the file is not valid Python?",
          ],
        },
      );
    },
  }),
  quick({
    id: "py.tracebacks.line-with-comments",
    concept: "py.tracebacks",
    slot: "err-traceback-line",
    make(rng) {
      const [a, b] = two(rng, WORDS);
      const n = rng.int(2, 9);
      const body = [
        `# ${rng.pick(["Work out the totals", "A short report", "Counting up"])}`,
        `count = ${n}`,
        "",
        `print("${a}", count)`,
        `# then the ${b}`,
        `total = count * ${n}`,
      ];
      const crash = CRASHES(rng);
      const at = rng.int(3, body.length);
      body.splice(at, 0, crash.code);
      return number(
        "This program stops with an error. Which line does the traceback point to? Count every line, comments and empty ones included.",
        at + 1,
        {
          code: lines(body),
          run: "line",
          explanation: `Line ${at + 1}, ${crash.code}, stops the run with ${crash.error}. The traceback numbers lines as the file does, so comments and empty lines count.`,
          hints: ["Find the first line that cannot run.", "Comments and empty lines still take up a line number."],
        },
      );
    },
  }),
  quick({
    id: "py.tracebacks.last-words",
    concept: "py.tracebacks",
    slot: "err-traceback-line",
    make(rng) {
      const crash = CRASHES(rng);
      const [a] = two(rng, WORDS);
      const code = [`print("${a}")`, crash.code];
      return choice(
        rng,
        "Read from the bottom up: which error does the last line of this program's traceback name?",
        stops(crash.error),
        ["TypeError", "ValueError", "ZeroDivisionError", "NameError", "SyntaxError"].map(stops),
        {
          code: lines(code),
          run: "error",
          explanation: LAST_WORDS[crash.error],
          hints: [
            "Which line cannot work, and why?",
            "Is it the wrong type, the wrong value, a missing name, or a division by 0?",
          ],
        },
      );
    },
  }),
  short({
    id: "py.tracebacks.two-mistakes",
    seconds: 135,
    concept: "py.tracebacks",
    slot: "err-syntax",
    difficulty: 1,
    make(rng) {
      const [a, b] = two(rng, WORDS);
      const n = rng.int(2, 50);
      const padding = Array.from({ length: rng.int(1, 3) }, (_, i) => `print("${a}", ${i + 1})`);
      const runtime = rng.pick([`print(${b}_total)`, `print("${b}" + ${n})`, `print(${n} % 0)`]);
      const hasSyntax = rng.next() < 0.5;
      const second = hasSyntax ? `print("${b}", ${n}` : rng.pick([`print(int("${b}"))`, `print(${n} / (${n} - ${n}))`]);
      const code = [...padding, runtime, `print("${a}")`, second];
      const value = hasSyntax ? code.length : padding.length + 1;
      return number("This program has two mistakes. Which line does the traceback point to?", value, {
        code: lines(code),
        run: "line",
        explanation: hasSyntax
          ? `The last line never closes its bracket. Python finds that while reading the file, before running anything, so the traceback points to line ${value}, even though line ${padding.length + 1} would fail first in a run.`
          : `Both mistakes happen during the run, so the first one Python reaches stops it: line ${value}. The second is never reached.`,
        hints: [
          "Is either mistake a SyntaxError, found before the run?",
          "Otherwise, the run stops at the first line that fails.",
        ],
      });
    },
  }),
  short({
    id: "py.tracebacks.long-partial",
    seconds: 135,
    concept: "py.tracebacks",
    slot: "err-partial",
    make(rng) {
      const [a, b] = two(rng, WORDS);
      const x = rng.int(2, 9);
      const y = rng.int(10, 30);
      const crash = CRASHES(rng);
      const code = [
        `total = ${x}`,
        `print(f"${a} {total}")`,
        `total = total * ${y}`,
        `print(f"${b} {total}")`,
        crash.code,
        `total = total + 1`,
        `print(total)`,
      ];
      return output(
        lines(code),
        `${a} ${x}\n${b} ${x * y}`,
        {
          explanation: `Trace it: the first two prints run, showing total as ${x} and then ${x * y}. Line 5 stops the program with ${crash.error}, so the last two lines never run.`,
          hints: ["Trace total line by line.", "Which line is the first that cannot work?"],
        },
        "This program stops with an error. What does it print before it stops?",
      );
    },
  }),
  slow({
    id: "py.tracebacks.fix-named-line",
    concept: "py.tracebacks",
    slot: "err-fix-temperature",
    make(rng) {
      const [w] = two(rng, WORDS);
      const n = rng.int(2, 99);
      const k = rng.int(2, 9);
      return program(
        `This program stops with \`TypeError\` on its last line. Fix that line, without changing the variables, so it prints \`${w}: ${n * k}\`.`,
        {
          fileName: "label.py",
          starterCode: `label = "${w}"\ncount = ${n} * ${k}\nprint(label + ": " + count)\n`,
          tests: withTries(
            `def test_values_unchanged():\n    expect_equal((label, count), ("${w}", ${n * k}))\n\n\ndef test_line():\n    expect_equal(output(), "${w}: ${n * k}\\n")\n`,
            [
              [rng.pick(WORDS.filter((other) => other !== w)), rng.int(100, 999)],
              ["total", 0],
            ].map(([other, c]) => ({
              set: { label: pyText(`${other}`), count: `${c}` },
              prints: `${other}: ${c}\n`,
            })),
          ),
        },
        `label = "${w}"\ncount = ${n} * ${k}\nprint(label + ": " + str(count))\n`,
        [
          "The last line of the traceback says which types do not fit.",
          "Turn the number into text before joining, or use an f-string.",
        ],
      );
    },
  }),
  slow({
    id: "py.tracebacks.comment-out",
    concept: "py.tracebacks",
    slot: "err-fix-temperature",
    make(rng) {
      const [a, b, c] = rng.shuffle(WORDS).slice(0, 3);
      const crash = CRASHES(rng);
      const at = rng.int(1, 2);
      const code = [`print("${a}")`, `print("${b}")`, `print("${c}")`];
      code.splice(at, 0, crash.code);
      return program(
        `One line of this program crashes it. Find it from the traceback and turn it into a comment, so the other three lines all run.`,
        {
          fileName: "skip.py",
          starterCode: lines(code),
          tests: `def test_three_lines():\n    expect_equal(output().count("\\n"), 3)\n\n\ndef test_words():\n    expect_equal(output(), "${a}\\n${b}\\n${c}\\n")\n`,
        },
        lines(code.map((l, i) => (i === at ? `# ${l}` : l))),
        ["The traceback names the line that crashed.", "A # at the start of a line makes Python skip it."],
      );
    },
  }),

  // The errors you will meet most.
  quick({
    id: "py.error-types.value-or-type",
    concept: "py.error-types",
    slot: "err-type",
    make(rng) {
      const w = rng.pick(WORDS);
      const n = rng.int(2, 99);
      const form = rng.pick([
        {
          code: `print(int("${w}"))`,
          error: "ValueError",
          why: `int accepts text, but "${w}" is not a whole number: the right type, a value it cannot use.`,
        },
        {
          code: `print(len(${n}))`,
          error: "TypeError",
          why: `len does not accept a number at all: the wrong type of value.`,
        },
        {
          code: `print("${w}" + ${n})`,
          error: "TypeError",
          why: "+ cannot join text and a number: the wrong type for the operation.",
        },
        {
          code: `print(int("${n}.5"))`,
          error: "ValueError",
          why: `int reads only whole-number text, and "${n}.5" is not one: the right type, a value it cannot use.`,
        },
        { code: `print(float("${w}"))`, error: "ValueError", why: `float accepts text, but "${w}" is not a number.` },
        {
          code: `print(${n} - "${w}")`,
          error: "TypeError",
          why: "Subtracting text from a number makes no sense: the wrong type for the operation.",
        },
      ]);
      return choice(
        rng,
        "Which error does this program stop with?",
        stops(form.error),
        [stops("TypeError"), stops("ValueError"), stops("NameError")],
        {
          code: `${form.code}\n`,
          run: "error",
          explanation: form.why,
          hints: [
            "Does the operation accept this type of value at all?",
            "TypeError: wrong type. ValueError: right type, unusable value.",
          ],
        },
      );
    },
  }),
  quick({
    id: "py.error-types.zero-hidden",
    concept: "py.error-types",
    slot: "err-cause",
    make(rng) {
      const a = rng.int(3, 20);
      const k = rng.int(1, 4);
      const zero = rng.next() < 0.6;
      const b = zero ? a : a - k;
      const n = rng.int(20, 99);
      const op = rng.pick(["/", "//", "%"]);
      const value = zero ? "0" : op === "/" ? pyFloat(n / k) : op === "//" ? String(Math.floor(n / k)) : String(n % k);
      const right = zero ? stops("ZeroDivisionError") : prints(value);
      return choice(
        rng,
        "How does this program end?",
        right,
        [stops("ZeroDivisionError"), prints(value), stops("ValueError"), prints("0")],
        {
          code: lines([`a = ${a}`, `b = ${b}`, `gap = a - b`, `print(${n} ${op} gap)`]),
          run: zero ? "error" : "stdout",
          explanation: zero
            ? `a and b are both ${a}, so gap is 0, and ${op} by 0 has no answer: ZeroDivisionError on the last line, though the 0 was made on line 3.`
            : `gap is ${a} − ${b} = ${a - b}, not 0, so the division works and prints ${value}.`,
          hints: ["Trace gap before you look at the last line.", "Is the number on the right of the operator 0?"],
        },
      );
    },
  }),
  quick({
    id: "py.error-types.name-or-syntax",
    concept: "py.error-types",
    slot: "err-syntax",
    make(rng) {
      const w = rng.pick(["total", "count", "score", "steps"]);
      const n = rng.int(2, 99);
      const form = rng.pick([
        {
          code: [`${w} = ${n}`, `print(${w.slice(0, -1)})`],
          end: stops("NameError"),
          run: "error" as const,
          why: `${w.slice(0, -1)} is a typo for ${w}, a name with no value: NameError.`,
        },
        {
          code: [`${w} = ${n}`, `prnt(${w})`],
          end: stops("NameError"),
          run: "error" as const,
          why: "prnt is not a name Python knows: NameError, during the run.",
        },
        {
          code: [`${w} = ${n}`, `print(${w}`],
          end: stops("SyntaxError"),
          run: "error" as const,
          why: "The bracket is never closed, so this is not valid Python: SyntaxError, before the run.",
        },
        {
          code: [`${w} = ${n}`, `print("${w})`],
          end: stops("SyntaxError"),
          run: "error" as const,
          why: "The quote is never closed, so this is not valid Python: SyntaxError, before the run.",
        },
        {
          code: [`${w} = ${n}`, `print(${w})`],
          end: prints(String(n)),
          run: "stdout" as const,
          why: `Nothing is wrong: the name is spelt the same both times, so it prints ${n}.`,
        },
      ]);
      return choice(
        rng,
        "How does this program end?",
        form.end,
        [stops("NameError"), stops("SyntaxError"), prints(String(n)), prints(w)],
        {
          code: lines(form.code),
          run: form.run,
          explanation: form.why,
          hints: [
            "Check brackets and quotes first: are they all closed?",
            "Then check every name is spelt exactly as it was assigned.",
          ],
        },
      );
    },
  }),
  quick({
    id: "py.error-types.conversions",
    concept: "py.error-types",
    slot: "err-type",
    make(rng) {
      const n = rng.int(2, 99);
      const d = rng.int(1, 9);
      const form = rng.pick([
        {
          code: `print(int("${n}.${d}"))`,
          end: stops("ValueError"),
          run: "error" as const,
          why: `int reads only whole-number text, and "${n}.${d}" has a point: ValueError.`,
        },
        {
          code: `print(int(float("${n}.${d}")))`,
          end: prints(String(n)),
          run: "stdout" as const,
          why: `float reads "${n}.${d}" as a number, and int of a float drops the part after the point: ${n}.`,
        },
        {
          code: `print(float("${n}.${d}"))`,
          end: prints(`${n}.${d}`),
          run: "stdout" as const,
          why: `float reads any number written as text: ${n}.${d}.`,
        },
        {
          code: `print(int(${n}.${d}))`,
          end: prints(String(n)),
          run: "stdout" as const,
          why: `int of a float drops the part after the point: ${n}.`,
        },
      ]);
      return choice(
        rng,
        "How does this program end?",
        form.end,
        [stops("ValueError"), stops("TypeError"), prints(String(n)), prints(`${n}.${d}`)],
        {
          code: `${form.code}\n`,
          run: form.run,
          explanation: form.why,
          hints: ["Is int being given text or a number?", "int can read a float, but not text with a point in it."],
        },
      );
    },
  }),
  slow({
    id: "py.error-types.fix-value",
    concept: "py.error-types",
    slot: "err-fix-temperature",
    make(rng) {
      const n = rng.int(10, 500);
      return program(
        `The reading arrives as the text \`"${n}.0"\`, and the program stops with \`ValueError\`. Leave \`reading\` as it is and fix the conversion so that \`count\` is the whole number ${n}.`,
        {
          fileName: "reading.py",
          starterCode: `reading = "${n}.0"\ncount = int(reading)\nprint(count + 1)\n`,
          tests: withTries(
            `def test_reading_left_as_text():\n    expect_equal(reading, "${n}.0")\n\n\ndef test_count():\n    expect_equal(count, ${n})\n    expect_equal(type(count), int)\n\n\ndef test_prints():\n    expect_equal(output(), "${n + 1}\\n")\n`,
            [7, rng.int(501, 9999)].map((r) => ({
              set: { reading: pyText(`${r}.0`) },
              names: { count: `${r}` },
              prints: `${r + 1}\n`,
            })),
          ),
        },
        `reading = "${n}.0"\ncount = int(float(reading))\nprint(count + 1)\n`,
        ["int cannot read text with a point in it, but float can.", "Then int can turn the float into a whole number."],
      );
    },
  }),
  slow({
    id: "py.error-types.fix-type",
    concept: "py.error-types",
    slot: "err-fix-temperature",
    make(rng) {
      const n = rng.int(1000, 9_999_999);
      return program(
        `This program should print how many digits \`n\` has, but it stops with \`TypeError\`. Fix it, leaving \`n\` as a number.`,
        {
          fileName: "digits.py",
          starterCode: `n = ${n}\nprint(len(n))\n`,
          tests: withTries(
            `def test_n_unchanged():\n    expect_equal(n, ${n})\n\n\ndef test_digits():\n    expect_equal(output(), "${String(n).length}\\n")\n`,
            [5, rng.int(10, 99), 123456789012].map((other) => ({
              set: { n: `${other}` },
              prints: `${String(other).length}\n`,
            })),
          ),
        },
        `n = ${n}\nprint(len(str(n)))\n`,
        [
          "len counts characters in text; does it accept a number?",
          "str turns a number into the text Python would print for it.",
        ],
      );
    },
  }),
  short({
    id: "py.error-types.trace-to-error",
    seconds: 105,
    concept: "py.error-types",
    slot: "err-cause",
    version: "2",
    difficulty: 1,
    make(rng) {
      const x = rng.int(2, 9);
      const form = rng.pick([
        {
          code: [`a = "${x}"`, `b = a * 2`, `c = int(b) - ${x * 11}`, `print(10 / c)`],
          end: "ZeroDivisionError",
          why: `b is the text "${x}${x}", int(b) is ${x * 11}, so c is 0 and the division fails.`,
        },
        {
          code: [`a = "${x}"`, `b = a + "x"`, `c = int(b)`, `print(c)`],
          end: "ValueError",
          why: `b is the text "${x}x", which is not a whole number, so int(b) fails.`,
        },
        {
          code: [`a = ${x}`, `b = str(a) * 2`, `c = b + ${x}`, `print(c)`],
          end: "TypeError",
          why: `b is text, "${x}${x}", and + cannot join text and a number.`,
        },
        {
          code: [`a = "${x}"`, `b = a * 2`, `c = b * 2 + d`, `print(c)`],
          end: "NameError",
          why: "d is never given a value, so line 3 fails.",
        },
      ]);
      return word("Trace the values. Which error does this program stop with? Type its name.", form.end, {
        code: lines(form.code),
        run: "error",
        explanation: form.why,
        hints: ["Write down each value and its type, line by line.", "Is each value text or a number?"],
      });
    },
  }),

  // Bugs with no error, and a method for any bug.
  quick({
    id: "py.debugging.percent",
    concept: "py.debugging",
    slot: "err-logic",
    make(rng) {
      const total = rng.pick([8, 20, 25, 40, 50]);
      const correct = rng.int(1, total - 1);
      return output(
        lines([`correct = ${correct}`, `total = ${total}`, `print(correct // total * 100)`]),
        "0",
        {
          explanation: `// gives whole numbers only, and ${correct} is less than ${total}, so correct // total is 0, and 0 × 100 is 0. The fix is /, which keeps the fraction.`,
          hints: ["How many whole times does the total go into the score?", "// throws away the part after the point."],
        },
        "This program is meant to print the percentage of answers that were correct. What does it actually print?",
      );
    },
  }),
  quick({
    id: "py.debugging.stale-value",
    concept: "py.debugging",
    slot: "err-logic",
    make(rng) {
      const p = rng.int(2, 9) * 100;
      const q = p + rng.int(1, 9) * 100;
      const d = rng.pick([10, 20, 25]);
      const discount = (p * d) / 100;
      return output(
        lines([`price = ${p}`, `discount = price * ${d} // 100`, `price = ${q}`, `print(price - discount)`]),
        String(q - discount),
        {
          explanation: `discount was worked out on line 2 from the old price, ${p}, so it is ${discount}. Changing price afterwards does not change it, so the program prints ${q} − ${discount} = ${q - discount}.`,
          hints: ["Which price does line 2 use?", "Does discount change when price does?"],
        },
        `This program is meant to print the price after a ${d} per cent discount. What does it actually print?`,
      );
    },
  }),
  quick({
    id: "py.debugging.hidden-by-str",
    concept: "py.debugging",
    slot: "err-logic",
    make(rng) {
      const n = rng.int(2, 99);
      const k = rng.int(2, 3);
      return output(
        lines([`total = "${n}"`, `total = total * ${k}`, `print("Total: " + str(total))`]),
        `Total: ${String(n).repeat(k)}`,
        {
          explanation: `total is text, so * ${k} repeats it rather than multiplying. str() stops the TypeError on the last line but hides the real mistake: total should have been a number from the start.`,
          hints: ["Is total text or a number?", "What does * do to text?"],
        },
        `This program is meant to print ${k} times ${n}. What does it actually print?`,
      );
    },
  }),
  quick({
    id: "py.debugging.print-type",
    concept: "py.debugging",
    slot: "err-cause",
    make(rng) {
      const n = rng.int(2, 999);
      const asText = rng.next() < 0.5;
      const asFloat = !asText && rng.next() < 0.5;
      const value = asText ? `"${n}"` : asFloat ? `${n} / 1` : String(n);
      const shown = asText ? `${n} <class 'str'>` : asFloat ? `${pyFloat(n)} <class 'float'>` : `${n} <class 'int'>`;
      return output(
        lines([`distance = ${value}`, `print(distance, type(distance))`]),
        shown,
        {
          explanation:
            "Printing a value and its type together settles most arguments: text in quotes prints without them, so only the type shows it is a str.",
          hints: ["Is the value in quotes?", "What kind of number does / give?"],
        },
        "A debugging print. What does it show?",
      );
    },
  }),
  quick({
    id: "py.debugging.forgot-comment",
    concept: "py.debugging",
    slot: "err-logic",
    make(rng) {
      const a = rng.int(10, 99);
      const b = rng.int(2, 20);
      const c = rng.int(2, 20);
      return output(
        lines([`total = ${a}`, `# total = total + ${b}`, `total = total - ${c}`, `print(total)`]),
        String(a - c),
        {
          explanation: `Line 2 was turned into a comment while debugging and never brought back, so Python skips it. total is ${a} − ${c} = ${a - c}, not ${a + b - c}.`,
          hints: ["Does Python run line 2?", "Trace total, skipping comments."],
        },
        `This program is meant to print ${a + b - c}. What does it actually print?`,
      );
    },
  }),
  quick({
    id: "py.debugging.swapped",
    concept: "py.debugging",
    slot: "err-logic",
    make(rng) {
      let minutes = rng.int(61, 900);
      if (minutes % 60 === 0) minutes += 7;
      return output(
        lines([
          `minutes = ${minutes}`,
          `hours = minutes % 60`,
          `rest = minutes // 60`,
          `print(hours, "h", rest, "min")`,
        ]),
        `${minutes % 60} h ${Math.floor(minutes / 60)} min`,
        {
          explanation: `% and // are swapped: hours gets the remainder, ${minutes % 60}, and rest gets the whole hours, ${Math.floor(minutes / 60)}. It runs without error and prints the wrong thing.`,
          hints: ["What does % give, and what does //?", "Work out each line as written, not as meant."],
        },
        `This program is meant to turn ${minutes} minutes into hours and minutes. What does it actually print?`,
      );
    },
  }),
  slow({
    id: "py.debugging.fix-percent",
    concept: "py.debugging",
    slot: "err-fix-temperature",
    make(rng) {
      const total = rng.pick([8, 20, 25, 40, 50]);
      const correct = rng.int(1, total - 1);
      return program(
        `This program runs without an error, but it prints 0. It should print the percentage of answers that were correct. Fix it.`,
        {
          fileName: "percent.py",
          starterCode: `correct = ${correct}\ntotal = ${total}\nprint(correct // total * 100)\n`,
          // Out of 4, 8 or 16, every percentage is exact, however the program works it out.
          tests: withTries(
            `def test_values_unchanged():\n    expect_equal((correct, total), (${correct}, ${total}))\n\n\ndef test_percentage():\n    expect_close(float(output()), ${correct} / ${total} * 100)\n`,
            [
              [1, 4],
              [rng.int(1, 7), 8],
              [16, 16],
            ].map(([c, t]) => ({ set: { correct: `${c}`, total: `${t}` }, prints: `${pyFloat((c / t) * 100)}\n` })),
          ),
        },
        `correct = ${correct}\ntotal = ${total}\nprint(correct / total * 100)\n`,
        ["Work it out by hand: what should it print, roughly?", "Which division keeps the part after the point?"],
      );
    },
  }),
];

export const generators = generated([...templates, ...more]);

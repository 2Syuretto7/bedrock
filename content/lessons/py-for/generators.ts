import "server-only";
import { number, output, program, quick, short, slow } from "@/content/make";
import { WORDS } from "@/content/shared";
import type { Rng } from "@/engine/review/random";
import { generated, type Generator } from "@/engine/learn/items";

const lines = (xs: string[]) => xs.join("\n") + "\n";

/** The numbers range(start, stop, step) gives, as Python does. */
function range(start: number, stop: number, step: number): number[] {
  const out: number[] = [];
  for (let v = start; step > 0 ? v < stop : v > stop; v += step) out.push(v);
  return out;
}

const call = (start: number, stop: number, step: number) =>
  step === 1 ? (start === 0 ? `range(${stop})` : `range(${start}, ${stop})`) : `range(${start}, ${stop}, ${step})`;

/** A range that gives a few numbers, counting up or down. */
function someRange(rng: Rng): [number, number, number] {
  const step = rng.pick([1, 2, 3, 4, 5, -1, -2, -3]);
  const count = rng.int(2, 6);
  const start = step > 0 ? rng.int(0, 12) : rng.int(8, 25);
  // A stop the last number lands just short of, or one the count overshoots, so the fence matters.
  const stop = start + step * count - (rng.next() < 0.5 ? 0 : Math.sign(step) * rng.int(0, Math.abs(step) - 1));
  return [start, stop, step];
}

const VOWELS = "aeiou";

const templates: Generator[] = [
  // for over a string.
  quick({
    id: "py.for.each-char",
    concept: "py.for",
    slot: "for-chars",
    difficulty: -0.5,
    make(rng) {
      const word = rng.pick(WORDS).slice(0, rng.int(3, 5));
      const form = rng.pick([
        { code: "print(ch.upper())", out: (c: string) => c.toUpperCase() },
        { code: "print(ch * 2)", out: (c: string) => c + c },
        { code: 'print(ch, "!")', out: (c: string) => `${c} !` },
        { code: 'print("[" + ch + "]")', out: (c: string) => `[${c}]` },
      ]);
      const after = rng.pick(["done", "end", "finished"]);
      return output(
        lines([`for ch in "${word}":`, `    ${form.code}`, `print("${after}")`]),
        [...word.split("").map(form.out), after].join("\n"),
        {
          explanation: `The loop makes one pass for each of the ${word.length} characters of ${word}, and each pass runs ${form.code} with ch set to that character. The last line has no indent, so it prints once, after the loop.`,
          hints: ["How many passes does the loop make?", "Is the last line inside the loop?"],
        },
      );
    },
  }),
  quick({
    id: "py.for.count-in",
    concept: "py.for",
    slot: "for-count",
    make(rng) {
      const text = `${rng.pick(WORDS)} ${rng.int(0, 999)} ${rng.pick(WORDS)}`;
      const kind = rng.pick([
        { test: 'ch in "aeiou"', ok: (c: string) => VOWELS.includes(c), what: "vowel" },
        { test: "ch.isdigit()", ok: (c: string) => /[0-9]/.test(c), what: "digit" },
        { test: 'ch == " "', ok: (c: string) => c === " ", what: "space" },
        {
          test: 'ch not in "aeiou "',
          ok: (c: string) => !VOWELS.includes(c) && c !== " ",
          what: "character that is neither a vowel nor a space",
        },
      ]);
      const count = text.split("").filter(kind.ok).length;
      return output(
        lines([
          `text = "${text}"`,
          "count = 0",
          "for ch in text:",
          `    if ${kind.test}:`,
          "        count = count + 1",
          "print(count)",
        ]),
        String(count),
        {
          explanation: `The loop looks at every character of the text, and count goes up by 1 for each ${kind.what}. There are ${count}.`,
          hints: ["Go through the text one character at a time.", `Which characters pass ${kind.test}?`],
        },
      );
    },
  }),
  quick({
    id: "py.for.last-char",
    concept: "py.for",
    slot: "for-chars",
    make(rng) {
      const word = rng.pick(WORDS);
      const name = rng.pick(["ch", "letter", "c"]);
      return output(
        lines(["n = 0", `for ${name} in "${word}":`, "    n = n + 1", `print(${name}, n)`]),
        `${word.at(-1)} ${word.length}`,
        {
          explanation: `After the loop, ${name} keeps the value it had on the last pass, the last character of ${word}. The counter went up once for each of its ${word.length} characters.`,
          hints: [`What is ${name} on the last pass?`, "How many passes are there?"],
        },
      );
    },
  }),
  short({
    id: "py.for.build",
    seconds: 120,
    concept: "py.for",
    slot: "for-count",
    make(rng) {
      const word = rng.pick(WORDS);
      const form = rng.pick([
        {
          code: ["out = out + ch.upper()"],
          out: (w: string) => w.toUpperCase(),
          why: "adds each character in capitals to the end",
        },
        {
          code: ["out = ch + out"],
          out: (w: string) => w.split("").reverse().join(""),
          why: "puts each character in front of what is already there, so the text is built in reverse",
        },
        {
          code: ['if ch not in "aeiou":', "    out = out + ch"],
          out: (w: string) =>
            w
              .split("")
              .filter((c) => !VOWELS.includes(c))
              .join(""),
          why: "adds only the characters that are not vowels",
        },
        {
          code: ['out = out + ch + "."'],
          out: (w: string) =>
            w
              .split("")
              .map((c) => `${c}.`)
              .join(""),
          why: "adds each character followed by a full stop",
        },
      ]);
      return output(
        lines([`word = "${word}"`, 'out = ""', "for ch in word:", ...form.code.map((l) => `    ${l}`), "print(out)"]),
        form.out(word),
        {
          explanation: `out starts empty, and each pass ${form.why}.`,
          hints: [
            "Work through the first three passes by hand.",
            "Is each character added at the front or at the end?",
          ],
        },
      );
    },
  }),
  slow({
    id: "py.for.write-count",
    concept: "py.for",
    slot: "for-write",
    make(rng) {
      const text = `${rng.pick(WORDS)} ${rng.int(1, 9999)} ${rng.pick(WORDS)} ${rng.int(0, 99)}`;
      const kind = rng.pick([
        {
          what: "digits",
          test: "ch.isdigit()",
          ok: (c: string) => /[0-9]/.test(c),
          hint: "ch.isdigit() says whether a character is a digit.",
        },
        {
          what: "spaces",
          test: 'ch == " "',
          ok: (c: string) => c === " ",
          hint: 'A space is the one-character text " ".',
        },
        {
          what: "vowels",
          test: 'ch in "aeiou"',
          ok: (c: string) => VOWELS.includes(c),
          hint: 'ch in "aeiou" says whether a character is a vowel.',
        },
      ]);
      const count = text.split("").filter(kind.ok).length;
      return program(
        `With a \`for\` loop, set \`found\` to how many ${kind.what} \`text\` holds, without using \`count\`. Then print \`${kind.what}: ${count}\` from it.`,
        {
          fileName: "count_kind.py",
          starterCode: `text = "${text}"\n`,
          tests: `def test_text_unchanged():\n    expect_equal(text, "${text}")\n\n\ndef test_found():\n    expect_equal(found, ${count})\n\n\ndef test_line():\n    expect_equal(output(), "${kind.what}: ${count}\\n")\n`,
        },
        `text = "${text}"\nfound = 0\nfor ch in text:\n    if ${kind.test}:\n        found = found + 1\nprint(f"${kind.what}: {found}")\n`,
        ["Start a counter at 0 before the loop.", kind.hint],
      );
    },
  }),
  slow({
    id: "py.for.write-filter",
    concept: "py.for",
    slot: "for-write",
    make(rng) {
      const word = `${rng.pick(WORDS)}${rng.pick(WORDS)}`;
      const kept = word
        .split("")
        .filter((c) => !VOWELS.includes(c))
        .join("");
      return program(
        `With a \`for\` loop, set \`kept\` to \`word\` with its vowels taken out, without using \`replace\`. Then print it.`,
        {
          fileName: "no_vowels.py",
          starterCode: `word = "${word}"\n`,
          tests: `def test_word_unchanged():\n    expect_equal(word, "${word}")\n\n\ndef test_kept():\n    expect_equal(kept, "${kept}")\n\n\ndef test_line():\n    expect_equal(output(), "${kept}\\n")\n`,
        },
        `word = "${word}"\nkept = ""\nfor ch in word:\n    if ch not in "aeiou":\n        kept = kept + ch\nprint(kept)\n`,
        ["Start kept as empty text.", 'Add a character only when it is not in "aeiou".'],
      );
    },
  }),

  // range.
  quick({
    id: "py.range.values",
    concept: "py.range",
    slot: "for-range",
    difficulty: -0.5,
    make(rng) {
      const [start, stop, step] = someRange(rng);
      const values = range(start, stop, step);
      return output(lines([`for i in ${call(start, stop, step)}:`, "    print(i)"]), values.join("\n"), {
        explanation: `${call(start, stop, step)} starts at ${start} and ${step > 0 ? "adds" : "takes off"} ${Math.abs(step)} each time: ${values.join(", ")}. The next, ${values.at(-1)! + step}, would be at or past ${stop}, and stop is never given.`,
        hints: [
          `Start at ${start} and ${step > 0 ? "add" : "take off"} ${Math.abs(step)} each time.`,
          `Stop before you reach ${stop}.`,
        ],
      });
    },
  }),
  quick({
    id: "py.range.count",
    concept: "py.range",
    slot: "for-down",
    make(rng) {
      const [start, stop, step] = someRange(rng);
      const values = range(start, stop, step);
      return number("How many lines does this program print?", values.length, {
        code: lines([`for i in ${call(start, stop, step)}:`, "    print(i)"]),
        run: "lines",
        explanation: `The range gives ${values.join(", ")}: ${values.length} numbers, so the body runs ${values.length} times.`,
        hints: ["List the numbers the range gives.", "Stop itself is never given."],
      });
    },
  }),
  quick({
    id: "py.range.sum",
    concept: "py.range",
    slot: "for-range",
    make(rng) {
      const [start, stop, step] = someRange(rng);
      const values = range(start, stop, step);
      const total = values.reduce((s, v) => s + v, 0);
      return output(
        lines(["total = 0", `for k in ${call(start, stop, step)}:`, "    total = total + k", "print(total)"]),
        String(total),
        {
          explanation: `The range gives ${values.join(", ")}, and each is added to total: ${values.join(" + ")} = ${total}.`,
          hints: ["List the numbers the range gives.", "Add them up, starting from 0."],
        },
      );
    },
  }),
  short({
    id: "py.range.every-other",
    seconds: 120,
    concept: "py.range",
    slot: "for-index",
    make(rng) {
      const word = rng.pick(WORDS);
      const k = rng.int(2, 3);
      const from = rng.int(0, 1);
      const indexes = range(from, word.length, k);
      return output(
        lines([
          `word = "${word}"`,
          'out = ""',
          `for i in range(${from}, len(word), ${k}):`,
          "    out = out + word[i]",
          "print(out)",
        ]),
        indexes.map((i) => word[i]).join(""),
        {
          explanation: `len(word) is ${word.length}, so the range gives the indexes ${indexes.join(", ")}, and out collects the character at each: ${indexes.map((i) => word[i]).join("")}.`,
          hints: ["What is len(word)?", "Which indexes does the range give?"],
        },
      );
    },
  }),
  slow({
    id: "py.range.write-multiples",
    concept: "py.range",
    slot: "for-write",
    make(rng) {
      const k = rng.int(3, 13);
      const n = rng.int(4, 9);
      const values = Array.from({ length: n }, (_, i) => k * (i + 1));
      return program(
        `With a \`for\` loop over a \`range\` with a step, print the first ${n} multiples of \`k\`, from ${k} to ${k * n}, one to a line.`,
        {
          fileName: "multiples.py",
          starterCode: `k = ${k}\n`,
          tests: `def test_k_unchanged():\n    expect_equal(k, ${k})\n\n\ndef test_lines():\n    expect_equal(output(), "${values.join("\\n")}\\n")\n`,
        },
        `k = ${k}\nfor m in range(k, ${k * n + 1}, k):\n    print(m)\n`,
        ["Start at k and step by k.", `The stop must be past ${k * n}, so that it is given.`],
      );
    },
  }),
  slow({
    id: "py.range.write-countdown",
    concept: "py.range",
    slot: "for-write",
    make(rng) {
      const n = rng.int(3, 12);
      const last = rng.pick(["Lift off", "Go", "Start"]);
      const values = Array.from({ length: n }, (_, i) => n - i);
      return program(
        `With a \`for\` loop over a \`range\`, print a countdown from \`n\` to 1, one number to a line, then \`${last}\`.`,
        {
          fileName: "countdown.py",
          starterCode: `n = ${n}\n`,
          tests: `def test_n_unchanged():\n    expect_equal(n, ${n})\n\n\ndef test_lines():\n    expect_equal(output(), "${values.join("\\n")}\\n${last}\\n")\n`,
        },
        `n = ${n}\nfor i in range(n, 0, -1):\n    print(i)\nprint("${last}")\n`,
        ["A negative step counts down.", "Stop is never given, so to finish at 1 the stop must be 0."],
      );
    },
  }),
];

export const generators = generated(templates);

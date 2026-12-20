import "server-only";
import {
  bug,
  gapNumber,
  gapOf,
  GAP,
  number,
  output,
  program,
  pyText,
  quick,
  retry,
  short,
  slow,
  withTries,
} from "@/content/make";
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

/** Tests on one character, for the counting questions, each with what it says of a character. */
const TESTS = [
  { test: 'ch in "aeiou"', ok: (c: string) => VOWELS.includes(c) },
  { test: 'ch not in "aeiou"', ok: (c: string) => !VOWELS.includes(c) },
  { test: "ch.isdigit()", ok: (c: string) => /[0-9]/.test(c) },
  { test: 'ch == " "', ok: (c: string) => c === " " },
  { test: 'ch != " "', ok: (c: string) => c !== " " },
  { test: 'ch in "aeiou "', ok: (c: string) => VOWELS.includes(c) || c === " " },
];

const countOf = (text: string, ok: (c: string) => boolean) => text.split("").filter(ok).length;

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
          tests: withTries(
            `def test_text_unchanged():\n    expect_equal(text, "${text}")\n\n\ndef test_found():\n    expect_equal(found, ${count})\n\n\ndef test_line():\n    expect_equal(output(), "${kind.what}: ${count}\\n")\n`,
            [`${rng.pick(WORDS)} ${rng.int(10, 99)} ${rng.pick(WORDS)} ${rng.pick(WORDS)} 7`, "", "xyz"].map(
              (other) => {
                const n = other.split("").filter(kind.ok).length;
                return { set: { text: pyText(other) }, names: { found: `${n}` }, prints: `${kind.what}: ${n}\n` };
              },
            ),
          ),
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
          tests: withTries(
            `def test_word_unchanged():\n    expect_equal(word, "${word}")\n\n\ndef test_kept():\n    expect_equal(kept, "${kept}")\n\n\ndef test_line():\n    expect_equal(output(), "${kept}\\n")\n`,
            [`${rng.pick(WORDS)}${rng.pick(WORDS)}`, "rhythm", "aeiou"].map((other) => {
              const left = other
                .split("")
                .filter((c) => !VOWELS.includes(c))
                .join("");
              return { set: { word: pyText(other) }, names: { kept: pyText(left) }, prints: `${left}\n` };
            }),
          ),
        },
        `word = "${word}"\nkept = ""\nfor ch in word:\n    if ch not in "aeiou":\n        kept = kept + ch\nprint(kept)\n`,
        ["Start kept as empty text.", 'Add a character only when it is not in "aeiou".'],
      );
    },
  }),

  // Gaps and bugs: answered by reading the loop, since a program with a gap or a bug to find cannot be run for the answer.
  quick({
    id: "py.for.gap-test",
    concept: "py.for",
    slot: "for-count",
    make(rng) {
      return retry(() => {
        const text = `${rng.pick(WORDS)} ${rng.int(0, 999)} ${rng.pick(WORDS)}`;
        const [right, ...others] = rng.shuffle(TESTS);
        const fill = (t: (typeof TESTS)[number]) => ({ fill: t.test, prints: String(countOf(text, t.ok)) });
        const count = countOf(text, right.ok);
        return gapOf(
          rng,
          lines([
            `text = "${text}"`,
            "count = 0",
            "for ch in text:",
            `    if ${GAP}:`,
            "        count = count + 1",
            "print(count)",
          ]),
          fill(right),
          others.map(fill),
          {
            explanation: `The loop looks at each of the ${text.length} characters of the text, spaces included, and count goes up by 1 for each one that passes the test. Only \`${right.test}\` passes exactly ${count} of them.`,
            hints: [
              "Write the text out, one character at a time, spaces included.",
              "For each option, count the characters that pass it.",
            ],
          },
        );
      });
    },
  }),
  quick({
    id: "py.for.gap-over",
    concept: "py.for",
    slot: "for-chars",
    make(rng) {
      return retry(() => {
        const word = rng.pick(WORDS);
        const letter = rng.pick(word.split("").filter((c) => VOWELS.includes(c)));
        const k = rng.int(1, word.length - 1);
        const forms = [
          { fill: "word", over: word },
          { fill: '"word"', over: "word" },
          { fill: "word.upper()", over: word.toUpperCase() },
          { fill: `word[${k}:]`, over: word.slice(k) },
          { fill: `word[:${k}]`, over: word.slice(0, k) },
          { fill: "word + word", over: word + word },
          { fill: `"${letter}" * 3`, over: letter.repeat(3) },
        ];
        const fill = (f: (typeof forms)[number]) => ({
          fill: f.fill,
          prints: String(f.over.split("").filter((c) => c === letter).length),
        });
        const [right, ...others] = rng.shuffle(forms);
        const count = fill(right).prints;
        return gapOf(
          rng,
          lines([
            `word = "${word}"`,
            "count = 0",
            `for ch in ${GAP}:`,
            `    if ch == "${letter}":`,
            "        count = count + 1",
            "print(count)",
          ]),
          fill(right),
          others.map(fill),
          {
            explanation: `The loop counts the characters equal to "${letter}" in whatever it walks through. \`${right.fill}\` is ${JSON.stringify(right.over)}, which holds ${count} of them. Watch for "word" in quotes: that is the text w-o-r-d, not the name word.`,
            hints: [
              "Work out the text each option gives before the loop walks through it.",
              `Then count the "${letter}"s in it. Capitals are different characters.`,
            ],
          },
        );
      });
    },
  }),
  quick({
    id: "py.for.bug-count",
    concept: "py.for",
    slot: "for-count",
    make(rng) {
      return retry(() => {
        const text = `${rng.pick(WORDS)} ${rng.pick(WORDS)}`;
        const right = rng.pick(TESTS.filter((t) => t.test !== 'ch != " "'));
        const should = countOf(text, right.ok);
        const flaw = rng.pick([
          {
            line: 5,
            wrong: "count = 1",
            does: Math.min(should, 1),
            why: "sets count to 1 at every match instead of adding 1 to it, so it can never pass 1",
          },
          {
            line: 2,
            wrong: "count = 1",
            does: should + 1,
            why: "starts count at 1, so the count is one too many",
          },
          {
            line: 3,
            wrong: "for ch in text[1:]:",
            does: countOf(text.slice(1), right.ok),
            why: "skips the first character, so it is never tested",
          },
          {
            line: 4,
            wrong: `if not ${right.test}:`,
            does: text.length - should,
            why: "counts the characters that fail the test instead of those that pass it",
          },
        ]);
        if (flaw.does === should) return null;
        const good = [
          "text = " + JSON.stringify(text),
          "count = 0",
          "for ch in text:",
          `    if ${right.test}:`,
          "        count = count + 1",
          "print(count)",
        ];
        const program = [...good];
        program[flaw.line - 1] = good[flaw.line - 1].replace(/\S.*$/, flaw.wrong);
        return bug(
          rng,
          lines(program),
          { line: flaw.line, to: good[flaw.line - 1], others: rng.shuffle([1, 2, 3, 4, 5, 6]) },
          String(should),
          String(flaw.does),
          {
            prompt: `This program should print how many characters of the text pass \`${right.test}\`, which is ${should}. It prints ${flaw.does} instead. Which line is wrong?`,
            explanation: `Line ${flaw.line} ${flaw.why}. It should read \`${good[flaw.line - 1].trim()}\`.`,
            hints: [
              "Trace the loop on the text, one character at a time.",
              `What would make the count come out as ${flaw.does}?`,
            ],
          },
        );
      });
    },
  }),
  short({
    id: "py.for.gap-step",
    seconds: 90,
    concept: "py.for",
    slot: "for-count",
    make(rng) {
      const word = rng.pick(WORDS);
      const k = rng.int(2, 9);
      return gapNumber(
        "This program prints the number below. What number goes in the gap?",
        lines([`word = "${word}"`, "n = 0", "for ch in word:", `    n = n + ${GAP}`, "print(n)"]),
        k,
        String(word.length * k),
        {
          explanation: `The loop makes one pass for each of the ${word.length} characters of ${word}, and each pass adds the same number to n. ${word.length} passes of ${k} make ${word.length * k}.`,
          hints: ["How many passes does the loop make?", "Each pass adds the number in the gap."],
        },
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
        `With a \`for\` loop over a \`range\` with a step, print the first ${n} multiples of \`k\`, one to a line: for \`k = ${k}\`, from ${k} to ${k * n}. It should work for any \`k\`.`,
        {
          fileName: "multiples.py",
          starterCode: `k = ${k}\n`,
          tests: withTries(
            `def test_k_unchanged():\n    expect_equal(k, ${k})\n\n\ndef test_lines():\n    expect_equal(output(), "${values.join("\\n")}\\n")\n`,
            [1, k + rng.int(1, 9), 25].map((other) => ({
              set: { k: `${other}` },
              prints: Array.from({ length: n }, (_, i) => `${other * (i + 1)}\n`).join(""),
            })),
          ),
        },
        `k = ${k}\nfor m in range(k, ${n} * k + 1, k):\n    print(m)\n`,
        ["Start at k and step by k.", `The stop must be past ${n} times k, so that the last is given.`],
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
          tests: withTries(
            `def test_n_unchanged():\n    expect_equal(n, ${n})\n\n\ndef test_lines():\n    expect_equal(output(), "${values.join("\\n")}\\n${last}\\n")\n`,
            [1, n + rng.int(1, 5), 0].map((other) => ({
              set: { n: `${other}` },
              prints: Array.from({ length: other }, (_, i) => `${other - i}\n`).join("") + `${last}\n`,
            })),
          ),
        },
        `n = ${n}\nfor i in range(n, 0, -1):\n    print(i)\nprint("${last}")\n`,
        ["A negative step counts down.", "Stop is never given, so to finish at 1 the stop must be 0."],
      );
    },
  }),
];

export const generators = generated(templates);

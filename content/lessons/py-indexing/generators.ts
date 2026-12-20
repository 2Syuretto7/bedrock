import "server-only";
import { choice, counted, number, output, program, pyText, quick, short, slow, withTries } from "@/content/make";
import { prints, stops, two, WORDS } from "@/content/shared";
import { shuffled } from "@/engine/review/types";
import { generated, type Generator } from "@/engine/learn/items";

/** Python's s[i], with negative indexes from the end. */
const at = (s: string, i: number) => s[i < 0 ? s.length + i : i];

/** Python's s[start:stop:step] for the cases the generators use. */
function slice(s: string, start: number | null, stop: number | null, step = 1): string {
  const n = s.length;
  const norm = (i: number) => (i < 0 ? Math.max(0, n + i) : Math.min(n, i));
  if (step > 0) {
    const from = start === null ? 0 : norm(start);
    const to = stop === null ? n : norm(stop);
    let out = "";
    for (let i = from; i < to; i += step) out += s[i];
    return out;
  }
  const from = start === null ? n - 1 : Math.min(n - 1, start < 0 ? n + start : start);
  const to = stop === null ? -1 : stop < 0 ? n + stop : stop;
  let out = "";
  for (let i = from; i > to; i += step) out += s[i];
  return out;
}

/** Questions on Indexing and slicing, each made afresh from a seed. */
const templates: Generator[] = [
  {
    id: "py.indexing.front-back",
    concept: "py.indexing",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "ix-wrap",
    version: "1",
    make(rng) {
      const word = rng.pick(WORDS);
      const i = rng.int(0, word.length - 1);
      const j = -rng.int(1, word.length);
      const k = rng.int(1, word.length - 1);
      const lines = rng
        .shuffle([
          { code: `print(word[${i}], word[${j}])`, out: `${at(word, i)} ${at(word, j)}` },
          { code: `print(word[len(word) - ${k}])`, out: at(word, word.length - k) },
          { code: `print(word[0] + word[-1])`, out: word[0] + word.at(-1)! },
        ])
        .slice(0, 2);
      return {
        prompt: "What does this program print?",
        question: { kind: "output", code: `word = "${word}"\n${lines.map((l) => l.code).join("\n")}\n` },
        key: { kind: "output", expected: lines.map((l) => l.out).join("\n") },
        explanation: `Indexes count from 0 at the front, so word[0] is the first character. Negative indexes count from the end: word[-1] is the last. "${word}" has ${word.length} characters, indexes 0 to ${word.length - 1}.`,
        hints: ["Write the word out with its indexes under it, from 0.", "Index −1 is the last character."],
      };
    },
  },
  {
    id: "py.slicing.start-stop-step",
    concept: "py.slicing",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "ix-wrap",
    version: "1",
    make(rng) {
      const word = rng.pick(WORDS.filter((w) => w.length >= 6));
      const a = rng.int(1, 3);
      const b = rng.int(a + 2, word.length - 1);
      const forms: { code: string; out: string }[] = [
        { code: `word[${a}:${b}]`, out: slice(word, a, b) },
        { code: `word[:${a + 1}]`, out: slice(word, null, a + 1) },
        { code: `word[-${a + 1}:]`, out: slice(word, -(a + 1), null) },
        { code: `word[::2]`, out: slice(word, null, null, 2) },
        { code: `word[::-1]`, out: slice(word, null, null, -1) },
        { code: `word[${a}::${a + 1}]`, out: slice(word, a, null, a + 1) },
      ];
      const lines = rng.shuffle(forms).slice(0, 3);
      return {
        prompt: "What does this program print?",
        question: { kind: "output", code: `word = "${word}"\n${lines.map((l) => `print(${l.code})`).join("\n")}\n` },
        key: { kind: "output", expected: lines.map((l) => l.out).join("\n") },
        explanation:
          "s[start:stop] runs from start up to, but not including, stop; a missing start means the beginning and a missing stop means the end. A step takes every step-th character, and a step of −1 walks backwards, reversing the string.",
        hints: ["The stop index is not included.", "word[::-1] reverses the word."],
      };
    },
  },
  {
    id: "py.immutability.assign",
    concept: "py.immutability",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "ix-immutable",
    version: "1",
    make(rng) {
      const word = rng.pick(WORDS);
      const letter = rng.pick(["B", "D", "M", "P", "T"]);
      const rebuilt = letter + word.slice(1);
      const broken = rng.next() < 0.5;
      const code = broken
        ? `word = "${word}"\nword[0] = "${letter}"\nprint(word)\n`
        : `word = "${word}"\nword = "${letter}" + word[1:]\nprint(word)\n`;
      const right = broken ? stops("TypeError") : prints(rebuilt);
      const { options, correct } = shuffled(rng, right, [
        broken ? prints(rebuilt) : stops("TypeError"),
        prints(word),
        stops("IndexError"),
      ]);
      return {
        prompt: "What happens when this runs?",
        question: { kind: "choice", options, code },
        key: { kind: "choice", correct, options: options.length },
        explanation: broken
          ? "Strings are immutable: no character of a string can be replaced. Assigning to word[0] stops with a TypeError. To change it, build a new string and give the name to it."
          : `Strings cannot be changed, but a name can move to a new string. "${letter}" + word[1:] builds a new string, "${rebuilt}", and word now refers to it.`,
        hints: [
          "Can a character inside a string be replaced?",
          "Building a new string and reassigning the name is always allowed.",
        ],
        run: broken ? "error" : "stdout",
      };
    },
  },
];

const lines = (xs: string[]) => xs.join("\n") + "\n";
type Row = { code: string; out: string };
const run = (rows: Row[]) => ({
  code: lines(rows.map((r) => `print(${r.code})`)),
  out: rows.map((r) => r.out).join("\n"),
});
const LETTERS = ["X", "Q", "Z", "K", "J"];
const EXTENSIONS = ["csv", "txt", "png", "pdf", "json", "py"];

const more: Generator[] = [
  // Indexing.
  quick({
    id: "py.indexing.char-at",
    concept: "py.indexing",
    slot: "ix-index",
    difficulty: -0.5,
    make(rng) {
      const word = rng.pick(WORDS);
      const n = word.length;
      const [i, k] = [rng.int(0, n - 1), rng.int(0, n - 1)];
      const j = rng.int(1, n);
      const { code, out } = run(
        rng.shuffle([
          { code: `word[${i}]`, out: at(word, i) },
          { code: `word[-${j}]`, out: at(word, -j) },
          { code: `word[${i}] + word[${k}]`, out: at(word, i) + at(word, k) },
        ]),
      );
      return output(`word = "${word}"\n${code}`, out, {
        explanation: `"${word}" has ${n} characters, at indexes 0 to ${n - 1} from the front and −${n} to −1 from the back. word[${i}] is ${at(word, i)}, and word[−${j}] is ${at(word, -j)}.`,
        hints: ["Write the word out with its indexes under it, starting from 0.", "Index −1 is the last character."],
      });
    },
  }),
  quick({
    id: "py.indexing.past-the-end",
    concept: "py.indexing",
    slot: "ix-error",
    make(rng) {
      const word = rng.pick(WORDS);
      const n = word.length;
      const pick = rng.pick([n, -n - 1, n - 1, -n, rng.int(1, n - 2)]);
      const inside = pick >= -n && pick < n;
      const right = inside ? prints(at(word, pick)) : stops("IndexError");
      const wrong = [stops("IndexError"), prints(word[0]), prints(word[n - 1]), prints(word[1]), stops("TypeError")];
      return choice(rng, "What happens when this runs?", right, wrong, {
        code: `word = "${word}"\nprint(word[${pick}])\n`,
        run: inside ? "stdout" : "error",
        explanation: `"${word}" has ${n} characters, so its indexes run from 0 to ${n - 1}, or from −${n} to −1 counting from the end. ${inside ? `${pick} is inside that range, so it picks out ${at(word, pick)}.` : `${pick} is outside it, so Python stops with IndexError.`}`,
        hints: [
          "How many characters does the word have?",
          "What is the last index from the front, and the first from the back?",
        ],
      });
    },
  }),
  quick({
    id: "py.indexing.which-index",
    concept: "py.indexing",
    slot: "ix-index",
    make(rng) {
      const word = rng.pick(WORDS);
      const n = word.length;
      if (rng.next() < 0.5) {
        return number(
          `\`word = "${word}"\`. What is the index of its last character, counting from the front?`,
          n - 1,
          {
            explanation: `"${word}" has ${n} characters. Counting from 0, the last is at ${n} − 1 = ${n - 1}.`,
            hints: ["Count the characters.", "Indexes start at 0, so the last is one less than the length."],
            check: `len("${word}") - 1`,
          },
        );
      }
      return number(`\`word = "${word}"\`. Which negative index picks out its first character?`, -n, {
        explanation: `Negative indexes count back from the end: −1 is the last character, so the first of ${n} is −${n}.`,
        hints: ["Index −1 is the last character.", "How many steps back from the end is the first?"],
        check: `-len("${word}")`,
      });
    },
  }),
  quick({
    id: "py.indexing.length-and-last",
    concept: "py.indexing",
    slot: "ix-error",
    make(rng) {
      const word = rng.pick(WORDS);
      const n = word.length;
      const k = rng.int(2, n - 1);
      const { code, out } = run(
        rng
          .shuffle([
            { code: "len(word)", out: String(n) },
            { code: "word[len(word) - 1]", out: word[n - 1] },
            { code: "word[-len(word)]", out: word[0] },
            { code: `word[len(word) - ${k}]`, out: word[n - k] },
          ])
          .slice(0, 3),
      );
      return output(`word = "${word}"\n${code}`, out, {
        explanation: `len(word) is ${n}, so the indexes run from 0 to ${n - 1}. len(word) − 1 is the last index, and −len(word) counts all the way back to the first.`,
        hints: ["Work out len(word) first.", "Then work out the index before looking it up."],
      });
    },
  }),
  short({
    id: "py.indexing.wrap",
    seconds: 105,
    concept: "py.indexing",
    slot: "ix-wrap",
    make(rng) {
      const word = rng.pick(WORDS);
      const n = word.length;
      const [i, start, steps] = [rng.int(n, 3 * n), rng.int(0, n - 1), rng.int(n, 4 * n)];
      const { code, out } = run(
        rng.shuffle([
          { code: `word[${i} % len(word)]`, out: word[i % n] },
          { code: `word[(${start} + ${steps}) % ${n}]`, out: word[(start + steps) % n] },
        ]),
      );
      return output(`word = "${word}"\n${code}`, out, {
        explanation: `The word has ${n} characters. ${i} % ${n} = ${i % n}, and (${start} + ${steps}) % ${n} = ${(start + steps) % n}. Taking the remainder wraps an index past the end back round to the start.`,
        hints: ["Work out each remainder first.", `The remainder on dividing by ${n} is always from 0 to ${n - 1}.`],
      });
    },
  }),
  slow({
    id: "py.indexing.write-ends",
    concept: "py.indexing",
    slot: "ix-write-initials",
    make(rng) {
      const word = rng.pick(WORDS) + (rng.next() < 0.5 ? String(rng.int(2, 99)) : "");
      const ends = word[0] + word[word.length - 1];
      return program(
        "Set `ends` to the first and the last character of `word`, joined, then print it. Use indexing, so any word works.",
        {
          fileName: "ends.py",
          starterCode: `word = "${word}"\n`,
          tests: withTries(
            `def test_word_unchanged():\n    expect_equal(word, "${word}")\n\n\ndef test_ends():\n    expect_equal(ends, "${ends}")\n\n\ndef test_line():\n    expect_equal(output(), "${ends}\\n")\n`,
            [rng.pick(WORDS.filter((w) => w !== word)), "ok", "a", "tensor42"].map((w) => {
              const e = w[0] + w[w.length - 1];
              return { set: { word: pyText(w) }, names: { ends: pyText(e) }, prints: `${e}\n` };
            }),
          ),
        },
        `word = "${word}"\nends = word[0] + word[-1]\nprint(ends)\n`,
        ["The first character is at index 0.", "Index −1 is the last character, whatever the length."],
      );
    },
  }),
  slow({
    id: "py.indexing.fix-last",
    concept: "py.indexing",
    slot: "ix-write-initials",
    make(rng) {
      const word = rng.pick(WORDS) + (rng.next() < 0.5 ? String(rng.int(2, 99)) : "");
      const last = word[word.length - 1];
      return program(
        "This program should print the last character of `word`, but it stops with an error. Fix it so it works for a word of any length.",
        {
          fileName: "last.py",
          starterCode: `word = "${word}"\nlast = word[len(word)]\nprint(last)\n`,
          tests: withTries(
            `def test_word_unchanged():\n    expect_equal(word, "${word}")\n\n\ndef test_last():\n    expect_equal(last, "${last}")\n\n\ndef test_line():\n    expect_equal(output(), "${last}\\n")\n`,
            [rng.pick(WORDS.filter((w) => w !== word)), "x", "tensor42"].map((w) => ({
              set: { word: pyText(w) },
              names: { last: pyText(w[w.length - 1]) },
              prints: `${w[w.length - 1]}\n`,
            })),
          ),
        },
        `word = "${word}"\nlast = word[len(word) - 1]\nprint(last)\n`,
        [
          "What are the smallest and largest indexes of a word with len(word) characters?",
          "There is no index len(word): the last is one before it.",
        ],
      );
    },
  }),

  // Slicing.
  quick({
    id: "py.slicing.pieces",
    concept: "py.slicing",
    slot: "ix-slice",
    difficulty: -0.5,
    make(rng) {
      const [word, ext] = [rng.pick(WORDS), rng.pick(EXTENSIONS)];
      const name = `${word}_${rng.int(1, 9)}.${ext}`;
      const n = name.length;
      const [a, b] = [rng.int(0, 3), rng.int(5, n - 1)];
      const k = rng.int(2, n - 2);
      const { code, out } = run(
        rng
          .shuffle([
            { code: `name[${a}:${b}]`, out: slice(name, a, b) },
            { code: `name[:${k}]`, out: slice(name, null, k) },
            { code: `name[${k}:]`, out: slice(name, k, null) },
            { code: `name[-${ext.length}:]`, out: ext },
          ])
          .slice(0, 3),
      );
      return output(`name = "${name}"\n${code}`, out, {
        explanation: `name[a:b] runs from index a up to, but not including, index b. A missing start means the beginning, a missing stop means the end, and a negative start counts from the end.`,
        hints: ["Write the indexes under the characters, from 0.", "The stop index is not included."],
      });
    },
  }),
  quick({
    id: "py.slicing.length",
    concept: "py.slicing",
    slot: "ix-slice",
    make(rng) {
      const word = rng.pick(WORDS.filter((w) => w.length >= 6));
      const n = word.length;
      const a = rng.int(0, 3);
      const b = rng.int(a + 1, n);
      const negative = rng.next() < 0.4 && b < n;
      const stop = negative ? `-${n - b}` : String(b);
      return number(`\`word = "${word}"\`. How many characters does \`word[${a}:${stop}]\` have?`, b - a, {
        explanation: `${negative ? `word has ${n} characters, so index ${stop} is ${b}. ` : ""}A slice from ${a} up to but not including ${b} has ${b} − ${a} = ${counted(b - a, "character")}.`,
        hints: ["A slice from a to b has b − a characters.", "Turn a negative index into one from the front first."],
        check: `len("${word}"[${a}:${stop}])`,
      });
    },
  }),
  quick({
    id: "py.slicing.backwards",
    concept: "py.slicing",
    slot: "ix-reverse",
    make(rng) {
      const word = rng.pick(WORDS);
      const k = rng.int(2, 4);
      const { code, out } = run(
        rng
          .shuffle([
            { code: "word[::-1]", out: slice(word, null, null, -1) },
            { code: "word[::-2]", out: slice(word, null, null, -2) },
            { code: `word[${k}::-1]`, out: slice(word, k, null, -1) },
            { code: `word[::${k}]`, out: slice(word, null, null, k) },
          ])
          .slice(0, 3),
      );
      return output(`word = "${word}"\n${code}`, out, {
        explanation:
          "A step takes every step-th character. A negative step walks backwards, so with no start and stop, word[::-1] is the whole word reversed and word[::-2] every second character from the end. word[k::-1] walks back from index k to the start.",
        hints: ["Which end does a negative step start from?", "Write the indexes under the characters."],
      });
    },
  }),
  quick({
    id: "py.slicing.prefix",
    concept: "py.slicing",
    slot: "ix-binary",
    make(rng) {
      const n = rng.int(5, 255);
      const { code, out } = run(
        rng
          .shuffle([
            { code: `bin(${n})[2:]`, out: n.toString(2) },
            { code: `hex(${n})[2:]`, out: n.toString(16) },
            { code: `len(bin(${n})) - 2`, out: String(n.toString(2).length) },
            { code: `bin(${n})[:2]`, out: "0b" },
          ])
          .slice(0, 3),
      );
      return output(code, out, {
        explanation: `bin and hex put 0b and 0x in front of the digits, and slicing from index 2 drops those two characters. ${n} is ${n.toString(2)} in binary and ${n.toString(16)} in hex.`,
        hints: [`Write ${n} in binary and in hex.`, "The prefix is the first two characters."],
      });
    },
  }),
  short({
    id: "py.slicing.extension",
    seconds: 120,
    concept: "py.slicing",
    slot: "ix-wrap",
    make(rng) {
      const [word, ext, other] = [rng.pick(WORDS), rng.pick(EXTENSIONS), rng.pick(EXTENSIONS)];
      const name = `${word}.${ext}`;
      const k = other.length + 1;
      const { code, out } = run(
        rng.shuffle([
          { code: `name[-${k}:] == ".${other}"`, out: name.slice(-k) === `.${other}` ? "True" : "False" },
          { code: `name[:-${ext.length + 1}]`, out: word },
          { code: `name[:-${ext.length + 1}] + ".${other}"`, out: `${word}.${other}` },
        ]),
      );
      return output(`name = "${name}"\n${code}`, out, {
        explanation: `A negative index in a slice counts from the end. name[-${k}:] is the last ${k} characters, ${name.slice(-k)}. name[:-${ext.length + 1}] is everything but the last ${ext.length + 1}, which drops .${ext} and leaves ${word}.`,
        hints: ["name[-k:] is the last k characters.", "name[:-k] is everything except the last k."],
      });
    },
  }),
  slow({
    id: "py.slicing.write-middle",
    concept: "py.slicing",
    slot: "ix-write-initials",
    make(rng) {
      const [word, ext] = [rng.pick(WORDS), rng.pick(EXTENSIONS.filter((e) => e.length === 3))];
      const name = `${word}.${ext}`;
      return program(
        "Set `stem` to the file name without its extension, using a slice, then print it. Every file name here ends in a dot and three letters.",
        {
          fileName: "stem.py",
          starterCode: `name = "${name}"\n`,
          tests: withTries(
            `def test_name_unchanged():\n    expect_equal(name, "${name}")\n\n\ndef test_stem():\n    expect_equal(stem, "${word}")\n\n\ndef test_line():\n    expect_equal(output(), "${word}\\n")\n`,
            [
              [rng.pick(WORDS.filter((w) => w !== word)), ext],
              ["a", "txt"],
              ["my.notes", "csv"],
            ].map(([w, e]) => ({ set: { name: pyText(`${w}.${e}`) }, names: { stem: pyText(w) }, prints: `${w}\n` })),
          ),
        },
        `name = "${name}"\nstem = name[:-4]\nprint(stem)\n`,
        [
          "How many characters does the dot and the extension take up?",
          "name[:-k] is everything except the last k characters.",
        ],
      );
    },
  }),

  // Strings never change.
  quick({
    id: "py.immutability.rebuild",
    concept: "py.immutability",
    slot: "ix-immutable",
    make(rng) {
      const word = rng.pick(WORDS);
      const i = rng.int(0, word.length - 1);
      const letter = rng.pick(LETTERS);
      const changed = word.slice(0, i) + letter + word.slice(i + 1);
      return output(
        `s = "${word}"\nt = s[:${i}] + "${letter}" + s[${i + 1}:]\nprint(s)\nprint(t)\n`,
        `${word}\n${changed}`,
        {
          explanation: `The slices and + build a new string, ${changed}, and t names it. s still names the original string, which never changed.`,
          hints: [
            "Does anything change the string s names?",
            `s[:${i}] stops just before index ${i}, and s[${i + 1}:] starts just after it.`,
          ],
        },
      );
    },
  }),
  quick({
    id: "py.immutability.which-works",
    concept: "py.immutability",
    slot: "ix-immutable",
    make(rng) {
      const word = rng.pick(WORDS);
      const letter = rng.pick(LETTERS);
      const i = rng.int(1, word.length - 2);
      const form = rng.pick([
        { code: `word[${i}] = "${letter}"`, right: stops("TypeError") },
        {
          code: `word = word[:${i}] + "${letter}" + word[${i + 1}:]`,
          right: prints(word.slice(0, i) + letter + word.slice(i + 1)),
        },
        { code: `word = word + "${letter}"`, right: prints(word + letter) },
        { code: `word[-1] = "${letter}"`, right: stops("TypeError") },
      ]);
      return choice(
        rng,
        "What happens when this runs?",
        form.right,
        [
          stops("TypeError"),
          stops("IndexError"),
          prints(word),
          prints(word.slice(0, i) + letter + word.slice(i + 1)),
          prints(word + letter),
        ],
        {
          code: `word = "${word}"\n${form.code}\nprint(word)\n`,
          run: form.right.startsWith("It stops") ? "error" : "stdout",
          explanation:
            "A string cannot be changed, so assigning to one of its characters stops with TypeError. Building a new string and giving the name to it is always allowed.",
          hints: ["Is the program changing a string, or making a new one?", "Can you assign to word[i]?"],
        },
      );
    },
  }),
  quick({
    id: "py.immutability.two-names",
    concept: "py.immutability",
    slot: "ix-immutable",
    make(rng) {
      const [a, b] = two(rng, ["first", "copy", "old", "name", "label", "tag"]);
      const word = rng.pick(WORDS);
      const extra = rng.pick(["s", "_v2", "!", "_old", "2"]);
      return output(
        `${a} = "${word}"\n${b} = ${a}\n${a} = ${a} + "${extra}"\nprint(${a})\nprint(${b})\n`,
        `${word}${extra}\n${word}`,
        {
          explanation: `${a} + "${extra}" makes a new string, and ${a} moves to it. ${b} still names the original string, which never changed, so it prints ${word}.`,
          hints: [
            `What string does \`${b}\` name after the second line?`,
            "Does the third line change a string, or make a new one?",
          ],
        },
      );
    },
  }),
  quick({
    id: "py.immutability.new-strings",
    concept: "py.immutability",
    slot: "ix-immutable",
    make(rng) {
      const word = rng.pick(WORDS);
      const k = rng.int(2, 4);
      const { code, out } = run(
        rng
          .shuffle([
            { code: "s[::-1]", out: slice(word, null, null, -1) },
            { code: `s * ${k}`, out: word.repeat(k) },
            { code: `s[:${k}] + s`, out: word.slice(0, k) + word },
          ])
          .slice(0, 2),
      );
      return output(`s = "${word}"\n${code}print(s)\n`, `${out}\n${word}`, {
        explanation: `Reversing, repeating and joining each make a new string; none of them changes s. So the last line still prints ${word}.`,
        hints: ["Work out each expression on its own.", "Does any line give s a new value?"],
      });
    },
  }),
  quick({
    id: "py.immutability.swap-letter",
    concept: "py.immutability",
    slot: "ix-immutable",
    make(rng) {
      const word = rng.pick(WORDS);
      const i = rng.int(0, word.length - 1);
      const letter = rng.pick(LETTERS);
      const changed = word.slice(0, i) + letter + word.slice(i + 1);
      return output(
        `s = "${word}"\ns = s[:${i}] + "${letter}" + s[${i + 1}:]\nprint(s)\nprint(len(s))\n`,
        `${changed}\n${word.length}`,
        {
          explanation: `The new string is s[:${i}], then ${letter}, then s[${i + 1}:]: the character at index ${i} is left out and ${letter} takes its place, so the length is unchanged.`,
          hints: [`s[:${i}] is everything before index ${i}.`, `s[${i + 1}:] is everything after index ${i}.`],
        },
      );
    },
  }),
  short({
    id: "py.immutability.rotate",
    seconds: 135,
    concept: "py.immutability",
    slot: "ix-immutable",
    make(rng) {
      const word = rng.pick(WORDS);
      const times = rng.int(1, 3);
      let s = word;
      for (let i = 0; i < times; i++) s = s.slice(1) + s[0];
      return output(
        `s = "${word}"\nt = s\n${"s = s[1:] + s[0]\n".repeat(times)}print(s)\nprint(t)\n`,
        `${s}\n${word}`,
        {
          explanation: `Each s[1:] + s[0] builds a new string with the first character moved to the end, and s moves to it. t still names the first string, which never changed.`,
          hints: ["What does s[1:] + s[0] do to a word?", "Does any line change the string t names?"],
        },
      );
    },
  }),
  slow({
    id: "py.immutability.fix-assign",
    concept: "py.immutability",
    slot: "ix-write-initials",
    make(rng) {
      const word = rng.pick(WORDS);
      const letter = rng.pick(LETTERS);
      const fixed = letter + word.slice(1);
      return program(
        `This program tries to change the first letter of \`word\` to ${letter}, but stops with TypeError. Fix it so it prints \`${fixed}\`.`,
        {
          fileName: "first.py",
          starterCode: `word = "${word}"\nword[0] = "${letter}"\nprint(word)\n`,
          tests: `def test_word():\n    expect_equal(word, "${fixed}")\n\n\ndef test_line():\n    expect_equal(output(), "${fixed}\\n")\n`,
        },
        `word = "${word}"\nword = "${letter}" + word[1:]\nprint(word)\n`,
        [
          "A string cannot be changed, but the name can move to a new string.",
          `Build the new string from "${letter}" and a slice of word.`,
        ],
      );
    },
  }),
  slow({
    id: "py.immutability.write-swap-ends",
    concept: "py.immutability",
    slot: "ix-write-initials",
    make(rng) {
      const word = rng.pick(WORDS) + (rng.next() < 0.5 ? String(rng.int(2, 99)) : "");
      const swapped = word[word.length - 1] + word.slice(1, -1) + word[0];
      return program(
        "Set `swapped` to `word` with its first and last characters swapped, then print it. Leave `word` itself unchanged, and use indexing and slicing so any word works.",
        {
          fileName: "swap.py",
          starterCode: `word = "${word}"\n`,
          tests: withTries(
            `def test_word_unchanged():\n    expect_equal(word, "${word}")\n\n\ndef test_swapped():\n    expect_equal(swapped, "${swapped}")\n\n\ndef test_line():\n    expect_equal(output(), "${swapped}\\n")\n`,
            [rng.pick(WORDS.filter((w) => w !== word)), "ab", "python3"].map((w) => {
              const t = w[w.length - 1] + w.slice(1, -1) + w[0];
              return { set: { word: pyText(w) }, names: { swapped: pyText(t) }, prints: `${t}\n` };
            }),
          ),
        },
        `word = "${word}"\nswapped = word[-1] + word[1:-1] + word[0]\nprint(swapped)\n`,
        [
          "Build the new string in three pieces: the last character, the middle, and the first.",
          "word[1:-1] is everything but the first and last characters.",
        ],
      );
    },
  }),
  slow({
    id: "py.immutability.write-replace-at",
    concept: "py.immutability",
    slot: "ix-write-initials",
    make(rng) {
      const word = rng.pick(WORDS);
      const i = rng.int(1, word.length - 2);
      const letter = rng.pick(LETTERS);
      const fixed = word.slice(0, i) + letter + word.slice(i + 1);
      return program(
        "Set `fixed` to `text` with the character at index `i` replaced by `c`, then print it. Use `i` and `c`, not their values, so the program works whatever they are.",
        {
          fileName: "replace.py",
          starterCode: `text = "${word}"\ni = ${i}\nc = "${letter}"\n`,
          tests: withTries(
            `def test_text_unchanged():\n    expect_equal((text, i, c), ("${word}", ${i}, "${letter}"))\n\n\ndef test_fixed():\n    expect_equal(fixed, "${fixed}")\n\n\ndef test_line():\n    expect_equal(output(), "${fixed}\\n")\n`,
            (
              [
                ["python", 0, "P"],
                ["python", 5, "N"],
                [word, (i + 1) % word.length, rng.pick(LETTERS)],
              ] as const
            ).map(([t, k, l]) => {
              const f = t.slice(0, k) + l + t.slice(k + 1);
              return {
                set: { text: pyText(t), i: `${k}`, c: pyText(l) },
                names: { fixed: pyText(f) },
                prints: `${f}\n`,
              };
            }),
          ),
        },
        `text = "${word}"\ni = ${i}\nc = "${letter}"\nfixed = text[:i] + c + text[i + 1:]\nprint(fixed)\n`,
        ["Everything before index i is text[:i].", "Everything after index i is text[i + 1:]."],
      );
    },
  }),
];

export const generators = generated([...templates, ...more]);

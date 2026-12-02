import "server-only";
import { prints, stops, WORDS } from "@/content/shared";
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
      const lines = rng.shuffle([
        { code: `print(word[${i}], word[${j}])`, out: `${at(word, i)} ${at(word, j)}` },
        { code: `print(word[len(word) - ${k}])`, out: at(word, word.length - k) },
        { code: `print(word[0] + word[-1])`, out: word[0] + word.at(-1)! },
      ]).slice(0, 2);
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
      const code = broken ? `word = "${word}"\nword[0] = "${letter}"\nprint(word)\n` : `word = "${word}"\nword = "${letter}" + word[1:]\nprint(word)\n`;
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
        hints: ["Can a character inside a string be replaced?", "Building a new string and reassigning the name is always allowed."],
        run: broken ? "error" : "stdout",
      };
    },
  },
];

export const generators = generated(templates);

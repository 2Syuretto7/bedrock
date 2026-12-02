import "server-only";
import { two, WORDS } from "@/content/shared";
import { generated, type Generator } from "@/engine/learn/items";

const py = (b: boolean) => (b ? "True" : "False");
const capital = (word: string) => word[0].toUpperCase() + word.slice(1);

/** Questions on True and False, each made afresh from a seed. */
const templates: Generator[] = [
  {
    id: "py.comparisons.values",
    concept: "py.comparisons",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "bo-mixed",
    version: "1",
    make(rng) {
      const a = rng.int(2, 30);
      const b = rng.int(2, 30);
      const [w1, w2] = two(rng, WORDS);
      const upper = rng.next() < 0.5;
      const left = upper ? capital(w1) : w1;
      const n = rng.int(10, 99);
      const m = rng.int(2, 9);
      const lines = rng.shuffle([
        { code: `print(a < b, a >= b)`, out: `${py(a < b)} ${py(a >= b)}` },
        { code: `print(a % 2 == 0, b % 2 != 0)`, out: `${py(a % 2 === 0)} ${py(b % 2 !== 0)}` },
        { code: `print("${left}" < "${w2}")`, out: py(left < w2) },
        { code: `print("${n}" < "${m}", ${n} < ${m})`, out: `${py(String(n) < String(m))} ${py(n < m)}` },
        { code: `print(a == a * 1.0, "${a}" == a)`, out: "True False" },
      ]).slice(0, 3);
      return {
        prompt: "What does this program print?",
        question: { kind: "output", code: `a = ${a}\nb = ${b}\n${lines.map((l) => l.code).join("\n")}\n` },
        key: { kind: "output", expected: lines.map((l) => l.out).join("\n") },
        explanation:
          "Every comparison gives True or False. Numbers compare by value, whatever their type, but text never equals a number. Text compares character by character from the left, by code point: digits before capitals, capitals before small letters, so \"10\" < \"9\" is True.",
        hints: ["Work out each comparison on its own.", "Text compares one character at a time from the left, and every capital comes before every small letter."],
      };
    },
  },
  {
    id: "py.boolean-logic.combine",
    concept: "py.boolean-logic",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "bo-count",
    version: "1",
    make(rng) {
      const x = rng.int(0, 12);
      const y = rng.int(0, 12);
      const p = rng.int(2, 10);
      const q = rng.int(2, 10);
      const lo = rng.int(0, 8);
      const hi = lo + rng.int(2, 6);
      const lines = rng.shuffle([
        { code: `print(x > ${p} and y < ${q})`, out: py(x > p && y < q) },
        { code: `print(x > ${p} or y < ${q})`, out: py(x > p || y < q) },
        { code: `print(not x == y or y > x)`, out: py(!(x === y) || y > x) },
        { code: `print(${lo} <= x < ${hi})`, out: py(lo <= x && x < hi) },
        { code: `print(x < ${p} or y < ${q} and x == y)`, out: py(x < p || (y < q && x === y)) },
        { code: `print(not (x > ${p} and y > ${q}))`, out: py(!(x > p && y > q)) },
      ]).slice(0, 3);
      return {
        prompt: "What does this program print?",
        question: { kind: "output", code: `x = ${x}\ny = ${y}\n${lines.map((l) => l.code).join("\n")}\n` },
        key: { kind: "output", expected: lines.map((l) => l.out).join("\n") },
        explanation:
          "and needs both sides True; or needs at least one. Comparisons are worked out first, then not, then and, then or. A chain such as 2 <= x < 6 is True only when every link is.",
        hints: ["Work out each comparison first, then combine them.", "and comes before or, and not before both."],
      };
    },
  },
];

export const generators = generated(templates);

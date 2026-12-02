import "server-only";
import { pyFloat } from "@/content/shared";
import { generated, type Generator } from "@/engine/learn/items";

/** Questions on Arithmetic in Python, each made afresh from a seed. */
const templates: Generator[] = [
  {
    id: "py.operators.floor-remainder-power",
    concept: "py.operators",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "ar-zero",
    version: "1",
    make(rng) {
      const b = rng.int(3, 9);
      const a = b * rng.int(3, 12) + rng.int(1, b - 1);
      const c = rng.int(2, 5);
      const d = rng.int(2, 4);
      const lines = rng.shuffle([
        { code: `print(${a} // ${b})`, out: String(Math.floor(a / b)) },
        { code: `print(${a} % ${b})`, out: String(a % b) },
        { code: `print(${c} ** ${d})`, out: String(c ** d) },
      ]);
      return {
        prompt: "What does this program print?",
        question: { kind: "output", code: lines.map((l) => l.code).join("\n") + "\n" },
        key: { kind: "output", expected: lines.map((l) => l.out).join("\n") },
        explanation: `// gives how many whole times one number goes into another, % gives what is left over, and ** raises to a power: ${a} // ${b} is ${Math.floor(a / b)} with ${a % b} left over, and ${c} ** ${d} is ${c ** d}.`,
        hints: [`How many whole ${b}s fit into ${a}, and how much is left?`, `${c} ** ${d} is ${d} ${c}s multiplied together.`],
      };
    },
  },
  {
    id: "py.int-float.which",
    concept: "py.int-float",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "ar-division",
    version: "1",
    make(rng) {
      const b = rng.pick([2, 4, 5, 8]);
      const exact = b * rng.int(2, 9);
      const inexact = b * rng.int(2, 9) + rng.int(1, b - 1);
      const half = rng.int(1, 9) + 0.5;
      const k = rng.int(2, 6);
      const lines = rng.shuffle([
        { code: `print(${exact} / ${b})`, out: pyFloat(exact / b) },
        { code: `print(${inexact} / ${b})`, out: pyFloat(inexact / b) },
        { code: `print(${exact} // ${b})`, out: String(exact / b) },
        { code: `print(${half} * ${k})`, out: pyFloat(half * k) },
      ]).slice(0, 3);
      return {
        prompt: "What does this program print?",
        question: { kind: "output", code: lines.map((l) => l.code).join("\n") + "\n" },
        key: { kind: "output", expected: lines.map((l) => l.out).join("\n") },
        explanation:
          "/ always gives a float, even when the division comes out exact, so it prints with a point. // on two ints gives an int. Any arithmetic with a float in it gives a float.",
        hints: ["Does / ever give an int?", "A float always prints with a point, even when it is whole."],
      };
    },
  },
  {
    id: "py.precedence.order",
    concept: "py.precedence",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "ar-precedence",
    version: "1",
    make(rng) {
      const [a, b, c, d] = [rng.int(2, 9), rng.int(2, 9), rng.int(2, 9), rng.int(2, 5)];
      const forms = [
        { code: `${a} + ${b} * ${c}`, value: a + b * c },
        { code: `(${a} + ${b}) * ${c}`, value: (a + b) * c },
        { code: `${a * 10} - ${b} - ${c}`, value: a * 10 - b - c },
        { code: `${a * 10} - (${b} - ${c})`, value: a * 10 - (b - c) },
        { code: `${a} * ${d} ** 2`, value: a * d ** 2 },
        { code: `(${a} * ${d}) ** 2`, value: (a * d) ** 2 },
        { code: `${a} + ${b * c * 3} // ${c} * 2`, value: a + Math.floor((b * c * 3) / c) * 2 },
        { code: `${a * 10 + b} % ${c} + ${d}`, value: ((a * 10 + b) % c) + d },
      ];
      const lines = rng.shuffle(forms).slice(0, 2);
      return {
        prompt: "What does this program print?",
        question: { kind: "output", code: lines.map((l) => `print(${l.code})`).join("\n") + "\n" },
        key: { kind: "output", expected: lines.map((l) => String(l.value)).join("\n") },
        explanation:
          "Brackets come first, then **, then *, /, // and % from left to right, then + and − from left to right. Operators at the same level go left to right.",
        hints: ["Brackets first, then powers, then * / // %, then + and −.", "Operators at the same level are worked from left to right."],
      };
    },
  },
];

export const generators = generated(templates);

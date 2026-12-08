import "server-only";
import { GAP, gapNumber, gapOf, quick, retry, short } from "@/content/make";
import { pyDiv, pyMod } from "@/content/shared";
import type { Generator } from "@/engine/learn/items";

/**
 * Reading questions on precedence that running the code cannot answer, as
 * Arnav asked: each program has a gap, and the output says what fills it.
 */
export const reading: Generator[] = [
  quick({
    id: "py.precedence.gap-operator",
    concept: "py.precedence",
    slot: "ar-precedence",
    seconds: 60,
    make(rng) {
      return retry(() => {
        const [a, b, c] = [rng.int(12, 40), rng.int(2, 9), rng.int(2, 6)];
        // a ? b * c, with * worked out first except where the operator is at its level.
        const forms = [
          { fill: "+", value: a + b * c },
          { fill: "-", value: a - b * c },
          { fill: "*", value: a * b * c },
          { fill: "//", value: pyDiv(a, b) * c },
          { fill: "%", value: pyMod(a, b) * c },
        ];
        const [right, ...others] = rng.shuffle(forms);
        const fill = (f: (typeof forms)[number]) => ({ fill: f.fill, prints: String(f.value) });
        const level = right.fill === "+" || right.fill === "-";
        return gapOf(rng, `print(${a} ${GAP} ${b} * ${c})\n`, fill(right), others.map(fill), {
          explanation: level
            ? `* comes before ${right.fill}, so ${b} * ${c} = ${b * c} is worked out first, and then ${a} ${right.fill} ${b * c} = ${right.value}.`
            : `${right.fill} and * are at the same level, so they are worked from left to right: ${a} ${right.fill} ${b} first, then times ${c}, which makes ${right.value}.`,
          hints: [
            "* comes before + and -, but *, //, and % share a level and go from left to right.",
            "Work out each option in the order Python would.",
          ],
        });
      });
    },
  }),
  quick({
    id: "py.precedence.gap-brackets",
    concept: "py.precedence",
    slot: "ar-precedence",
    seconds: 75,
    make(rng) {
      return retry(() => {
        const [a, b, c, d] = [rng.int(2, 9), rng.int(2, 9), rng.int(2, 9), rng.int(1, 5)];
        const forms = [
          { fill: `${a} + ${b} * ${c} - ${d}`, value: a + b * c - d },
          { fill: `(${a} + ${b}) * ${c} - ${d}`, value: (a + b) * c - d },
          { fill: `${a} + ${b} * (${c} - ${d})`, value: a + b * (c - d) },
          { fill: `(${a} + ${b}) * (${c} - ${d})`, value: (a + b) * (c - d) },
          { fill: `${a} + (${b} * ${c} - ${d})`, value: a + (b * c - d) },
        ];
        const [right, ...others] = rng.shuffle(forms);
        const fill = (f: (typeof forms)[number]) => ({ fill: f.fill, prints: String(f.value) });
        return gapOf(rng, `print(${GAP})\n`, fill(right), others.map(fill), {
          prompt: `Which of these goes in the gap, so that the program prints this?\n\n\`\`\`\n${right.value}\n\`\`\``,
          explanation: `Brackets are worked out first, then *, then + and - from left to right. \`${right.fill}\` makes ${right.value}. Brackets that only wrap what would come first anyway change nothing.`,
          hints: ["Work out what is in brackets first.", "Then * before + and -."],
        });
      });
    },
  }),
  short({
    id: "py.precedence.gap-number",
    concept: "py.precedence",
    slot: "ar-precedence",
    seconds: 90,
    make(rng) {
      const [a, x, c, d] = [rng.int(2, 20), rng.int(2, 12), rng.int(2, 9), rng.int(1, 9)];
      const value = a + x * c - d;
      return gapNumber(
        "This program prints the number below. What whole number goes in the gap?",
        `print(${a} + ${GAP} * ${c} - ${d})\n`,
        x,
        String(value),
        {
          explanation: `The gap is multiplied by ${c} before anything is added or taken away. ${value} + ${d} - ${a} = ${x * c}, and ${x * c} is ${c} times ${x}.`,
          hints: [
            `* comes first: the gap times ${c} is a product.`,
            `Undo the + ${a} and the - ${d} to find that product.`,
          ],
        },
      );
    },
  }),
];

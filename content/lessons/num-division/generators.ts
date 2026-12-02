import "server-only";
import { pyDiv, pyMod, signed } from "@/content/shared";
import { shuffled } from "@/engine/review/types";
import { generated, type Generator } from "@/engine/learn/items";

const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

/** Questions on Division with remainders, each made afresh from a seed. */
const templates: Generator[] = [
  {
    id: "num.division-algorithm.q-r",
    concept: "num.division-algorithm",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "div-identity",
    version: "1",
    make(rng) {
      const b = rng.int(3, 12);
      const a = rng.int(20, 200) * (rng.next() < 0.35 ? -1 : 1);
      const q = pyDiv(a, b);
      const r = pyMod(a, b);
      const askRemainder = rng.next() < 0.6;
      return {
        prompt: `Write $${a} = q \\times ${b} + r$ with $0 \\le r < ${b}$. What is $${askRemainder ? "r" : "q"}$?`,
        question: { kind: "number" },
        key: { kind: "number", value: askRemainder ? r : q },
        explanation: `${signed(a)} = ${signed(q)} × ${b} + ${r}, and ${r} is between 0 and ${b - 1} as it must be.${a < 0 ? " For a negative number the quotient rounds down, further from 0, so the remainder stays positive." : ""}`,
        hints: [`Find the multiple of ${b} just at or below ${signed(a)}.`, "The remainder is never negative and always less than the divisor."],
        check: `divmod(${a}, ${b})[${askRemainder ? 1 : 0}]`,
      };
    },
  },
  {
    id: "num.divisibility.digit-test",
    concept: "num.divisibility",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "div-digit-sum",
    version: "1",
    make(rng) {
      const d = rng.pick([3, 9]);
      const right = d * rng.int(Math.ceil(1000 / d), Math.floor(99999 / d));
      const wrong = new Set<number>();
      while (wrong.size < 3) {
        const n = rng.int(1000, 99999);
        if (n % d !== 0) wrong.add(n);
      }
      const { options, correct } = shuffled(rng, String(right), [...wrong].map(String));
      return {
        prompt: `Which of these numbers is divisible by ${d}?`,
        question: { kind: "choice", options },
        key: { kind: "choice", correct, options: options.length },
        explanation: `A number is divisible by ${d} exactly when the sum of its digits is. The digits of ${right} add to ${[...String(right)].reduce((s, c) => s + Number(c), 0)}, a multiple of ${d}; none of the others' digit sums are.`,
        hints: ["Add up the digits of each number.", `Is the digit sum a multiple of ${d}?`],
      };
    },
  },
  {
    id: "num.modular.clock",
    concept: "num.modular",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "div-last-digit",
    version: "1",
    make(rng) {
      const form = rng.int(0, 2);
      if (form === 0) {
        const now = rng.int(1, 12);
        const hours = rng.int(25, 200);
        const raw = (now + hours) % 12;
        const value = raw === 0 ? 12 : raw;
        return {
          prompt: `A 12-hour clock shows ${now} o'clock. What will it show ${hours} hours later?`,
          question: { kind: "number" },
          key: { kind: "number", value },
          explanation: `Every 12 hours the clock comes back to where it was, so only ${hours} mod 12 = ${hours % 12} matters. ${now} + ${hours % 12} is ${now + (hours % 12)}, which on the clock is ${value}.`,
          hints: ["Whole turns of 12 hours change nothing.", `What is the remainder when ${hours} is divided by 12?`],
          check: `(${now} + ${hours} - 1) % 12 + 1`,
        };
      }
      if (form === 1) {
        const today = rng.int(0, 6);
        const days = rng.int(15, 400);
        const right = DAYS[(today + days) % 7];
        const { options, correct } = shuffled(
          rng,
          right,
          rng.shuffle(DAYS.filter((day) => day !== right)).slice(0, 3),
        );
        return {
          prompt: `Today is ${DAYS[today]}. What day of the week will it be in ${days} days?`,
          question: { kind: "choice", options },
          key: { kind: "choice", correct, options: options.length },
          explanation: `The days repeat every 7, so only ${days} mod 7 = ${days % 7} matters: ${days % 7} day${days % 7 === 1 ? "" : "s"} after ${DAYS[today]} is ${right}.`,
          hints: ["Whole weeks bring you back to the same day.", `What is ${days} mod 7?`],
        };
      }
      const n = rng.int(5, 12);
      const a = rng.int(20, 99);
      const b = rng.int(20, 99);
      const times = rng.next() < 0.5;
      const value = times ? (a * b) % n : (a + b) % n;
      return {
        prompt: `What is $(${a} ${times ? "\\times" : "+"} ${b}) \\bmod ${n}$?`,
        question: { kind: "number" },
        key: { kind: "number", value },
        explanation: `You can reduce first: ${a} mod ${n} = ${a % n} and ${b} mod ${n} = ${b % n}. Then (${a % n} ${times ? "×" : "+"} ${b % n}) mod ${n} = ${value}.`,
        hints: [`Replace each number by its remainder on division by ${n} first.`, `Then ${times ? "multiply" : "add"} and take the remainder again.`],
        check: `(${a} ${times ? "*" : "+"} ${b}) % ${n}`,
      };
    },
  },
];

export const generators = generated(templates);

import "server-only";
import { counted, number, output, program, quick, short, slow, withTries } from "@/content/make";
import { commas, pyDiv, pyMod, signed } from "@/content/shared";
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
        hints: [
          `Find the multiple of ${b} just at or below ${signed(a)}.`,
          "The remainder is never negative and always less than the divisor.",
        ],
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
        const { options, correct } = shuffled(rng, right, rng.shuffle(DAYS.filter((day) => day !== right)).slice(0, 3));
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
        hints: [
          `Replace each number by its remainder on division by ${n} first.`,
          `Then ${times ? "multiply" : "add"} and take the remainder again.`,
        ],
        check: `(${a} ${times ? "*" : "+"} ${b}) % ${n}`,
      };
    },
  },
];

const lines = (xs: string[]) => xs.join("\n") + "\n";
const digitSum = (n: number | string) => [...String(n)].reduce((s, c) => s + Number(c), 0);

const more: Generator[] = [
  // Quotient and remainder, for every integer.
  quick({
    id: "num.division-algorithm.remainder",
    concept: "num.division-algorithm",
    slot: "div-remainder",
    difficulty: -0.5,
    seconds: 30,
    make(rng) {
      const b = rng.int(3, 15);
      const a = b * rng.int(3, 30) + rng.int(1, b - 1);
      return number(`What is the remainder when ${a} is divided by ${b}?`, a % b, {
        explanation: `The multiple of ${b} at or just below ${a} is ${a - (a % b)} = ${Math.floor(a / b)} × ${b}. ${a} is ${a % b} past it, so the remainder is ${a % b}.`,
        hints: [
          `Which multiple of ${b} is just at or below ${a}?`,
          "The remainder is how far past that multiple the number is.",
        ],
        check: `${a} % ${b}`,
      });
    },
  }),
  quick({
    id: "num.division-algorithm.negative",
    concept: "num.division-algorithm",
    slot: "div-negative",
    make(rng) {
      const b = rng.int(2, 9);
      const a = -(b * rng.int(1, 12) + rng.int(1, b - 1));
      const ask = rng.pick(["q", "r"] as const);
      const q = pyDiv(a, b);
      const r = pyMod(a, b);
      return number(
        `Divide $${a}$ by $${b}$: write $${a} = q \\times ${b} + r$ with $0 \\le r < ${b}$. What is $${ask}$?`,
        ask === "q" ? q : r,
        {
          explanation: `The post at or before ${signed(a)} is ${signed(q * b)} = ${signed(q)} × ${b}. ${signed(a)} is ${r} past it, so q = ${signed(q)} and r = ${r}.`,
          hints: [`Find the multiple of ${b} at or to the left of ${signed(a)}.`, "The remainder is never negative."],
          check: `divmod(${a}, ${b})[${ask === "q" ? 0 : 1}]`,
        },
      );
    },
  }),
  quick({
    id: "num.division-algorithm.divmod",
    concept: "num.division-algorithm",
    slot: "div-negative",
    make(rng) {
      const b = rng.int(2, 12);
      const a = (b * rng.int(1, 20) + rng.int(1, b - 1)) * (rng.next() < 0.5 ? -1 : 1);
      return output(`print(divmod(${a}, ${b}))\n`, `(${pyDiv(a, b)}, ${pyMod(a, b)})`, {
        explanation: `divmod gives the quotient and the remainder together. ${signed(a)} = ${signed(pyDiv(a, b))} × ${b} + ${pyMod(a, b)}, with the remainder between 0 and ${b - 1}.`,
        hints: [
          "divmod(a, b) gives a // b and a % b, in brackets.",
          "For a negative number, the quotient rounds down.",
        ],
      });
    },
  }),
  quick({
    id: "num.division-algorithm.rebuild",
    concept: "num.division-algorithm",
    slot: "div-remainder",
    make(rng) {
      const b = rng.int(3, 25);
      const q = rng.int(3, 40);
      const r = rng.int(0, b - 1);
      return number(`A number divided by ${b} gives quotient ${q} and remainder ${r}. What is the number?`, q * b + r, {
        explanation: `The number is q × b + r = ${q} × ${b} + ${r} = ${q * b + r}.`,
        hints: ["The number is quotient times divisor, plus the remainder.", `Work out ${q} × ${b} first.`],
        check: `${q} * ${b} + ${r}`,
      });
    },
  }),
  short({
    id: "num.division-algorithm.count",
    seconds: 75,
    concept: "num.division-algorithm",
    slot: "div-remainder",
    make(rng) {
      const b = rng.int(3, 9);
      const r = rng.int(0, b - 1);
      const n = rng.int(40, 200);
      const value = Array.from({ length: n }, (_, i) => i + 1).filter((x) => x % b === r).length;
      return number(`How many whole numbers from 1 to ${n} leave remainder ${r} when divided by ${b}?`, value, {
        explanation: `They are ${r === 0 ? b : r}, ${(r === 0 ? b : r) + b}, ${(r === 0 ? b : r) + 2 * b} and so on, one in every run of ${b}, up to ${n}. There are ${value} of them.`,
        hints: [
          `Write down the first few: which numbers leave remainder ${r}?`,
          `They come every ${b}: how many fit up to ${n}?`,
        ],
        check: `len([x for x in range(1, ${n} + 1) if x % ${b} == ${r}])`,
      });
    },
  }),
  short({
    id: "num.division-algorithm.other-languages",
    seconds: 75,
    concept: "num.division-algorithm",
    slot: "div-identity",
    make(rng) {
      const b = rng.int(3, 12);
      const a = b * rng.int(1, 15) + rng.int(1, b - 1);
      const c = -(a % b);
      return number(
        `In JavaScript, $-${a} \\,\\%\\, ${b}$ gives $${c}$, because its division rounds towards zero. What does Python give for \`-${a} % ${b}\`?`,
        pyMod(-a, b),
        {
          explanation: `Python follows the theorem: the remainder is never negative. −${a} = ${pyDiv(-a, b)} × ${b} + ${pyMod(-a, b)}, rounding the quotient down, so the remainder is ${pyMod(-a, b)}, which is ${b} + (${c}).`,
          hints: [
            "Python's remainder is never negative when the divisor is positive.",
            `Find the multiple of ${b} at or below −${a}.`,
          ],
          check: `-${a} % ${b}`,
        },
      );
    },
  }),
  short({
    id: "num.division-algorithm.post",
    seconds: 75,
    concept: "num.division-algorithm",
    slot: "div-negative",
    make(rng) {
      const b = rng.int(3, 15);
      const a = -rng.int(b + 1, 150);
      const post = pyDiv(a, b) * b;
      return number(
        `Mark the multiples of ${b} on the number line. Which one is the post at or just before $${a}$?`,
        post,
        {
          explanation: `The multiples of ${b} near ${signed(a)} are ${signed(post)} and ${signed(post + b)}. ${signed(a)} lies at or after ${signed(post)} and before ${signed(post + b)}, so the post is ${signed(post)}, and the remainder is ${a - post}.`,
          hints: [
            "At or before means at or to the left.",
            "For a negative number, the post is further from 0 than the number.",
          ],
          check: `${a} // ${b} * ${b}`,
        },
      );
    },
  }),

  // Divisibility and the digit-sum test.
  quick({
    id: "num.divisibility.remainder-nine",
    concept: "num.divisibility",
    slot: "div-digit-sum",
    make(rng) {
      const d = rng.pick([3, 9]);
      const n = rng.int(1000, 999999);
      return number(`What remainder does ${commas(n)} leave when divided by ${d}?`, n % d, {
        explanation: `A number leaves the same remainder on division by ${d} as its digit sum. The digits add to ${digitSum(n)}, which leaves ${digitSum(n) % d}.`,
        hints: ["Add up the digits.", `What remainder does the digit sum leave on division by ${d}?`],
        check: `${n} % ${d}`,
      });
    },
  }),
  quick({
    id: "num.divisibility.how-many",
    concept: "num.divisibility",
    slot: "div-digit-sum",
    make(rng) {
      const d = rng.pick([3, 9]);
      const ns = Array.from({ length: 5 }, () =>
        rng.next() < 0.4 ? d * rng.int(Math.ceil(100 / d), Math.floor(99999 / d)) : rng.int(100, 99999),
      );
      const value = ns.filter((n) => n % d === 0).length;
      return number(`How many of these numbers are divisible by ${d}? ${ns.map(commas).join(", ")}`, value, {
        explanation: `Add each number's digits: ${ns.map((n) => digitSum(n)).join(", ")}. ${value} of these ${value === 1 ? "is a multiple" : "are multiples"} of ${d}.`,
        hints: ["Add up the digits of each number.", `Is each digit sum a multiple of ${d}?`],
        check: `sum(1 for n in ${JSON.stringify(ns)} if n % ${d} == 0)`,
      });
    },
  }),
  quick({
    id: "num.divisibility.python",
    concept: "num.divisibility",
    slot: "div-digit-sum",
    make(rng) {
      const d = rng.int(2, 9);
      const rows = Array.from({ length: 3 }, () => (rng.next() < 0.4 ? d * rng.int(3, 40) : rng.int(10, 300)));
      return output(lines(rows.map((n) => `print(${n} % ${d})`)), rows.map((n) => String(n % d)).join("\n"), {
        explanation: `a % b is the remainder, and it is 0 exactly when b divides a. Here ${rows.filter((n) => n % d === 0).length} of the numbers are divisible by ${d}.`,
        hints: [
          `Find the multiple of ${d} at or just below each number.`,
          "A remainder of 0 means it divides exactly.",
        ],
      });
    },
  }),
  quick({
    id: "num.divisibility.missing-digit",
    concept: "num.divisibility",
    slot: "div-digit-sum",
    make(rng) {
      let digits: number[];
      do digits = [rng.int(1, 9), rng.int(0, 9), rng.int(0, 9)];
      while (digitSum(digits.join("")) % 9 === 0);
      const at = rng.int(1, 3);
      const d = 9 - (digitSum(digits.join("")) % 9);
      const shown = [...digits.map(String)];
      shown.splice(at, 0, "\\square");
      const number_ = [...digits.map(String)];
      number_.splice(at, 0, String(d));
      return number(`Which digit goes in the box to make $${shown.join("")}$ divisible by 9?`, d, {
        explanation: `The other digits add to ${digitSum(digits.join(""))}. The next multiple of 9 is ${digitSum(digits.join("")) + d}, so the missing digit is ${d}, making ${number_.join("")}.`,
        hints: ["Add the digits you can see.", "What must the missing digit add to make a multiple of 9?"],
        check: `[d for d in range(10) if int("${digits.slice(0, at).join("")}" + str(d) + "${digits.slice(at).join("")}") % 9 == 0][0]`,
      });
    },
  }),
  quick({
    id: "num.divisibility.count-multiples",
    concept: "num.divisibility",
    slot: "div-digit-sum",
    make(rng) {
      const b = rng.int(3, 19);
      const n = rng.int(100, 2000);
      return number(`How many multiples of ${b} are there from 1 to ${commas(n)}?`, Math.floor(n / b), {
        explanation: `The multiples are ${b}, ${2 * b}, ${3 * b} and so on, up to the last one at or below ${n}, which is ${Math.floor(n / b)} × ${b}. So there are ${n} // ${b} = ${Math.floor(n / b)} of them.`,
        hints: [
          `The multiples of ${b} are 1 × ${b}, 2 × ${b}, 3 × ${b} and so on.`,
          `How many whole ${b}s fit into ${n}?`,
        ],
        check: `${n} // ${b}`,
      });
    },
  }),
  short({
    id: "num.divisibility.huge",
    seconds: 75,
    concept: "num.divisibility",
    slot: "div-digit-sum",
    make(rng) {
      const text = String(rng.int(1, 9)) + Array.from({ length: rng.int(13, 19) }, () => rng.int(0, 9)).join("");
      const d = rng.pick([3, 9]);
      return number(`What remainder does $${text}$ leave when divided by ${d}?`, digitSum(text) % d, {
        explanation: `The digits add to ${digitSum(text)}, and a number leaves the same remainder on division by ${d} as its digit sum: ${digitSum(text)} leaves ${digitSum(text) % d}.`,
        hints: ["You do not need to divide the big number at all.", "Add the digits, and divide that instead."],
        check: `${text} % ${d}`,
      });
    },
  }),
  short({
    id: "num.divisibility.nines",
    seconds: 75,
    concept: "num.divisibility",
    slot: "div-digit-sum",
    difficulty: 1,
    make(rng) {
      const n = rng.int(100, 9999);
      const s = digitSum(n);
      return number(
        `${commas(n)} and its digit sum, ${s}, differ by a multiple of 9. Work out $(${n} - ${s}) \\div 9$.`,
        (n - s) / 9,
        {
          explanation: `${n} − ${s} = ${n - s}, and ${n - s} ÷ 9 = ${(n - s) / 9}. It always comes out exact, because each power of ten is one more than a string of nines.`,
          hints: ["Subtract first.", "The proof says the answer is a whole number."],
          check: `(${n} - ${s}) // 9`,
        },
      );
    },
  }),
  short({
    id: "num.divisibility.other-base",
    seconds: 75,
    concept: "num.divisibility",
    slot: "div-digit-sum",
    make(rng) {
      const base = rng.int(5, 16);
      const digits = Array.from({ length: 3 }, (_, i) => rng.int(i === 0 ? 1 : 0, base - 1));
      const value = digits.reduce((v, d) => v * base + d, 0);
      return number(
        `In base ${base}, the digit-sum trick works for ${base - 1}. A number written in base ${base} has digits ${digits.join(", ")}, so its value is ${value}. What remainder does ${value} leave when divided by ${base - 1}?`,
        value % (base - 1),
        {
          explanation: `In base ${base}, each power of ${base} is one more than a multiple of ${base - 1}, so the number leaves the same remainder as its digit sum, ${digits.reduce((s, d) => s + d, 0)}, which leaves ${digits.reduce((s, d) => s + d, 0) % (base - 1)}.`,
          hints: [
            "Add the digits, not the decimal digits of the value.",
            `What remainder does the digit sum leave on division by ${base - 1}?`,
          ],
          check: `${value} % ${base - 1}`,
        },
      );
    },
  }),
  slow({
    id: "num.divisibility.write-digit-sum",
    concept: "num.divisibility",
    slot: "div-digit-sum",
    make(rng) {
      const n = rng.int(1000, 9999);
      return program(
        `Set \`digit_sum\` to the sum of the four digits of \`n\`, working them out with \`//\` and \`%\`, and \`remainder\` to what \`n\` leaves when divided by 9. Print both. They should agree on the remainder.`,
        {
          fileName: "digits.py",
          starterCode: `n = ${n}\ndigit_sum = 0\nremainder = 0\nprint(digit_sum, remainder)\n`,
          tests: withTries(
            `def test_digit_sum():\n    expect_equal(digit_sum, ${digitSum(n)})\n\n\ndef test_remainder():\n    expect_equal(remainder, ${n % 9})\n\n\ndef test_they_agree():\n    expect_equal(digit_sum % 9, remainder)\n\n\ndef test_prints_both():\n    expect_equal(output(), "${digitSum(n)} ${n % 9}\\n")\n`,
            [1000, 9999, rng.int(1000, 9999)].map((m) => ({
              set: { n: `${m}` },
              names: { digit_sum: `${digitSum(m)}`, remainder: `${m % 9}` },
              prints: `${digitSum(m)} ${m % 9}\n`,
            })),
          ),
        },
        `n = ${n}\ndigit_sum = n % 10 + n // 10 % 10 + n // 100 % 10 + n // 1000\nremainder = n % 9\nprint(digit_sum, remainder)\n`,
        ["n % 10 is the last digit, and n // 10 % 10 the one before it.", "remainder is n % 9."],
      );
    },
  }),

  // Clock arithmetic.
  quick({
    id: "num.modular.reduce",
    concept: "num.modular",
    slot: "div-clock",
    seconds: 30,
    make(rng) {
      const n = rng.int(3, 13);
      const a = rng.int(20, 500);
      return number(`Work out $${a} \\bmod ${n}$.`, a % n, {
        explanation: `${a} mod ${n} is the remainder on division by ${n}: ${a} = ${Math.floor(a / n)} × ${n} + ${a % n}.`,
        hints: [`Find the multiple of ${n} at or just below ${a}.`, "mod means the remainder."],
        check: `${a} % ${n}`,
      });
    },
  }),
  quick({
    id: "num.modular.next-congruent",
    concept: "num.modular",
    slot: "div-clock",
    make(rng) {
      const n = rng.int(4, 12);
      const r = rng.int(0, n - 1);
      const x = rng.int(30, 200);
      let y = x + 1;
      while (y % n !== r) y++;
      return number(`What is the smallest number bigger than ${x} that is congruent to ${r} modulo ${n}?`, y, {
        explanation: `Numbers congruent to ${r} modulo ${n} leave remainder ${r}: ${r}, ${r + n}, ${r + 2 * n} and so on. The first one after ${x} is ${y}.`,
        hints: [
          `What remainder does ${x} leave on division by ${n}?`,
          `Count up from ${x} until the remainder is ${r}.`,
        ],
        check: `next(y for y in range(${x} + 1, ${x} + ${n} + 1) if y % ${n} == ${r})`,
      });
    },
  }),
  quick({
    id: "num.modular.add-remainders",
    concept: "num.modular",
    slot: "div-last-digit",
    make(rng) {
      const n = rng.int(5, 13);
      const a = n * rng.int(10, 90) + rng.int(1, n - 1);
      const b = n * rng.int(10, 90) + rng.int(1, n - 1);
      return number(
        `${commas(a)} leaves remainder ${a % n} and ${commas(b)} leaves remainder ${b % n} when divided by ${n}. What remainder does their sum leave?`,
        (a + b) % n,
        {
          explanation: `The remainder of a sum depends only on the remainders: ${a % n} + ${b % n} = ${(a % n) + (b % n)}, which leaves ${(a + b) % n} on division by ${n}.`,
          hints: ["Add the remainders, not the big numbers.", `Is that sum ${n} or more? If so, take ${n} away.`],
          check: `(${a} + ${b}) % ${n}`,
        },
      );
    },
  }),
  quick({
    id: "num.modular.last-digit",
    concept: "num.modular",
    slot: "div-last-digit",
    make(rng) {
      const a = rng.int(100, 9999);
      const b = rng.int(100, 9999);
      return number(`What is the last digit of $${a} \\times ${b}$?`, (a * b) % 10, {
        explanation: `The last digit is the remainder on division by 10, and the remainder of a product depends only on the remainders of the parts: ${a % 10} × ${b % 10} = ${(a % 10) * (b % 10)}, whose last digit is ${(a * b) % 10}.`,
        hints: ["Only the last digits matter.", "Multiply the last digits, and keep the last digit of that."],
        check: `${a} * ${b} % 10`,
      });
    },
  }),
  quick({
    id: "num.modular.twenty-four",
    concept: "num.modular",
    slot: "div-clock",
    make(rng) {
      const now = rng.int(0, 23);
      const hours = rng.int(30, 300);
      const value = (now + hours) % 24;
      return number(
        `A 24-hour clock reads ${String(now).padStart(2, "0")}:00. Which hour will it show ${hours} hours later? Give a number from 0 to 23.`,
        value,
        {
          explanation: `Whole days of 24 hours change nothing, so only ${hours} mod 24 = ${hours % 24} matters. ${now} + ${hours % 24} = ${now + (hours % 24)}, which is ${value} modulo 24.`,
          hints: ["How many hours are left after taking out whole days?", "If you pass 23, start again from 0."],
          check: `(${now} + ${hours}) % 24`,
        },
      );
    },
  }),
  short({
    id: "num.modular.power",
    seconds: 75,
    concept: "num.modular",
    slot: "div-last-digit",
    difficulty: 1,
    make(rng) {
      const a = rng.int(2, 99);
      const k = rng.int(5, 40);
      const value = Number(BigInt(a) ** BigInt(k) % BigInt(10));
      return number(`What is the last digit of $${a}^{${k}}$?`, value, {
        explanation: `Only the last digit of each factor matters, so work with ${a % 10} and keep only the last digit at every step. The last digits of the powers of ${a % 10} repeat in a short cycle; following it to the power ${k} gives ${value}.`,
        hints: [
          `Work out the last digits of ${a % 10}, ${a % 10} squared, ${a % 10} cubed and so on.`,
          "They repeat: where in the cycle does the power land?",
        ],
        check: `pow(${a}, ${k}, 10)`,
      });
    },
  }),
  short({
    id: "num.modular.product",
    seconds: 75,
    concept: "num.modular",
    slot: "div-last-digit",
    make(rng) {
      const n = rng.int(5, 12);
      const xs = [rng.int(100, 999), rng.int(100, 999), rng.int(100, 999)];
      const value = xs.reduce((p, x) => (p * x) % n, 1);
      return number(`What remainder does $${xs.join(" \\times ")}$ leave when divided by ${n}?`, value, {
        explanation: `Reduce each factor first: the remainders are ${xs.map((x) => x % n).join(", ")}. Multiply them, reducing as you go, and the product leaves ${value}.`,
        hints: [
          `Replace each number by its remainder on division by ${n}.`,
          "Multiply the remainders, and reduce again.",
        ],
        check: `${xs.join(" * ")} % ${n}`,
      });
    },
  }),
  short({
    id: "num.modular.negative",
    seconds: 75,
    concept: "num.modular",
    slot: "div-clock",
    make(rng) {
      const n = rng.int(5, 12);
      const a = n * rng.int(1, 20) + rng.int(1, n - 1);
      return number(
        `A clock face is numbered 0 to ${n - 1}. Start at 0 and go back ${a} steps. Which number do you land on? That is $-${a} \\bmod ${n}$.`,
        pyMod(-a, n),
        {
          explanation: `Going back ${a} steps is the same as going back ${a % n}, since whole turns of ${n} change nothing. ${n} − ${a % n} = ${pyMod(-a, n)}.`,
          hints: [
            `Whole turns of ${n} steps change nothing.`,
            `Going back ${counted(a % n, "step")} from 0 lands where?`,
          ],
          check: `-${a} % ${n}`,
        },
      );
    },
  }),
  short({
    id: "num.modular.python",
    seconds: 120,
    concept: "num.modular",
    slot: "div-last-digit",
    make(rng) {
      const n = rng.int(5, 13);
      const a = rng.int(100, 999);
      const b = rng.int(100, 999);
      return output(
        lines([
          `n = ${n}`,
          `print(${a} * ${b} % n)`,
          `print((${a} % n) * (${b} % n) % n)`,
          `print(${a} % n + ${b} % n)`,
        ]),
        `${(a * b) % n}\n${(a * b) % n}\n${(a % n) + (b % n)}`,
        {
          explanation: `The first two lines agree: the remainder of a product depends only on the remainders. The third adds the remainders without reducing again, so it can be ${n} or more.`,
          hints: [
            "* and % are at the same level, so they work from left to right.",
            `Work out ${a} % ${n} and ${b} % ${n} first.`,
          ],
        },
      );
    },
  }),
];

export const generators = generated([...templates, ...more]);

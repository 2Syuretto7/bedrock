import "server-only";
import { counted, number, output, quick, short } from "@/content/make";
import { commas, pyDiv, signed } from "@/content/shared";

/** A number as it follows a minus sign: in brackets when negative, as in 8 − (−30), and bare otherwise, as in −30 − 8. */
const after = (n: number) => (n < 0 ? `(${signed(n)})` : String(n));
import { shuffled } from "@/engine/review/types";
import { generated, type Generator } from "@/engine/learn/items";

/** A number for LaTeX, bracketed when negative: (-7). */
const br = (n: number) => (n < 0 ? `(${n})` : String(n));
const nonzero = (rng: { int(lo: number, hi: number): number }, lo: number, hi: number) => {
  const n = rng.int(lo, hi);
  return n === 0 ? hi : n;
};

/** Questions on Negative numbers, each made afresh from a seed. */
const templates: Generator[] = [
  {
    id: "num.integers.order",
    concept: "num.integers",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "int-python",
    version: "1",
    make(rng) {
      const values = new Set<number>();
      while (values.size < 4) values.add(rng.int(-30, 20));
      const list = [...values];
      const smallest = rng.next() < 0.5;
      const right = smallest ? Math.min(...list) : Math.max(...list);
      const { options, correct } = shuffled(rng, signed(right), list.filter((v) => v !== right).map(signed));
      return {
        prompt: `Which of these numbers is the ${smallest ? "smallest" : "largest"}?`,
        question: { kind: "choice", options },
        key: { kind: "choice", correct, options: options.length },
        explanation: `On the number line, numbers grow from left to right, and a negative number is further left the bigger its size. ${signed(right)} is furthest ${smallest ? "left" : "right"}.`,
        hints: [
          "Picture the numbers on a number line.",
          "Among negative numbers, the one with the bigger size is further left.",
        ],
      };
    },
  },
  {
    id: "num.number-line.moves",
    concept: "num.number-line",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "int-subtract",
    version: "1",
    make(rng) {
      const a = nonzero(rng, -15, 15);
      const b = nonzero(rng, -15, 15);
      const c = nonzero(rng, -15, 15);
      const first = rng.pick(["+", "-"] as const);
      const second = rng.pick(["+", "-"] as const);
      const value = (first === "+" ? a + b : a - b) + (second === "+" ? c : -c);
      return {
        prompt: `Work out $${a} ${first} ${br(b)} ${second} ${br(c)}$.`,
        question: { kind: "number" },
        key: { kind: "number", value },
        explanation:
          "Adding a positive number moves right and adding a negative moves left. Subtracting a number is adding its opposite, so subtracting a negative moves right. Work from left to right.",
        hints: [
          "Subtracting a negative is the same as adding its opposite.",
          "Work from left to right, one move at a time.",
        ],
        check: `${a} ${first} ${br(b)} ${second} ${br(c)}`,
      };
    },
  },
  {
    id: "num.absolute-value.distance",
    concept: "num.absolute-value",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "int-always",
    version: "1",
    make(rng) {
      const a = rng.int(-40, 10);
      let b = rng.int(-10, 40);
      if (b === a) b += 7;
      if (rng.next() < 0.5) {
        const distance = Math.abs(b - a);
        return {
          prompt: `How far apart are ${signed(a)} and ${signed(b)} on the number line?`,
          question: { kind: "number" },
          key: { kind: "number", value: distance },
          explanation: `The distance between two numbers is the absolute value of their difference: |${signed(b)} − ${a < 0 ? `(${signed(a)})` : a}| = ${distance}.`,
          hints: ["Distance is the size of the difference.", "Subtract one from the other, then drop any minus sign."],
          check: `abs(${b} - (${a}))`,
        };
      }
      // At least one inside is negative, so the bars matter.
      const c = a < 0 ? a : -rng.int(1, 40);
      const value = Math.abs(c) - Math.abs(b);
      return {
        prompt: `Work out $|{${c}}| - |{${b}}|$.`,
        question: { kind: "number" },
        key: { kind: "number", value },
        explanation: `The absolute value of a number is its distance from 0: |${signed(c)}| = ${Math.abs(c)} and |${signed(b)}| = ${Math.abs(b)}. Then ${Math.abs(c)} − ${Math.abs(b)} = ${signed(value)}.`,
        hints: [
          "The absolute value of a number is its distance from 0, never negative.",
          "Work out each absolute value before subtracting.",
        ],
        check: `abs(${c}) - abs(${b})`,
      };
    },
  },
  {
    id: "num.negative-multiplication.signs",
    concept: "num.negative-multiplication",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "int-times",
    version: "1",
    make(rng) {
      if (rng.next() < 0.6) {
        const xs = [nonzero(rng, -9, 9), nonzero(rng, -9, 9), nonzero(rng, -6, 6)];
        if (!xs.some((x) => x < 0)) xs[rng.int(0, 2)] *= -1;
        const value = xs[0] * xs[1] * xs[2];
        const negatives = xs.filter((x) => x < 0).length;
        return {
          prompt: `Work out $${xs.map(br).join(" \\times ")}$.`,
          question: { kind: "number" },
          key: { kind: "number", value },
          explanation: `Multiply the sizes, ${xs.map((x) => Math.abs(x)).join(" × ")} = ${Math.abs(value)}. There ${negatives === 1 ? "is 1 negative factor" : `are ${negatives} negative factors`}, an ${negatives % 2 ? "odd" : "even"} number, so the product is ${value < 0 ? "negative" : "positive"}: ${signed(value)}.`,
          hints: [
            "Multiply the sizes first.",
            "Count the negative factors: an even number of them gives a positive product.",
          ],
          check: xs.map((x) => `(${x})`).join(" * "),
        };
      }
      const b = nonzero(rng, -12, 12);
      const q = nonzero(rng, -12, 12);
      const a = b * q;
      return {
        prompt: `Work out $${a} \\div ${br(b)}$.`,
        question: { kind: "number" },
        key: { kind: "number", value: q },
        explanation: `Division follows the same sign rule as multiplication, because ${signed(b)} × ${q < 0 ? `(${signed(q)})` : q} = ${signed(a)}. So ${signed(a)} ÷ ${b < 0 ? `(${signed(b)})` : b} = ${signed(q)}.`,
        hints: ["Divide the sizes first.", "Same signs give a positive answer; different signs give a negative one."],
        check: `${a} // ${br(b)}`,
      };
    },
  },
];

const lines = (xs: string[]) => xs.join("\n") + "\n";
/** n integers, all different, from lo to hi. */
const distinct = (rng: { int(lo: number, hi: number): number }, n: number, lo: number, hi: number) => {
  const out = new Set<number>();
  while (out.size < n) out.add(rng.int(lo, hi));
  return [...out];
};
const py = (xs: number[]) => `[${xs.join(", ")}]`;
const tex = (xs: number[]) => xs.join(", ");

const more: Generator[] = [
  // The integers: positions either side of 0, and opposites.
  quick({
    id: "num.integers.opposite",
    concept: "num.integers",
    slot: "int-add",
    difficulty: -1,
    seconds: 20,
    make(rng) {
      const a = nonzero(rng, -60, 60);
      return number(`What number goes in the box? $${a} + \\square = 0$`, -a, {
        explanation: `The opposite of ${signed(a)} sits the same distance from 0 on the other side, and a number plus its opposite is 0. So the box holds ${signed(-a)}.`,
        hints: [
          "A number plus its opposite is 0.",
          `Which number is as far from 0 as ${signed(a)}, on the other side?`,
        ],
        check: `-(${a})`,
      });
    },
  }),
  quick({
    id: "num.integers.smaller",
    concept: "num.integers",
    slot: "int-add",
    difficulty: -0.5,
    seconds: 20,
    make(rng) {
      const [a, b] = distinct(rng, 2, -60, 15);
      return number(`Which is smaller, $${a}$ or $${b}$? Type it.`, Math.min(a, b), {
        explanation: `Left of means smaller. ${signed(Math.min(a, b))} is further left on the number line than ${signed(Math.max(a, b))}${Math.min(a, b) < 0 && Math.max(a, b) < 0 ? ", because among negative numbers the one with the bigger size is further left" : ""}.`,
        hints: ["Picture both numbers on a number line.", "Further left means smaller, even when the size is bigger."],
        check: `min(${a}, ${b})`,
      });
    },
  }),
  quick({
    id: "num.integers.between",
    concept: "num.integers",
    slot: "int-add",
    make(rng) {
      const a = rng.int(-30, -1);
      const b = rng.int(1, 30);
      return number(`How many integers lie strictly between $${a}$ and $${b}$?`, b - a - 1, {
        explanation: `Strictly between leaves out both ends. ${counted(-a - 1, "integer")} lie between ${signed(a)} and 0, then 0 itself${b > 1 ? `, then ${counted(b - 1, "integer")} from 1 to ${b - 1}` : ""}: ${b - a - 1} in all.`,
        hints: ["Count the negative ones, then 0, then the positive ones.", "Strictly between leaves out both ends."],
        check: `len(range(${a} + 1, ${b}))`,
      });
    },
  }),
  quick({
    id: "num.integers.sort",
    concept: "num.integers",
    slot: "int-add",
    make(rng) {
      const xs = distinct(rng, 5, -40, 25);
      const at = rng.int(1, 3);
      const word = ["first", "second", "third", "fourth"][at];
      const sorted = [...xs].sort((x, y) => x - y);
      return number(
        `Put these numbers in order from smallest to largest: $${tex(xs)}$. Which number comes ${word}?`,
        sorted[at],
        {
          explanation: `In order from smallest to largest they are ${sorted.map(signed).join(", ")}, so the ${word} is ${signed(sorted[at])}. The negative numbers come first, the biggest size first.`,
          hints: [
            "Negative numbers come before 0 and the positive ones.",
            "Among negative numbers, the bigger the size, the further left.",
          ],
          check: `sorted(${py(xs)})[${at}]`,
        },
      );
    },
  }),
  quick({
    id: "num.integers.fall",
    // 2: temperatures in °C, so never "1 degrees".
    version: "2",
    concept: "num.integers",
    slot: "int-subtract",
    make(rng) {
      const a = rng.int(-5, 18);
      const b = rng.int(-25, -1);
      const city = rng.pick(["Leh", "Shimla", "Srinagar", "Manali", "Gangtok"]);
      return number(
        `In ${city} the temperature fell from ${signed(a)} °C at noon to ${signed(b)} °C at midnight. By how many degrees did it fall?`,
        a - b,
        {
          explanation: `The fall is the distance between the two temperatures: ${a > 0 ? `${counted(a, "degree")} down to 0, then ${-b} more below it, ${a} + ${-b}` : `${signed(a)} − ${after(b)}`} = ${a - b}.`,
          hints: [
            "How far is it from the first temperature down to 0, and from 0 down to the second?",
            "The fall is the first temperature minus the second.",
          ],
          check: `${a} - (${b})`,
        },
      );
    },
  }),
  short({
    id: "num.integers.count-range",
    seconds: 75,
    concept: "num.integers",
    slot: "int-subtract",
    make(rng) {
      const a = rng.int(-25, -2);
      const b = rng.int(-1, 25);
      const lowStrict = rng.next() < 0.5;
      const highStrict = rng.next() < 0.5;
      const lo = lowStrict ? a + 1 : a;
      const hi = highStrict ? b : b + 1;
      return number(
        `How many integers $n$ satisfy $${a} ${lowStrict ? "<" : "\\le"} n ${highStrict ? "<" : "\\le"} ${b}$?`,
        hi - lo,
        {
          explanation: `The integers run from ${signed(lo)} to ${signed(hi - 1)}. From one integer to another, counting both ends, there are (last − first) + 1 of them: ${signed(hi - 1)} − ${after(lo)} + 1 = ${hi - lo}.`,
          hints: [
            "Write down the smallest and the largest integer that fit.",
            "Counting both ends, there are last − first + 1 integers.",
          ],
          check: `len(range(${lo}, ${hi}))`,
        },
      );
    },
  }),
  short({
    id: "num.integers.python-floor",
    seconds: 105,
    concept: "num.integers",
    slot: "int-python",
    make(rng) {
      const b = rng.int(2, 9);
      const a = b * rng.int(1, 9) + rng.int(1, b - 1);
      const c = rng.int(2, 99);
      const rows = rng.shuffle([
        { code: `-${a} // ${b}`, out: String(pyDiv(-a, b)) },
        { code: `${a} // ${b}`, out: String(pyDiv(a, b)) },
        { code: `abs(-${c})`, out: String(c) },
      ]);
      return output(lines(rows.map((r) => `print(${r.code})`)), rows.map((r) => r.out).join("\n"), {
        explanation: `// always rounds down, towards the left of the number line. ${a} / ${b} is between ${pyDiv(a, b)} and ${pyDiv(a, b) + 1}, so ${a} // ${b} is ${pyDiv(a, b)}. −${a} / ${b} is between ${pyDiv(-a, b)} and ${pyDiv(-a, b) + 1}, and rounding down goes left, to ${pyDiv(-a, b)}. abs gives the distance from 0.`,
        hints: [
          "Which way does // round: towards 0, or always to the left?",
          "For a negative answer, rounding down moves away from 0.",
        ],
      });
    },
  }),
  short({
    id: "num.integers.sum-run",
    seconds: 75,
    concept: "num.integers",
    slot: "int-subtract",
    make(rng) {
      const a = rng.int(3, 30);
      let b = rng.int(3, 40);
      if (b === a) b += 1;
      const value = (b * (b + 1)) / 2 - (a * (a + 1)) / 2;
      return number(`Work out the sum of every integer from $-${a}$ to $${b}$.`, value, {
        explanation: `Each number pairs with its opposite, and each pair adds to 0. ${b > a ? `Everything from −${a} to ${a} cancels, leaving ${a + 1} + … + ${b}` : `Everything from −${b} to ${b} cancels, leaving −${b + 1} + … + (−${a})`}, which is ${signed(value)}.`,
        hints: ["Pair each number with its opposite.", "What is left over once the pairs cancel?"],
        check: `sum(range(-${a}, ${b} + 1))`,
      });
    },
  }),
  short({
    id: "num.integers.balance",
    seconds: 75,
    concept: "num.integers",
    slot: "int-subtract",
    make(rng) {
      const start = -100 * rng.int(5, 40);
      const paid = 100 * rng.int(10, 60);
      const spent = 100 * rng.int(5, 50);
      const value = start + paid - spent;
      return number(
        `Your account is overdrawn: its balance is ₹${commas(start).replace("-", "−")}. You are paid ₹${commas(paid)}, then spend ₹${commas(spent)}. What is the balance now, in rupees? Give a negative number if you still owe money.`,
        value,
        {
          explanation: `Being paid moves the balance right and spending moves it left: ${signed(start)} + ${paid} − ${spent} = ${signed(value)}.`,
          hints: ["An overdrawn balance is a negative number.", "Being paid adds; spending subtracts."],
          check: `${start} + ${paid} - ${spent}`,
        },
      );
    },
  }),

  // The number line: adding is moving, subtracting adds the opposite.
  quick({
    id: "num.number-line.start-move",
    concept: "num.number-line",
    slot: "int-add",
    difficulty: -0.5,
    seconds: 30,
    make(rng) {
      const a = nonzero(rng, -20, 20);
      const b = rng.int(2, 25);
      const right = rng.next() < 0.5;
      const value = right ? a + b : a - b;
      return number(
        `Start at $${a}$ on the number line and move $${b}$ to the ${right ? "right" : "left"}. Where do you land?`,
        value,
        {
          explanation: `Moving ${b} to the ${right ? "right adds" : "left subtracts"} ${b}: ${signed(a)} ${right ? "+" : "−"} ${b} = ${signed(value)}.`,
          hints: ["Right is adding, left is subtracting.", "If you cross 0, count to 0 first, then the rest."],
          check: `${a} ${right ? "+" : "-"} ${b}`,
        },
      );
    },
  }),
  quick({
    id: "num.number-line.minus-negative",
    concept: "num.number-line",
    slot: "int-subtract",
    seconds: 30,
    make(rng) {
      const a = nonzero(rng, -25, 25);
      const b = rng.int(2, 30);
      return number(`Work out $${a} - (-${b})$.`, a + b, {
        explanation: `Subtracting a number is adding its opposite, and the opposite of −${b} is ${b}: ${signed(a)} − (−${b}) = ${signed(a)} + ${b} = ${signed(a + b)}.`,
        hints: ["Subtracting a number is adding its opposite.", `What is the opposite of −${b}?`],
        check: `${a} - (-${b})`,
      });
    },
  }),
  quick({
    id: "num.number-line.missing",
    concept: "num.number-line",
    slot: "int-subtract",
    make(rng) {
      const [a, b] = distinct(rng, 2, -30, 30);
      return number(`What number goes in the box? $${a} + \\square = ${b}$`, b - a, {
        explanation: `The box is the move from ${signed(a)} to ${signed(b)}: ${signed(b)} − ${after(a)} = ${signed(b - a)}. ${b - a < 0 ? "It is a move to the left, so it is negative." : "It is a move to the right, so it is positive."}`,
        hints: ["How far, and which way, is it from the first number to the answer?", "Leftward moves are negative."],
        check: `${b} - (${a})`,
      });
    },
  }),
  quick({
    id: "num.number-line.lift",
    concept: "num.number-line",
    slot: "int-add",
    make(rng) {
      const a = rng.int(-4, 3);
      const up = rng.int(2, 12);
      const down = rng.int(3, 15);
      const value = a + up - down;
      return number(
        `A lift starts on floor ${signed(a)}, where floors below the ground floor 0 are negative. It goes up ${up} floors, then down ${down}. Which floor does it stop on?`,
        value,
        {
          explanation: `Up is adding and down is subtracting: ${signed(a)} + ${up} − ${down} = ${signed(value)}.`,
          hints: ["Treat up as moving right and down as moving left.", "Do the two moves one at a time."],
          check: `${a} + ${up} - ${down}`,
        },
      );
    },
  }),
  short({
    id: "num.number-line.midpoint",
    seconds: 75,
    concept: "num.number-line",
    slot: "int-subtract",
    make(rng) {
      const a = rng.int(-40, -2);
      let b = rng.int(-10, 40);
      if ((a + b) % 2 !== 0) b += 1;
      if (b === a) b += 2;
      const mid = (a + b) / 2;
      return number(`What number is exactly halfway between $${a}$ and $${b}$ on the number line?`, mid, {
        explanation: `The distance from ${signed(a)} to ${signed(b)} is ${b - a}. Half of it is ${(b - a) / 2}, and ${signed(a)} + ${(b - a) / 2} = ${signed(mid)}. That is the same as adding the two numbers and halving: (${signed(a)} + ${signed(b)}) ÷ 2.`,
        hints: ["How far apart are the two numbers?", "Move half that distance from the smaller one."],
        check: `(${a} + ${b}) // 2`,
      });
    },
  }),
  short({
    id: "num.number-line.repeat",
    seconds: 75,
    concept: "num.number-line",
    slot: "int-add",
    make(rng) {
      const a = rng.int(-10, 30);
      const k = rng.int(2, 9);
      const n = rng.int(3, 9);
      const value = a - n * k;
      return number(`Start at $${a}$ and add $-${k}$ to it, ${n} times in a row. Where do you end?`, value, {
        explanation: `Each time you add −${k} you move ${k} to the left, so ${n} of them move ${n * k} to the left: ${signed(a)} − ${n * k} = ${signed(value)}.`,
        hints: [`Which way does adding −${k} move you, and how far?`, "How far do all the moves take you together?"],
        check: `${a} + ${n} * (-${k})`,
      });
    },
  }),
  short({
    id: "num.number-line.chain",
    seconds: 75,
    concept: "num.number-line",
    slot: "int-subtract",
    difficulty: 1,
    make(rng) {
      const a = nonzero(rng, -15, 15);
      const b = rng.int(2, 15);
      const c = rng.int(2, 15);
      const d = rng.int(2, 15);
      const e = nonzero(rng, -12, 12);
      const value = a - b + -c - -d + e;
      return number(`Work out $${a} - ${b} + (-${c}) - (-${d}) + ${br(e)}$.`, value, {
        explanation: `Turn every subtraction into adding the opposite: ${signed(a)} + (−${b}) + (−${c}) + ${d} + ${e < 0 ? `(${signed(e)})` : e}. Then add from left to right to get ${signed(value)}.`,
        hints: [
          "Rewrite each subtraction as adding the opposite.",
          "Then gather the positive moves and the negative moves.",
        ],
        check: `${a} - ${b} + (-${c}) - (-${d}) + ${br(e)}`,
      });
    },
  }),
  short({
    id: "num.number-line.start",
    seconds: 75,
    concept: "num.number-line",
    slot: "int-subtract",
    make(rng) {
      const left = rng.int(3, 15);
      const right = rng.int(2, 15);
      const end = nonzero(rng, -20, 20);
      const start = end + left - right;
      return number(
        `You start somewhere on the number line, move ${left} to the left, then ${right} to the right, and land on ${signed(end)}. Where did you start?`,
        start,
        {
          explanation: `Undo the moves backwards from ${signed(end)}: move ${right} left and ${left} right. ${signed(end)} − ${right} + ${left} = ${signed(start)}.`,
          hints: ["Work backwards from where you landed.", "To undo a move, go the same distance the other way."],
          check: `${end} - ${right} + ${left}`,
        },
      );
    },
  }),
  short({
    id: "num.number-line.unknown",
    seconds: 75,
    concept: "num.number-line",
    slot: "int-subtract",
    make(rng) {
      const a = rng.int(2, 25);
      const b = nonzero(rng, -20, 20);
      return number(`What number $x$ makes $x - (-${a}) = ${b}$ true?`, b - a, {
        explanation: `x − (−${a}) is x + ${a}, so x is ${a} to the left of ${signed(b)}: ${signed(b)} − ${a} = ${signed(b - a)}. Check: ${signed(b - a)} + ${a} = ${signed(b)}.`,
        hints: [`Rewrite x − (−${a}) as an addition.`, "Then undo the addition."],
        check: `${b} - ${a}`,
      });
    },
  }),

  // Absolute value: distance from 0, and between two numbers.
  quick({
    id: "num.absolute-value.sum",
    concept: "num.absolute-value",
    slot: "int-distance",
    difficulty: -0.5,
    seconds: 30,
    make(rng) {
      const a = rng.int(-40, -1);
      const b = nonzero(rng, -30, 30);
      return number(`Work out $|{${a}}| + |{${b}}|$.`, Math.abs(a) + Math.abs(b), {
        explanation: `Each absolute value is a distance from 0, so never negative: ${Math.abs(a)} + ${Math.abs(b)} = ${Math.abs(a) + Math.abs(b)}.`,
        hints: ["Work out each absolute value first.", "An absolute value is never negative."],
        check: `abs(${a}) + abs(${b})`,
      });
    },
  }),
  quick({
    id: "num.absolute-value.of-difference",
    concept: "num.absolute-value",
    slot: "int-distance",
    seconds: 30,
    make(rng) {
      const [a, b] = distinct(rng, 2, -30, 30);
      return number(`Work out $|{${a} - ${br(b)}}|$.`, Math.abs(a - b), {
        explanation: `Work inside the bars first: ${signed(a)} − ${b < 0 ? `(${signed(b)})` : b} = ${signed(a - b)}. Its distance from 0 is ${Math.abs(a - b)}.`,
        hints: ["Work out the subtraction inside the bars first.", "Then take its distance from 0."],
        check: `abs(${a} - (${b}))`,
      });
    },
  }),
  quick({
    id: "num.absolute-value.error",
    concept: "num.absolute-value",
    slot: "int-distance",
    make(rng) {
      const truth = rng.int(-15, 40);
      let guess = truth + nonzero(rng, -12, 12);
      if (guess === truth) guess += 3;
      const what = rng.pick([
        "the temperature tomorrow, in degrees",
        "a profit, in thousands of rupees",
        "a change in price, in rupees",
      ]);
      return number(
        `A model predicts ${what}. It predicts ${signed(guess)} and the true value is ${signed(truth)}. What is the size of its error?`,
        Math.abs(guess - truth),
        {
          explanation: `The error is prediction minus truth, ${signed(guess)} − ${after(truth)} = ${signed(guess - truth)}, and its size is the absolute value, ${Math.abs(guess - truth)}.`,
          hints: ["Find the difference between the prediction and the truth.", "The size ignores which side it is on."],
          check: `abs(${guess} - (${truth}))`,
        },
      );
    },
  }),
  quick({
    id: "num.absolute-value.python",
    concept: "num.absolute-value",
    slot: "int-python",
    make(rng) {
      const a = rng.int(2, 99);
      const b = rng.int(-20, 20);
      const c = b + rng.int(3, 30);
      return output(`print(abs(-${a}), abs(${b} - ${c}))\n`, `${a} ${c - b}`, {
        explanation: `abs gives the distance from 0. abs(-${a}) is ${a}, and ${b} - ${c} is ${b - c}, so its abs is ${c - b}.`,
        hints: ["abs is never negative.", "Work out the subtraction inside the brackets first."],
      });
    },
  }),
  quick({
    id: "num.absolute-value.nearer",
    concept: "num.absolute-value",
    slot: "int-distance",
    seconds: 30,
    make(rng) {
      let [a, b] = distinct(rng, 2, -40, 40);
      if (Math.abs(a) === Math.abs(b)) b += b > 0 ? 1 : -1;
      if (a > 0 && b > 0) a = -a;
      const near = Math.abs(a) < Math.abs(b) ? a : b;
      return number(`Which is nearer to 0, $${a}$ or $${b}$? Type it.`, near, {
        explanation: `Nearness to 0 is absolute value: |${signed(a)}| = ${Math.abs(a)} and |${signed(b)}| = ${Math.abs(b)}, so ${signed(near)} is nearer, whichever side it is on.`,
        hints: ["Compare the distances from 0, not the numbers.", "The sign does not change the distance."],
        check: `min([${a}, ${b}], key=abs)`,
      });
    },
  }),
  short({
    id: "num.absolute-value.mae",
    seconds: 90,
    concept: "num.absolute-value",
    slot: "int-always",
    difficulty: 1,
    make(rng) {
      const truth = Array.from({ length: 4 }, () => rng.int(-10, 30));
      const guess = truth.map((t) => t + rng.int(-6, 6));
      const errors = guess.map((g, i) => Math.abs(g - truth[i]));
      const mean = errors.reduce((x, y) => x + y, 0) / 4;
      return number(
        `A model makes four predictions: $${tex(guess)}$. The true values are $${tex(truth)}$, in the same order. What is its mean absolute error?`,
        mean,
        {
          explanation: `The sizes of the errors are ${errors.join(", ")}. They add to ${errors.reduce((x, y) => x + y, 0)}, and dividing by 4 gives ${mean}.`,
          hints: [
            "Find each prediction's error, then take its size.",
            "The mean is the total divided by how many there are.",
          ],
          check: `sum(abs(g - t) for g, t in zip(${py(guess)}, ${py(truth)})) / 4`,
        },
      );
    },
  }),
  short({
    id: "num.absolute-value.solutions",
    seconds: 75,
    concept: "num.absolute-value",
    slot: "int-always",
    make(rng) {
      const c = rng.int(-9, 9);
      const a = rng.int(2, 12);
      const strict = rng.next() < 0.5;
      const value = strict ? 2 * a - 1 : 2 * a + 1;
      const inside = c === 0 ? "x" : `x ${c < 0 ? "+" : "-"} ${Math.abs(c)}`;
      return number(`How many integers $x$ satisfy $|${inside}| ${strict ? "<" : "\\le"} ${a}$?`, value, {
        explanation: `|${inside}| is the distance from x to ${signed(c)}. The integers ${strict ? "less than" : "at most"} ${a} away from ${signed(c)} run from ${signed(c - a + (strict ? 1 : 0))} to ${signed(c + a - (strict ? 1 : 0))}, which is ${value} integers.`,
        hints: [
          `|x − c| is the distance between x and c.`,
          "List the integers that are close enough on each side, and count both ends.",
        ],
        check: `len([x for x in range(-100, 101) if abs(x - (${c})) ${strict ? "<" : "<="} ${a}])`,
      });
    },
  }),
  short({
    id: "num.absolute-value.split",
    seconds: 75,
    concept: "num.absolute-value",
    slot: "int-always",
    make(rng) {
      const a = rng.int(3, 30);
      const b = -rng.int(3, 30);
      const [x, y] = rng.shuffle([a, b]);
      const value = Math.abs(x) + Math.abs(y) - Math.abs(x + y);
      return number(`Work out $|{${x}}| + |{${y}}| - |{${x} + ${br(y)}}|$.`, value, {
        explanation: `|${signed(x)}| + |${signed(y)}| = ${Math.abs(x) + Math.abs(y)}, but ${signed(x)} + ${y < 0 ? `(${signed(y)})` : y} = ${signed(x + y)}, whose absolute value is ${Math.abs(x + y)}. The difference is ${value}: absolute value does not split over addition when the signs differ.`,
        hints: [
          "Work out each of the three absolute values separately.",
          "For the last one, add first, then take the absolute value.",
        ],
        check: `abs(${x}) + abs(${y}) - abs(${x} + (${y}))`,
      });
    },
  }),
  short({
    id: "num.absolute-value.walk",
    seconds: 75,
    concept: "num.absolute-value",
    slot: "int-distance",
    make(rng) {
      const [a, b, c] = distinct(rng, 3, -30, 30);
      const value = Math.abs(b - a) + Math.abs(c - b);
      return number(
        `You walk along a number line from $${a}$ to $${b}$, then from there to $${c}$. How far do you walk in all?`,
        value,
        {
          explanation: `Each leg is a distance, the absolute value of a difference: |${signed(b)} − ${after(a)}| = ${Math.abs(b - a)} and |${signed(c)} − ${after(b)}| = ${Math.abs(c - b)}. Together, ${value}.`,
          hints: ["Find the length of each leg separately.", "A distance is never negative, whichever way you walk."],
          check: `abs(${b} - (${a})) + abs(${c} - (${b}))`,
        },
      );
    },
  }),

  // Multiplying with negatives.
  quick({
    id: "num.negative-multiplication.two",
    concept: "num.negative-multiplication",
    slot: "int-times",
    difficulty: -1,
    seconds: 20,
    make(rng) {
      const a = nonzero(rng, -12, 12);
      const b = rng.int(-12, -2);
      const [x, y] = rng.shuffle([a, b]);
      return number(`Work out $${br(x)} \\times ${br(y)}$.`, x * y, {
        explanation: `${Math.abs(x)} × ${Math.abs(y)} = ${Math.abs(x * y)}. The signs are ${x < 0 === y < 0 ? "the same, so the product is positive" : "different, so the product is negative"}: ${signed(x * y)}.`,
        hints: ["Multiply the sizes first.", "Same signs give a positive product; different signs a negative one."],
        check: `(${x}) * (${y})`,
      });
    },
  }),
  quick({
    id: "num.negative-multiplication.power",
    concept: "num.negative-multiplication",
    slot: "int-times",
    make(rng) {
      const one = rng.next() < 0.25;
      const a = one ? 1 : rng.int(2, 10);
      const n = one ? rng.int(10, 99) : rng.int(2, a <= 3 ? 7 : a <= 5 ? 4 : 3);
      return number(`Work out $(-${a})^{${n}}$.`, (-a) ** n, {
        explanation: `(−${a})^${n} is ${n} factors of −${a}. The size is ${a ** n}, and with ${n} negative factors, an ${n % 2 ? "odd" : "even"} number, the result is ${n % 2 ? "negative" : "positive"}: ${signed((-a) ** n)}.`,
        hints: [
          "Write it out as a product of the same negative number.",
          "Is the number of negative factors odd or even?",
        ],
        check: `(-${a}) ** ${n}`,
      });
    },
  }),
  quick({
    id: "num.negative-multiplication.missing",
    concept: "num.negative-multiplication",
    slot: "int-times",
    make(rng) {
      const a = nonzero(rng, -12, 12);
      const x = nonzero(rng, -12, 12);
      const b = a * x;
      return number(`What number goes in the box? $\\square \\times ${br(a)} = ${b}$`, x, {
        explanation: `The size of the box is ${Math.abs(b)} ÷ ${Math.abs(a)} = ${Math.abs(x)}. ${signed(a)} and ${signed(b)} have ${a < 0 === b < 0 ? "the same sign, so the box is positive" : "different signs, so the box is negative"}: ${signed(x)}.`,
        hints: ["Find the size first, ignoring the signs.", "Which sign makes the product come out right?"],
        check: `${b} // (${a})`,
      });
    },
  }),
  quick({
    id: "num.negative-multiplication.times-divide",
    concept: "num.negative-multiplication",
    slot: "int-times",
    make(rng) {
      const c = nonzero(rng, -9, 9);
      const a = c * nonzero(rng, -6, 6);
      const b = nonzero(rng, -9, 9);
      const value = (a * b) / c;
      return number(`Work out $${br(a)} \\times ${br(b)} \\div ${br(c)}$.`, value, {
        explanation: `Work from left to right: ${signed(a)} × ${b < 0 ? `(${signed(b)})` : b} = ${signed(a * b)}, then ${signed(a * b)} ÷ ${c < 0 ? `(${signed(c)})` : c} = ${signed(value)}. Division follows the same sign rule as multiplication.`,
        hints: ["Work from left to right.", "Division follows the same sign rule as multiplication."],
        check: `(${a}) * (${b}) // (${c})`,
      });
    },
  }),
  short({
    id: "num.negative-multiplication.pattern",
    seconds: 75,
    concept: "num.negative-multiplication",
    slot: "int-times",
    make(rng) {
      const k = rng.int(2, 9);
      const n = rng.int(2, 6);
      return number(
        `Here is a pattern: $(-${k}) \\times 2 = ${-2 * k}$, $(-${k}) \\times 1 = -${k}$, $(-${k}) \\times 0 = 0$. Each time the second number drops by 1, the answer goes up by ${k}. Carrying the pattern on, what is $(-${k}) \\times (-${n})$?`,
        k * n,
        {
          explanation: `Past 0 the answers keep going up by ${k}: ${Array.from({ length: n }, (_, i) => k * (i + 1)).join(", ")}. So (−${k}) × (−${n}) = ${k * n}, positive, as two negatives always give.`,
          hints: [
            `Write the next lines: (−${k}) × (−1), then (−${k}) × (−2).`,
            `Each answer is ${k} more than the one before.`,
          ],
          check: `(-${k}) * (-${n})`,
        },
      );
    },
  }),
  short({
    id: "num.negative-multiplication.distribute",
    seconds: 75,
    concept: "num.negative-multiplication",
    slot: "int-times",
    make(rng) {
      const a = rng.int(2, 9);
      const b = rng.int(-10, 10);
      const c = b + rng.int(2, 12);
      const value = -a * (b - c);
      return number(`Work out $-${a} \\times (${b} - ${c})$.`, value, {
        explanation: `Brackets first: ${signed(b)} − ${c} = ${signed(b - c)}. Then −${a} × (${signed(b - c)}): two negatives, so the product is positive, ${value}.`,
        hints: ["Work out the brackets first.", "Then count the negative factors."],
        check: `-${a} * (${b} - ${c})`,
      });
    },
  }),
  short({
    id: "num.negative-multiplication.mixed",
    seconds: 75,
    concept: "num.negative-multiplication",
    slot: "int-times",
    difficulty: 1,
    make(rng) {
      const [a, b, c, d] = [rng.int(2, 9), rng.int(2, 9), rng.int(2, 9), rng.int(2, 9)];
      const value = -a * b - -c * -d;
      return number(`Work out $(-${a}) \\times ${b} - (-${c}) \\times (-${d})$.`, value, {
        explanation: `Multiplication comes before subtraction. (−${a}) × ${b} = −${a * b}, and (−${c}) × (−${d}) = ${c * d}. Then −${a * b} − ${c * d} = ${signed(value)}.`,
        hints: ["Do both multiplications first.", "Then subtract, moving left on the number line."],
        check: `(-${a}) * ${b} - (-${c}) * (-${d})`,
      });
    },
  }),
  short({
    id: "num.negative-multiplication.count",
    seconds: 75,
    concept: "num.negative-multiplication",
    slot: "int-always",
    make(rng) {
      const products = Array.from({ length: 4 }, () =>
        Array.from({ length: rng.int(2, 4) }, () => nonzero(rng, -9, 9)),
      );
      const negative = products.filter((p) => p.reduce((x, y) => x * y, 1) < 0).length;
      const texts = products.map((p) => p.map(br).join(" \\times "));
      return number(`How many of these four products are negative? $${texts.join(", \\quad ")}$`, negative, {
        explanation: `A product is negative when it has an odd number of negative factors. Counting them in each product gives ${products.map((p) => p.filter((x) => x < 0).length).join(", ")}, so ${negative} of the products ${negative === 1 ? "is" : "are"} negative.`,
        hints: [
          "You do not need to multiply anything out.",
          "Count the negative factors in each product: odd or even?",
        ],
        check: `sum(1 for p in ${py(products.map((p) => p.reduce((x, y) => x * y, 1)))} if p < 0)`,
      });
    },
  }),
  short({
    id: "num.negative-multiplication.python",
    seconds: 105,
    concept: "num.negative-multiplication",
    slot: "int-python",
    make(rng) {
      const [a, b, c] = [rng.int(2, 9), rng.int(2, 9), rng.int(2, 5)];
      const rows = rng.shuffle([
        { code: `-${a} * -${b}`, out: String(a * b) },
        { code: `(-${c}) ** 3`, out: String((-c) ** 3) },
        { code: `-${a} * ${b} * -${c} * -1`, out: String(-a * b * -c * -1) },
      ]);
      return output(lines(rows.map((r) => `print(${r.code})`)), rows.map((r) => r.out).join("\n"), {
        explanation:
          "Python follows the same sign rule: multiply the sizes, then an even number of negative factors gives a positive result and an odd number a negative one.",
        hints: ["Count the minus signs in each product.", "(−c) ** 3 has three negative factors."],
      });
    },
  }),
];

export const generators = generated([...templates, ...more]);

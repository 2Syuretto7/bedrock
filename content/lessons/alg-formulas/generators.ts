import "server-only";
import { mistakes, nonZero, plain } from "@/content/algebra";
import { expression, number, quick, short } from "@/content/make";
import { generated, type Generator } from "@/engine/learn/items";

/** Pairs of letters for y = ax + b, the subject first. */
const PAIRS = [
  ["y", "x"],
  ["p", "q"],
  ["s", "t"],
  ["w", "n"],
] as const;

/**
 * Formulas v = k·b·h, as [given, divisor, subject]. The divisor comes first
 * in the alphabet, so the bank's checks never put 0 in for it.
 */
const PRODUCTS = [
  ["v", "b", "h"],
  ["w", "f", "s"],
  ["p", "c", "n"],
  ["y", "a", "x"],
] as const;

const signs = { "<": "<", "<=": "\\leq", ">": ">", ">=": "\\geq" } as const;
type Sign = keyof typeof signs;
const holds = (left: number, sign: Sign, right: number) =>
  sign === "<" ? left < right : sign === "<=" ? left <= right : sign === ">" ? left > right : left >= right;
const turned: Record<Sign, Sign> = { "<": ">", "<=": ">=", ">": "<", ">=": "<=" };
const words: Record<Sign, string> = { "<": "<", "<=": "≤", ">": ">", ">=": "≥" };
const INTEGERS = Array.from({ length: 201 }, (_, k) => k - 100);

const templates: Generator[] = [
  // Changing the subject.
  quick({
    id: "alg.rearrange.linear",
    concept: "alg.rearrange",
    slot: "rf-simple",
    difficulty: -0.5,
    make(rng) {
      const [y, x] = rng.pick(PAIRS);
      const a = rng.int(2, 9);
      const b = nonZero(rng, -12, 12);
      const right = `\\frac{${y}${b < 0 ? "+" : "-"}${Math.abs(b)}}{${a}}`;
      const item = expression(
        `Make $${x}$ the subject of $${y} = ${a}${x} ${b < 0 ? "-" : "+"} ${Math.abs(b)}$.`,
        right,
        {
          explanation: `${b < 0 ? `Add ${-b} to` : `Take ${b} from`} both sides: ${y} ${b < 0 ? "+" : "−"} ${Math.abs(b)} = ${a}${x}. Divide both sides by ${a}: ${x} = (${y} ${b < 0 ? "+" : "−"} ${Math.abs(b)}) ÷ ${a}.`,
          hints: [`Undo the ${b < 0 ? `− ${-b}` : `+ ${b}`} first.`, `Then divide both sides by ${a}.`],
          check: `(${y} - (${b}))/${a}`,
        },
      );
      return {
        ...item,
        wrong: mistakes(right, [
          `\\frac{${y}${b < 0 ? "-" : "+"}${Math.abs(b)}}{${a}}`,
          `\\frac{${y}}{${a}}${b < 0 ? "+" : "-"}${Math.abs(b)}`,
          `${a}(${y}${b < 0 ? "+" : "-"}${Math.abs(b)})`,
        ]),
      };
    },
  }),
  quick({
    id: "alg.rearrange.product",
    concept: "alg.rearrange",
    slot: "rf-simple",
    seconds: 40,
    make(rng) {
      const [given, divisor, subject] = rng.pick(PRODUCTS);
      const k = rng.int(2, 9);
      const right = `\\frac{${given}}{${k}${divisor}}`;
      const item = expression(`Make $${subject}$ the subject of $${given} = ${k}${divisor}${subject}$.`, right, {
        explanation: `${subject} is multiplied by ${k} and by ${divisor}, so divide both sides by ${k}${divisor}: ${subject} = ${given} ÷ ${k}${divisor}.`,
        hints: [`What is ${subject} multiplied by?`, `Divide both sides by all of it.`],
        check: `${given}/(${k}*${divisor})`,
      });
      return {
        ...item,
        wrong: mistakes(right, [
          `\\frac{${k}${given}}{${divisor}}`,
          `\\frac{${divisor}}{${k}${given}}`,
          `${given}-${k}${divisor}`,
          `\\frac{${given}}{${divisor}}`,
        ]),
      };
    },
  }),
  short({
    id: "alg.rearrange.bracket",
    seconds: 105,
    concept: "alg.rearrange",
    slot: "rf-twice",
    make(rng) {
      const [y, x] = rng.pick(PAIRS);
      const k = rng.int(2, 9);
      const b = nonZero(rng, -9, 9);
      const right = `\\frac{${y}}{${k}}${b < 0 ? "+" : "-"}${Math.abs(b)}`;
      return expression(`Make $${x}$ the subject of $${y} = ${k}(${x} ${b < 0 ? "-" : "+"} ${Math.abs(b)})$.`, right, {
        explanation: `Divide both sides by ${k}: ${y} ÷ ${k} = ${x} ${b < 0 ? "−" : "+"} ${Math.abs(b)}. Then ${b < 0 ? `add ${-b} to` : `take ${b} from`} both sides. Expanding the bracket first works too: ${x} = (${y} ${b < 0 ? "+" : "−"} ${k * Math.abs(b)}) ÷ ${k}.`,
        hints: [
          `Undo the multiplication by ${k} first: it applies to the whole bracket.`,
          `Then undo the ${b < 0 ? `− ${-b}` : `+ ${b}`}.`,
        ],
        check: `${y}/${k} - (${b})`,
      });
    },
  }),
  short({
    id: "alg.rearrange.use",
    seconds: 75,
    concept: "alg.rearrange",
    slot: "rf-use",
    make(rng) {
      const forms = [
        () => {
          const u = rng.int(0, 20);
          const a = rng.int(2, 6);
          const t = rng.int(2, 12);
          const v = u + a * t;
          return number(
            `A train's speed after $t$ seconds is $v = u + at$, in metres per second. Starting at $u = ${u}$ and speeding up by $a = ${a}$ each second, how many seconds does it take to reach $v = ${v}$?`,
            t,
            {
              explanation: `Rearranged, t = (v − u) ÷ a = (${v} − ${u}) ÷ ${a} = ${t}.`,
              hints: ["Make t the subject first.", "Then put the numbers in."],
              check: `(${v} - ${u})/${a}`,
            },
          );
        },
        () => {
          const b = rng.int(2, 15);
          const h = rng.int(2, 15);
          const area = (b * h) / 2;
          return number(
            `A triangle has area $A = \\frac{1}{2}bh$. If its area is ${area} cm² and its base $b$ is ${b} cm, what is its height $h$, in centimetres?`,
            h,
            {
              explanation: `Rearranged, h = 2A ÷ b = ${2 * area} ÷ ${b} = ${h}.`,
              hints: ["Make h the subject first.", "Double the area before dividing."],
              check: `2*${area}/${b}`,
            },
          );
        },
        () => {
          const c = rng.int(-4, 20) * 5;
          const f = 1.8 * c + 32;
          return number(
            `A temperature of $F$ degrees Fahrenheit is $C = \\frac{F - 32}{1.8}$ degrees Celsius. What is ${Math.round(f * 10) / 10} degrees Fahrenheit in Celsius?`,
            c,
            {
              explanation: `C = (${Math.round(f * 10) / 10} − 32) ÷ 1.8 = ${Math.round((f - 32) * 10) / 10} ÷ 1.8 = ${c}.`,
              hints: ["Take 32 away first.", "Then divide by 1.8."],
              check: `round((${Math.round(f * 10) / 10} - 32)/1.8, 9)`,
            },
          );
        },
      ];
      return rng.pick(forms)();
    },
  }),

  // Inequalities.
  quick({
    id: "alg.inequalities.bound",
    concept: "alg.inequalities",
    slot: "in-solve",
    seconds: 50,
    make(rng) {
      const a = rng.pick([-5, -4, -3, -2, 2, 3, 4, 5, 6]);
      const b = nonZero(rng, -15, 15);
      const c = rng.int(-20, 30);
      const sign = rng.pick(["<", "<=", ">", ">="] as const);
      const solutions = INTEGERS.filter((x) => holds(a * x + b, sign, c));
      // Solutions run off one end: ask for the end they stop at.
      const upward = solutions.includes(100);
      const answer = upward ? Math.min(...solutions) : Math.max(...solutions);
      const flipped = a < 0 ? turned[sign] : sign;
      const item = number(
        `What is the ${upward ? "smallest" : "largest"} integer $x$ for which $${a}x ${b < 0 ? "-" : "+"} ${Math.abs(b)} ${signs[sign]} ${c}$?`,
        answer,
        {
          explanation: `${b < 0 ? `Add ${-b} to` : `Take ${b} from`} both sides: ${plain(String(a))}x ${words[sign]} ${plain(String(c - b))}. Divide by ${plain(String(a))}${a < 0 ? ", turning the sign round" : ""}: x ${words[flipped]} ${plain(String(Math.round(((c - b) / a) * 100) / 100))}. The ${upward ? "smallest" : "largest"} integer that fits is ${plain(String(answer))}.`,
          hints: [
            a < 0
              ? "Dividing by a negative number turns the sign round."
              : "Solve it as you would an equation, keeping the sign.",
            "Is the boundary itself allowed?",
          ],
          check: `${upward ? "min" : "max"}(x for x in range(-100, 101) if ${a}*x + (${b}) ${sign} ${c})`,
        },
      );
      return {
        ...item,
        wrong: mistakes(String(answer), [String(answer + 1), String(answer - 1), String(-answer), String(c - b)]),
      };
    },
  }),
  quick({
    id: "alg.inequalities.count",
    concept: "alg.inequalities",
    slot: "in-double",
    seconds: 55,
    make(rng) {
      const a = rng.int(2, 4);
      const b = rng.int(-5, 5);
      const low = a * rng.int(-4, 1) + b + rng.int(-1, 1);
      const high = low + a * rng.int(3, 6);
      const [left, right] = rng.pick([
        ["<", "<="],
        ["<=", "<"],
        ["<=", "<="],
        ["<", "<"],
      ] as const);
      const count = INTEGERS.filter((x) => holds(low, left, a * x + b) && holds(a * x + b, right, high)).length;
      const item = number(
        `How many integers $x$ satisfy $${low} ${signs[left]} ${a}x ${b < 0 ? "-" : "+"} ${Math.abs(b)} ${signs[right]} ${high}$?`.replace(
          " + 0 ",
          " ",
        ),
        count,
        {
          explanation: `${b > 0 ? `Take ${b} from all three parts and divide` : b < 0 ? `Add ${-b} to all three parts and divide` : "Divide"} all three by ${a}:${plain(String(Math.round(((low - b) / a) * 100) / 100))} ${words[left]} x ${words[right]} ${plain(String(Math.round(((high - b) / a) * 100) / 100))}. Count the integers in that stretch, watching which ends are let in: there are ${count}.`,
          hints: ["Do the same to all three parts.", "Which ends are included, ≤, and which are not, <?"],
          check: `len([x for x in range(-100, 101) if ${low} ${left} ${a}*x + (${b}) ${right} ${high}])`,
        },
      );
      return {
        ...item,
        wrong: mistakes(String(count), [String(count + 1), String(count - 1), String(count + 2)]).filter(
          (w) => w !== "-1",
        ),
      };
    },
  }),
  short({
    id: "alg.inequalities.both-sides",
    seconds: 75,
    concept: "alg.inequalities",
    slot: "in-flip",
    make(rng) {
      const a = rng.int(1, 6);
      let c = rng.int(1, 8);
      while (c === a) c = rng.int(1, 8);
      const b = nonZero(rng, -15, 15);
      const d = nonZero(rng, -15, 15);
      const sign = rng.pick(["<", "<=", ">", ">="] as const);
      const solutions = INTEGERS.filter((x) => holds(a * x + b, sign, c * x + d));
      const upward = solutions.includes(100);
      const answer = upward ? Math.min(...solutions) : Math.max(...solutions);
      const side = (k: number, m: number) => `${k === 1 ? "" : k}x ${m < 0 ? "-" : "+"} ${Math.abs(m)}`;
      return number(
        `What is the ${upward ? "smallest" : "largest"} integer $x$ for which $${side(a, b)} ${signs[sign]} ${side(c, d)}$?`,
        answer,
        {
          explanation: `Gather the x terms on one side and the numbers on the other. If that means dividing by a negative number, turn the sign round. Then find the ${upward ? "smallest" : "largest"} integer on the right side of the boundary: ${plain(String(answer))}.`,
          hints: [
            "Take the smaller multiple of x from both sides, so you never divide by a negative.",
            "Is the boundary itself allowed?",
          ],
          check: `${upward ? "min" : "max"}(x for x in range(-100, 101) if ${a}*x + (${b}) ${sign} ${c}*x + (${d}))`,
        },
      );
    },
  }),
  short({
    id: "alg.inequalities.word",
    seconds: 75,
    concept: "alg.inequalities",
    slot: "in-solve",
    make(rng) {
      const forms = [
        () => {
          const fixed = rng.int(5, 20) * 10;
          const rate = rng.int(8, 25);
          const budget = fixed + rate * rng.int(5, 40) + rng.int(0, rate - 1);
          const km = Math.floor((budget - fixed) / rate);
          return number(
            `A taxi charges ₹${fixed} to start and ₹${rate} for each kilometre. With ₹${budget}, what is the largest whole number of kilometres you can go?`,
            km,
            {
              explanation: `For k kilometres the fare is ${fixed} + ${rate}k, and it must be at most ${budget}: ${fixed} + ${rate}k ≤ ${budget}. So ${rate}k ≤ ${budget - fixed} and k ≤ ${Math.round(((budget - fixed) / rate) * 100) / 100}, giving ${km} whole kilometres.`,
              hints: [
                "Write the fare for k kilometres, and say it is at most the budget.",
                "Solve, then round down: part of a kilometre more would cost too much.",
              ],
              check: `(${budget} - ${fixed})//${rate}`,
            },
          );
        },
        () => {
          const capacity = rng.int(6, 20) * 50;
          const person = rng.pick([60, 65, 70, 75, 80]);
          const load = rng.int(1, 8) * 25;
          const people = Math.floor((capacity - load) / person);
          return number(
            `A lift can carry at most ${capacity} kg. It already holds ${load} kg of boxes. If each person weighs ${person} kg, what is the largest number of people who can get in?`,
            people,
            {
              explanation: `With p people the load is ${load} + ${person}p, which must be at most ${capacity}: ${person}p ≤ ${capacity - load}, so p ≤ ${Math.round(((capacity - load) / person) * 100) / 100}. The largest whole number is ${people}.`,
              hints: ["Write the total load with p people.", "Round down: a part of a person cannot get in."],
              check: `(${capacity} - ${load})//${person}`,
            },
          );
        },
        () => {
          const need = rng.int(40, 80);
          const tests = rng.int(3, 5);
          let scores: number[];
          let least: number;
          do {
            scores = Array.from({ length: tests - 1 }, () => rng.int(35, 95));
            least = need * tests - scores.reduce((s, v) => s + v, 0);
          } while (least < 20 || least > 100);
          const sum = scores.reduce((s, v) => s + v, 0);
          return number(
            `Ananya needs a mean of at least ${need} over ${tests} tests. Her first ${tests - 1} scores are ${scores.join(", ").replace(/, (\d+)$/, " and $1")}. What is the lowest whole-number score on the last test that gets her there?`,
            least,
            {
              explanation: `With a last score of s, the mean is (${sum} + s) ÷ ${tests}, which must be at least ${need}. So ${sum} + s ≥ ${need * tests}, and s ≥ ${least}.`,
              hints: ["Write the mean with the last score as s.", "Multiply both sides by the number of tests."],
              check: `${need}*${tests} - ${sum}`,
            },
          );
        },
      ];
      return rng.pick(forms)();
    },
  }),
];

export const generators = generated(templates);

import "server-only";
import { mistakes, nonZero, plain } from "@/content/algebra";
import { intervalCheck, intervalTex } from "@/content/intervals";
import { counted, linear, number, quick, short, word } from "@/content/make";
import { generated, type Generator } from "@/engine/learn/items";

const signs = { "<": "<", "<=": "\\leq", ">": ">", ">=": "\\geq" } as const;
type Sign = keyof typeof signs;
const holds = (left: number, sign: Sign, right: number) =>
  sign === "<" ? left < right : sign === "<=" ? left <= right : sign === ">" ? left > right : left >= right;
const turned: Record<Sign, Sign> = { "<": ">", "<=": ">=", ">": "<", ">=": "<=" };
const words: Record<Sign, string> = { "<": "<", "<=": "≤", ">": ">", ">=": "≥" };
const INTEGERS = Array.from({ length: 201 }, (_, k) => k - 100);

const templates: Generator[] = [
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

  // Interval notation.
  quick({
    id: "alg.interval-notation.solve",
    concept: "alg.interval-notation",
    slot: "iv-write",
    seconds: 50,
    make(rng) {
      const a = rng.pick([-5, -4, -3, -2, 2, 3, 4, 5]);
      const k = rng.int(-6, 8);
      const b = nonZero(rng, -12, 12);
      const c = a * k + b;
      const sign = rng.pick(["<", "<=", ">", ">="] as const);
      const flipped = a < 0 ? turned[sign] : sign;
      const set = (s: Sign, end: number) =>
        s === "<" || s === "<="
          ? intervalTex([{ lo: null, hi: end, hiIn: s === "<=" }])
          : intervalTex([{ lo: end, loIn: s === ">=", hi: null }]);
      const right = set(flipped, k);
      const other: Record<Sign, Sign> = { "<": "<=", "<=": "<", ">": ">=", ">=": ">" };
      const item = word(
        `Solve $${a}x ${b < 0 ? "-" : "+"} ${Math.abs(b)} ${signs[sign]} ${c}$, and give the solutions as an interval.`,
        right,
        {
          explanation: `${b < 0 ? `Add ${-b} to` : `Take ${b} from`} both sides: ${plain(String(a))}x ${words[sign]} ${plain(String(c - b))}. Divide by ${plain(String(a))}${a < 0 ? ", turning the sign round" : ""}: x ${words[flipped]} ${plain(String(k))}. ${flipped === "<" || flipped === "<=" ? "That runs down from" : "That runs up from"} ${plain(String(k))}, which is ${flipped === "<=" || flipped === ">=" ? "in, so its bracket is square" : "out, so its bracket is round"}.`,
          hints: [
            a < 0
              ? "Dividing by a negative number turns the sign round."
              : "Solve it as you would an equation, keeping the sign.",
            "Is the end itself a solution? Square brackets let an end in.",
          ],
          check: intervalCheck(`${a}*x + (${b}) ${sign} ${c}`),
        },
      );
      return {
        ...item,
        wrong: mistakes(right, [set(turned[flipped], k), set(other[flipped], k), set(flipped, k === 0 ? 1 : -k)]),
      };
    },
  }),
  quick({
    id: "alg.interval-notation.and",
    concept: "alg.interval-notation",
    slot: "iv-combine",
    seconds: 40,
    make(rng) {
      const p = rng.int(-8, 4);
      const q = p + rng.int(2, 9);
      const loIn = rng.int(0, 1) === 1;
      const hiIn = rng.int(0, 1) === 1;
      const right = intervalTex([{ lo: p, loIn, hi: q, hiIn }]);
      const item = word(
        `Which interval holds every $x$ with $x ${loIn ? "\\geq" : ">"} ${p}$ and $x ${hiIn ? "\\leq" : "<"} ${q}$?`,
        right,
        {
          explanation: `And keeps the numbers that pass both: those above ${plain(String(p))} and below ${plain(String(q))}. ${plain(String(p))} is ${loIn ? "in" : "out"}, so its bracket is ${loIn ? "square" : "round"}; ${plain(String(q))} is ${hiIn ? "in" : "out"}, so its bracket is ${hiIn ? "square" : "round"}.`,
          hints: ["And keeps only the numbers that pass both.", "Look at each sign: is the end allowed?"],
          check: intervalCheck(`x ${loIn ? ">=" : ">"} ${p} and x ${hiIn ? "<=" : "<"} ${q}`),
        },
      );
      return {
        ...item,
        wrong: mistakes(right, [
          intervalTex([{ lo: p, loIn: !loIn, hi: q, hiIn }]),
          intervalTex([{ lo: p, loIn, hi: q, hiIn: !hiIn }]),
          intervalTex([{ lo: null, hi: null }]),
        ]),
      };
    },
  }),
  quick({
    id: "alg.interval-notation.count",
    concept: "alg.interval-notation",
    slot: "iv-write",
    seconds: 35,
    make(rng) {
      const p = rng.int(-9, 5);
      const q = p + rng.int(3, 10);
      const loIn = rng.int(0, 1) === 1;
      const hiIn = rng.int(0, 1) === 1;
      const count = q - p - 1 + (loIn ? 1 : 0) + (hiIn ? 1 : 0);
      const item = number(
        `How many integers are in the interval $${loIn ? "[" : "("}${p}, ${q}${hiIn ? "]" : ")"}$?`,
        count,
        {
          explanation: `${plain(String(p))} is ${loIn ? "in" : "left out"} and ${plain(String(q))} is ${hiIn ? "in" : "left out"}. There are ${q - p - 1} integers strictly between them, so ${count} in all.`,
          hints: ["Which ends are in: square or round?", "Count the integers strictly between the ends first."],
          check: `len([x for x in range(-50, 50) if ${p} ${loIn ? "<=" : "<"} x ${hiIn ? "<=" : "<"} ${q}])`,
        },
      );
      return { ...item, wrong: mistakes(String(count), [String(count + 1), String(count - 1), String(count + 2)]) };
    },
  }),

  // Inequalities with absolute values.
  quick({
    id: "alg.absolute-inequalities.solve",
    concept: "alg.absolute-inequalities",
    slot: "ab-solve",
    seconds: 50,
    make(rng) {
      const a = rng.int(-6, 6);
      const b = rng.int(1, 6);
      const r = rng.pick(["<", "<=", ">", ">="] as const);
      const closed = r === "<=" || r === ">=";
      const inside = r === "<" || r === "<=";
      const within = (centre: number, inner: boolean, ends: boolean) =>
        inner
          ? intervalTex([{ lo: centre - b, loIn: ends, hi: centre + b, hiIn: ends }])
          : intervalTex([
              { lo: null, hi: centre - b, hiIn: ends },
              { lo: centre + b, loIn: ends, hi: null },
            ]);
      const right = within(a, inside, closed);
      const item = word(
        `Solve $|${linear(1, "x", -a)}| ${signs[r]} ${b}$, and give the solutions in interval notation.`,
        right,
        {
          explanation: `|${plain(linear(1, "x", -a))}| is the distance from x to ${plain(String(a))}. ${inside ? `${r === "<" ? "Less than" : "At most"} ${b} from it is between ${plain(String(a - b))} and ${plain(String(a + b))}` : `${r === ">" ? "More than" : "At least"} ${b} from it is below ${plain(String(a - b))} or above ${plain(String(a + b))}`}, with the ends ${closed ? "in" : "left out"}.`,
          hints: [
            a === 0
              ? "|x| is the distance from x to 0."
              : `${plain(linear(1, "x", -a))} is x − (${plain(String(a))}). What is the centre?`,
            inside
              ? "Within a distance is one stretch between two ends."
              : "Beyond a distance is two pieces, one on each side.",
          ],
          check: intervalCheck(`abs(x - (${a})) ${r} ${b}`),
        },
      );
      return {
        ...item,
        wrong: mistakes(right, [
          within(a, !inside, closed),
          within(a, inside, !closed),
          within(a === 0 ? b : -a, inside, closed),
        ]),
      };
    },
  }),
  quick({
    id: "alg.absolute-inequalities.scaled",
    concept: "alg.absolute-inequalities",
    slot: "ab-solve",
    seconds: 60,
    make(rng) {
      const k = rng.int(2, 4);
      const c = nonZero(rng, -5, 5);
      const r = rng.int(1, 4);
      const closed = rng.int(0, 1) === 1;
      const [m, n] = [k * c, k * r];
      const set = (lo: number, hi: number, ends: boolean) => intervalTex([{ lo, loIn: ends, hi, hiIn: ends }]);
      const right = set(c - r, c + r, closed);
      const item = word(
        `Solve $|${linear(k, "x", -m)}| ${closed ? "\\leq" : "<"} ${n}$, and give the solutions as an interval.`,
        right,
        {
          explanation: `${plain(linear(k, "x", -m))} = ${k}(${plain(linear(1, "x", -c))}), so divide by ${k}: |${plain(linear(1, "x", -c))}| ${closed ? "≤" : "<"} ${r}. That is every x within ${r} of ${plain(String(c))}, from ${plain(String(c - r))} to ${plain(String(c + r))}, with the ends ${closed ? "in" : "out"}.`,
          hints: ["Take the coefficient of x out of the bars first.", "Then read it as a distance from the centre."],
          check: intervalCheck(`abs(${k}*x - (${m})) ${closed ? "<=" : "<"} ${n}`),
        },
      );
      return {
        ...item,
        wrong: mistakes(right, [set(c - n, c + n, closed), set(m - n, m + n, closed), set(c - r, c + r, !closed)]),
      };
    },
  }),
  short({
    id: "alg.absolute-inequalities.count",
    concept: "alg.absolute-inequalities",
    slot: "ab-distance",
    seconds: 60,
    make(rng) {
      const k = rng.int(1, 3);
      const m = rng.int(-9, 9);
      const n = rng.int(2, 9);
      const closed = rng.int(0, 1) === 1;
      const count = INTEGERS.filter((x) => (closed ? Math.abs(k * x - m) <= n : Math.abs(k * x - m) < n)).length;
      const lo = plain(String(Math.round(((m - n) / k) * 100) / 100));
      const hi = plain(String(Math.round(((m + n) / k) * 100) / 100));
      const sign = closed ? "≤" : "<";
      const moves = [
        m > 0 ? `add ${m} to all three parts` : m < 0 ? `take ${-m} from all three parts` : "",
        k > 1 ? `divide all three by ${k}` : "",
      ]
        .filter(Boolean)
        .join(", then ");
      return number(`How many integers $x$ satisfy $|${linear(k, "x", -m)}| ${closed ? "\\leq" : "<"} ${n}$?`, count, {
        explanation: `Without the bars, ${plain(String(-n))} ${sign} ${plain(linear(k, "x", -m))} ${sign} ${n}${moves ? `; ${moves}` : ""}: ${lo} ${sign} x ${sign} ${hi}. That holds ${counted(count, "integer")}.`,
        hints: ["Write it as one inequality with three parts.", "Are the ends included?"],
        check: `len([x for x in range(-100, 101) if abs(${k}*x - (${m})) ${closed ? "<=" : "<"} ${n}])`,
      });
    },
  }),
];

export const generators = generated(templates);

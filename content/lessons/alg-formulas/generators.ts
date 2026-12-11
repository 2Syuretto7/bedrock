import "server-only";
import { mistakes, nonZero, plain } from "@/content/algebra";
import { expression, linear, number, quick, short } from "@/content/make";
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

/**
 * Shifts c for a bottom x + c that is never 0 where the bank's checks put
 * x: at 2, −1, 0.5, 7 and −4.
 */
const SHIFTS = [-6, -5, -3, -1, 2, 3, 5, 6];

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
  // Algebraic fractions.
  quick({
    id: "alg.algebraic-fractions.cancel",
    concept: "alg.algebraic-fractions",
    slot: "af-simplify",
    seconds: 45,
    make(rng) {
      const k = rng.int(2, 9);
      const c = rng.pick(SHIFTS);
      const shift = linear(1, "x", c);
      const right = `\\frac{${k}}{x}`;
      const cx = `${Math.abs(c) === 1 ? "" : Math.abs(c)}x`;
      const item = expression(`Simplify $\\frac{${linear(k, "x", k * c)}}{x^2 ${c < 0 ? "-" : "+"} ${cx}}$.`, right, {
        explanation: `Factorise the top and the bottom: ${plain(linear(k, "x", k * c))} = ${k}(${plain(shift)}) and x² ${c < 0 ? "−" : "+"} ${cx} = x(${plain(shift)}). The factor ${plain(shift)} cancels, leaving ${k} over x, for every x except 0 and ${plain(String(-c))}.`,
        hints: ["Take out the highest common factor of the top, then of the bottom.", "Cancel the bracket they share."],
        check: `(${k}*x + ${k * c})/(x**2 + ${c}*x)`,
      });
      return {
        ...item,
        wrong: mistakes(right, [`\\frac{${k}}{x^2}`, `\\frac{${k}}{${shift}}`, `${k}x`]),
      };
    },
  }),
  quick({
    id: "alg.algebraic-fractions.add",
    concept: "alg.algebraic-fractions",
    slot: "af-combine",
    seconds: 55,
    make(rng) {
      const a = rng.int(1, 6);
      let b = rng.int(1, 6);
      while (b === a) b = rng.int(1, 6);
      const c = rng.pick(SHIFTS);
      const shift = linear(1, "x", c);
      const right = `\\frac{${linear(a + b, "x", a * c)}}{x(${shift})}`;
      const item = expression(`Write $\\frac{${a}}{x} + \\frac{${b}}{${shift}}$ as one fraction.`, right, {
        explanation: `Over the common denominator x(${plain(shift)}), the tops are ${a}(${plain(shift)}) and ${b}x. Added, they make ${plain(linear(a + b, "x", a * c))}.`,
        hints: [
          "What is the simplest bottom both fractions can be written over?",
          "Multiply each top by what its bottom was multiplied by.",
        ],
        check: `${a}/x + ${b}/(x + ${c})`,
      });
      return {
        ...item,
        wrong: mistakes(right, [
          `\\frac{${a + b}}{${linear(2, "x", c)}}`,
          `\\frac{${a + b}}{x(${shift})}`,
          `\\frac{${linear(a + b, "x", b * c)}}{x(${shift})}`,
        ]),
      };
    },
  }),
  quick({
    id: "alg.algebraic-fractions.solve",
    concept: "alg.algebraic-fractions",
    slot: "af-solve",
    seconds: 55,
    make(rng) {
      const s = nonZero(rng, -6, 9);
      const d1 = rng.int(1, 6);
      let d2 = rng.int(1, 6);
      while (d2 === d1) d2 = rng.int(1, 6);
      const k = rng.int(1, 2);
      const [a, b, p, q] = [k * d1, k * d2, d1 - s, d2 - s];
      const bottom = (m: number) => linear(1, "x", m);
      const item = number(`Solve $\\frac{${a}}{${bottom(p)}} = \\frac{${b}}{${bottom(q)}}$.`, s, {
        explanation: `Multiply both sides by (${plain(bottom(p))})(${plain(bottom(q))}): ${a}(${plain(bottom(q))}) = ${b}(${plain(bottom(p))}). Expanding and gathering the x terms gives x = ${plain(String(s))}, which leaves neither bottom 0: both sides are then ${k}.`,
        hints: ["Multiply both sides by both bottoms.", "Expand each bracket fully, then gather the x terms."],
        check: `next(x for x in range(-60, 61) if x not in (${-p}, ${-q}) and __import__('fractions').Fraction(${a}, x + (${p})) == __import__('fractions').Fraction(${b}, x + (${q})))`,
      });
      return { ...item, wrong: mistakes(String(s), [String(-s), String(s + 1), String(s - 1)]) };
    },
  }),
  short({
    id: "alg.algebraic-fractions.subtract",
    concept: "alg.algebraic-fractions",
    slot: "af-combine",
    seconds: 105,
    make(rng) {
      const a = rng.int(2, 7);
      let b = rng.int(1, 6);
      while (b === a) b = rng.int(1, 6);
      const p = rng.pick(SHIFTS);
      let q = rng.pick(SHIFTS);
      while (q === p) q = rng.pick(SHIFTS);
      const [bp, bq] = [linear(1, "x", p), linear(1, "x", q)];
      const top = linear(a - b, "x", a * q - b * p);
      return expression(
        `Write $\\frac{${a}}{${bp}} - \\frac{${b}}{${bq}}$ as a single fraction.`,
        `\\frac{${top}}{(${bp})(${bq})}`,
        {
          explanation: `Over the common denominator (${plain(bp)})(${plain(bq)}), the tops are ${a}(${plain(bq)}) and ${b}(${plain(bp)}). Take the whole of the second away: ${plain(top)}.`,
          hints: [
            "Write both fractions over the product of the two bottoms.",
            "Put the second top in a bracket before taking it away.",
          ],
          check: `${a}/(x + ${p}) - ${b}/(x + ${q})`,
        },
      );
    },
  }),
];

export const generators = generated(templates);

import "server-only";
import { mistakes, nonZero, plain, tex, texSpaced } from "@/content/algebra";
import { expression, number, quick, short } from "@/content/make";
import { commas, gcd, lcm } from "@/content/shared";
import { generated, type Generator } from "@/engine/learn/items";

const LETTERS = ["x", "y", "t", "n", "a"] as const;

/** A number as a short decimal, for named mistakes that need not be whole. */
const brief = (v: number) => String(Math.round(v * 100) / 100);

/** A fraction in lowest terms for LaTeX, or a whole number. */
function fraction(p: number, q: number): string {
  if (q < 0) [p, q] = [-p, -q];
  const g = gcd(Math.abs(p), q);
  [p, q] = [p / g, q / g];
  if (q === 1) return String(p);
  return p < 0 ? `-\\frac{${-p}}{${q}}` : `\\frac{${p}}{${q}}`;
}

const templates: Generator[] = [
  // Solving linear equations.
  quick({
    id: "alg.linear-equations.two-step",
    concept: "alg.linear-equations",
    slot: "eq-undo",
    difficulty: -0.5,
    seconds: 40,
    make(rng) {
      const x = rng.pick(LETTERS);
      const a = rng.int(2, 9);
      const b = nonZero(rng, -20, 20);
      const v = rng.int(-6, 12);
      const c = a * v + b;
      const item = number(
        `Solve $${texSpaced([
          [a, x],
          [b, ""],
        ])} = ${c}$. What is $${x}$?`,
        v,
        {
          explanation: `${b > 0 ? `Take ${b} from` : `Add ${-b} to`} both sides: ${a}${x} = ${plain(String(c - b))}. Divide both sides by ${a}: ${x} = ${plain(String(v))}.`,
          hints: [`Undo the ${b > 0 ? `+ ${b}` : `− ${-b}`} first.`, `Then divide both sides by ${a}.`],
          check: `((${c}) - (${b}))/${a}`,
        },
      );
      return { ...item, wrong: mistakes(String(v), [brief((c + b) / a), String(c - b), brief(c / a - b), String(-v)]) };
    },
  }),
  quick({
    id: "alg.linear-equations.both-sides",
    concept: "alg.linear-equations",
    slot: "eq-both",
    seconds: 50,
    make(rng) {
      const x = rng.pick(LETTERS);
      const c = rng.int(1, 6);
      const a = c + rng.int(1, 5);
      const v = rng.int(-5, 10);
      const b = nonZero(rng, -15, 15);
      const d = (a - c) * v + b;
      const item = number(
        `Solve $${texSpaced([
          [a, x],
          [b, ""],
        ])} = ${texSpaced([
          [c, x],
          [d, ""],
        ])}$. What is $${x}$?`,
        v,
        {
          explanation: `Take ${c === 1 ? x : `${c}${x}`} from both sides: ${plain(
            texSpaced([
              [a - c, x],
              [b, ""],
            ]),
          )} = ${plain(String(d))}. Then ${a - c === 1 ? `${x} = ${plain(String(d - b))}` : `${a - c}${x} = ${plain(String(d - b))}, so ${x} = ${plain(String(v))}`}.`,
          hints: [
            `Take ${c === 1 ? x : `${c}${x}`} from both sides, so ${x} is on one side only.`,
            "Then solve as a two-step equation.",
          ],
          check: `((${d}) - (${b}))/(${a} - ${c})`,
        },
      );
      return {
        ...item,
        wrong: mistakes(String(v), [brief((d - b) / (a + c)), brief((d + b) / (a - c)), String(d - b), String(-v)]),
      };
    },
  }),
  short({
    id: "alg.linear-equations.brackets",
    seconds: 105,
    concept: "alg.linear-equations",
    slot: "eq-brackets",
    make(rng) {
      const x = rng.pick(LETTERS);
      const p = rng.int(2, 6);
      let r = rng.int(1, 5);
      while (r === p) r = rng.int(1, 5);
      let q = nonZero(rng, -6, 6);
      let s = nonZero(rng, -6, 6);
      while (r * s - p * q === 0 || q === s) [q, s] = [nonZero(rng, -6, 6), nonZero(rng, -6, 6)];
      const numerator = r * s - p * q;
      const denominator = p - r;
      const answer = fraction(numerator, denominator);
      const right =
        r === 1
          ? `(${texSpaced([
              [1, x],
              [s, ""],
            ])})`
          : `${r}(${texSpaced([
              [1, x],
              [s, ""],
            ])})`;
      return expression(
        `Solve $${p}(${texSpaced([
          [1, x],
          [q, ""],
        ])}) = ${right}$. Give $${x}$ exactly, as an integer or a fraction.`,
        answer,
        {
          explanation: `Expand: ${plain(
            texSpaced([
              [p, x],
              [p * q, ""],
            ]),
          )} = ${plain(
            texSpaced([
              [r, x],
              [r * s, ""],
            ]),
          )}. Gather the ${x} terms on one side and the numbers on the other: ${plain(tex([[p - r, x]]))} = ${plain(String(numerator))}, so ${x} = ${plain(String(numerator))} ÷ ${plain(String(denominator))}.`,
          hints: ["Expand both brackets first.", "The answer need not be a whole number."],
          check: `__import__("fractions").Fraction(${numerator}, ${denominator})`,
          form: "number",
        },
      );
    },
  }),
  short({
    id: "alg.linear-equations.fractions",
    seconds: 75,
    concept: "alg.linear-equations",
    slot: "eq-fractions",
    make(rng) {
      const x = rng.pick(LETTERS);
      let [p, q] = [rng.int(2, 6), rng.int(2, 6)];
      while (p === q) [p, q] = [rng.int(2, 6), rng.int(2, 6)];
      const m = lcm(p, q);
      const v = m * rng.int(1, 5);
      const minus = rng.next() < 0.3 && p < q;
      const total = minus ? v / p - v / q : v / p + v / q;
      return number(
        `Solve $\\frac{${x}}{${p}} ${minus ? "-" : "+"} \\frac{${x}}{${q}} = ${total}$. What is $${x}$?`,
        v,
        {
          explanation: `Multiply both sides by ${m}, the lowest common multiple of ${p} and ${q}: ${plain(
            texSpaced([
              [m / p, x],
              [minus ? -m / q : m / q, x],
            ]),
          )} = ${total * m}. So ${plain(tex([[minus ? m / p - m / q : m / p + m / q, x]]))} = ${total * m}, and ${x} = ${v}.`,
          hints: [
            `Multiply every term by a number both ${p} and ${q} divide.`,
            "The right-hand side is multiplied too.",
          ],
          check: `${total}*${p}*${q}/(${minus ? `${q} - ${p}` : `${q} + ${p}`})`,
        },
      );
    },
  }),

  // Forming equations.
  quick({
    id: "alg.forming-equations.consecutive",
    concept: "alg.forming-equations",
    slot: "fe-numbers",
    seconds: 55,
    make(rng) {
      const k = rng.int(3, 5);
      const step = rng.pick([1, 2]);
      const kind =
        step === 1
          ? "consecutive whole numbers"
          : rng.next() < 0.5
            ? "consecutive even numbers"
            : "consecutive odd numbers";
      let first = rng.int(5, 60);
      if (step === 2) first = kind.includes("even") ? first * 2 : first * 2 + 1;
      const numbers = Array.from({ length: k }, (_, i) => first + i * step);
      const total = numbers.reduce((s, n) => s + n, 0);
      const largest = rng.next() < 0.5;
      const answer = largest ? numbers.at(-1)! : first;
      const item = number(
        `${["Three", "Four", "Five"][k - 3]} ${kind} add up to ${total}. What is the ${largest ? "largest" : "smallest"} of them?`,
        answer,
        {
          explanation: `Let the smallest be n. The numbers are ${numbers.map((_, i) => (i === 0 ? "n" : `n + ${i * step}`)).join(", ")}, adding to ${k}n + ${total - k * first} = ${total}. So ${k}n = ${k * first} and n = ${first}: the numbers are ${numbers.join(", ")}.`,
          hints: [
            "Call the smallest n and write the others in terms of it.",
            `Does the question ask for the smallest or the largest?`,
          ],
          check: `(${total} - ${total - k * first})//${k}${largest ? ` + ${(k - 1) * step}` : ""}`,
        },
      );
      return {
        ...item,
        wrong: mistakes(String(answer), [
          String(largest ? first : numbers.at(-1)),
          String(numbers[1]),
          String(Math.round(total / k)),
          String(answer + step),
        ]),
      };
    },
  }),
  quick({
    id: "alg.forming-equations.perimeter",
    concept: "alg.forming-equations",
    slot: "fe-shapes",
    seconds: 55,
    make(rng) {
      const w = rng.int(3, 20);
      const d = rng.int(2, 9);
      const longer = rng.next() < 0.5;
      const l = longer ? w + d : w * 2;
      const perimeter = 2 * (w + l);
      const unit = rng.pick(["cm", "m"]);
      const ask = rng.next() < 0.5 ? "wide" : "long";
      const answer = ask === "wide" ? w : l;
      const item = number(
        `A rectangle is ${longer ? `${d} ${unit} longer than it is wide` : "twice as long as it is wide"}, and its perimeter is ${perimeter} ${unit}. How ${ask} is it, in ${unit === "cm" ? "centimetres" : "metres"}?`,
        answer,
        {
          explanation: `Let the width be w. The length is ${longer ? `w + ${d}` : "2w"}, so the perimeter is ${longer ? `2w + 2(w + ${d}) = 4w + ${2 * d}` : "2w + 2(2w) = 6w"} = ${perimeter}. So w = ${w}${ask === "long" ? `, and the length is ${l}` : ""}.`,
          hints: ["Write the length in terms of the width.", "The perimeter goes round all four sides."],
          check: longer
            ? `(${perimeter} - ${2 * d})//4${ask === "long" ? ` + ${d}` : ""}`
            : `${perimeter}//6${ask === "long" ? " * 2" : ""}`,
        },
      );
      return {
        ...item,
        wrong: mistakes(String(answer), [
          String(ask === "wide" ? l : w),
          String(perimeter / 4),
          String(perimeter / 2 - answer),
          String(answer + 1),
        ]),
      };
    },
  }),
  short({
    id: "alg.forming-equations.ages",
    seconds: 75,
    concept: "alg.forming-equations",
    slot: "fe-numbers",
    make(rng) {
      const [older, younger, pronoun] = rng.pick([
        ["Ravi", "Meera", "he"],
        ["A mother", "her son", "she"],
        ["Kavya", "her niece", "she"],
        ["A father", "his daughter", "he"],
      ]);
      const k = rng.int(3, 6);
      // The older one is b(2k − 2) when the years have passed: keep that at 80 or under.
      const b = rng.int(3, Math.min(12, Math.floor(80 / (2 * k - 2))));
      const t = b * (k - 2);
      const them = older.startsWith("A ") ? older.toLowerCase() : older;
      return number(
        `${older} is ${k} times as old as ${younger}. In ${t} years ${pronoun} will be twice as old as ${younger} will be then. How old is ${younger} now?`,
        b,
        {
          explanation: `Let ${younger} be b years old now, so ${them} is ${k}b. In ${t} years they will be b + ${t} and ${k}b + ${t}, and ${k}b + ${t} = 2(b + ${t}) = 2b + ${2 * t}. Taking 2b and ${t} from both sides, ${k - 2 === 1 ? "b" : `${k - 2}b`} = ${t}, so b = ${b}.`,
          hints: [
            "Write both ages now, then both ages after the years have passed.",
            "Twice as old: one age equals 2 times the other, both at the later time.",
          ],
          check: `${t}//(${k} - 2)`,
        },
      );
    },
  }),
  short({
    id: "alg.forming-equations.sharing",
    seconds: 75,
    concept: "alg.forming-equations",
    slot: "fe-numbers",
    make(rng) {
      const [p, q, r] = rng.shuffle(["Asha", "Ben", "Chitra", "Dev"]).slice(0, 3);
      const base = rng.int(2, 30) * 10;
      const times = rng.int(2, 4);
      const extra = rng.int(1, 9) * 10;
      const total = base + times * base + base + extra;
      const ask = rng.pick([p, q, r]);
      const answer = ask === p ? base : ask === q ? times * base : base + extra;
      return number(
        `₹${commas(total)} is shared between ${p}, ${q} and ${r}. ${q} gets ${times} times as much as ${p}, and ${r} gets ₹${extra} more than ${p}. How many rupees does ${ask} get?`,
        answer,
        {
          explanation: `Let ${p} get x rupees. Then ${q} gets ${times}x and ${r} gets x + ${extra}, so ${times + 2}x + ${extra} = ${total}. That gives ${times + 2}x = ${total - extra} and x = ${base}, so ${p} gets ${base}, ${q} ${times * base} and ${r} ${base + extra}.`,
          hints: [`Let the amount ${p} gets be x.`, "The three shares add up to the whole amount."],
          check:
            ask === p
              ? `(${total} - ${extra})//${times + 2}`
              : ask === q
                ? `${times}*(${total} - ${extra})//${times + 2}`
                : `(${total} - ${extra})//${times + 2} + ${extra}`,
        },
      );
    },
  }),
];

export const generators = generated(templates);

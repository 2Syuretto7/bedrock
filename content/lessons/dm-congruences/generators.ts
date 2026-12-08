import "server-only";
import { mistakes } from "@/content/algebra";
import { number, quick, short } from "@/content/make";
import { generated, type Generator } from "@/engine/learn/items";
import { extendedEuclid, inverseMod } from "@/lib/viz/discrete";

const gcd = (a: number, b: number): number => (b === 0 ? Math.abs(a) : gcd(b, a % b));
const mod = (a: number, n: number) => ((a % n) + n) % n;
/** A number as it is written in an explanation, with a true minus sign. */
const signed = (n: number) => (n < 0 ? `−${-n}` : String(n));

/** a to the power e modulo n, by repeated multiplication with reduction, as pow(a, e, n) works. */
const powMod = (a: number, e: number, n: number) => {
  let result = 1 % n;
  for (let i = 0; i < e; i++) result = (result * a) % n;
  return result;
};

/** Pairs of coprime moduli for two congruences at once. */
const MODULI: [number, number][] = [
  [3, 5],
  [4, 7],
  [5, 7],
  [3, 8],
  [5, 9],
  [7, 9],
  [4, 9],
  [3, 7],
  [5, 8],
  [7, 11],
];

const SUPERSCRIPT = "⁰¹²³⁴⁵⁶⁷⁸⁹";
const sup = (n: number) => [...String(n)].map((d) => SUPERSCRIPT[Number(d)]).join("");

/** Why a^e mod n is what it is: the powers modulo n, where they start to repeat, and where e falls in the cycle. */
function powerCycle(a: number, e: number, n: number): string {
  const seen = new Map<number, number>();
  const powers: number[] = [];
  let value = a % n;
  for (let i = 1; !seen.has(value); i++) {
    seen.set(value, i);
    powers.push(value);
    value = (value * a) % n;
  }
  const start = seen.get(value) as number;
  const length = powers.length + 1 - start;
  const at = start + ((((e - start) % length) + length) % length);
  const listed = powers.map((p, i) => `${a}${sup(i + 1)} ≡ ${p}`).join(", ");
  const from =
    start === 1 ? `and then they repeat every ${length}` : `and from ${a}${sup(start)} on they repeat every ${length}`;
  return `Modulo ${n}: ${listed}, ${from}. ${e} − ${start} = ${Math.floor((e - start) / length)} × ${length} + ${(e - start) % length}, so ${a}${sup(e)} ≡ ${a}${sup(at)} ≡ ${powMod(a, e, n)} (mod ${n}).`;
}

const templates: Generator[] = [
  // Bézout's identity.
  quick({
    id: "dm.bezout.smallest",
    concept: "dm.bezout",
    slot: "bz-combos",
    seconds: 45,
    make(rng) {
      let g = 0;
      let p = 0;
      let q = 0;
      do {
        g = rng.int(1, 12);
        p = rng.int(2, 9);
        q = rng.int(2, 9);
      } while (gcd(p, q) !== 1 || (g * p === 84 && g * q === 30) || (g === 6 && p * q === 6));
      const [a, b] = [g * p, g * q];
      const { s, t } = extendedEuclid(a, b);
      const item = number(
        `What is the smallest positive number of the form $${a}x + ${b}y$, with $x$ and $y$ integers?`,
        g,
        {
          check: `min(${a} * x + ${b} * y for x in range(-20, 21) for y in range(-20, 21) if ${a} * x + ${b} * y > 0)`,
          explanation: `The smallest positive combination of ${a} and ${b} is their greatest common divisor, ${g}: ${g} = ${a} × (${signed(s)}) + ${b} × (${signed(t)}).`,
          hints: [
            `Every combination of ${a} and ${b} is a multiple of a certain number.`,
            "Bézout says that number is itself a combination.",
          ],
        },
      );
      return {
        ...item,
        wrong: mistakes(String(g), [g === 1 ? String(Math.abs(a - b)) : "1", String(Math.min(a, b)), String(2 * g)]),
      };
    },
  }),
  quick({
    id: "dm.bezout.partner",
    concept: "dm.bezout",
    slot: "bz-combos",
    seconds: 50,
    make(rng) {
      let a = 0;
      let b = 0;
      do {
        a = rng.int(5, 30);
        b = rng.int(3, 19);
      } while (gcd(a, b) !== 1 || a === b || (a === 17 && b === 5));
      const { s, t } = extendedEuclid(a, b);
      const k = rng.int(-1, 1);
      const x = s + k * b;
      const y = t - k * a;
      const item = number(`$1 = ${a}x + ${b}y$ with $x = ${x}$. What is $y$?`, y, {
        check: `(1 - ${a} * (${x})) // ${b}`,
        explanation: `${a} × (${signed(x)}) = ${signed(a * x)}, so ${b}y = 1 − (${signed(a * x)}) = ${signed(1 - a * x)}, and y = ${signed(y)}.`,
        hints: [`Work out ${a}x first.`, `Then ${b}y is what is left to make 1.`],
      });
      return { ...item, wrong: mistakes(String(y), [String(-y), String(y + 1), String(y - 1)]) };
    },
  }),
  short({
    id: "dm.bezout.coefficients",
    concept: "dm.bezout",
    slot: "bz-combos",
    seconds: 120,
    make(rng) {
      let a = 0;
      let b = 0;
      do {
        a = rng.int(20, 70);
        b = rng.int(11, 45);
      } while (a <= b || b / gcd(a, b) < 3 || (a === 31 && b === 22));
      const g = gcd(a, b);
      const step = b / g;
      const { s, t } = extendedEuclid(a, b);
      const x = mod(s, step);
      const y = (g - a * x) / b;
      const k = (x - s) / step;
      const moved =
        k === 0
          ? `x = ${x} is already in the range asked for`
          : `adding ${k === 1 ? step : `${k} × ${step}`} to x and taking ${k === 1 ? a / g : `${k} × ${a / g}`} from y keeps the combination equal to ${g}, and brings x into the range asked for: x = ${x}`;
      return number(`Find integers with $${g} = ${a}x + ${b}y$ and $0 < x < ${step}$. What is $y$?`, y, {
        check: `next((${g} - ${a} * x) // ${b} for x in range(1, ${step}) if (${g} - ${a} * x) % ${b} == 0)`,
        explanation: `gcd(${a}, ${b}) = ${g}, and the extended algorithm gives ${g} = ${a} × (${signed(s)}) + ${b} × (${signed(t)}). Then ${moved}, so y = ${signed(y)}. Any other solution moves x by a multiple of ${step}.`,
        hints: [
          `Run Euclid's algorithm on ${a} and ${b}, keeping each remainder as a combination.`,
          `Or look for the x from 1 to ${step - 1} that makes ${g} − ${a}x a multiple of ${b}.`,
        ],
      });
    },
  }),
  short({
    id: "dm.bezout.lemma",
    concept: "dm.bezout",
    slot: "bz-lemma",
    seconds: 75,
    make(rng) {
      let n = 0;
      let k = 0;
      do {
        n = rng.int(6, 30);
        k = rng.int(2, 30);
      } while (gcd(n, k) === 1 || gcd(n, k) === n || (n === 10 && k === 6));
      const top = rng.int(3, 10) * 10;
      const d = gcd(n, k);
      const value = Math.floor(top / (n / d));
      return number(`For how many whole numbers $m$ from 1 to ${top} does ${n} divide $${k}m$?`, value, {
        check: `sum(1 for m in range(1, ${top + 1}) if ${k} * m % ${n} == 0)`,
        explanation: `${n} divides ${k}m exactly when ${n / d} divides ${k / d}m, dividing both by gcd(${n}, ${k}) = ${d}. As ${n / d} and ${k / d} are coprime, Euclid's lemma says that is exactly when ${n / d} divides m, which ${value} of the numbers from 1 to ${top} do.`,
        hints: [`Take out the common factor of ${n} and ${k} first.`, "Then use Euclid's lemma."],
      });
    },
  }),

  // Congruences.
  quick({
    id: "dm.congruences.power",
    concept: "dm.congruences",
    slot: "cg-arith",
    seconds: 55,
    make(rng) {
      let a = 0;
      let n = 0;
      do {
        a = rng.int(2, 12);
        n = rng.int(3, 13);
      } while (a % n === 0 || (a === 3 && n === 7) || (a === 2 && n === 7));
      const e = rng.int(20, 120);
      const value = powMod(a, e, n);
      const item = number(`What is the remainder when $${a}^{${e}}$ is divided by ${n}?`, value, {
        check: `pow(${a}, ${e}, ${n})`,
        explanation: powerCycle(a, e, n),
        hints: [
          `Work out ${a}, ${a}², ${a}³, … modulo ${n} until they repeat.`,
          `Then find where ${e} falls in the cycle.`,
        ],
      });
      return {
        ...item,
        wrong: mistakes(String(value), [
          String(powMod(a, e % n, n)),
          String(powMod(a, e - 1, n)),
          String((value + 1) % n),
          String(a % n),
        ]),
      };
    },
  }),
  quick({
    id: "dm.congruences.inverse",
    concept: "dm.congruences",
    slot: "cg-inverse",
    seconds: 55,
    make(rng) {
      let a = 0;
      let n = 0;
      do {
        n = rng.int(7, 31);
        a = rng.int(2, n - 1);
      } while (gcd(a, n) !== 1 || (a === 5 && n === 17));
      const value = inverseMod(a, n) as number;
      const item = number(`What is the inverse of ${a} modulo ${n}, as a number from 1 to ${n - 1}?`, value, {
        check: `pow(${a}, -1, ${n})`,
        explanation: `${a} × ${value} = ${a * value} = ${Math.floor((a * value) / n)} × ${n} + 1, so ${a} × ${value} ≡ 1 (mod ${n}).`,
        hints: [
          `Look for a multiple of ${a} that is one more than a multiple of ${n}.`,
          "Or run the extended algorithm.",
        ],
      });
      return { ...item, wrong: mistakes(String(value), [String(n - value), String(a), String(mod(value + 1, n))]) };
    },
  }),
  short({
    id: "dm.congruences.solutions",
    concept: "dm.congruences",
    slot: "cg-inverse",
    seconds: 90,
    make(rng) {
      const asked = rng.pick(["count", "smallest"] as const);
      let a = 0;
      let b = 0;
      let n = 0;
      const taken = ["6 4 9", "15 35 100", "3 5 8", "4 6 10"];
      do {
        n = rng.int(8, 40);
        a = rng.int(2, n - 1);
        b = rng.int(1, n - 1);
      } while (taken.includes(`${a} ${b} ${n}`) || (asked === "smallest" && b % gcd(a, n) !== 0));
      const solutions = Array.from({ length: n }, (_, x) => x).filter((x) => (a * x) % n === b);
      const d = gcd(a, n);
      const congruence = `$${a}x \\equiv ${b} \\pmod{${n}}$`;
      if (asked === "count")
        return number(`How many whole numbers $x$ from 0 to ${n - 1} satisfy ${congruence}?`, solutions.length, {
          check: `sum(1 for x in range(${n}) if ${a} * x % ${n} == ${b})`,
          explanation:
            b % d === 0
              ? `gcd(${a}, ${n}) = ${d}, which divides ${b}, so ${d === 1 ? `there is exactly one solution modulo ${n}` : `there are ${d} solutions modulo ${n}`}: ${solutions.join(", ")}.`
              : `gcd(${a}, ${n}) = ${d}, which does not divide ${b}, so there are none: ${a}x − ${b} is never a multiple of ${n}.`,
          hints: [`Work out d = gcd(${a}, ${n}).`, `Does d divide ${b}? Then how many solutions are there?`],
        });
      return number(`What is the smallest whole number $x \\ge 0$ with ${congruence}?`, solutions[0], {
        check: `next(x for x in range(${n}) if ${a} * x % ${n} == ${b})`,
        explanation:
          d === 1
            ? `${a} is coprime to ${n}, with inverse ${inverseMod(a, n)}, so x ≡ ${inverseMod(a, n)} × ${b} ≡ ${solutions[0]} (mod ${n}).`
            : `gcd(${a}, ${n}) = ${d} divides ${b}, so divide through: ${a / d}x ≡ ${b / d} (mod ${n / d}), which gives x ≡ ${solutions[0]} (mod ${n / d}). The smallest is ${solutions[0]}.`,
        hints: [
          `Work out gcd(${a}, ${n}) first.`,
          d === 1 ? `Multiply both sides by the inverse of ${a}.` : "Divide all three numbers by it.",
        ],
      });
    },
  }),
  short({
    id: "dm.congruences.system",
    concept: "dm.congruences",
    slot: "cg-inverse",
    seconds: 120,
    make(rng) {
      const [m, n] = rng.pick(MODULI);
      const r = rng.int(0, m - 1);
      const s = rng.int(0, n - 1);
      const top = m * n;
      const value = Array.from({ length: top }, (_, i) => i + 1).find((x) => x % m === r && x % n === s) as number;
      const k = mod((s - r) * (inverseMod(m, n) as number), n);
      return number(
        `What is the smallest positive $x$ with $x \\equiv ${r} \\pmod{${m}}$ and $x \\equiv ${s} \\pmod{${n}}$?`,
        value,
        {
          check: `next(x for x in range(1, ${top + 1}) if x % ${m} == ${r} and x % ${n} == ${s})`,
          explanation: `Write x = ${r} + ${m}k. Then ${r} + ${m}k ≡ ${s} (mod ${n}) gives k ≡ ${k} (mod ${n}), so x ≡ ${r + m * k} (mod ${top}), and the smallest positive is ${value}.`,
          hints: [
            `Write the numbers that satisfy the first congruence as ${r} + ${m}k.`,
            `Put that into the second, and solve for k modulo ${n}.`,
          ],
        },
      );
    },
  }),
];

export const generators = generated(templates);

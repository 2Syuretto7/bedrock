import "server-only";
import { mistakes } from "@/content/algebra";
import { number, quick, short } from "@/content/make";
import { generated, type Generator } from "@/engine/learn/items";
import { extendedEuclid } from "@/lib/viz/discrete";

const gcd = (a: number, b: number): number => (b === 0 ? Math.abs(a) : gcd(b, a % b));
const mod = (a: number, n: number) => ((a % n) + n) % n;
/** A number as it is written in an explanation, with a true minus sign. */
const signed = (n: number) => (n < 0 ? `−${-n}` : String(n));

const SUPERSCRIPT = "⁰¹²³⁴⁵⁶⁷⁸⁹";
const sup = (n: number) => [...String(n)].map((d) => SUPERSCRIPT[Number(d)]).join("");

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

  // Euclid's lemma and unique factorisation.
  short({
    id: "dm.bezout.lemma",
    concept: "dm.euclid-lemma",
    slot: "el-factor",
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
  quick({
    id: "dm.euclid-lemma.divisors",
    concept: "dm.euclid-lemma",
    slot: "el-factor",
    seconds: 45,
    make(rng) {
      const primes = rng
        .shuffle([2, 3, 5, 7, 11])
        .slice(0, rng.int(2, 3))
        .sort((a, b) => a - b);
      const powers = primes.map(() => rng.int(1, 3));
      const n = primes.reduce((p, q, i) => p * q ** powers[i], 1);
      const value = powers.reduce((p, e) => p * (e + 1), 1);
      const factored = primes.map((p, i) => (powers[i] === 1 ? `${p}` : `${p}^{${powers[i]}}`)).join(" \\cdot ");
      const item = number(`How many positive divisors has $${factored}$?`, value, {
        check: `(lambda n: sum(2 - (d * d == n) for d in range(1, __import__('math').isqrt(n) + 1) if n % d == 0))(${n})`,
        explanation: `A divisor picks a power of each prime from 0 up to its power in the number, and by unique factorisation each choice gives a different divisor: ${powers.map((e) => e + 1).join(" × ")} = ${value}.`,
        hints: [
          "A divisor is a product of the same primes, each to a power no higher.",
          "How many choices of power for each prime?",
        ],
      });
      const product = powers.reduce((p, e) => p * e, 1);
      const sum = powers.reduce((p, e) => p + e + 1, 0);
      return {
        ...item,
        wrong: mistakes(String(value), [String(product), String(sum), String(value + 1), String(value - 1)]),
      };
    },
  }),
  quick({
    id: "dm.euclid-lemma.gcd-lcm",
    concept: "dm.euclid-lemma",
    slot: "el-factor",
    seconds: 50,
    make(rng) {
      const primes = [2, 3, 5, 7];
      const e = primes.map(() => rng.int(0, 3));
      const f = primes.map(() => rng.int(0, 3));
      if (e.every((x) => x === 0)) e[0] = 1;
      if (f.every((x) => x === 0)) f[1] = 1;
      const tex = (powers: number[]) =>
        primes
          .map((p, i) => (powers[i] === 0 ? "" : powers[i] === 1 ? `${p}` : `${p}^{${powers[i]}}`))
          .filter(Boolean)
          .join(" \\cdot ");
      const plain = (powers: number[]) =>
        primes
          .map((p, i) => (powers[i] === 0 ? "" : powers[i] === 1 ? `${p}` : `${p}${sup(powers[i])}`))
          .filter(Boolean)
          .join(" · ") || "1";
      const value = (powers: number[]) => primes.reduce((p, q, i) => p * q ** powers[i], 1);
      const askGcd = rng.int(0, 1) === 1;
      const pick = primes.map((_, i) => (askGcd ? Math.min(e[i], f[i]) : Math.max(e[i], f[i])));
      const other = primes.map((_, i) => (askGcd ? Math.max(e[i], f[i]) : Math.min(e[i], f[i])));
      const [a, b, answer] = [value(e), value(f), value(pick)];
      const item = number(
        `What is the ${askGcd ? "greatest common divisor" : "least common multiple"} of $${tex(e)}$ and $${tex(f)}$?`,
        answer,
        {
          check: `__import__('math').${askGcd ? "gcd" : "lcm"}(${a}, ${b})`,
          explanation: `${askGcd ? "The greatest common divisor takes the smaller" : "The least common multiple takes the larger"} power of each prime: ${plain(pick)}, which is ${answer}.`,
          hints: [
            "Compare the power of each prime in the two numbers.",
            askGcd ? "Take the smaller power each time." : "Take the larger power each time.",
          ],
        },
      );
      return {
        ...item,
        wrong: mistakes(String(answer), [
          String(value(other)),
          String(a * b),
          String(answer * 2),
          String(a),
          String(b),
        ]),
      };
    },
  }),
];

/** Fresh questions for Bézout's identity, made on demand from templates. */
export const generators = generated(templates);

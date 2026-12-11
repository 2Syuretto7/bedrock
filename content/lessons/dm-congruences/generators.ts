import "server-only";
import { mistakes } from "@/content/algebra";
import { number, quick, short } from "@/content/make";
import { generated, type Generator } from "@/engine/learn/items";
import { inverseMod } from "@/lib/viz/discrete";

const gcd = (a: number, b: number): number => (b === 0 ? Math.abs(a) : gcd(b, a % b));
const mod = (a: number, n: number) => ((a % n) + n) % n;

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
    id: "dm.congruences.arith",
    concept: "dm.congruences",
    slot: "cg-arith",
    seconds: 50,
    make(rng) {
      const n = rng.int(6, 13);
      const a = rng.int(23, 199);
      const b = rng.int(23, 199);
      const c = rng.int(11, 99);
      const kind = rng.pick(["sum", "product", "square"] as const);
      const [ra, rb, rc] = [a % n, b % n, c % n];
      const forms = {
        sum: {
          tex: `${a} \\times ${b} + ${c}`,
          py: `${a} * ${b} + ${c}`,
          small: `${ra} × ${rb} + ${rc}`,
          v: ra * rb + rc,
        },
        product: {
          tex: `${a} \\times ${b} \\times ${c}`,
          py: `${a} * ${b} * ${c}`,
          small: `${ra} × ${rb} × ${rc}`,
          v: ra * rb * rc,
        },
        square: { tex: `${a}^2 - ${c}`, py: `${a} ** 2 - ${c}`, small: `${ra}² − ${rc}`, v: ra * ra - rc },
      }[kind];
      const value = mod(forms.v, n);
      const item = number(`What is the remainder when $${forms.tex}$ is divided by ${n}?`, value, {
        check: `(${forms.py}) % ${n}`,
        explanation: `Reduce each number first: ${a} ≡ ${ra}, ${kind === "square" ? "" : `${b} ≡ ${rb}, `}${c} ≡ ${rc} (mod ${n}). Then ${forms.small} = ${forms.v} ≡ ${value}.`,
        hints: [`Replace each number by its remainder on division by ${n}.`, "Congruences add and multiply."],
      });
      return {
        ...item,
        wrong: mistakes(String(value), [
          String(mod(value + 1, n)),
          String(mod(value - 1, n)),
          String(mod(-value, n)),
          String(forms.v % 10),
        ]),
      };
    },
  }),
  short({
    id: "dm.congruences.residues",
    concept: "dm.congruences",
    slot: "cg-arith",
    seconds: 120,
    make(rng) {
      const m = rng.pick([5, 7, 11, 13]);
      const b = rng.int(0, 6);
      const c = rng.int(1, 9);
      const N = rng.int(60, 150);
      const f = (x: number) => x * x + b * x + c;
      const roots = Array.from({ length: m }, (_, r) => r).filter((r) => f(r) % m === 0);
      const counts = roots.map((r) => Array.from({ length: N }, (_, i) => i + 1).filter((x) => x % m === r).length);
      const value = counts.reduce((s, k) => s + k, 0);
      const poly = `n^2${b === 0 ? "" : b === 1 ? " + n" : ` + ${b}n`} + ${c}`;
      return number(`For how many whole numbers $n$ from 1 to ${N} is $${poly}$ divisible by ${m}?`, value, {
        check: `sum(1 for n in range(1, ${N + 1}) if (n * n + ${b} * n + ${c}) % ${m} == 0)`,
        explanation:
          roots.length === 0
            ? `n² + ${b}n + ${c} mod ${m} depends only on n mod ${m}, and trying 0 to ${m - 1} gives no 0, so none.`
            : `n² + ${b}n + ${c} mod ${m} depends only on n mod ${m}; trying 0 to ${m - 1}, it is 0 for n ≡ ${roots.join(" or ")}. From 1 to ${N} those remainders occur ${counts.join(" + ")} = ${value} times.`,
        hints: [
          `The remainder depends only on n mod ${m}.`,
          `Find which remainders work, then count each in 1 to ${N}.`,
        ],
      });
    },
  }),

  // Inverses and solving ax ≡ b.
  quick({
    id: "dm.congruences.inverse",
    concept: "dm.modular-inverses",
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
    concept: "dm.modular-inverses",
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
    concept: "dm.modular-inverses",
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
  quick({
    id: "dm.modular-inverses.solve",
    concept: "dm.modular-inverses",
    slot: "cg-inverse",
    seconds: 50,
    make(rng) {
      let n = 0;
      let a = 0;
      do {
        n = rng.int(7, 23);
        a = rng.int(2, n - 1);
      } while (gcd(a, n) !== 1);
      const b = rng.int(1, n - 1);
      const inverse = inverseMod(a, n)!;
      const value = mod(inverse * b, n);
      const item = number(`Solve $${a}x \\equiv ${b} \\pmod{${n}}$, giving $x$ from 0 to ${n - 1}.`, value, {
        check: `[x for x in range(${n}) if (${a} * x - ${b}) % ${n} == 0][0]`,
        explanation: `gcd(${a}, ${n}) = 1, so ${a} has an inverse modulo ${n}: ${inverse}, as ${a} × ${inverse} = ${a * inverse} ≡ 1. Multiply both sides by it: x ≡ ${inverse} × ${b} = ${inverse * b} ≡ ${value}. Check: ${a} × ${value} = ${a * value} ≡ ${b}.`,
        hints: [`Find the inverse of ${a} modulo ${n}.`, "Multiply both sides by it."],
      });
      return {
        ...item,
        wrong: mistakes(String(value), [
          String(mod(a * b, n)),
          String(inverse),
          String(mod(b - a, n)),
          String(mod(value + 1, n)),
        ]),
      };
    },
  }),

  // Fermat's little theorem.
  quick({
    id: "dm.fermat.reduce",
    concept: "dm.fermat",
    slot: "fe-powers",
    seconds: 50,
    make(rng) {
      const p = rng.pick([5, 7, 11, 13, 17, 19, 23]);
      const a = rng.int(2, p - 1);
      const e = rng.int(100, 5000);
      const r = e % (p - 1);
      const value = powMod(a, r, p);
      const item = number(`What is $${a}^{${e}} \\bmod ${p}$?`, value, {
        check: `pow(${a}, ${e}, ${p})`,
        explanation: `${p} is prime and does not divide ${a}, so ${a}^${p - 1} ≡ 1 (mod ${p}) by Fermat's little theorem. ${e} = ${p - 1} × ${Math.floor(e / (p - 1))} + ${r}, so ${a}^${e} ≡ ${a}^${r} ≡ ${value}.`,
        hints: [
          `Reduce the exponent modulo ${p - 1}.`,
          "Then work out the small power that is left, reducing as you go.",
        ],
      });
      return {
        ...item,
        wrong: mistakes(String(value), [
          String(powMod(a, e % p, p)),
          String(mod(value + 1, p)),
          String(mod(-value, p)),
          "1",
          "0",
        ]),
      };
    },
  }),
  quick({
    id: "dm.fermat.squarings",
    concept: "dm.fermat",
    slot: "fe-powers",
    seconds: 50,
    make(rng) {
      const e = rng.int(50, 5000);
      const bits = e.toString(2);
      const squarings = bits.length - 1;
      const ones = bits.replace(/0/g, "").length;
      const total = rng.int(0, 1) === 1;
      const value = total ? squarings + ones - 1 : squarings;
      const item = number(
        total
          ? `Repeated squaring finds $a^{${e}}$ by squaring $a$ again and again, then multiplying together the powers the binary digits of ${e} pick out. How many multiplications, squarings included, does it take?`
          : `Repeated squaring finds $a^{${e}}$ from $a, a^2, a^4, \\dots$. How many squarings does it need to reach the largest power of $a$ it uses?`,
        value,
        {
          check: total ? `(${e}).bit_length() - 1 + bin(${e}).count('1') - 1` : `(${e}).bit_length() - 1`,
          explanation: `${e} is ${bits} in binary, ${bits.length} digits with ${ones} ones. Reaching a^(2^${squarings}) takes ${squarings} squarings${total ? `, and combining the ${ones} powers the 1s pick out takes ${ones - 1} more multiplications: ${value} in all` : ""}.`,
          hints: [
            `Write ${e} in binary.`,
            "a^(2ᵏ) takes k squarings; each 1 after the first costs one more multiplication.",
          ],
        },
      );
      return {
        ...item,
        wrong: mistakes(String(value), [
          String(bits.length),
          String(ones),
          String(squarings * 2),
          String(value + 1),
          String(value - 1),
        ]),
      };
    },
  }),
  short({
    id: "dm.fermat.order",
    concept: "dm.fermat",
    slot: "fe-powers",
    seconds: 100,
    make(rng) {
      const p = rng.pick([7, 11, 13, 17, 19, 23, 29, 31]);
      const a = rng.int(2, p - 2);
      const powers: number[] = [];
      let v = 1;
      do {
        v = (v * a) % p;
        powers.push(v);
      } while (v !== 1);
      const value = powers.length;
      return number(`What is the smallest $k \\ge 1$ with $${a}^k \\equiv 1 \\pmod{${p}}$?`, value, {
        check: `next(k for k in range(1, ${p}) if pow(${a}, k, ${p}) == 1)`,
        explanation: `The powers of ${a} modulo ${p} run ${powers.join(", ")}, first reaching 1 at k = ${value}. As Fermat's little theorem says ${a}^${p - 1} ≡ 1, the answer divides ${p - 1}, so only the divisors of ${p - 1} need testing.`,
        hints: [`Fermat says k = ${p - 1} works; the smallest k divides it.`, "Test the divisors of p − 1 in turn."],
      });
    },
  }),
];

/** Fresh questions for Congruences, made on demand from templates. */
export const generators = generated(templates);

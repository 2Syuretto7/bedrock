import "server-only";
import { mistakes } from "@/content/algebra";
import { matMul, mPy, mTex, nz, randomMat, s, vText } from "@/content/linear";
import { number, quick, short } from "@/content/make";
import type { Rng } from "@/engine/review/random";
import { generated, type Generator } from "@/engine/learn/items";

const MUL = (a: string, b: string) =>
  `(lambda a, b: [[sum(a[i][k] * b[k][j] for k in range(len(b))) for j in range(len(b[0]))] for i in range(len(a))])(${a}, ${b})`;

const identity = (n: number) => Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => +(i === j)));

/** The identity with −l in row i, column j: the step that takes l times row j from row i. */
function elementary(n: number, i: number, j: number, l: number): number[][] {
  const e = identity(n);
  e[i][j] = -l + 0;
  return e;
}

/** The permutation matrix whose row i is row order[i] of the identity. */
const permutation = (order: number[]) => order.map((k) => order.map((_, c) => +(c === k)));

/** An order of n rows other than the identity's. */
function shuffled(rng: Rng, n: number): number[] {
  for (;;) {
    const order = rng.shuffle(Array.from({ length: n }, (_, i) => i));
    if (order.some((k, i) => k !== i)) return order;
  }
}

const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));

/** The lengths of the cycles of an order: how it moves the rows round. */
function cycles(order: number[]): number[] {
  const seen = new Set<number>();
  const lengths: number[] = [];
  for (let start = 0; start < order.length; start++) {
    if (seen.has(start)) continue;
    let length = 0;
    for (let k = start; !seen.has(k); k = order[k]) {
      seen.add(k);
      length++;
    }
    lengths.push(length);
  }
  return lengths;
}

/** An order of the rows for words: "row 3, row 1, row 2". */
const orderText = (order: number[]) => order.map((k) => `row ${k + 1}`).join(", ");

const templates: Generator[] = [
  // Elementary matrices.
  quick({
    id: "la.elementary-matrices.apply",
    concept: "la.elementary-matrices",
    slot: "em-steps",
    seconds: 55,
    make(rng) {
      for (;;) {
        const n = 3;
        const i = rng.int(0, n - 1);
        const j = rng.int(0, n - 1);
        if (i === j) continue;
        const l = nz(rng, -3, 3);
        const e = elementary(n, i, j, l);
        const a = randomMat(rng, n, n, -4, 5);
        const k = rng.int(0, n - 1);
        const value = a[i][k] - l * a[j][k];
        if (value === a[i][k] + l * a[j][k]) continue;
        const item = number(
          `$E = ${mTex(e)}$ and $A = ${mTex(a)}$. What is the entry in row ${i + 1}, column ${k + 1} of $EA$?`,
          value,
          {
            check: `${MUL(mPy(e), mPy(a))}[${i}][${k}]`,
            explanation: `E is the identity with ${s(-l)} in row ${i + 1}, column ${j + 1}, so EA is A with ${s(l)} × row ${j + 1} taken from row ${i + 1}. The entry is ${s(a[i][k])} − ${s(l)} × ${a[j][k] < 0 ? `(${s(a[j][k])})` : a[j][k]} = ${s(value)}.`,
            hints: [`Which step does E do?`, `Only row ${i + 1} changes.`],
          },
        );
        return {
          ...item,
          wrong: mistakes(
            String(value),
            [a[i][k] + l * a[j][k], a[j][k] - l * a[i][k], a[i][k], value + 1].map(String),
          ),
        };
      }
    },
  }),
  quick({
    id: "la.elementary-matrices.clear",
    concept: "la.elementary-matrices",
    slot: "em-steps",
    seconds: 50,
    make(rng) {
      const pivot = rng.pick([1, 2, 3, -1, -2]);
      const multiplier = nz(rng, -4, 4);
      const i = rng.int(1, 2);
      const a = randomMat(rng, 3, 3, -4, 5);
      a[0][0] = pivot;
      a[i][0] = multiplier * pivot;
      const value = -multiplier;
      const item = number(
        `One elementary matrix $E$ clears the entry in row ${i + 1}, column 1 of $A = ${mTex(a)}$, taking a multiple of row 1 from row ${i + 1}. What is the entry in row ${i + 1}, column 1 of $E$?`,
        value,
        {
          check: `next(x for x in range(-9, 10) if ${MUL(`[[1 if r == c else (x if (r, c) == (${i}, 0) else 0) for c in range(3)] for r in range(3)]`, mPy(a))}[${i}][0] == 0)`,
          explanation: `The multiplier is ${s(a[i][0])} ÷ ${s(pivot)} = ${s(multiplier)}: taking ${s(multiplier)} times row 1 from row ${i + 1} clears the entry. E holds it with a minus sign, ${s(value)}, in row ${i + 1}, column 1.`,
          hints: ["Which multiple of row 1 clears the entry?", "E takes it away, so it holds it with a minus sign."],
        },
      );
      return { ...item, wrong: mistakes(String(value), [multiplier, -a[i][0], a[i][0], value - 1].map(String)) };
    },
  }),
  short({
    id: "la.elementary-matrices.product",
    concept: "la.elementary-matrices",
    slot: "em-steps",
    seconds: 80,
    make(rng) {
      const a = nz(rng, -4, 4);
      const b = nz(rng, -4, 4);
      const e21 = elementary(3, 1, 0, a);
      const e32 = elementary(3, 2, 1, b);
      const later = rng.int(0, 1) === 0;
      const product = later ? matMul(e32, e21) : matMul(e21, e32);
      const value = product[2][0];
      const name = later ? "E_{32}E_{21}" : "E_{21}E_{32}";
      return number(
        `$E_{21}$ takes ${s(a)} times row 1 from row 2, and $E_{32}$ takes ${s(b)} times row 2 from row 3, both 3 by 3. What is the entry in row 3, column 1 of $${name}$?`,
        value,
        {
          check: `${MUL(later ? mPy(e32) : mPy(e21), later ? mPy(e21) : mPy(e32))}[2][0]`,
          explanation: later
            ? `E₃₂E₂₁ does E₂₁ first, then takes ${s(b)} times the new row 2, which already lost ${s(a)} times row 1, from row 3. Its row 3 is (0, ${s(-b)}, 1) times E₂₁: ${s(-b)} × ${vText(e21[1])} + (0, 0, 1) = ${vText(product[2])}, so the entry is ${s(value)}.`
            : `E₂₁E₃₂ does E₃₂ first, when row 2 is still row 2 of the identity, so row 3 only gains ${s(-b)} in column 2. Then E₂₁ changes row 2 alone. Row 3 is ${vText(product[2])}, and the entry is 0.`,
          hints: ["The right-hand factor acts first.", "Follow what happens to row 3 of the identity."],
        },
      );
    },
  }),

  // Permutation matrices.
  quick({
    id: "la.permutation-matrices.apply",
    concept: "la.permutation-matrices",
    slot: "em-swaps",
    seconds: 50,
    make(rng) {
      const n = rng.pick([3, 4]);
      const order = shuffled(rng, n);
      const p = permutation(order);
      const a = randomMat(rng, n, 2, -5, 9);
      const i = rng.int(0, n - 1);
      const k = rng.int(0, 1);
      const value = a[order[i]][k];
      const back = order.indexOf(i);
      const item = number(
        `$P = ${mTex(p)}$ and $A = ${mTex(a)}$. What is the entry in row ${i + 1}, column ${k + 1} of $PA$?`,
        value,
        {
          check: `${MUL(mPy(p), mPy(a))}[${i}][${k}]`,
          explanation: `Row ${i + 1} of P has its 1 in column ${order[i] + 1}, so row ${i + 1} of PA is row ${order[i] + 1} of A, ${vText(a[order[i]])}, and its entry in column ${k + 1} is ${s(value)}.`,
          hints: [`Where is the 1 in row ${i + 1} of P?`, "That 1 picks out one row of A."],
        },
      );
      return {
        ...item,
        wrong: mistakes(String(value), [a[i][k], a[back][k], a[order[i]][1 - k], value + 1].map(String)),
      };
    },
  }),
  quick({
    id: "la.permutation-matrices.entry",
    concept: "la.permutation-matrices",
    slot: "em-swaps",
    seconds: 45,
    make(rng) {
      const n = rng.pick([4, 5]);
      const order = shuffled(rng, n);
      const i = rng.int(0, n - 1);
      const value = order[i] + 1;
      const item = number(
        `$P$ is the ${n} by ${n} permutation matrix that puts the rows of $A$ in the order ${orderText(order)}: row 1 of $PA$ is ${`row ${order[0] + 1}`} of $A$, and so on. In which column does row ${i + 1} of $P$ have its 1?`,
        value,
        {
          check: `next(c + 1 for c in range(${n}) if [[int(c == k) for c in range(${n})] for k in ${JSON.stringify(order)}][${i}][c] == 1)`,
          explanation: `Row ${i + 1} of PA is row ${i + 1} of P times A, and it must be row ${value} of A, so row ${i + 1} of P is row ${value} of the identity: its 1 is in column ${value}.`,
          hints: [`Which row of A lands in place ${i + 1}?`, "Row i of P picks out that row of A."],
        },
      );
      return {
        ...item,
        wrong: mistakes(String(value), [i + 1, order.indexOf(i) + 1, (value % n) + 1, n].map(String)),
      };
    },
  }),
  short({
    id: "la.permutation-matrices.order",
    concept: "la.permutation-matrices",
    slot: "em-swaps",
    seconds: 80,
    make(rng) {
      const n = rng.pick([4, 5, 6]);
      const order = shuffled(rng, n);
      const lengths = cycles(order);
      const value = lengths.reduce((t, x) => (t * x) / gcd(t, x), 1);
      const moved = lengths.filter((x) => x > 1);
      return number(
        `$P$ is the ${n} by ${n} permutation matrix whose rows are the rows of $I$ in the order ${orderText(order)}. What is the smallest $k \\ge 1$ with $P^k = I$?`,
        value,
        {
          check: `next(k for k in range(1, 100) if (lambda P: __import__('functools').reduce(lambda X, _: ${MUL("X", "P")}, range(k - 1), P))([[int(c == j) for c in range(${n})] for j in ${JSON.stringify(order)}]) == [[int(r == c) for c in range(${n})] for r in range(${n})])`,
          explanation: `Follow where P sends each row: the rows move round in cycles of ${moved.join(" and ")}${lengths.includes(1) ? ", and the rest stay put" : ""}. A cycle of length m brings its rows back after m steps, so all of them are back together after the least common multiple, ${value}.`,
          hints: [
            "Follow one row round until it comes back.",
            "Each cycle comes back after its own length; when are they all back?",
          ],
        },
      );
    },
  }),
];

/** Generators for elimination as matrices: each seed makes a fresh question. */
export const generators = generated(templates);

import "server-only";
import { FP16, nmpy, offered, opt, pick, roundDigits, say, store, sup, typed } from "@/content/numerical";
import { quick, retry, short } from "@/content/make";
import { generated, type Generator } from "@/engine/learn/items";

/** x to 3 significant digits, or null when it is a tie or nearly one, so that no answer hangs on how ties are broken. */
function three(x: number): number | null {
  if (x === 0) return 0;
  const at = roundDigits(x, 3);
  return roundDigits(x * (1 + 1e-9), 3) === at && roundDigits(x * (1 - 1e-9), 3) === at ? at : null;
}

/** Questions on Long sums, each made afresh from a seed. */
const templates: Generator[] = [
  // Sums in a row.
  quick({
    id: "nm.summation.absorb",
    concept: "nm.summation",
    slot: "sm-row",
    seconds: 55,
    make: (rng) =>
      retry(() => {
        const e = rng.int(11, 14);
        const gap = 2 ** (e - 10);
        const total = 2 ** e + gap * rng.int(0, 900);
        const term = rng.int(1, 5 * gap) / 2;
        const got = store(total + term, FP16);
        if ((term * 2) % gap === 0 || term === 0) return null;
        return offered(
          `Between 2${sup(e)} and 2${sup(e + 1)} neighbouring fp16 numbers are ${gap} apart. An fp16 total stands at ${total}, and ${opt(term)} is added. What is the total now?`,
          got,
          [total + term, got + gap, got - gap, got + 2 * gap],
          {
            explanation: `The exact sum is ${opt(total + term)}, and the nearest fp16 number is ${got}.${got === total ? " The term is absorbed." : ""}`,
            hints: ["Work out the exact sum.", `Which two numbers, ${gap} apart, is it between? Which is nearer?`],
            check: nmpy(`f16(${total} + ${term})`),
          },
        );
      }),
  }),
  quick({
    id: "nm.summation.bound",
    concept: "nm.summation",
    slot: "sm-row",
    seconds: 55,
    make: (rng) =>
      retry(() => {
        const [name, p] = pick(rng, [
          ["fp16", 11],
          ["bf16", 8],
          ["fp32", 24],
          ["fp64", 53],
        ] as const);
        const m = rng.int(3, Math.min(p - 2, 34));
        const count = m < 21 ? (2 ** m).toLocaleString("en-US") : `$2^{${m}}$`;
        return offered(
          `In ${name} the unit roundoff is $u = 2^{-${p}}$. A loop adds ${count} positive ${name} numbers in a row. The worst relative error is about $2^{-k}$. What is $k$?`,
          p - m,
          [p, m, p + m, p - Math.floor(m / 2), p - m + 1],
          {
            explanation: `The bound is about nu = 2${sup(m)} × 2${sup(-p)} = 2${sup(m - p)}.`,
            hints: ["Multiply the number of terms by u.", "Write the number of terms as a power of 2."],
            check: nmpy(`round(-math.log2(${2 ** m} * 2.0 ** -${p}))`),
          },
        );
      }),
  }),
  short({
    id: "nm.summation.toy",
    concept: "nm.summation",
    slot: "sm-row",
    seconds: 95,
    make: (rng) =>
      retry(() => {
        const start = rng.int(110, 890);
        const small = rng.int(1, 4) / 10;
        const times = 10 * rng.int(2, 9);
        const added = Number((small * times).toFixed(6));
        if (start + added > 999) return null;
        const first = rng.next() < 0.5;
        return typed(
          first
            ? `A machine keeps 3 significant digits. Its total stands at ${start}, and it adds ${small} to it ${times} times, one at a time. By how much is the final total too small?`
            : `A machine keeps 3 significant digits. It adds ${times} numbers that are each ${small}, with no rounding on the way since every total is short, and only then adds ${start}. What does it get?`,
          first ? added : start + added,
          {
            explanation: first
              ? `${opt(start + small)} is stored as ${start}, so every addition is absorbed. The whole of ${times} × ${small} = ${opt(added)} is lost.`
              : `${times} × ${small} = ${opt(added)}, and ${start} + ${opt(added)} = ${opt(start + added)}, which has 3 digits. Starting from ${start} it would never have moved.`,
            hints: first
              ? [`What is ${opt(start + small)} to 3 digits?`, "What does the next addition do, and the one after?"]
              : ["Add up the small numbers first.", "Then make the one large addition and round to 3 digits."],
            check: first
              ? nmpy(
                  `${times} * F("${small}") - (__import__("functools").reduce(lambda t, _: dig(t + F("${small}"), 3), range(${times}), F(${start})) - ${start})`,
                )
              : nmpy(
                  `dig(${start} + __import__("functools").reduce(lambda t, _: dig(t + F("${small}"), 3), range(${times}), F(0)), 3)`,
                ),
          },
        );
      }),
  }),

  // Pairwise and Kahan summation.
  quick({
    id: "nm.compensated-summation.levels",
    concept: "nm.compensated-summation",
    slot: "sm-better",
    seconds: 50,
    make: (rng) =>
      retry(() => {
        const k = rng.int(4, 21);
        const n = rng.next() < 0.4 ? 2 ** k : rng.int(2 ** (k - 1) + 1, 2 ** k);
        return offered(
          `Pairwise summation adds ${n.toLocaleString("en-US")} floats, halving the list as evenly as it can. What is the most additions that any term takes part in?`,
          k,
          [n - 1, k - 1, k + 1, Math.floor(n / 2), 2 * k],
          {
            explanation: `The tree has as many levels as it takes halvings to get to 1, and 2${sup(k - 1)} = ${(2 ** (k - 1)).toLocaleString("en-US")} is too few while 2${sup(k)} = ${(2 ** k).toLocaleString("en-US")} is enough.`,
            hints: [
              "Each level of the tree halves the list.",
              "Which is the first power of 2 that reaches the number of terms?",
            ],
            check: nmpy(`math.ceil(math.log2(${n}))`),
          },
        );
      }),
  }),
  quick({
    id: "nm.compensated-summation.carry",
    concept: "nm.compensated-summation",
    slot: "sm-better",
    seconds: 65,
    make: (rng) =>
      retry(() => {
        const s = rng.int(110, 890);
        const x = rng.int(1, 79) / 10;
        const t = three(s + x);
        if (t === null || Number.isInteger(x)) return null;
        const c = Number((t - s - x).toFixed(4));
        return offered(
          `A machine keeps 3 significant digits. In Kahan summation $s = ${s}$ and $c = 0$, and the next term is ${x}. What is the new $c$?`,
          c,
          [-c, 0, Number((c + 1).toFixed(4)), x, -x],
          {
            explanation: `y = ${x}, and ${opt(s + x)} is stored as t = ${t}. So c = (${t} − ${s}) − ${x} = ${say(c)}.`,
            hints: ["What is stored for s + y?", "Then c = (t − s) − y, and the sign matters."],
            check: nmpy(`(lambda y: dig(dig(${s} + y, 3) - ${s}, 3) - y)(F("${x}"))`),
          },
        );
      }),
  }),
  short({
    id: "nm.compensated-summation.two-steps",
    concept: "nm.compensated-summation",
    slot: "sm-better",
    seconds: 130,
    make: (rng) =>
      retry(() => {
        const s = rng.int(110, 890);
        const a = rng.int(1, 29) / 10;
        const t = three(s + a);
        if (t === null) return null;
        const c = Number((t - s - a).toFixed(4));
        // Only second terms for which the correction changes the total are worth asking about.
        const second = Array.from({ length: 29 }, (_, i) => (i + 1) / 10).filter((b) => {
          const [kahan, plain] = [three(t + b - c), three(t + b)];
          return b > c && kahan !== null && plain !== null && kahan !== plain;
        });
        if (second.length === 0) return null;
        const b = pick(rng, second);
        const y = Number((b - c).toFixed(4));
        const [last, plain] = [three(t + y)!, three(t + b)!];
        return typed(
          `A machine keeps 3 significant digits. Kahan summation starts with $s = ${s}$ and $c = 0$ and adds ${a}, then ${b}. What is the total $s$ after both?`,
          last,
          {
            explanation: `First y = ${a}, and ${opt(s + a)} is stored as ${t}, so c = ${say(c)}. Then y = ${b} − ${c < 0 ? `(${say(c)})` : c} = ${opt(y)}, and ${opt(t + y)} is stored as ${last}. Without the correction it would be ${plain}.`,
            hints: ["After the first term, find c = (t − s) − y.", "For the second term, take c away before adding."],
            check: nmpy(
              `(lambda st: __import__("functools").reduce(lambda q, x: (lambda y: (lambda t: (t, dig(t - q[0], 3) - y))(dig(q[0] + y, 3)))(F(x) - q[1]), ["${a}", "${b}"], st)[0])((F(${s}), F(0)))`,
            ),
          },
        );
      }),
  }),

  // Reproducibility.
  quick({
    id: "nm.reproducibility.group",
    concept: "nm.reproducibility",
    slot: "sm-same",
    seconds: 65,
    make: (rng) =>
      retry(() => {
        const a = rng.int(110, 890);
        const [b, c] = [rng.int(1, 9) / 10, rng.int(1, 9) / 10];
        const first = three(a + b);
        const left = first === null ? null : three(first + c);
        const inner = Number((b + c).toFixed(1));
        const right = three(a + inner);
        if (left === null || right === null || left === right) return null;
        return offered(
          `A machine keeps 3 significant digits. It works out $(${a} + ${b}) + ${c}$ as ${left}. What does it get for $${a} + (${b} + ${c})$?`,
          right,
          [left, Number((a + inner).toFixed(1)), 2 * right - left, 2 * left - right, a],
          {
            explanation: `${b} + ${c} = ${opt(inner)}, which needs no rounding, and ${opt(a + inner)} is stored as ${right}.`,
            hints: ["Do the bracket first.", "Then round the last result to 3 digits."],
            check: nmpy(`dig(${a} + dig(F("${b}") + F("${c}"), 3), 3)`),
          },
        );
      }),
  }),
  quick({
    id: "nm.reproducibility.blocks",
    concept: "nm.reproducibility",
    slot: "sm-same",
    seconds: 65,
    make: (rng) => {
      const [i, j] = [rng.int(3, 8), rng.int(2, 7)];
      const [block, blocks] = [2 ** i, 2 ** j];
      const n = block * blocks;
      const value = block - 1 + blocks - 1;
      return offered(
        `A list of ${n.toLocaleString("en-US")} numbers is cut into blocks of ${block}. Each block is added in a row, then the block totals are added in a row. What is the most additions any one number takes part in?`,
        value,
        [n - 1, block - 1, block + blocks, value + 1, i + j],
        {
          explanation: `${block - 1} within its block and ${blocks - 1} among the ${blocks} block totals make ${value}.`,
          hints: [
            "How many additions does the first number of a block meet inside it?",
            "How many block totals are there to add?",
          ],
          check: nmpy(`(${block} - 1) + (${n} // ${block} - 1)`),
        },
      )!;
    },
  }),
  short({
    id: "nm.reproducibility.workers",
    concept: "nm.reproducibility",
    slot: "sm-same",
    seconds: 125,
    make: (rng) =>
      retry(() => {
        const big = rng.int(110, 890);
        const [a, b, c] = [rng.int(1, 9) / 10, rng.int(1, 9) / 10, rng.int(1, 9) / 10];
        const add = (x: number | null, y: number | null) => (x === null || y === null ? null : three(x + y));
        const row = add(add(add(big, a), b), c);
        const two = add(add(big, a), add(b, c));
        if (row === null || two === null || row === two) return null;
        return typed(
          `A machine keeps 3 significant digits and must add ${big}, ${a}, ${b} and ${c}. Worker one adds the first two and worker two the last two, and then their totals are added. What do they get?`,
          two,
          {
            explanation: `The two totals are ${add(big, a)} and ${opt(b + c)}, which make ${two}. A single worker adding them in a row would have got ${row}.`,
            hints: ["Work out each worker's total, rounded to 3 digits.", "Then add the two totals and round again."],
            check: nmpy(
              `(lambda r, a, b, c: r(r(${big} + a) + r(b + c)))(lambda v: dig(v, 3), F("${a}"), F("${b}"), F("${c}"))`,
            ),
          },
        );
      }),
  }),
];

export const generators = generated(templates);

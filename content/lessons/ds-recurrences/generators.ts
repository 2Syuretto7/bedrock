import "server-only";
import { mistakes } from "@/content/algebra";
import { counted, number, output, program, quick, short, slow } from "@/content/make";
import { generated, type Generator } from "@/engine/learn/items";
import type { Rng } from "@/engine/review/random";

const lines = (xs: string[]) => xs.join("\n") + "\n";

/** The recurrence T(n) = aT(n/b) + n^d as the lesson writes it, for a prompt in TeX. */
function recurrence(a: number, b: number, d: number): string {
  const calls = `${a === 1 ? "" : a}T(n/${b})`;
  const work = d === 0 ? "1" : d === 1 ? "n" : `n^${d}`;
  return `T(n) = ${calls} + ${work}`;
}

/** The work of each level of the tree of T(n) = aT(n/b) + n^d with T(1) = 1, for n a power of b: the root first, the leaves last. */
function levels(a: number, b: number, d: number, n: number): number[] {
  const out: number[] = [];
  let calls = 1;
  for (let size = n; size > 1; size = size / b) {
    out.push(calls * size ** d);
    calls *= a;
  }
  out.push(calls);
  return out;
}

const sum = (xs: number[]) => xs.reduce((s, x) => s + x, 0);

/** T(n) worked out by Python, calling itself, for a check. */
const pythonT = (a: number, b: number, d: number, n: number) =>
  `(lambda f: f(f, ${n}))(lambda f, n: 1 if n == 1 else ${a} * f(f, n // ${b}) + n ** ${d})`;

/** The multiplications the lesson's power(x, n) makes: a squaring for each binary digit of n, and one more for each 1. */
const powerMultiplications = (n: number) => n.toString(2).length + [...n.toString(2)].filter((c) => c === "1").length;

/** The recurrences the lesson's Try its ask about, which no generated question may ask about too. */
const isCheck = (a: number, b: number, d: number) => (a === 2 && b === 2 && d === 0) || (a === 5 && b === 3 && d === 1);

/** A recurrence of the shape aT(n/b) + n^d with a whole-number answer from the master theorem, and that answer. */
function masterCase(rng: Rng): { a: number; b: number; d: number; p: number; log: boolean } {
  for (;;) {
    const b = rng.int(2, 5);
    if (rng.int(0, 1) === 0) {
      const c = rng.int(0, 3);
      const d = rng.int(0, 3);
      const a = b ** c;
      if (a > 125 || isCheck(a, b, d) || (a === 9 && b === 3 && d === 1) || (a === 8 && b === 2 && d === 2)) continue;
      return { a, b, d, p: Math.max(c, d), log: c === d };
    }
    const d = rng.int(1, 3);
    if (b ** d > 130) continue;
    const a = rng.int(1, b ** d - 1);
    return { a, b, d, p: d, log: false };
  }
}

const templates: Generator[] = [
  // Recursion trees.
  quick({
    id: "ds.recursion-trees.level",
    concept: "ds.recursion-trees",
    slot: "rt-tree",
    seconds: 45,
    make(rng) {
      for (;;) {
        const a = rng.int(1, 5);
        const b = rng.int(2, 4);
        const d = rng.int(0, 2);
        const k = rng.int(3, 6);
        const n = b ** k;
        if (n > 4096 || isCheck(a, b, d)) continue;
        const i = rng.int(1, k - 1);
        const calls = a ** i;
        const size = n / b ** i;
        const work = calls * size ** d;
        const form = rng.pick(["calls", "size", "work"] as const);
        const rec = recurrence(a, b, d);
        const asked =
          form === "calls"
            ? "how many calls are there"
            : form === "size"
              ? "how large is the input of each call"
              : "how much work do the calls do in all";
        const value = form === "calls" ? calls : form === "size" ? size : work;
        const item = number(
          `In the recursion tree of $${rec}$ with $n = ${n}$, ${asked} at level ${i}, counting the root as level 0?`,
          value,
          {
            check:
              form === "calls"
                ? `${a} ** ${i}`
                : form === "size"
                  ? `${n} // ${b} ** ${i}`
                  : `${a} ** ${i} * (${n} // ${b} ** ${i}) ** ${d}`,
            explanation: `Level ${i} has ${a} to the power ${i}, which is ${counted(calls, "call")}, each on an input of ${n} / ${b} to the power ${i} = ${size}${d === 0 ? ", doing 1 work each" : `, doing ${size}${d === 2 ? "²" : ""} = ${size ** d} work each`}. So the level does ${calls} × ${size ** d} = ${work} in all.`,
            hints: [
              "Each level has a times as many calls as the one above.",
              "Each level's inputs are b times smaller than the level above's.",
            ],
          },
        );
        const wrongs =
          form === "calls"
            ? [a * i, a ** (i + 1), a ** (i - 1), b ** i]
            : form === "size"
              ? [n / b ** (i + 1), n / b ** (i - 1), n / a ** i, n - b * i]
              : [size ** d, calls, a ** (i + 1) * (n / b ** (i + 1)) ** d, n ** d, work * a];
        const wrong = mistakes(String(value), wrongs.filter((w) => Number.isInteger(w) && w > 0).map(String));
        if (wrong.length < 3) continue;
        return { ...item, wrong };
      }
    },
  }),
  quick({
    id: "ds.recursion-trees.calls",
    concept: "ds.recursion-trees",
    slot: "rt-shapes",
    seconds: 60,
    make(rng) {
      const a = rng.int(2, 4);
      const b = rng.int(2, 3);
      const k = rng.int(2, a === 4 ? 4 : 5);
      const start = rng.int(b ** k, b ** (k + 1) - 1);
      const sizes: number[] = [];
      for (let size = start; ; size = Math.floor(size / b)) {
        sizes.push(size);
        if (size <= 1) break;
      }
      const perLevel = sizes.map((_, i) => a ** i);
      const calls = sum(perLevel);
      const last = perLevel[perLevel.length - 1];
      const item = output(
        lines([
          "calls = 0",
          "",
          "",
          "def solve(n):",
          "    global calls",
          "    calls += 1",
          "    if n <= 1:",
          "        return",
          `    for _ in range(${a}):`,
          `        solve(n // ${b})`,
          "",
          "",
          `solve(${start})`,
          "print(calls)",
        ]),
        String(calls),
        {
          explanation: `Each call makes ${a} calls on n // ${b}, so the inputs go ${sizes.join(", ")}, and the calls on 1 stop. The levels of the tree have ${perLevel.join(", ")} calls: ${calls} in all.`,
          hints: [
            "Each call is one node of the recursion tree.",
            `Divide ${start} by ${b}, rounding down, until it reaches 1.`,
          ],
        },
      );
      return {
        ...item,
        wrong: mistakes(
          String(calls),
          [calls - a ** k, a ** k, calls + a ** (k + 1), calls + 1, a * (k + 1)].map(String),
        ),
      };
    },
  }),
  short({
    id: "ds.recursion-trees.closed",
    concept: "ds.recursion-trees",
    slot: "rt-shapes",
    seconds: 120,
    make(rng) {
      for (;;) {
        const a = rng.int(1, 4);
        const b = rng.int(2, 3);
        const d = rng.int(0, 2);
        const k = rng.int(3, 6);
        const n = b ** k;
        if (n > 729 || isCheck(a, b, d)) continue;
        const work = levels(a, b, d, n);
        const value = sum(work);
        return number(`$T(1) = 1$ and $${recurrence(a, b, d)}$. What is $T(${n})$?`, value, {
          check: pythonT(a, b, d, n),
          explanation: `${n} is ${b} to the power ${k}, so the tree has ${k} levels above the leaves. Level i has ${a} to the i calls on inputs of ${n} / ${b} to the i, and the levels do ${work.slice(0, -1).join(", ")}; the ${counted(work[work.length - 1], "leaf", "leaves")} cost 1 each. In all, T(${n}) = ${value}.`,
          hints: ["Work out each level's work: its calls times the work each does.", "Add the levels, and the leaves."],
        });
      }
    },
  }),

  // The master theorem.
  quick({
    id: "ds.master-theorem.exponent",
    concept: "ds.master-theorem",
    slot: "mt-case",
    seconds: 40,
    make(rng) {
      const { a, b, d, p } = masterCase(rng);
      const bd = b ** d;
      const item = number(
        `$${recurrence(a, b, d)}$. By the master theorem, $T(n)$ is $\\Theta(n^p)$ or $\\Theta(n^p \\log n)$. What is $p$?`,
        p,
        {
          check: String(p),
          explanation:
            a < bd
              ? `Here a = ${a} is less than b^d = ${b}^${d} = ${bd}, so the root's level carries the work: T(n) = Θ(n^${d}).`
              : a === bd
                ? `Here a = ${a} equals b^d = ${b}^${d} = ${bd}, so every level does the same work: T(n) = Θ(n^${d} log n).`
                : `Here a = ${a} is more than b^d = ${b}^${d} = ${bd}, so the leaves carry the work: T(n) = Θ(n to the log base ${b} of ${a}) = Θ(n^${p}).`,
          hints: ["Compare a with b to the power d.", "When the leaves win, the exponent is log base b of a."],
        },
      );
      return {
        ...item,
        wrong: mistakes(String(p), [d, a, b, p + 1, Math.abs(p - 1), a / b].filter(Number.isInteger).map(String)),
      };
    },
  }),
  quick({
    id: "ds.master-theorem.grow",
    concept: "ds.master-theorem",
    slot: "mt-case",
    seconds: 45,
    make(rng) {
      for (;;) {
        const b = rng.int(2, 4);
        const d = rng.int(0, 2);
        const bd = b ** d;
        const leaves = rng.int(0, 1) === 0;
        const a = leaves ? rng.int(bd + 1, bd + 9) : bd > 1 ? rng.int(1, bd - 1) : 0;
        if (a === 0 || isCheck(a, b, d) || (a === 7 && b === 2 && d === 2)) continue;
        const factor = leaves ? a : bd;
        const item = number(
          `For large $n$, by about what factor does the running time $${recurrence(a, b, d)}$ grow when $n$ is multiplied by ${b}?`,
          factor,
          {
            check: String(factor),
            explanation: leaves
              ? `a = ${a} is more than b^d = ${bd}, so the leaves carry the work. Multiplying n by ${b} adds a level, which multiplies the leaves by ${a}, so the time grows about ${a}-fold.`
              : `a = ${a} is less than b^d = ${bd}, so the root's n^${d} carries the work, and multiplying n by ${b} multiplies it by ${b}^${d} = ${bd}.`,
            hints: [
              "Which end of the tree carries the work?",
              "What happens to that end's work when n is multiplied by b?",
            ],
          },
        );
        return {
          ...item,
          wrong: mistakes(String(factor), [leaves ? bd : a, b, a * bd, factor + 1, b * factor].map(String)),
        };
      }
    },
  }),

  // Divide and conquer beyond sorting.
  quick({
    id: "ds.divide-conquer.products",
    concept: "ds.divide-conquer",
    slot: "dc-karatsuba",
    seconds: 45,
    make(rng) {
      const form = rng.pick(["karatsuba", "four", "power"] as const);
      if (form === "power") {
        let n = rng.int(5, 5000);
        while ([64, 100, 1000].includes(n)) n = rng.int(5, 5000);
        const value = powerMultiplications(n);
        const bits = n.toString(2);
        const item = number(
          `The lesson's \`power(x, n)\` computes $x^{${n}}$. How many times does it multiply, counting each \`*\` as it runs?`,
          value,
          {
            check: `len(bin(${n})) - 2 + bin(${n}).count('1')`,
            explanation: `${n} is ${bits} in binary: ${bits.length} digits, so ${bits.length} calls square once each, and ${counted(value - bits.length, "digit")} of 1, so that many calls are odd and multiply by x once more. In all ${value}.`,
            hints: [`Write ${n} in binary.`, "A squaring for each binary digit, and one more for each 1."],
          },
        );
        return {
          ...item,
          wrong: mistakes(String(value), [n - 1, bits.length, value - 1, 2 * bits.length, value + 1].map(String)),
        };
      }
      const k = rng.int(2, 7);
      const digits = 2 ** k;
      const each = form === "karatsuba" ? 3 : 4;
      const value = each ** k;
      const item = number(
        form === "karatsuba"
          ? `Karatsuba's method multiplies two numbers of ${digits} digits, recursing all the way down to single digits. Suppose every split gives halves of exactly half as many digits. How many one-digit products does it make?`
          : `Two numbers of ${digits} digits are multiplied by splitting each into halves and making all four half-size products, recursing down to single digits. How many one-digit products does it make?`,
        value,
        {
          check: `${each} ** ${k}`,
          explanation: `${digits} digits halve ${counted(k, "time")} to reach 1, and each multiplication makes ${each} of half the size, so there are ${each} to the power ${k} = ${value} one-digit products${form === "karatsuba" ? `, against ${digits * digits} for the schoolbook method` : `, exactly the ${digits}² of the schoolbook method`}.`,
          hints: [
            `How many halvings take ${digits} digits down to 1?`,
            "Each halving multiplies the number of products by the same amount.",
          ],
        },
      );
      return {
        ...item,
        wrong: mistakes(
          String(value),
          [(7 - each) ** k, each ** (k + 1), each * k, digits * k, 2 ** (k + 1)].map(String),
        ),
      };
    },
  }),
  quick({
    id: "ds.divide-conquer.middle",
    concept: "ds.divide-conquer",
    slot: "dc-karatsuba",
    seconds: 90,
    make(rng) {
      for (;;) {
        const x1 = rng.int(11, 98);
        const x0 = rng.int(11, 98);
        const y1 = rng.int(11, 98);
        const y0 = rng.int(11, 98);
        const x = x1 * 100 + x0;
        const y = y1 * 100 + y0;
        if ([1234, 4321, 5678, 8765].includes(x) || [1234, 4321, 5678, 8765].includes(y)) continue;
        const big = (x1 + x0) * (y1 + y0);
        const middle = big - x1 * y1 - x0 * y0;
        const item = number(
          `Karatsuba's method multiplies ${x} by ${y}, splitting each into two-digit halves: $x_1 = ${x1}$, $x_0 = ${x0}$, $y_1 = ${y1}$, $y_0 = ${y0}$. What is the middle term, $(x_1 + x_0)(y_1 + y_0) - x_1 y_1 - x_0 y_0$?`,
          middle,
          {
            check: `(${x1} + ${x0}) * (${y1} + ${y0}) - ${x1} * ${y1} - ${x0} * ${y0}`,
            explanation: `(${x1} + ${x0})(${y1} + ${y0}) = ${x1 + x0} × ${y1 + y0} = ${big}. Take away ${x1} × ${y1} = ${x1 * y1} and ${x0} × ${y0} = ${x0 * y0}: ${middle}, which is ${x1} × ${y0} + ${x0} × ${y1}, as it should be.`,
            hints: ["Work out the three products first.", "The answer equals x₁y₀ + x₀y₁, a way to check it."],
          },
        );
        return {
          ...item,
          wrong: mistakes(String(middle), [big, big - x1 * y1, big - x0 * y0, x1 * y1 + x0 * y0].map(String)),
        };
      }
    },
  }),
  quick({
    id: "ds.divide-conquer.power",
    concept: "ds.divide-conquer",
    slot: "dc-more",
    seconds: 75,
    make(rng) {
      const x = rng.int(2, 9);
      let n = rng.int(10, 300);
      while (n === 100) n = rng.int(10, 300);
      const value = powerMultiplications(n);
      const bits = n.toString(2);
      const chain: number[] = [];
      for (let m = n; m > 0; m = Math.floor(m / 2)) chain.push(m);
      const odd = chain.filter((m) => m % 2 === 1);
      const item = output(
        lines([
          "count = 0",
          "",
          "",
          "def power(x, n):",
          "    global count",
          "    if n == 0:",
          "        return 1",
          "    half = power(x, n // 2)",
          "    count += 1",
          "    result = half * half",
          "    if n % 2 == 1:",
          "        count += 1",
          "        result = result * x",
          "    return result",
          "",
          "",
          `power(${x}, ${n})`,
          "print(count)",
        ]),
        String(value),
        {
          explanation: `The calls have n = ${chain.join(", ")}, one for each of the ${bits.length} binary digits of ${n}, each squaring once. The odd ones, ${odd.join(", ")}, multiply by x once more, one for each 1 in ${bits}: ${bits.length} + ${odd.length} = ${value}.`,
          hints: [
            "List the values of n in the calls, halving each time.",
            "Each call squares once; odd ones multiply once more.",
          ],
        },
      );
      return {
        ...item,
        wrong: mistakes(String(value), [bits.length, n, value - 1, n - 1, 2 * bits.length].map(String)),
      };
    },
  }),
  slow({
    id: "ds.divide-conquer.write",
    concept: "ds.divide-conquer",
    slot: "dc-more",
    make(rng) {
      const x = rng.int(2, 99);
      const n = rng.int(10 ** 6, 10 ** 9);
      const m = rng.pick([97, 1009, 10007, 65537, 1000003]);
      // m is at most about a million, so every product stays well below 2^53.
      let answer = 1;
      let base = x % m;
      for (let e = n; e > 0; e = Math.floor(e / 2)) {
        if (e % 2 === 1) answer = (answer * base) % m;
        base = (base * base) % m;
      }
      return program(
        `Define \`power_mod(x, n, m)\` that returns $x^n$ mod $m$ for whole numbers $x \\ge 0$, $n \\ge 0$ and $m \\ge 1$, by squaring, without \`pow\`: it must cope with exponents of a hundred digits. Keep every number below $m^2$ by taking the remainder after each multiplication. Then print \`power_mod(${x}, ${n}, ${m})\`.`,
        {
          fileName: "power_mod.py",
          starterCode:
            "def power_mod(x, n, m):\n    result = 1\n    for _ in range(n):\n        result = result * x % m\n    return result\n",
          tests: `import builtins


def without_pow(x, n, m):
    real = builtins.pow

    def refuse(*args):
        raise AssertionError("power_mod used pow")

    builtins.pow = refuse
    try:
        return power_mod(x, n, m)
    finally:
        builtins.pow = real


def test_small():
    for x in range(6):
        for n in range(12):
            for m in [1, 2, 7, 10, 13]:
                expect_equal(without_pow(x, n, m), pow(x, n, m))


def test_huge_exponents():
    expect_equal(without_pow(3, 10**18 + 7, 1_000_000_007), pow(3, 10**18 + 7, 1_000_000_007))
    expect_equal(without_pow(123456789, 2**300 + 1, 998244353), pow(123456789, 2**300 + 1, 998244353))


def test_program():
    expect_equal(output(), ${JSON.stringify(`${answer}\n`)})
`,
        },
        `def power_mod(base, exp, mod):\n    answer = 1 % mod\n    base %= mod\n    while exp > 0:\n        if exp & 1:\n            answer = answer * base % mod\n        base = base * base % mod\n        exp >>= 1\n    return answer\n\n\nprint(power_mod(${x}, ${n}, ${m}))\n`,
        [
          "Halve the exponent each time: x to the n is (x to the n // 2) squared, times x once more when n is odd.",
          "Take the remainder after every multiplication, so the numbers stay small.",
          "1 mod 1 is 0, so start from 1 % m.",
        ],
      );
    },
  }),
];

export const generators = generated(templates);

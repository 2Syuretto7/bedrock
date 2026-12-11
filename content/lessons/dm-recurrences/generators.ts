import "server-only";
import { mistakes } from "@/content/algebra";
import { number, quick, short } from "@/content/make";
import { generated, type Generator } from "@/engine/learn/items";

/** A coefficient times a term in TeX, such as 3a_{n-1}, -a_{n-2} or + 2a_{n-2}, its sign shown when it is not first. */
const term = (c: number, t: string, first: boolean) => {
  const size = Math.abs(c) === 1 ? "" : String(Math.abs(c));
  if (first) return `${c < 0 ? "-" : ""}${size}${t}`;
  return ` ${c < 0 ? "-" : "+"} ${size}${t}`;
};

/** A constant added in TeX, such as + 4 or - 3. */
const plus = (d: number) => (d < 0 ? ` - ${-d}` : ` + ${d}`);

/** A number to a power in TeX, with brackets round a negative base. */
const pow = (base: number) => (base < 0 ? `(${base})^n` : `${base}^n`);

/** A factor x − v in plain text, as x + 2 when v is −2. */
const factor = (v: number) => (v < 0 ? `(x + ${-v})` : `(x − ${v})`);

/** The characteristic equation x² = rx + s in plain text. */
const equation = (r: number, s: number) =>
  `x² = ${r === 1 ? "" : r === -1 ? "−" : r < 0 ? `−${-r}` : r}x ${s < 0 ? "−" : "+"} ${Math.abs(s)}`;

/** Subscript digits, for explanations. */
const sub = (n: number) => String(n).replace(/\d/g, (d) => "₀₁₂₃₄₅₆₇₈₉"[Number(d)]);

/** Two different whole-number roots, neither 0 and not adding to 0, larger first. */
function roots(rng: { pick: <T>(xs: readonly T[]) => T }, pool: readonly number[]): [number, number] {
  for (;;) {
    const a = rng.pick(pool);
    const b = rng.pick(pool);
    // Roots 4 and −1, the recurrence aₙ = 3aₙ₋₁ + 4aₙ₋₂, are the lesson's Try it.
    if (a !== b && a + b !== 0 && !(a + b === 3 && a * b === -4)) return a > b ? [a, b] : [b, a];
  }
}

const templates: Generator[] = [
  // Unrolling.
  quick({
    id: "dm.unrolling.linear",
    concept: "dm.unrolling",
    slot: "ur-unroll",
    seconds: 50,
    make(rng) {
      const c = rng.int(2, 4);
      const d = rng.pick([-3, -2, -1, 1, 2, 3, 4, 5]);
      const a0 = rng.int(0, 5);
      const k = rng.int(4, 6);
      const terms = [a0];
      while (terms.length <= k + 1) terms.push(c * terms.at(-1)! + d);
      const value = terms[k];
      const item = number(`$a_0 = ${a0}$ and $a_n = ${c}a_{n-1}${plus(d)}$ for $n \\ge 1$. What is $a_${k}$?`, value, {
        check: `(lambda f: f(f, ${k}))(lambda f, n: ${a0} if n == 0 else ${c} * f(f, n - 1) + (${d}))`,
        explanation: `The terms run ${terms.slice(0, k + 1).join(", ")}, so a${sub(k)} = ${value}. Unrolled, aₙ = ${c}ⁿa₀ + ${d}(${c}ⁿ⁻¹ + ⋯ + 1).`,
        hints: [
          "Work out a₁, a₂, … in turn.",
          `Each term is ${c} times the last, then ${d < 0 ? `${-d} taken away` : `${d} added`}.`,
        ],
      });
      return {
        ...item,
        wrong: mistakes(String(value), [
          String(terms[k - 1]),
          String(terms[k + 1]),
          String(c ** k * a0),
          String(value - d),
        ]),
      };
    },
  }),
  quick({
    id: "dm.unrolling.halving",
    concept: "dm.unrolling",
    slot: "ur-divide",
    seconds: 50,
    make(rng) {
      const kind = rng.pick(["add", "double", "linear"] as const);
      const m = rng.int(4, 12);
      const n = 2 ** m;
      const t = rng.int(0, 3);
      const c = rng.int(1, 5);
      const ask = (rule: string, start: number) =>
        `$T(1) = ${start}$ and $T(n) = ${rule}$ for every power of two $n \\ge 2$. What is $T(${n})$?`;
      if (kind === "add") {
        const value = t + c * m;
        const item = number(ask(`T(n/2) + ${c}`, t), value, {
          check: `(lambda f: f(f, ${n}))(lambda f, n: ${t} if n == 1 else f(f, n // 2) + ${c})`,
          explanation: `Unrolling gives T(n) = T(n/2ᵏ) + ${c}k, and ${n} = 2^${m}, so k = ${m} reaches T(1): ${t} + ${c} × ${m} = ${value}.`,
          hints: ["How many halvings take n down to 1?", "Each halving adds the same amount."],
        });
        return {
          ...item,
          wrong: mistakes(String(value), [
            String(t + c * (m + 1)),
            String(t + c * (m - 1)),
            String(c * m),
            String(t + c * n),
          ]),
        };
      }
      if (kind === "double") {
        const value = n * t + c * (n - 1);
        const item = number(ask(`2T(n/2) + ${c}`, t), value, {
          check: `(lambda f: f(f, ${n}))(lambda f, n: ${t} if n == 1 else 2 * f(f, n // 2) + ${c})`,
          explanation: `Unrolling gives T(n) = 2ᵏT(n/2ᵏ) + ${c}(2ᵏ⁻¹ + ⋯ + 2 + 1). At k = ${m}, 2ᵏ = ${n}, so T(${n}) = ${n} × ${t} + ${c} × ${n - 1} = ${value}.`,
          hints: ["Unroll a few steps: what multiplies T, and what piles up?", "1 + 2 + ⋯ + 2ᵏ⁻¹ = 2ᵏ − 1."],
        });
        return {
          ...item,
          wrong: mistakes(String(value), [
            String(n * t + c * n),
            String(t + c * m),
            String(n * t + c * (n - 2)),
            String(2 * value),
          ]),
        };
      }
      const value = t + 2 * n - 2;
      const item = number(ask("T(n/2) + n", t), value, {
        check: `(lambda f: f(f, ${n}))(lambda f, n: ${t} if n == 1 else f(f, n // 2) + n)`,
        explanation: `Unrolling gives T(n) = T(1) + n + n/2 + ⋯ + 2 = ${t} + (2n − 2), a geometric series, so T(${n}) = ${value}.`,
        hints: ["Unroll: what is added at each halving?", "n + n/2 + ⋯ + 2 is a geometric series."],
      });
      return {
        ...item,
        wrong: mistakes(String(value), [String(t + 2 * n), String(t + n), String(t + n * m), String(value + 1)]),
      };
    },
  }),
  short({
    id: "dm.unrolling.guess",
    concept: "dm.unrolling",
    slot: "ur-unroll",
    seconds: 120,
    make(rng) {
      const c = rng.int(2, 3);
      const p = rng.int(-4, 4);
      const q = rng.int(1, 3);
      const a0 = p + q;
      const d = p * (1 - c);
      const n = rng.int(10, 16);
      const value = c ** n * q + p;
      return number(
        `$a_0 = ${a0}$ and $a_n = ${c}a_{n-1}${d === 0 ? "" : plus(d)}$ for $n \\ge 1$. Find a closed form by unrolling: what is $a_{${n}}$?`,
        value,
        {
          check: `(lambda f: f(f, ${n}))(lambda f, n: ${a0} if n == 0 else ${c} * f(f, n - 1) + (${d}))`,
          explanation:
            d === 0
              ? `Unrolling gives aₙ = ${c}ⁿa₀, so a${sub(n)} = ${c}^${n} × ${a0} = ${value}.`
              : `Unrolling gives aₙ = ${c}ⁿa₀ + ${d}(${c}ⁿ⁻¹ + ⋯ + 1) = ${c}ⁿ·${a0} + ${d}(${c}ⁿ − 1)/${c - 1}, which is ${q}·${c}ⁿ ${p < 0 ? "−" : "+"} ${Math.abs(p)}. So a${sub(n)} = ${q} × ${c ** n} ${p < 0 ? "−" : "+"} ${Math.abs(p)} = ${value}.`,
          hints: [
            "Unroll k steps: aₙ = cᵏaₙ₋ₖ plus a geometric series.",
            "Or find the constant p with p = cp + d, and look at aₙ − p.",
          ],
        },
      );
    },
  }),

  // Linear recurrences.
  quick({
    id: "dm.linear-recurrences.roots",
    concept: "dm.linear-recurrences",
    slot: "lr-roots",
    seconds: 45,
    make(rng) {
      const [alpha, beta] = roots(rng, [-3, -2, -1, 1, 2, 3, 4, 5]);
      const r = alpha + beta;
      const s = -alpha * beta;
      const larger = rng.int(0, 1) === 1;
      const value = larger ? alpha : beta;
      const item = number(
        `What is the ${larger ? "larger" : "smaller"} root of the characteristic equation of $a_n = ${term(r, "a_{n-1}", true)}${term(s, "a_{n-2}", false)}$?`,
        value,
        {
          check: `${larger ? "max" : "min"}(x for x in range(-20, 21) if x * x == (${r}) * x + (${s}))`,
          explanation: `The characteristic equation is ${equation(r, s)}, which factorises as ${factor(alpha)}${factor(beta)} = 0, so its roots are ${alpha} and ${beta}.`,
          hints: [
            "Put aₙ = xⁿ and divide by xⁿ⁻².",
            "The roots add to the first coefficient and multiply to minus the second.",
          ],
        },
      );
      return {
        ...item,
        wrong: mistakes(String(value), [String(larger ? beta : alpha), String(-value), String(r), String(s)]),
      };
    },
  }),
  quick({
    id: "dm.linear-recurrences.coefficients",
    concept: "dm.linear-recurrences",
    slot: "lr-roots",
    seconds: 50,
    make(rng) {
      const [alpha, beta] = roots(rng, [-3, -2, -1, 1, 2, 3, 4, 5]);
      const A = rng.pick([1, 2, 3, -1, -2]);
      const B = rng.pick([1, 2, 3, -1, -2]);
      const r = alpha + beta;
      const s = -alpha * beta;
      const askR = rng.int(0, 1) === 1;
      const value = askR ? r : s;
      const formula = `${A === 1 ? "" : A === -1 ? "-" : A}${pow(alpha)}${B < 0 ? " - " : " + "}${Math.abs(B) === 1 ? "" : Math.abs(B)}${pow(beta)}`;
      const item = number(
        `The sequence $a_n = ${formula}$ satisfies $a_n = r a_{n-1} + s a_{n-2}$. What is $${askR ? "r" : "s"}$?`,
        value,
        {
          check: `(lambda a: ${askR ? "(a(4) * a(1) - a(3) * a(2)) // (a(3) * a(1) - a(2) * a(2))" : "(a(3) * a(3) - a(4) * a(2)) // (a(3) * a(1) - a(2) * a(2))"})(lambda n: ${A} * (${alpha}) ** n + (${B}) * (${beta}) ** n)`,
          explanation: `The powers ${alpha}ⁿ and ${beta}ⁿ are its solutions, so ${alpha} and ${beta} are the roots of x² = rx + s, which is ${factor(alpha)}${factor(beta)} = 0. So r = ${alpha} + ${beta} = ${r} and s = −(${alpha} × ${beta}) = ${s}.`,
          hints: [
            "Which roots does the characteristic equation need?",
            "x² − rx − s = (x − α)(x − β): match the coefficients.",
          ],
        },
      );
      return {
        ...item,
        wrong: mistakes(String(value), [String(-value), String(askR ? s : r), String(alpha * beta), String(value + 1)]),
      };
    },
  }),
  short({
    id: "dm.linear-recurrences.closed",
    concept: "dm.linear-recurrences",
    slot: "lr-roots",
    seconds: 150,
    make(rng) {
      const [alpha, beta] = roots(rng, [-2, -1, 1, 2, 3, 4]);
      const A = rng.pick([1, 2, 3, -1, -2]);
      const B = rng.pick([1, 2, 3, -1, -2]);
      const r = alpha + beta;
      const s = -alpha * beta;
      const a0 = A + B;
      const a1 = A * alpha + B * beta;
      const n = rng.int(10, 13);
      const value = A * alpha ** n + B * beta ** n;
      return number(
        `$a_0 = ${a0}$, $a_1 = ${a1}$ and $a_n = ${term(r, "a_{n-1}", true)}${term(s, "a_{n-2}", false)}$ for $n \\ge 2$. What is $a_{${n}}$?`,
        value,
        {
          check: `(lambda f: f(f, ${n}))(lambda f, n: [${a0}, ${a1}][n] if n < 2 else (${r}) * f(f, n - 1) + (${s}) * f(f, n - 2))`,
          explanation: `The characteristic equation has roots ${alpha} and ${beta}, so aₙ = A·(${alpha})ⁿ + B·(${beta})ⁿ. From a₀ = ${a0} and a₁ = ${a1}, A = ${A} and B = ${B}, so a${sub(n)} = ${A}·(${alpha})^${n} + ${B}·(${beta})^${n} = ${value}.`,
          hints: ["Find the roots of the characteristic equation.", "Fit A and B to a₀ and a₁, then put in n."],
        },
      );
    },
  }),
];

/** Fresh questions for Recurrences, made on demand from templates. */
export const generators = generated(templates);

import "server-only";
import { mistakes } from "@/content/algebra";
import { linear, nth, number, quick, short } from "@/content/make";
import { generated, type Generator } from "@/engine/learn/items";
import type { Rng } from "@/engine/review/random";

const reduce = "__import__('functools').reduce";

/** A number for a sum in an explanation: 5 + −3 written 5 − 3. */
const plus = (k: number) => (k < 0 ? `− ${-k}` : `+ ${k}`);
/** A number in plain text, with a true minus sign. */
const show = (k: number) => (k < 0 ? `−${-k}` : String(k));
/** A position as a subscript in plain text: u₁₂. */
const sub = (n: number) => [...String(n)].map((d) => "₀₁₂₃₄₅₆₇₈₉"[Number(d)]).join("");

/** A whole number from lo to hi that is not 0. */
function nonzero(rng: Rng, lo: number, hi: number): number {
  let k: number;
  do k = rng.int(lo, hi);
  while (k === 0);
  return k;
}

/** The terms u₁ to uₖ of uₙ₊₁ = a·uₙ + b from u₁. */
function walk(first: number, a: number, b: number, k: number): number[] {
  const out = [first];
  while (out.length < k) out.push(a * out.at(-1)! + b);
  return out;
}

const templates: Generator[] = [
  // The nth term.
  quick({
    id: "seq.nth-term.value",
    concept: "seq.nth-term",
    slot: "nt-formula",
    seconds: 35,
    make(rng) {
      if (rng.pick([true, false])) {
        const a = nonzero(rng, -6, 9);
        const b = nonzero(rng, -12, 12);
        const n = rng.int(8, 40);
        const value = a * n + b;
        const item = number(`A sequence has nth term $u_n = ${linear(a, "n", b)}$. What is $u_{${n}}$?`, value, {
          explanation: `Put n = ${n} into the formula: ${show(a)} × ${n} ${plus(b)} = ${value}.`,
          hints: [`Replace n by ${n}.`, "Multiply first, then add or take away."],
          check: `${a} * ${n} + ${b}`,
        });
        return {
          ...item,
          wrong: mistakes(String(value), [
            String(a * (n - 1) + b),
            String(a * n),
            String(a * n - b),
            String(a + n + b),
          ]),
        };
      }
      const c = nonzero(rng, -5, 5);
      const d = rng.int(-9, 9);
      const n = rng.int(4, 12);
      const value = n * n + c * n + d;
      const formula = `n^2 ${c < 0 ? "-" : "+"} ${Math.abs(c) === 1 ? "" : Math.abs(c)}n${d === 0 ? "" : ` ${d < 0 ? "-" : "+"} ${Math.abs(d)}`}`;
      const item = number(`A sequence has nth term $u_n = ${formula}$. What is $u_{${n}}$?`, value, {
        explanation: `Put n = ${n} into every n: ${n}² ${plus(c * n)}${d === 0 ? "" : ` ${plus(d)}`} = ${n * n} ${plus(c * n)}${d === 0 ? "" : ` ${plus(d)}`} = ${value}.`,
        hints: [`Replace every n by ${n}.`, "Square first, then do the rest."],
        check: `${n} ** 2 + ${c} * ${n} + ${d}`,
      });
      return {
        ...item,
        wrong: mistakes(String(value), [
          String(2 * n + c * n + d),
          String(n * n + c + d),
          String((n - 1) ** 2 + c * (n - 1) + d),
          String(n * n - c * n + d),
        ]),
      };
    },
  }),
  quick({
    id: "seq.nth-term.position",
    concept: "seq.nth-term",
    slot: "nt-is-term",
    seconds: 40,
    make(rng) {
      const a = rng.int(2, 9);
      const b = nonzero(rng, -10, 10);
      const m = rng.int(5, 60);
      const t = a * m + b;
      const item = number(
        `A sequence has nth term $u_n = ${linear(a, "n", b)}$. Which term is ${t}? Give its position $n$.`,
        m,
        {
          explanation: `Solve ${a}n ${plus(b)} = ${t}: ${a}n = ${t - b}, so n = ${m}.`,
          hints: [`Set the formula equal to ${t}.`, "Solve for n."],
          check: `(${t} - ${b}) / ${a}`,
        },
      );
      return {
        ...item,
        wrong: mistakes(String(m), [String(m + 1), String(m - 1), String(t), String(Math.round((t + b) / a))]),
      };
    },
  }),
  quick({
    id: "seq.nth-term.two-terms",
    concept: "seq.nth-term",
    slot: "nt-walk",
    seconds: 45,
    make(rng) {
      const p = nonzero(rng, -5, 8);
      const q = rng.int(-10, 10);
      const i = rng.int(2, 5);
      const j = i + rng.int(2, 6);
      const ui = p * i + q;
      const uj = p * j + q;
      const item = number(
        `A sequence has nth term $u_n = pn + q$, with $u_{${i}} = ${ui}$ and $u_{${j}} = ${uj}$. What is $p$?`,
        p,
        {
          explanation: `From the ${nth(i)} term to the ${nth(j)}, p is added ${j - i} times, so ${j - i}p = ${show(uj)} ${plus(-ui)} = ${show(uj - ui)} and p = ${show(p)}.`,
          hints: [`How many times is p added from u${sub(i)} to u${sub(j)}?`, "Divide the change by that number."],
          check: `(${uj} - ${ui}) / (${j} - ${i})`,
        },
      );
      return {
        ...item,
        wrong: mistakes(String(p), [
          String(uj - ui),
          String(q),
          String(-p),
          String(Math.round((uj - ui) / (j - i + 1))),
        ]),
      };
    },
  }),
  short({
    id: "seq.nth-term.find",
    concept: "seq.nth-term",
    slot: "nt-walk",
    seconds: 75,
    make(rng) {
      const d = nonzero(rng, -7, 9);
      const first = rng.int(-10, 15);
      const n = rng.int(20, 90);
      const terms = [0, 1, 2, 3].map((k) => first + k * d);
      const value = first + (n - 1) * d;
      return number(
        `A sequence begins ${terms.map(show).join(", ")} and changes by the same amount each time. What is its ${nth(n)} term?`,
        value,
        {
          explanation: `Each term is ${d < 0 ? `${-d} less than` : `${d} more than`} the one before, and ${n - 1} such steps lead from the first term to the ${nth(n)}: ${show(first)} ${plus((n - 1) * d)} = ${show(value)}. The nth term is ${d === 1 ? "" : d === -1 ? "−" : show(d)}n${first - d === 0 ? "" : ` ${plus(first - d)}`}.`,
          hints: ["By how much does each term change?", `How many changes lead from the first term to the ${nth(n)}?`],
          check: `${first} + (${n} - 1) * ${d}`,
        },
      );
    },
  }),

  // Term-to-term rules.
  quick({
    id: "seq.recurrence.terms",
    concept: "seq.recurrence",
    slot: "rc-rule",
    seconds: 40,
    make(rng) {
      const first = rng.int(-3, 6);
      const a = rng.pick([2, 3, -1, -2]);
      let b: number;
      // |b| from 4 to 7, and never a rule that leaves the first term where it is.
      do b = rng.pick([-1, 1]) * rng.int(4, 7);
      while (a * first + b === first);
      const k = rng.int(3, 5);
      const us = walk(first, a, b, k + 1);
      const value = us[k - 1];
      const rule = `u_{n+1} = ${a === -1 ? "-" : a}u_n ${b < 0 ? "-" : "+"} ${Math.abs(b)}`;
      const item = number(`$u_1 = ${first}$ and $${rule}$. What is $u_${k}$?`, value, {
        explanation: `Apply the rule ${k - 1} times from u₁ = ${first}: the terms are ${us.slice(0, k).join(", ")}, so u${"₀₁₂₃₄₅₆₇₈₉"[k]} = ${value}.`,
        hints: [
          "Find u₂ first, then the next.",
          `Each term is ${a} times the one before, ${b < 0 ? `take away ${-b}` : `plus ${b}`}.`,
        ],
        check: `${reduce}(lambda u, _: ${a} * u + ${b}, range(${k - 1}), ${first})`,
      });
      return {
        ...item,
        wrong: mistakes(String(value), [
          String(us[k - 2]),
          String(us[k]),
          String(a * first + b * (k - 1)),
          String(value + b),
        ]),
      };
    },
  }),
  quick({
    id: "seq.recurrence.period",
    concept: "seq.recurrence",
    slot: "rc-repeat",
    seconds: 45,
    make(rng) {
      const n = rng.int(20, 99);
      if (rng.pick([true, false])) {
        const s = rng.int(5, 20);
        const half = s % 2 === 0 ? [s / 2] : [];
        const c = rng.pick(Array.from({ length: s - 1 }, (_, i) => i + 1).filter((k) => !half.includes(k)));
        const value = n % 2 === 1 ? c : s - c;
        const item = number(`$u_1 = ${c}$ and $u_{n+1} = ${s} - u_n$. What is $u_{${n}}$?`, value, {
          explanation: `The terms go ${c}, ${s - c}, ${c}, ${s - c} and repeat every two: odd positions hold ${c} and even ones ${s - c}. ${n} is ${n % 2 === 1 ? "odd" : "even"}, so the ${nth(n)} term is ${value}.`,
          hints: ["Write the first four terms.", `Is ${n} odd or even?`],
          check: `${reduce}(lambda u, _: ${s} - u, range(${n - 1}), ${c})`,
        });
        return { ...item, wrong: mistakes(String(value), [String(s - value), String(s), String(n), String(c + s)]) };
      }
      const f = rng.pick(["sin", "cos"] as const);
      const cycle = f === "sin" ? [0, 1, 0, -1] : [1, 0, -1, 0];
      const value = cycle[n % 4];
      const item = number(`A sequence has $u_n = \\${f}\\left(\\dfrac{n\\pi}{2}\\right)$. What is $u_{${n}}$?`, value, {
        explanation: `Each step turns a quarter of the unit circle, so the terms go ${[1, 2, 3, 4].map((k) => cycle[k % 4]).join(", ")} and repeat every 4. ${n} = 4 × ${Math.floor(n / 4)} + ${n % 4}, ${n % 4 === 0 ? "a remainder of 0, so the term is the same as the 4th" : `so the term is the same as the ${nth(n % 4)}`}: ${show(value)}.`,
        hints: [
          "Write the first four terms.",
          `Divide ${n} by 4 and use the remainder; a remainder of 0 means the 4th term.`,
        ],
        check: `round(__import__('math').${f}(${n} * __import__('math').pi / 2))`,
      });
      return { ...item, wrong: mistakes(String(value), [...[1, 0, -1].map(String), String(n)]) };
    },
  }),
  quick({
    id: "seq.recurrence.backwards",
    concept: "seq.recurrence",
    slot: "rc-rule",
    seconds: 45,
    make(rng) {
      const a = rng.pick([2, 3]);
      const b = nonzero(rng, -5, 5);
      const first = rng.int(1, 9);
      const [u1, u2, u3] = walk(first, a, b, 3);
      const item = number(
        `$u_{n+1} = ${a}u_n ${b < 0 ? "-" : "+"} ${Math.abs(b)}$ and $u_3 = ${u3}$. What is $u_1$?`,
        u1,
        {
          explanation: `Undo the rule: ${b < 0 ? `add ${-b}` : `take away ${b}`}, then divide by ${a}. u₂ = (${u3} ${plus(-b)}) ÷ ${a} = ${u2}, and u₁ = (${u2} ${plus(-b)}) ÷ ${a} = ${u1}.`,
          hints: ["What does the rule do to a term? Undo it.", "Go back one step to u₂ first."],
          check: `((${u3} - ${b}) / ${a} - ${b}) / ${a}`,
        },
      );
      return {
        ...item,
        wrong: mistakes(String(u1), [String(u2), String(a * u3 + b), String(u3 - 2 * b), String(u1 + 1)]),
      };
    },
  }),
  short({
    id: "seq.recurrence.walk",
    concept: "seq.recurrence",
    slot: "rc-rule",
    seconds: 75,
    make(rng) {
      const first = rng.int(-2, 4);
      const a = rng.pick([2, 3, -2]);
      let b: number;
      // |b| from 4 to 7, and never a rule that leaves the first term where it is.
      do b = rng.pick([-1, 1]) * rng.int(4, 7);
      while (a * first + b === first);
      const us = walk(first, a, b, 6);
      return number(
        `$u_1 = ${first}$ and $u_{n+1} = ${a}u_n ${b < 0 ? "-" : "+"} ${Math.abs(b)}$. What is $u_6$?`,
        us[5],
        {
          explanation: `Apply the rule five times: ${us.join(", ")}. So u₆ = ${us[5]}.`,
          hints: ["Work out the terms one at a time.", "Keep track of the signs."],
          check: `${reduce}(lambda u, _: ${a} * u + ${b}, range(5), ${first})`,
        },
      );
    },
  }),
];

export const generators = generated(templates);

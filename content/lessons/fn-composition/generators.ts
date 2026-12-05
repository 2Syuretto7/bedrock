import "server-only";
import { mistakes, nonZero, plain, put, texSpaced, type Term } from "@/content/algebra";
import { expression, linear, number, quick, short } from "@/content/make";
import { generated, type Generator } from "@/engine/learn/items";

/** ax + b as terms. */
const line = (a: number, b: number): Term[] => [
  [a, "x"],
  [b, ""],
];

const templates: Generator[] = [
  // Composite functions.
  quick({
    id: "fn.composition.evaluate",
    concept: "fn.composition",
    slot: "co-evaluate",
    seconds: 45,
    make(rng) {
      const a = nonZero(rng, -4, 5);
      const b = nonZero(rng, -6, 6);
      const square = rng.int(0, 1) === 0;
      const c = rng.int(2, 4);
      const d = nonZero(rng, -5, 5);
      const n = nonZero(rng, -4, 5);
      const f = (x: number) => a * x + b;
      const g = (x: number) => (square ? x * x : c * x + d);
      const gText = square ? "x^2" : texSpaced(line(c, d));
      const outer = rng.pick(["f", "g"] as const);
      const answer = outer === "f" ? f(g(n)) : g(f(n));
      const other = outer === "f" ? g(f(n)) : f(g(n));
      const inside = outer === "f" ? g(n) : f(n);
      const item = number(
        `Let $f(x) = ${texSpaced(line(a, b))}$ and $g(x) = ${gText}$. What is $${outer === "f" ? `f(g(${n}))` : `g(f(${n}))`}$?`,
        answer,
        {
          explanation: plain(
            `Inside first: ${outer === "f" ? `g(${n})` : `f(${n})`} = ${inside}. Then ${outer}(${inside}) = ${answer}. The other order would give ${other}.`,
          ),
          hints: [
            `Work out ${outer === "f" ? `g(${plain(String(n))})` : `f(${plain(String(n))})`} first.`,
            `Then put that into ${outer}.`,
          ],
          check:
            outer === "f"
              ? `(lambda x: (${a})*x + (${b}))(${square ? `(${n})**2` : `(${c})*(${n}) + (${d})`})`
              : `(lambda x: ${square ? "x**2" : `(${c})*x + (${d})`})((${a})*(${n}) + (${b}))`,
        },
      );
      return { ...item, wrong: mistakes(String(answer), [String(other), String(f(n) + g(n)), String(inside)]) };
    },
  }),
  quick({
    id: "fn.composition.rule",
    concept: "fn.composition",
    slot: "co-formula",
    seconds: 55,
    make(rng) {
      for (;;) {
        const a = rng.int(2, 5);
        const b = nonZero(rng, -7, 7);
        const c = rng.int(2, 5) * (rng.int(0, 2) === 0 ? -1 : 1);
        const d = nonZero(rng, -7, 7);
        if (a * d + b === 0 || c * b + d === 0) continue;
        const outer = rng.pick(["f", "g"] as const);
        // f(g(x)) = a(cx + d) + b, and g(f(x)) = c(ax + b) + d.
        const answer = outer === "f" ? linear(a * c, "x", a * d + b) : linear(a * c, "x", c * b + d);
        const other = outer === "f" ? linear(a * c, "x", c * b + d) : linear(a * c, "x", a * d + b);
        const dropped = linear(a * c, "x", d + b);
        const name = outer === "f" ? "f(g(x))" : "g(f(x))";
        const item = expression(
          `Let $f(x) = ${texSpaced(line(a, b))}$ and $g(x) = ${texSpaced(line(c, d))}$. Write $${name}$ as simply as you can.`,
          answer,
          {
            explanation: plain(
              outer === "f"
                ? `g is inside, so put ${texSpaced(line(c, d))}, in a bracket, in place of x in f: ${a}(${texSpaced(line(c, d))}) + ${put(b)} = ${texSpaced(line(a * c, a * d))} + ${put(b)} = ${texSpaced(line(a * c, a * d + b))}.`
                : `f is inside, so put ${texSpaced(line(a, b))}, in a bracket, in place of x in g: ${c}(${texSpaced(line(a, b))}) + ${put(d)} = ${texSpaced(line(a * c, c * b))} + ${put(d)} = ${texSpaced(line(a * c, c * b + d))}.`,
            ),
            hints: ["Which function is inside?", "Put the whole of the inside function in a bracket, then expand."],
            check: outer === "f" ? `${a}*((${c})*x + (${d})) + (${b})` : `(${c})*(${a}*x + (${b})) + (${d})`,
            form: "expanded",
          },
        );
        return { ...item, wrong: mistakes(answer, [other, dropped, linear(a + c, "x", b + d)]) };
      }
    },
  }),
  short({
    id: "fn.composition.solve",
    concept: "fn.composition",
    slot: "co-formula",
    seconds: 75,
    make(rng) {
      const a = rng.int(2, 5);
      const b = nonZero(rng, -9, 9);
      const c = rng.pick([1, 2, 3, -1]);
      const d = nonZero(rng, -6, 6);
      const x = rng.int(-5, 9);
      const target = a * (c * x + d) + b;
      return number(
        `Let $f(x) = ${texSpaced(line(a, b))}$ and $g(x) = ${texSpaced(line(c, d))}$. For which $x$ is $f(g(x)) = ${target}$?`,
        x,
        {
          explanation: plain(
            `f(g(x)) = ${a}(${texSpaced(line(c, d))}) + ${put(b)} = ${texSpaced(line(a * c, a * d + b))}. Setting that equal to ${target}: ${a * c}x = ${target - a * d - b}, so x = ${x}.`,
          ),
          hints: ["Write f(g(x)) as one rule first.", "Then solve the equation."],
          check: `(${target} - (${a * d + b}))/(${a * c})`,
        },
      );
    },
  }),
  short({
    id: "fn.composition.unknown",
    concept: "fn.composition",
    slot: "co-formula",
    seconds: 90,
    make(rng) {
      const a = nonZero(rng, -4, 5);
      const b = nonZero(rng, -9, 12);
      const c = rng.int(2, 4);
      const d = nonZero(rng, -6, 6);
      const n = nonZero(rng, -3, 6);
      const outer = rng.pick(["f", "g"] as const);
      // The unknown k is b, the number term of f.
      const value = outer === "f" ? a * (c * n + d) + b : c * (a * n + b) + d;
      return number(
        `Let $f(x) = ${a === 1 ? "" : a === -1 ? "-" : a}x + k$ and $g(x) = ${texSpaced(line(c, d))}$, where $k$ is a number. If $${outer === "f" ? `f(g(${n}))` : `g(f(${n}))`} = ${value}$, what is $k$?`,
        b,
        {
          explanation: plain(
            outer === "f"
              ? `g(${n}) = ${c * n + d}, so f(g(${n})) = ${a} × ${put(c * n + d)} + k = ${a * (c * n + d)} + k. That is ${value}, so k = ${b}.`
              : `f(${n}) = ${a * n} + k, so g(f(${n})) = ${c}(${a * n} + k) + ${put(d)} = ${c * a * n + d} + ${c}k. That is ${value}, so ${c}k = ${c * b} and k = ${b}.`,
          ),
          hints: ["Work out the inside function first, keeping k as a letter.", "That leaves an equation in k."],
          check:
            outer === "f" ? `${value} - (${a})*((${c})*(${n}) + (${d}))` : `((${value} - (${d}))/${c} - (${a})*(${n}))`,
        },
      );
    },
  }),

  // Inverse functions.
  quick({
    id: "fn.inverse.value",
    concept: "fn.inverse",
    slot: "in-find",
    seconds: 40,
    make(rng) {
      const a = rng.int(2, 6);
      const b = nonZero(rng, -9, 9);
      const x = rng.int(-5, 12);
      const target = a * x + b;
      const name = rng.pick(["f", "g", "h"]);
      const item = number(`Let $${name}(x) = ${texSpaced(line(a, b))}$. What is $${name}^{-1}(${target})$?`, x, {
        explanation: plain(
          `${name}⁻¹(${target}) is the input that ${name} turns into ${target}: ${texSpaced(line(a, b))} = ${target}, so ${a}x = ${target - b} and x = ${x}.`,
        ),
        hints: [
          `Which input gives the output ${plain(String(target))}?`,
          `Undo the ${b < 0 ? "−" : "+"} ${Math.abs(b)}, then the × ${a}.`,
        ],
        check: `(${target} - (${b}))/${a}`,
      });
      const plus = (target + b) / a;
      return {
        ...item,
        wrong: mistakes(String(x), [
          String(a * target + b),
          ...(Number.isInteger(plus) ? [String(plus)] : []),
          String(target - b),
          String(-x),
        ]).slice(0, 3),
      };
    },
  }),
  quick({
    id: "fn.inverse.rule",
    concept: "fn.inverse",
    slot: "in-find",
    seconds: 55,
    make(rng) {
      const a = rng.int(2, 7);
      const b = nonZero(rng, -9, 9);
      const name = rng.pick(["f", "g", "h"]);
      const answer = `\\frac{${linear(1, "x", -b)}}{${a}}`;
      const item = expression(`Let $${name}(x) = ${texSpaced(line(a, b))}$. Write $${name}^{-1}(x)$.`, answer, {
        explanation: plain(
          `Write y = ${texSpaced(line(a, b))} and make x the subject: ${a}x = y ${b < 0 ? "+" : "−"} ${Math.abs(b)}, so x = (y ${b < 0 ? "+" : "−"} ${Math.abs(b)}) ÷ ${a}. Naming the input x again, ${name}⁻¹(x) = (${texSpaced(line(1, -b))}) ÷ ${a}.`,
        ),
        hints: [
          `Write y = ${plain(texSpaced(line(a, b)))} and solve for x.`,
          `Undo the ${b < 0 ? "−" : "+"} ${Math.abs(b)} before the × ${a}.`,
        ],
        check: `(x - (${b}))/${a}`,
      });
      return {
        ...item,
        wrong: mistakes(answer, [
          `\\frac{${linear(1, "x", b)}}{${a}}`,
          linear(a, "x", -b),
          `\\frac{x}{${a}}${b < 0 ? "+" : "-"}${Math.abs(b)}`,
        ]),
      };
    },
  }),
  short({
    id: "fn.inverse.chain",
    concept: "fn.inverse",
    slot: "in-reverse",
    seconds: 90,
    make(rng) {
      const a = rng.int(2, 5);
      const b = nonZero(rng, -9, 9);
      const c = rng.int(2, 4);
      const d = nonZero(rng, -6, 6);
      const x = rng.int(-4, 9);
      const middle = c * x + d;
      const target = a * middle + b;
      return number(
        `Let $f(x) = ${texSpaced(line(a, b))}$ and $g(x) = ${texSpaced(line(c, d))}$, and let $h(x) = f(g(x))$. What is $h^{-1}(${target})$?`,
        x,
        {
          explanation: plain(
            `h⁻¹(${target}) is the x with f(g(x)) = ${target}. Undo f first: (${target} − ${put(b)}) ÷ ${a} = ${middle}, so g(x) = ${middle}. Then undo g: (${middle} − ${put(d)}) ÷ ${c} = ${x}.`,
          ),
          hints: ["The last function applied is the first undone.", "Find what g(x) must be, then find x."],
          check: `((${target} - (${b}))/${a} - (${d}))/${c}`,
        },
      );
    },
  }),
  short({
    id: "fn.inverse.meet",
    concept: "fn.inverse",
    slot: "in-notation",
    seconds: 90,
    make(rng) {
      const a = rng.int(2, 5);
      const x = nonZero(rng, -8, 8);
      const b = x * (1 - a);
      const name = rng.pick(["f", "g", "h"]);
      return number(
        `Let $${name}(x) = ${texSpaced(line(a, b))}$. For which $x$ is $${name}(x) = ${name}^{-1}(x)$?`,
        x,
        {
          explanation: plain(
            `${name}⁻¹(x) = (${texSpaced(line(1, -b))}) ÷ ${a}. Setting ${texSpaced(line(a, b))} equal to it and multiplying by ${a}: ${texSpaced(line(a * a, a * b))} = ${texSpaced(line(1, -b))}, so ${a * a - 1}x = ${-b * (a + 1)} and x = ${x}. There ${name}(x) = x, so the two graphs meet on the line y = x.`,
          ),
          hints: [`Find ${name}⁻¹(x) first.`, "Set the two rules equal and clear the fraction."],
          check: `(-(${b})*${a} - (${b}))/(${a}**2 - 1)`,
        },
      );
    },
  }),
];

export const generators = generated(templates);

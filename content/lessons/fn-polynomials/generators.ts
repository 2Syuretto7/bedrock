import "server-only";
import { mistakes, nonZero, plain, put, texSpaced, type Term } from "@/content/algebra";
import { expression, linear, number, quick, short } from "@/content/make";
import { generated, type Generator } from "@/engine/learn/items";

/** x² + bx + c as terms. */
const quadratic = (b: number, c: number): Term[] => [
  [1, "x^2"],
  [b, "x"],
  [c, ""],
];

/** x − r as LaTeX, for a factor: x - 3, x + 2, or x for r = 0. */
const factor = (r: number) => linear(1, "x", -r).replace(/([+-])/, " $1 ");

/** x − r in a bracket, or x alone when r is 0, for a product of factors. */
const bracket = (r: number) => (r === 0 ? "x" : `(${factor(r)})`);

/** Powers as superscripts, for plain explanations. */
const SUP = ["", "", "²", "³", "⁴", "⁵", "⁶"];

const templates: Generator[] = [
  // The vertex.
  quick({
    id: "fn.vertex.complete",
    concept: "fn.vertex",
    slot: "vx-complete",
    seconds: 50,
    make(rng) {
      const p = nonZero(rng, -6, 6);
      const c = rng.int(-9, 12);
      const q = c - p * p;
      const ask = rng.pick(["p", "q"] as const);
      const answer = ask === "p" ? p : q;
      const item = number(
        `Write $${texSpaced(quadratic(2 * p, c))}$ in the form $(x + p)^2 + q$. What is $${ask}$?`,
        answer,
        {
          explanation: plain(
            `Half of ${2 * p} is ${p}, and (${linear(1, "x", p).replace(/([+-])/, " $1 ")})² = ${texSpaced(quadratic(2 * p, p * p))}. That has ${p * p} where ${c} is wanted, so ${texSpaced(quadratic(2 * p, c))} = (${linear(1, "x", p).replace(/([+-])/, " $1 ")})²${q === 0 ? "" : ` ${q < 0 ? "−" : "+"} ${Math.abs(q)}`}: p = ${p} and q = ${q}.`,
          ),
          hints: [`Halve ${plain(String(2 * p))} to find p.`, "Expand (x + p)² and compare the numbers."],
          check: ask === "p" ? `${2 * p}/2` : `${c} - (${2 * p}/2)**2`,
        },
      );
      return {
        ...item,
        wrong: mistakes(
          String(answer),
          ask === "p" ? [String(-p), String(2 * p), String(p * p)] : [String(c), String(c + p * p), String(-p * p)],
        ),
      };
    },
  }),
  quick({
    id: "fn.vertex.read",
    concept: "fn.vertex",
    slot: "vx-vertex",
    seconds: 35,
    make(rng) {
      const h = nonZero(rng, -8, 8);
      const k = nonZero(rng, -9, 9);
      const ask = rng.pick(["value", "where"] as const);
      const shape = `(${factor(h)})^2 ${k < 0 ? "-" : "+"} ${Math.abs(k)}`;
      const answer = ask === "value" ? k : h;
      const item = number(
        ask === "value"
          ? `What is the least value of $${shape}$?`
          : `At which value of $x$ does $y = ${shape}$ take its least value?`,
        answer,
        {
          explanation: plain(
            `The square is never below 0, and is 0 when ${factor(h)} = 0, at x = ${h}. So the least value is ${k}, at x = ${h}: the vertex is (${h}, ${k}).`,
          ),
          hints: ["What is the smallest a square can be?", "When is the squared bracket 0?"],
          check: ask === "value" ? `min((x - (${h}))**2 + (${k}) for x in range(-50, 50))` : `${h}`,
        },
      );
      return {
        ...item,
        wrong: mistakes(String(answer), [
          String(-answer),
          String(ask === "value" ? h : k),
          String(-(ask === "value" ? h : k)),
        ]),
      };
    },
  }),
  short({
    id: "fn.vertex.least",
    concept: "fn.vertex",
    slot: "vx-vertex",
    seconds: 75,
    make(rng) {
      const p = nonZero(rng, -6, 6);
      const c = rng.int(-10, 20);
      const name = rng.pick(["f", "g", "h"]);
      const least = c - p * p;
      return number(
        `What is the smallest number in the range of $${name}(x) = ${texSpaced(quadratic(2 * p, c))}$?`,
        least,
        {
          explanation: plain(
            `Complete the square: ${texSpaced(quadratic(2 * p, c))} = (${linear(1, "x", p).replace(/([+-])/, " $1 ")})²${least === 0 ? "" : ` ${least < 0 ? "−" : "+"} ${Math.abs(least)}`}. The square is never negative and is 0 at x = ${-p}, so the smallest output is ${least}.`,
          ),
          hints: ["Complete the square.", "What is the least the squared bracket can be?"],
          check: `min(x*x + (${2 * p})*x + (${c}) for x in range(-50, 50))`,
        },
      );
    },
  }),
  short({
    id: "fn.vertex.from-roots",
    concept: "fn.vertex",
    slot: "vx-symmetry",
    seconds: 75,
    make(rng) {
      const r = rng.int(-8, 6);
      const s = r + 2 * rng.int(1, 6);
      const m = (r + s) / 2;
      const least = (m - r) * (m - s);
      const ask = rng.pick(["x", "value"] as const);
      return number(
        `A parabola $y = x^2 + bx + c$ crosses the x-axis at $x = ${r}$ and $x = ${s}$. ${
          ask === "x" ? "At what x is its vertex?" : "What is the least value of $y$?"
        }`,
        ask === "x" ? m : least,
        {
          explanation: plain(
            `The vertex is halfway between the roots, at x = (${r} + ${put(s)}) ÷ 2 = ${m}.${
              ask === "x"
                ? ""
                : ` The rule is y = ${bracket(r)}${bracket(s)}, so its least value is (${m} − ${put(r)})(${m} − ${put(s)}) = ${least}.`
            }`,
          ),
          hints: [
            "Where is the vertex, compared with the roots?",
            ask === "x"
              ? "Halfway between two numbers is their mean."
              : "Write the rule from its roots, then put in the vertex's x.",
          ],
          check: ask === "x" ? `(${r} + ${s})/2` : `min((x - (${r}))*(x - (${s})) for x in range(-50, 50))`,
        },
      );
    },
  }),

  // Polynomials.
  quick({
    id: "fn.polynomials.degree",
    concept: "fn.polynomials",
    slot: "pl-degree",
    seconds: 35,
    make(rng) {
      for (;;) {
        const powers = rng.shuffle([0, 1, 2, 3, 4, 5, 6]).slice(0, rng.int(3, 4));
        const terms = powers.map((k) => ({ k, c: nonZero(rng, -7, 7) }));
        const top = terms.reduce((best, t) => (t.k > best.k ? t : best));
        // The highest power is never written first, so the order matters.
        if (terms[0].k === top.k) continue;
        const ask = rng.pick(["degree", "leading coefficient"] as const);
        const answer = ask === "degree" ? top.k : top.c;
        const tex = texSpaced(terms.map((t): Term => [t.c, t.k === 0 ? "" : t.k === 1 ? "x" : `x^${t.k}`]));
        const item = number(`What is the ${ask} of $${tex}$?`, answer, {
          explanation: plain(
            `The leading term is the one with the highest power, ${top.c === 1 ? "" : top.c === -1 ? "-" : top.c}x${SUP[top.k]}, wherever it is written. So the degree is ${top.k} and the leading coefficient is ${top.c}.`,
          ),
          hints: ["Look for the highest power of x.", "The order the terms are written in does not matter."],
          check:
            ask === "degree"
              ? `max(k for c, k in [${terms.map((t) => `(${t.c}, ${t.k})`).join(", ")}] if c != 0)`
              : `max([${terms.map((t) => `(${t.c}, ${t.k})`).join(", ")}], key=lambda t: t[1])[0]`,
        });
        const first = terms[0];
        const wrong = mistakes(
          String(answer),
          ask === "degree"
            ? [String(first.k), String(terms.length), String(top.k + 1)]
            : [String(first.c), String(-top.c), String(top.k)],
        );
        if (wrong.length < 3) continue;
        return { ...item, wrong };
      }
    },
  }),
  quick({
    id: "fn.polynomials.intercept",
    concept: "fn.polynomials",
    slot: "pl-roots",
    seconds: 40,
    make(rng) {
      for (;;) {
        const roots = [nonZero(rng, -4, 4), nonZero(rng, -4, 4), nonZero(rng, -4, 4)];
        const lead = rng.pick([1, -1]);
        const product = roots.reduce((p, r) => p * -r, lead);
        const distinct = new Set(roots).size;
        const ask = rng.pick(["intercept", "count"] as const);
        const shown = `${lead < 0 ? "-" : ""}${roots.map((r) => bracket(r)).join("")}`;
        const answer = ask === "intercept" ? product : distinct;
        const item = number(
          ask === "intercept"
            ? `The graph of $y = ${shown}$ crosses the y-axis at $(0, k)$. What is $k$?`
            : `How many different roots has $${shown}$?`,
          answer,
          {
            explanation: plain(
              ask === "intercept"
                ? `On the y-axis x = 0, so k = ${lead < 0 ? "−" : ""}${roots.map((r) => `(0 ${r < 0 ? "+" : "−"} ${Math.abs(r)})`).join("")} = ${product}.`
                : `It is 0 exactly when a factor is, at x = ${[...new Set(roots)].join(", x = ")}. A repeated factor gives one root, so there are ${distinct}.`,
            ),
            hints:
              ask === "intercept"
                ? ["On the y-axis, x = 0.", "Count the negative factors to find the sign."]
                : ["Which values of x make a factor 0?", "Count each different number once."],
            check:
              ask === "intercept"
                ? `(${lead})*${roots.map((r) => `(0 - (${r}))`).join("*")}`
                : `len({${roots.join(", ")}})`,
          },
        );
        const wrong = mistakes(
          String(answer),
          ask === "intercept"
            ? [String(-product), String(roots.reduce((p, r) => p * r, 1)), String(roots.reduce((s, r) => s + r, 0))]
            : ["1", "2", "3", "6"].filter((w) => w !== String(answer)),
        );
        if (wrong.length < 3) continue;
        return { ...item, wrong: wrong.slice(0, 3) };
      }
    },
  }),
  short({
    id: "fn.polynomials.coefficient",
    concept: "fn.polynomials",
    slot: "pl-roots",
    seconds: 90,
    make(rng) {
      const roots = rng.shuffle([-4, -3, -2, -1, 1, 2, 3, 4, 5]).slice(0, 3);
      const ask = rng.pick(["b", "d"] as const);
      const b = -(roots[0] + roots[1] + roots[2]);
      const d = -roots[0] * roots[1] * roots[2];
      const answer = ask === "b" ? b : d;
      return number(
        `The cubic $x^3 + bx^2 + cx + d$ has roots ${roots
          .map((r) => `$${r}$`)
          .join(", ")
          .replace(/, ([^,]*)$/, " and $1")}. What is $${ask}$?`,
        answer,
        {
          explanation: plain(
            `With those roots and leading coefficient 1, the cubic is ${roots.map((r) => bracket(r)).join("")}. ${
              ask === "d"
                ? `d is its value at x = 0: ${roots.map((r) => `(${-r})`).join(" × ")} = ${d}.`
                : `The x² terms come from x times x times each number in the brackets, so b = ${roots.map((r) => `(${-r})`).join(" + ")} = ${b}.`
            }`,
          ),
          hints: [
            "Write the cubic as a product of three factors.",
            ask === "d"
              ? "d is the cubic's value at 0."
              : "Which products of three terms, one from each bracket, give x²?",
          ],
          check: ask === "d" ? roots.map((r) => `(0 - (${r}))`).join("*") : `-(${roots.join(" + ")})`,
        },
      );
    },
  }),

  // The factor theorem.
  quick({
    id: "fn.factor-theorem.k",
    concept: "fn.factor-theorem",
    slot: "ft-parameter",
    seconds: 50,
    make(rng) {
      for (;;) {
        const a = nonZero(rng, -3, 3);
        const b = rng.int(-5, 5);
        const k = nonZero(rng, -9, 9);
        const d = -(a ** 3 + b * a * a + k * a);
        if (d === 0 || Math.abs(d) > 40) continue;
        const front = texSpaced([
          [1, "x^3"],
          [b, "x^2"],
        ]);
        const item = number(
          `$${factor(a)}$ is a factor of $${front} + kx ${d < 0 ? "-" : "+"} ${Math.abs(d)}$. What is $k$?`,
          k,
          {
            explanation: plain(
              `By the factor theorem the polynomial is 0 at x = ${a}: ${a ** 3} + ${put(b * a * a)} + ${put(a)}k + ${put(d)} = 0, so ${put(a)}k = ${-(a ** 3 + b * a * a + d)} and k = ${k}.`,
            ),
            hints: [
              `${plain(factor(a))} is a factor exactly when the polynomial is 0 at x = ${plain(String(a))}.`,
              "Put that x in and solve for k.",
            ],
            check: `[k for k in range(-60, 61) if (${a})**3 + (${b})*(${a})**2 + k*(${a}) + (${d}) == 0][0]`,
          },
        );
        const wrong = mistakes(String(k), [String(-k), String(k + 1), String(k - 1)]);
        return { ...item, wrong };
      }
    },
  }),
  quick({
    id: "fn.factor-theorem.quotient",
    concept: "fn.factor-theorem",
    slot: "ft-factorise",
    seconds: 60,
    make(rng) {
      const [r, s, t] = rng.shuffle([-4, -3, -2, -1, 1, 2, 3, 4]).slice(0, 3);
      const cubic: Term[] = [
        [1, "x^3"],
        [-(r + s + t), "x^2"],
        [r * s + r * t + s * t, "x"],
        [-r * s * t, ""],
      ];
      const answer = texSpaced(quadratic(-(s + t), s * t)).replace(/\s/g, "");
      const item = expression(
        `Complete $${texSpaced(cubic)} = (${factor(r)})(\\ldots)$. What goes in the second bracket?`,
        answer,
        {
          explanation: plain(
            `x = ${r} is a root, so ${factor(r)} is a factor. Matching numbers, the other factor is ${texSpaced(quadratic(-(s + t), s * t))}, which is ${bracket(s)}${bracket(t)}; expanding (${factor(r)})(${texSpaced(quadratic(-(s + t), s * t))}) gives the cubic back.`,
          ),
          hints: ["Write the bracket as x² + px + q.", "Expand and match the number term first."],
          check: `x**2 - (${s + t})*x + (${s * t})`,
          form: "expanded",
        },
      );
      return {
        ...item,
        wrong: mistakes(answer, [
          texSpaced(quadratic(s + t, s * t)).replace(/\s/g, ""),
          texSpaced(quadratic(-(s + t), -s * t)).replace(/\s/g, ""),
          texSpaced(quadratic(-(r + s + t), s * t)).replace(/\s/g, ""),
        ]),
      };
    },
  }),
  short({
    id: "fn.factor-theorem.roots",
    concept: "fn.factor-theorem",
    slot: "ft-factorise",
    seconds: 120,
    make(rng) {
      const [r, s, t] = rng.shuffle([-5, -4, -3, -2, -1, 1, 2, 3, 4, 5]).slice(0, 3);
      const b = -(r + s + t);
      const c = r * s + r * t + s * t;
      const d = -r * s * t;
      const cubic: Term[] = [
        [1, "x^3"],
        [b, "x^2"],
        [c, "x"],
        [d, ""],
      ];
      const ask = rng.pick(["largest", "smallest"] as const);
      const answer = ask === "largest" ? Math.max(r, s, t) : Math.min(r, s, t);
      return number(`The cubic $${texSpaced(cubic)}$ has the root $${r}$. What is its ${ask} root?`, answer, {
        explanation: plain(
          `By the factor theorem ${factor(r)} is a factor, and matching numbers gives ${texSpaced(cubic)} = (${factor(r)})(${texSpaced(quadratic(-(s + t), s * t))}) = (${factor(r)})${bracket(s)}${bracket(t)}. The roots are ${r}, ${s} and ${t}, and the ${ask} is ${answer}.`,
        ),
        hints: [`Write the cubic as (${plain(factor(r))}) times a quadratic.`, "Then factorise the quadratic."],
        check: `${ask === "largest" ? "max" : "min"}(x for x in range(-30, 31) if x**3 + (${b})*x**2 + (${c})*x + (${d}) == 0)`,
      });
    },
  }),
];

export const generators = generated(templates);

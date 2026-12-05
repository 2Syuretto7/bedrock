import "server-only";
import { mistakes, nonZero, plain, put, texSpaced, type Term } from "@/content/algebra";
import { expression, number, quick, short } from "@/content/make";
import { generated, type Generator } from "@/engine/learn/items";
import type { Rng } from "@/engine/review/random";

/** x − h as LaTeX, for inside a bracket: x - 3, x + 2, or x. */
const less = (h: number) => (h === 0 ? "x" : `x ${h > 0 ? "-" : "+"} ${Math.abs(h)}`);

/** x − r in a bracket, or x alone when r is 0, for a product of factors. */
const br = (r: number) => (r === 0 ? "x" : `(${less(r)})`);

/** + k or − k as LaTeX, after a term; nothing for 0. */
const plus = (k: number) => (k === 0 ? "" : ` ${k > 0 ? "+" : "-"} ${Math.abs(k)}`);

/** Two different whole-number roots and the quadratic x² + bx + c with them. */
function rootsOf(rng: Rng) {
  for (;;) {
    const r = rng.int(-7, 7);
    const s = rng.int(-7, 7);
    if (r >= s) continue;
    return { r, s, b: -(r + s), c: r * s };
  }
}

const quadratic = (b: number, c: number): Term[] => [
  [1, "x^2"],
  [b, "x"],
  [c, ""],
];

const templates: Generator[] = [
  // Translations.
  quick({
    id: "fn.translation.point",
    concept: "fn.translation",
    slot: "tr-points",
    seconds: 45,
    make(rng) {
      const a = rng.int(-5, 6);
      const b = rng.int(-6, 8);
      const h = nonZero(rng, -5, 5);
      const k = nonZero(rng, -6, 6);
      const name = rng.pick(["f", "g"]);
      const ask = rng.pick(["x", "y"] as const);
      const answer = ask === "x" ? a + h : b + k;
      const item = number(
        `The point $(${a}, ${b})$ is on the graph of $y = ${name}(x)$. Which point must be on the graph of $y = ${name}(${less(h)})${plus(k)}$? Give its ${ask}-coordinate.`,
        answer,
        {
          explanation: plain(
            `${name}(${less(h)}) moves the graph ${Math.abs(h)} to the ${h > 0 ? "right" : "left"}, and ${k > 0 ? "+" : "−"} ${Math.abs(k)} moves it ${Math.abs(k)} ${k > 0 ? "up" : "down"}. So (${a}, ${b}) moves to (${a + h}, ${b + k}). Check: ${name}((${a + h}) − ${put(h)})${plus(k).replace("-", "−")} = ${name}(${a})${plus(k).replace("-", "−")} = ${b + k}.`,
          ),
          hints: ["Which way does the change inside the bracket move the graph?", "The point moves with the graph."],
          check: ask === "x" ? `${a} + (${h})` : `${b} + (${k})`,
        },
      );
      return {
        ...item,
        wrong: mistakes(
          String(answer),
          ask === "x" ? [String(a - h), String(a + k), String(a)] : [String(b - k), String(b + h), String(b)],
        ),
      };
    },
  }),
  quick({
    id: "fn.translation.vertex",
    concept: "fn.translation",
    slot: "tr-horizontal",
    seconds: 40,
    make(rng) {
      const h = nonZero(rng, -6, 6);
      const k = nonZero(rng, -7, 7);
      const shape = rng.pick(["square", "corner"] as const);
      const ask = rng.pick(["x", "y"] as const);
      const answer = ask === "x" ? h : k;
      const rule = shape === "square" ? `(${less(h)})^2${plus(k)}` : `|${less(h)}|${plus(k)}`;
      const point = shape === "square" ? "vertex" : "corner";
      const item = number(`What is the ${ask}-coordinate of the ${point} of the graph of $y = ${rule}$?`, answer, {
        explanation: plain(
          `The ${point} of y = ${shape === "square" ? "x²" : "|x|"} is at (0, 0). Here the inside is 0 when x = ${h}, so the graph has moved ${Math.abs(h)} to the ${h > 0 ? "right" : "left"} and ${Math.abs(k)} ${k > 0 ? "up" : "down"}: the ${point} is at (${h}, ${k}).`,
        ),
        hints: ["Which x makes the inside 0?", "The number outside moves the graph up or down."],
        check:
          ask === "x"
            ? `${h}`
            : `min(${shape === "square" ? `(x - (${h}))**2` : `abs(x - (${h}))`} + (${k}) for x in range(-50, 50))`,
      });
      return {
        ...item,
        wrong: mistakes(String(answer), [String(-answer), String(ask === "x" ? k : h), String(ask === "x" ? -k : -h)]),
      };
    },
  }),
  short({
    id: "fn.translation.roots",
    concept: "fn.translation",
    slot: "tr-points",
    seconds: 75,
    make(rng) {
      const { r, s } = rootsOf(rng);
      const h = nonZero(rng, -5, 5);
      const ask = rng.pick(["larger", "smaller"] as const);
      const answer = (ask === "larger" ? s : r) + h;
      return number(
        `The graph of $y = f(x)$ crosses the x-axis only at $x = ${r}$ and $x = ${s}$. The graph of $y = f(${less(h)})$ crosses it twice. What is the ${ask} x?`,
        answer,
        {
          explanation: plain(
            `y = f(${less(h)}) is the graph moved ${Math.abs(h)} to the ${h > 0 ? "right" : "left"}, so the crossings move from ${r} and ${s} to ${r + h} and ${s + h}. The ${ask} is ${answer}.`,
          ),
          hints: ["Which way does the change inside the bracket move the graph?", "Move both crossings."],
          check: `${ask === "larger" ? "max" : "min"}(${r} + (${h}), ${s} + (${h}))`,
        },
      );
    },
  }),
  short({
    id: "fn.translation.from-rule",
    concept: "fn.translation",
    slot: "tr-horizontal",
    seconds: 90,
    make(rng) {
      const h = nonZero(rng, -6, 6);
      const k = rng.int(-9, 9);
      const b = -2 * h;
      const c = h * h + k;
      const ask = rng.pick(["h", "k"] as const);
      return number(
        `The graph of $y = ${texSpaced(quadratic(b, c))}$ is the graph of $y = x^2$ moved so that its vertex is at $(h, k)$. What is $${ask}$?`,
        ask === "h" ? h : k,
        {
          explanation: plain(
            `Complete the square: ${texSpaced(quadratic(b, c))} = (${less(h)})²${plus(k)}. That is y = x² with its vertex moved to (${h}, ${k}).`,
          ),
          hints: ["Complete the square.", "Read the vertex from (x − h)² + k."],
          check: ask === "h" ? `-(${b})/2` : `${c} - ((${b})/2)**2`,
        },
      );
    },
  }),

  // Reflections and stretches.
  quick({
    id: "fn.reflection.point",
    concept: "fn.reflection",
    slot: "rf-reflect",
    seconds: 40,
    make(rng) {
      const a = nonZero(rng, -6, 6);
      const b = nonZero(rng, -8, 8);
      const kind = rng.pick(["outside", "inside", "stretch"] as const);
      const m = rng.int(2, 5);
      const name = rng.pick(["f", "g"]);
      const rule = kind === "outside" ? `-${name}(x)` : kind === "inside" ? `${name}(-x)` : `${m}${name}(x)`;
      const answer = kind === "outside" ? -b : kind === "inside" ? -a : m * b;
      const item = number(
        `The point $(${a}, ${b})$ is on the graph of $y = ${name}(x)$. Which point must be on the graph of $y = ${rule}$? ${
          kind === "inside"
            ? `It has y-coordinate ${b < 0 ? `$${b}$` : b}: give its x-coordinate.`
            : `It has x-coordinate ${a < 0 ? `$${a}$` : a}: give its y-coordinate.`
        }`,
        answer,
        {
          explanation: plain(
            kind === "outside"
              ? `−${name}(x) changes the sign of every output, a reflection in the x-axis: (${a}, ${b}) goes to (${a}, ${-b}).`
              : kind === "inside"
                ? `${name}(−x) is the reflection in the y-axis: (${a}, ${b}) goes to (${-a}, ${b}), since ${name}(−(${-a})) = ${name}(${a}) = ${b}.`
                : `${m}${name}(x) multiplies every output by ${m}, a vertical stretch: (${a}, ${b}) goes to (${a}, ${m * b}).`,
          ),
          hints: [
            kind === "inside"
              ? "The minus sign is inside, on the input."
              : `The ${kind === "outside" ? "minus sign" : m} is outside, on the output.`,
            "Which coordinate changes, and which stays?",
          ],
          check: kind === "outside" ? `-(${b})` : kind === "inside" ? `-(${a})` : `${m}*(${b})`,
        },
      );
      return {
        ...item,
        wrong: mistakes(
          String(answer),
          kind === "stretch"
            ? [String(b + m), String(b), String(m * a)]
            : [String(-answer), String(kind === "inside" ? -b : -a), String(kind === "inside" ? b : a)],
        ),
      };
    },
  }),
  quick({
    id: "fn.reflection.rule",
    concept: "fn.reflection",
    slot: "rf-reflect",
    seconds: 55,
    difficulty: 0.5,
    make(rng) {
      const b = nonZero(rng, -7, 7);
      const c = nonZero(rng, -9, 9);
      const kind = rng.pick(["outside", "inside"] as const);
      const name = rng.pick(["f", "g", "h"]);
      const right: Term[] =
        kind === "outside"
          ? [
              [-1, "x^2"],
              [-b, "x"],
              [-c, ""],
            ]
          : quadratic(-b, c);
      const answer = texSpaced(right).replace(/ /g, "");
      const item = expression(
        `Let $${name}(x) = ${texSpaced(quadratic(b, c))}$. Write $${kind === "outside" ? `-${name}(x)` : `${name}(-x)`}$, expanded.`,
        answer,
        {
          explanation: plain(
            kind === "outside"
              ? `−${name}(x) changes the sign of the whole output, every term: −(${texSpaced(quadratic(b, c))}) = ${texSpaced(right)}.`
              : `Put −x in place of x, in a bracket: (−x)² + ${put(b)}(−x) + ${put(c)} = ${texSpaced(right)}. The square of −x is x².`,
          ),
          hints: [
            kind === "outside" ? "The minus sign multiplies every term." : "Put −x in a bracket in place of x.",
            kind === "outside" ? "Change the sign of each term." : "What is (−x)²?",
          ],
          check: kind === "outside" ? `-(x**2 + (${b})*x + (${c}))` : `(-x)**2 + (${b})*(-x) + (${c})`,
          form: "expanded",
        },
      );
      const wrong =
        kind === "outside"
          ? [
              texSpaced([
                [-1, "x^2"],
                [b, "x"],
                [c, ""],
              ]),
              texSpaced([
                [-1, "x^2"],
                [-b, "x"],
                [c, ""],
              ]),
              texSpaced(quadratic(-b, -c)),
            ]
          : [
              texSpaced([
                [-1, "x^2"],
                [-b, "x"],
                [c, ""],
              ]),
              texSpaced(quadratic(b, c)),
              texSpaced(quadratic(-b, -c)),
            ];
      return {
        ...item,
        wrong: mistakes(
          answer,
          wrong.map((w) => w.replace(/ /g, "")),
        ),
      };
    },
  }),
  short({
    id: "fn.reflection.extreme",
    concept: "fn.reflection",
    slot: "rf-stretch",
    seconds: 75,
    make(rng) {
      const h = nonZero(rng, -5, 5);
      const k = nonZero(rng, -8, 8);
      const m = rng.pick([1, 2, 3]);
      const up = rng.int(-6, 6);
      // y = (x − h)² + k, reflected in the x-axis, stretched by m, then moved `up`.
      const greatest = -m * k + up;
      return number(
        `The graph of $y = (${less(h)})^2${plus(k)}$ is reflected in the x-axis${m === 1 ? "" : `, stretched vertically by a factor of ${m}`}${
          up === 0 ? "" : `, then moved ${Math.abs(up)} ${up > 0 ? "up" : "down"}`
        }. What is the greatest value of y on the new graph?`,
        greatest,
        {
          explanation: plain(
            `The vertex (${h}, ${k}) is the lowest point. Reflecting turns it into the highest point, (${h}, ${-k})${m === 1 ? "" : `; the stretch takes it to (${h}, ${-m * k})`}${up === 0 ? "" : `; moving ${up > 0 ? "up" : "down"} takes it to (${h}, ${greatest})`}. So the greatest value is ${greatest}.`,
          ),
          hints: ["Follow the vertex through each step.", "After the reflection, the lowest point is the highest."],
          check: `max(${m}*(-((x - (${h}))**2 + (${k}))) + (${up}) for x in range(-50, 50))`,
        },
      );
    },
  }),
  short({
    id: "fn.reflection.roots",
    concept: "fn.reflection",
    slot: "rf-stretch",
    seconds: 75,
    make(rng) {
      const { r, s, b, c } = rootsOf(rng);
      const kind = rng.pick(["outside", "inside", "stretch"] as const);
      const m = rng.int(2, 5);
      const ask = rng.pick(["larger", "smaller"] as const);
      const crossings = kind === "inside" ? [-s, -r] : [r, s];
      const answer = ask === "larger" ? crossings[1] : crossings[0];
      const what =
        kind === "outside"
          ? "reflected in the x-axis"
          : kind === "inside"
            ? "reflected in the y-axis"
            : `stretched vertically by a factor of ${m}`;
      return number(
        `The graph of $y = ${texSpaced(quadratic(b, c))}$ is ${what}. Where does the new graph cross the x-axis? Give the ${ask} x.`,
        answer,
        {
          explanation: plain(
            `${texSpaced(quadratic(b, c))} = ${br(r)}${br(s)}, with roots ${r} and ${s}. ${
              kind === "inside"
                ? `Reflecting in the y-axis changes the sign of every x, so the new crossings are ${-s} and ${-r}.`
                : "Multiplying every output leaves 0 as 0, so the crossings stay where they are."
            } The ${ask} is ${answer}.`,
          ),
          hints: ["Find where the original crosses first.", "Does this change move the crossings?"],
          check: `${ask === "larger" ? "max" : "min"}(${kind === "inside" ? "-" : ""}x for x in range(-20, 20) if x*x + (${b})*x + (${c}) == 0)`,
        },
      );
    },
  }),
];

export const generators = generated(templates);

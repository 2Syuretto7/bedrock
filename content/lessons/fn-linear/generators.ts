import "server-only";
import { mistakes, nonZero, plain, put, texSpaced, type Term } from "@/content/algebra";
import { counted, expression, linear, number, quick, short } from "@/content/make";
import { commas, plainFraction, texFraction } from "@/content/shared";
import { generated, type Generator } from "@/engine/learn/items";
import type { Rng } from "@/engine/review/random";

/** A point as LaTeX: (3, -2). */
const point = (x: number, y: number) => `(${x}, ${y})`;

/** mx + c as terms, for a prompt. */
const line = (m: number, c: number): Term[] => [
  [m, "x"],
  [c, ""],
];

/** Two points on a line of whole-number gradient, in either order. */
function twoPoints(rng: Rng, m: number) {
  const x1 = rng.int(-5, 4);
  const run = rng.int(1, 5);
  const y1 = rng.int(-6, 8);
  const first = { x: x1, y: y1 };
  const second = { x: x1 + run, y: y1 + m * run };
  return rng.int(0, 1) === 0 ? [first, second] : [second, first];
}

const templates: Generator[] = [
  // The gradient.
  quick({
    id: "fn.gradient.two-points",
    concept: "fn.gradient",
    slot: "gd-two",
    seconds: 45,
    make(rng) {
      const m = nonZero(rng, -4, 5);
      const [p, q] = twoPoints(rng, m);
      const run = q.x - p.x;
      const rise = q.y - p.y;
      const item = number(
        `What is the gradient of the line through $${point(p.x, p.y)}$ and $${point(q.x, q.y)}$?`,
        m,
        {
          explanation: plain(
            `The run is ${q.x} − ${put(p.x)} = ${run} and the rise is ${q.y} − ${put(p.y)} = ${rise}, so the gradient is ${rise} ÷ ${put(run)} = ${m}.`,
          ),
          hints: ["Take the points in the same order on top and below.", "Divide the rise by the run."],
          check: `(${q.y} - (${p.y}))/(${q.x} - (${p.x}))`,
        },
      );
      return { ...item, wrong: mistakes(String(m), [String(-m), String(rise), String(run)]) };
    },
  }),
  quick({
    id: "fn.gradient.step",
    concept: "fn.gradient",
    slot: "gd-rate",
    seconds: 45,
    make(rng) {
      const m = nonZero(rng, -4, 5);
      const x1 = rng.int(-4, 4);
      const y1 = rng.int(-6, 9);
      const x2 = x1 + rng.int(2, 6);
      const k = y1 + m * (x2 - x1);
      const item = number(
        `A line has gradient ${m < 0 ? `$${m}$` : m} and passes through $${point(x1, y1)}$. The point $(${x2}, k)$ lies on it. What is $k$?`,
        k,
        {
          explanation: plain(
            `From x = ${x1} to x = ${x2} is a run of ${x2 - x1}, and with gradient ${m} the line rises ${m} × ${x2 - x1} = ${m * (x2 - x1)} over it. So k = ${y1} + ${put(m * (x2 - x1))} = ${k}.`,
          ),
          hints: [
            "How far across is it from the first point to the second?",
            `The line rises ${plain(String(m))} for every 1 across.`,
          ],
          check: `${y1} + (${m})*(${x2} - (${x1}))`,
        },
      );
      return {
        ...item,
        wrong: mistakes(String(k), [String(m * x2 + y1), String(y1 - m * (x2 - x1)), String(m * (x2 - x1))]),
      };
    },
  }),
  short({
    id: "fn.gradient.collinear",
    concept: "fn.gradient",
    slot: "gd-rate",
    seconds: 75,
    make(rng) {
      const m = nonZero(rng, -4, 5);
      const x1 = rng.int(-4, 3);
      const x2 = x1 + rng.int(1, 3);
      const x3 = x2 + rng.int(1, 5);
      const y1 = rng.int(-5, 8);
      const y2 = y1 + m * (x2 - x1);
      const k = y1 + m * (x3 - x1);
      return number(
        `The points $${point(x1, y1)}$, $${point(x2, y2)}$ and $(${x3}, k)$ lie on one straight line. What is $k$?`,
        k,
        {
          explanation: plain(
            `The first two points give the gradient: (${y2} − ${put(y1)}) ÷ (${x2} − ${put(x1)}) = ${m}. A line has the same gradient everywhere, so from x = ${x1} to x = ${x3} it rises ${m} × ${x3 - x1} = ${m * (x3 - x1)}, and k = ${y1} + ${put(m * (x3 - x1))} = ${k}.`,
          ),
          hints: [
            "Find the gradient from the two points you know.",
            "The gradient to the third point must be the same.",
          ],
          check: `${y1} + ((${y2} - (${y1}))/(${x2} - (${x1})))*(${x3} - (${x1}))`,
        },
      );
    },
  }),
  short({
    id: "fn.gradient.rate",
    // 2: "1 minute", never "1 minutes".
    version: "2",
    concept: "fn.gradient",
    slot: "gd-rate",
    seconds: 75,
    make(rng) {
      const rate = rng.pick([5, 10, 12, 15, 20, 25, 30, 40]);
      const total = rng.int(8, 20);
      const t1 = rng.int(1, total - 6);
      const t2 = t1 + rng.int(2, 4);
      const v1 = rate * (total - t1);
      const v2 = rate * (total - t2);
      const ask = rng.pick(["empty", "start"] as const);
      const answer = ask === "empty" ? total : rate * total;
      return number(
        `A tank drains at a steady rate. It holds ${v1} litres ${counted(t1, "minute")} after it starts draining, and ${v2} litres ${t2} minutes after. ${
          ask === "empty"
            ? "How many minutes after it starts draining is it empty?"
            : "How many litres did it hold when it started draining?"
        }`,
        answer,
        {
          explanation: `It loses ${v1} − ${v2} = ${v1 - v2} litres in ${t2 - t1} minutes, so ${rate} litres a minute: the gradient is −${rate}. ${
            ask === "empty"
              ? `The ${v1} litres left at ${counted(t1, "minute")} take ${v1} ÷ ${rate} = ${total - t1} minutes more, so it is empty after ${total} minutes.`
              : `In the first ${counted(t1, "minute")} it lost ${rate} × ${t1} = ${rate * t1} litres, so it started with ${v1} + ${rate * t1} = ${rate * total}.`
          }`,
          hints: [
            "How many litres does it lose each minute?",
            ask === "empty"
              ? "How long do the litres left take at that rate?"
              : "Work back from the first reading to the start.",
          ],
          check:
            ask === "empty"
              ? `${t1} + ${v1}/((${v1} - ${v2})/(${t2} - ${t1}))`
              : `${v1} + ${t1}*((${v1} - ${v2})/(${t2} - ${t1}))`,
        },
      );
    },
  }),

  // The equation of a line.
  quick({
    id: "fn.line-equation.read",
    concept: "fn.line-equation",
    slot: "ln-read",
    seconds: 40,
    make(rng) {
      const m = nonZero(rng, -6, 6);
      const c = nonZero(rng, -9, 9);
      const ask = rng.pick(["gradient", "intercept"] as const);
      const answer = ask === "gradient" ? m : c;
      const scaled = rng.int(0, 1) === 1;
      const k = rng.int(2, 4);
      // y = c + mx, written with the number first, or ky = kmx + kc, to be divided through.
      const rule = scaled
        ? `${k}y = ${texSpaced(line(k * m, k * c))}`
        : `y = ${texSpaced([
            [c, ""],
            [m, "x"],
          ])}`;
      const item = number(
        ask === "gradient"
          ? `What is the gradient of the line $${rule}$?`
          : `The line $${rule}$ crosses the y-axis at one point. What is its y-coordinate?`,
        answer,
        {
          explanation: plain(
            `${scaled ? `Divide every term by ${k}: y = ${texSpaced(line(m, c))}. ` : `In the order y = mx + c, this is y = ${texSpaced(line(m, c))}. `}${
              ask === "gradient" ? `The number multiplying x is ${m}.` : `On the y-axis x = 0, so y = ${c}.`
            }`,
          ),
          hints: [
            scaled
              ? `Get y on its own first, by dividing by ${k}.`
              : "Which number multiplies x, and which stands alone?",
            ask === "gradient" ? "The gradient keeps its sign." : "What is x on the y-axis?",
          ],
          check: scaled ? `(${k * answer})/${k}` : String(answer),
        },
      );
      return {
        ...item,
        wrong: mistakes(String(answer), [
          String(ask === "gradient" ? c : m),
          String(-answer),
          String(scaled ? answer * k : ask === "gradient" ? -c : -m),
        ]),
      };
    },
  }),
  quick({
    id: "fn.line-equation.through",
    concept: "fn.line-equation",
    slot: "ln-find",
    seconds: 60,
    difficulty: 0.5,
    make(rng) {
      const m = nonZero(rng, -4, 5);
      for (;;) {
        const [p, q] = twoPoints(rng, m);
        const c = p.y - m * p.x;
        if (p.x === 0 || q.x === 0 || c === 0) continue;
        const name = rng.pick(["f", "g", "h"]);
        const answer = linear(m, "x", c);
        const item = expression(
          `The line through $${point(p.x, p.y)}$ and $${point(q.x, q.y)}$ is the graph of $y = ${name}(x)$. Write $${name}(x)$.`,
          answer,
          {
            explanation: plain(
              `The gradient is (${q.y} − ${put(p.y)}) ÷ (${q.x} − ${put(p.x)}) = ${m}. Then ${p.y} = ${m} × ${put(p.x)} + c gives c = ${c}, so ${name}(x) = ${texSpaced(line(m, c))}.`,
            ),
            hints: ["Find the gradient first.", "Then use either point to find c."],
            check: `(${m})*x + (${c})`,
          },
        );
        return {
          ...item,
          wrong: mistakes(answer, [linear(m, "x", p.y), linear(-m, "x", p.y + m * p.x), linear(m, "x", p.y + m * p.x)]),
        };
      }
    },
  }),
  short({
    id: "fn.line-equation.meet",
    concept: "fn.line-equation",
    slot: "ln-parallel",
    seconds: 90,
    make(rng) {
      for (;;) {
        const m = nonZero(rng, -4, 5);
        const n = nonZero(rng, -4, 5);
        if (m === n) continue;
        const x = rng.int(-4, 6);
        const c = rng.int(-6, 8);
        const y = m * x + c;
        const d = y - n * x;
        if (Math.abs(d) > 20) continue;
        const x0 = rng.int(-2, 2);
        const ask = rng.pick(["x", "y"] as const);
        return number(
          `The line through $${point(x0, m * x0 + c)}$ and $${point(x0 + 1, m * (x0 + 1) + c)}$ meets the line $y = ${texSpaced(line(n, d))}$ at one point. What is its ${ask}-coordinate?`,
          ask === "x" ? x : y,
          {
            explanation: plain(
              `The first line has gradient ${m}, and c = ${m * x0 + c} − ${put(m)} × ${put(x0)} = ${c}, so it is y = ${texSpaced(line(m, c))}. Where they meet, ${texSpaced(line(m, c))} = ${texSpaced(line(n, d))}, so ${linear(m - n, "x", 0)} = ${d - c} and x = ${x}. Then y = ${y}.`,
            ),
            hints: ["Find the equation of the first line.", "Set the two rules equal to find x."],
            check:
              ask === "x" ? `(${d} - (${c}))/((${m}) - (${n}))` : `(${m})*((${d} - (${c}))/((${m}) - (${n}))) + (${c})`,
          },
        );
      }
    },
  }),
  short({
    id: "fn.line-equation.predict",
    concept: "fn.line-equation",
    slot: "ln-find",
    seconds: 90,
    make(rng) {
      const forms = [
        {
          thing: "hiring a hall",
          unit: "hour",
          units: "hours",
          rate: [150, 200, 250, 300, 400],
          fixed: [500, 800, 1000, 1200],
        },
        { thing: "a phone repair", unit: "part", units: "parts", rate: [120, 180, 240, 350], fixed: [200, 300, 450] },
        { thing: "printing posters", unit: "poster", units: "posters", rate: [15, 20, 25, 40], fixed: [150, 250, 400] },
      ];
      const form = rng.pick(forms);
      const rate = rng.pick(form.rate);
      const fixed = rng.pick(form.fixed);
      const a = rng.int(2, 5);
      const b = a + rng.int(2, 6);
      const want = b + rng.int(3, 12);
      const cost = (n: number) => rate * n + fixed;
      return number(
        `The cost of ${form.thing} is a straight-line function of the number of ${form.units}. ${a} ${form.units} cost ₹${commas(cost(a))} and ${b} ${form.units} cost ₹${commas(cost(b))}. How many rupees do ${want} ${form.units} cost?`,
        cost(want),
        {
          explanation: `The gradient is (${cost(b)} − ${cost(a)}) ÷ (${b} − ${a}) = ${rate} rupees a ${form.unit}. Then ${cost(a)} = ${rate} × ${a} + c gives c = ${fixed}, so ${want} ${form.units} cost ${rate} × ${want} + ${fixed} = ${cost(want)}.`,
          hints: [
            `The gradient is the cost of each extra ${form.unit}.`,
            `Find the line's equation, then put in ${want}.`,
          ],
          check: `${cost(a)} + ((${cost(b)} - ${cost(a)})/(${b} - ${a}))*(${want} - ${a})`,
        },
      );
    },
  }),

  // Parallel and perpendicular lines.
  quick({
    id: "fn.perpendicular.gradient",
    concept: "fn.perpendicular",
    slot: "pp-gradient",
    seconds: 40,
    make(rng) {
      for (;;) {
        const p = nonZero(rng, -6, 6);
        const q = rng.int(1, 5);
        if (Math.abs(p) === q && q !== 1) continue;
        const given = texFraction(p, q);
        const answer = texFraction(-q, p);
        const asLine = rng.int(0, 1) === 0;
        const coefficient = given === "1" ? "" : given === "-1" ? "-" : given;
        const item = expression(
          asLine
            ? `What is the gradient of a line perpendicular to $y = ${coefficient}x ${rng.pick(["+ 1", "- 3", "+ 5", "- 2"])}$?`
            : `A line has gradient $${given}$. What is the gradient of a line perpendicular to it?`,
          answer,
          {
            explanation: `Turn the gradient upside down and change its sign: ${plainFraction(p, q)} becomes ${plainFraction(-q, p)}. Check: the two multiply to −1.`,
            hints: ["Perpendicular gradients multiply to −1.", "Turn it upside down, then change its sign."],
            check: `-1 / __import__('fractions').Fraction(${p}, ${q})`,
            form: "fraction",
          },
        );
        return {
          ...item,
          wrong: mistakes(answer, [texFraction(q, p), texFraction(-p, q), given]),
        };
      }
    },
  }),
  quick({
    id: "fn.perpendicular.through",
    concept: "fn.perpendicular",
    slot: "pp-through",
    seconds: 50,
    make(rng) {
      const m = rng.pick([-4, -3, -2, 2, 3, 4]);
      const c = rng.int(-5, 6);
      const k = nonZero(rng, -3, 3);
      const x0 = m * k;
      const y0 = rng.int(-6, 6);
      const perpendicular = rng.int(0, 2) > 0;
      // Through (x0, y0): parallel gives y0 − m·x0, perpendicular y0 + x0 ÷ m = y0 + k.
      const answer = perpendicular ? y0 + k : y0 - m * x0;
      const item = number(
        `The line through $${point(x0, y0)}$ ${perpendicular ? "perpendicular" : "parallel"} to $y = ${texSpaced(line(m, c))}$ crosses the y-axis at $(0, c)$. What is $c$?`,
        answer,
        {
          explanation: plain(
            perpendicular
              ? `The perpendicular gradient is ${plainFraction(-1, m)}. Then ${y0} = (${plainFraction(-1, m)}) × ${put(x0)} + c = ${-k} + c, so c = ${answer}.`
              : `A parallel line has the same gradient, ${m}. Then ${y0} = ${m} × ${put(x0)} + c = ${m * x0} + c, so c = ${answer}.`,
          ),
          hints: [
            perpendicular ? "Find the perpendicular gradient first." : "What gradient does a parallel line have?",
            "Put the point into y = mx + c to find c.",
          ],
          check: perpendicular ? `${y0} - (-1/(${m}))*(${x0})` : `${y0} - (${m})*(${x0})`,
        },
      );
      return {
        ...item,
        wrong: mistakes(String(answer), [
          String(perpendicular ? y0 - m * x0 : y0 + k),
          String(perpendicular ? y0 - k : y0 + m * x0),
          String(c),
        ]),
      };
    },
  }),
  short({
    id: "fn.perpendicular.corner",
    concept: "fn.perpendicular",
    slot: "pp-shape",
    seconds: 90,
    make(rng) {
      const run = rng.int(1, 3);
      const rise = nonZero(rng, -3, 3);
      const t = nonZero(rng, -2, 2);
      const a = { x: rng.int(-4, 2), y: rng.int(-4, 3) };
      const b = { x: a.x + run, y: a.y + rise };
      // A quarter turn of the step (run, rise) is (−rise, run), so C = B + t·(−rise, run).
      const c = { x: b.x - t * rise, y: b.y + t * run };
      return number(
        `The points $A${point(a.x, a.y)}$, $B${point(b.x, b.y)}$ and $C(${c.x}, k)$ make a right angle at $B$. What is $k$?`,
        c.y,
        {
          explanation: plain(
            `AB has gradient ${rise} ÷ ${run}, so BC must have gradient ${plainFraction(-run, rise)}. From B to C the run is ${c.x - b.x}, so the rise is ${c.x - b.x} × (${plainFraction(-run, rise)}) = ${c.y - b.y}, and k = ${b.y} + ${put(c.y - b.y)} = ${c.y}.`,
          ),
          hints: ["What is the gradient of AB?", "BC's gradient times AB's must be −1."],
          check: `${b.y} + (-(${run})/(${rise}))*((${c.x}) - (${b.x}))`,
        },
      );
    },
  }),
];

export const generators = generated(templates);

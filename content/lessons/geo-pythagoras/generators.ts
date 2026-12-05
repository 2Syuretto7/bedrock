import "server-only";
import { mistakes } from "@/content/algebra";
import { number, quick, short } from "@/content/make";
import { generated, type Generator } from "@/engine/learn/items";
import type { Rng } from "@/engine/review/random";

/** The right-angled triangles with whole sides used here: legs a and b, hypotenuse c. */
const TRIPLES = [
  [3, 4, 5],
  [5, 12, 13],
  [8, 15, 17],
  [7, 24, 25],
  [20, 21, 29],
  [9, 40, 41],
  [12, 35, 37],
] as const;

/** A whole-number right-angled triangle, a triple scaled while it stays small, its legs in either order. */
function triangle(rng: Rng, limit = 60) {
  let a: number, b: number, c: number;
  do {
    const [p, q, r] = rng.pick(TRIPLES);
    const k = rng.int(1, 4);
    [a, b, c] = rng.pick([true, false]) ? [p * k, q * k, r * k] : [q * k, p * k, r * k];
  } while (c > limit);
  return { a, b, c };
}

/** A whole number from lo to hi, not 0. */
function nonzero(rng: Rng, lo: number, hi: number) {
  let n: number;
  do n = rng.int(lo, hi);
  while (n === 0);
  return n;
}

/** A coordinate pair for LaTeX. */
const pt = (x: number | string, y: number | string) => `(${x}, ${y})`;

/** A number in an explanation, with a true minus sign. */
const m = (x: number) => (x < 0 ? `−${-x}` : String(x));

const templates: Generator[] = [
  // The theorem.
  quick({
    id: "geo.pythagoras.hypotenuse",
    concept: "geo.pythagoras",
    slot: "ph-side",
    difficulty: -0.5,
    seconds: 35,
    make(rng) {
      if (rng.int(1, 3) === 1) {
        // Legs that give no whole hypotenuse: to 1 decimal place.
        let a: number, b: number, c: number;
        do {
          a = rng.int(2, 15);
          b = rng.int(2, 15);
          c = Math.sqrt(a * a + b * b);
        } while (Number.isInteger(c) || a === b);
        const value = Math.round(c * 10) / 10;
        const item = number(
          `A right-angled triangle has legs of ${a} cm and ${b} cm. How long is its hypotenuse, in centimetres to 1 decimal place?`,
          value,
          {
            explanation: `c² = ${a}² + ${b}² = ${a * a} + ${b * b} = ${a * a + b * b}, so c = √${a * a + b * b} = ${c.toFixed(3)}..., which is ${value} cm.`,
            hints: ["Square the two legs and add.", "Then take the square root."],
            check: `round((${a} ** 2 + ${b} ** 2) ** 0.5, 1)`,
          },
        );
        const diff = Math.round(Math.sqrt(Math.abs(a * a - b * b)) * 10) / 10;
        return {
          ...item,
          key: { kind: "number" as const, value, tolerance: 0.05 },
          wrong: mistakes(String(value), [String(a + b), String(a * a + b * b), String(diff), String(Math.round(c))]),
        };
      }
      const { a, b, c } = triangle(rng);
      const item = number(
        `A right-angled triangle has legs of ${a} cm and ${b} cm. How long is its hypotenuse, in centimetres?`,
        c,
        {
          explanation: `c² = ${a}² + ${b}² = ${a * a} + ${b * b} = ${c * c}, so c = √${c * c} = ${c} cm.`,
          hints: ["Square the two legs and add.", "Then take the square root."],
          check: `(${a} ** 2 + ${b} ** 2) ** 0.5`,
        },
      );
      return {
        ...item,
        wrong: mistakes(String(c), [String(a + b), String(c * c), String(Math.abs(a * a - b * b)), String(c + 1)]),
      };
    },
  }),
  quick({
    id: "geo.pythagoras.leg",
    concept: "geo.pythagoras",
    slot: "ph-side",
    difficulty: 0,
    seconds: 40,
    make(rng) {
      const { a, b, c } = triangle(rng);
      const context = rng.pick(["triangle", "ladder", "rectangle"] as const);
      const prompt = {
        triangle: `A right-angled triangle has a hypotenuse of ${c} cm and one leg of ${a} cm. How long is the other leg, in centimetres?`,
        ladder: `A ladder ${c} m long leans against an upright wall, with its foot on level ground ${a} m from the wall. How high up the wall does it reach, in metres?`,
        rectangle: `A rectangle is ${a} cm wide, and its diagonal is ${c} cm long. How tall is it, in centimetres?`,
      }[context];
      const item = number(prompt, b, {
        explanation: `The ${context === "triangle" ? "hypotenuse" : context === "ladder" ? "ladder is the hypotenuse" : "diagonal is the hypotenuse"}, so the missing side squared is ${c}² − ${a}² = ${c * c} − ${a * a} = ${b * b}, and it is √${b * b} = ${b}.`,
        hints: ["Which side is the hypotenuse?", "Subtract the squares, then take the root."],
        check: `(${c} ** 2 - ${a} ** 2) ** 0.5`,
      });
      const sum = Math.round(Math.sqrt(c * c + a * a) * 100) / 100;
      return { ...item, wrong: mistakes(String(b), [String(c - a), String(b * b), String(sum), String(c + a)]) };
    },
  }),
  short({
    id: "geo.pythagoras.problem",
    concept: "geo.pythagoras",
    slot: "ph-converse",
    seconds: 90,
    make(rng) {
      const kind = rng.pick(["converse", "isosceles", "rhombus"] as const);
      if (kind === "converse") {
        const { a, b, c } = triangle(rng, 80);
        const [x, y, z] = rng.shuffle([a, b, c]);
        return number(
          `A triangle has sides of ${x} cm, ${y} cm and ${z} cm. What is its area, in square centimetres?`,
          (a * b) / 2,
          {
            explanation: `${a}² + ${b}² = ${a * a} + ${b * b} = ${c * c} = ${c}², so by the converse of Pythagoras' theorem the triangle has a right angle between the ${a} cm and ${b} cm sides. They are a base and its height, so the area is ½ × ${a} × ${b} = ${(a * b) / 2} cm².`,
            hints: ["Is there a right angle? Square the sides and see.", "If there is, which two sides meet at it?"],
            check: `${a} * ${b} / 2`,
          },
        );
      }
      if (kind === "isosceles") {
        // Two right-angled triangles back to back, along the height.
        const { a, b, c } = triangle(rng, 40);
        return number(
          `An isosceles triangle has two sides of ${c} cm and a base of ${2 * a} cm. What is its area, in square centimetres?`,
          a * b,
          {
            explanation: `Drop the height h from the top corner. It cuts the base into two parts, each √(${c}² − h²) by Pythagoras, so they are equal: ${a} cm each. Each half is a right-angled triangle with hypotenuse ${c} and one leg ${a}, so h² = ${c * c} − ${a * a} = ${b * b}, h = ${b}, and the area is ½ × ${2 * a} × ${b} = ${a * b} cm².`,
            hints: [
              "Drop the height from the top corner: where does it meet the base?",
              "Find the height with Pythagoras, then use ½ × base × height.",
            ],
            check: `${2 * a} * (${c} ** 2 - ${a} ** 2) ** 0.5 / 2`,
          },
        );
      }
      // A rhombus: its diagonals cut each other in half at right angles.
      const { a, b, c } = triangle(rng, 40);
      return number(
        `The diagonals of a rhombus cut each other in half at right angles, and they are ${2 * a} cm and ${2 * b} cm long. How long is each side of the rhombus, in centimetres?`,
        c,
        {
          explanation: `The diagonals cut the rhombus into four right-angled triangles with legs ${a} and ${b}, half of each diagonal. Each side is a hypotenuse: √(${a * a} + ${b * b}) = √${c * c} = ${c} cm.`,
          hints: ["Draw the diagonals: what shapes do they make?", "The legs are half of each diagonal."],
          check: `(${a} ** 2 + ${b} ** 2) ** 0.5`,
        },
      );
    },
  }),

  short({
    id: "geo.pythagoras.exact",
    concept: "geo.pythagoras",
    slot: "ph-side",
    seconds: 75,
    make(rng) {
      // Legs in the ratio s : t, so the hypotenuse is k√(s² + t²), with s² + t² free of square factors.
      const [s, t] = rng.pick([
        [1, 1],
        [1, 2],
        [1, 3],
        [2, 3],
        [1, 4],
        [3, 5],
        [2, 5],
        [1, 5],
      ] as const);
      const n = s * s + t * t;
      const k = rng.int(2, 9);
      const [p, q] = rng.pick([true, false]) ? [k * s, k * t] : [k * t, k * s];
      return number(
        `A right-angled triangle has legs of ${p} cm and ${q} cm. Its hypotenuse is $a\\sqrt{${n}}$ cm. What is $a$?`,
        k,
        {
          explanation: `c² = ${p}² + ${q}² = ${p * p} + ${q * q} = ${p * p + q * q} = ${k * k} × ${n}, so c = √${k * k} × √${n} = ${k}√${n}, and a = ${k}.`,
          hints: ["Find c² first.", `Which square times ${n} makes c²?`],
          check: `round((${p} ** 2 + ${q} ** 2) ** 0.5 / ${n} ** 0.5, 9)`,
        },
      );
    },
  }),

  // Distance between two points.
  quick({
    id: "geo.distance.points",
    concept: "geo.distance",
    slot: "di-points",
    difficulty: -0.5,
    seconds: 40,
    make(rng) {
      const { a, b, c } = triangle(rng, 30);
      const x1 = rng.int(-6, 6);
      const y1 = rng.int(-6, 6);
      const x2 = x1 + (rng.pick([true, false]) ? a : -a);
      const y2 = y1 + (rng.pick([true, false]) ? b : -b);
      const item = number(`What is the distance between the points $${pt(x1, y1)}$ and $${pt(x2, y2)}$?`, c, {
        explanation: `Across ${m(x2)} − ${x1 < 0 ? `(${m(x1)})` : x1} = ${m(x2 - x1)} and up ${m(y2)} − ${y1 < 0 ? `(${m(y1)})` : y1} = ${m(y2 - y1)}, so the distance is √(${a * a} + ${b * b}) = √${c * c} = ${c}.`,
        hints: ["How far across, and how far up?", "Those are the legs of a right-angled triangle."],
        check: `((${x2} - ${x1}) ** 2 + (${y2} - ${y1}) ** 2) ** 0.5`,
      });
      return {
        ...item,
        wrong: mistakes(String(c), [String(a + b), String(c * c), String(Math.abs(a - b)), String(c + 2)]),
      };
    },
  }),
  quick({
    id: "geo.distance.squared",
    concept: "geo.distance",
    slot: "di-points",
    difficulty: 0,
    seconds: 40,
    make(rng) {
      let dx: number, dy: number;
      do {
        dx = nonzero(rng, -9, 9);
        dy = nonzero(rng, -9, 9);
      } while (Number.isInteger(Math.sqrt(dx * dx + dy * dy)));
      const x1 = rng.int(-5, 5);
      const y1 = rng.int(-5, 5);
      const [x2, y2] = [x1 + dx, y1 + dy];
      const n = dx * dx + dy * dy;
      const item = number(`The distance between $${pt(x1, y1)}$ and $${pt(x2, y2)}$ is $\\sqrt{n}$. What is $n$?`, n, {
        explanation: `Across ${m(dx)} and up ${m(dy)}, so the distance is √(${dx * dx} + ${dy * dy}) = √${n}, and n = ${n}.`,
        hints: ["How far across, and how far up?", "n is the sum of their squares."],
        check: `(${x2} - ${x1}) ** 2 + (${y2} - ${y1}) ** 2`,
      });
      const sum = Math.abs(dx) + Math.abs(dy);
      return {
        ...item,
        wrong: mistakes(String(n), [
          String(sum),
          String(sum * sum),
          String(Math.abs(dx * dx - dy * dy)),
          String(2 * n),
        ]),
      };
    },
  }),
  short({
    id: "geo.distance.unknown",
    concept: "geo.distance",
    slot: "di-points",
    seconds: 90,
    make(rng) {
      const kind = rng.pick(["coordinate", "radius", "perimeter"] as const);
      const { a, b, c } = triangle(rng, 30);
      const x1 = rng.int(-5, 5);
      const y1 = rng.int(-5, 5);
      if (kind === "coordinate") {
        const above = rng.pick([true, false]);
        const k = y1 + (above ? b : -b);
        return number(
          `The point $${pt(x1 + a, "k")}$ is ${c} units from $${pt(x1, y1)}$, and $k ${above ? ">" : "<"} ${y1}$. What is $k$?`,
          k,
          {
            explanation: `Across ${a}, so ${a}² + (k − ${y1 < 0 ? `(${m(y1)})` : y1})² = ${c * c}, and (k − ${y1 < 0 ? `(${m(y1)})` : y1})² = ${b * b}. So k − ${y1 < 0 ? `(${m(y1)})` : y1} = ${b} or −${b}, and as k is ${above ? "more" : "less"} than ${m(y1)}, k = ${m(k)}.`,
            hints: [
              "Write the distance formula with k in it, squared.",
              `Which square root does k ${above ? ">" : "<"} ${m(y1)} pick?`,
            ],
            check: `${y1} ${above ? "+" : "-"} (${c} ** 2 - ${a} ** 2) ** 0.5`,
          },
        );
      }
      if (kind === "radius") {
        const [x2, y2] = [x1 + a, y1 - b];
        return number(
          `A circle has its centre at $${pt(x1, y1)}$ and passes through the point $${pt(x2, y2)}$. Its area is $k\\pi$. What is $k$?`,
          c * c,
          {
            explanation: `The radius is the distance from the centre to the point: across ${a} and down ${b}, so r = √(${a * a} + ${b * b}) = ${c}. The area is πr² = ${c * c}π, so k = ${c * c}.`,
            hints: ["The radius is the distance from the centre to any point on the circle.", "Then use A = πr²."],
            check: `(${x2} - ${x1}) ** 2 + (${y2} - ${y1}) ** 2`,
          },
        );
      }
      return number(
        `A triangle has corners at $${pt(x1, y1)}$, $${pt(x1 + a, y1)}$ and $${pt(x1 + a, y1 + b)}$. What is its perimeter?`,
        a + b + c,
        {
          explanation: `Two sides run along the grid: ${a} across and ${b} up. The third is √(${a * a} + ${b * b}) = ${c}. The perimeter is ${a} + ${b} + ${c} = ${a + b + c}.`,
          hints: ["Two of the sides can be read straight off the grid.", "The slanted one needs the distance formula."],
          check: `${a} + ${b} + (${a} ** 2 + ${b} ** 2) ** 0.5`,
        },
      );
    },
  }),
];

/** The questions made fresh for Pythagoras' theorem, each with its own numbers. */
export const generators = generated(templates);

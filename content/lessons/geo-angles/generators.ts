import "server-only";
import { mistakes } from "@/content/algebra";
import { number, quick, short } from "@/content/make";
import { generated, type Generator } from "@/engine/learn/items";
import type { Rng } from "@/engine/review/random";

/** An angle from lo to hi degrees, kept away from a right angle so that a and 180 − a always differ. */
function angle(rng: Rng, lo: number, hi: number) {
  let a: number;
  do a = rng.int(lo, hi);
  while (Math.abs(a - 90) < 6);
  return a;
}

/** Only the options above 0, as an angle in these questions always is. */
const positive = (options: string[]) => options.filter((option) => Number(option) > 0);

/** The sides of the regular polygons whose angles are whole numbers of degrees. */
const REGULAR = [5, 6, 8, 9, 10, 12, 15, 18, 20, 24, 30, 36];

/** A polygon's name, where it has a common one. */
const NAME: Record<number, string> = {
  3: "triangle",
  4: "quadrilateral",
  5: "pentagon",
  6: "hexagon",
  7: "heptagon",
  8: "octagon",
  9: "nonagon",
  10: "decagon",
  12: "dodecagon",
};

/** A polygon named, or described by its number of sides. */
const polygon = (n: number) => NAME[n] ?? `polygon with ${n} sides`;

/** A linear expression ax + b for a prompt, in LaTeX. */
const lin = (a: number, b: number) => `${a === 1 ? "" : a}x${b === 0 ? "" : b > 0 ? ` + ${b}` : ` - ${-b}`}`;

/** The same expression in plain text, for an explanation. */
const linText = (a: number, b: number) => `${a === 1 ? "" : a}x${b === 0 ? "" : b > 0 ? ` + ${b}` : ` − ${-b}`}`;

const templates: Generator[] = [
  // Angles where lines meet.
  quick({
    id: "geo.angles.meet",
    concept: "geo.angles",
    slot: "an-line",
    difficulty: -0.5,
    seconds: 30,
    make(rng) {
      const kind = rng.pick(["line", "point", "opposite", "next"] as const);
      if (kind === "line") {
        const a = angle(rng, 21, 159);
        const item = number(
          `Two angles lie side by side on a straight line. One is $${a}^\\circ$. What is the other, in degrees?`,
          180 - a,
          {
            explanation: `Angles on a straight line add up to 180°, so the other is 180° − ${a}° = ${180 - a}°.`,
            hints: ["What do angles on a straight line add up to?", `Take ${a} away from that.`],
            check: `180 - ${a}`,
          },
        );
        return { ...item, wrong: mistakes(String(180 - a), [String(360 - a), String(a), String(190 - a)]) };
      }
      if (kind === "point") {
        const a = rng.int(40, 150);
        const b = rng.int(40, 150);
        const x = 360 - a - b;
        const item = number(
          `Three angles meet at a point: $${a}^\\circ$, $${b}^\\circ$ and $x^\\circ$. What is $x$?`,
          x,
          {
            explanation: `Angles round a point add up to 360°, so x = 360 − ${a} − ${b} = ${x}.`,
            hints: ["What do the angles round a point add up to?", "Take away the two angles you know."],
            check: `360 - ${a} - ${b}`,
          },
        );
        return {
          ...item,
          wrong: positive(mistakes(String(x), [String(180 - a - b), String(a + b), String(x + 10), String(x - 10)])),
        };
      }
      const a = angle(rng, 25, 155);
      const opposite = kind === "opposite";
      const value = opposite ? a : 180 - a;
      const item = number(
        `Two straight lines cross. One of the four angles they make is $${a}^\\circ$. What is the angle ${opposite ? "opposite" : "next to"} it, in degrees?`,
        value,
        {
          explanation: opposite
            ? `Vertically opposite angles are equal, so the angle opposite is ${a}°. The angles next to it are 180° − ${a}° = ${180 - a}°.`
            : `The angle next to it lies with it on one of the straight lines, so the two add up to 180°: 180° − ${a}° = ${180 - a}°.`,
          hints: ["Next to it, or opposite it?", "Which two angles lie together on one straight line?"],
          check: opposite ? `${a}` : `180 - ${a}`,
        },
      );
      return {
        ...item,
        wrong: mistakes(String(value), [String(opposite ? 180 - a : a), String(360 - a), String(value + 10)]),
      };
    },
  }),
  quick({
    id: "geo.angles.parallel",
    concept: "geo.angles",
    slot: "an-parallel",
    difficulty: 0,
    seconds: 35,
    make(rng) {
      const kind = rng.pick(["corresponding", "alternate", "co-interior"] as const);
      const a = angle(rng, 28, 152);
      const where = {
        corresponding: "Two corresponding angles sit in matching places at the two crossings.",
        alternate: "Two alternate angles lie between the parallel lines, on opposite sides of the crossing line.",
        "co-interior": "Two co-interior angles lie between the parallel lines, on the same side of the crossing line.",
      }[kind];
      const equal = kind !== "co-interior";
      const value = equal ? a : 180 - a;
      const item = number(
        `A line crosses two parallel lines. ${where} One is $${a}^\\circ$. What is the other, in degrees?`,
        value,
        {
          explanation: equal
            ? `${kind === "alternate" ? "Alternate" : "Corresponding"} angles on parallel lines are equal, so the other is ${a}°.`
            : `Co-interior angles on parallel lines add up to 180°, so the other is 180° − ${a}° = ${180 - a}°.`,
          hints: [
            "Are these two angles equal, or do they add up to something?",
            "Picture sliding one crossing along the line onto the other.",
          ],
          check: equal ? `${a}` : `180 - ${a}`,
        },
      );
      return {
        ...item,
        wrong: mistakes(String(value), [String(equal ? 180 - a : a), String(360 - a), String(90 - (a % 90))]),
      };
    },
  }),
  short({
    id: "geo.angles.solve",
    concept: "geo.angles",
    slot: "an-line",
    seconds: 75,
    make(rng) {
      const kind = rng.pick(["line", "alternate", "co-interior"] as const);
      const x = rng.int(12, 40);
      if (kind === "alternate") {
        // Both angles equal a real angle where a line crosses two parallel ones: from 15° to 165°.
        let a: number, b: number, c: number;
        do {
          c = rng.int(1, 3);
          a = c + rng.int(1, 3);
          b = rng.int(-15, 20);
        } while (a * x + b < 15 || a * x + b > 165);
        const d = (a - c) * x + b;
        return number(
          `A line crosses two parallel lines. Two alternate angles are $(${lin(a, b)})^\\circ$ and $(${lin(c, d)})^\\circ$. What is $x$?`,
          x,
          {
            explanation: `Alternate angles are equal, so ${linText(a, b)} = ${linText(c, d)}. Then ${a - c === 1 ? "" : a - c}x = ${d - b}, and x = ${x}. Both angles are ${a * x + b}°.`,
            hints: ["Are alternate angles equal, or do they add up to 180°?", "Collect the x terms on one side."],
            check: `[x for x in range(0, 200) if ${a} * x + ${b} == ${c} * x + ${d}][0]`,
          },
        );
      }
      // Two angles that add up to 180°, on a line or co-interior.
      let a: number, b: number, c: number, d: number;
      do {
        a = rng.int(2, 5);
        c = rng.int(1, 4);
        b = rng.int(-10, 25);
        d = 180 - (a + c) * x - b;
      } while (a * x + b < 15 || c * x + d < 15 || Math.abs(d) > 60);
      const line = kind === "line";
      return number(
        line
          ? `Two angles lie side by side on a straight line: $(${lin(a, b)})^\\circ$ and $(${lin(c, d)})^\\circ$. What is $x$?`
          : `A line crosses two parallel lines. Two co-interior angles are $(${lin(a, b)})^\\circ$ and $(${lin(c, d)})^\\circ$. What is $x$?`,
        x,
        {
          explanation: `${line ? "Angles on a straight line" : "Co-interior angles"} add up to 180°, so ${linText(a + c, b + d)} = 180. Then ${a + c}x = ${180 - b - d}, and x = ${x}. The angles are ${a * x + b}° and ${c * x + d}°.`,
          hints: [
            line
              ? "What do angles on a straight line add up to?"
              : "Are co-interior angles equal, or do they add up to 180°?",
            "Collect the x terms and the numbers, then solve.",
          ],
          check: `[x for x in range(0, 200) if ${a} * x + ${b} + ${c} * x + ${d} == 180][0]`,
        },
      );
    },
  }),
  short({
    id: "geo.angles.point",
    concept: "geo.angles",
    slot: "an-line",
    seconds: 60,
    make(rng) {
      const kind = rng.pick(["equal", "multiples"] as const);
      if (kind === "equal") {
        // Four angles round a point, two of them known and two equal.
        let a: number, b: number, x: number;
        do {
          a = rng.int(40, 160);
          b = rng.int(40, 160);
          x = (360 - a - b) / 2;
        } while (!Number.isInteger(x) || x < 20);
        return number(
          `Four angles meet at a point: $${a}^\\circ$, $${b}^\\circ$, $x^\\circ$ and $x^\\circ$. What is $x$?`,
          x,
          {
            explanation: `Angles round a point add up to 360°, so ${a} + ${b} + 2x = 360. Then 2x = ${360 - a - b}, and x = ${x}.`,
            hints: ["What do the angles round a point add up to?", "There are two x's: collect them."],
            check: `(360 - ${a} - ${b}) / 2`,
          },
        );
      }
      // Angles round a point in given multiples of x, whose total divides 360.
      const sets = [
        [1, 2, 3],
        [2, 3, 4],
        [1, 3, 5],
        [3, 4, 5],
        [1, 4, 7],
        [2, 5, 8],
        [1, 2, 6],
        [3, 5, 7],
        [4, 5, 6],
        [1, 1, 3],
        [2, 3, 7],
      ];
      const pairs = sets
        .flatMap((s) => [1, 2, 3].map((k) => s.map((v) => v * k)))
        .filter((s) => 360 % (s[0] + s[1] + s[2]) === 0);
      const [p, q, r] = rng.shuffle(rng.pick(pairs));
      const total = p + q + r;
      const x = 360 / total;
      const term = (k: number) => (k === 1 ? "x" : `${k}x`);
      return number(
        `Three angles meet at a point: $${term(p)}^\\circ$, $${term(q)}^\\circ$ and $${term(r)}^\\circ$. What is $x$?`,
        x,
        {
          explanation: `Angles round a point add up to 360°, so ${total}x = 360 and x = ${x}. The angles are ${p * x}°, ${q * x}° and ${r * x}°.`,
          hints: ["What do the angles round a point add up to?", "Add the multiples of x."],
          check: `360 / (${p} + ${q} + ${r})`,
        },
      );
    },
  }),

  // The angles of triangles and polygons.
  quick({
    id: "geo.polygons.triangle",
    concept: "geo.polygons",
    slot: "po-triangle",
    difficulty: -0.5,
    seconds: 35,
    make(rng) {
      const kind = rng.pick(["third", "apex", "base", "exterior"] as const);
      if (kind === "third") {
        const a = rng.int(25, 100);
        const b = rng.int(20, 150 - a);
        const c = 180 - a - b;
        const item = number(
          `Two angles of a triangle are $${a}^\\circ$ and $${b}^\\circ$. What is the third, in degrees?`,
          c,
          {
            explanation: `The angles of a triangle add up to 180°, so the third is 180° − ${a}° − ${b}° = ${c}°.`,
            hints: ["What do a triangle's angles add up to?", "Take away the two you know."],
            check: `180 - ${a} - ${b}`,
          },
        );
        return { ...item, wrong: mistakes(String(c), [String(360 - a - b), String(a + b), String(c + 10)]) };
      }
      if (kind === "apex") {
        const apex = 2 * rng.int(10, 70);
        const base = (180 - apex) / 2;
        const item = number(
          `An isosceles triangle has the angle between its two equal sides $${apex}^\\circ$. What is each of its other two angles, in degrees?`,
          base,
          {
            explanation: `The other two angles are equal and together make 180° − ${apex}° = ${180 - apex}°, so each is ${base}°.`,
            hints: ["Which two angles of an isosceles triangle are equal?", "Share what is left of 180° between them."],
            check: `(180 - ${apex}) / 2`,
          },
        );
        return {
          ...item,
          wrong: positive(
            mistakes(String(base), [String(180 - apex), String(apex), String(90 - apex), String(base + 10)]),
          ),
        };
      }
      if (kind === "base") {
        const base = rng.int(25, 85);
        const apex = 180 - 2 * base;
        const item = number(
          `An isosceles triangle has two equal angles of $${base}^\\circ$. What is its third angle, in degrees?`,
          apex,
          {
            explanation: `The angles add up to 180°, so the third is 180° − 2 × ${base}° = ${apex}°.`,
            hints: ["There are two angles of this size.", "What do a triangle's angles add up to?"],
            check: `180 - 2 * ${base}`,
          },
        );
        return {
          ...item,
          wrong: mistakes(String(apex), [
            String(180 - base),
            String((180 - base) / 2),
            String(base),
            String(apex + 10),
          ]),
        };
      }
      const a = rng.int(25, 80);
      const b = rng.int(25, 80);
      const item = number(
        `Two angles of a triangle are $${a}^\\circ$ and $${b}^\\circ$. One side is extended beyond the third corner. What is the exterior angle there, in degrees?`,
        a + b,
        {
          explanation: `The exterior angle equals the two interior angles opposite it added: ${a}° + ${b}° = ${a + b}°. The third interior angle is ${180 - a - b}°, and the exterior angle makes 180° with it.`,
          hints: [
            "Find the third interior angle first, or use the rule for exterior angles.",
            "The exterior angle and the third angle lie on a straight line.",
          ],
          check: `180 - (180 - ${a} - ${b})`,
        },
      );
      return {
        ...item,
        wrong: mistakes(String(a + b), [String(180 - a - b), String(360 - a - b), String(a + b + 10)]),
      };
    },
  }),
  quick({
    id: "geo.polygons.regular",
    concept: "geo.polygons",
    slot: "po-polygon",
    difficulty: 0,
    seconds: 40,
    make(rng) {
      const kind = rng.pick(["sum", "exterior", "interior"] as const);
      if (kind === "sum") {
        const n = rng.int(5, 20);
        const total = (n - 2) * 180;
        const item = number(`What do the interior angles of a ${polygon(n)} add up to, in degrees?`, total, {
          explanation: `From one corner, the diagonals cut a polygon with ${n} sides into ${n} − 2 = ${n - 2} triangles, so its angles add up to ${n - 2} × 180° = ${total}°.`,
          hints: ["Into how many triangles do the diagonals from one corner cut it?", "Each triangle gives 180°."],
          check: `(${n} - 2) * 180`,
        });
        return {
          ...item,
          wrong: mistakes(String(total), [String(n * 180), String((n - 1) * 180), String(360), String(total - 360)]),
        };
      }
      const n = rng.pick(REGULAR);
      const ext = 360 / n;
      const int = 180 - ext;
      if (kind === "exterior") {
        const item = number(`What is each exterior angle of a regular ${polygon(n)}, in degrees?`, ext, {
          explanation: `The exterior angles of any polygon add up to 360°, and a regular one has ${n} equal ones, so each is 360° ÷ ${n} = ${ext}°.`,
          hints: ["What do the exterior angles of a polygon add up to?", "They are all equal here."],
          check: `360 / ${n}`,
        });
        return {
          ...item,
          wrong: mistakes(String(ext), [String(int), String(180 / n), String(((n - 2) * 180) / n + 10)]),
        };
      }
      const item = number(`What is each interior angle of a regular ${polygon(n)}, in degrees?`, int, {
        explanation: `Each exterior angle is 360° ÷ ${n} = ${ext}°, and each interior angle makes 180° with it: 180° − ${ext}° = ${int}°.`,
        hints: ["Find an exterior angle first.", "An interior and an exterior angle lie on a straight line."],
        check: `(${n} - 2) * 180 / ${n}`,
      });
      return {
        ...item,
        wrong: mistakes(String(int), [
          String(ext),
          String(Math.round(((n - 2) * 180) / (n - 1))),
          String((n - 2) * 180),
        ]),
      };
    },
  }),
  short({
    id: "geo.polygons.sides",
    concept: "geo.polygons",
    slot: "po-polygon",
    seconds: 60,
    make(rng) {
      const kind = rng.pick(["interior", "exterior", "sum"] as const);
      if (kind === "sum") {
        const n = rng.int(5, 24);
        const total = (n - 2) * 180;
        return number(`The interior angles of a polygon add up to $${total}^\\circ$. How many sides does it have?`, n, {
          explanation: `A polygon with n sides has angles adding up to (n − 2) × 180°, so n − 2 = ${total} ÷ 180 = ${n - 2}, and n = ${n}.`,
          hints: ["Write the angle sum with n sides.", "Divide by 180 first."],
          check: `${total} // 180 + 2`,
        });
      }
      const n = rng.pick(REGULAR);
      const ext = 360 / n;
      if (kind === "exterior") {
        return number(`Each exterior angle of a regular polygon is $${ext}^\\circ$. How many sides does it have?`, n, {
          explanation: `The exterior angles add up to 360°, so there are 360 ÷ ${ext} = ${n} of them, one at each corner.`,
          hints: ["What do the exterior angles add up to?", "How many of this angle make that?"],
          check: `360 // ${ext}`,
        });
      }
      return number(
        `Each interior angle of a regular polygon is $${180 - ext}^\\circ$. How many sides does it have?`,
        n,
        {
          explanation: `Each exterior angle is 180° − ${180 - ext}° = ${ext}°, and they add up to 360°, so there are 360 ÷ ${ext} = ${n} sides.`,
          hints: ["Find the exterior angle first.", "What do the exterior angles add up to?"],
          check: `360 // (180 - ${180 - ext})`,
        },
      );
    },
  }),
  short({
    id: "geo.polygons.missing",
    concept: "geo.polygons",
    slot: "po-polygon",
    seconds: 75,
    make(rng) {
      const kind = rng.pick(["polygon", "triangle"] as const);
      if (kind === "triangle") {
        const sets = [
          [1, 2, 3],
          [1, 1, 4],
          [2, 3, 4],
          [1, 3, 5],
          [2, 2, 5],
          [1, 4, 4],
          [3, 4, 5],
          [2, 3, 7],
          [1, 2, 6],
          [4, 5, 6],
        ];
        const [p, q, r] = rng.pick(sets);
        const x = 180 / (p + q + r);
        const term = (k: number) => (k === 1 ? "x" : `${k}x`);
        return number(
          `The angles of a triangle are $${term(p)}^\\circ$, $${term(q)}^\\circ$ and $${term(r)}^\\circ$. What is $x$?`,
          x,
          {
            explanation: `The angles add up to 180°, so ${p + q + r}x = 180 and x = ${x}. The angles are ${p * x}°, ${q * x}° and ${r * x}°.`,
            hints: ["What do a triangle's angles add up to?", "Collect the x terms."],
            check: `180 / (${p} + ${q} + ${r})`,
          },
        );
      }
      const n = rng.int(4, 7);
      const total = (n - 2) * 180;
      const mean = total / n;
      const known: number[] = [];
      let missing: number;
      do {
        known.length = 0;
        for (let i = 0; i < n - 1; i++) known.push(Math.round(mean + rng.int(-25, 25)));
        missing = total - known.reduce((s, v) => s + v, 0);
      } while (missing < 40 || missing > 175);
      const list = known.map((v) => `$${v}^\\circ$`).join(", ");
      return number(`A ${polygon(n)} has angles ${list} and $x^\\circ$. What is $x$?`, missing, {
        explanation: `A ${polygon(n)} has ${n} sides, so its angles add up to (${n} − 2) × 180° = ${total}°. The others make ${total - missing}°, so x = ${total} − ${total - missing} = ${missing}.`,
        hints: ["What do the angles of this polygon add up to?", "Add up the angles you know, then take them away."],
        check: `(${n} - 2) * 180 - (${known.join(" + ")})`,
      });
    },
  }),
];

/** The questions made fresh for Angles and polygons, each with its own numbers. */
export const generators = generated(templates);

import "server-only";
import { mistakes } from "@/content/algebra";
import { number, quick, short } from "@/content/make";
import { generated, type Generator } from "@/engine/learn/items";
import type { Rng } from "@/engine/review/random";

/** x to one decimal place, as a number. */
const round1 = (x: number) => Math.round(x * 10) / 10;

/** A pair of lengths whose product is even, so half of it is a whole number. */
function evenProduct(rng: Rng, lo: number, hi: number) {
  let a: number, b: number;
  do {
    a = rng.int(lo, hi);
    b = rng.int(lo, hi);
  } while ((a * b) % 2 !== 0 || a === b);
  return [a, b] as const;
}

/** An angle at the centre, a multiple of 10° or 15°, and a radius for which a fraction of the circle comes out whole. */
function sector(rng: Rng, whole: (angle: number, r: number) => boolean) {
  let angle: number, r: number;
  do {
    angle = rng.pick([30, 40, 45, 60, 72, 80, 90, 100, 120, 135, 140, 150, 160, 200, 210, 240, 270, 300]);
    r = rng.int(2, 12);
  } while (!whole(angle, r));
  return { angle, r };
}

const templates: Generator[] = [
  // Shapes with straight sides.
  quick({
    id: "geo.area.shapes",
    concept: "geo.area",
    slot: "sa-shapes",
    difficulty: -0.5,
    seconds: 35,
    make(rng) {
      const kind = rng.pick(["triangle", "parallelogram", "trapezium"] as const);
      if (kind === "triangle") {
        const [b, h] = evenProduct(rng, 3, 20);
        const area = (b * h) / 2;
        const item = number(
          `A triangle has a base of ${b} cm and a perpendicular height of ${h} cm. What is its area, in square centimetres?`,
          area,
          {
            explanation: `A triangle's area is half its base times its height: ½ × ${b} × ${h} = ${area} cm².`,
            hints: ["A triangle is half of a rectangle with the same base and height.", "Multiply, then halve."],
            check: `${b} * ${h} / 2`,
          },
        );
        return {
          ...item,
          wrong: mistakes(String(area), [String(b * h), String(b + h), String(2 * (b + h)), String(area + b)]),
        };
      }
      if (kind === "parallelogram") {
        const b = rng.int(5, 18);
        const h = rng.int(3, 12);
        const s = h + rng.int(1, 5);
        const area = b * h;
        const item = number(
          `A parallelogram has a base of ${b} cm and slanted sides of ${s} cm, and its perpendicular height is ${h} cm. What is its area, in square centimetres?`,
          area,
          {
            explanation: `A parallelogram's area is its base times its perpendicular height: ${b} × ${h} = ${area} cm². The slanted side is not the height.`,
            hints: [
              "Which length is at right angles to the base?",
              "Cut a triangle off one end and move it to the other.",
            ],
            check: `${b} * ${h}`,
          },
        );
        return {
          ...item,
          wrong: mistakes(String(area), [String(b * s), String((b * h) / 2), String(2 * (b + s)), String(area + h)]),
        };
      }
      let a: number, b: number, h: number;
      do {
        a = rng.int(3, 12);
        b = a + rng.int(2, 10);
        h = rng.int(2, 12);
      } while (((a + b) * h) % 2 !== 0);
      const area = ((a + b) * h) / 2;
      const item = number(
        `A trapezium has parallel sides of ${a} cm and ${b} cm, which are ${h} cm apart. What is its area, in square centimetres?`,
        area,
        {
          explanation: `A trapezium's area is half the sum of its parallel sides times the height: ½ × (${a} + ${b}) × ${h} = ${area} cm².`,
          hints: ["Two copies of a trapezium make a parallelogram.", "Add the parallel sides first."],
          check: `(${a} + ${b}) * ${h} / 2`,
        },
      );
      return {
        ...item,
        wrong: mistakes(String(area), [String((a + b) * h), String(a * b * h), String(b * h), String(a * h)]),
      };
    },
  }),
  quick({
    id: "geo.area.missing",
    concept: "geo.area",
    slot: "sa-shapes",
    difficulty: 0,
    seconds: 40,
    make(rng) {
      const kind = rng.pick(["triangle", "rectangle", "parallelogram"] as const);
      const b = rng.int(4, 16);
      const h = rng.int(3, 15);
      if (kind === "triangle") {
        // An even base keeps the area whole.
        const base = 2 * Math.ceil(b / 2);
        const area = (base * h) / 2;
        const item = number(
          `A triangle has an area of ${area} square centimetres and a base of ${base} cm. What is its perpendicular height, in centimetres?`,
          h,
          {
            explanation: `½ × ${base} × h = ${area}, so ${base / 2}h = ${area} and h = ${h} cm.`,
            hints: ["Put what you know into A = ½bh.", "Then solve for h."],
            check: `2 * ${area} / ${base}`,
          },
        );
        return {
          ...item,
          wrong: mistakes(String(h), [String(h / 2), String(area - base), String(area * base), String(2 * h)]),
        };
      }
      const area = b * h;
      const shape = kind === "rectangle" ? "A rectangle" : "A parallelogram";
      const known = kind === "rectangle" ? `is ${b} cm long` : `has a base of ${b} cm`;
      const asked = kind === "rectangle" ? "How wide is it" : "What is its perpendicular height";
      const item = number(
        `${shape} has an area of ${area} square centimetres and ${known}. ${asked}, in centimetres?`,
        h,
        {
          explanation: `${b} × ${kind === "rectangle" ? "w" : "h"} = ${area}, so it is ${area} ÷ ${b} = ${h} cm.`,
          hints: ["Area is one length times the other.", "Divide the area by the length you know."],
          check: `${area} / ${b}`,
        },
      );
      return {
        ...item,
        wrong: mistakes(String(h), [String(area - b), String(2 * h), String(area * b), String(h + 1)]),
      };
    },
  }),
  short({
    id: "geo.area.built",
    concept: "geo.area",
    slot: "sa-built",
    seconds: 75,
    make(rng) {
      const kind = rng.pick(["corner", "roof", "hole", "frame"] as const);
      if (kind === "corner") {
        const L = rng.int(8, 16);
        const W = rng.int(6, 12);
        const p = rng.int(2, L - 3);
        const q = rng.int(2, W - 3);
        return number(
          `An L-shape is a rectangle ${L} cm by ${W} cm with a rectangle ${p} cm by ${q} cm cut from one corner. What is its area, in square centimetres?`,
          L * W - p * q,
          {
            explanation: `The whole rectangle is ${L} × ${W} = ${L * W} cm², and the corner cut out is ${p} × ${q} = ${p * q} cm², so ${L * W} − ${p * q} = ${L * W - p * q} cm².`,
            hints: ["Find the area of the whole rectangle.", "Then take away the corner that is missing."],
            check: `${L} * ${W} - ${p} * ${q}`,
          },
        );
      }
      if (kind === "roof") {
        const w = 2 * rng.int(2, 8);
        const t = rng.int(3, 10);
        const h = rng.int(2, 8);
        return number(
          `A wall is a rectangle ${w} m wide and ${t} m tall, with a triangle on top whose base is the rectangle's top edge and whose top corner is ${h} m above it. What is the area of the wall, in square metres?`,
          w * t + (w * h) / 2,
          {
            explanation: `The rectangle is ${w} × ${t} = ${w * t} m² and the triangle ½ × ${w} × ${h} = ${(w * h) / 2} m², so together ${w * t + (w * h) / 2} m².`,
            hints: ["Split the wall into a rectangle and a triangle.", "Add their areas."],
            check: `${w} * ${t} + ${w} * ${h} / 2`,
          },
        );
      }
      if (kind === "hole") {
        const L = rng.int(10, 20);
        const W = rng.int(8, 15);
        const b = 2 * rng.int(1, 3);
        const h = rng.int(2, W - 4);
        return number(
          `A metal plate is a rectangle ${L} cm by ${W} cm with a triangular hole cut out of it, with a base of ${b} cm and a perpendicular height of ${h} cm. What area of metal is left, in square centimetres?`,
          L * W - (b * h) / 2,
          {
            explanation: `The plate is ${L} × ${W} = ${L * W} cm², and the hole ½ × ${b} × ${h} = ${(b * h) / 2} cm², so ${L * W - (b * h) / 2} cm² of metal is left.`,
            hints: ["Find the area of the whole plate.", "Take away the area of the hole."],
            check: `${L} * ${W} - ${b} * ${h} / 2`,
          },
        );
      }
      const outer = rng.int(8, 16);
      const border = rng.int(1, 3);
      const inner = outer - 2 * border;
      return number(
        `A square picture frame is ${outer} cm along each outside edge, and the frame is ${border} cm wide all round. What is the area of the frame itself, in square centimetres?`,
        outer * outer - inner * inner,
        {
          explanation: `The hole in the middle is ${outer} − 2 × ${border} = ${inner} cm across, so the frame is ${outer}² − ${inner}² = ${outer * outer} − ${inner * inner} = ${outer * outer - inner * inner} cm².`,
          hints: [
            "How wide is the hole in the middle? The border is on both sides.",
            "The frame is the whole square minus the hole.",
          ],
          check: `${outer} ** 2 - (${outer} - 2 * ${border}) ** 2`,
        },
      );
    },
  }),
  short({
    id: "geo.area.equal",
    concept: "geo.area",
    slot: "sa-shapes",
    seconds: 75,
    make(rng) {
      const kind = rng.pick(["triangle", "trapezium"] as const);
      if (kind === "triangle") {
        // A rectangle and a triangle of the same area: the triangle's height.
        const a = rng.int(3, 12);
        const b = rng.int(3, 12);
        const base = rng.pick([2, 3, 4, 6, 8, 12].filter((v) => (2 * a * b) % v === 0 && v !== a && v !== b));
        const h = (2 * a * b) / base;
        return number(
          `A rectangle ${a} cm by ${b} cm and a triangle with a base of ${base} cm have the same area. What is the triangle's perpendicular height, in centimetres?`,
          h,
          {
            explanation: `The rectangle's area is ${a} × ${b} = ${a * b} cm². So ½ × ${base} × h = ${a * b}, and h = 2 × ${a * b} ÷ ${base} = ${h} cm.`,
            hints: ["Find the rectangle's area first.", "Then solve ½ × base × h = that area."],
            check: `2 * ${a} * ${b} / ${base}`,
          },
        );
      }
      let a: number, b: number, h: number;
      do {
        a = rng.int(3, 12);
        b = a + rng.int(2, 10);
        h = rng.int(2, 12);
      } while (((a + b) * h) % 2 !== 0);
      const area = ((a + b) * h) / 2;
      return number(
        `A trapezium has an area of ${area} square centimetres, and its parallel sides are ${a} cm and ${b} cm. How far apart are the parallel sides, in centimetres?`,
        h,
        {
          explanation: `½ × (${a} + ${b}) × h = ${area}, so ${(a + b) / 2}h = ${area} and h = ${h} cm.`,
          hints: ["Put what you know into the trapezium's formula.", "Add the parallel sides, halve, then divide."],
          check: `2 * ${area} / (${a} + ${b})`,
        },
      );
    },
  }),

  // Circles.
  quick({
    id: "geo.circles.measure",
    concept: "geo.circles",
    slot: "ci-circle",
    difficulty: -0.5,
    seconds: 35,
    make(rng) {
      const kind = rng.pick(["circumference", "area", "decimal"] as const);
      const diameter = rng.pick([true, false]);
      const r = rng.int(2, 15);
      const given = diameter ? `is ${2 * r} cm across: its diameter is ${2 * r} cm` : `has a radius of ${r} cm`;
      if (kind === "circumference") {
        const item = number(`A circle ${given}. Its circumference is $k\\pi$ cm. What is $k$?`, 2 * r, {
          explanation: `C = πd = 2πr = 2 × π × ${r} = ${2 * r}π cm, so k = ${2 * r}.`,
          hints: ["The circumference is π times the diameter.", "How long is the diameter?"],
          check: `2 * ${r}`,
        });
        return {
          ...item,
          wrong: mistakes(String(2 * r), [String(r * r), String(r), String(4 * r * r), String(4 * r)]),
        };
      }
      if (kind === "area") {
        const item = number(`A circle ${given}. Its area is $k\\pi$ square centimetres. What is $k$?`, r * r, {
          explanation: `${diameter ? `The radius is half the diameter, ${r} cm, so the` : "The"} area is π × ${r}² = ${r * r}π cm², and k = ${r * r}.`,
          hints: ["The area uses the radius.", "Square the radius."],
          check: `${r} ** 2`,
        });
        return {
          ...item,
          wrong: mistakes(String(r * r), [String(4 * r * r), String(2 * r), String(2 * r * r), String(r)]),
        };
      }
      const value = round1(Math.PI * r * r);
      const item = number(`A circle ${given}. What is its area in square centimetres, to 1 decimal place?`, value, {
        explanation: `${diameter ? `The radius is ${r} cm, so ` : ""}A = πr² = π × ${r * r} = ${(Math.PI * r * r).toFixed(3)}..., which is ${value} cm² to 1 decimal place.`,
        hints: ["Square the radius first.", "Then multiply by π, about 3.14159."],
        check: `round(__import__('math').pi * ${r} ** 2, 1)`,
      });
      return {
        ...item,
        key: { kind: "number" as const, value, tolerance: 0.05 },
        wrong: mistakes(String(value), [
          String(round1(2 * Math.PI * r)),
          String(round1(Math.PI * 4 * r * r)),
          String(round1(Math.PI * r)),
          String(round1(3 * r * r)),
        ]),
      };
    },
  }),
  quick({
    id: "geo.circles.sector",
    concept: "geo.circles",
    slot: "ci-sector",
    difficulty: 0,
    seconds: 45,
    make(rng) {
      const arc = rng.pick([true, false]);
      if (arc) {
        const { angle, r } = sector(rng, (angle, r) => (angle * r) % 180 === 0 && angle !== 180);
        const k = (angle * r) / 180;
        const item = number(
          `A sector of a circle of radius ${r} cm has an angle of $${angle}^\\circ$ at the centre. Its arc length is $k\\pi$ cm. What is $k$?`,
          k,
          {
            explanation: `The sector is ${angle}/360 of the circle, so its arc is ${angle}/360 of the circumference 2π × ${r} = ${2 * r}π, which is ${k}π cm.`,
            hints: ["What fraction of the circle is the sector?", "Take that fraction of the circumference."],
            check: `${angle} / 360 * 2 * ${r}`,
          },
        );
        const area = (angle * r * r) / 360;
        return { ...item, wrong: mistakes(String(k), [String(area), String(2 * r), String(k / 2), String(2 * k)]) };
      }
      const { angle, r } = sector(rng, (angle, r) => (angle * r * r) % 360 === 0);
      const k = (angle * r * r) / 360;
      const item = number(
        `A sector of a circle of radius ${r} cm has an angle of $${angle}^\\circ$ at the centre. Its area is $k\\pi$ square centimetres. What is $k$?`,
        k,
        {
          explanation: `The sector is ${angle}/360 of the circle, whose area is π × ${r}² = ${r * r}π, so the sector is ${k}π cm².`,
          hints: ["What fraction of the circle is the sector?", "Take that fraction of the circle's area."],
          check: `${angle} / 360 * ${r} ** 2`,
        },
      );
      return {
        ...item,
        wrong: mistakes(String(k), [String((angle * r) / 180), String(r * r), String(2 * k), String(r * r - k)]),
      };
    },
  }),
  short({
    id: "geo.circles.reverse",
    concept: "geo.circles",
    slot: "ci-circle",
    seconds: 75,
    make(rng) {
      const kind = rng.pick(["circumference", "area", "decimal", "angle"] as const);
      if (kind === "circumference") {
        const r = rng.int(2, 25);
        return number(`A circle has a circumference of $${2 * r}\\pi$ cm. What is its radius, in centimetres?`, r, {
          explanation: `C = 2πr, so 2πr = ${2 * r}π and r = ${2 * r}π ÷ 2π = ${r} cm.`,
          hints: ["Write C = 2πr with what you know.", "Divide both sides by 2π."],
          check: `${2 * r} / 2`,
        });
      }
      if (kind === "area") {
        const r = rng.int(2, 20);
        return number(
          `A circle has an area of $${r * r}\\pi$ square centimetres. What is its diameter, in centimetres?`,
          2 * r,
          {
            explanation: `πr² = ${r * r}π, so r² = ${r * r}, r = ${r} cm, and the diameter is 2r = ${2 * r} cm.`,
            hints: [
              "Find the radius first: divide by π, then take the square root.",
              "The diameter is twice the radius.",
            ],
            check: `2 * ${r * r} ** 0.5`,
          },
        );
      }
      if (kind === "decimal") {
        const C = rng.int(20, 120);
        const value = round1(C / (2 * Math.PI));
        return {
          ...number(
            `A circle has a circumference of ${C} cm. What is its radius in centimetres, to 1 decimal place?`,
            value,
            {
              explanation: `C = 2πr, so r = ${C} ÷ 2π = ${(C / (2 * Math.PI)).toFixed(3)}..., which is ${value} cm to 1 decimal place.`,
              hints: ["Make r the subject of C = 2πr.", "Divide by 2π, not by π alone."],
              check: `round(${C} / (2 * __import__('math').pi), 1)`,
            },
          ),
          key: { kind: "number" as const, value, tolerance: 0.05 },
        };
      }
      const { angle, r } = sector(rng, (angle, r) => (angle * r * r) % 360 === 0);
      const k = (angle * r * r) / 360;
      return number(
        `A sector of a circle of radius ${r} cm has an area of $${k}\\pi$ square centimetres. What is its angle at the centre, in degrees?`,
        angle,
        {
          explanation: `The whole circle's area is π × ${r}² = ${r * r}π, so the sector is ${k}/${r * r} of the circle, and its angle is ${k}/${r * r} × 360° = ${angle}°.`,
          hints: ["What is the area of the whole circle?", "What fraction of it is the sector?"],
          check: `${k} / ${r} ** 2 * 360`,
        },
      );
    },
  }),
  // Volume.
  quick({
    id: "geo.volume.solid",
    concept: "geo.volume",
    slot: "vo-prism",
    difficulty: -0.5,
    seconds: 40,
    make(rng) {
      const kind = rng.pick(["cuboid", "prism", "cylinder"] as const);
      if (kind === "cuboid") {
        const [l, w, h] = [rng.int(3, 15), rng.int(2, 10), rng.int(2, 9)];
        const v = l * w * h;
        const item = number(
          `A cuboid is ${l} cm long, ${w} cm wide and ${h} cm tall. What is its volume, in cubic centimetres?`,
          v,
          {
            explanation: `A cuboid holds its length times its width times its height in unit cubes: ${l} × ${w} × ${h} = ${v} cm³.`,
            hints: ["How many unit cubes make one layer, and how many layers are there?"],
            check: `${l} * ${w} * ${h}`,
          },
        );
        return {
          ...item,
          wrong: mistakes(String(v), [
            String(2 * (l * w + l * h + w * h)),
            String(l + w + h),
            String(l * w),
            String(v / 2),
          ]),
        };
      }
      if (kind === "prism") {
        const [b, t] = evenProduct(rng, 3, 12);
        const L = rng.int(4, 15);
        const v = ((b * t) / 2) * L;
        const item = number(
          `A prism ${L} cm long has a cross-section that is a triangle with a base of ${b} cm and a perpendicular height of ${t} cm. What is its volume, in cubic centimetres?`,
          v,
          {
            explanation: `The cross-section's area is ½ × ${b} × ${t} = ${(b * t) / 2} cm², and the prism is that area times its length: ${(b * t) / 2} × ${L} = ${v} cm³.`,
            hints: ["What is the area of the cross-section?", "A prism's volume is that area times its length."],
            check: `${b} * ${t} / 2 * ${L}`,
          },
        );
        return { ...item, wrong: mistakes(String(v), [String(2 * v), String((b * t) / 2), String(b * t * L * 3)]) };
      }
      const r = rng.int(2, 10);
      const h = rng.int(2, 15);
      const k = r * r * h;
      const item = number(
        `A cylinder has a radius of ${r} cm and a height of ${h} cm. Its volume is $k\\pi$ cubic centimetres. What is $k$?`,
        k,
        {
          explanation: `A cylinder is a prism with a circle for its cross-section: πr²h = π × ${r}² × ${h} = ${k}π cm³, so k = ${k}.`,
          hints: ["The cross-section is a circle: what is its area?", "Multiply by the height."],
          check: `${r} ** 2 * ${h}`,
        },
      );
      return { ...item, wrong: mistakes(String(k), [String(2 * r * h), String(r * h), String(4 * r * r * h)]) };
    },
  }),
  quick({
    id: "geo.volume.round",
    concept: "geo.volume",
    slot: "vo-round",
    difficulty: 0,
    seconds: 40,
    make(rng) {
      const kind = rng.pick(["cone", "sphere", "pyramid", "cone-surface", "sphere-surface"] as const);
      if (kind === "cone") {
        let r: number, h: number;
        do {
          r = rng.int(2, 12);
          h = rng.int(2, 15);
        } while ((r * r * h) % 3 !== 0);
        const k = (r * r * h) / 3;
        const item = number(
          `A cone has a base radius of ${r} cm and a height of ${h} cm. Its volume is $k\\pi$ cubic centimetres. What is $k$?`,
          k,
          {
            explanation: `A cone holds a third of the cylinder with the same base and height: ⅓ × π × ${r}² × ${h} = ${k}π cm³, so k = ${k}.`,
            hints: ["What would the cylinder with the same base and height hold?", "A cone holds a third of it."],
            check: `${r} ** 2 * ${h} / 3`,
          },
        );
        return { ...item, wrong: mistakes(String(k), [String(3 * k), String((r * r * h) / 2), String((r * h) / 3)]) };
      }
      if (kind === "pyramid") {
        let a: number, h: number;
        do {
          a = rng.int(2, 12);
          h = rng.int(2, 15);
        } while ((a * a * h) % 3 !== 0);
        const v = (a * a * h) / 3;
        const item = number(
          `A pyramid has a square base with sides of ${a} cm and a height of ${h} cm. What is its volume, in cubic centimetres?`,
          v,
          {
            explanation: `A pyramid holds a third of the prism with the same base and height: ⅓ × ${a}² × ${h} = ${v} cm³.`,
            hints: ["What would the cuboid with the same base and height hold?", "A pyramid holds a third of it."],
            check: `${a} ** 2 * ${h} / 3`,
          },
        );
        return { ...item, wrong: mistakes(String(v), [String(3 * v), String((a * a * h) / 2), String((a * h) / 3)]) };
      }
      if (kind === "sphere") {
        const r = 3 * rng.int(1, 4);
        const k = (4 * r ** 3) / 3;
        const item = number(
          `A sphere has a radius of ${r} cm. Its volume is $k\\pi$ cubic centimetres. What is $k$?`,
          k,
          {
            explanation: `A sphere's volume is 4/3 πr³ = 4/3 × π × ${r ** 3} = ${k}π cm³, so k = ${k}.`,
            hints: ["The volume of a sphere uses r cubed.", "Then take 4/3 of it."],
            check: `4 * ${r} ** 3 / 3`,
          },
        );
        return {
          ...item,
          wrong: mistakes(String(k), [String(4 * r ** 3), String(r ** 3), String((4 * r * r) / 3), String(4 * r * r)]),
        };
      }
      if (kind === "cone-surface") {
        const r = rng.int(2, 10);
        const l = r + rng.int(1, 8);
        const k = r * l;
        const item = number(
          `A cone has a base radius of ${r} cm and a slanted edge of ${l} cm, from the rim of its base to its tip. The area of its curved surface is $k\\pi$ square centimetres. What is $k$?`,
          k,
          {
            explanation: `Laid flat, the curved surface is a sector of radius ${l} whose arc is 2π × ${r}, so it is ${r}/${l} of a circle of area π × ${l}²: πrl = π × ${r} × ${l} = ${k}π cm², and k = ${k}.`,
            hints: ["Cut the cone down its slanted edge and lay it flat: what shape is it?", "Its area is πrl."],
            check: `${r} * ${l}`,
          },
        );
        return {
          ...item,
          wrong: mistakes(String(k), [String(r * r), String(l * l), String(2 * r * l), String(r * l + r * r)]),
        };
      }
      const r = rng.int(2, 12);
      const k = 4 * r * r;
      const item = number(
        `A sphere has a radius of ${r} cm. Its surface area is $k\\pi$ square centimetres. What is $k$?`,
        k,
        {
          explanation: `A sphere's surface area is 4πr² = 4 × π × ${r * r} = ${k}π cm², so k = ${k}.`,
          hints: ["The surface area of a sphere is 4πr²."],
          check: `4 * ${r} ** 2`,
        },
      );
      return { ...item, wrong: mistakes(String(k), [String(2 * r * r), String(r * r), String((4 * r ** 3) / 3)]) };
    },
  }),
  short({
    id: "geo.volume.reverse",
    concept: "geo.volume",
    slot: "vo-prism",
    seconds: 75,
    make(rng) {
      const kind = rng.pick(["cylinder-height", "cuboid-depth", "cone-height", "litres"] as const);
      if (kind === "cylinder-height") {
        const r = rng.int(2, 10);
        const h = rng.int(2, 15);
        const k = r * r * h;
        return number(
          `A cylinder has a volume of $${k}\\pi$ cubic centimetres and a radius of ${r} cm. How tall is it, in centimetres?`,
          h,
          {
            explanation: `πr²h = ${k}π with r = ${r} gives ${r * r}h = ${k}, so h = ${k} ÷ ${r * r} = ${h} cm.`,
            hints: ["Write the volume formula with what you know in it.", "Divide by the area of the circle."],
            check: `${k} / ${r} ** 2`,
          },
        );
      }
      if (kind === "cone-height") {
        let r: number, h: number;
        do {
          r = rng.int(2, 9);
          h = rng.int(2, 15);
        } while ((r * r * h) % 3 !== 0);
        const k = (r * r * h) / 3;
        return number(
          `A cone has a volume of $${k}\\pi$ cubic centimetres and a base radius of ${r} cm. How tall is it, in centimetres?`,
          h,
          {
            explanation: `⅓πr²h = ${k}π with r = ${r} gives ${r * r}h = ${3 * k}, so h = ${3 * k} ÷ ${r * r} = ${h} cm.`,
            hints: ["Write the cone's volume formula with what you know in it.", "Clear the third first."],
            check: `3 * ${k} / ${r} ** 2`,
          },
        );
      }
      if (kind === "cuboid-depth") {
        const l = rng.int(4, 15);
        const w = rng.int(3, 10);
        const d = rng.int(2, 12);
        const v = l * w * d;
        return number(
          `A box with a rectangular base ${l} cm by ${w} cm holds ${v} cubic centimetres. How deep is it, in centimetres?`,
          d,
          {
            explanation: `${l} × ${w} × d = ${v}, so ${l * w}d = ${v} and d = ${v} ÷ ${l * w} = ${d} cm.`,
            hints: ["How much does one layer 1 cm deep hold?", "How many such layers make the volume?"],
            check: `${v} / (${l} * ${w})`,
          },
        );
      }
      const l = 10 * rng.int(3, 12);
      const w = 10 * rng.int(2, 6);
      const d = 5 * rng.int(4, 12);
      const litres = (l * w * d) / 1000;
      return number(
        `A tank is ${l} cm long, ${w} cm wide and ${d} cm deep. How many litres does it hold when full?`,
        litres,
        {
          explanation: `It holds ${l} × ${w} × ${d} = ${l * w * d} cm³, and a litre is 1000 cm³, so ${litres} litres.`,
          hints: ["Find the volume in cubic centimetres.", "How many cubic centimetres make a litre?"],
          check: `${l} * ${w} * ${d} / 1000`,
        },
      );
    },
  }),
];

/** The questions made fresh for Area, circles and volume, each with its own numbers. */
export const generators = generated(templates);

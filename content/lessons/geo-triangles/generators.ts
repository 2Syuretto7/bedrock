import "server-only";
import { mistakes } from "@/content/algebra";
import { number, quick, short } from "@/content/make";
import { generated, type Generator } from "@/engine/learn/items";
import type { Rng } from "@/engine/review/random";

/**
 * x to a number of decimal places, rounding halves up, and the same in
 * Python, so the question and its check agree to the last digit.
 */
const places = (x: number, n: number) => Math.floor(x * 10 ** n + 0.5) / 10 ** n;
const py = (expression: string, n: number) =>
  `__import__('math').floor((${expression}) * ${10 ** n} + 0.5) / ${10 ** n}`;

/** Python's sine and cosine of an angle in degrees, and the inverses in degrees. */
const pySin = (d: number) => `__import__('math').sin(__import__('math').radians(${d}))`;
const pyCos = (d: number) => `__import__('math').cos(__import__('math').radians(${d}))`;
const pyAsin = (x: string) => `__import__('math').degrees(__import__('math').asin(${x}))`;
const pyAcos = (x: string) => `__import__('math').degrees(__import__('math').acos(${x}))`;

const rad = (d: number) => (d * Math.PI) / 180;
const deg = (r: number) => (r * 180) / Math.PI;
const sin = (d: number) => Math.sin(rad(d));
const cos = (d: number) => Math.cos(rad(d));

/** A number to 2 decimal places as text, and an angle to 1, for options and explanations. */
const two = (x: number) => String(places(x, 2));
const one = (x: number) => String(places(x, 1));

/** An angle in whole multiples of 5°, from lo to hi, never a right angle. */
function angle(rng: Rng, lo: number, hi: number) {
  let d: number;
  do d = 5 * rng.int(Math.ceil(lo / 5), Math.floor(hi / 5));
  while (d === 90);
  return d;
}

/** A number question with its key to a tolerance, and its named mistakes. */
function keyed(item: ReturnType<typeof number>, value: number, tolerance: number, wrong?: string[]) {
  return {
    ...item,
    key: { kind: "number" as const, value, tolerance },
    ...(wrong ? { wrong: mistakes(String(value), wrong) } : {}),
  };
}

const templates: Generator[] = [
  // The area of any triangle.
  quick({
    id: "geo.triangle-area.sas",
    concept: "geo.triangle-area",
    slot: "ta-area",
    difficulty: 0,
    seconds: 50,
    make(rng) {
      const a = rng.int(3, 20);
      const b = rng.int(3, 20);
      const C = angle(rng, 20, 160);
      const value = places(0.5 * a * b * sin(C), 2);
      const item = number(
        `Two sides of a triangle are ${a} cm and ${b} cm, with an angle of $${C}^\\circ$ between them. What is its area, in cm² to 2 decimal places?`,
        value,
        {
          explanation: `Area = ½ × ${a} × ${b} × sin ${C}° = ${0.5 * a * b} × ${sin(C).toFixed(4)}... = ${(0.5 * a * b * sin(C)).toFixed(4)}..., which is ${value} cm².${C > 90 ? ` The formula holds for an obtuse angle, as sin ${C}° = sin ${180 - C}°.` : ""}`,
          hints: ["Which angle does the formula need?", "Area = ½ab sin C, with C between a and b."],
          check: py(`0.5 * ${a} * ${b} * ${pySin(C)}`, 2),
        },
      );
      return keyed(item, value, 0.005, [two(a * b * sin(C)), two(0.5 * a * b), two(0.5 * a * b * Math.abs(cos(C)))]);
    },
  }),
  quick({
    id: "geo.triangle-area.shape",
    concept: "geo.triangle-area",
    slot: "ta-area",
    difficulty: 0.5,
    seconds: 60,
    make(rng) {
      const kind = rng.pick(["equilateral", "parallelogram", "polygon"] as const);
      if (kind === "equilateral") {
        const s = rng.int(4, 20);
        const value = places(0.5 * s * s * sin(60), 2);
        const item = number(
          `An equilateral triangle has sides of ${s} cm. What is its area, in cm² to 2 decimal places?`,
          value,
          {
            explanation: `Every angle of an equilateral triangle is 60°, so its area is ½ × ${s} × ${s} × sin 60° = ${(0.5 * s * s * sin(60)).toFixed(4)}..., which is ${value} cm².`,
            hints: ["What is each angle of an equilateral triangle?", "Area = ½ab sin C."],
            check: py(`0.5 * ${s} * ${s} * ${pySin(60)}`, 2),
          },
        );
        return keyed(item, value, 0.005, [two(0.5 * s * s), two(s * s * sin(60)), two(0.25 * s * s)]);
      }
      if (kind === "parallelogram") {
        const a = rng.int(3, 15);
        const b = rng.int(3, 15);
        const t = angle(rng, 30, 80);
        const value = places(a * b * sin(t), 2);
        const item = number(
          `A parallelogram has sides of ${a} cm and ${b} cm, with an angle of $${t}^\\circ$ between them. What is its area, in cm² to 2 decimal places?`,
          value,
          {
            explanation: `A diagonal cuts it into two congruent triangles, each ½ × ${a} × ${b} × sin ${t}°, so the area is ${a} × ${b} × sin ${t}° = ${(a * b * sin(t)).toFixed(4)}..., which is ${value} cm².`,
            hints: ["Cut the parallelogram along a diagonal.", "What is the area of each triangle?"],
            check: py(`${a} * ${b} * ${pySin(t)}`, 2),
          },
        );
        return keyed(item, value, 0.005, [two(0.5 * a * b * sin(t)), two(a * b), two(a * b * cos(t))]);
      }
      const n = rng.pick([5, 6, 8, 9, 10, 12]);
      const r = rng.int(3, 12);
      const centre = 360 / n;
      const value = places(n * 0.5 * r * r * sin(centre), 2);
      const name = { 5: "pentagon", 6: "hexagon", 8: "octagon", 9: "nonagon", 10: "decagon", 12: "dodecagon" }[n];
      const item = number(
        `A regular ${name}, with ${n} sides, has its corners on a circle of radius ${r} cm. What is its area, in cm² to 2 decimal places?`,
        value,
        {
          explanation: `Lines from the centre to the corners cut it into ${n} triangles, each with two sides of ${r} cm and 360° ÷ ${n} = ${centre}° between them. So the area is ${n} × ½ × ${r} × ${r} × sin ${centre}° = ${(n * 0.5 * r * r * sin(centre)).toFixed(4)}..., which is ${value} cm².`,
          hints: ["Join each corner to the centre of the circle.", "What angle does each triangle have at the centre?"],
          check: py(`${n} * 0.5 * ${r} * ${r} * ${pySin(centre)}`, 2),
        },
      );
      return keyed(item, value, 0.005, [
        two(0.5 * r * r * sin(centre)),
        two(n * r * r * sin(centre)),
        two(n * 0.5 * r * r * sin(centre / 2)),
      ]);
    },
  }),
  short({
    id: "geo.triangle-area.reverse",
    concept: "geo.triangle-area",
    slot: "ta-area",
    seconds: 90,
    make(rng) {
      if (rng.pick([true, false])) {
        const a = rng.int(4, 15);
        const C = angle(rng, 25, 150);
        const area = rng.int(10, 80);
        const value = places((2 * area) / (a * sin(C)), 2);
        const item = number(
          `A triangle has an area of ${area} cm². Two of its sides meet at an angle of $${C}^\\circ$, and one of them is ${a} cm. How long is the other, in centimetres to 2 decimal places?`,
          value,
          {
            explanation: `${area} = ½ × ${a} × b × sin ${C}°, so b = ${2 * area} ÷ (${a} sin ${C}°) = ${((2 * area) / (a * sin(C))).toFixed(4)}..., which is ${value} cm.`,
            hints: ["Write the area formula with the unknown side in it.", "Then rearrange for that side."],
            check: py(`${2 * area} / (${a} * ${pySin(C)})`, 2),
          },
        );
        return keyed(item, value, 0.005);
      }
      const a = rng.int(5, 15);
      const b = rng.int(5, 15);
      // The area is a whole number less than half the two sides' product, so the angle exists and is not 90°.
      const area = rng.int(Math.ceil(0.15 * a * b), Math.floor(0.45 * a * b));
      const ratio = (2 * area) / (a * b);
      const value = places(deg(Math.asin(ratio)), 1);
      const item = number(
        `Two sides of a triangle are ${a} cm and ${b} cm, the angle between them is acute, and its area is ${area} cm². What is that angle, in degrees to 1 decimal place?`,
        value,
        {
          explanation: `${area} = ½ × ${a} × ${b} × sin C, so sin C = ${2 * area} ÷ ${a * b} = ${ratio.toFixed(4)}... and the acute angle is ${deg(Math.asin(ratio)).toFixed(3)}...°, which is ${value}°.`,
          hints: ["Put what you know into area = ½ab sin C.", "Find sin C, then the acute angle with that sine."],
          check: py(pyAsin(`${2 * area} / ${a * b}`), 1),
        },
      );
      return keyed(item, value, 0.05);
    },
  }),

  // The sine rule.
  quick({
    id: "geo.sine-rule.side",
    concept: "geo.sine-rule",
    slot: "sr-sides",
    difficulty: 0,
    seconds: 55,
    make(rng) {
      let A: number, B: number;
      do {
        A = angle(rng, 25, 110);
        B = angle(rng, 25, 110);
      } while (A === B || A + B > 155);
      const C = 180 - A - B;
      const a = rng.int(5, 20);
      const want = rng.pick(["b", "c"] as const);
      const W = want === "b" ? B : C;
      const value = places((a * sin(W)) / sin(A), 2);
      const prompt =
        want === "b"
          ? `In triangle $ABC$, $A = ${A}^\\circ$, $B = ${B}^\\circ$ and $a = ${a}$ cm. How long is $b$, in centimetres to 2 decimal places?`
          : `In triangle $ABC$, $A = ${A}^\\circ$, $B = ${B}^\\circ$ and $a = ${a}$ cm. How long is $c$, in centimetres to 2 decimal places?`;
      const item = number(prompt, value, {
        explanation: `${want === "c" ? `C = 180° − ${A}° − ${B}° = ${C}°. ` : ""}${want} ÷ sin ${W}° = ${a} ÷ sin ${A}°, so ${want} = ${a} sin ${W}° ÷ sin ${A}° = ${((a * sin(W)) / sin(A)).toFixed(4)}..., which is ${value} cm.`,
        hints: [
          want === "c" ? "Which angle is opposite c, and what is it?" : "Which side and angle make a whole pair?",
          `${want} ÷ sin ${want.toUpperCase()} = a ÷ sin A.`,
        ],
        check: py(`${a} * ${pySin(W)} / ${pySin(A)}`, 2),
      });
      const other = want === "b" ? C : B;
      return keyed(item, value, 0.005, [two((a * sin(A)) / sin(W)), two((a * sin(other)) / sin(A)), two((a * W) / A)]);
    },
  }),
  quick({
    id: "geo.sine-rule.angle",
    concept: "geo.sine-rule",
    slot: "sr-ambiguous",
    difficulty: 0.5,
    seconds: 60,
    make(rng) {
      const A = angle(rng, 25, 80);
      const b = rng.int(4, 12);
      const a = b + rng.int(1, 8);
      // a is longer than b, so B is smaller than A and only the acute angle fits.
      const ratio = (b * sin(A)) / a;
      const value = places(deg(Math.asin(ratio)), 1);
      const item = number(
        `In triangle $ABC$, $a = ${a}$ cm, $b = ${b}$ cm and $A = ${A}^\\circ$. What is the angle $B$, in degrees to 1 decimal place?`,
        value,
        {
          explanation: `sin B = ${b} sin ${A}° ÷ ${a} = ${ratio.toFixed(4)}..., so B = ${deg(Math.asin(ratio)).toFixed(3)}...°, which is ${value}°. b is shorter than a, so B is smaller than A, and the obtuse angle with the same sine cannot fit.`,
          hints: ["Which pair is whole?", "sin B ÷ b = sin A ÷ a."],
          check: py(pyAsin(`${b} * ${pySin(A)} / ${a}`), 1),
        },
      );
      const swapped = (a * sin(A)) / b;
      return keyed(item, value, 0.05, [
        one(180 - deg(Math.asin(ratio))),
        ...(swapped < 1 ? [one(deg(Math.asin(swapped)))] : []),
        one((A * b) / a),
        one(deg(Math.acos(ratio))),
      ]);
    },
  }),
  short({
    id: "geo.sine-rule.ambiguous",
    concept: "geo.sine-rule",
    slot: "sr-ambiguous",
    seconds: 100,
    make(rng) {
      const A = angle(rng, 20, 60);
      const b = rng.int(8, 16);
      const height = b * sin(A);
      // Whole lengths for a strictly between the height b sin A and b give two triangles.
      const between: number[] = [];
      for (let a = Math.floor(height) + 1; a < b; a++) if (a - height > 0.2) between.push(a);
      if (between.length > 0 && rng.pick([true, false])) {
        const a = rng.pick(between);
        const ratio = (b * sin(A)) / a;
        const acute = deg(Math.asin(ratio));
        const value = places(180 - acute, 1);
        const item = number(
          `In triangle $ABC$, $a = ${a}$ cm, $b = ${b}$ cm and $A = ${A}^\\circ$, and the angle $B$ is obtuse. What is $B$, in degrees to 1 decimal place?`,
          value,
          {
            explanation: `sin B = ${b} sin ${A}° ÷ ${a} = ${ratio.toFixed(4)}..., whose acute angle is ${acute.toFixed(3)}...°. The obtuse angle with the same sine is 180° less that, ${(180 - acute).toFixed(3)}...°, which is ${value}°, and it leaves room for the ${A}°.`,
            hints: ["Find sin B, and the acute angle a calculator gives.", "Which obtuse angle has the same sine?"],
            check: py(`180 - ${pyAsin(`${b} * ${pySin(A)} / ${a}`)}`, 1),
          },
        );
        return keyed(item, value, 0.05);
      }
      const options = [
        ...between.map((a) => ({ a, count: 2 })),
        { a: b + rng.int(0, 4), count: 1 },
        ...(Math.floor(height) >= 2 && height - Math.floor(height) > 0.2 ? [{ a: Math.floor(height), count: 0 }] : []),
      ];
      const { a, count } = rng.pick(options);
      const ratio = (b * sin(A)) / a;
      const why =
        count === 0
          ? `sin B = ${b} sin ${A}° ÷ ${a} = ${ratio.toFixed(4)}..., more than 1, and no angle has a sine above 1, so no triangle fits: the side a is too short to reach the third side.`
          : count === 1
            ? `sin B = ${b} sin ${A}° ÷ ${a} = ${ratio.toFixed(4)}..., so B = ${deg(Math.asin(ratio)).toFixed(2)}...° or 180° less that. a is at least as long as b, so B is no more than A, and only the acute angle fits: one triangle.`
            : `sin B = ${b} sin ${A}° ÷ ${a} = ${ratio.toFixed(4)}..., so B = ${deg(Math.asin(ratio)).toFixed(2)}...° or ${(180 - deg(Math.asin(ratio))).toFixed(2)}...°. Both leave room for the ${A}°, so two triangles fit.`;
      return number(
        `A triangle has $a = ${a}$ cm, $b = ${b}$ cm and $A = ${A}^\\circ$. How many different triangles have these measurements?`,
        count,
        {
          explanation: why,
          hints: [
            "Find sin B with the sine rule.",
            "Which angles below 180° have that sine, and does each leave room for A?",
          ],
          check: `(lambda r: 0 if r > 1 else (2 if ${A} + 180 - __import__('math').degrees(__import__('math').asin(r)) < 180 else 1))(${b} * ${pySin(A)} / ${a})`,
        },
      );
    },
  }),

  // The cosine rule.
  quick({
    id: "geo.cosine-rule.side",
    concept: "geo.cosine-rule",
    slot: "cr-side",
    difficulty: 0,
    seconds: 55,
    make(rng) {
      const a = rng.int(3, 15);
      const b = rng.int(3, 15);
      const C = angle(rng, 25, 155);
      const c2 = a * a + b * b - 2 * a * b * cos(C);
      const value = places(Math.sqrt(c2), 2);
      const item = number(
        `In triangle $ABC$, $a = ${a}$ cm, $b = ${b}$ cm and $C = ${C}^\\circ$. How long is $c$, in centimetres to 2 decimal places?`,
        value,
        {
          explanation: `c² = ${a}² + ${b}² − 2 × ${a} × ${b} × cos ${C}° = ${a * a + b * b} ${cos(C) < 0 ? "+" : "−"} ${Math.abs(2 * a * b * cos(C)).toFixed(3)}... = ${c2.toFixed(3)}..., so c = ${Math.sqrt(c2).toFixed(4)}..., which is ${value} cm.`,
          hints: ["Two sides and the angle between them: which rule?", "c² = a² + b² − 2ab cos C."],
          check: py(`(${a * a + b * b} - ${2 * a * b} * ${pyCos(C)}) ** 0.5`, 2),
        },
      );
      return keyed(item, value, 0.005, [
        two(Math.sqrt(a * a + b * b)),
        two(Math.sqrt(a * a + b * b + 2 * a * b * cos(C))),
        two(Math.sqrt(a * a + b * b - a * b * cos(C))),
        two(c2),
      ]);
    },
  }),
  quick({
    id: "geo.cosine-rule.angle",
    concept: "geo.cosine-rule",
    slot: "cr-angle",
    difficulty: 0.5,
    seconds: 60,
    make(rng) {
      let sides: number[];
      do sides = [rng.int(3, 15), rng.int(3, 15), rng.int(3, 15)];
      while (new Set(sides).size < 3 || sides.some((s, i) => s >= sides[(i + 1) % 3] + sides[(i + 2) % 3] - 1));
      const [p, q, r] = sides;
      const ratio = (q * q + r * r - p * p) / (2 * q * r);
      const value = places(deg(Math.acos(ratio)), 1);
      const item = number(
        `A triangle has sides of ${p} cm, ${q} cm and ${r} cm. What is the angle opposite the ${p} cm side, in degrees to 1 decimal place?`,
        value,
        {
          explanation: `cos θ = (${q}² + ${r}² − ${p}²) ÷ (2 × ${q} × ${r}) = ${q * q + r * r - p * p} ÷ ${2 * q * r} = ${ratio.toFixed(4)}..., so θ = ${deg(Math.acos(ratio)).toFixed(3)}...°, which is ${value}°.${ratio < 0 ? " The cosine is negative, so the angle is obtuse." : ""}`,
          hints: ["Three sides: which rule finds an angle?", "cos θ = (b² + c² − a²) ÷ 2bc, with a opposite θ."],
          check: py(pyAcos(`(${q * q + r * r - p * p}) / ${2 * q * r}`), 1),
        },
      );
      const opposite = (x: number, y: number, z: number) => deg(Math.acos((y * y + z * z - x * x) / (2 * y * z)));
      return keyed(item, value, 0.05, [
        one(opposite(q, p, r)),
        one(opposite(r, p, q)),
        one(180 - deg(Math.acos(ratio))),
      ]);
    },
  }),
  short({
    id: "geo.cosine-rule.apply",
    concept: "geo.cosine-rule",
    slot: "cr-side",
    seconds: 110,
    make(rng) {
      const kind = rng.pick(["roads", "diagonal", "largest"] as const);
      if (kind === "roads") {
        const p = rng.int(10, 60);
        const q = rng.int(10, 60);
        const t = angle(rng, 30, 150);
        const d2 = p * p + q * q - 2 * p * q * cos(t);
        const value = places(Math.sqrt(d2), 2);
        const item = number(
          `Two straight roads leave a junction at $${t}^\\circ$ to each other. One car drives ${p} km along one road and another ${q} km along the other. How far apart are they in a straight line, in kilometres to 2 decimal places?`,
          value,
          {
            explanation: `The roads and the line between the cars make a triangle with ${t}° between the ${p} km and the ${q} km. So d² = ${p}² + ${q}² − 2 × ${p} × ${q} × cos ${t}° = ${d2.toFixed(3)}..., and d = ${value} km.`,
            hints: ["Draw the triangle: which angle is between which sides?", "Two sides and the angle between them."],
            check: py(`(${p * p + q * q} - ${2 * p * q} * ${pyCos(t)}) ** 0.5`, 2),
          },
        );
        return keyed(item, value, 0.005);
      }
      if (kind === "diagonal") {
        const a = rng.int(3, 12);
        const b = rng.int(3, 12);
        const t = angle(rng, 30, 80);
        const longer = rng.pick([true, false]);
        const inside = longer ? 180 - t : t;
        const d2 = a * a + b * b - 2 * a * b * cos(inside);
        const value = places(Math.sqrt(d2), 2);
        const item = number(
          `A parallelogram has sides of ${a} cm and ${b} cm, and one of its angles is $${t}^\\circ$. How long is its ${longer ? "longer" : "shorter"} diagonal, in centimetres to 2 decimal places?`,
          value,
          {
            explanation: `The parallelogram's angles are ${t}° and ${180 - t}°. The ${longer ? "longer" : "shorter"} diagonal is opposite the ${inside}° angle in the triangle it cuts off: d² = ${a}² + ${b}² − 2 × ${a} × ${b} × cos ${inside}° = ${d2.toFixed(3)}..., so d = ${value} cm.`,
            hints: ["What are the parallelogram's other angles?", "Which angle is that diagonal opposite?"],
            check: py(`(${a * a + b * b} - ${2 * a * b} * ${pyCos(inside)}) ** 0.5`, 2),
          },
        );
        return keyed(item, value, 0.005);
      }
      let sides: number[];
      do sides = [rng.int(3, 14), rng.int(3, 14), rng.int(3, 14)];
      while (new Set(sides).size < 3 || Math.max(...sides) * 2 >= sides[0] + sides[1] + sides[2] - 1);
      const [x, y, z] = [...sides].sort((m, n) => m - n);
      const ratio = (x * x + y * y - z * z) / (2 * x * y);
      const value = places(deg(Math.acos(ratio)), 1);
      const item = number(
        `A triangle has sides of ${sides[0]} cm, ${sides[1]} cm and ${sides[2]} cm. What is its largest angle, in degrees to 1 decimal place?`,
        value,
        {
          explanation: `The largest angle is opposite the longest side, ${z}: cos θ = (${x}² + ${y}² − ${z}²) ÷ (2 × ${x} × ${y}) = ${ratio.toFixed(4)}..., so θ = ${deg(Math.acos(ratio)).toFixed(3)}...°, which is ${value}°.`,
          hints: ["Which side is the largest angle opposite?", "cos θ = (a² + b² − c²) ÷ 2ab, with c opposite θ."],
          check: py(pyAcos(`(${x * x + y * y - z * z}) / ${2 * x * y}`), 1),
        },
      );
      return keyed(item, value, 0.05);
    },
  }),
];

/** The questions made fresh for Any triangle: the sine and cosine rules, each time one is served. */
export const generators = generated(templates);

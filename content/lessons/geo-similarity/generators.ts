import "server-only";
import { mistakes } from "@/content/algebra";
import { number, quick, short, word } from "@/content/make";
import { generated, type Generator } from "@/engine/learn/items";
import type { Rng } from "@/engine/review/random";

/** Names for the second triangle, each three letters. */
const NAMES = ["DEF", "PQR", "XYZ", "KLM", "STU"] as const;

/** A number to two decimal places at most, as typed. */
const two = (x: number) => String(Math.round(x * 100) / 100);

/** Two triangles whose corners match in an order chosen at random: ABC and, say, QRP. */
function matched(rng: Rng) {
  const other = rng.pick(NAMES);
  const order = rng.shuffle([0, 1, 2]);
  const first = "ABC";
  const second = order.map((i) => other[i]).join("");
  // first[i] matches second[i].
  return { first, second };
}

/** Three whole sides that make a triangle, all different. */
function sides(rng: Rng) {
  for (;;) {
    const s = [rng.int(3, 15), rng.int(3, 15), rng.int(3, 15)];
    const [a, b, c] = [...s].sort((x, y) => x - y);
    if (a + b > c && new Set(s).size === 3) return s;
  }
}

/** Two angles of a triangle in whole degrees, all three different and none a right angle. */
function angles(rng: Rng) {
  for (;;) {
    const a = 5 * rng.int(4, 20);
    const b = 5 * rng.int(4, 20);
    const c = 180 - a - b;
    if (c >= 20 && new Set([a, b, c]).size === 3 && ![a, b, c].includes(90)) return [a, b, c];
  }
}

const CONDITIONS = ["SSS", "SAS", "ASA", "RHS", "none"] as const;

const templates: Generator[] = [
  // Congruent triangles.
  quick({
    id: "geo.congruence.match",
    concept: "geo.congruence",
    slot: "cg-conditions",
    difficulty: 0,
    seconds: 35,
    make(rng) {
      const { first, second } = matched(rng);
      const side = (name: string, i: number, j: number) => `${name[i]}${name[j]}`;
      if (rng.pick([true, false])) {
        const s = sides(rng);
        // s[0] is the side opposite the first corner, and so on: BC, CA, AB.
        const pairs = [
          [1, 2],
          [2, 0],
          [0, 1],
        ] as const;
        const ask = rng.int(0, 2);
        const [i, j] = pairs[ask];
        const given = pairs.map(([p, q], n) => `$${side(first, p, q)} = ${s[n]}$ cm`);
        const item = number(
          `$\\triangle ${first} \\cong \\triangle ${second}$, with ${given[2]}, ${given[0]} and ${given[1]}. How long is $${side(second, i, j)}$, in centimetres?`,
          s[ask],
          {
            explanation: `The corners match in order: ${[0, 1, 2].map((n) => `${first[n]} to ${second[n]}`).join(", ")}. So ${side(second, i, j)} matches ${side(first, i, j)}, which is ${s[ask]} cm.`,
            hints: [`Which corners of ${first} do ${second[i]} and ${second[j]} match?`],
            check: String(s[ask]),
          },
        );
        return { ...item, wrong: mistakes(String(s[ask]), [...s.map(String), String(s[0] + s[1] + s[2])]) };
      }
      const a = angles(rng);
      const ask = rng.int(0, 2);
      const known = [0, 1, 2].filter((n) => n !== ask);
      const item = number(
        `$\\triangle ${first} \\cong \\triangle ${second}$, with $\\angle ${first[known[0]]} = ${a[known[0]]}^\\circ$ and $\\angle ${first[known[1]]} = ${a[known[1]]}^\\circ$. What is $\\angle ${second[ask]}$, in degrees?`,
        a[ask],
        {
          explanation: `The corners match in order, so ${second[ask]} matches ${first[ask]}, and ∠${first[ask]} = 180° − ${a[known[0]]}° − ${a[known[1]]}° = ${a[ask]}°.`,
          hints: [`Which corner of ${first} does ${second[ask]} match?`, "Then use the angle sum."],
          check: `180 - ${a[known[0]]} - ${a[known[1]]}`,
        },
      );
      return {
        ...item,
        wrong: mistakes(String(a[ask]), [
          String(a[known[0]]),
          String(a[known[1]]),
          String(a[known[0]] + a[known[1]]),
          String(360 - a[ask]),
        ]),
      };
    },
  }),
  quick({
    id: "geo.congruence.condition",
    concept: "geo.congruence",
    slot: "cg-conditions",
    difficulty: 0,
    seconds: 40,
    make(rng) {
      const { first, second } = matched(rng);
      const [i, j, k] = rng.shuffle([0, 1, 2]);
      const sideEq = (p: number, q: number) => `$${first[p]}${first[q]} = ${second[p]}${second[q]}$`;
      const angleEq = (p: number) => `$\\angle ${first[p]} = \\angle ${second[p]}$`;
      const kind = rng.pick(["SSS", "SAS", "ASA", "AAS", "RHS", "SSA", "AAA"] as const);
      const facts = {
        SSS: [sideEq(i, j), sideEq(j, k), sideEq(k, i)],
        SAS: [sideEq(i, j), sideEq(i, k), angleEq(i)],
        ASA: [angleEq(i), angleEq(j), sideEq(i, j)],
        AAS: [angleEq(i), angleEq(j), sideEq(j, k)],
        RHS: [`$\\angle ${first[k]} = \\angle ${second[k]} = 90^\\circ$`, sideEq(i, j), sideEq(j, k)],
        SSA: [sideEq(i, j), sideEq(j, k), angleEq(i)],
        AAA: [angleEq(i), angleEq(j), angleEq(k)],
      }[kind];
      const answer = kind === "AAS" ? "ASA" : kind === "SSA" || kind === "AAA" ? "none" : kind;
      const why = {
        SSS: "All three pairs of sides are equal: SSS.",
        SAS: `The equal angle at ${first[i]} lies between the sides ${first[i]}${first[j]} and ${first[i]}${first[k]}: two sides and the angle between them, SAS.`,
        ASA: `Two pairs of angles are equal, and the side ${first[i]}${first[j]} between them: ASA.`,
        AAS: `Two pairs of angles are equal, so the third pair is too, and a matching side is equal: ASA, which some call AAS when the side is not between the two angles.`,
        RHS: `There is a right angle at ${first[k]}, the hypotenuse ${first[i]}${first[j]} across from it, and one other side: RHS.`,
        SSA: `The sides ${first[i]}${first[j]} and ${first[j]}${first[k]} meet at ${first[j]}, so the equal angle at ${first[i]} is not between them. Two sides and an angle not between them can make two different triangles, so none of the conditions applies.`,
        AAA: "Three equal angles fix the shape but not the size, so none of the conditions applies: the triangles are similar, but one may be larger.",
      }[kind];
      const options = {
        SSS: ["SAS", "RHS", "none"],
        SAS: ["ASA", "SSS", "none"],
        ASA: ["SAS", "SSS", "none"],
        RHS: ["SAS", "SSS", "none"],
        none: kind === "SSA" ? ["SAS", "ASA", "RHS"] : ["ASA", "SSS", "SAS"],
      }[answer];
      const item = word(
        `In triangles $${first}$ and $${second}$, ${rng
          .shuffle(facts)
          .join(", ")
          .replace(
            /, ([^,]*)$/,
            " and $1",
          )}. Which condition shows that they are congruent? Answer ${CONDITIONS.slice(0, 4).join(", ")} or none.`,
        answer,
        {
          explanation: why,
          hints: [
            "Which corner does each pair of equal sides meet at?",
            "Is an equal angle between the two sides it is listed with?",
          ],
          check: `'${answer}'`,
          ...(kind === "AAS" ? { accept: ["AAS"] } : {}),
        },
      );
      return { ...item, wrong: options };
    },
  }),
  short({
    id: "geo.congruence.solve",
    concept: "geo.congruence",
    slot: "cg-use",
    seconds: 75,
    make(rng) {
      const kind = rng.pick(["isosceles", "side", "angle"] as const);
      if (kind === "isosceles") {
        // Base angles p·x + q and r·x + s, equal at x, each some angle under 90°.
        let x: number, base: number, p: number, q: number, r: number, s: number;
        do {
          x = rng.int(5, 25);
          base = 5 * rng.int(7, 17);
          p = rng.int(2, 6);
          r = p + rng.int(1, 4);
          q = base - p * x;
          s = base - r * x;
        } while (q <= 0 || s >= 0 || base >= 90);
        const top = 180 - 2 * base;
        return number(
          `In triangle $ABC$, $AB = AC$, $\\angle B = (${p}x + ${q})^\\circ$ and $\\angle C = (${r}x - ${-s})^\\circ$. What is $\\angle A$, in degrees?`,
          top,
          {
            explanation: `AB = AC, so the angles opposite them, ∠C and ∠B, are equal: ${p}x + ${q} = ${r}x − ${-s}, so x = ${x} and each is ${base}°. Then ∠A = 180° − ${base}° − ${base}° = ${top}°.`,
            hints: ["Which angles are opposite the equal sides?", "Set them equal and solve for x."],
            check: `180 - 2 * (${p} * ${x} + ${q})`,
          },
        );
      }
      if (kind === "side") {
        let x: number, p: number, q: number, r: number, s: number;
        do {
          x = rng.int(2, 12);
          p = rng.int(2, 6);
          r = p - rng.int(1, p - 1);
          q = rng.int(1, 9);
          s = (p - r) * x + q;
        } while (s > 40);
        const length = p * x + q;
        return number(
          `In parallelogram $ABCD$, $AB = ${p}x + ${q}$ cm and $CD = ${r === 1 ? "" : r}x + ${s}$ cm. How long is $AB$, in centimetres?`,
          length,
          {
            explanation: `Opposite sides of a parallelogram are equal: ${p}x + ${q} = ${r === 1 ? "" : r}x + ${s}, so x = ${x} and AB = ${length} cm.`,
            hints: ["Which sides of a parallelogram are equal?", "Set them equal and solve for x."],
            check: `${p} * ${x} + ${q}`,
          },
        );
      }
      let x: number, angleA: number, p: number, q: number, r: number, s: number;
      do {
        x = rng.int(5, 30);
        p = rng.int(1, 4);
        r = p + rng.int(1, 3);
        angleA = 5 * rng.int(8, 28);
        q = angleA - p * x;
        s = angleA - r * x;
      } while (q <= 0 || s >= 0 || angleA === 90);
      const b = 180 - angleA;
      return number(
        `In parallelogram $ABCD$, $\\angle A = (${p === 1 ? "" : p}x + ${q})^\\circ$ and $\\angle C = (${r}x - ${-s})^\\circ$. What is $\\angle B$, in degrees?`,
        b,
        {
          explanation: `Opposite angles of a parallelogram are equal: ${p === 1 ? "" : p}x + ${q} = ${r}x − ${-s}, so x = ${x} and ∠A = ${angleA}°. The angles A and B are co-interior between the parallel sides AD and BC, so ∠B = 180° − ${angleA}° = ${b}°.`,
          hints: ["Which angles of a parallelogram are equal?", "How are two angles next to each other related?"],
          check: `180 - (${p} * ${x} + ${q})`,
        },
      );
    },
  }),

  // Similar shapes.
  quick({
    id: "geo.similarity.side",
    concept: "geo.similarity",
    slot: "sm-ratio",
    difficulty: 0,
    seconds: 40,
    make(rng) {
      // Sides of the first triangle, a scale factor that keeps the answer tidy, and one side asked for.
      const k = rng.pick([1.5, 2, 2.5, 3, 4, 0.5]);
      let a: number, b: number;
      do {
        a = 2 * rng.int(2, 9);
        b = 2 * rng.int(2, 9);
      } while (a === b);
      const { first, second } = matched(rng);
      const value = b * k;
      const item = number(
        `Triangles $${first}$ and $${second}$ are similar, with ${[0, 1, 2]
          .map((n) => `$${first[n]}$`)
          .join(", ")
          .replace(/, ([^,]*)$/, " and $1")} matching ${[0, 1, 2]
          .map((n) => `$${second[n]}$`)
          .join(", ")
          .replace(
            /, ([^,]*)$/,
            " and $1",
          )}. $${first[0]}${first[1]} = ${a}$ cm, $${first[1]}${first[2]} = ${b}$ cm and $${second[0]}${second[1]} = ${two(a * k)}$ cm. How long is $${second[1]}${second[2]}$, in centimetres?`,
        value,
        {
          explanation: `The scale factor is ${second[0]}${second[1]} ÷ ${first[0]}${first[1]} = ${two(a * k)} ÷ ${a} = ${k}, so ${second[1]}${second[2]} = ${k} × ${b} = ${two(value)} cm.`,
          hints: [
            "Find the scale factor from a pair of matching sides you know.",
            `Which side of ${first} matches ${second[1]}${second[2]}?`,
          ],
          check: `${b} * ${two(a * k)} / ${a}`,
        },
      );
      return {
        ...item,
        wrong: mistakes(two(value), [two(b + a * k - a), two((b * a) / (a * k)), two(b * a * k), two(b * k * k)]),
      };
    },
  }),
  quick({
    id: "geo.similarity.scale",
    concept: "geo.similarity",
    slot: "sm-scale",
    difficulty: 0.5,
    seconds: 40,
    make(rng) {
      const k = rng.int(2, 5);
      const kind = rng.pick(["area", "volume", "surface"] as const);
      const start = rng.int(2, 12);
      const power = kind === "volume" ? 3 : 2;
      const value = start * k ** power;
      const prompt = {
        area: `A shape with an area of ${start} square centimetres is enlarged by a scale factor of ${k}. What is the area of the enlargement, in square centimetres?`,
        volume: `A solid with a volume of ${start} cubic centimetres is enlarged by a scale factor of ${k}. What is the volume of the enlargement, in cubic centimetres?`,
        surface: `A solid whose surface area is ${start} square centimetres is enlarged by a scale factor of ${k}. What is the surface area of the enlargement, in square centimetres?`,
      }[kind];
      const item = number(prompt, value, {
        explanation:
          kind === "volume"
            ? `Every length is ${k} times as long, so a volume, three lengths multiplied, is ${k}³ = ${k ** 3} times as large: ${k ** 3} × ${start} = ${value} cm³.`
            : `Every length is ${k} times as long, so an area, two lengths multiplied, is ${k}² = ${k * k} times as large: ${k * k} × ${start} = ${value} cm².`,
        hints: [`Is this a length, an area or a volume?`, `By what does scaling every length by ${k} multiply it?`],
        check: `${start} * ${k} ** ${power}`,
      });
      return {
        ...item,
        wrong: mistakes(String(value), [
          String(start * k),
          String(start * k ** (power === 3 ? 2 : 3)),
          String(start + k),
          String(start * k * power),
        ]),
      };
    },
  }),
  short({
    id: "geo.similarity.reverse",
    concept: "geo.similarity",
    slot: "sm-ratio",
    seconds: 75,
    make(rng) {
      const kind = rng.pick(["intercept", "area", "shadow"] as const);
      if (kind === "intercept") {
        let ap: number, pb: number, pq: number;
        do {
          ap = rng.int(2, 9);
          pb = rng.int(2, 12);
          pq = rng.int(2, 12);
        } while ((pq * (ap + pb)) % ap !== 0);
        const bc = (pq * (ap + pb)) / ap;
        return number(
          `In triangle $ABC$, $P$ is on $AB$ and $Q$ is on $AC$, with $PQ$ parallel to $BC$. $AP = ${ap}$ cm, $PB = ${pb}$ cm and $PQ = ${pq}$ cm. How long is $BC$, in centimetres?`,
          bc,
          {
            explanation: `PQ ∥ BC, so triangles APQ and ABC are similar by AA. AB = ${ap} + ${pb} = ${ap + pb}, so the scale factor is ${ap + pb} ÷ ${ap}, and BC = ${pq} × ${ap + pb}/${ap} = ${bc} cm.`,
            hints: ["Why are triangles APQ and ABC similar?", "The side matching AP is AB, not PB."],
            check: `${pq} * (${ap} + ${pb}) / ${ap}`,
          },
        );
      }
      if (kind === "area") {
        const [p, q] = rng.pick([
          [2, 3],
          [3, 4],
          [3, 5],
          [2, 5],
          [4, 5],
          [5, 6],
        ]);
        const m = rng.int(1, 3);
        const small = p * p * m;
        const large = q * q * m;
        const side = p * rng.int(1, 4);
        const value = (side * q) / p;
        return number(
          `Two similar triangles have areas of ${small} and ${large} square centimetres. A side of the smaller is ${side} cm long. How long is the matching side of the larger, in centimetres?`,
          value,
          {
            explanation: `Areas grow by the square of the scale factor: k² = ${large} ÷ ${small} = ${q * q}/${p * p}, so k = ${q}/${p}, and the matching side is ${side} × ${q}/${p} = ${value} cm.`,
            hints: ["What is k², from the areas?", "Take its square root to find k."],
            check: `${side} * (${large} / ${small}) ** 0.5`,
          },
        );
      }
      const post = rng.pick([1.5, 2, 2.5, 3]);
      const shadow = rng.pick([1, 2, 4, 5]);
      const big = shadow * rng.int(5, 20);
      const value = (post * big) / shadow;
      return number(
        `A post ${post} m tall casts a shadow ${shadow} m long on level ground, and at the same moment a building casts a shadow ${big} m long. How tall is the building, in metres?`,
        value,
        {
          explanation: `The sun's rays are parallel, so the two right-angled triangles have equal angles and are similar, with scale factor ${big} ÷ ${shadow} = ${big / shadow}. The building is ${big / shadow} × ${post} = ${value} m tall.`,
          hints: ["Why are the two triangles similar?", "Find the scale factor from the shadows."],
          check: `${post} * ${big} / ${shadow}`,
        },
      );
    },
  }),
];

/** The questions made fresh for Congruence and similarity, each with its own numbers. */
export const generators = generated(templates);

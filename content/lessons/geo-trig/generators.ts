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

/** Python's sine, cosine and tangent of an angle in degrees, and the inverses in degrees. */
const pyTrig = (f: "sin" | "cos" | "tan", degrees: number) =>
  `__import__('math').${f}(__import__('math').radians(${degrees}))`;
const pyInverse = (f: "asin" | "acos" | "atan", ratio: string) =>
  `__import__('math').degrees(__import__('math').${f}(${ratio}))`;

const rad = (d: number) => (d * Math.PI) / 180;
const deg = (r: number) => (r * 180) / Math.PI;

/** An acute angle in whole degrees, kept off 45° so that sine and cosine differ. */
function acute(rng: Rng, lo = 12, hi = 78) {
  let a: number;
  do a = rng.int(lo, hi);
  while (Math.abs(a - 45) < 3);
  return a;
}

/** The right-angled triangles with whole sides used here: legs a and b, hypotenuse c. */
const TRIPLES = [
  [3, 4, 5],
  [5, 12, 13],
  [8, 15, 17],
  [7, 24, 25],
  [20, 21, 29],
  [9, 40, 41],
  [12, 35, 37],
  [11, 60, 61],
] as const;

const templates: Generator[] = [
  // The ratios.
  quick({
    id: "geo.trig-ratios.side",
    concept: "geo.trig-ratios",
    slot: "tg-sides",
    difficulty: -0.5,
    seconds: 45,
    make(rng) {
      const kind = rng.pick(["sin", "cos", "tan"] as const);
      const angle = acute(rng);
      const L = rng.int(3, 20);
      const [s, c, t] = [Math.sin(rad(angle)), Math.cos(rad(angle)), Math.tan(rad(angle))];
      const prompt = {
        sin: `A right-angled triangle has a hypotenuse of ${L} cm and an angle of $${angle}^\\circ$. How long is the side opposite that angle, in centimetres to 2 decimal places?`,
        cos: `A right-angled triangle has a hypotenuse of ${L} cm and an angle of $${angle}^\\circ$. How long is the side adjacent to that angle, in centimetres to 2 decimal places?`,
        tan: `In a right-angled triangle, the side adjacent to an angle of $${angle}^\\circ$ is ${L} cm. How long is the side opposite it, in centimetres to 2 decimal places?`,
      }[kind];
      const ratio = { sin: s, cos: c, tan: t }[kind];
      const value = places(L * ratio, 2);
      const item = number(prompt, value, {
        explanation: {
          sin: `Opposite and hypotenuse mean sine: opp = ${L} × sin ${angle}° = ${(L * s).toFixed(4)}..., which is ${value} cm.`,
          cos: `Adjacent and hypotenuse mean cosine: adj = ${L} × cos ${angle}° = ${(L * c).toFixed(4)}..., which is ${value} cm.`,
          tan: `Opposite and adjacent mean tangent: opp = ${L} × tan ${angle}° = ${(L * t).toFixed(4)}..., which is ${value} cm.`,
        }[kind],
        hints: [
          "Which two sides are involved: the one you know and the one you want?",
          kind === "tan" ? "Neither side is the hypotenuse." : "One of them is the hypotenuse.",
        ],
        check: py(`${L} * ${pyTrig(kind, angle)}`, 2),
      });
      const others = [L * s, L * c, L * t, L / ratio].map((x) => String(places(x, 2)));
      return {
        ...item,
        key: { kind: "number" as const, value, tolerance: 0.005 },
        wrong: mistakes(String(value), others),
      };
    },
  }),
  quick({
    id: "geo.trig-ratios.ratio",
    concept: "geo.trig-ratios",
    slot: "tg-sides",
    difficulty: 0,
    seconds: 45,
    make(rng) {
      const [p, q, h] = rng.pick(TRIPLES);
      // θ is opposite one leg, chosen at random, so the other leg is adjacent.
      const [o, a] = rng.pick([true, false]) ? [p, q] : [q, p];
      const kind = rng.pick(["sin", "cos", "tan"] as const);
      const sides = rng.shuffle([o, a, h]);
      const [num, den] = { sin: [o, h], cos: [a, h], tan: [o, a] }[kind];
      const value = places(num / den, 2);
      const item = number(
        `A right-angled triangle has sides of ${sides[0]} cm, ${sides[1]} cm and ${sides[2]} cm, and $\\theta$ is the angle opposite the ${o} cm side. What is $\\${kind}\\theta$, to 2 decimal places?`,
        value,
        {
          explanation: `The hypotenuse is the longest side, ${h}; the side opposite θ is ${o}, and the side adjacent to it ${a}. So ${kind} θ = ${num}/${den} = ${(num / den).toFixed(4)}..., which is ${value}.`,
          hints: ["Which side is the hypotenuse, which is opposite θ, and which is next to it?", "SOH CAH TOA."],
          check: py(`${num} / ${den}`, 2),
        },
      );
      const others = [o / h, a / h, o / a, a / o, den / num].map((x) => String(places(x, 2)));
      return {
        ...item,
        key: { kind: "number" as const, value, tolerance: 0.005 },
        wrong: mistakes(String(value), others),
      };
    },
  }),
  short({
    id: "geo.trig-ratios.divide",
    concept: "geo.trig-ratios",
    slot: "tg-sides",
    seconds: 75,
    make(rng) {
      const kind = rng.pick(["hyp-from-opp", "hyp-from-adj", "adj-from-opp", "exact"] as const);
      if (kind === "exact") {
        // An exact value, kept as a surd: a hypotenuse of 2k with an angle of 30° or 60°.
        const k = rng.int(2, 12);
        const angle = rng.pick([30, 60]);
        const sideOf = rng.pick(["opposite", "adjacent"] as const);
        // The side with √3 is opposite 60° and adjacent to 30°.
        const surd = (angle === 60) === (sideOf === "opposite");
        if (!surd) {
          return number(
            `A right-angled triangle has a hypotenuse of ${2 * k} cm and an angle of $${angle}^\\circ$. How long is the side ${sideOf} to that angle, in centimetres?`,
            k,
            {
              explanation: `${sideOf === "opposite" ? "sin 30°" : "cos 60°"} = 1/2, so the side is ½ × ${2 * k} = ${k} cm.`,
              hints: [`Which ratio links the ${sideOf} side and the hypotenuse?`, "Use its exact value."],
              check: `round(${2 * k} * ${pyTrig(sideOf === "opposite" ? "sin" : "cos", angle)}, 9)`,
            },
          );
        }
        return number(
          `A right-angled triangle has a hypotenuse of ${2 * k} cm and an angle of $${angle}^\\circ$. The side ${sideOf} to that angle is $a\\sqrt{3}$ cm. What is $a$?`,
          k,
          {
            explanation: `${sideOf === "opposite" ? "sin 60°" : "cos 30°"} = √3/2, so the side is ${2 * k} × √3/2 = ${k}√3, and a = ${k}.`,
            hints: [`Which ratio links the ${sideOf} side and the hypotenuse?`, "Use its exact value, a surd."],
            check: `round(${2 * k} * ${pyTrig(sideOf === "opposite" ? "sin" : "cos", angle)} / 3 ** 0.5, 9)`,
          },
        );
      }
      const angle = acute(rng, 15, 75);
      const L = rng.int(3, 20);
      const [s, c, t] = [Math.sin(rad(angle)), Math.cos(rad(angle)), Math.tan(rad(angle))];
      const setup = {
        "hyp-from-opp": {
          prompt: `In a right-angled triangle, the side opposite an angle of $${angle}^\\circ$ is ${L} cm. How long is the hypotenuse, in centimetres to 2 decimal places?`,
          x: L / s,
          why: `sin ${angle}° = ${L} ÷ hyp, so hyp = ${L} ÷ sin ${angle}°`,
          check: `${L} / ${pyTrig("sin", angle)}`,
        },
        "hyp-from-adj": {
          prompt: `In a right-angled triangle, the side adjacent to an angle of $${angle}^\\circ$ is ${L} cm. How long is the hypotenuse, in centimetres to 2 decimal places?`,
          x: L / c,
          why: `cos ${angle}° = ${L} ÷ hyp, so hyp = ${L} ÷ cos ${angle}°`,
          check: `${L} / ${pyTrig("cos", angle)}`,
        },
        "adj-from-opp": {
          prompt: `In a right-angled triangle, the side opposite an angle of $${angle}^\\circ$ is ${L} cm. How long is the side adjacent to that angle, in centimetres to 2 decimal places?`,
          x: L / t,
          why: `tan ${angle}° = ${L} ÷ adj, so adj = ${L} ÷ tan ${angle}°`,
          check: `${L} / ${pyTrig("tan", angle)}`,
        },
      }[kind];
      const value = places(setup.x, 2);
      return {
        ...number(setup.prompt, value, {
          explanation: `${setup.why} = ${setup.x.toFixed(4)}..., which is ${value} cm.`,
          hints: [
            "Write the ratio as a fraction with the unknown side in it.",
            "The unknown is on the bottom: rearrange.",
          ],
          check: py(setup.check, 2),
        }),
        key: { kind: "number" as const, value, tolerance: 0.005 },
      };
    },
  }),

  // Finding an angle.
  quick({
    id: "geo.inverse-trig.angle",
    concept: "geo.inverse-trig",
    slot: "it-angle",
    difficulty: 0,
    seconds: 45,
    make(rng) {
      const kind = rng.pick(["sin", "cos", "tan"] as const);
      let x: number, y: number;
      do {
        x = rng.int(2, 15);
        y = rng.int(2, 15);
      } while (x === y || (kind !== "tan" && x >= y));
      // x over y: opposite over hypotenuse, adjacent over hypotenuse, or opposite over adjacent.
      const f = { sin: "asin", cos: "acos", tan: "atan" } as const;
      const angle = { sin: deg(Math.asin(x / y)), cos: deg(Math.acos(x / y)), tan: deg(Math.atan(x / y)) }[kind];
      const value = places(angle, 1);
      const words = {
        sin: `a side of ${x} cm opposite an angle $\\theta$, and a hypotenuse of ${y} cm`,
        cos: `a side of ${x} cm adjacent to an angle $\\theta$, and a hypotenuse of ${y} cm`,
        tan: `a side of ${x} cm opposite an angle $\\theta$, and ${y} cm adjacent to it`,
      }[kind];
      const item = number(
        `A right-angled triangle has ${words}. What is $\\theta$, in degrees to 1 decimal place?`,
        value,
        {
          explanation: `${kind === "sin" ? "Opposite and hypotenuse mean sine" : kind === "cos" ? "Adjacent and hypotenuse mean cosine" : "Opposite and adjacent mean tangent"}: ${kind} θ = ${x}/${y}, so θ = ${kind}⁻¹(${x}/${y}) = ${angle.toFixed(3)}...°, which is ${value}°.`,
          hints: ["Which ratio uses the two sides you know?", "Then use its inverse."],
          check: py(pyInverse(f[kind], `${x} / ${y}`), 1),
        },
      );
      const r = Math.min(x, y) / Math.max(x, y);
      const others = [
        90 - angle,
        deg(Math.asin(r)),
        deg(Math.acos(r)),
        deg(Math.atan(x / y)),
        deg(Math.atan(y / x)),
        angle + 10,
      ].map((v) => String(places(v, 1)));
      return {
        ...item,
        key: { kind: "number" as const, value, tolerance: 0.05 },
        wrong: mistakes(String(value), others),
      };
    },
  }),
  quick({
    id: "geo.inverse-trig.exact",
    concept: "geo.inverse-trig",
    slot: "it-angle",
    difficulty: -0.5,
    seconds: 30,
    make(rng) {
      const cases = [
        { f: "sin", tex: "\\frac{1}{2}", py: "1 / 2", angle: 30 },
        { f: "sin", tex: "\\frac{\\sqrt{2}}{2}", py: "2 ** 0.5 / 2", angle: 45 },
        { f: "sin", tex: "\\frac{\\sqrt{3}}{2}", py: "3 ** 0.5 / 2", angle: 60 },
        { f: "cos", tex: "\\frac{1}{2}", py: "1 / 2", angle: 60 },
        { f: "cos", tex: "\\frac{\\sqrt{2}}{2}", py: "2 ** 0.5 / 2", angle: 45 },
        { f: "cos", tex: "\\frac{\\sqrt{3}}{2}", py: "3 ** 0.5 / 2", angle: 30 },
        { f: "tan", tex: "1", py: "1", angle: 45 },
        { f: "tan", tex: "\\sqrt{3}", py: "3 ** 0.5", angle: 60 },
        { f: "tan", tex: "\\frac{1}{\\sqrt{3}}", py: "1 / 3 ** 0.5", angle: 30 },
        { f: "sin", tex: "0.5", py: "0.5", angle: 30 },
        { f: "cos", tex: "0.5", py: "0.5", angle: 60 },
      ] as const;
      const { f, tex, py: ratio, angle } = rng.pick(cases);
      const name = rng.pick(["\\theta", "x", "A", "B"]);
      const plain = name === "\\theta" ? "θ" : name;
      const item = number(
        `$\\${f} ${name} = ${tex}$, and $${name}$ is an acute angle. What is $${name}$, in degrees?`,
        angle,
        {
          explanation: `${f} ${angle}° is exactly this, from ${angle === 45 ? "half a square" : "half an equilateral triangle"}, so ${plain} = ${angle}°.`,
          hints: [
            "Which of the exact values is this?",
            angle === 45 ? "Picture half a square." : "Picture half an equilateral triangle of side 2.",
          ],
          check: `round(${pyInverse(f === "sin" ? "asin" : f === "cos" ? "acos" : "atan", ratio)}, 9)`,
        },
      );
      return { ...item, wrong: mistakes(String(angle), [String(90 - angle), "30", "45", "60", "90"]) };
    },
  }),
  short({
    id: "geo.inverse-trig.problem",
    concept: "geo.inverse-trig",
    slot: "it-angle",
    seconds: 90,
    make(rng) {
      const kind = rng.pick(["ladder", "isosceles", "gradient", "ramp"] as const);
      if (kind === "ladder") {
        const L = rng.int(4, 12);
        const foot = rng.pick([0.5, 1, 1.5, 2, 2.5, 3].filter((d) => d < L / 2));
        const angle = deg(Math.acos(foot / L));
        const value = places(angle, 1);
        return {
          ...number(
            `A ladder ${L} m long leans against an upright wall, with its foot on level ground ${foot} m from the wall. What angle does the ladder make with the ground, in degrees to 1 decimal place?`,
            value,
            {
              explanation: `The ladder is the hypotenuse, and the ${foot} m along the ground is adjacent to the angle at the foot: cos θ = ${foot}/${L}, so θ = cos⁻¹(${foot}/${L}) = ${angle.toFixed(3)}...°, which is ${value}°.`,
              hints: ["Which sides do you know, compared with the angle at the foot?", "cos θ = adj ÷ hyp."],
              check: py(pyInverse("acos", `${foot} / ${L}`), 1),
            },
          ),
          key: { kind: "number" as const, value, tolerance: 0.05 },
        };
      }
      if (kind === "isosceles") {
        let side: number, base: number;
        do {
          side = rng.int(5, 20);
          base = 2 * rng.int(2, 15);
        } while (base >= 2 * side || base === side);
        const angle = deg(Math.acos(base / 2 / side));
        const value = places(angle, 1);
        return {
          ...number(
            `An isosceles triangle has two sides of ${side} cm and a base of ${base} cm. What is each of its two equal angles, in degrees to 1 decimal place?`,
            value,
            {
              explanation: `Drop the height h from the top corner. It cuts the base into two parts, each √(${side}² − h²) by Pythagoras, so they are equal, ${base / 2} cm each, and each half is a right-angled triangle with hypotenuse ${side} and ${base / 2} along the base next to the angle: cos θ = ${base / 2}/${side}, so θ = ${angle.toFixed(3)}...°, which is ${value}°.`,
              hints: ["Cut the triangle in half along its height.", "In each half, which sides do you know?"],
              check: py(pyInverse("acos", `${base / 2} / ${side}`), 1),
            },
          ),
          key: { kind: "number" as const, value, tolerance: 0.05 },
        };
      }
      if (kind === "gradient") {
        const m = rng.pick([0.5, 1.5, 2, 3, 4, 5, 0.25, 0.75, 2.5]);
        const c = rng.int(-6, 6);
        const angle = deg(Math.atan(m));
        const value = places(angle, 1);
        return {
          ...number(
            `What angle does the line $y = ${m}x${c === 0 ? "" : ` ${c < 0 ? "-" : "+"} ${Math.abs(c)}`}$ make with the $x$-axis, in degrees to 1 decimal place?`,
            value,
            {
              explanation: `The gradient is ${m}: the line rises ${m} for every 1 across, with the rise opposite the angle and the run adjacent to it. So tan θ = ${m} and θ = tan⁻¹(${m}) = ${angle.toFixed(3)}...°, which is ${value}°.`,
              hints: [
                "The gradient is the rise for each 1 across.",
                "Rise and run are opposite and adjacent to the angle.",
              ],
              check: py(pyInverse("atan", String(m)), 1),
            },
          ),
          key: { kind: "number" as const, value, tolerance: 0.05 },
        };
      }
      const rise = rng.int(1, 9);
      const along = rng.int(10, 60);
      const angle = deg(Math.asin(rise / along));
      const value = places(angle, 1);
      return {
        ...number(
          `A straight path climbs ${rise} m in height over ${along} m measured along its slope. At what angle does it rise, in degrees to 1 decimal place?`,
          value,
          {
            explanation: `The path is the hypotenuse and the climb is opposite the angle: sin θ = ${rise}/${along}, so θ = sin⁻¹(${rise}/${along}) = ${angle.toFixed(3)}...°, which is ${value}°.`,
            hints: ["Is the length along the slope a leg or the hypotenuse?", "sin θ = opp ÷ hyp."],
            check: py(pyInverse("asin", `${rise} / ${along}`), 1),
          },
        ),
        key: { kind: "number" as const, value, tolerance: 0.05 },
      };
    },
  }),
];

/** The questions made fresh for Sine, cosine and tangent, each with its own numbers. */
export const generators = generated(templates);

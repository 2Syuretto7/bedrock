import "server-only";
import { mistakes } from "@/content/algebra";
import { number, quick, short } from "@/content/make";
import { generated, type Generator } from "@/engine/learn/items";

/**
 * x to a number of decimal places, rounding halves away from 0, as a learner
 * rounds, and the same in Python, so the question and its check agree to the
 * last digit: −1.875 is −1.88.
 */
const places = (x: number, n: number) => (Math.sign(x) * Math.floor(Math.abs(x) * 10 ** n + 0.5)) / 10 ** n + 0;
const py = (expression: string, n: number) =>
  `(lambda v: __import__('math').copysign(__import__('math').floor(abs(v) * ${10 ** n} + 0.5) / ${10 ** n}, v))(${expression})`;

/** The greatest common divisor, for fractions of π in lowest terms. */
const gcd = (a: number, b: number): number => (b === 0 ? Math.abs(a) : gcd(b, a % b));

/** d degrees in radians as p and q with d° = pπ/q, in lowest terms. */
function piFraction(d: number) {
  const g = gcd(d, 180);
  return { p: d / g, q: 180 / g };
}

/** pπ/q in LaTeX: π, 2π, π/6, 5π/6. */
function piTex(p: number, q: number) {
  const top = `${p < 0 ? "-" : ""}${Math.abs(p) === 1 ? "" : Math.abs(p)}\\pi`;
  return q === 1 ? top : `\\frac{${top}}{${q}}`;
}

/** pπ/q in plain text, for an explanation. */
function piText(p: number, q: number) {
  const top = `${p < 0 ? "−" : ""}${Math.abs(p) === 1 ? "" : Math.abs(p)}π`;
  return q === 1 ? top : `${top}/${q}`;
}

/** A number in an explanation, with a true minus sign. */
const m = (x: number) => (x < 0 ? `−${-x}` : String(x));

/** Which quarter an angle in degrees from 0 to 360 is in, as a word. */
const QUARTER = ["first", "second", "third", "fourth"];

/** The right-angled triangles with whole sides used here: legs a and b, hypotenuse c. */
const TRIPLES = [
  [3, 4, 5],
  [5, 12, 13],
  [8, 15, 17],
  [7, 24, 25],
  [20, 21, 29],
] as const;

const templates: Generator[] = [
  // Radians.
  quick({
    id: "geo.radians.convert",
    concept: "geo.radians",
    slot: "rn-convert",
    difficulty: -0.5,
    seconds: 35,
    make(rng) {
      let d: number;
      do d = 15 * rng.int(1, 23);
      while (d === 180);
      const { p, q } = piFraction(d);
      if (rng.pick([true, false])) {
        const item = number(`What is $${piTex(p, q)}$ radians in degrees?`, d, {
          explanation: `π radians is 180°, so ${piText(p, q)} is ${p === 1 ? "" : `${p} × `}180° ${q === 1 ? "" : `÷ ${q} `}= ${d}°.`,
          hints: ["π radians is a half turn, 180°.", "Put 180 in place of π."],
          check: `round(__import__('math').degrees(${p} * __import__('math').pi / ${q}), 9)`,
        });
        return {
          ...item,
          wrong: mistakes(String(d), [
            String((p * 360) / q),
            String(d / 2),
            String(180 - d),
            String(360 - d),
            String(d + 30),
          ]).filter((option) => Number(option) > 0),
        };
      }
      if (q === 1) {
        // A whole number of π: ask for that number.
        const item = number(`$${d}^\\circ$ is $k\\pi$ radians. What is $k$?`, p, {
          explanation: `180° is π radians, so ${d}° is ${d} ÷ 180 = ${p} lots of π.`,
          hints: ["180° is π radians.", `How many lots of 180° make ${d}°?`],
          check: `${d} / 180`,
        });
        return { ...item, wrong: mistakes(String(p), [String(2 * p), String(d / 360), String(p + 1), String(d / 90)]) };
      }
      const item = number(`$${d}^\\circ$ is $\\frac{k\\pi}{${q}}$ radians. What is $k$?`, p, {
        explanation: `Multiply by π/180: ${d} × π/180 = ${piText(p, q)}, so k = ${p}.`,
        hints: ["180° is π radians.", `What fraction of 180° is ${d}°?`],
        check: `${d} / 180 * ${q}`,
      });
      return {
        ...item,
        wrong: mistakes(String(p), [
          String(2 * p),
          String(q),
          String(p + 1),
          String(Math.max(1, p - 1)),
          String(d / q),
        ]),
      };
    },
  }),
  quick({
    id: "geo.radians.sector",
    concept: "geo.radians",
    slot: "rn-convert",
    difficulty: 0,
    seconds: 40,
    make(rng) {
      const r = rng.int(2, 15);
      const tenths = rng.pick([2, 4, 5, 6, 8, 12, 15, 18, 20, 24, 25, 30]);
      const theta = tenths / 10;
      if (rng.pick([true, false])) {
        const s = (r * tenths) / 10;
        const item = number(
          `A sector of a circle of radius ${r} cm has an angle of ${theta} radians at the centre. How long is its arc, in centimetres?`,
          s,
          {
            explanation: `In radians the arc is rθ: ${r} × ${theta} = ${s} cm.`,
            hints: ["With the angle in radians, the arc is the radius times the angle.", "No π and no 360 needed."],
            check: `${r} * ${theta}`,
          },
        );
        return {
          ...item,
          wrong: mistakes(String(s), [String((r * r * tenths) / 20), String(r / theta), String(2 * s), String(s + r)]),
        };
      }
      const A = (r * r * tenths) / 20;
      const item = number(
        `A sector of a circle of radius ${r} cm has an angle of ${theta} radians at the centre. What is its area, in square centimetres?`,
        A,
        {
          explanation: `In radians the area is ½r²θ: ½ × ${r * r} × ${theta} = ${A} cm².`,
          hints: ["With the angle in radians, the area is ½r²θ.", "Square the radius first."],
          check: `0.5 * ${r} ** 2 * ${theta}`,
        },
      );
      return {
        ...item,
        wrong: mistakes(String(A), [
          String((r * tenths) / 10),
          String(2 * A),
          String((r * tenths) / 20),
          String(A + r),
        ]),
      };
    },
  }),
  short({
    id: "geo.radians.reverse",
    concept: "geo.radians",
    slot: "rn-convert",
    seconds: 60,
    make(rng) {
      const kind = rng.pick(["angle", "radius", "perimeter", "area"] as const);
      const r = rng.int(2, 15);
      const tenths = rng.pick([2, 4, 5, 6, 8, 12, 15, 18, 20, 24, 25, 30]);
      const theta = tenths / 10;
      const s = (r * tenths) / 10;
      if (kind === "angle") {
        return number(
          `An arc of a circle of radius ${r} cm is ${s} cm long. What is the angle at the centre, in radians?`,
          theta,
          {
            explanation: `The arc is rθ, so ${r}θ = ${s} and θ = ${s} ÷ ${r} = ${theta} radians.`,
            hints: ["Write the arc as the radius times the angle.", "Solve for the angle."],
            check: `${s} / ${r}`,
          },
        );
      }
      if (kind === "radius") {
        return number(
          `An arc of ${s} cm is cut from a circle by an angle of ${theta} radians at the centre. What is the circle's radius, in centimetres?`,
          r,
          {
            explanation: `The arc is rθ, so ${theta}r = ${s} and r = ${s} ÷ ${theta} = ${r} cm.`,
            hints: ["Write the arc as the radius times the angle.", "Solve for the radius."],
            check: `${s} / ${theta}`,
          },
        );
      }
      if (kind === "perimeter") {
        return number(
          `A sector of a circle of radius ${r} cm has an angle of ${theta} radians. What is its perimeter, both straight edges and the arc, in centimetres?`,
          2 * r + s,
          {
            explanation: `The arc is rθ = ${r} × ${theta} = ${s} cm, and the two radii are ${r} cm each, so the perimeter is ${s} + ${2 * r} = ${2 * r + s} cm.`,
            hints: [
              "The edge of a sector is two radii and an arc.",
              "The arc is the radius times the angle in radians.",
            ],
            check: `2 * ${r} + ${r} * ${theta}`,
          },
        );
      }
      const A = (r * r * tenths) / 20;
      return number(
        `A sector of a circle of radius ${r} cm has an area of ${A} square centimetres. What is its angle at the centre, in radians?`,
        theta,
        {
          explanation: `The area is ½r²θ, so ½ × ${r * r} × θ = ${A}, and θ = ${A} ÷ ${(r * r) / 2} = ${theta} radians.`,
          hints: ["With the angle in radians, the area is ½r²θ.", "Solve for θ."],
          check: `${A} / (0.5 * ${r} ** 2)`,
        },
      );
    },
  }),

  // The unit circle.
  quick({
    id: "geo.unit-circle.value",
    concept: "geo.unit-circle",
    slot: "uc-values",
    difficulty: -0.5,
    seconds: 35,
    make(rng) {
      // Angles whose sine or cosine is 0, ½, 1 or their negatives, so the answer is typed exactly.
      const cases: { f: "sin" | "cos"; d: number }[] = [];
      for (let d = -330; d <= 720; d += 30) {
        for (const f of ["sin", "cos"] as const) {
          const v = f === "sin" ? Math.sin((d * Math.PI) / 180) : Math.cos((d * Math.PI) / 180);
          const nice = [0, 0.5, 1, -0.5, -1].some((n) => Math.abs(v - n) < 1e-9);
          // Leave out the acute angles, met in the last lesson.
          if (nice && !(d > 0 && d < 90)) cases.push({ f, d });
        }
      }
      const { f, d } = rng.pick(cases);
      const v = Math.round((f === "sin" ? Math.sin((d * Math.PI) / 180) : Math.cos((d * Math.PI) / 180)) * 2) / 2 + 0;
      const inRadians = rng.int(1, 3) === 1;
      const { p, q } = piFraction(d === 0 ? 180 : d);
      const angle = inRadians ? (d === 0 ? "0" : piTex(p, q)) : `${d}^\\circ`;
      const said = inRadians ? (d === 0 ? "0" : piText(p, q)) : `${m(d)}°`;
      const item = number(`What is $\\${f}${inRadians ? `\\left(${angle}\\right)` : ` ${angle}`}$, as a decimal?`, v, {
        explanation: `${said}${inRadians && d !== 0 ? `, which is ${m(d)}°,` : ""} turns P round the unit circle to (${m(places(Math.cos((d * Math.PI) / 180), 3))}, ${m(places(Math.sin((d * Math.PI) / 180), 3))}), and ${f === "sin" ? "sine is the y-coordinate" : "cosine is the x-coordinate"}: ${m(v)}.`,
        hints: [
          "Where is P after this turn? Start at (1, 0) and go anticlockwise.",
          f === "sin" ? "Sine is the height." : "Cosine is how far across.",
        ],
        check: `round(__import__('math').${f}(__import__('math').radians(${d})), 9)`,
      });
      const other = f === "sin" ? Math.cos((d * Math.PI) / 180) : Math.sin((d * Math.PI) / 180);
      return {
        ...item,
        wrong: mistakes(String(v), [
          String(-v),
          String(places(other, 3)),
          String(places(-other, 3)),
          "0",
          "1",
          "0.866",
        ]).slice(0, 4),
      };
    },
  }),
  quick({
    id: "geo.unit-circle.symmetry",
    concept: "geo.unit-circle",
    slot: "uc-values",
    difficulty: 0,
    seconds: 40,
    make(rng) {
      let d: number;
      do d = rng.int(5, 355);
      while (d % 90 === 0 || d % 90 < 5 || d % 90 > 85);
      const kind = rng.pick(["sin", "cos"] as const);
      // The other angle from 0° to 360° with the same sine (reflected in the y-axis) or cosine (in the x-axis).
      const other = kind === "sin" ? (540 - d) % 360 : 360 - d;
      const item = number(
        `$\\${kind}\\theta = \\${kind} ${d}^\\circ$, and $\\theta$ is between $0^\\circ$ and $360^\\circ$ but not $${d}^\\circ$. What is $\\theta$, in degrees?`,
        other,
        {
          explanation:
            kind === "sin"
              ? `The same sine means the same height: reflect P in the y-axis. That gives 180° − ${d}° = ${m(180 - d)}°${180 - d < 0 ? `, which is ${other}° once a full turn is added` : ""}.`
              : `The same cosine means the same distance across: reflect P in the x-axis. That gives −${d}°, which is 360° − ${d}° = ${other}°.`,
          hints: [
            kind === "sin"
              ? "Which other point on the circle is at the same height?"
              : "Which other point is the same distance across?",
            "Reflect P in an axis.",
          ],
          check: kind === "sin" ? `(540 - ${d}) % 360` : `360 - ${d}`,
        },
      );
      const wrongs =
        kind === "sin"
          ? [360 - d, (180 + d) % 360, (90 + d) % 360]
          : [(540 - d) % 360, (180 + d) % 360, (90 + d) % 360];
      return { ...item, wrong: mistakes(String(other), wrongs.map(String)) };
    },
  }),
  short({
    id: "geo.unit-circle.identity",
    concept: "geo.unit-circle",
    slot: "uc-identity",
    seconds: 90,
    make(rng) {
      const [a, b, c] = rng.pick(TRIPLES);
      const quarter = rng.int(0, 3);
      // In each quarter, the signs of cosine and sine.
      const [cx, sy] = [
        [1, 1],
        [-1, 1],
        [-1, -1],
        [1, -1],
      ][quarter];
      // Whole numbers over c: the cosine and the sine, with their signs.
      const [cN, sN] = rng.pick([true, false]) ? [cx * a, sy * b] : [cx * b, sy * a];
      const [cosv, sinv] = [cN / c, sN / c];
      const givenSin = rng.pick([true, false]);
      const ask = rng.pick(["other", "tan"] as const);
      const given = givenSin ? sinv : cosv;
      const range = [
        `$0^\\circ$ and $90^\\circ$`,
        `$90^\\circ$ and $180^\\circ$`,
        `$180^\\circ$ and $270^\\circ$`,
        `$270^\\circ$ and $360^\\circ$`,
      ][quarter];
      const frac = (n: number) => `${n < 0 ? "-" : ""}\\frac{${Math.round(Math.abs(n) * c)}}{${c}}`;
      const fracText = (n: number) => `${n < 0 ? "−" : ""}${Math.round(Math.abs(n) * c)}/${c}`;
      const want = ask === "tan" ? sN / cN : givenSin ? cosv : sinv;
      const value = places(want, 2);
      const asked = ask === "tan" ? "\\tan\\theta" : givenSin ? "\\cos\\theta" : "\\sin\\theta";
      const found = givenSin ? `cos θ = ${fracText(cosv)}` : `sin θ = ${fracText(sinv)}`;
      return {
        ...number(
          `$\\${givenSin ? "sin" : "cos"}\\theta = ${frac(given)}$, and $\\theta$ is between ${range}. What is $${asked}$, to 2 decimal places?`,
          value,
          {
            explanation: `${givenSin ? "cos²θ" : "sin²θ"} = 1 − ${Math.round(Math.abs(given) * c) ** 2}/${c * c} = ${Math.round(Math.abs(givenSin ? cosv : sinv) * c) ** 2}/${c * c}, so the size is ${Math.round(Math.abs(givenSin ? cosv : sinv) * c)}/${c}, and in the ${QUARTER[quarter]} quarter its sign gives ${found}.${ask === "tan" ? ` So tan θ = sin θ ÷ cos θ = ${fracText(sinv)} ÷ ${fracText(cosv)} = ${(sN / cN).toFixed(4)}..., which is ${value}.` : ` That is ${value} to 2 decimal places.`}`,
            hints: ["The identity sin²θ + cos²θ = 1 gives the size.", "The quarter gives the sign."],
            check: py(
              ask === "tan"
                ? `${sN} / ${cN}`
                : `${givenSin ? cx : sy} * (1 - (${Math.round(Math.abs(given) * c)} / ${c}) ** 2) ** 0.5`,
              2,
            ),
          },
        ),
        key: { kind: "number" as const, value, tolerance: 0.005 },
      };
    },
  }),
  // The graphs.
  quick({
    id: "geo.trig-graphs.period",
    concept: "geo.trig-graphs",
    slot: "gr-waves",
    difficulty: 0,
    seconds: 35,
    make(rng) {
      const f = rng.pick(["sin", "cos", "tan"] as const);
      const b = rng.pick([2, 3, 4, 5, 6, 8, 9, 10, 12]);
      const a = rng.pick([1, 2, 3, 5]);
      const d = rng.int(-3, 3);
      const full = f === "tan" ? 180 : 360;
      const period = full / b;
      const rule = `${a === 1 ? "" : a}\\${f} ${b}x${d === 0 ? "" : ` ${d < 0 ? "-" : "+"} ${Math.abs(d)}`}`;
      const item = number(`With $x$ in degrees, what is the period of $y = ${rule}$, in degrees?`, period, {
        explanation: `${f} repeats every ${full}°, so ${f} ${b}x repeats when ${b}x has gone ${full}°, which is when x has gone ${full}° ÷ ${b} = ${period}°.${a === 1 && d === 0 ? "" : " Stretching it up and down or moving it up does not change how often it repeats."}`,
        hints: [`How often does ${f} x repeat?`, `How far must ${b}x go, and how far has x gone then?`],
        check: `${full} / ${b}`,
      });
      return {
        ...item,
        wrong: mistakes(String(period), [
          String(full * b),
          String(full),
          String(b),
          String((f === "tan" ? 360 : 180) / b),
        ]),
      };
    },
  }),
  quick({
    id: "geo.trig-graphs.range",
    concept: "geo.trig-graphs",
    slot: "gr-waves",
    difficulty: 0,
    seconds: 35,
    make(rng) {
      const f = rng.pick(["sin", "cos"] as const);
      const a = rng.int(2, 6);
      const d = rng.int(-4, 8);
      const flip = rng.pick([true, false]);
      const highest = rng.pick([true, false]);
      const b = rng.pick([1, 2, 3]);
      const inside = b === 1 ? "x" : `${b}x`;
      // y = d + a·f or d − a·f: either way the values run from d − a to d + a.
      const rule = flip
        ? `${d === 0 ? "-" : `${d} - `}${a}\\${f} ${inside}`
        : `${a}\\${f} ${inside}${d === 0 ? "" : ` ${d < 0 ? "-" : "+"} ${Math.abs(d)}`}`;
      const value = highest ? d + a : d - a;
      const item = number(`What is the ${highest ? "largest" : "smallest"} value of $y = ${rule}$?`, value, {
        explanation: `${f} ${inside} runs from −1 to 1, so ${a} ${f} ${inside} runs from −${a} to ${a}, and y runs from ${m(d - a)} to ${m(d + a)}. The ${highest ? "largest" : "smallest"} is ${m(value)}.`,
        hints: [`What are the largest and smallest values of ${f} ${inside}?`, "Then work out y at each."],
        check: `${d} + ${highest ? 1 : -1} * ${a}`,
      });
      return {
        ...item,
        wrong: mistakes(String(value), [String(highest ? d - a : d + a), String(a), String(d), String(value + a)]),
      };
    },
  }),
  short({
    id: "geo.trig-graphs.model",
    concept: "geo.trig-graphs",
    slot: "gr-waves",
    seconds: 75,
    make(rng) {
      const kind = rng.pick(["middle", "amplitude", "turn", "b"] as const);
      if (kind === "middle" || kind === "amplitude") {
        const a = rng.int(2, 9);
        const d = rng.int(-4, 10);
        const [hi, lo] = [d + a, d - a];
        const value = kind === "middle" ? d : a;
        return number(
          `The graph of $y = a\\sin x + d$, with $a > 0$, has a highest value of $${hi}$ and a lowest value of $${lo}$. What is $${kind === "middle" ? "d" : "a"}$?`,
          value,
          {
            explanation:
              kind === "middle"
                ? `The middle line is halfway between the highest and lowest values: d = (${m(hi)} + ${lo < 0 ? `(${m(lo)})` : lo}) ÷ 2 = ${m(d)}.`
                : `The wave swings a above and below its middle line, so the gap from lowest to highest is 2a: ${m(hi)} − ${lo < 0 ? `(${m(lo)})` : lo} = ${2 * a} = 2a, and a = ${a}.`,
            hints:
              kind === "middle"
                ? ["The middle line is halfway between the top and the bottom."]
                : ["How far is it from the lowest value to the highest?", "That gap is twice the amplitude."],
            check: kind === "middle" ? `(${hi} + ${lo}) / 2` : `(${hi} - ${lo}) / 2`,
          },
        );
      }
      if (kind === "turn") {
        const T = rng.pick([4, 6, 8, 10, 12, 16, 20, 24, 30]);
        const half = T / 2;
        const top = rng.int(15, 60);
        const r = rng.int(5, top - 2);
        return number(
          `The height of a seat on a big wheel is $h = ${top} - ${r}\\cos\\left(\\frac{\\pi t}{${half}}\\right)$ metres, $t$ minutes after it boards. How many minutes does one turn of the wheel take?`,
          T,
          {
            explanation: `The height repeats when πt/${half} grows by 2π, that is, when t grows by 2π ÷ (π/${half}) = ${T}: one turn takes ${T} minutes.`,
            hints: [
              "The seat is back where it started when the inside has gone round once, by 2π.",
              `How much must t grow for πt/${half} to grow by 2π?`,
            ],
            check: `2 * ${half}`,
          },
        );
      }
      const b = rng.pick([2, 3, 4, 5, 6, 8, 9, 10, 12]);
      const f = rng.pick(["sin", "cos", "tan"] as const);
      const full = f === "tan" ? 180 : 360;
      return number(
        `With $x$ in degrees, $y = \\${f}(bx)$ repeats every $${full / b}^\\circ$, and $b$ is positive. What is $b$?`,
        b,
        {
          explanation: `${f}(bx) repeats every ${full}° ÷ b, so ${full} ÷ b = ${full / b} and b = ${b}.`,
          hints: [`What is the period of ${f}(bx), in terms of b?`, `Set it equal to ${full / b}°.`],
          check: `${full} / ${full / b}`,
        },
      );
    },
  }),
];

/** The questions made fresh for Radians and the unit circle, each with its own numbers. */
export const generators = generated(templates);

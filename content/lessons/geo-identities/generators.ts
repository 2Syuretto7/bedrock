import "server-only";
import { mistakes } from "@/content/algebra";
import { number, quick, short } from "@/content/make";
import { generated, type Generator } from "@/engine/learn/items";
import type { Rng } from "@/engine/review/random";

/**
 * x to a number of decimal places, rounding halves away from 0, as a learner
 * rounds, and the same in Python, so the question and its check agree to the
 * last digit: −1.875 is −1.88.
 */
const places = (x: number, n: number) => (Math.sign(x) * Math.floor(Math.abs(x) * 10 ** n + 0.5)) / 10 ** n + 0;
const py = (expression: string, n: number) =>
  `(lambda v: __import__('math').copysign(__import__('math').floor(abs(v) * ${10 ** n} + 0.5) / ${10 ** n}, v))(${expression})`;

/** Python's sine and cosine of an angle in degrees, and the inverses in degrees. */
const pySin = (d: number) => `__import__('math').sin(__import__('math').radians(${d}))`;
const pyCos = (d: number) => `__import__('math').cos(__import__('math').radians(${d}))`;
const pyInverse = (f: "asin" | "acos" | "atan", x: string) =>
  `__import__('math').degrees(__import__('math').${f}(${x}))`;

const rad = (d: number) => (d * Math.PI) / 180;
const deg = (r: number) => (r * 180) / Math.PI;
const sin = (d: number) => Math.sin(rad(d));
const cos = (d: number) => Math.cos(rad(d));

/** A number in an explanation or an option, with a true minus sign in the explanation only. */
const m = (x: number) => (x < 0 ? `−${-x}` : String(x));
const at = (x: number, n: number) => String(places(x, n));
/** The named mistakes, without a negative one when the answer and the question have none. */
const unsigned = (value: number, wrong: string[]) => (value >= 0 ? wrong.filter((w) => !w.startsWith("-")) : wrong);

/** The right-angled triangles with whole sides used here: legs p and q, hypotenuse h. */
const TRIPLES = [
  [3, 4, 5],
  [5, 12, 13],
  [8, 15, 17],
  [7, 24, 25],
  [20, 21, 29],
  [9, 40, 41],
  [12, 35, 37],
  [28, 45, 53],
  [33, 56, 65],
  [16, 63, 65],
] as const;

/** An acute angle given by its sine and cosine as fractions from a triple, the legs either way round. */
function ratios(rng: Rng, avoid?: readonly number[]) {
  let t: readonly [number, number, number];
  do t = rng.pick(TRIPLES);
  while (avoid && t[2] === avoid[2]);
  const [p, q, h] = t;
  const [s, c] = rng.pick([true, false]) ? [p, q] : [q, p];
  return { s, c, h, sin: s / h, cos: c / h, t };
}

const frac = (a: number, b: number) => `\\frac{${a}}{${b}}`;

/**
 * Every solution of f(nx) = k from 0° up to (not including) top, in order:
 * u = nx runs over n × top, and the calculator's angle and the curve's
 * symmetry give two values of u in each whole turn.
 */
function every(f: "sin" | "cos", n: number, k: number, top = 360) {
  const a = f === "sin" ? deg(Math.asin(k)) : deg(Math.acos(k));
  const turns = (n * top) / 360;
  const out: number[] = [];
  for (let turn = -1; turn <= turns; turn++) {
    for (const u of f === "sin" ? [a + 360 * turn, 180 - a + 360 * turn] : [a + 360 * turn, 360 - a + 360 * turn]) {
      if (u >= 0 && u < n * top) out.push(u / n);
    }
  }
  return [...new Set(out.map((x) => Math.round(x * 1e9) / 1e9))].sort((x, y) => x - y);
}
const pyEvery = (f: "sin" | "cos", n: number, k: number, top = 360) =>
  `sorted({round(u / ${n}, 9) for t in range(-1, ${(n * top) / 360 + 1}) for u in ((lambda a: (a + 360 * t, ${f === "sin" ? "180 - a" : "360 - a"} + 360 * t))(${pyInverse(f === "sin" ? "asin" : "acos", String(k))})) if 0 <= u < ${n * top}})`;

const templates: Generator[] = [
  // The addition formulas.
  quick({
    id: "geo.addition-formulas.values",
    concept: "geo.addition-formulas",
    slot: "ad-expand",
    difficulty: 0,
    seconds: 60,
    make(rng) {
      const A = ratios(rng);
      const B = ratios(rng, A.t);
      const all = {
        "\\sin(a + b)": A.sin * B.cos + A.cos * B.sin,
        "\\sin(a - b)": A.sin * B.cos - A.cos * B.sin,
        "\\cos(a + b)": A.cos * B.cos - A.sin * B.sin,
        "\\cos(a - b)": A.cos * B.cos + A.sin * B.sin,
      };
      const which = rng.pick(Object.keys(all) as (keyof typeof all)[]);
      const exact = all[which];
      const value = places(exact, 2);
      const plain = which.replace("\\", "").replace("-", "−");
      const rule = {
        "\\sin(a + b)": "sin a cos b + cos a sin b",
        "\\sin(a - b)": "sin a cos b − cos a sin b",
        "\\cos(a + b)": "cos a cos b − sin a sin b",
        "\\cos(a - b)": "cos a cos b + sin a sin b",
      }[which];
      const item = number(
        `The angles $a$ and $b$ are acute, with $\\sin a = ${frac(A.s, A.h)}$, $\\cos a = ${frac(A.c, A.h)}$, $\\sin b = ${frac(B.s, B.h)}$ and $\\cos b = ${frac(B.c, B.h)}$. What is $${which}$, to 2 decimal places?`,
        value,
        {
          explanation: `${plain} = ${rule} = ${exact.toFixed(4).replace("-", "−")}..., which is ${m(value)}.`,
          hints: ["Sine and cosine do not add: use the addition formula.", `${plain} = ${rule}.`],
          check: py(
            {
              "\\sin(a + b)": `${A.s}/${A.h} * ${B.c}/${B.h} + ${A.c}/${A.h} * ${B.s}/${B.h}`,
              "\\sin(a - b)": `${A.s}/${A.h} * ${B.c}/${B.h} - ${A.c}/${A.h} * ${B.s}/${B.h}`,
              "\\cos(a + b)": `${A.c}/${A.h} * ${B.c}/${B.h} - ${A.s}/${A.h} * ${B.s}/${B.h}`,
              "\\cos(a - b)": `${A.c}/${A.h} * ${B.c}/${B.h} + ${A.s}/${A.h} * ${B.s}/${B.h}`,
            }[which],
            2,
          ),
        },
      );
      const others = Object.entries(all)
        .filter(([k]) => k !== which)
        .map(([, v]) => at(v, 2));
      const naive = which.startsWith("\\sin") ? A.sin + B.sin : A.cos + B.cos;
      return {
        ...item,
        key: { kind: "number" as const, value, tolerance: 0.005 },
        wrong: mistakes(String(value), unsigned(value, [...others, at(naive, 2)])),
      };
    },
  }),
  quick({
    id: "geo.addition-formulas.collapse",
    concept: "geo.addition-formulas",
    slot: "ad-expand",
    difficulty: 0,
    seconds: 50,
    make(rng) {
      let P: number, Q: number;
      do {
        P = 5 * rng.int(3, 16);
        Q = 5 * rng.int(2, 15);
      } while (P <= Q);
      const form = rng.pick(["sin+", "sin-", "cos+", "cos-"] as const);
      const angle = form === "sin+" || form === "cos-" ? P + Q : P - Q;
      const f = form.startsWith("sin") ? "sin" : "cos";
      const tex = {
        "sin+": `\\sin ${P}^\\circ\\cos ${Q}^\\circ + \\cos ${P}^\\circ\\sin ${Q}^\\circ`,
        "sin-": `\\sin ${P}^\\circ\\cos ${Q}^\\circ - \\cos ${P}^\\circ\\sin ${Q}^\\circ`,
        "cos+": `\\cos ${P}^\\circ\\cos ${Q}^\\circ + \\sin ${P}^\\circ\\sin ${Q}^\\circ`,
        "cos-": `\\cos ${P}^\\circ\\cos ${Q}^\\circ - \\sin ${P}^\\circ\\sin ${Q}^\\circ`,
      }[form];
      const exact = f === "sin" ? sin(angle) : cos(angle);
      const value = places(exact, 3);
      const named =
        form === "sin+"
          ? "the sine of a sum"
          : form === "sin-"
            ? "the sine of a difference"
            : form === "cos+"
              ? "the cosine of a difference"
              : "the cosine of a sum";
      const item = number(`What is $${tex}$, to 3 decimal places?`, value, {
        explanation: `It is ${named}: ${f}(${P}° ${angle === P + Q ? "+" : "−"} ${Q}°) = ${f} ${angle}° = ${exact.toFixed(5).replace("-", "−")}..., which is ${m(value)}.`,
        hints: ["Which addition formula has this shape?", "Mind the sign: it says whether the angles add or subtract."],
        check: py(
          f === "sin"
            ? `${pySin(P)} * ${pyCos(Q)} ${form === "sin+" ? "+" : "-"} ${pyCos(P)} * ${pySin(Q)}`
            : `${pyCos(P)} * ${pyCos(Q)} ${form === "cos+" ? "+" : "-"} ${pySin(P)} * ${pySin(Q)}`,
          3,
        ),
      });
      const swapped = angle === P + Q ? P - Q : P + Q;
      const other = f === "sin" ? cos(angle) : sin(angle);
      return {
        ...item,
        key: { kind: "number" as const, value, tolerance: 0.0005 },
        wrong: mistakes(
          String(value),
          unsigned(value, [
            at(f === "sin" ? sin(swapped) : cos(swapped), 3),
            at(other, 3),
            at(f === "sin" ? sin(P) + sin(Q) : cos(P) * cos(Q), 3),
          ]),
        ),
      };
    },
  }),
  short({
    id: "geo.addition-formulas.tan",
    concept: "geo.addition-formulas",
    slot: "ad-expand",
    seconds: 90,
    make(rng) {
      let p: number, q: number;
      const sum = rng.pick([true, false]);
      do {
        p = rng.int(1, 9) / rng.pick([1, 2, 4]);
        q = rng.int(1, 9) / rng.pick([1, 2, 4]);
      } while (p === q || Math.abs(sum ? 1 - p * q : 1 + p * q) < 0.1);
      const exact = sum ? (p + q) / (1 - p * q) : (p - q) / (1 + p * q);
      const value = places(exact, 2);
      const item = number(
        `$\\tan a = ${p}$ and $\\tan b = ${q}$. What is $\\tan(a ${sum ? "+" : "-"} b)$, to 2 decimal places?`,
        value,
        {
          explanation: sum
            ? `tan(a + b) = (tan a + tan b) ÷ (1 − tan a tan b) = ${p + q} ÷ ${m(1 - p * q)} = ${exact.toFixed(4).replace("-", "−")}..., which is ${m(value)}.`
            : `tan(a − b) = (tan a − tan b) ÷ (1 + tan a tan b) = ${m(p - q)} ÷ ${1 + p * q} = ${exact.toFixed(4).replace("-", "−")}..., which is ${m(value)}.`,
          hints: [
            "Tangent does not add.",
            sum
              ? "tan(a + b) = (tan a + tan b) ÷ (1 − tan a tan b)."
              : "tan(a − b) = (tan a − tan b) ÷ (1 + tan a tan b).",
          ],
          check: py(sum ? `(${p} + ${q}) / (1 - ${p} * ${q})` : `(${p} - ${q}) / (1 + ${p} * ${q})`, 2),
        },
      );
      return { ...item, key: { kind: "number" as const, value, tolerance: 0.005 } };
    },
  }),

  // Double angles and one wave.
  quick({
    id: "geo.double-angle.values",
    concept: "geo.double-angle",
    slot: "da-double",
    difficulty: 0,
    seconds: 50,
    make(rng) {
      if (rng.pick([true, false])) {
        // A sine or cosine given as a decimal: cos 2x needs neither the other ratio nor its sign.
        const given = rng.pick(["sin", "cos"] as const);
        const k = rng.int(1, 9) / 10;
        const exact = given === "sin" ? 1 - 2 * k * k : 2 * k * k - 1;
        const value = places(exact, 2);
        const item = number(`$\\${given} x = ${k}$. What is $\\cos 2x$?`, value, {
          explanation:
            given === "sin"
              ? `cos 2x = 1 − 2 sin²x = 1 − 2 × ${places(k * k, 2)} = ${m(value)}.`
              : `cos 2x = 2cos²x − 1 = 2 × ${places(k * k, 2)} − 1 = ${m(value)}.`,
          hints: ["cos 2x is not 2 cos x.", `Which form of cos 2x uses only ${given} x?`],
          check: py(given === "sin" ? `1 - 2 * ${k} ** 2` : `2 * ${k} ** 2 - 1`, 2),
        });
        return {
          ...item,
          key: { kind: "number" as const, value, tolerance: 0.005 },
          wrong: mistakes(String(value), unsigned(value, [at(2 * k, 2), at(k * k, 2), at(1 - k * k, 2)])),
        };
      }
      const X = ratios(rng);
      const which = rng.pick(["sin", "cos"] as const);
      const given = rng.pick(["sin", "cos"] as const);
      const exact = which === "sin" ? 2 * X.sin * X.cos : X.cos ** 2 - X.sin ** 2;
      const value = places(exact, 2);
      const g = given === "sin" ? frac(X.s, X.h) : frac(X.c, X.h);
      const item = number(
        `$x$ is acute and $\\${given} x = ${g}$. What is $\\${which} 2x$, to 2 decimal places?`,
        value,
        {
          explanation:
            which === "sin"
              ? `${given === "sin" ? `cos x = ${X.c}/${X.h}` : `sin x = ${X.s}/${X.h}`}, positive as x is acute, so sin 2x = 2 sin x cos x = 2 × ${X.s}/${X.h} × ${X.c}/${X.h} = ${2 * X.s * X.c}/${X.h * X.h} = ${exact.toFixed(4)}..., which is ${m(value)}.`
              : given === "sin"
                ? `cos 2x = 1 − 2 sin²x = 1 − 2 × ${X.s * X.s}/${X.h * X.h} = ${exact.toFixed(4).replace("-", "−")}..., which is ${m(value)}.`
                : `cos 2x = 2cos²x − 1 = 2 × ${X.c * X.c}/${X.h * X.h} − 1 = ${exact.toFixed(4).replace("-", "−")}..., which is ${m(value)}.`,
          hints: [
            `${which} 2x is not 2 ${which} x.`,
            which === "sin"
              ? "sin 2x = 2 sin x cos x; find the other ratio first."
              : "cos 2x = 1 − 2 sin²x = 2cos²x − 1.",
          ],
          check: py(
            which === "sin"
              ? `2 * ${X.s} / ${X.h} * ${X.c} / ${X.h}`
              : given === "sin"
                ? `1 - 2 * (${X.s} / ${X.h}) ** 2`
                : `2 * (${X.c} / ${X.h}) ** 2 - 1`,
            2,
          ),
        },
      );
      const doubled = 2 * (given === "sin" ? X.sin : X.cos);
      const other = which === "sin" ? X.cos ** 2 - X.sin ** 2 : 2 * X.sin * X.cos;
      const half = which === "sin" ? X.sin * X.cos : (given === "sin" ? X.sin : X.cos) ** 2;
      return {
        ...item,
        key: { kind: "number" as const, value, tolerance: 0.005 },
        wrong: mistakes(String(value), unsigned(value, [at(doubled, 2), at(other, 2), at(half, 2)])),
      };
    },
  }),
  quick({
    id: "geo.double-angle.wave",
    concept: "geo.double-angle",
    slot: "da-wave",
    difficulty: 0,
    seconds: 45,
    make(rng) {
      const scale = rng.int(1, 3);
      const [p, q] = rng.pick(TRIPLES);
      const [a, b] = rng.pick([true, false]) ? [p * scale, q * scale] : [q * scale, p * scale];
      const R = Math.hypot(a, b);
      const ask = rng.pick(["R", "greatest", "least"] as const);
      const value = ask === "least" ? -R : R;
      const prompt = {
        R: `$${a}\\sin x + ${b}\\cos x = R\\sin(x + \\alpha)$ for every $x$, with $R > 0$. What is $R$?`,
        greatest: `What is the greatest value that $${a}\\sin x + ${b}\\cos x$ takes?`,
        least: `What is the least value that $${a}\\sin x + ${b}\\cos x$ takes?`,
      }[ask];
      const item = number(prompt, value, {
        explanation: `${a} sin x + ${b} cos x = R sin(x + α) with R = √(${a}² + ${b}²) = √${a * a + b * b} = ${R}.${ask === "R" ? "" : ` A sine runs from −1 to 1, so the wave runs from −${R} to ${R}; its ${ask} value is ${m(value)}.`}`,
        hints: ["Write it as one wave R sin(x + α).", "R = √(a² + b²)."],
        check: `${ask === "least" ? "-" : ""}(${a} ** 2 + ${b} ** 2) ** 0.5`,
      });
      return {
        ...item,
        wrong: mistakes(
          String(value),
          ask === "least"
            ? [String(R), String(-(a + b)), String(-Math.max(a, b))]
            : [String(a + b), String(a * a + b * b), String(Math.max(a, b))],
        ),
      };
    },
  }),
  short({
    id: "geo.double-angle.phase",
    concept: "geo.double-angle",
    slot: "da-wave",
    seconds: 100,
    make(rng) {
      let a: number, b: number;
      do {
        a = rng.int(1, 9);
        b = rng.int(1, 9);
      } while (a === b);
      const alpha = deg(Math.atan(b / a));
      const ask = rng.pick(["alpha", "peak"] as const);
      const exact = ask === "alpha" ? alpha : 90 - alpha;
      const value = places(exact, 1);
      const item = number(
        ask === "alpha"
          ? `$${a}\\sin x + ${b}\\cos x = R\\sin(x + \\alpha)$ for every $x$, with $R > 0$ and $\\alpha$ acute. What is $\\alpha$, in degrees to 1 decimal place?`
          : `At which angle $x$ between $0^\\circ$ and $90^\\circ$ is $${a}\\sin x + ${b}\\cos x$ greatest, in degrees to 1 decimal place?`,
        value,
        {
          explanation:
            ask === "alpha"
              ? `R cos α = ${a} and R sin α = ${b}, so tan α = ${b}/${a} and α = ${alpha.toFixed(3)}...°, which is ${value}°.`
              : `It is R sin(x + α) with tan α = ${b}/${a}, so α = ${alpha.toFixed(3)}...°. It is greatest where x + α = 90°, at x = ${exact.toFixed(3)}...°, which is ${value}°.`,
          hints: [
            "Expand R sin(x + α) and match it with the expression.",
            ask === "alpha" ? "Divide R sin α by R cos α." : "A sine is greatest at 90°.",
          ],
          check: py(ask === "alpha" ? pyInverse("atan", `${b} / ${a}`) : `90 - ${pyInverse("atan", `${b} / ${a}`)}`, 1),
        },
      );
      return { ...item, key: { kind: "number" as const, value, tolerance: 0.05 } };
    },
  }),

  // Solving equations.
  quick({
    id: "geo.trig-equations.second",
    concept: "geo.trig-equations",
    slot: "eq-solve",
    difficulty: 0,
    seconds: 40,
    make(rng) {
      const f = rng.pick(["sin", "cos", "tan"] as const);
      const k = f === "tan" ? rng.int(2, 50) / 10 : rng.int(1, 9) / 10;
      const exact = deg(f === "sin" ? Math.asin(k) : f === "cos" ? Math.acos(k) : Math.atan(k));
      const first = places(exact, 1);
      const value = places(f === "sin" ? 180 - first : f === "cos" ? 360 - first : first + 180, 1);
      const why = {
        sin: `sin(180° − x) = sin x, so the other is 180° − ${first}° = ${value}°.`,
        cos: `cos(−x) = cos x, and −${first}° is the same as 360° − ${first}° = ${value}°.`,
        tan: `Tangent repeats every 180°, so the other is ${first}° + 180° = ${value}°.`,
      }[f];
      const item = number(
        `One solution of $\\${f} x = ${k}$ is $x \\approx ${first}^\\circ$. What is the other solution with $0^\\circ \\le x < 360^\\circ$, in degrees to 1 decimal place?`,
        value,
        {
          explanation: why,
          hints: [
            `In which two quarters is ${f} positive?`,
            {
              sin: "sin(180° − x) = sin x.",
              cos: "cos(−x) = cos x; add a whole turn.",
              tan: "Tangent repeats every 180°.",
            }[f],
          ],
          check: `round(${f === "sin" ? `180 - ${first}` : f === "cos" ? `360 - ${first}` : `${first} + 180`}, 1)`,
        },
      );
      const wrong = {
        sin: [360 - first, 180 + first, 90 + first],
        cos: [180 - first, 180 + first, 90 + first],
        tan: [180 - first, 360 - first, first + 360],
      }[f].map((x) => at(x, 1));
      return {
        ...item,
        key: { kind: "number" as const, value, tolerance: 0.05 },
        wrong: mistakes(String(value), wrong),
      };
    },
  }),
  quick({
    id: "geo.trig-equations.count",
    concept: "geo.trig-equations",
    slot: "eq-solve",
    difficulty: 0.5,
    seconds: 45,
    make(rng) {
      const f = rng.pick(["sin", "cos"] as const);
      const n = rng.int(1, 4);
      let k: number;
      do k = rng.int(-9, 9) / 10;
      while (k === 0);
      const top = rng.pick([360, 720]);
      const turns = (n * top) / 360;
      const value = every(f, n, k, top).length;
      const inner = n === 1 ? "x" : `${n}x`;
      const item = number(
        `How many solutions does $\\${f} ${inner} = ${k}$ have for $0^\\circ \\le x < ${top}^\\circ$?`,
        value,
        {
          explanation: `Let u = ${inner}, which runs from 0° up to ${n * top}°, ${turns === 1 ? "one whole turn" : `${turns} whole turns`}. ${f} u = ${m(k)} has two solutions in each whole turn, so there are ${value}.`,
          hints: [`Over what range does ${inner} run?`, `How many solutions does ${f} u = k have in each turn?`],
          check: `len(${pyEvery(f, n, k, top)})`,
        },
      );
      return {
        ...item,
        wrong: mistakes(String(value), [String(Math.max(1, value / 2)), String(value * 2), String(value + 1)]),
      };
    },
  }),
  short({
    id: "geo.trig-equations.solve",
    concept: "geo.trig-equations",
    slot: "eq-solve",
    seconds: 110,
    make(rng) {
      const f = rng.pick(["sin", "cos"] as const);
      const n = rng.int(1, 3);
      const k = rng.int(1, 9) / 10;
      const all = every(f, n, k);
      const ask = rng.pick(["largest", "smallest"] as const);
      const exact = ask === "largest" ? all[all.length - 1] : all[0];
      const value = places(exact, 1);
      const inner = n === 1 ? "x" : `${n}x`;
      const item = number(
        `What is the ${ask} solution of $\\${f} ${inner} = ${k}$ with $0^\\circ \\le x < 360^\\circ$, in degrees to 1 decimal place?`,
        value,
        {
          explanation: `${n === 1 ? "" : `Let u = ${inner}, from 0° up to ${360 * n}°. `}A calculator gives ${f}⁻¹(${k}) = ${deg(f === "sin" ? Math.asin(k) : Math.acos(k)).toFixed(3)}...°, and ${f === "sin" ? "180° less it" : "360° less it"} is the other in the first turn${n === 1 ? "" : `; adding whole turns gives every u, and dividing by ${n} every x`}. The solutions are ${all.map((x) => `${at(x, 1)}°`).join(", ")}, so the ${ask} is ${value}°.`,
          hints: [
            n === 1
              ? "Find the calculator's angle, then the other one in the turn."
              : `Over what range does ${inner} run?`,
            f === "sin" ? "sin(180° − u) = sin u." : "cos(360° − u) = cos u.",
          ],
          check: py(`${ask === "largest" ? "max" : "min"}(${pyEvery(f, n, k)})`, 1),
        },
      );
      return { ...item, key: { kind: "number" as const, value, tolerance: 0.05 } };
    },
  }),
];

/** The questions made fresh for Trigonometric identities, each with its own numbers. */
export const generators = generated(templates);

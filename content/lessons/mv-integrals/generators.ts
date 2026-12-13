import "server-only";
import { integralPython as integral, MATH } from "@/content/calculus";
import { mistakes } from "@/content/algebra";
import { fracTex, fracText, s } from "@/content/linear";
import { expression, quick, short } from "@/content/make";
import { mvpyq } from "@/content/multivariable";
import { generated, type Generator } from "@/engine/learn/items";
import type { Rng } from "@/engine/review/random";

const exp = `${MATH}.exp`;
const pi = `${MATH}.pi`;
const pick = <T>(rng: Rng, options: readonly T[]) => options[rng.int(0, options.length - 1)];
const nonzero = (rng: Rng, lo: number, hi: number) => {
  for (;;) {
    const v = rng.int(lo, hi);
    if (v !== 0) return v;
  }
};
/** Three distinct wrong answers, or null when the mistakes coincide with each other or the answer. */
const three = (right: string, wrong: string[]) => {
  const w = mistakes(right, wrong);
  return w.length >= 3 ? w.slice(0, 3) : null;
};
/** p/q times π in TeX: \frac{3\pi}{2}, 4\pi, \pi. */
const piTex = (p: number, q: number) => {
  const f = fracTex(p, q);
  const [n, d] = f.startsWith("\\frac") ? (f.match(/\d+/g) ?? []).map(Number) : [Number(f), 1];
  const top = n === 1 ? "\\pi" : `${n}\\pi`;
  return d === 1 ? top : `\\frac{${top}}{${d}}`;
};
/** x to the power k in TeX, with k = 0 as 1 and k = 1 as x. */
const power = (v: string, k: number) => (k === 0 ? "" : k === 1 ? v : `${v}^{${k}}`);
/** √π times p/q in TeX. */
const rootPiTex = (p: number, q: number) => {
  const f = fracTex(p, q);
  if (!f.startsWith("\\frac")) return f === "1" ? "\\sqrt{\\pi}" : `${f}\\sqrt{\\pi}`;
  const [n, d] = (f.match(/\d+/g) ?? []).map(Number);
  return `\\frac{${n === 1 ? "" : n}\\sqrt{\\pi}}{${d}}`;
};

const templates: Generator[] = [
  // Double integrals.
  quick({
    id: "mv.double-integrals.rectangle",
    concept: "mv.double-integrals",
    slot: "mi-double",
    seconds: 50,
    make(rng) {
      for (;;) {
        const [p, q] = [rng.int(0, 2), rng.int(0, 2)];
        const [a, b] = [rng.int(1, 3), rng.int(1, 3)];
        if (p + q === 0) continue;
        const [xn, xd] = [a ** (p + 1), p + 1];
        const [yn, yd] = [b ** (q + 1), q + 1];
        const right = fracTex(xn * yn, xd * yd);
        // Forgetting to divide by the new powers, integrating one variable only, or adding the two integrals.
        const wrong = three(right, [
          fracTex(xn * yn, 1),
          fracTex(xn * b, xd),
          fracTex(xn * yd + yn * xd, xd * yd),
          fracTex(a ** p * b ** q * a * b, 1),
        ]);
        if (!wrong) continue;
        const f = `${power("x", p)}${power("y", q)}`;
        return {
          ...expression(
            `What is $\\iint_R ${f} \\, dA$ over the rectangle $R = [0, ${a}] \\times [0, ${b}]$? Give an exact fraction.`,
            right,
            {
              check: mvpyq(`iint(lambda x, y: x ** ${p} * y ** ${q}, 0, ${a}, lambda x: 0, lambda x: ${b})`),
              explanation: `The integrand is a product, so the integral is ∫₀^${a} x^${p} dx × ∫₀^${b} y^${q} dy = ${fracText(xn, xd)} × ${fracText(yn, yd)} = ${fracText(xn * yn, xd * yd)}.`,
              hints: [
                "A product of a function of x and a function of y splits into two integrals.",
                "∫₀^a xᵖ dx = a^(p+1)/(p + 1).",
              ],
            },
          ),
          wrong,
        };
      }
    },
  }),
  quick({
    id: "mv.double-integrals.area",
    concept: "mv.double-integrals",
    slot: "mi-double",
    seconds: 55,
    make(rng) {
      for (;;) {
        const c = rng.int(1, 9);
        const k = pick(rng, [1, 2, 3, 4] as const);
        // The region between y = kx² and y = cx, from x = 0 to where they meet, x = c/k.
        const right = fracTex(c ** 3, 6 * k * k);
        const wrong = three(right, [fracTex(c ** 3, 3 * k * k), fracTex(c ** 3, 2 * k * k), fracTex(c * c, 2 * k)]);
        if (!wrong) continue;
        const lower = k === 1 ? "x^2" : `${k}x^2`;
        const upper = c === 1 ? "x" : `${c}x`;
        return {
          ...expression(
            `What is the area of the region between $y = ${lower}$ and $y = ${upper}$, as $\\iint_D 1 \\, dA$? Give an exact fraction.`,
            right,
            {
              check: mvpyq(`iint(lambda x, y: 1, 0, F(${c}, ${k}), lambda x: ${k} * x * x, lambda x: ${c} * x)`),
              explanation: `The curves meet at x = 0 and x = ${fracText(c, k)}. Between them y runs from ${k === 1 ? "" : k}x² up to ${c === 1 ? "" : c}x, so the area is ∫ (${c === 1 ? "" : c}x − ${k === 1 ? "" : k}x²) dx from 0 to ${fracText(c, k)} = ${fracText(c ** 3, 6 * k * k)}.`,
              hints: ["Find where the curves meet.", "For each x, y runs from the lower curve to the upper one."],
            },
          ),
          wrong,
        };
      }
    },
  }),
  short({
    id: "mv.double-integrals.triangle",
    concept: "mv.double-integrals",
    slot: "mi-double",
    seconds: 120,
    make(rng) {
      for (;;) {
        const [p, q] = [nonzero(rng, -3, 3), nonzero(rng, -3, 3)];
        const a = rng.int(1, 3);
        // ∫₀^a ∫₀^x (px + qy) dy dx = p a³/3 + q a³/6.
        const [n, d] = [(2 * p + q) * a ** 3, 6];
        if (n === 0) continue;
        const f = `${p === 1 ? "" : p === -1 ? "-" : p}x ${q < 0 ? "-" : "+"} ${Math.abs(q) === 1 ? "" : Math.abs(q)}y`;
        return expression(
          `What is $\\iint_D (${f}) \\, dA$ over the triangle $D$ where $0 \\le y \\le x \\le ${a}$? Give an exact fraction.`,
          fracTex(n, d),
          {
            check: mvpyq(`iint(lambda x, y: ${p} * x + ${q} * y, 0, ${a}, lambda x: 0, lambda x: x)`),
            explanation: `For each x, y runs from 0 to x: ∫₀ˣ (${p}x + ${q}y) dy = ${fracText(2 * p + q, 2)}x². Then ∫₀^${a} ${fracText(2 * p + q, 2)}x² dx = ${fracText(n, d)}.`,
            hints: ["The inner integral is in y, from 0 to x.", "It comes out as a multiple of x²."],
          },
        );
      }
    },
  }),

  // Change of variables.
  quick({
    id: "mv.change-of-variables.linear",
    concept: "mv.change-of-variables",
    slot: "mi-change",
    seconds: 45,
    make(rng) {
      for (;;) {
        const [a, b, c, d] = [rng.int(-3, 3), rng.int(-3, 3), rng.int(-3, 3), rng.int(-3, 3)];
        const det = a * d - b * c;
        const area = pick(rng, [1, 2, 3] as const);
        const right = String(Math.abs(det) * area);
        const wrong = three(right, [
          String(det * area),
          String((a * d + b * c) * area),
          String(Math.abs(a + d) * area),
          String(det * det * area),
        ]);
        if (!wrong || det === 0) continue;
        const map = (p: number, q: number) =>
          `${p === 0 ? "" : `${p === 1 ? "" : p === -1 ? "-" : p}u`}${q === 0 ? "" : `${p === 0 ? (q < 0 ? "-" : "") : q < 0 ? " - " : " + "}${Math.abs(q) === 1 ? "" : Math.abs(q)}v`}` ||
          "0";
        return {
          ...expression(
            `The map $(u, v) \\mapsto (${map(a, b)},\\ ${map(c, d)})$ takes a region of area ${area} one to one onto its image. What is the image's area?`,
            right,
            {
              check: mvpyq(`abs(det([[${a}, ${b}], [${c}, ${d}]])) * ${area}`),
              explanation: `The Jacobian has rows (${a}, ${b}) and (${c}, ${d}), with determinant ${s(det)}. Area scales by |det J| = ${Math.abs(det)}, so the image has area ${Math.abs(det)} × ${area} = ${right}.`,
              hints: ["Area scales by |det J|.", "The Jacobian of a linear map is its matrix."],
            },
          ),
          wrong,
        };
      }
    },
  }),
  quick({
    id: "mv.change-of-variables.sector",
    concept: "mv.change-of-variables",
    slot: "mi-change",
    seconds: 50,
    make(rng) {
      for (;;) {
        const inner = rng.int(0, 3);
        const outer = rng.int(inner + 1, 5);
        const [share, shareTex, shareText] = pick(rng, [
          [1, "0 \\le \\theta \\le 2\\pi", "the whole turn"],
          [2, "0 \\le \\theta \\le \\pi", "half a turn"],
          [4, "0 \\le \\theta \\le \\frac{\\pi}{2}", "a quarter turn"],
        ] as const);
        // Area = (2π/share)(outer² − inner²)/2 = π(outer² − inner²)/share.
        const right = piTex(outer * outer - inner * inner, share);
        const wrong = three(right, [
          piTex(2 * (outer - inner), share),
          piTex(2 * (outer * outer - inner * inner), share),
          piTex((outer - inner) ** 2, share),
          piTex(outer * outer - inner * inner, 2 * share),
          piTex(outer * outer, share),
        ]);
        if (!wrong) continue;
        return {
          ...expression(
            `What is the area of the region $${inner} \\le r \\le ${outer}$, $${shareTex}$, worked out in polar coordinates?`,
            right,
            {
              check: integral(`lambda r: 2 * ${pi} / ${share} * r`, inner, outer),
              explanation: `∫∫ r dr dθ over ${shareText} and ${inner} ≤ r ≤ ${outer}: the θ integral gives 2π/${share}, and ∫ r dr = (${outer}² − ${inner}²)/2, so the area is π(${outer * outer - inner * inner})/${share}.`,
              hints: ["dA = r dr dθ.", "Integrate in r and in θ separately: the limits are constants."],
            },
          ),
          wrong,
        };
      }
    },
  }),
  short({
    id: "mv.change-of-variables.polar-power",
    concept: "mv.change-of-variables",
    slot: "mi-change",
    seconds: 110,
    make(rng) {
      for (;;) {
        const k = rng.int(0, 2);
        const radius = rng.int(1, 3);
        const scale = rng.int(1, 3);
        // ∬ c(x² + y²)ᵏ dA over the disc = c 2π R^(2k+2)/(2k + 2) = c π R^(2k+2)/(k + 1).
        const right = piTex(scale * radius ** (2 * k + 2), k + 1);
        if (k === 0 && scale === 1) continue;
        const f = `${scale === 1 ? "" : scale}${k === 0 ? "" : k === 1 ? "(x^2 + y^2)" : `(x^2 + y^2)^{${k}}`}`;
        return expression(
          `What is $\\iint ${f} \\, dA$ over the disc of radius ${radius} about the origin? Give it exactly.`,
          right,
          {
            check: integral(`lambda r: 2 * ${pi} * ${scale} * r ** ${2 * k + 1}`, 0, radius),
            explanation: `In polar coordinates the integrand is ${scale === 1 ? "" : scale}r^${2 * k} and dA = r dr dθ, so the integral is 2π × ${scale} ∫₀^${radius} r^${2 * k + 1} dr = ${scale} × 2π × ${radius}^${2 * k + 2}/${2 * k + 2}.`,
            hints: ["x² + y² = r².", "Do not forget the r in dA = r dr dθ."],
          },
        );
      }
    },
  }),

  // The Gaussian integral.
  quick({
    id: "mv.gaussian-integral.scaled",
    concept: "mv.gaussian-integral",
    slot: "mi-gaussian",
    seconds: 50,
    make(rng) {
      for (;;) {
        const c = rng.int(2, 6);
        const wide = rng.int(0, 1) === 1;
        const half = rng.int(0, 1) === 1;
        // A shift leaves the integral over the whole line alone; the half line needs the centre at 0.
        const shift = half ? 0 : rng.int(-2, 2);
        const centre = shift === 0 ? "x" : `(x ${shift < 0 ? "+" : "-"} ${Math.abs(shift)})`;
        // e^(−x²/c²) gives c√π; e^(−c²x²) gives √π/c; the half line halves it.
        const right = wide ? rootPiTex(c, half ? 2 : 1) : rootPiTex(1, half ? 2 * c : c);
        const wrong = three(right, [
          wide ? rootPiTex(1, half ? 2 * c : c) : rootPiTex(c, half ? 2 : 1),
          wide ? rootPiTex(c * c, half ? 2 : 1) : rootPiTex(1, half ? 2 * c * c : c * c),
          wide ? rootPiTex(c, half ? 1 : 2) : rootPiTex(1, half ? c : 2 * c),
        ]);
        if (!wrong) continue;
        const exponent = wide ? `-${centre}^2/${c * c}` : `-${c * c}${centre}^2`;
        return {
          ...expression(`What is $\\int_{${half ? "0" : "-\\infty"}}^{\\infty} e^{${exponent}} \\, dx$?`, right, {
            check: integral(
              `lambda x: ${exp}(${wide ? `-(x - ${shift}) ** 2 / ${c * c}` : `-${c * c} * (x - ${shift}) ** 2`})`,
              half ? 0 : shift - (wide ? 12 * c : 12),
              shift + (wide ? 12 * c : 12),
            ),
            explanation: `Substitute ${wide ? `x = ${c}u, dx = ${c} du` : `u = ${c}x, dx = du/${c}`}: over the whole line that gives ${wide ? `${c}√π` : `√π/${c}`}${half ? ", and the half line carries half, as the integrand is even" : shift === 0 ? "" : "; a shift does not change an integral over the whole line"}.`,
            hints: [
              `Substitute to turn the exponent into −u².`,
              half ? "The integrand is even, so the half line is half the whole." : "∫ e^(−u²) du = √π.",
            ],
          }),
          wrong,
        };
      }
    },
  }),
  quick({
    id: "mv.gaussian-integral.sigma",
    concept: "mv.gaussian-integral",
    slot: "mi-gaussian",
    seconds: 45,
    make(rng) {
      for (;;) {
        const sigma = rng.int(2, 6);
        const shift = rng.int(-3, 3);
        const right = `${sigma}\\sqrt{2\\pi}`;
        const wrong = three(right, [
          `${sigma}\\sqrt{\\pi}`,
          `${sigma * sigma}\\sqrt{2\\pi}`,
          `\\frac{\\sqrt{2\\pi}}{${sigma}}`,
        ]);
        if (!wrong) continue;
        const centre = shift === 0 ? "x" : `(x ${shift < 0 ? "+" : "-"} ${Math.abs(shift)})`;
        return {
          ...expression(`What is $\\int_{-\\infty}^{\\infty} e^{-${centre}^2/${2 * sigma * sigma}} \\, dx$?`, right, {
            check: integral(
              `lambda x: ${exp}(-(x - ${shift}) ** 2 / ${2 * sigma * sigma})`,
              shift - 12 * sigma,
              shift + 12 * sigma,
            ),
            explanation: `The exponent is −(x − μ)²/2σ² with σ² = ${sigma * sigma}, so σ = ${sigma}${shift === 0 ? "" : `; a shift does not change an integral over the whole line`}. The integral is σ√(2π) = ${sigma}√(2π).`,
            hints: ["Match the exponent with −(x − μ)²/2σ².", "∫ e^(−x²/2σ²) dx = σ√(2π)."],
          }),
          wrong,
        };
      }
    },
  }),
  short({
    id: "mv.gaussian-integral.complete-square",
    concept: "mv.gaussian-integral",
    slot: "mi-gaussian",
    seconds: 130,
    make(rng) {
      for (;;) {
        const b = nonzero(rng, -3, 3);
        const k = rng.int(-4, 4);
        // −x² + 2bx + k = b² + k − (x − b)², so the integral is e^(b² + k) √π.
        const power_ = b * b + k;
        const right = power_ === 0 ? "\\sqrt{\\pi}" : power_ === 1 ? "e\\sqrt{\\pi}" : `e^{${power_}}\\sqrt{\\pi}`;
        const linear = `${b < 0 ? "-" : "+"} ${Math.abs(2 * b)}x`;
        const constant = k === 0 ? "" : ` ${k < 0 ? "-" : "+"} ${Math.abs(k)}`;
        return expression(
          `What is $\\int_{-\\infty}^{\\infty} e^{-x^2 ${linear}${constant}} \\, dx$? Give it exactly.`,
          right,
          {
            check: integral(`lambda x: ${exp}(-x * x + ${2 * b} * x + ${k})`, b - 12, b + 12),
            explanation: `Complete the square: −x² ${linear.replace("-", "−")}${constant.replace("-", "−")} = ${power_} − (x ${b < 0 ? "+" : "−"} ${Math.abs(b)})². A shift does not change the integral over the whole line, so it is e^${power_} √π.`,
            hints: ["Complete the square in the exponent.", "−x² + 2bx = b² − (x − b)²."],
          },
        );
      }
    },
  }),
];

export const generators = generated(templates);

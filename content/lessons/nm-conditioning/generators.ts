import "server-only";
import { nmpy, offered, opt, pick, say, sup, typed } from "@/content/numerical";
import { quick, retry, short } from "@/content/make";
import { generated, type Generator } from "@/engine/learn/items";

/** Whether x is a short decimal, of at most `places` places. */
const tidy = (x: number, places = 4) => Math.abs(Number(x.toFixed(places)) - x) < 1e-12;

/** Questions on Conditioning and stability, each made afresh from a seed. */
const templates: Generator[] = [
  // The condition number of a problem.
  quick({
    id: "nm.condition-number.power",
    concept: "nm.condition-number",
    slot: "cn-problem",
    seconds: 55,
    make: (rng) =>
      retry(() => {
        const n = rng.int(2, 12);
        const c = rng.int(2, 9);
        const x = rng.int(2, 9);
        const below = rng.next() < 0.4;
        return offered(
          `What is the condition number of $f(x) = ${below ? `\\frac{${c}}{x^{${n}}}` : `${c}x^{${n}}`}$ at $x = ${x}$?`,
          n,
          [c * n, n - 1, n + 1, n * x, ...(below ? [Number(opt(1 / n))] : [c])],
          {
            explanation: `The condition number of a power of x is the size of the power, here ${below ? `|−${n}| = ` : ""}${n}. Neither the ${c} nor the value of x matters.`,
            hints: ["Work out x f′(x) over f(x) in letters.", "What happens to the number in front?"],
            check: nmpy(
              below
                ? `abs(F(${x}) * F(-${n} * ${c}, ${x} ** ${n + 1}) / F(${c}, ${x} ** ${n}))`
                : `F(${x} * ${n} * ${c} * ${x} ** ${n - 1}, ${c} * ${x} ** ${n})`,
            ),
          },
        );
      }),
  }),
  quick({
    id: "nm.condition-number.digits",
    concept: "nm.condition-number",
    slot: "cn-problem",
    seconds: 45,
    make: (rng) =>
      retry(() => {
        const digits = rng.int(6, 16);
        const m = rng.int(1, digits - 2);
        const what = pick(rng, [
          "The data of a problem",
          "The measurements in an experiment",
          "The inputs of a simulation",
        ]);
        return offered(
          `${what} are right to ${digits} significant digits. The condition number is about $10^{${m}}$. About how many digits of the answer can be right?`,
          digits - m,
          [digits, m, digits + m, digits - m + 1],
          {
            explanation: `A condition number of 10${sup(m)} costs about ${m === 1 ? "one digit" : `${m} digits`}: ${digits} − ${m} = ${digits - m}.`,
            hints: ["Each factor of ten in the condition number costs one digit."],
            check: nmpy(`${digits} - ${m}`),
          },
        );
      }),
  }),
  short({
    id: "nm.condition-number.near-root",
    concept: "nm.condition-number",
    slot: "cn-problem",
    seconds: 95,
    make: (rng) =>
      retry(() => {
        const x = rng.int(2, 12);
        const n = pick(rng, [1, 2, 2, 3]);
        const left = rng.int(1, 8) * (rng.next() < 0.3 ? -1 : 1);
        const c = x ** n - left;
        const value = Math.abs((n * x ** n) / left);
        if (c <= 0 || !tidy(value)) return null;
        return typed(
          `What is the condition number of $f(x) = x${n === 1 ? "" : `^${n}`} - ${c}$ at $x = ${x}$?`,
          value,
          {
            explanation: `f(${x}) = ${say(left)} and x f′(x) = ${n * x ** n}. The size of their ratio is ${opt(value)}.`,
            hints: ["Work out f and its derivative at this x.", "Then take the size of x f′(x) over f(x)."],
            check: nmpy(`abs(F(${x} * ${n} * ${x} ** ${n - 1}, ${x} ** ${n} - ${c}))`),
          },
        );
      }),
  }),

  // The condition number of a matrix.
  quick({
    id: "nm.matrix-condition.values",
    concept: "nm.matrix-condition",
    slot: "cn-matrix",
    seconds: 50,
    make: (rng) =>
      retry(() => {
        const low = pick(rng, [0.1, 0.2, 0.5, 2, 4, 5]);
        const high = rng.int(6, 60);
        const mid = [rng.int(5, high), rng.int(5, high)];
        const value = high / low;
        if (!tidy(value, 3) || mid.includes(low)) return null;
        const values = rng.shuffle([low, high, ...mid]);
        const signs = rng.next() < 0.5;
        const shown = values.map((v) => (signs && rng.next() < 0.4 ? -v : v));
        const total = values.reduce((a, b) => a * b, 1);
        return offered(
          signs
            ? `A diagonal matrix has ${shown
                .slice(0, 3)
                .map((v) => say(v))
                .join(", ")} and ${say(shown[3])} on its diagonal. What is its condition number?`
            : `A matrix has singular values ${values.slice(0, 3).join(", ")} and ${values[3]}. What is its condition number?`,
          Number(opt(value)),
          [
            Number(opt(high / Math.min(...mid))),
            high,
            Number(opt(total)),
            Number(opt(high * low)),
            Number(opt(low / high)),
          ],
          {
            explanation: `${signs ? "The singular values are the sizes of the entries. " : ""}The largest is ${high} and the smallest ${low}, and ${high} / ${low} = ${opt(value)}.`,
            hints: [
              signs ? "The singular values are the sizes of the entries." : "Only two of the four matter.",
              "Divide the largest by the smallest.",
            ],
            check: nmpy(
              `max(abs(F(v)) for v in ${JSON.stringify(shown.map(String))}) / min(abs(F(v)) for v in ${JSON.stringify(shown.map(String))})`,
            ),
          },
        );
      }),
  }),
  quick({
    id: "nm.matrix-condition.bound",
    concept: "nm.matrix-condition",
    slot: "cn-matrix",
    seconds: 55,
    make: (rng) =>
      retry(() => {
        const kappa = rng.int(2, 90) * 10;
        const into = pick(rng, [0.0001, 0.0002, 0.0005, 0.001, 0.002]);
        const value = Number((kappa * into).toFixed(6));
        if (value >= 1) return null;
        return offered(
          `$\\kappa(A) = ${kappa}$, and the right side of $A\\mathbf x = \\mathbf b$ has a relative error of ${into}. What is the largest relative error that $\\mathbf x$ can have?`,
          value,
          [
            into,
            Number((value / 10).toFixed(7)),
            Number((value * 10).toFixed(6)),
            Number((into / kappa).toFixed(9)),
            kappa,
          ],
          {
            explanation: `At most κ times as large: ${kappa} × ${into} = ${opt(value, 6)}.`,
            hints: ["Multiply the error by the condition number."],
            check: nmpy(`${kappa} * F("${into}")`),
          },
          6,
        );
      }),
  }),
  short({
    id: "nm.matrix-condition.symmetric",
    concept: "nm.matrix-condition",
    slot: "cn-matrix",
    seconds: 110,
    make: (rng) =>
      retry(() => {
        const a = rng.int(3, 21);
        const b = rng.int(1, a - 1) * (rng.next() < 0.3 ? -1 : 1);
        const [top, low] = [a + Math.abs(b), a - Math.abs(b)];
        const value = top / low;
        if (!tidy(value)) return null;
        return typed(
          `What is the condition number of $\\begin{pmatrix} ${a} & ${b} \\\\ ${b} & ${a} \\end{pmatrix}$?`,
          value,
          {
            explanation: `The eigenvectors are (1, 1) and (1, −1), with eigenvalues ${say(a + b)} and ${say(a - b)}. For a symmetric matrix the singular values are the sizes of these, so κ = ${top}/${low} = ${opt(value)}.`,
            hints: ["Try the vectors (1, 1) and (1, −1).", "Divide the larger eigenvalue by the smaller."],
            check: nmpy(`round(cond([[${a}, ${b}], [${b}, ${a}]]), 9)`),
          },
        );
      }),
  }),

  // Stability.
  quick({
    id: "nm.stability.rule",
    concept: "nm.stability",
    slot: "cn-method",
    seconds: 55,
    make: (rng) =>
      retry(() => {
        const b = rng.int(5, 16);
        const m = rng.int(1, b - 1);
        return offered(
          `A method has a backward error of about $10^{-${b}}$ on a problem with condition number $10^{${m}}$. The relative error of its answer is at most about $10^{-k}$. What is $k$?`,
          b - m,
          [b, b + m, m, b - m + 1],
          {
            explanation: `Multiply the two: 10${sup(m)} × 10${sup(-b)} = 10${sup(m - b)}.`,
            hints: ["The error is about the condition number times the backward error."],
            check: nmpy(`${b} - ${m}`),
          },
        );
      }),
  }),
  quick({
    id: "nm.stability.growth",
    concept: "nm.stability",
    slot: "cn-method",
    seconds: 65,
    make: (rng) =>
      retry(() => {
        const factor = rng.int(2, 9);
        const steps = rng.int(3, factor > 5 ? 4 : 6);
        const add = rng.int(1, 12);
        const minus = rng.next() < 0.5;
        const value = factor ** steps;
        const rule = minus ? `${add} - ${factor}y_{n-1}` : `${factor}y_{n-1} + ${add}`;
        return offered(
          `A program uses the rule $y_n = ${rule}$, and the start $y_0$ has a small error. By what factor has the size of that error grown in $y_${steps}$?`,
          value,
          [factor * steps, factor, factor ** (steps - 1), value + add, steps ** factor],
          {
            explanation: `Each step multiplies the error by ${minus ? "−" : ""}${factor}, and the ${add} has no part in it. After ${steps} steps its size is ${factor}${sup(steps)} = ${value} times as large.`,
            hints: [
              "Run the rule on two starts that differ by a little. What happens to the difference?",
              `Do that ${steps} times.`,
            ],
            check: nmpy(
              `(lambda go: abs(go(F(1)) - go(F(0))))(lambda y: __import__("functools").reduce(lambda v, _: ${minus ? `${add} - ${factor} * v` : `${factor} * v + ${add}`}, range(${steps}), y))`,
            ),
          },
        );
      }),
  }),
  short({
    id: "nm.stability.backward",
    concept: "nm.stability",
    slot: "cn-method",
    seconds: 85,
    make: (rng) => {
      const root = rng.int(2, 15);
      const off = rng.int(1, 9) * pick(rng, [0.01, 0.001]) * (rng.next() < 0.4 ? -1 : 1);
      const got = Number((root + off).toFixed(3));
      const value = Number((got * got).toFixed(6));
      return typed(
        `A program gives ${got} for $\\sqrt{${root * root}}$. Seen backwards, that is the exact square root of a slightly different number. Which number?`,
        value,
        {
          explanation: `${got}² = ${opt(value, 6)}. The backward error is the relative distance from ${root * root} to this, about twice the relative error in the answer.`,
          hints: ["Square the answer that came out."],
          check: nmpy(`F("${got}") ** 2`),
        },
        6,
      )!;
    },
  }),
];

export const generators = generated(templates);

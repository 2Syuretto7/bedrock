import "server-only";
import { matrixTex, nmpy, offered, opt, pick, say, sup, typed } from "@/content/numerical";
import { quick, retry, short } from "@/content/make";
import { generated, type Generator } from "@/engine/learn/items";

/** Vectors with whole lengths, for reflections. */
const TRIPLES = [
  [3, 4],
  [4, 3],
  [5, 12],
  [12, 5],
  [8, 6],
  [8, 15],
  [15, 8],
  [7, 24],
  [1, 2, 2],
  [2, 1, 2],
  [2, 3, 6],
  [6, 2, 3],
  [4, 4, 7],
  [1, 4, 8],
  [2, 6, 9],
  [6, 6, 7],
] as const;

/** A number as it stands after a sign, in brackets when it is negative. */
const inside = (v: number) => (v < 0 ? `(${say(v)})` : say(v));

/** Questions on Solving linear systems directly, each made afresh from a seed. */
const templates: Generator[] = [
  // Partial pivoting.
  quick({
    id: "nm.pivoting.choose",
    concept: "nm.pivoting",
    slot: "ds-pivot",
    seconds: 45,
    make: (rng) =>
      retry(() => {
        const top = pick(rng, [0.001, 0.01, 0.1, 0.5, 1, 2]) * (rng.next() < 0.3 ? -1 : 1);
        const below = Array.from({ length: 3 }, () => rng.int(1, 12) * (rng.next() < 0.5 ? -1 : 1));
        const sizes = below.map(Math.abs);
        const biggest = Math.max(...sizes);
        if (new Set(sizes).size < 3 || biggest <= Math.abs(top)) return null;
        const pivot = below[sizes.indexOf(biggest)];
        const highest = Math.max(...below);
        const others = [...below.filter((v) => v !== pivot), top, ...(highest !== pivot ? [highest] : [])];
        return offered(
          `Elimination is about to clear a column. On the diagonal is ${say(top)}, and below it are ${say(below[0])}, ${say(below[1])} and ${say(below[2])}. Which entry does partial pivoting take as the pivot?`,
          pivot,
          others,
          {
            explanation: `It takes the largest in size, whatever its sign, and |${say(pivot)}| = ${biggest} is the largest.`,
            hints: ["Compare sizes, not signs."],
            check: nmpy(`max([F(v) for v in ${JSON.stringify([top, ...below].map(String))}], key=abs)`),
          },
        );
      }),
  }),
  quick({
    id: "nm.pivoting.multiplier",
    concept: "nm.pivoting",
    slot: "ds-pivot",
    seconds: 60,
    make: (rng) =>
      retry(() => {
        const pivot = pick(rng, [4, 5, 8, 10, 20, 25]) * (rng.next() < 0.3 ? -1 : 1);
        const [a, b] = [rng.int(1, Math.abs(pivot) - 1), rng.int(1, Math.abs(pivot) - 1)];
        const entry = a * (rng.next() < 0.4 ? -1 : 1);
        if (a === b) return null;
        const value = entry / pivot;
        const rows = rng.shuffle([entry, b, pivot]);
        return offered(
          `A column reads ${rows.map((v) => say(v)).join(", ")} from the diagonal down. With partial pivoting, by what multiple of the pivot row is the row that holds ${say(entry)} reduced?`,
          Number(opt(value)),
          [Number(opt(pivot / entry)), Number(opt(entry / b)), -value, Number(opt(b / pivot))].map((v) =>
            Number(opt(v)),
          ),
          {
            explanation: `The pivot is ${say(pivot)}, the largest in size. The multiplier is ${say(entry)} / ${inside(pivot)} = ${say(value)}.`,
            hints: [
              "Which entry becomes the pivot?",
              "The multiplier is the entry over the pivot, so its size is at most 1.",
            ],
            check: nmpy(`F(${entry}) / max([${rows.join(", ")}], key=abs)`),
          },
        );
      }),
  }),
  short({
    id: "nm.pivoting.second-pivot",
    concept: "nm.pivoting",
    slot: "ds-pivot",
    seconds: 125,
    make: (rng) =>
      retry(() => {
        const pivot = pick(rng, [2, 4, 5, 10]);
        const m = pick(rng, [1, 2, 3, 4]) / pivot;
        const top = Number((m * pivot).toFixed(6));
        if (top >= pivot || top === 0) return null;
        const sign = rng.next() < 0.4 ? -1 : 1;
        const [b, d] = [rng.int(-9, 9), rng.int(1, 6) * pivot];
        const value = Number((b - sign * m * d).toFixed(6));
        if (b === 0 || value === 0) return null;
        const A = [
          [sign * top, b],
          [pivot, d],
        ];
        return typed(
          `Elimination with partial pivoting turns $A = ${matrixTex(A)}$ into an upper triangular $U$. What is the second number on the diagonal of $U$?`,
          value,
          {
            explanation: `The rows are exchanged, since ${pivot} is larger than ${top}. The multiplier is ${say(sign * m)}, and ${say(b)} − ${inside(sign * m)} × ${d} = ${say(value)}.`,
            hints: ["Which row comes first after pivoting?", "Take the right multiple of it from the other row."],
            check: nmpy(`F(${b}) - F(${sign * top}, ${pivot}) * ${d}`),
          },
        );
      }),
  }),

  // Cholesky.
  quick({
    id: "nm.cholesky.corner",
    concept: "nm.cholesky",
    slot: "ds-cholesky",
    seconds: 75,
    make: (rng) =>
      retry(() => {
        const [p, r] = [rng.int(1, 6), rng.int(1, 7)];
        const q = rng.int(1, 6) * (rng.next() < 0.3 ? -1 : 1);
        const A = [
          [p * p, p * q],
          [p * q, q * q + r * r],
        ];
        const which = pick(rng, ["21", "22"]);
        const value = which === "21" ? q : r;
        return offered(
          `$${matrixTex(A)} = LL^{\\mathsf T}$, where $L$ is lower triangular with a positive diagonal. What is $\\ell_{${which}}$?`,
          value,
          which === "21"
            ? [p * q, -q, Number(opt(q / p)), p, r]
            : [r * r, Number(opt(Math.sqrt(q * q + r * r))), r + 1, Math.abs(q), q * q + r * r],
          {
            explanation: `ℓ₁₁ = √${p * p} = ${p} and ℓ₂₁ = ${say(p * q)} / ${p} = ${say(q)}.${which === "22" ? ` Then ℓ₂₂ = √(${q * q + r * r} − ${q * q}) = ${r}.` : ""}`,
            hints: ["Start with the root of the first entry.", "Then match the entries of A one at a time."],
            check: nmpy(
              `round(chol([[${p * p}, ${p * q}], [${p * q}, ${q * q + r * r}]])[1][${which === "21" ? 0 : 1}], 9)`,
            ),
          },
        );
      }),
  }),
  quick({
    id: "nm.cholesky.determinant",
    concept: "nm.cholesky",
    slot: "ds-cholesky",
    seconds: 55,
    make: (rng) =>
      retry(() => {
        const n = rng.int(2, 3);
        const ls = Array.from({ length: n }, () => pick(rng, [0.5, 1, 2, 3, 4, 5, 6]));
        const product = ls.reduce((a, b) => a * b, 1);
        const value = product * product;
        const sum = ls.reduce((a, b) => a + b, 0);
        if (product === 1 || value > 5000) return null;
        const list = n === 2 ? `${ls[0]} and ${ls[1]}` : `${ls[0]}, ${ls[1]} and ${ls[2]}`;
        return offered(
          `The Cholesky factor of $A$ has ${list} on its diagonal. What is $\\det A$?`,
          Number(opt(value)),
          [product, sum, 2 * product, sum * sum, ls.reduce((a, b) => a + b * b, 0)].map((v) => Number(opt(v))),
          {
            explanation: `det A = det L × det Lᵀ = (${ls.join(" × ")})² = ${opt(product)}² = ${opt(value)}.`,
            hints: [
              "The determinant of a triangular matrix is the product of its diagonal.",
              "A is the product of two triangles.",
            ],
            check: nmpy(`(${ls.map((v) => `F("${v}")`).join(" * ")}) ** 2`),
          },
        );
      }),
  }),
  short({
    id: "nm.cholesky.entry",
    concept: "nm.cholesky",
    slot: "ds-cholesky",
    seconds: 135,
    make: (rng) =>
      retry(() => {
        const [a, c, f] = [rng.int(1, 4), rng.int(1, 4), rng.int(1, 4)];
        const [b, d, e] = [rng.int(-3, 3), rng.int(-3, 3), rng.int(-3, 3)];
        if (b === 0 || d === 0 || e === 0) return null;
        const A = [
          [a * a, a * b, a * d],
          [a * b, b * b + c * c, b * d + c * e],
          [a * d, b * d + c * e, d * d + e * e + f * f],
        ];
        const last = rng.next() < 0.5;
        return typed(
          `$${matrixTex(A)} = LL^{\\mathsf T}$, where $L$ is lower triangular with a positive diagonal. What is $\\ell_{${last ? 33 : 32}}$?`,
          last ? f : e,
          {
            explanation: `The first column of L is ${a}, ${say(b)}, ${say(d)}. Then ℓ₂₂ = √(${b * b + c * c} − ${b * b}) = ${c} and ℓ₃₂ = (${say(b * d + c * e)} − ${inside(b * d)}) / ${c} = ${say(e)}.${last ? ` Last, ℓ₃₃ = √(${d * d + e * e + f * f} − ${d * d} − ${e * e}) = ${f}.` : ""}`,
            hints: [
              "Work out the first column of L, then the second.",
              "Each entry of A is the dot product of two rows of L.",
            ],
            check: nmpy(`round(chol(${JSON.stringify(A)})[2][${last ? 2 : 1}], 9)`),
          },
        );
      }),
  }),

  // Least squares by QR.
  quick({
    id: "nm.qr-least-squares.digits",
    concept: "nm.qr-least-squares",
    slot: "ds-qr",
    seconds: 60,
    make: (rng) =>
      retry(() => {
        const [digits, format] = pick(rng, [
          [16, "fp64"],
          [7, "fp32"],
        ] as const);
        const normal = rng.next() < 0.5;
        const m = normal ? rng.int(1, digits === 16 ? 7 : 3) : rng.int(1, digits === 16 ? 13 : 5);
        const lost = normal ? 2 * m : m;
        const left = rng.next() < 0.5;
        const value = left ? digits - lost : lost;
        return offered(
          `A least-squares fit has $\\kappa(A) = 10^{${m}}$ and is worked out in ${format}, with about ${digits} digits, by ${normal ? "the normal equations" : "QR"}. About how many digits of the answer ${left ? "are right" : "are lost"}?`,
          value,
          [
            left ? lost : digits - lost,
            normal ? (left ? digits - m : m) : left ? digits - 2 * m : 2 * m,
            digits,
            value + 1,
          ].filter((v) => v >= 0),
          {
            explanation: `${
              normal
                ? `The normal equations solve with AᵀA, whose condition number is 10${sup(2 * m)}, so ${2 * m} digits are lost`
                : `QR works with a matrix of the same condition number as A, so ${m === 1 ? "one digit is" : `${m} digits are`} lost`
            }${left ? ` and ${digits} − ${lost} = ${value} ${value === 1 ? "is" : "are"} left` : ""}.`,
            hints: [
              "Which matrix does the method solve with, and what is its condition number?",
              "Each factor of ten costs a digit.",
            ],
            check: nmpy(
              left
                ? `${digits} - round(math.log10((10 ** ${m}) ** ${normal ? 2 : 1}))`
                : `round(math.log10((10 ** ${m}) ** ${normal ? 2 : 1}))`,
            ),
          },
        );
      }),
  }),
  quick({
    id: "nm.qr-least-squares.reflect",
    concept: "nm.qr-least-squares",
    slot: "ds-qr",
    seconds: 65,
    make: (rng) =>
      retry(() => {
        const scale = rng.int(1, 4);
        const x = pick(rng, TRIPLES).map((v) => v * scale * (rng.next() < 0.35 ? -1 : 1));
        const length = Math.hypot(...x);
        const sum = rng.next() < 0.5;
        // The first entry of the image, or of the vector the mirror is built from.
        const value = sum ? x[0] + Math.sign(x[0]) * length : -Math.sign(x[0]) * length;
        const list = x.map((v) => say(v)).join(", ");
        const zeros = x
          .slice(1)
          .map(() => "0")
          .join(", ");
        return offered(
          sum
            ? `A Householder reflection for $\\mathbf x = (${x.join(", ")})$ is built from $\\mathbf v = \\mathbf x + \\operatorname{sign}(x_1)\\|\\mathbf x\\|\\,\\mathbf e_1$. What is the first entry of $\\mathbf v$?`
            : `A Householder reflection built from $\\mathbf x = (${x.join(", ")})$, with the sign chosen for safety, sends $\\mathbf x$ to $(c, ${zeros})$. What is $c$?`,
          value,
          [
            -value,
            x[0],
            sum ? x[0] - Math.sign(x[0]) * length : x[0] + Math.sign(x[0]) * length,
            x.reduce((a, b) => a + b, 0),
            length,
          ],
          {
            explanation: `The length of (${list}) is ${length}. ${sum ? `The sign is that of ${say(x[0])}, so the first entry is ${say(x[0])} ${x[0] < 0 ? "−" : "+"} ${length} = ${say(value)}` : `A reflection keeps it, and the first entry changes sign: ${say(value)}`}.`,
            hints: [
              "Work out the length of the vector.",
              "The sign is chosen so that two sizes add and nothing cancels.",
            ],
            check: nmpy(
              sum
                ? `(lambda x: x[0] + math.copysign(1, x[0]) * math.isqrt(sum(v * v for v in x)))([${x.join(", ")}])`
                : `(lambda x: (lambda v: x[0] - 2 * F(v[0]) * sum(p * q for p, q in zip(v, x)) / sum(p * p for p in v))([x[0] + (1 if x[0] > 0 else -1) * math.isqrt(sum(v * v for v in x))] + x[1:]))([${x.join(", ")}])`,
            ),
          },
        );
      }),
  }),
  short({
    id: "nm.qr-least-squares.back",
    concept: "nm.qr-least-squares",
    slot: "ds-qr",
    seconds: 90,
    make: (rng) =>
      retry(() => {
        const [a, d] = [rng.int(1, 8), rng.int(1, 8)];
        const b = rng.int(-6, 6);
        const [x1, x2] = [rng.int(-8, 8), rng.int(-8, 8)];
        if (b === 0 || x2 === 0 || x1 === x2 || x1 === 0) return null;
        const R = [
          [a, b],
          [0, d],
        ];
        const c = [a * x1 + b * x2, d * x2];
        return typed(
          `A least-squares problem has $R = ${matrixTex(R)}$ and $Q^{\\mathsf T}\\mathbf b = (${c.join(", ")})$. What is the first entry of the solution?`,
          x1,
          {
            explanation: `The last row gives x₂ = ${say(c[1])} / ${d} = ${say(x2)}. Then ${a === 1 ? "" : a}x₁ = ${say(c[0])} − ${inside(b * x2)} = ${say(a * x1)}, so x₁ = ${say(x1)}.`,
            hints: ["Solve Rx = Qᵀb, starting from the last row.", "Then put that answer into the first row."],
            check: nmpy(`(F(${c[0]}) - ${b} * F(${c[1]}, ${d})) / ${a}`),
          },
        );
      }),
  }),
];

export const generators = generated(templates);

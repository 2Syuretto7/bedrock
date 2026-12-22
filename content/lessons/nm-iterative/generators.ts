import "server-only";
import { matrixTex, nmpy, offered, opt, pick, say, typed } from "@/content/numerical";
import { quick, retry, short } from "@/content/make";
import { generated, type Generator } from "@/engine/learn/items";

/** Whether x is a short decimal, of at most `places` places. */
const tidy = (x: number, places = 3) => Math.abs(Number(x.toFixed(places)) - x) < 1e-12;

/** A number as it stands after a sign, in brackets when it is negative. */
const inside = (v: number) => (v < 0 ? `(${say(v)})` : say(v));

/** The left side of an equation in x and y, such as 5x − y. */
const left = (a: number, b: number) =>
  `${a === 1 ? "" : a === -1 ? "-" : a}x ${b < 0 ? "-" : "+"} ${Math.abs(b) === 1 ? "" : Math.abs(b)}y`;

/** Questions on Iterative solvers, each made afresh from a seed. */
const templates: Generator[] = [
  // Jacobi and Gauss–Seidel.
  quick({
    id: "nm.jacobi-gauss-seidel.step",
    concept: "nm.jacobi-gauss-seidel",
    slot: "it-split",
    seconds: 65,
    make: (rng) =>
      retry(() => {
        const [a, d] = [pick(rng, [2, 4, 5, 8, 10]), pick(rng, [2, 4, 5, 8, 10])];
        const [b, c] = [rng.int(1, 3) * (rng.next() < 0.4 ? -1 : 1), rng.int(1, 3) * (rng.next() < 0.4 ? -1 : 1)];
        if (Math.abs(b) >= a || Math.abs(c) >= d) return null;
        const [p, q] = [rng.int(-9, 20), rng.int(-9, 20)];
        const [x, y] = [rng.int(0, 4), rng.int(0, 4)];
        const wantX = rng.next() < 0.5;
        const value = wantX ? (p - b * y) / a : (q - c * x) / d;
        if (x === y || (wantX ? y : x) === 0) return null;
        const [top, k, other, below] = wantX ? [p, b, y, a] : [q, c, x, d];
        return offered(
          `Solve $${left(a, b)} = ${p}$ and $${left(c, d)} = ${q}$ by Jacobi, starting from $x = ${x}$, $y = ${y}$. What is $${wantX ? "x" : "y"}$ after one step?`,
          Number(opt(value)),
          [(top + k * other) / below, top / below, top - k * other, (top - k * (wantX ? x : y)) / below].map((v) =>
            Number(opt(v)),
          ),
          {
            explanation: `Solve the ${wantX ? "first" : "second"} equation for ${wantX ? "x" : "y"}, with the old ${wantX ? "y" : "x"}: (${say(top)} − ${inside(k)} × ${other}) / ${below} = ${say(Number(opt(value)))}.`,
            hints: [`Which equation gives ${wantX ? "x" : "y"}?`, "Put the old value of the other unknown into it."],
            check: nmpy(`jac([[${a}, ${b}], [${c}, ${d}]], [${p}, ${q}], [${x}, ${y}], 1)[${wantX ? 0 : 1}]`),
          },
        );
      }),
  }),
  quick({
    id: "nm.jacobi-gauss-seidel.radius",
    concept: "nm.jacobi-gauss-seidel",
    slot: "it-split",
    seconds: 55,
    make: (rng) =>
      retry(() => {
        const values = Array.from({ length: 3 }, () => Number((rng.int(5, 98) / 100).toFixed(2)));
        const signs = values.map((v) => (rng.next() < 0.45 ? -v : v));
        const value = Math.max(...values);
        if (new Set(values).size < 3) return null;
        const negative = signs[values.indexOf(value)] < 0;
        const top = Math.max(...signs);
        const list = `${say(signs[0])}, ${say(signs[1])} and ${say(signs[2])}`;
        const others = values.filter((v) => v !== value);
        return offered(
          `Each step of a solver multiplies the error by $G$, whose eigenvalues are ${list}. After many steps, by about what factor does the size of the error change at each step?`,
          value,
          [...(negative && top > 0 ? [top] : []), ...others, Number(opt(values.reduce((x, y) => x * y, 1)))],
          {
            explanation: `The factor in the long run is the spectral radius, the largest size among the eigenvalues: ${value}.`,
            hints: ["Which part of the error dies out last?", "Signs do not matter, only sizes."],
            check: nmpy(`max(abs(F(v)) for v in ${JSON.stringify(signs.map(String))})`),
          },
        );
      }),
  }),
  short({
    id: "nm.jacobi-gauss-seidel.sweep",
    concept: "nm.jacobi-gauss-seidel",
    slot: "it-split",
    seconds: 95,
    make: (rng) =>
      retry(() => {
        const [a, d] = [pick(rng, [2, 4, 5, 10]), pick(rng, [2, 4, 5, 10])];
        const [b, c] = [rng.int(1, 3) * (rng.next() < 0.4 ? -1 : 1), rng.int(1, 3) * (rng.next() < 0.4 ? -1 : 1)];
        if (Math.abs(b) >= a || Math.abs(c) >= d) return null;
        const [p, q] = [rng.int(-9, 20), rng.int(-9, 20)];
        const start = rng.int(0, 5);
        const x = (p - b * start) / a;
        const y = (q - c * x) / d;
        if (!tidy(x, 2) || !tidy(y) || x === 0) return null;
        return typed(
          `One sweep of Gauss–Seidel is made on $${left(a, b)} = ${p}$ and $${left(c, d)} = ${q}$, from $x = 0$, $y = ${start}$. What is $y$ after it?`,
          Number(opt(y)),
          {
            explanation: `First x = (${say(p)} − ${inside(b)} × ${start}) / ${a} = ${say(Number(opt(x)))}. This new x goes into the second equation: y = (${say(q)} − ${inside(c)} × ${inside(Number(opt(x)))}) / ${d} = ${say(Number(opt(y)))}.`,
            hints: ["Work out the new x first.", "Which x goes into the second equation?"],
            check: nmpy(`gs([[${a}, ${b}], [${c}, ${d}]], [${p}, ${q}], [0, ${start}], 1)[1]`),
          },
        );
      }),
  }),

  // Conjugate gradients.
  quick({
    id: "nm.conjugate-gradient.residual",
    concept: "nm.conjugate-gradient",
    slot: "it-cg",
    seconds: 65,
    make: (rng) =>
      retry(() => {
        const [a, d, b] = [rng.int(2, 9), rng.int(2, 9), rng.int(1, 4) * (rng.next() < 0.4 ? -1 : 1)];
        if (a * d <= b * b) return null;
        const [p, q] = [rng.int(-9, 15), rng.int(-9, 15)];
        const [x, y] = [rng.int(-3, 4), rng.int(-3, 4)];
        const first = rng.next() < 0.5;
        const at = first ? a * x + b * y : b * x + d * y;
        const c = first ? p : q;
        const value = c - at;
        if (x === 0 || y === 0 || value === 0) return null;
        const A = [
          [a, b],
          [b, d],
        ];
        return offered(
          `$A = ${matrixTex(A)}$, $\\mathbf b = (${p}, ${q})$ and $\\mathbf x = (${x}, ${y})$. In the direction in which $q(\\mathbf x) = \\frac12\\mathbf x^{\\mathsf T}A\\mathbf x - \\mathbf b^{\\mathsf T}\\mathbf x$ falls fastest, $\\mathbf r = \\mathbf b - A\\mathbf x$, what is the ${first ? "first" : "second"} entry?`,
          value,
          [-value, at, c, c + at, first ? q - (b * x + d * y) : p - (a * x + b * y)],
          {
            explanation: `The ${first ? "first" : "second"} entry of Ax is ${say(first ? a : b)} × ${inside(x)} + ${inside(first ? b : d)} × ${inside(y)} = ${say(at)}, and ${say(c)} − ${inside(at)} = ${say(value)}.`,
            hints: ["Work out that entry of Ax.", "Take it from the same entry of b."],
            check: nmpy(
              `[F(u) - v for u, v in zip([${p}, ${q}], mv(${JSON.stringify(A)}, [${x}, ${y}]))][${first ? 0 : 1}]`,
            ),
          },
        );
      }),
  }),
  quick({
    id: "nm.conjugate-gradient.scaling",
    concept: "nm.conjugate-gradient",
    slot: "it-cg",
    seconds: 55,
    make: (rng) =>
      retry(() => {
        const root = rng.int(2, 12);
        const kappa = pick(rng, [10, 20, 50, 100, 200]);
        const steps = pick(rng, [10, 15, 20, 25, 30, 40]);
        const down = rng.next() < 0.4;
        const from = down ? kappa * root * root : kappa;
        const to = down ? kappa : kappa * root * root;
        const before = down ? steps * root : steps;
        const value = down ? steps : steps * root;
        return offered(
          `Conjugate gradients takes about ${before} steps on a system with condition number ${from}. About how many does it take to the same accuracy when the condition number is ${to}?`,
          value,
          [
            down ? before / 2 : before * 2,
            Math.round(down ? before / (root * root) : before * root * root),
            before,
            down ? value + 5 : value - 5,
          ].map((v) => Number(opt(v))),
          {
            explanation: `The condition number ${down ? "falls" : "rises"} by a factor of ${root * root}, and the steps go with its square root, ${root}: ${before} ${down ? "/" : "×"} ${root} = ${value}.`,
            hints: ["By what factor does the condition number change?", "The steps go with its square root."],
            check: nmpy(`${before} * F(math.isqrt(${to * from}), ${from})`),
          },
        );
      }),
  }),
  short({
    id: "nm.conjugate-gradient.alpha",
    concept: "nm.conjugate-gradient",
    slot: "it-cg",
    seconds: 110,
    make: (rng) =>
      retry(() => {
        const [a, d, b] = [rng.int(1, 9), rng.int(1, 9), rng.int(-3, 3)];
        const [p, q] = [rng.int(-4, 4), rng.int(-4, 4)];
        if (a * d <= b * b || b === 0 || (p === 0 && q === 0)) return null;
        const [u, v] = [a * p + b * q, b * p + d * q];
        const [rr, pAp] = [p * p + q * q, p * u + q * v];
        const alpha = rr / pAp;
        if (!tidy(alpha)) return null;
        return typed(
          `Conjugate gradients starts from $\\mathbf 0$ on $A\\mathbf x = \\mathbf b$, with $A = ${matrixTex([
            [a, b],
            [b, d],
          ])}$ and $\\mathbf b = (${p}, ${q})$. What is the first $\\alpha$?`,
          Number(opt(alpha)),
          {
            explanation: `r = p = (${say(p)}, ${say(q)}) and rᵀr = ${rr}. Ap = (${say(u)}, ${say(v)}) and pᵀAp = ${pAp}. So α = ${rr}/${pAp} = ${opt(alpha)}.`,
            hints: ["At the start r and p are both b.", "α is rᵀr over pᵀAp."],
            check: nmpy(`(lambda r: dot(r, r) / F(dot(r, mv([[${a}, ${b}], [${b}, ${d}]], r))))([${p}, ${q}])`),
          },
        );
      }),
  }),

  // Preconditioning.
  quick({
    id: "nm.preconditioning.divide",
    concept: "nm.preconditioning",
    slot: "it-precondition",
    seconds: 55,
    make: (rng) =>
      retry(() => {
        const diagonal = Array.from({ length: 3 }, () => pick(rng, [0.5, 2, 4, 5, 8, 10, 20, 50]));
        const r = Array.from({ length: 3 }, () => rng.int(1, 30) * (rng.next() < 0.35 ? -1 : 1));
        const i = rng.int(0, 2);
        const value = r[i] / diagonal[i];
        if (new Set(diagonal).size < 3 || new Set(r.map(Math.abs)).size < 3 || !tidy(value)) return null;
        return offered(
          `The preconditioner $M$ is the diagonal of $A$, which is ${diagonal[0]}, ${diagonal[1]}, ${diagonal[2]}, and the residual is $\\mathbf r = (${r.join(", ")})$. What is the ${["first", "second", "third"][i]} entry of the $\\mathbf z$ that solves $M\\mathbf z = \\mathbf r$?`,
          Number(opt(value)),
          [r[i] * diagonal[i], r[i], diagonal[i] / r[i], r[i] - diagonal[i]].map((v) => Number(opt(v))),
          {
            explanation: `M is diagonal, so each entry of r is divided by its own diagonal entry: ${say(r[i])} / ${diagonal[i]} = ${say(Number(opt(value)))}.`,
            hints: ["With a diagonal M each equation has one unknown."],
            check: nmpy(`F(${r[i]}) / F("${diagonal[i]}")`),
          },
        );
      }),
  }),
  quick({
    id: "nm.preconditioning.worth",
    concept: "nm.preconditioning",
    slot: "it-precondition",
    seconds: 60,
    make: (rng) =>
      retry(() => {
        const times = pick(rng, [2, 3, 4, 5]);
        const cost = rng.int(2, 6);
        const steps = rng.int(2, 15) * 10;
        const plain = times * cost * steps;
        const extra = rng.next() < 0.5;
        const value = extra ? steps : times;
        if (plain > 3000) return null;
        return offered(
          extra
            ? `Without a preconditioner a solve takes ${plain} steps. With one, each step costs ${cost} times as much, and the whole solve is ${times} times faster. How many steps does it take now?`
            : `Without a preconditioner a solve takes ${plain} steps. With one, each step costs ${cost} times as much, and ${steps} steps are enough. How many times faster is the whole solve?`,
          value,
          extra ? [plain / times, plain / cost, steps * 2, steps + 10] : [plain / steps, cost, times + 1, times * 2],
          {
            explanation: extra
              ? `The time is ${plain} / ${times} = ${plain / times} of the old steps, and each new step costs ${cost} of them: ${plain / times} / ${cost} = ${steps}.`
              : `The new solve costs as much as ${steps} × ${cost} = ${steps * cost} of the old steps, and ${plain} / ${steps * cost} = ${times}.`,
            hints: ["Count everything in old steps."],
            check: nmpy(extra ? `F(${plain}, ${times}) / ${cost}` : `F(${plain}, ${steps} * ${cost})`),
          },
        );
      }),
  }),
  short({
    id: "nm.preconditioning.kappa",
    concept: "nm.preconditioning",
    slot: "it-precondition",
    seconds: 120,
    make: (rng) =>
      retry(() => {
        const [p, q] = [rng.int(1, 10), rng.int(1, 10)];
        const rho = pick(rng, [0.2, 0.25, 0.5, 0.6, 0.75, 0.8, 0.9]);
        const off = Number((rho * p * q).toFixed(6));
        if (p === q || off !== Math.round(off)) return null;
        const sign = rng.next() < 0.3 ? -1 : 1;
        const kappa = (1 + rho) / (1 - rho);
        if (!tidy(kappa)) return null;
        const A = [
          [p * p, sign * off],
          [sign * off, q * q],
        ];
        return typed(
          `$A = ${matrixTex(A)}$ is preconditioned by its diagonal. What is the condition number of the preconditioned system, the ratio of its eigenvalues?`,
          Number(opt(kappa)),
          {
            explanation: `Scaled to ones on the diagonal, the other entry is ${say(sign * off)} / (${p} × ${q}) = ${say(sign * rho)}. The eigenvalues are ${opt(1 + rho)} and ${opt(1 - rho)}, and their ratio is ${opt(kappa)}.`,
            hints: [
              "First divide rows and columns by the roots of the diagonal.",
              "A matrix with ones on the diagonal and ρ beside them has eigenvalues 1 + ρ and 1 − ρ.",
            ],
            check: nmpy(
              `(lambda s: (1 + s) / (1 - s))(abs(F(${sign * off}, math.isqrt(${p * p}) * math.isqrt(${q * q}))))`,
            ),
          },
        );
      }),
  }),
];

export const generators = generated(templates);

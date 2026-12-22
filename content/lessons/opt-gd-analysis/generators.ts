import "server-only";
import { quick, retry, short } from "@/content/make";
import { co, offered, optpy, pick, plus, q, say, typed } from "@/content/optimisation";
import { generated, type Generator } from "@/engine/learn/items";

/** Symmetric 2 by 2 matrices with whole eigenvalues: half the gap between the diagonal entries, the off-diagonal entry, and half the gap between the eigenvalues. */
const SPREADS = [
  [0, 1, 1],
  [0, 2, 2],
  [0, 3, 3],
  [0, 4, 4],
  [3, 4, 5],
  [4, 3, 5],
  [6, 8, 10],
] as const;

/** Questions on how fast gradient descent converges, each made afresh from a seed. */
const templates: Generator[] = [
  // Smoothness and strong convexity.
  quick({
    id: "opt.smoothness.from-the-hessian",
    concept: "opt.smoothness",
    slot: "gda-smooth",
    seconds: 60,
    make: (rng) =>
      retry(() => {
        const [half, off, root] = pick(rng, SPREADS);
        const middle = root + rng.int(1, 9);
        const [a, c] = rng.next() < 0.5 ? [middle + half, middle - half] : [middle - half, middle + half];
        const b = rng.next() < 0.5 ? off : -off;
        const [mu, big] = [middle - root, middle + root];
        const top = rng.next() < 0.5;
        const value = top ? big : mu;
        return offered(
          `The Hessian of $f$ is $\\begin{pmatrix} ${a} & ${b} \\\\ ${b} & ${c} \\end{pmatrix}$ everywhere. What is the ${top ? "smallest $L$ for which $f$ is $L$-smooth" : "largest $\\mu$ for which $f$ is $\\mu$-strongly convex"}?`,
          value,
          [top ? mu : big, top ? Math.max(a, c) : Math.min(a, c), a * c - b * b, a + c, big / mu],
          {
            explanation: `The eigenvalues add up to ${a + c} and multiply to ${a * c - b * b}, so they are ${mu} and ${big}. ${top ? "L is the largest" : "μ is the smallest"}, ${value}.`,
            hints: [
              `${top ? "L" : "μ"} is one of the Hessian's eigenvalues.`,
              "The eigenvalues add up to the trace and multiply to the determinant.",
            ],
            check: optpy(`round(eig2([[${a}, ${b}], [${b}, ${c}]])[${top ? 1 : 0}], 9)`),
          },
        );
      }),
  }),
  quick({
    id: "opt.smoothness.one-step-gain",
    concept: "opt.smoothness",
    slot: "gda-smooth",
    seconds: 55,
    make: (rng) =>
      retry(() => {
        const L = pick(rng, [1, 2, 4, 5, 8, 10, 20]);
        const [g1, g2] = [rng.int(-9, 9), rng.int(-9, 9)];
        const square = g1 * g1 + g2 * g2;
        if (g1 * g2 === 0) return null;
        return offered(
          `$f$ is ${L}-smooth, and $\\nabla f(x) = (${g1}, ${g2})$. With $\\eta = ${L === 1 ? "1" : `\\frac{1}{${L}}`}$, by how much is one step sure to lower $f$, at least?`,
          square / (2 * L),
          [square / L, square / 2, (2 * square) / L, square, (Math.abs(g1) + Math.abs(g2)) / (2 * L)],
          {
            explanation: `The squared length of the gradient is ${g1 * g1} + ${g2 * g2} = ${square}, and the gain is at least that over 2L: ${square}/${2 * L} = ${say(square / (2 * L))}.`,
            hints: [
              "The gain at η = 1/L is at least the squared length of the gradient over 2L.",
              "Square and add the gradient's entries.",
            ],
            check: optpy(`dot([${g1}, ${g2}], [${g1}, ${g2}]) / F(${2 * L})`),
          },
        );
      }),
  }),
  short({
    id: "opt.smoothness.wavy-bowl",
    concept: "opt.smoothness",
    slot: "gda-smooth",
    seconds: 100,
    make: (rng) =>
      retry(() => {
        const a = rng.int(1, 9);
        const b = rng.int(1, 2 * a - 1);
        const wave = pick(rng, ["\\sin x", "\\cos x"] as const);
        const m = rng.int(-6, 6);
        const [mu, big] = [2 * a - b, 2 * a + b];
        return typed(
          `$f(x) = ${co(a)}x^2 ${plus(b).replace(/ 1$/, " ")}${wave}${m === 0 ? "" : ` ${plus(m).replace(/ 1$/, " ")}x`}$. What is its condition number: the smallest $L$ for which it is $L$-smooth, over the largest $\\mu$ for which it is $\\mu$-strongly convex?`,
          big / mu,
          {
            explanation: `f″ is ${2 * a} less ${b === 1 ? "" : `${b} times `}a wave between −1 and 1, so it runs from ${mu} to ${big}. The condition number is ${big}/${mu} = ${say(big / mu)}.`,
            hints: ["Work out f″ and the range it covers.", "The linear term does not matter."],
            check: optpy(
              `(lambda vs: F(round(max(vs)), round(min(vs))))([${2 * a} - ${b} * math.${wave === "\\sin x" ? "sin" : "cos"}(i * math.pi / 180) for i in range(360)])`,
            ),
          },
        );
      }),
  }),

  // Sublinear convergence.
  quick({
    id: "opt.convergence-rates.bound",
    concept: "opt.convergence-rates",
    slot: "gda-rates",
    difficulty: -0.5,
    seconds: 55,
    make: (rng) =>
      retry(() => {
        const [L, D] = [rng.int(1, 12), rng.int(2, 10)];
        const k = pick(rng, [5, 10, 20, 25, 40, 50, 100, 200, 500]);
        const value = (L * D * D) / (2 * k);
        return offered(
          `$f$ is convex and ${L}-smooth, and descent at $\\eta = 1/L$ starts at a distance ${D} from a minimiser. What does the theorem bound $f(x_k) - f^*$ by at $k = ${k}$?`,
          value,
          [value * 2, (L * D) / (2 * k), (D * D) / (2 * k), (L * D * D) / (2 * k * k), value / 2],
          {
            explanation: `L times the squared distance over 2k: ${L} × ${D * D}/${2 * k} = ${say(value)}.`,
            hints: [
              "The bound holds L, the squared starting distance and k.",
              "It is L times the squared distance, over 2k.",
            ],
            check: optpy(`F(${L}) * F(${D}) ** 2 / (2 * ${k})`),
          },
        );
      }),
  }),
  quick({
    id: "opt.convergence-rates.more-accuracy",
    concept: "opt.convergence-rates",
    slot: "gda-rates",
    seconds: 50,
    make: (rng) =>
      retry(() => {
        const p = pick(rng, [1, 2, 0.5] as const);
        const root = rng.int(2, 10);
        const k = 10 * rng.int(1, 12);
        const times = p === 2 ? root * root : root;
        const grow = times ** (1 / p);
        const rate = { 1: "\\frac{C}{k}", 2: "\\frac{C}{k^2}", 0.5: "\\frac{C}{\\sqrt k}" }[p];
        return offered(
          `An error is bounded by $${rate}$, and ${k} steps bring the bound down to $\\varepsilon$. How many steps bring it down to $\\varepsilon/${times}$?`,
          k * grow,
          [k * times, k * times * times, k * root, k + times, k * 2],
          {
            explanation: `The bound must fall ${times} times, so ${{ 1: "k", 2: "k²", 0.5: "√k" }[p]} must grow ${times} times, and k ${say(grow)} times: ${k} × ${say(grow)} = ${say(k * grow)}.`,
            hints: ["C does not change. What must happen to the part with k?", "Then find k itself."],
            check: optpy(`next(k for k in itertools.count(1) if k ** ${2 * p} >= ${times ** 2} * ${k} ** ${2 * p})`),
          },
        );
      }),
  }),
  short({
    id: "opt.convergence-rates.steps-needed",
    concept: "opt.convergence-rates",
    slot: "gda-rates",
    seconds: 100,
    make: (rng) =>
      retry(() => {
        const [L, D] = [rng.int(1, 12), rng.int(2, 9)];
        const eps = pick(rng, [0.5, 0.2, 0.1, 0.05, 0.02, 0.01]);
        return typed(
          `$f$ is convex and ${L}-smooth, and descent at $\\eta = 1/L$ starts at a distance ${D} from a minimiser. What is the smallest $k$ for which the theorem guarantees $f(x_k) - f^* \\le ${eps}$?`,
          Math.round((L * D * D) / (2 * eps)),
          {
            explanation: `The bound is ${L} × ${D * D}/(2k) = ${say((L * D * D) / 2)}/k, which is at most ${eps} once k is at least ${say((L * D * D) / 2)}/${eps} = ${Math.round((L * D * D) / (2 * eps))}.`,
            hints: ["Write the bound as a number over k.", "Set it equal to the accuracy and solve for k."],
            check: optpy(`math.ceil(F(${L * D * D}, 2) / ${q(eps)})`),
          },
        );
      }),
  }),

  // Linear convergence.
  quick({
    id: "opt.linear-convergence.after-steps",
    concept: "opt.linear-convergence",
    slot: "gda-linear",
    seconds: 55,
    make: (rng) =>
      retry(() => {
        const kappa = pick(rng, [2, 4, 5, 10]);
        const mu = rng.int(1, 6);
        const k = rng.int(2, 3);
        const start = pick(rng, [8, 16, 32, 50, 64, 100, 125, 200, 250, 400, 500, 1000]);
        const value = start * (1 - 1 / kappa) ** k;
        return offered(
          `$f$ is ${kappa * mu}-smooth and ${mu}-strongly convex, and $f(x_0) - f^* = ${start}$. What does the theorem bound the error by after ${k} steps at $\\eta = 1/L$?`,
          value,
          [
            start * (1 - 1 / kappa),
            start * (1 - k / kappa),
            start / kappa ** k,
            start * (1 - 1 / kappa) ** (k + 1),
            start / k,
          ],
          {
            explanation: `κ = ${kappa}, so each step multiplies the bound by 1 − 1/${kappa} = ${say(1 - 1 / kappa)}. After ${k} steps it is ${start} × ${say(1 - 1 / kappa)}${k === 2 ? "²" : "³"} = ${say(value)}.`,
            hints: ["Work out κ = L/μ.", "Each step multiplies the bound by 1 − 1/κ."],
            check: optpy(`${start} * (1 - F(${mu}, ${kappa * mu})) ** ${k}`),
          },
          2,
        );
      }),
  }),
  quick({
    id: "opt.linear-convergence.error-from-gradient",
    concept: "opt.linear-convergence",
    slot: "gda-linear",
    seconds: 50,
    make: (rng) =>
      retry(() => {
        const mu = pick(rng, [0.1, 0.2, 0.5, 1, 2, 4, 5, 10]);
        const g = pick(rng, [0.1, 0.2, 0.4, 0.5, 1, 2, 3, 4, 5, 6, 8, 10]);
        const value = (g * g) / (2 * mu);
        return offered(
          `$f$ is ${mu}-strongly convex, and at $x$ the gradient has length ${g}. What is the largest that $f(x) - f^*$ can be?`,
          value,
          [value * 2, g / (2 * mu), value * 4, (g * g) / 2, 2 * mu * g * g],
          {
            explanation: `The squared gradient is at least 2μ times the error, so the error is at most ${say(g * g)}/(2 × ${mu}) = ${say(value)}.`,
            hints: [
              "On a strongly convex function, a small gradient means a small error.",
              "Divide the squared length by 2μ.",
            ],
            check: optpy(`${q(g)} ** 2 / (2 * ${q(mu)})`),
          },
        );
      }),
  }),
  short({
    id: "opt.linear-convergence.from-two-readings",
    concept: "opt.linear-convergence",
    slot: "gda-linear",
    seconds: 90,
    make: (rng) =>
      retry(() => {
        const base = pick(rng, [2, 3, 4, 5, 10]);
        const [m, more] = [rng.int(1, 2), rng.int(1, 3)];
        const gap = m * rng.int(3, 20);
        const from = rng.int(0, 6) * 5;
        const late = pick(rng, [1, 2, 3, 4, 5, 6, 8]) * base ** more;
        const early = late * base ** m;
        if (more === m || early > 5000) return null;
        const value = from + gap + (gap / m) * more;
        return typed(
          `An error falls by the same factor at every step. It is ${early} after ${from} steps and ${late} after ${from + gap}. After how many steps in all is it ${late / base ** more}?`,
          value,
          {
            explanation: `From ${early} to ${late} is a factor of ${base ** m} in ${gap} steps${m === 1 ? "" : `, so a factor of ${base} takes ${gap / m}`}. From ${late} to ${late / base ** more} is a factor of ${base ** more}, which takes ${(gap / m) * more} more, so ${value} in all.`,
            hints: [
              "Equal numbers of steps divide the error by equal factors.",
              "What factor do the two readings differ by, and what factor is still to go?",
            ],
            check: optpy(
              `round(${from} + ${gap} * math.log(F(${early}, ${late / base ** more})) / math.log(F(${early}, ${late})), 9)`,
            ),
          },
        );
      }),
  }),
];

export const generators = generated(templates);

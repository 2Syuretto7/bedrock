import "server-only";
import { quick, retry, short } from "@/content/make";
import { co, nonzero, offered, optpy, pick, plus, q, say, shifted, typed } from "@/content/optimisation";
import { generated, type Generator } from "@/engine/learn/items";

/** Questions on Momentum, each made afresh from a seed. */
const templates: Generator[] = [
  // Heavy-ball momentum.
  quick({
    id: "opt.momentum.three-gradients",
    concept: "opt.momentum",
    slot: "mom-velocity",
    difficulty: -0.5,
    seconds: 55,
    make: (rng) =>
      retry(() => {
        const beta = pick(rng, [0.2, 0.4, 0.5, 0.6, 0.8, 0.9]);
        const gs = [nonzero(rng, -10, 10), nonzero(rng, -10, 10), nonzero(rng, -10, 10)];
        const run = (b: number) => gs.reduce((v, g) => b * v + g, 0);
        const value = run(beta);
        return offered(
          `Heavy ball with $\\beta = ${beta}$ starts at rest and meets the gradients $${gs[0]}$, $${gs[1]}$ and $${gs[2]}$, in that order. What is $v_3$?`,
          value,
          [
            gs[0] + beta * gs[1] + beta * beta * gs[2],
            run(1),
            beta * (gs[0] + gs[1]) + gs[2],
            beta * run(beta),
            run(1 - beta),
          ],
          {
            explanation: `v₁ = ${say(gs[0])}, v₂ = ${beta} × ${gs[0] < 0 ? `(${say(gs[0])})` : gs[0]} ${plus(gs[1], "−")} = ${say(beta * gs[0] + gs[1])}, and v₃ = ${beta} × ${beta * gs[0] + gs[1] < 0 ? `(${say(beta * gs[0] + gs[1])})` : say(beta * gs[0] + gs[1])} ${plus(gs[2], "−")} = ${say(value)}.`,
            hints: [
              "Each velocity is β times the last one, plus the new gradient.",
              "The first velocity is the first gradient.",
            ],
            check: optpy(`velocity([${gs.join(", ")}], "${beta}")`),
          },
          3,
        );
      }),
  }),
  quick({
    id: "opt.momentum.steady-slope",
    concept: "opt.momentum",
    slot: "mom-velocity",
    seconds: 50,
    make: (rng) =>
      retry(() => {
        const beta = pick(rng, [0.5, 0.75, 0.8, 0.9, 0.95]);
        const eta = pick(rng, [0.01, 0.02, 0.05, 0.1, 0.2]);
        const g = rng.int(1, 12);
        const value = (eta * g) / (1 - beta);
        return offered(
          `The gradient stays at ${g}, step after step. With $\\eta = ${eta}$ and $\\beta = ${beta}$, what length does each step of heavy ball tend to?`,
          value,
          [eta * g, eta * g * (1 - beta), g / (1 - beta), (eta * g) / beta, eta * g * beta, eta * g * (1 + beta)],
          {
            explanation: `The velocity builds up to ${g}/(1 − ${beta}) = ${say(g / (1 - beta))}, and each step is ${eta} times that: ${say(value)}.`,
            hints: [
              "A steady gradient g builds the velocity up to g/(1 − β).",
              "The step is the rate times the velocity.",
            ],
            check: optpy(
              `round(${eta} * (lambda v: v[-1])(list(itertools.accumulate([${g}.0] * 2000, lambda v, g: ${beta} * v + g))), 9)`,
            ),
          },
        );
      }),
  }),
  short({
    id: "opt.momentum.two-steps",
    concept: "opt.momentum",
    slot: "mom-velocity",
    seconds: 100,
    make: (rng) =>
      retry(() => {
        const [a, p] = [rng.int(1, 5), rng.int(-5, 5)];
        const eta = pick(rng, [0.05, 0.1, 0.2, 0.25]);
        const beta = pick(rng, [0.2, 0.4, 0.5, 0.8, 0.9]);
        const x0 = p + nonzero(rng, -10, 10);
        const g0 = 2 * a * (x0 - p);
        const x1 = x0 - eta * g0;
        const g1 = 2 * a * (x1 - p);
        const v2 = beta * g0 + g1;
        if (2 * a * eta > 1.5 || Math.abs(g1) < 1e-9) return null;
        return typed(
          `Heavy ball with $\\eta = ${eta}$ and $\\beta = ${beta}$ runs on $f(x) = ${co(a)}${shifted("x", p)}^2$ from $x_0 = ${x0}$, at rest. What is $x_2$?`,
          x1 - eta * v2,
          {
            explanation: `The first gradient is ${say(g0)}, so v₁ = ${say(g0)} and x₁ = ${say(x1)}. The gradient there is ${say(g1)}, so v₂ = ${beta} × ${g0 < 0 ? `(${say(g0)})` : say(g0)} ${plus(g1, "−")} = ${say(v2)}, and x₂ = ${say(x1)} − ${eta} × ${v2 < 0 ? `(${say(v2)})` : say(v2)} = ${say(x1 - eta * v2)}.`,
            hints: [
              "The first step is a step of descent.",
              "For the second, add β times the first velocity to the new gradient.",
            ],
            check: optpy(`heavy(lambda x: ${a} * (x - (${p})) ** 2, [${x0}], "${eta}", "${beta}", 2)[0]`),
          },
        );
      }),
  }),

  // Nesterov's accelerated gradient.
  quick({
    id: "opt.nesterov.where-it-looks",
    concept: "opt.nesterov",
    slot: "mom-nesterov",
    difficulty: -0.5,
    seconds: 45,
    make: (rng) =>
      retry(() => {
        const beta = pick(rng, [0.1, 0.2, 0.25, 0.5, 0.75, 0.8, 0.9]);
        const last = [rng.int(-9, 9), rng.int(-9, 9)];
        const now = [rng.int(-9, 9), rng.int(-9, 9)];
        const i = rng.int(0, 1);
        const move = now[i] - last[i];
        if (move === 0 || now[1 - i] === last[1 - i]) return null;
        const value = now[i] + beta * move;
        return offered(
          `Nesterov's method with $\\beta = ${beta}$ is at $x_k = (${now.join(", ")})$, and was at $x_{k-1} = (${last.join(", ")})$. What is the ${["first", "second"][i]} coordinate of the point where it takes the gradient?`,
          value,
          [now[i] - beta * move, now[i], last[i] + beta * move, now[i] + move, now[i] + beta * now[i], beta * move],
          {
            explanation: `That coordinate moved by ${say(move)} in the last step, so the look-ahead point is ${say(now[i])} + ${beta} × ${move < 0 ? `(${say(move)})` : move} = ${say(value)}.`,
            hints: [
              "It coasts along the last move before it looks.",
              "The last move is the current point less the one before.",
            ],
            check: optpy(`${now[i]} + F("${beta}") * (${now[i]} - (${last[i]}))`),
          },
        );
      }),
  }),
  quick({
    id: "opt.nesterov.guarantee",
    concept: "opt.nesterov",
    slot: "mom-nesterov",
    seconds: 60,
    make: (rng) =>
      retry(() => {
        const root = pick(rng, [2, 4, 5, 10]);
        const mu = rng.int(1, 5);
        const C = pick(rng, [10, 20, 40, 50, 80, 100, 160, 200, 250, 400, 500, 1000]);
        const k = rng.int(1, 3);
        const factor = 1 - 1 / root;
        const value = C * factor ** k;
        return offered(
          `$f$ is ${mu * root * root}-smooth and ${mu}-strongly convex. Nesterov's guarantee bounds the error by $${C}\\left(1 - \\frac{1}{\\sqrt\\kappa}\\right)^k$. What is the bound at $k = ${k}$?`,
          value,
          [
            C * (1 - 1 / root ** 2) ** k,
            C / root ** k,
            C * factor ** (k + 1),
            C * (1 - k / root),
            C * factor,
            C * ((root - 1) / (root + 1)) ** k,
          ],
          {
            explanation: `κ = ${root * root}, so √κ = ${root} and the factor is 1 − 1/${root} = ${say(factor)}. ${k === 1 ? "One step gives" : `After ${k} steps the bound is`} ${C} × ${say(factor)}${["", "", "²", "³"][k]} = ${say(value)}.`,
            hints: ["Work out κ = L/μ, then its square root.", "Raise the factor to the power k."],
            check: optpy(`${C} * (1 - F(1, math.isqrt(${mu * root * root} // ${mu}))) ** ${k}`),
          },
          3,
        );
      }),
  }),
  short({
    id: "opt.nesterov.one-step",
    concept: "opt.nesterov",
    slot: "mom-nesterov",
    seconds: 95,
    make: (rng) =>
      retry(() => {
        const [a, p] = [rng.int(1, 5), rng.int(-5, 5)];
        const eta = pick(rng, [0.05, 0.1, 0.2, 0.25]);
        const beta = pick(rng, [0.2, 0.5, 0.8, 0.9]);
        const now = p + nonzero(rng, -9, 9);
        const last = now + nonzero(rng, -5, 5);
        const y = now + beta * (now - last);
        const g = 2 * a * (y - p);
        if (2 * a * eta > 1.5 || 2 * a * eta === 1 || Math.abs(g) < 1e-9) return null;
        return typed(
          `$f(x) = ${co(a)}${shifted("x", p)}^2$, $x_{k-1} = ${last}$ and $x_k = ${now}$. Take one step of Nesterov's method with $\\eta = ${eta}$ and $\\beta = ${beta}$. What is $x_{k+1}$?`,
          y - eta * g,
          {
            explanation: `The last move was ${say(now - last)}, so y = ${say(now)} + ${beta} × ${now < last ? `(${say(now - last)})` : now - last} = ${say(y)}. The gradient there is ${say(g)}, and ${say(y)} − ${eta} × ${g < 0 ? `(${say(g)})` : say(g)} = ${say(y - eta * g)}.`,
            hints: ["Find the look-ahead point first.", "Take the gradient at that point, not at the current one."],
            check: optpy(
              `(lambda y: y - ${q(eta)} * grad(lambda x: ${a} * (x - (${p})) ** 2, [y])[0])(${now} + ${q(beta)} * (${now} - (${last})))`,
            ),
          },
        );
      }),
  }),
];

export const generators = generated(templates);

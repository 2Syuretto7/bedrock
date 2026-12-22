import "server-only";
import { quick, retry, short } from "@/content/make";
import { nonzero, offered, opt, optpy, pick, q, say, typed } from "@/content/optimisation";
import { generated, type Generator } from "@/engine/learn/items";

/** Questions on Non-convex landscapes, each made afresh from a seed. */
const templates: Generator[] = [
  // Saddle points.
  quick({
    id: "opt.saddle-points.moving-off",
    concept: "opt.saddle-points",
    slot: "nc-saddles",
    seconds: 60,
    make: (rng) =>
      retry(() => {
        const lambda = -pick(rng, [0.5, 1, 2, 4, 5, 10]);
        const eta = pick(rng, [0.05, 0.1, 0.2, 0.25, 0.5]);
        const start = pick(rng, [0.01, 0.02, 0.05, 0.1, 0.2]);
        const k = rng.int(2, 3);
        const grow = 1 - eta * lambda;
        if (grow > 4) return null;
        return offered(
          `Near a saddle, a point is at a distance ${start} along a direction with curvature $\\lambda = ${lambda}$. How far along it is the point after ${k} steps of descent with $\\eta = ${eta}$?`,
          start * grow ** k,
          [
            start * (1 + eta * lambda) ** k,
            start * grow,
            start * (1 + k * eta * Math.abs(lambda)),
            start * Math.abs(lambda) ** k,
            start * grow ** (k + 1),
            start * (1 + eta) ** k,
          ],
          {
            explanation: `Each step multiplies the distance by 1 − ${eta} × (${say(lambda)}) = ${say(grow)}, and ${start} × ${say(grow)}${k === 2 ? "²" : "³"} = ${say(start * grow ** k, 6)}.`,
            hints: ["The factor for one step is 1 − ηλ, and λ is negative.", "Apply it once for each step."],
            check: optpy(`gd(lambda x: ${q(lambda / 2)} * x * x, [${q(start)}], "${eta}", ${k})[0]`),
          },
          6,
        );
      }),
  }),
  quick({
    id: "opt.saddle-points.slope",
    concept: "opt.saddle-points",
    slot: "nc-saddles",
    seconds: 55,
    make: (rng) =>
      retry(() => {
        const [a, b] = [nonzero(rng, -4, 4), nonzero(rng, -4, 4)];
        const c = rng.int(1, 6);
        const r = a * b - c;
        const inA = rng.next() < 0.5;
        const value = (inA ? b : a) * r;
        if (r === 0 || a === b) return null;
        return offered(
          `$f(a, b) = \\frac12(ab - ${c})^2$. What is $\\frac{\\partial f}{\\partial ${inA ? "a" : "b"}}$ at $(${a}, ${b})$?`,
          value,
          [(inA ? a : b) * r, r, (r * r) / 2, 2 * value, -value, a * b * r],
          {
            explanation: `ab − ${c} = ${say(r)}, and its derivative in ${inA ? "a is b" : "b is a"} = ${say(inA ? b : a)}. The product is ${say(value)}.`,
            hints: ["Use the chain rule on the square.", `What is the derivative of ab in ${inA ? "a" : "b"}?`],
            check: optpy(`round(grad(lambda a, b: (a * b - ${c}) ** 2 / 2, [${a}, ${b}])[${inA ? 0 : 1}], 6)`),
          },
        );
      }),
  }),
  short({
    id: "opt.saddle-points.one-step",
    concept: "opt.saddle-points",
    slot: "nc-saddles",
    seconds: 95,
    make: (rng) =>
      retry(() => {
        const [a, b] = [nonzero(rng, -4, 4) / 2, nonzero(rng, -4, 4) / 2];
        const c = rng.int(1, 4);
        const eta = pick(rng, [0.1, 0.2, 0.4]);
        const r = a * b - c;
        const inA = rng.next() < 0.5;
        const [here, other] = inA ? [a, b] : [b, a];
        if (r === 0) return null;
        return typed(
          `Take one step of descent on $\\frac12(ab - ${c})^2$ with $\\eta = ${eta}$ from $(a, b) = (${a}, ${b})$. What is the new $${inA ? "a" : "b"}$?`,
          here - eta * other * r,
          {
            explanation: `ab − ${c} = ${say(r)}, so the slope in ${inA ? "a" : "b"} is ${say(other)} × ${r < 0 ? `(${say(r)})` : say(r)} = ${say(other * r)}. The new value is ${say(here)} − ${eta} × ${other * r < 0 ? `(${say(other * r)})` : say(other * r)} = ${say(here - eta * other * r)}.`,
            hints: [`Work out ab − ${c} first.`, `The slope in ${inA ? "a" : "b"} is that times ${inA ? "b" : "a"}.`],
            check: optpy(
              `round(gd(lambda a, b: (a * b - ${c}) ** 2 / 2, [${q(a)}, ${q(b)}], "${eta}")[${inA ? 0 : 1}], 6)`,
            ),
          },
        );
      }),
  }),

  // The landscapes of networks.
  quick({
    id: "opt.loss-landscapes.sharpness",
    concept: "opt.loss-landscapes",
    slot: "nc-sharp",
    seconds: 60,
    make: (rng) =>
      retry(() => {
        const a = pick(rng, [0.5, 1, 2, 4, 5, 10]);
        const c = pick(rng, [1, 2, 4, 5, 10]);
        const b = c / a;
        const sign = rng.next() < 0.5 ? 1 : -1;
        if (a === b) return null;
        return offered(
          `$(${opt(sign * a)}, ${opt(sign * b)})$ is a minimum of $\\frac12(ab - ${c})^2$. The Hessian there has diagonal $b^2$ and $a^2$, and determinant 0. What is the sharpness?`,
          a * a + b * b,
          [a + b, Math.max(a, b) ** 2, 2 * c, a * a - b * b, c * c, Math.sqrt(a * a + b * b), 2 * (a * a + b * b)],
          {
            explanation: `With determinant 0 one eigenvalue is 0, so the other is the trace: ${say(b * b)} + ${say(a * a)} = ${say(a * a + b * b)}.`,
            hints: [
              "The eigenvalues multiply to the determinant and add up to the trace.",
              "If one of them is 0, what is the other?",
            ],
            check: optpy(
              `round(eig2(hess(lambda a, b: (a * b - ${c}) ** 2 / 2, [${q(sign * a)}, ${q(sign * b)}]))[1], 5)`,
            ),
          },
        );
      }),
  }),
  quick({
    id: "opt.loss-landscapes.rate-and-sharpness",
    concept: "opt.loss-landscapes",
    slot: "nc-sharp",
    difficulty: -0.5,
    seconds: 45,
    make: (rng) =>
      retry(() => {
        const eta = pick(rng, [0.001, 0.002, 0.004, 0.005, 0.01, 0.02, 0.025, 0.04, 0.05, 0.1, 0.2, 0.25, 0.4, 0.5]);
        const limit = 2 / eta;
        const back = rng.next() < 0.5;
        return offered(
          back
            ? `A minimum has sharpness ${say(limit)}. What is the largest $\\eta$ at which descent can settle there?`
            : `Descent runs with $\\eta = ${eta}$. What is the largest sharpness of a minimum at which it can settle?`,
          back ? eta : limit,
          back ? [eta / 2, eta * 2, limit / 2, eta / 4, eta * 4] : [limit / 2, limit * 2, 2 * eta, limit / 4, eta / 2],
          {
            explanation: `The error in the sharpest direction is multiplied by 1 − ηλ, which must stay between −1 and 1. So ${back ? `η is at most 2/${say(limit)} = ${eta}` : `λ is at most 2/${eta} = ${say(limit)}`}.`,
            hints: [
              "What does a step multiply the error in the sharpest direction by?",
              "Its size may not go above 1.",
            ],
            check: optpy(back ? `2 / ${q(limit)}` : `2 / ${q(eta)}`),
          },
        );
      }),
  }),
  short({
    id: "opt.loss-landscapes.balance",
    concept: "opt.loss-landscapes",
    slot: "nc-sharp",
    difficulty: 1,
    seconds: 110,
    make: (rng) =>
      retry(() => {
        const [a, b] = [rng.int(1, 5), rng.int(1, 5)];
        const c = rng.int(1, 9);
        const eta = pick(rng, [0.1, 0.2, 0.05]);
        const r = a * b - c;
        if (a <= b || r === 0 || eta * Math.abs(r) >= 1) return null;
        const keep = 1 - eta * eta * r * r;
        const value = (a * a - b * b) * keep;
        return typed(
          `Descent on $\\frac12(ab - ${c})^2$ with $\\eta = ${eta}$ takes one step from $(a, b) = (${a}, ${b})$. What is $a^2 - b^2$ after it?`,
          value,
          {
            explanation: `ab − ${c} = ${say(r)}, so a = ${a} − ${eta} × ${say(b * r)} = ${say(a - eta * b * r)} and b = ${b} − ${eta} × ${say(a * r)} = ${say(b - eta * a * r)}. The difference of squares falls from ${a * a - b * b} to ${say(value)}: the step makes the weights more balanced.`,
            hints: [
              `The slopes are b and a, each times ab − ${c}.`,
              "Take the step in both weights at once, then square.",
            ],
            check: optpy(
              `round(float((lambda p: p[0] ** 2 - p[1] ** 2)(gd(lambda a, b: (a * b - ${c}) ** 2 / 2, [${a}, ${b}], "${eta}"))), 6)`,
            ),
          },
        );
      }),
  }),
];

export const generators = generated(templates);

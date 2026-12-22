import "server-only";
import { quick, retry, short } from "@/content/make";
import { listed, nonzero, offered, optpy, pick, q, say, typed } from "@/content/optimisation";
import { generated, type Generator } from "@/engine/learn/items";

/** Gradients whose squares add up to a square, and its root. */
const TUPLES = [
  [3, 4, 5],
  [4, 3, 5],
  [6, 8, 10],
  [8, 6, 10],
  [12, 5, 13],
  [8, 15, 17],
  [15, 8, 17],
  [7, 24, 25],
  [20, 21, 29],
  [1, 2, 2, 3],
  [2, 3, 6, 7],
  [6, 2, 3, 7],
  [4, 4, 7, 9],
  [1, 8, 4, 9],
  [2, 6, 9, 11],
  [6, 6, 7, 11],
] as const;

/** Questions on Adaptive methods, each made afresh from a seed. */
const templates: Generator[] = [
  // AdaGrad and RMSProp.
  quick({
    id: "opt.adagrad-rmsprop.latest-step",
    concept: "opt.adagrad-rmsprop",
    slot: "ad-scale",
    seconds: 65,
    make: (rng) =>
      retry(() => {
        const tuple = [...pick(rng, TUPLES)];
        const root = tuple.pop()!;
        const scale = rng.int(1, 3);
        const gs = tuple.map((g) => g * scale);
        const last = gs.at(-1)!;
        const eta = (root * rng.int(1, 4)) / 100;
        const value = (eta * last) / (root * scale);
        const total = gs.reduce((t, g) => t + g * g, 0);
        return offered(
          `AdaGrad runs with $\\eta = ${say(eta)}$ and $\\varepsilon = 0$. A weight's gradients so far are ${listed(gs)}. How long is the latest step?`,
          value,
          [
            eta,
            eta * last,
            (eta * last) / total,
            (eta * last) / gs.reduce((t, g) => t + g, 0),
            (eta * gs[0]) / (root * scale),
          ],
          {
            explanation: `The squares add up to ${total}, whose root is ${root * scale}. The step is ${say(eta)} × ${last}/${root * scale} = ${say(value)}.`,
            hints: [
              "Add up the squares of all the gradients, the latest included.",
              "Divide the latest gradient by the root of that sum.",
            ],
            check: optpy(`round(adagrad([${gs.join(", ")}], ${say(eta)})[-1], 9)`),
          },
        );
      }),
  }),
  quick({
    id: "opt.adagrad-rmsprop.running-mean",
    concept: "opt.adagrad-rmsprop",
    slot: "ad-scale",
    difficulty: -0.5,
    seconds: 55,
    make: (rng) =>
      retry(() => {
        const rho = pick(rng, [0.5, 0.8, 0.9, 0.99]);
        const s = rng.int(1, 40);
        const g = nonzero(rng, -12, 12);
        const value = rho * s + (1 - rho) * g * g;
        return offered(
          `RMSProp with $\\rho = ${rho}$ has $s = ${s}$ for a weight, and its next gradient is $${g}$. What is $s$ after it?`,
          value,
          [
            s + g * g,
            (1 - rho) * s + rho * g * g,
            rho * s + (1 - rho) * Math.abs(g),
            rho * s + g * g,
            (1 - rho) * g * g,
          ],
          {
            explanation: `s = ${rho} × ${s} + ${say(1 - rho)} × ${g * g} = ${say(value)}.`,
            hints: ["Square the gradient first.", "The old value gets ρ, and the new square 1 − ρ."],
            check: optpy(`${q(rho)} * ${s} + (1 - ${q(rho)}) * (${g}) ** 2`),
          },
        );
      }),
  }),
  short({
    id: "opt.adagrad-rmsprop.after-two",
    concept: "opt.adagrad-rmsprop",
    slot: "ad-scale",
    seconds: 95,
    make: (rng) =>
      retry(() => {
        const [a, b, root] = pick(
          rng,
          TUPLES.filter((t) => t.length === 3 && [5, 10, 25].includes(t[2])),
        ) as readonly [number, number, number];
        const scale = rng.int(1, 4);
        const [s1, s2] = [rng.next() < 0.5 ? 1 : -1, rng.next() < 0.5 ? 1 : -1];
        const eta = pick(rng, [0.1, 0.2, 0.5, 1]);
        const w = rng.int(-9, 9);
        const [g1, g2] = [s1 * a * scale, s2 * b * scale];
        const second = (eta * s2 * b) / root;
        return typed(
          `AdaGrad runs with $\\eta = ${eta}$ and $\\varepsilon = 0$ from $w = ${w}$. The weight's first two gradients are $${g1}$ and $${g2}$. What is $w$ after both steps?`,
          w - eta * s1 - second,
          {
            explanation: `The first step takes ${say(eta * s1)} from w. Then the squares add up to ${(root * scale) ** 2}, whose root is ${root * scale}, and the second takes ${eta} × ${say(g2)}/${root * scale} = ${say(second)}. So w = ${say(w - eta * s1 - second)}.`,
            hints: [
              "The first step has length η, against the gradient's sign.",
              "The second divides by the root of both squares together.",
            ],
            check: optpy(`round(${w} - sum(adagrad([${g1}, ${g2}], ${eta})), 9)`),
          },
        );
      }),
  }),

  // Adam.
  quick({
    id: "opt.adam.the-mean",
    concept: "opt.adam",
    slot: "ad-adam",
    difficulty: -0.5,
    seconds: 60,
    make: (rng) =>
      retry(() => {
        const beta = pick(rng, [0.5, 0.8, 0.9]);
        const [g1, g2] = [nonzero(rng, -20, 20), nonzero(rng, -20, 20)];
        const m1 = (1 - beta) * g1;
        const value = beta * m1 + (1 - beta) * g2;
        if (g1 === g2) return null;
        return offered(
          `Adam runs with $\\beta_1 = ${beta}$. A weight's first two gradients are $${g1}$ and $${g2}$. What is $m$ after both, before the bias correction?`,
          value,
          [
            (g1 + g2) / 2,
            beta * g1 + (1 - beta) * g2,
            (1 - beta) * m1 + beta * g2,
            beta * g1 + g2,
            m1 + (1 - beta) * g2,
            (1 - beta) * g2,
          ],
          {
            explanation: `m₁ = ${say(1 - beta)} × ${g1 < 0 ? `(${say(g1)})` : g1} = ${say(m1)}, and m₂ = ${beta} × ${m1 < 0 ? `(${say(m1)})` : say(m1)} + ${say(1 - beta)} × ${g2 < 0 ? `(${say(g2)})` : g2} = ${say(value)}.`,
            hints: ["m starts at 0.", "Each step keeps β₁ of m and adds 1 − β₁ of the new gradient."],
            check: optpy(`(1 - ${q(beta)}) * velocity([${g1}, ${g2}], "${beta}")`),
          },
        );
      }),
  }),
  quick({
    id: "opt.adam.bias-correction",
    concept: "opt.adam",
    slot: "ad-adam",
    seconds: 60,
    make: (rng) =>
      retry(() => {
        const beta = pick(rng, [0.5, 0.8, 0.9]);
        const t = rng.int(1, 3);
        const short = 1 - beta ** t;
        const value = nonzero(rng, -12, 20);
        const m = value * short;
        return offered(
          `Adam runs with $\\beta_1 = ${beta}$, and after ${t} ${t === 1 ? "step" : "steps"} $m = ${say(m, 5).replace("−", "-")}$. What is $\\hat m$?`,
          value,
          [m * short, m / beta ** t, m / (1 - beta), m, m / (1 - beta ** (t + 1)), m / (t * (1 - beta))],
          {
            explanation: `1 − ${beta}${["", "", "²", "³"][t]} = ${say(short)}, and ${say(m, 5)}/${say(short)} = ${say(value)}.`,
            hints: ["The correction divides by 1 − β₁ to the power of the step.", "Work out that power first."],
            check: optpy(`F("${say(m, 5).replace("−", "-")}") / (1 - ${q(beta)} ** ${t})`),
          },
        );
      }),
  }),
  short({
    id: "opt.adam.corrected-second",
    concept: "opt.adam",
    slot: "ad-adam",
    seconds: 100,
    make: (rng) =>
      retry(() => {
        const beta = pick(rng, [0.25, 0.6]);
        const [g1, g2] = [nonzero(rng, -20, 20), nonzero(rng, -20, 20)];
        const value = (beta * g1 + g2) / (1 + beta);
        const m = (1 - beta) * (beta * g1 + g2);
        if (g1 === g2) return null;
        return typed(
          `Adam runs with $\\beta_1 = ${beta}$. A weight's first two gradients are $${g1}$ and $${g2}$. What is $\\hat m$ after both steps?`,
          value,
          {
            explanation: `m = ${say(m)} after two steps, and 1 − ${beta}² = ${say(1 - beta * beta)}. So m̂ = ${say(m)}/${say(1 - beta * beta)} = ${say(value)}, a weighted mean of the two gradients.`,
            hints: ["Run m for two steps from 0.", "Then divide by 1 − β₁²."],
            check: optpy(`(1 - ${q(beta)}) * velocity([${g1}, ${g2}], "${beta}") / (1 - ${q(beta)} ** 2)`),
          },
        );
      }),
  }),

  // Weight decay, done apart.
  quick({
    id: "opt.adamw.decay-alone",
    concept: "opt.adamw",
    slot: "ad-decay",
    seconds: 60,
    make: (rng) =>
      retry(() => {
        const eta = pick(rng, [0.1, 0.2, 0.5]);
        const lambda = pick(rng, [0.1, 0.2, 0.5, 1]);
        const w = 10 * nonzero(rng, -50, 50);
        const k = rng.int(2, 3);
        const keep = 1 - eta * lambda;
        return offered(
          `AdamW runs with $\\eta = ${eta}$ and $\\lambda = ${lambda}$. A weight of $${w}$ has a loss gradient of 0 throughout. What is it after ${k} steps?`,
          w * keep ** k,
          [
            w * (1 - k * eta * lambda),
            w * keep,
            w * (1 - lambda) ** k,
            w - k * eta * Math.sign(w),
            w * (eta * lambda) ** k,
            w * keep ** (k + 1),
          ],
          {
            explanation: `Only the decay acts, and multiplies the weight by 1 − ${eta} × ${lambda} = ${say(keep)} each step. ${say(w)} × ${say(keep)}${k === 2 ? "²" : "³"} = ${say(w * keep ** k, 5)}.`,
            hints: ["With no loss gradient, only the decay is left.", "Find the factor for one step, then repeat it."],
            check: optpy(`${w} * (1 - ${q(eta)} * ${q(lambda)}) ** ${k}`),
          },
          5,
        );
      }),
  }),
  quick({
    id: "opt.adamw.penalty-in-descent",
    concept: "opt.adamw",
    slot: "ad-decay",
    seconds: 60,
    make: (rng) =>
      retry(() => {
        const eta = pick(rng, [0.1, 0.2, 0.5]);
        const lambda = pick(rng, [0.1, 0.2, 0.5]);
        const w = nonzero(rng, -10, 10);
        const g = nonzero(rng, -9, 9);
        const value = w - eta * (g + lambda * w);
        return offered(
          `Plain descent with $\\eta = ${eta}$ minimises a loss plus $\\frac{\\lambda}{2}\\|w\\|^2$ with $\\lambda = ${lambda}$. A weight is $${w}$ and the loss's own gradient for it is $${g}$. What is the weight after one step?`,
          value,
          [
            w - eta * g,
            w - eta * g - lambda * w,
            w - eta * (g + (lambda * w * w) / 2),
            w - eta * (g - lambda * w),
            w + eta * (g + lambda * w),
          ],
          {
            explanation: `The penalty adds λw = ${say(lambda * w)} to the gradient, making ${say(g + lambda * w)}. The weight becomes ${say(w)} − ${eta} × ${g + lambda * w < 0 ? `(${say(g + lambda * w)})` : say(g + lambda * w)} = ${say(value)}.`,
            hints: ["What does the penalty add to the gradient?", "Then take one step of descent."],
            check: optpy(`gd(lambda w: ${g} * w + ${q(lambda)} * w * w / 2, [${w}], "${eta}")[0]`),
          },
        );
      }),
  }),
  short({
    id: "opt.adamw.first-step",
    concept: "opt.adamw",
    slot: "ad-decay",
    seconds: 90,
    make: (rng) =>
      retry(() => {
        const eta = pick(rng, [0.01, 0.1, 0.2]);
        const lambda = pick(rng, [0.01, 0.05, 0.1, 0.2]);
        const w = nonzero(rng, -9, 9);
        const g = nonzero(rng, -9, 9);
        const sign = Math.sign(g);
        const value = w - eta * (sign + lambda * w);
        return typed(
          `A weight is $${w}$ and its first loss gradient is $${g}$. Take one step of AdamW with $\\eta = ${eta}$, $\\lambda = ${lambda}$ and $\\varepsilon = 0$. What is the weight?`,
          value,
          {
            explanation: `On the first step Adam's ratio is the gradient's sign, ${say(sign)}, and the decay adds ${lambda} × ${w < 0 ? `(${say(w)})` : w} = ${say(lambda * w)}. So the weight is ${say(w)} − ${eta} × ${sign + lambda * w < 0 ? `(${say(sign + lambda * w)})` : say(sign + lambda * w)} = ${say(value, 5)}.`,
            hints: ["How long is Adam's first step, before the rate?", "Add λw to it, then multiply by the rate."],
            check: optpy(`round(${w} - adam([${g}], ${eta})[0] - ${eta} * ${lambda} * (${w}), 9)`),
          },
          5,
        );
      }),
  }),
];

export const generators = generated(templates);

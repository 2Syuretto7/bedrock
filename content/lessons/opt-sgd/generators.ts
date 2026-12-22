import "server-only";
import { quick, retry, short } from "@/content/make";
import { draw, listed, offered, optpy, pick, q, say, typed } from "@/content/optimisation";
import { generated, type Generator } from "@/engine/learn/items";

/** Shares of a cosine decay whose cosine is a simple number, as a fraction [top, bottom], and that cosine. */
const SHARES = [
  [1, 3, 0.5],
  [1, 2, 0],
  [2, 3, -0.5],
] as const;

/** Questions on Stochastic gradient descent, each made afresh from a seed. */
const templates: Generator[] = [
  // Stochastic gradients and mini-batches.
  quick({
    id: "opt.sgd.batch-error",
    concept: "opt.sgd",
    slot: "sgd-batches",
    seconds: 75,
    make: (rng) =>
      retry(() => {
        const slopes = draw(rng, 4, -6, 9);
        const batch = pick(rng, [2, 4, 5, 8, 10]);
        const mean = slopes.reduce((a, b) => a + b, 0) / 4;
        const variance = slopes.reduce((t, g) => t + (g - mean) ** 2, 0) / 4;
        if (!Number.isInteger(mean) || variance === 0) return null;
        return offered(
          `The slopes of a data set's four examples are $${slopes.join("$, $")}$. What is the mean squared error of the slope of a batch of ${batch}, drawn with replacement?`,
          variance / batch,
          [variance, variance / batch ** 2, (variance * 4) / batch, variance / 4, (variance * 4) / 3 / batch, mean],
          {
            explanation: `The full slope is ${say(mean)}, and the squared deviations ${listed(slopes.map((g) => (g - mean) ** 2))} average ${say(variance)}. A batch of ${batch} divides that by ${batch}: ${say(variance / batch)}.`,
            hints: [
              "Find the full slope, then the average squared deviation from it.",
              "A batch of B divides it by B.",
            ],
            check: optpy(
              `(lambda g: sum((v - F(sum(g), 4)) ** 2 for v in g) / 4 / ${batch})([F(v) for v in [${slopes.join(", ")}]])`,
            ),
          },
        );
      }),
  }),
  quick({
    id: "opt.sgd.steps-and-epochs",
    concept: "opt.sgd",
    slot: "sgd-batches",
    difficulty: -0.5,
    seconds: 45,
    make: (rng) =>
      retry(() => {
        const batch = pick(rng, [16, 20, 25, 32, 40, 50, 64, 100, 128, 250]);
        const perEpoch = 10 * rng.int(2, 60);
        const epochs = rng.int(2, 9);
        const n = batch * perEpoch;
        const steps = perEpoch * epochs;
        const back = rng.next() < 0.5;
        return offered(
          back
            ? `A run takes ${steps} steps with a batch of ${batch} on ${n} examples. How many epochs is that?`
            : `How many steps do ${epochs} epochs over ${n} examples take, with a batch of ${batch}?`,
          back ? epochs : steps,
          back
            ? [epochs * 2, epochs + 1, perEpoch, n / steps, steps / batch]
            : [perEpoch, n * epochs, steps * 2, n / epochs, batch * epochs],
          {
            explanation: `One epoch is ${n}/${batch} = ${perEpoch} steps, so ${back ? `${steps} steps are ${steps}/${perEpoch} = ${epochs} epochs` : `${epochs} epochs are ${steps} steps`}.`,
            hints: ["An epoch reads every example once.", "How many steps make one epoch?"],
            check: optpy(back ? `F(${steps} * ${batch}, ${n})` : `len(range(0, ${n}, ${batch})) * ${epochs}`),
          },
        );
      }),
  }),
  short({
    id: "opt.sgd.a-step",
    concept: "opt.sgd",
    slot: "sgd-batches",
    seconds: 110,
    make: (rng) =>
      retry(() => {
        const w = rng.int(-3, 4);
        const [x1, x2] = [rng.int(1, 4), rng.int(1, 4)];
        const [y1, y2] = [rng.int(-5, 9), rng.int(-5, 9)];
        const eta = pick(rng, [0.01, 0.02, 0.05, 0.1]);
        const [s1, s2] = [(w * x1 - y1) * x1, (w * x2 - y2) * x2];
        const slope = (s1 + s2) / 2;
        if (slope === 0 || (x1 === x2 && y1 === y2)) return null;
        return typed(
          `A model predicts $wx$, and an example's loss is $\\frac12(wx - y)^2$. At $w = ${w}$, take one step with $\\eta = ${eta}$ on the mini-batch $(x, y) = (${x1}, ${y1})$ and $(${x2}, ${y2})$. What is the new $w$?`,
          w - eta * slope,
          {
            explanation: `The slopes (wx − y)x are ${say(s1)} and ${say(s2)}, with mean ${say(slope)}. So w becomes ${say(w)} − ${eta} × ${slope < 0 ? `(${say(slope)})` : say(slope)} = ${say(w - eta * slope)}.`,
            hints: ["An example's slope is (wx − y)x.", "Average the two slopes before you step."],
            check: optpy(
              `gd(lambda w: ((w * ${x1} - (${y1})) ** 2 + (w * ${x2} - (${y2})) ** 2) / 4, [${w}], "${eta}")[0]`,
            ),
          },
        );
      }),
  }),

  // The noise floor.
  quick({
    id: "opt.sgd-noise.theorem",
    concept: "opt.sgd-noise",
    slot: "sgd-noise",
    seconds: 60,
    make: (rng) =>
      retry(() => {
        const L = pick(rng, [2, 4, 5, 8, 10, 20]);
        const mu = pick(rng, [0.5, 1, 2]);
        const sigma2 = rng.int(1, 12);
        const eta = pick(rng, [0.001, 0.002, 0.005, 0.01, 0.02, 0.05]);
        if (mu >= L) return null;
        const value = (eta * L * sigma2) / (2 * mu);
        return offered(
          `$f$ is ${L}-smooth and ${mu}-strongly convex, and each gradient has a mean squared error of ${sigma2}. What noise floor does the theorem give at $\\eta = ${eta}$?`,
          value,
          [
            value * 2,
            (eta * mu * sigma2) / (2 * L),
            (eta * eta * L * sigma2) / 2,
            (L * sigma2) / (2 * mu),
            (eta * sigma2) / (2 * mu),
            value / 2,
          ],
          {
            explanation: `ηLσ²/(2μ) = ${eta} × ${L} × ${sigma2}/${say(2 * mu)} = ${say(value, 5)}.`,
            hints: ["The floor is the part of the bound that no number of steps removes.", "It is ηLσ²/(2μ)."],
            check: optpy(`${q(eta)} * ${L} * ${sigma2} / (2 * ${q(mu)})`),
          },
          5,
        );
      }),
  }),
  quick({
    id: "opt.sgd-noise.balance",
    concept: "opt.sgd-noise",
    slot: "sgd-noise",
    difficulty: 0.5,
    seconds: 75,
    make: (rng) =>
      retry(() => {
        const keep = pick(rng, [0, 0.5, 0.6, 0.8, 0.9, -0.5]);
        const lambda = pick(rng, [1, 2, 4, 5]);
        const eta = (1 - keep) / lambda;
        const sigma2 = rng.int(1, 20);
        const value = (eta * sigma2) / (lambda * (2 - eta * lambda));
        if (Math.abs(Number(eta.toFixed(3)) - eta) > 1e-12) return null;
        return offered(
          `One weight follows $w \\leftarrow w - \\eta(${lambda === 1 ? "" : lambda}w + \\xi)$ with $\\eta = ${say(eta)}$, where the fresh noise $\\xi$ has mean 0 and variance ${sigma2}. What does $E[w^2]$ settle at?`,
          value,
          [
            eta * eta * sigma2,
            (eta * sigma2) / (2 * lambda),
            (eta * sigma2) / lambda,
            sigma2 / lambda ** 2,
            value * 2,
            (eta * eta * sigma2) / (eta * lambda),
          ],
          {
            explanation: `A step gives w times ${say(1 - eta * lambda)} less ${say(eta)}ξ, so E[w²] becomes ${say((1 - eta * lambda) ** 2)}E[w²] + ${say(eta * eta * sigma2)}. It settles at ${say(eta * eta * sigma2)}/${say(1 - (1 - eta * lambda) ** 2)} = ${say(value)}.`,
            hints: ["Write E[w²] after a step from E[w²] before it.", "At the balance the two are equal."],
            check: optpy(
              `round(zero(lambda m: float(m - ((1 - ${q(eta)} * ${lambda}) ** 2 * F(m) + ${q(eta)} ** 2 * ${sigma2}))), 9)`,
            ),
          },
        );
      }),
  }),
  short({
    id: "opt.sgd-noise.next-step",
    concept: "opt.sgd-noise",
    slot: "sgd-noise",
    seconds: 85,
    make: (rng) =>
      retry(() => {
        const lambda = pick(rng, [1, 2, 4, 5]);
        const eta = pick(rng, [0.05, 0.1, 0.2, 0.25, 0.5]);
        const spread = rng.int(1, 5);
        const now = 2 * rng.int(1, 40);
        const keep = 1 - eta * lambda;
        if (keep <= 0) return null;
        const sigma2 = spread * spread;
        const value = keep * keep * now + eta * eta * sigma2;
        return typed(
          `One weight follows $w \\leftarrow w - \\eta(${lambda === 1 ? "" : lambda}w + \\xi)$ with $\\eta = ${eta}$, where the fresh noise $\\xi$ has mean 0 and variance ${sigma2}. Now $E[w^2] = ${now}$. What is it after one step?`,
          value,
          {
            explanation: `w becomes ${say(keep)}w − ${eta}ξ, and the cross term averages to 0. So E[w²] = ${say(keep * keep)} × ${now} + ${say(eta * eta)} × ${sigma2} = ${say(value)}.`,
            hints: [
              "Collect the terms in w and in ξ, then square.",
              "The noise is independent of w, so the cross term averages to 0.",
            ],
            check: optpy(
              `math.fsum(float((1 - ${q(eta)} * ${lambda}) * F(s) - ${q(eta)} * x) ** 2 for s in (${now} ** 0.5, -(${now} ** 0.5)) for x in (${spread}, -${spread})) / 4`,
            ),
          },
        );
      }),
  }),

  // Learning-rate schedules.
  quick({
    id: "opt.lr-schedules.step-decay",
    concept: "opt.lr-schedules",
    slot: "sgd-schedules",
    difficulty: -0.5,
    seconds: 55,
    make: (rng) =>
      retry(() => {
        const peak = pick(rng, [0.1, 0.2, 0.4, 0.8, 1, 0.5]);
        const gamma = pick(rng, [0.5, 0.1, 0.2] as const);
        const every = pick(rng, [10, 20, 25, 30, 40]);
        const cuts = rng.int(1, 3);
        const at = every * cuts + rng.int(1, every - 1);
        const value = peak * gamma ** cuts;
        return offered(
          `Step decay starts at ${peak} and multiplies the rate by ${gamma} every ${every} epochs. What is the rate during epoch ${at}, counting from 0?`,
          value,
          [
            peak * gamma ** (cuts + 1),
            peak * gamma ** (cuts - 1),
            peak * (1 - gamma) ** cuts,
            (peak * gamma) / cuts,
            peak * gamma * cuts,
            peak / every,
          ],
          {
            explanation: `${at} epochs hold ${cuts} whole ${cuts === 1 ? "block" : "blocks"} of ${every}, so the rate has been cut ${["", "once", "twice", "three times"][cuts]}: ${peak} × ${gamma}${["", "", "²", "³"][cuts]} = ${say(value, 5)}.`,
            hints: ["How many cuts have there been by that epoch?", "Each one multiplies the rate."],
            check: optpy(`${q(peak)} * ${q(gamma)} ** (${at} // ${every})`),
          },
          5,
        );
      }),
  }),
  quick({
    id: "opt.lr-schedules.cosine",
    concept: "opt.lr-schedules",
    slot: "sgd-schedules",
    seconds: 60,
    make: (rng) =>
      retry(() => {
        const [top, bottom, cos] = pick(rng, SHARES);
        const total = 300 * rng.int(1, 40);
        const peak = pick(rng, [0.01, 0.02, 0.04, 0.1, 0.2, 0.4, 0.6, 0.8, 1.2]);
        const step = (total * top) / bottom;
        const value = (peak / 2) * (1 + cos);
        return offered(
          `Cosine decay runs from ${peak} to 0 over ${total} steps. What is the rate at step ${step}?`,
          value,
          [
            peak * (1 - top / bottom),
            peak * Math.abs(cos),
            (peak * top) / bottom,
            (peak / 2) * (1 - cos),
            peak / 2,
            peak * (1 + cos),
            peak / 8,
          ],
          {
            explanation: `Step ${step} is ${{ 3: top === 1 ? "a third" : "two thirds", 2: "half" }[bottom]} of the way, where the angle is ${{ 3: top === 1 ? "π/3" : "2π/3", 2: "π/2" }[bottom]} and its cosine ${say(cos)}. The rate is ${say(peak / 2)} × (1 ${cos < 0 ? "−" : "+"} ${Math.abs(cos)}) = ${say(value, 5)}.`,
            hints: [
              "What share of the way is that step, and what share of π is the angle?",
              "The rate is half the peak, times 1 plus the cosine.",
            ],
            check: optpy(`round(${peak} / 2 * (1 + math.cos(math.pi * ${step} / ${total})), 9)`),
          },
          5,
        );
      }),
  }),
  short({
    id: "opt.lr-schedules.warm-up-and-cosine",
    concept: "opt.lr-schedules",
    slot: "sgd-schedules",
    seconds: 100,
    make: (rng) =>
      retry(() => {
        const [top, bottom, cos] = pick(rng, SHARES);
        const warm = 100 * rng.int(1, 9);
        const rest = 600 * rng.int(1, 9);
        const low = pick(rng, [0.01, 0.02, 0.05, 0.1]);
        const peak = low * pick(rng, [5, 9, 10, 20]);
        const step = warm + (rest * top) / bottom;
        const value = low + ((peak - low) / 2) * (1 + cos);
        return typed(
          `A run of ${warm + rest} steps warms up over its first ${warm} steps to a peak of ${say(peak)}, then follows a cosine down to ${low} at the last step. What is the rate at step ${step}?`,
          value,
          {
            explanation: `The cosine starts at step ${warm} and lasts ${rest} steps, so step ${step} is ${{ 3: top === 1 ? "a third" : "two thirds", 2: "half" }[bottom]} of the way along it, where the cosine is ${say(cos)}. The rate is ${low} + ${say((peak - low) / 2)} × (1 ${cos < 0 ? "−" : "+"} ${Math.abs(cos)}) = ${say(value, 5)}.`,
            hints: [
              "Count the cosine from the end of the warm-up.",
              "The rate is the low, plus half the gap times 1 plus the cosine.",
            ],
            check: optpy(
              `round(${low} + (${say(peak)} - ${low}) / 2 * (1 + math.cos(math.pi * (${step} - ${warm}) / (${warm + rest} - ${warm}))), 9)`,
            ),
          },
          5,
        );
      }),
  }),
];

export const generators = generated(templates);

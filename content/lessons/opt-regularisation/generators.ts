import "server-only";
import { quick, retry, short } from "@/content/make";
import { co, nonzero, offered, optpy, pick, q, say, shifted, typed } from "@/content/optimisation";
import { generated, type Generator } from "@/engine/learn/items";

/** v moved towards 0 by t, and stopped at 0. */
const soft = (v: number, t: number) => Math.sign(v) * Math.max(Math.abs(v) - t, 0);

/** Questions on Regularisation and proximal methods, each made afresh from a seed. */
const templates: Generator[] = [
  // Ridge and lasso.
  quick({
    id: "opt.regularisation.singular-direction",
    concept: "opt.regularisation",
    slot: "rz-penalty",
    seconds: 55,
    make: (rng) =>
      retry(() => {
        const sigma = rng.int(1, 6);
        const lambda = pick(rng, [1, 2, 3, 4, 5, 6, 7, 9, 12, 16, 24, 36]);
        const keep = (sigma * sigma) / (sigma * sigma + lambda);
        const free = nonzero(rng, -9, 9) * 10;
        return offered(
          `Along a direction with singular value $\\sigma = ${sigma}$, the least-squares answer is $${free}$. What is ridge's answer along it with $\\lambda = ${lambda}$?`,
          free * keep,
          [
            free * (1 - keep),
            (free * sigma) / (sigma + lambda),
            soft(free, lambda),
            free / (1 + lambda),
            free / lambda,
            free,
          ],
          {
            explanation: `Ridge multiplies it by σ²/(σ² + λ) = ${sigma * sigma}/${sigma * sigma + lambda}, which gives ${say(free * keep)}.`,
            hints: ["The factor uses the square of σ.", "It is σ²/(σ² + λ)."],
            check: optpy(`F(${sigma}) * (F(${free}) * ${sigma}) / (F(${sigma}) ** 2 + ${lambda})`),
          },
        );
      }),
  }),
  quick({
    id: "opt.regularisation.orthonormal",
    concept: "opt.regularisation",
    slot: "rz-penalty",
    difficulty: -0.5,
    seconds: 50,
    make: (rng) =>
      retry(() => {
        const lasso = rng.next() < 0.6;
        const z = nonzero(rng, -20, 20) / 2;
        const lambda = pick(rng, [0.5, 1, 1.5, 2, 3, 4]);
        const [ridge, cut] = [z / (1 + lambda), soft(z, lambda)];
        return offered(
          `The columns of $A$ are orthonormal, and the least-squares weight is $${z}$. What is ${lasso ? "the lasso's" : "ridge's"} weight with $\\lambda = ${lambda}$?`,
          lasso ? cut : ridge,
          [lasso ? ridge : cut, z + Math.sign(z) * lambda, z - Math.sign(z) * lambda, z / lambda, z, -cut, z * lambda],
          {
            explanation: lasso
              ? cut === 0
                ? `The weight is within ${lambda} of 0, so the lasso sets it to 0.`
                : `The lasso moves the weight towards 0 by λ: from ${say(z)} to ${say(cut)}.`
              : `Ridge divides the weight by 1 + λ: ${say(z)}/${say(1 + lambda)} = ${say(ridge)}.`,
            hints: ["One penalty divides and the other subtracts.", "The lasso never carries a weight past 0."],
            check: optpy(`round(zero(lambda w: (w - (${z})) + ${lambda} * ${lasso ? "sgn(w)" : "w"}), 9) + 0`),
          },
        );
      }),
  }),
  short({
    id: "opt.regularisation.one-feature",
    concept: "opt.regularisation",
    slot: "rz-penalty",
    seconds: 110,
    make: (rng) =>
      retry(() => {
        const lasso = rng.next() < 0.5;
        const [x1, x2] = [rng.int(1, 3), rng.int(1, 3)];
        const [y1, y2] = [rng.int(-6, 12), rng.int(-6, 12)];
        const lambda = rng.int(1, 11);
        const [sxx, sxy] = [x1 * x1 + x2 * x2, x1 * y1 + x2 * y2];
        const w = lasso ? soft(sxy, lambda) / sxx : sxy / (sxx + lambda);
        if (sxy === 0 || (x1 === x2 && y1 === y2)) return null;
        return typed(
          `Fit $y = wx$ to the points $(${x1}, ${y1})$ and $(${x2}, ${y2})$ by minimising $\\frac12\\sum(wx_i - y_i)^2 + ${lasso ? `${co(lambda)}|w|` : `\\frac{${lambda}}{2}w^2`}$. What is $w$?`,
          w,
          {
            explanation: lasso
              ? w === 0
                ? `Σx² = ${sxx} and Σxy = ${say(sxy)}. At w = 0 the data tug by ${say(Math.abs(sxy))}, no more than the price ${lambda}, so w = 0.`
                : `Σx² = ${sxx} and Σxy = ${say(sxy)}. The lasso moves ${say(sxy)} towards 0 by ${lambda}, to ${say(soft(sxy, lambda))}, and w = ${say(soft(sxy, lambda))}/${sxx} = ${say(w)}.`
              : `Σx² = ${sxx} and Σxy = ${say(sxy)}, so w = ${say(sxy)}/(${sxx} + ${lambda}) = ${say(w)}.`,
            hints: lasso
              ? ["Guess the sign of w and set the slope to 0.", "If neither sign works, w is 0."]
              : ["Differentiate, and set the slope to 0.", "You need the sum of x² and the sum of xy."],
            check: optpy(
              `round(zero(lambda w: ${x1} * (${x1} * w - (${y1})) + ${x2} * (${x2} * w - (${y2})) + ${lambda} * ${lasso ? "sgn(w)" : "w"}), 9) + 0`,
            ),
          },
        );
      }),
  }),

  // Soft thresholding and proximal gradient descent.
  quick({
    id: "opt.proximal.soft-threshold",
    concept: "opt.proximal",
    slot: "rz-prox",
    difficulty: -0.5,
    seconds: 45,
    make: (rng) =>
      retry(() => {
        const t = rng.int(1, 16) / 4;
        const v = nonzero(rng, -30, 30) / 4;
        const value = soft(v, t);
        return offered(
          `$h(x) = ${t === 1 ? "" : t}|x|$. What is $\\operatorname{prox}_h(${v})$?`,
          value,
          [v - Math.sign(v) * t, v + Math.sign(v) * t, -value, v / (1 + t), v, Math.sign(v) * t],
          {
            explanation:
              value === 0
                ? `${say(v)} is no further than ${t} from 0, so the prox is exactly 0.`
                : `${say(v)} moves towards 0 by ${t}, to ${say(value)}.`,
            hints: ["Move the point towards 0 by the threshold.", "It stops at 0 if it gets there."],
            check: optpy(`round(zero(lambda x: x - (${v}) + ${t} * sgn(x)), 9) + 0`),
          },
        );
      }),
  }),
  quick({
    id: "opt.proximal.from-a-gradient",
    concept: "opt.proximal",
    slot: "rz-prox",
    seconds: 65,
    make: (rng) =>
      retry(() => {
        const eta = pick(rng, [0.1, 0.2, 0.25, 0.5]);
        const lambda = rng.int(1, 8);
        const w = rng.int(-6, 6) / 2;
        const g = nonzero(rng, -12, 12);
        const moved = w - eta * g;
        const value = soft(moved, eta * lambda);
        if (moved === 0) return null;
        return offered(
          `A weight of a lasso problem is $${w}$, and the squared-error part has slope $${g}$ there. With $\\eta = ${eta}$ and $\\lambda = ${lambda}$, what is the weight after one step of ISTA?`,
          value,
          [
            moved,
            soft(moved, lambda),
            soft(w, eta * lambda) - eta * g,
            moved - eta * lambda,
            moved + eta * lambda,
            moved / (1 + eta * lambda),
            -value,
          ],
          {
            explanation: `Descent moves it to ${say(moved)}, and the threshold is ${eta} × ${lambda} = ${say(eta * lambda)}. ${value === 0 ? "The point is no further than that from 0, so the weight becomes 0." : `So it becomes ${say(value)}.`}`,
            hints: ["Take the step of descent first.", "Then soft-threshold by η times λ."],
            check: optpy(
              `round(zero(lambda x: x - float(${q(w)} - ${q(eta)} * (${g})) + float(${q(eta)} * ${lambda}) * sgn(x)), 9) + 0`,
            ),
          },
        );
      }),
  }),
  short({
    id: "opt.proximal.ista-step",
    concept: "opt.proximal",
    slot: "rz-prox",
    seconds: 105,
    make: (rng) =>
      retry(() => {
        const a = rng.int(1, 4);
        const p = nonzero(rng, -8, 8);
        const lambda = rng.int(1, 9);
        const eta = pick(rng, [0.05, 0.1, 0.2, 0.25]);
        const w = rng.int(-5, 5);
        if (2 * a * eta > 1 || w === p) return null;
        const g = 2 * a * (w - p);
        const moved = w - eta * g;
        const value = soft(moved, eta * lambda);
        return typed(
          `Minimise $${co(a)}${shifted("w", p)}^2 + ${co(lambda)}|w|$ by ISTA with $\\eta = ${eta}$. Where does one step from $w = ${w}$ go?`,
          value,
          {
            explanation: `The smooth part has slope ${say(g)} at ${say(w)}, so descent goes to ${say(moved)}. The threshold is ${eta} × ${lambda} = ${say(eta * lambda)}, which ${value === 0 ? "takes it to 0" : `gives ${say(value)}`}.`,
            hints: ["Differentiate the squared part only, and take a step.", "Soft-threshold the result by η times λ."],
            check: optpy(
              `round(zero(lambda x: x - float(gd(lambda w: ${a} * (w - (${p})) ** 2, [${w}], "${eta}")[0]) + float(${q(eta)} * ${lambda}) * sgn(x)), 9) + 0`,
            ),
          },
        );
      }),
  }),
];

export const generators = generated(templates);

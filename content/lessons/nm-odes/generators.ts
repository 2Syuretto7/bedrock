import "server-only";
import { nmpy, offered, opt, pick, say, typed } from "@/content/numerical";
import { quick, retry, short } from "@/content/make";
import { generated, type Generator } from "@/engine/learn/items";
import type { Rng } from "@/engine/review/random";

/** Whether x is a short decimal, of at most `places` places. */
const tidy = (x: number, places = 4) => Math.abs(Number(x.toFixed(places)) - x) < 1e-12;

/** A number as it stands after a sign, in brackets when it is negative. */
const inside = (v: number) => (v < 0 ? `(${say(v)})` : say(v));
/** A number without the noise of fp64: four places, or four digits for one below 0.01. */
const num = (v: number) => (Math.abs(v) < 0.01 ? Number(v.toPrecision(4)) : Number(opt(v)));

/** A slope at + by + c with small whole numbers: how it is written, its value, and the same in Python. */
function slope(rng: Rng) {
  const a = pick(rng, [0, 1, 1, 2, 3, -1]);
  const b = pick(rng, [1, 1, 2, -1, -2]);
  const c = pick(rng, [0, 0, 1, 2, -3]);
  const part = (k: number, x: string) =>
    k === 0 ? "" : `${k < 0 ? " - " : " + "}${Math.abs(k) === 1 && x ? "" : Math.abs(k)}${x}`;
  const text = `${part(a, "t")}${part(b, "y")}${part(c, "")}`.replace(/^ \+ /, "").replace(/^ - /, "-");
  return { text, f: (t: number, y: number) => a * t + b * y + c, python: `lambda t, y: ${a} * t + ${b} * y + ${c}` };
}

/** Questions on Differential equations, each made afresh from a seed. */
const templates: Generator[] = [
  // Euler's method.
  quick({
    id: "nm.euler-method.step",
    concept: "nm.euler-method",
    slot: "od-euler",
    seconds: 55,
    make: (rng) =>
      retry(() => {
        const s = slope(rng);
        const [t, y] = [rng.int(0, 4), rng.int(-4, 6)];
        const h = pick(rng, [0.1, 0.2, 0.5]);
        const k = s.f(t, y);
        const value = y + h * k;
        if (k === 0 || y === 0) return null;
        return offered(
          `$y' = ${s.text}$ and $y(${t}) = ${y}$. What does one Euler step of $h = ${h}$ give for $y(${num(t + h)})$?`,
          num(value),
          [num(y - h * k), num(y + k), num(h * k), num(y + h * s.f(t + h, y)), num(value + h)],
          {
            explanation: `The slope at the start is ${say(k)}, and ${say(y)} + ${h} × ${inside(k)} = ${say(num(value))}.`,
            hints: ["Work out the slope at the point you start from.", "Go along it for a time of h."],
            check: nmpy(`euler(${s.python}, ${t}, ${y}, F("${h}"))`),
          },
        );
      }),
  }),
  quick({
    id: "nm.euler-method.error",
    concept: "nm.euler-method",
    slot: "od-euler",
    seconds: 50,
    make: (rng) =>
      retry(() => {
        const m = pick(rng, [2, 4, 5, 10]);
        const small = pick(rng, [0.001, 0.002, 0.003, 0.004, 0.005, 0.01, 0.02]);
        const n = pick(rng, [20, 25, 40, 50, 100, 200]);
        const down = rng.next() < 0.7;
        const [from, to] = down ? [small * m, small] : [small, small * m];
        return offered(
          `Euler's method covers a fixed time in ${down ? n : n * m} steps and ends with an error of ${num(from)}. About what is the error with ${down ? n * m : n} steps?`,
          num(to),
          down
            ? [num(from / (m * m)), num(from * m), num(from / (2 * m)), num(from)]
            : [num(from * m * m), num(from / m), num(from * 2 * m), num(from)],
          {
            explanation: `The steps are ${m === 2 ? (down ? "half as long" : "twice as long") : `${m} times ${down ? "shorter" : "longer"}`}, and the error at the end is proportional to the step: ${num(from)} ${down ? "/" : "×"} ${m} = ${num(to)}.`,
            hints: ["How does the length of a step change?", "The error at the end is proportional to it."],
            check: nmpy(`F("${num(from)}") * F(${down ? n : n * m}, ${down ? n * m : n})`),
          },
        );
      }),
  }),
  short({
    id: "nm.euler-method.two",
    concept: "nm.euler-method",
    slot: "od-euler",
    seconds: 95,
    make: (rng) =>
      retry(() => {
        const s = slope(rng);
        const [t, y] = [rng.int(0, 2), rng.int(-3, 5)];
        const h = pick(rng, [0.1, 0.2, 0.5, 1]);
        const y1 = y + h * s.f(t, y);
        const y2 = y1 + h * s.f(t + h, y1);
        if (y1 === y || !tidy(y2) || y2 === y1) return null;
        return typed(
          `$y' = ${s.text}$ and $y(${t}) = ${y}$. What do two Euler steps of $h = ${h}$ give for $y(${num(t + 2 * h)})$?`,
          num(y2),
          {
            explanation: `The first slope is ${say(num(s.f(t, y)))}, which leads to ${say(num(y1))} at t = ${num(t + h)}. The slope there is ${say(num(s.f(t + h, y1)))}, which leads to ${say(num(y2))}.`,
            hints: [
              "Take the first step and write down the new t and the new y.",
              "Work out the slope again at that point.",
            ],
            check: nmpy(`euler(${s.python}, ${t}, ${y}, F("${h}"), 2)`),
          },
        );
      }),
  }),

  // Runge–Kutta methods.
  quick({
    id: "nm.runge-kutta.factor",
    concept: "nm.runge-kutta",
    slot: "od-rk",
    seconds: 50,
    make: (rng) =>
      retry(() => {
        const p = rng.int(2, 5);
        const m = pick(rng, [2, 3, 4, 5, 10]);
        const value = m ** p;
        if (value > 100000) return null;
        const named =
          p === 2
            ? pick(rng, ["The midpoint method", "Heun's method"])
            : p === 4
              ? "The classical Runge–Kutta method"
              : "";
        const who = named && rng.next() < 0.6 ? `${named} is used` : `A method of order ${p} is used`;
        return offered(
          `${who}. You make the step ${m} times shorter. About how many times smaller is the error at the end?`,
          value,
          [m * p, m, m ** (p + 1), m ** (p - 1), 2 ** p],
          {
            explanation: `${named && who.startsWith(named) ? `It has order ${p}. ` : ""}The error goes with the step to the power ${p}, and ${m}${"⁰¹²³⁴⁵"[p]} = ${value}.`,
            hints: ["What is the order of the method?", "The error goes with the step to the power of the order."],
            check: nmpy(`F(${m}) ** ${p}`),
          },
        );
      }),
  }),
  quick({
    id: "nm.runge-kutta.order",
    concept: "nm.runge-kutta",
    slot: "od-rk",
    seconds: 60,
    make: (rng) =>
      retry(() => {
        const p = rng.int(1, 5);
        const small = pick(rng, [1, 2, 3, 4, 5, 6]) * pick(rng, [0.0001, 0.001]);
        const n = pick(rng, [10, 20, 25, 40, 50, 100]);
        const large = small * 2 ** p;
        return offered(
          `With ${n} steps a method ends with an error of ${num(large)}, and with ${2 * n} steps with one of ${num(small)}. What is its order?`,
          p,
          [2 ** p, p + 1, p - 1 || 6, p + 2],
          {
            explanation:
              p === 1
                ? "Half the step gives half the error, so the error goes with h itself: order 1."
                : `Half the step makes the error ${2 ** p} times smaller, and ${2 ** p} is 2 to the power ${p}.`,
            hints: ["Divide the first error by the second.", "Which power of 2 is it?"],
            check: nmpy(`round(math.log2(F("${num(large)}") / F("${num(small)}")))`),
          },
        );
      }),
  }),
  short({
    id: "nm.runge-kutta.step",
    concept: "nm.runge-kutta",
    slot: "od-rk",
    seconds: 110,
    make: (rng) =>
      retry(() => {
        const s = slope(rng);
        const [t, y] = [rng.int(0, 2), rng.int(-3, 5)];
        const h = pick(rng, [0.2, 0.4, 0.5, 1, 2]);
        const heun = rng.next() < 0.5;
        const k1 = s.f(t, y);
        const far = heun ? h : h / 2;
        const at = y + far * k1;
        const k2 = s.f(t + far, at);
        const value = heun ? y + (h / 2) * (k1 + k2) : y + h * k2;
        if (k1 === 0 || k1 === k2 || !tidy(value, 3)) return null;
        return typed(
          `$y' = ${s.text}$ and $y(${t}) = ${y}$. What does one step of ${heun ? "Heun's method" : "the midpoint method"} with $h = ${h}$ give for $y(${num(t + h)})$?`,
          num(value),
          {
            explanation: `k₁ = ${say(num(k1))} leads to ${say(num(at))} at t = ${num(t + far)}, where k₂ = ${say(num(k2))}. ${
              heun
                ? `The average slope is ${say(num((k1 + k2) / 2))}, and ${say(y)} + ${h} × ${inside(num((k1 + k2) / 2))} = ${say(num(value))}.`
                : `So y = ${say(y)} + ${h} × ${inside(num(k2))} = ${say(num(value))}.`
            }`,
            hints: heun
              ? [
                  "Go to the end with k₁ and work out the slope there.",
                  "Step from the start with the average of the two.",
                ]
              : [
                  "Take half an Euler step and work out the slope there.",
                  "Then take the whole step from the start with that slope.",
                ],
            check: nmpy(`${heun ? "heun" : "rk2"}(${s.python}, ${t}, ${y}, F("${h}"))`),
          },
        );
      }),
  }),

  // Adaptive steps.
  quick({
    id: "nm.adaptive-steps.estimate",
    concept: "nm.adaptive-steps",
    slot: "od-adaptive",
    seconds: 55,
    make: (rng) =>
      retry(() => {
        const h = pick(rng, [0.1, 0.2, 0.4, 0.5]);
        const k1 = rng.int(-30, 30) / 10;
        const gap = pick(rng, [0.02, 0.04, 0.05, 0.1, 0.2, 0.3, 0.4]) * (rng.next() < 0.5 ? -1 : 1);
        const k2 = num(k1 + gap);
        const value = num((h / 2) * Math.abs(gap));
        if (k1 === 0 || k2 === 0) return null;
        return offered(
          `A step of $h = ${h}$ has $k_1 = ${k1}$ at its start and $k_2 = ${k2}$ at its end. By how much do Euler's and Heun's answers differ, in size?`,
          value,
          [
            num(h * Math.abs(gap)),
            num(Math.abs(gap)),
            num((h / 2) * Math.abs(k1 + k2)),
            num(value * h),
            num(Math.abs(gap) / 2),
          ],
          {
            explanation: `Euler steps with k₁ and Heun with the average, so they differ by h/2 × |k₂ − k₁| = ${num(h / 2)} × ${num(Math.abs(gap))} = ${value}.`,
            hints: ["Euler uses k₁. What does Heun use?", "Subtract one from the other."],
            check: nmpy(`abs(F("${h}") * F("${k1}") - F("${h}") * (F("${k1}") + F("${k2}")) / 2)`),
          },
        );
      }),
  }),
  quick({
    id: "nm.adaptive-steps.factor",
    concept: "nm.adaptive-steps",
    slot: "od-adaptive",
    seconds: 65,
    make: (rng) =>
      retry(() => {
        const power = pick(rng, [2, 2, 3, 4, 5]);
        const m = pick(rng, power === 2 ? [2, 3, 4, 5] : power === 3 ? [2, 3, 4] : [2, 3]);
        const ratio = m ** power;
        const over = rng.next() < 0.6;
        const h = pick(rng, [0.12, 0.24, 0.3, 0.6, 0.9, 1.2, 0.06]);
        const value = over ? h / m : h * m;
        if (!tidy(value)) return null;
        return offered(
          `The error of one step goes with $h^${power}$. A step of ${h} has an estimate ${ratio} times ${over ? "larger" : "smaller"} than the tolerance. How long should the next one be, leaving out the margin of 0.9?`,
          num(value),
          (over ? [h / ratio, h * m, h / power, h / (2 * m)] : [h * ratio, h / m, h * power, h * 2 * m]).map(num),
          {
            explanation: `A step ${m === 2 ? (over ? "half as long" : "twice as long") : `${m} times ${over ? "shorter" : "longer"}`} changes the error by a factor of ${m}${"⁰¹²³⁴⁵"[power]} = ${ratio}, so it should be ${h} ${over ? "/" : "×"} ${m} = ${num(value)}.`,
            hints: [`Which factor on h changes h${"⁰¹²³⁴⁵"[power]} by ${ratio}?`],
            check: nmpy(`F("${h}") ${over ? "/" : "*"} next(k for k in range(1, 99) if k ** ${power} == ${ratio})`),
          },
        );
      }),
  }),
  short({
    id: "nm.adaptive-steps.next",
    concept: "nm.adaptive-steps",
    slot: "od-adaptive",
    seconds: 95,
    make: (rng) =>
      retry(() => {
        const [root, over] = [pick(rng, [2, 3, 4, 5]), rng.next() < 0.65];
        const tol = pick(rng, [0.0001, 0.0002, 0.0005, 0.001, 0.002]);
        const err = num(over ? tol * root * root : tol / (root * root));
        const h = pick(rng, [0.02, 0.04, 0.05, 0.1, 0.2, 0.3, 0.4, 0.5]);
        const value = 0.9 * h * (over ? 1 / root : root);
        if (!tidy(value) || !tidy(err, 6) || value > 2) return null;
        return typed(
          `A solver with Euler and Heun tries a step of $h = ${h}$. The estimate of its error is ${say(err)} and the tolerance ${tol}. How long is the next try, with the margin of 0.9?`,
          num(value),
          {
            explanation: `The error of a step goes with h², so the factor is the root of ${tol} / ${say(err)}, which is ${over ? `1/${root}` : root}. The next step is 0.9 × ${h} ${over ? "/" : "×"} ${root} = ${num(value)}.`,
            hints: ["Euler has order 1, so take the root of tol / err.", "Then multiply by the old step and by 0.9."],
            check: nmpy(`round(0.9 * ${h} * math.sqrt(${tol} / ${err}), 9)`),
          },
        );
      }),
  }),

  // Stiffness.
  quick({
    id: "nm.stiffness.limit",
    concept: "nm.stiffness",
    slot: "od-stiff",
    seconds: 50,
    make: (rng) =>
      retry(() => {
        const rate = pick(rng, [4, 5, 8, 10, 16, 20, 25, 40, 50, 80, 100, 125, 200, 250, 400, 500, 1000]);
        const system = rng.next() < 0.6;
        const slowest = pick(rng, [0.1, 0.2, 0.5, 1]);
        const middle = pick(rng, [2, 3, 4, 10, 20]);
        if (system && middle >= rate) return null;
        const list = rng.shuffle([slowest, middle, rate]);
        const loss = rng.next() < 0.5;
        const value = num(2 / rate);
        return offered(
          system
            ? loss
              ? `The Hessian of a quadratic loss has eigenvalues ${list[0]}, ${list[1]} and ${list[2]}. Which learning rate must gradient descent stay below?`
              : `The parts of a system die out at the rates ${list[0]}, ${list[1]} and ${list[2]}. Which step must Euler's method stay below to be stable?`
            : `Euler's method is used on $y' = -${rate}y$. Which step must it stay below, or it does not tend to 0?`,
          value,
          [
            num(1 / rate),
            ...(system ? [num(2 / slowest), num(2 / middle)] : [rate / 2, num(4 / rate)]),
            num(20 / rate),
          ],
          {
            explanation:
              `${system ? "The fastest part sets the limit. It" : "A step"} is multiplied by 1 − ${rate}h, whose size is below 1 only for h < 2/${rate} = ${say(value)}.`.replace(
                "A step is multiplied",
                "In one step y is multiplied",
              ),
            hints: [
              system ? "Which part blows up first?" : "By what does one step multiply y?",
              "The factor must be below 1 in size.",
            ],
            check: nmpy(`F(2, ${rate})`),
          },
        );
      }),
  }),
  quick({
    id: "nm.stiffness.factor",
    concept: "nm.stiffness",
    slot: "od-stiff",
    seconds: 60,
    make: (rng) =>
      retry(() => {
        const rate = pick(rng, [2, 3, 4, 5, 6, 8, 10, 15, 20, 30, 40, 50, 90]);
        const h = pick(rng, [0.05, 0.1, 0.2, 0.25, 0.5, 1]);
        const z = num(rate * h);
        const implicit = rng.next() < 0.6;
        const value = implicit ? 1 / (1 + z) : 1 - z;
        if (!tidy(value) || value === 0 || z === 1) return null;
        const others = [num(1 - z), num(1 / (1 + z)), num(1 + z), num(1 / z), num(-z), num(1 - 1 / z)];
        return offered(
          `By what does one step of ${implicit ? "implicit Euler" : "Euler's method"} with $h = ${h}$ multiply $y$ when $y' = -${rate}y$?`,
          num(value),
          others,
          {
            explanation: implicit
              ? `The new value z satisfies z = y − ${z}z, so y is divided by ${num(1 + z)}, which is multiplying by ${num(value)}.`
              : `The new value is y − ${h} × ${rate}y = ${say(num(value))}y.${Math.abs(value) > 1 ? " Its size grows, so this step is too long." : ""}`,
            hints: [
              implicit
                ? "Write z for the new value, and put z into the slope."
                : "The slope at the start is used for the whole step.",
            ],
            check: nmpy(`${implicit ? "ieuler" : "euler"}(lambda t, y: -${rate} * y, 0, 1, F("${h}"))`),
          },
        );
      }),
  }),
  short({
    id: "nm.stiffness.implicit",
    concept: "nm.stiffness",
    slot: "od-stiff",
    seconds: 100,
    make: (rng) =>
      retry(() => {
        const rate = pick(rng, [2, 3, 4, 6, 8, 10, 20, 30, 40]);
        const h = pick(rng, [0.1, 0.2, 0.25, 0.5, 1]);
        const z = num(rate * h);
        const c = rng.int(-4, 6);
        const y = rng.int(-6, 12);
        const value = (y + z * c) / (1 + z);
        if (y === c || c === 0 || !tidy(value, 3)) return null;
        return typed(
          `$y' = -${rate}(y ${c < 0 ? "+" : "-"} ${Math.abs(c)})$ and $y(0) = ${y}$. What does one step of implicit Euler with $h = ${h}$ give?`,
          num(value),
          {
            explanation: `The new value z satisfies z = ${say(y)} − ${z === 1 ? "" : z}(z ${c < 0 ? "+" : "−"} ${Math.abs(c)}), so ${num(1 + z)}z = ${say(num(y + z * c))} and z = ${say(num(value))}.`,
            hints: ["Write z for the new value and put it into the slope.", "Solve the equation for z."],
            check: nmpy(`ieuler(lambda t, y: -${rate} * (y - ${inside(c).replace("−", "-")}), 0, ${y}, F("${h}"))`),
          },
        );
      }),
  }),
];

export const generators = generated(templates);

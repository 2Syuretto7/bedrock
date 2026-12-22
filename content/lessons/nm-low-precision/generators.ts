import "server-only";
import { BF16, FP16, largest, nmpy, offered, opt, pick, store, sup, typed } from "@/content/numerical";
import { quick, retry, short } from "@/content/make";
import { generated, type Generator } from "@/engine/learn/items";

const SHORT = [
  { name: "fp16", py: "5, 10", ...FP16 },
  { name: "bf16", py: "8, 7", ...BF16 },
] as const;

/** Questions on Low precision, each made afresh from a seed. */
const templates: Generator[] = [
  // The formats.
  quick({
    id: "nm.formats.gap",
    concept: "nm.formats",
    slot: "lp-formats",
    seconds: 55,
    make: (rng) =>
      retry(() => {
        const f = pick(rng, SHORT);
        const e = f.name === "fp16" ? rng.int(6, 15) : rng.int(3, 15);
        const gap = 2 ** (e - f.fb);
        const x = 2 ** e + rng.int(1, 2 ** Math.min(e, 9) - 1);
        if (Number(gap.toFixed(4)) !== gap) return null;
        return offered(
          `${f.name} has ${f.fb} bits of fraction. How far apart are neighbouring ${f.name} numbers near ${x.toLocaleString("en-US")}?`,
          gap,
          [gap * 2, gap / 2, gap * 8, 1, 2 ** (e - (f.name === "fp16" ? 7 : 10))].map((v) => Number(opt(v))),
          {
            explanation: `${x.toLocaleString("en-US")} lies between 2${sup(e)} and 2${sup(e + 1)}, so the gap is 2${sup(e)} × 2${sup(-f.fb)} = ${opt(gap)}.`,
            hints: ["Which two powers of 2 is the number between?", `Multiply the lower one by 2${sup(-f.fb)}.`],
            check: nmpy(
              `min(F(2) ** k for k in range(-9, 16) if keep(${2 ** e} + F(2) ** k, ${f.py}) == ${2 ** e} + F(2) ** k)`,
            ),
          },
        );
      }),
  }),
  quick({
    id: "nm.formats.memory",
    concept: "nm.formats",
    slot: "lp-formats",
    seconds: 50,
    make: (rng) => {
      const [name, bits] = pick(rng, [
        ["fp32", 32],
        ["fp16", 16],
        ["bf16", 16],
        ["fp8", 8],
        ["a 4-bit format", 4],
      ] as const);
      const billions = rng.int(1, 90) * pick(rng, [1, 2, 10]);
      const value = (billions * bits) / 8;
      return offered(
        `A model has ${billions} billion weights, stored in ${name}. How many gigabytes do they take? One gigabyte is a billion bytes.`,
        value,
        [value * 2, value / 2, value * 8, value * 4, value / 4],
        {
          explanation: `Each weight takes ${bits} bits, which is ${bits / 8 === 0.5 ? "half a byte" : bits === 8 ? "one byte" : `${bits / 8} bytes`}. So it is ${billions} × ${bits / 8} = ${opt(value)}.`,
          hints: ["How many bytes does each weight take?", "A byte is 8 bits."],
          check: nmpy(`F(${billions} * ${bits}, 8)`),
        },
      )!;
    },
  }),
  short({
    id: "nm.formats.store",
    concept: "nm.formats",
    slot: "lp-formats",
    seconds: 90,
    make: (rng) =>
      retry(() => {
        const f = pick(rng, SHORT);
        const e = f.name === "fp16" ? rng.int(12, 15) : rng.int(9, 15);
        const gap = 2 ** (e - f.fb);
        const x = rng.int(2 ** e, 2 ** (e + 1) - 1);
        const over = x % gap;
        if (over === 0 || over * 2 === gap || x > largest(f)) return null;
        const value = store(x, f);
        const below = x - over;
        return typed(
          `${f.name} has ${f.fb} bits of fraction. What does it store for the number ${x.toLocaleString("en-US")}?`,
          value,
          {
            explanation: `Between 2${sup(e)} and 2${sup(e + 1)} the gap is ${gap}. The neighbours are ${below} and ${below + gap}, and ${value} is nearer.`,
            hints: ["Find the gap between neighbours just there.", "Which multiples of it lie on either side?"],
            check: nmpy(`keep(${x}, ${f.py})`),
          },
        );
      }),
  }),

  // Mixed precision.
  quick({
    id: "nm.mixed-precision.absorbed",
    concept: "nm.mixed-precision",
    slot: "lp-mixed",
    seconds: 60,
    make: (rng) =>
      retry(() => {
        const f = pick(rng, SHORT);
        const e = f.name === "fp16" ? rng.int(4, 8) : rng.int(1, 6);
        const gap = 2 ** (e - f.fb);
        const weight = 2 ** e + gap * rng.int(0, 60);
        const part = pick(rng, [0.1, 0.2, 0.3, 0.4, 0.6, 0.7, 0.8, 1.3, 1.7]);
        const update = Number((gap * part).toPrecision(2));
        const value = store(weight + update, f);
        const [w, g] = [opt(weight, 6), opt(gap, 6)];
        if (Number(w) !== weight || Number(g) !== gap || Number(opt(value, 6)) !== value) return null;
        return offered(
          `Near ${w}, neighbouring ${f.name} numbers are ${g} apart. A weight of ${w}, kept in ${f.name}, gets an update of ${opt(update, 6)}. What is stored?`,
          value,
          [weight, weight + gap, weight + update, weight + 2 * gap, weight - gap].map((v) => Number(opt(v, 6))),
          {
            explanation: `${opt(weight + update, 6)} is ${value === weight ? `less than half a gap above ${w}, so the update is absorbed` : `nearest to ${opt(value, 6)}`}.`,
            hints: ["Work out the exact sum.", "Compare the update with half a gap."],
            check: nmpy(`keep(F("${w}") + F("${opt(update, 6)}"), ${f.py})`),
          },
          6,
        );
      }),
  }),
  quick({
    id: "nm.mixed-precision.chance",
    concept: "nm.mixed-precision",
    slot: "lp-mixed",
    seconds: 55,
    make: (rng) =>
      retry(() => {
        const gap = pick(rng, [0.1, 0.2, 0.5, 1, 2, 4]);
        const steps = rng.int(1, 30);
        const tenths = rng.int(1, 9);
        const low = Number((gap * steps).toFixed(4));
        const x = Number((low + (gap * tenths) / 10).toFixed(4));
        const up = rng.next() < 0.6;
        const value = up ? tenths / 10 : (10 - tenths) / 10;
        const high = Number((low + gap).toFixed(4));
        return offered(
          `A format has the neighbours ${low} and ${high}. Stochastic rounding is applied to ${x}. With what probability does it give ${up ? high : low}?`,
          value,
          [Number((1 - value).toFixed(1)), 0.5, up === tenths > 5 ? 1 : 0, Number((value / 2).toFixed(2)), 0.25],
          {
            explanation: `It rounds up with probability (${x} − ${low}) / ${gap} = ${tenths / 10}${up ? "" : `, and down with probability ${value}`}.`,
            hints: ["How far along the gap is the number, as a fraction?", "The nearer neighbour is the likelier one."],
            check: nmpy(`${up ? "" : "1 - "}(F("${x}") - F("${low}")) / F("${gap}")`),
          },
        );
      }),
  }),
  short({
    id: "nm.mixed-precision.drift",
    concept: "nm.mixed-precision",
    slot: "lp-mixed",
    seconds: 95,
    make: (rng) =>
      retry(() => {
        const f = pick(rng, SHORT);
        const e = f.name === "fp16" ? rng.int(3, 7) : rng.int(0, 4);
        const gap = 2 ** (e - f.fb);
        const update = pick(rng, [0.001, 0.002, 0.003, 0.004, 0.005, 0.01, 0.02]);
        if (update > gap * 0.45 || update < gap * 0.05) return null;
        const steps = rng.int(2, 30) * 100;
        const lost = Number((update * steps).toFixed(4));
        return typed(
          `Just above ${2 ** e}, neighbouring ${f.name} numbers are $2^{${e - f.fb}}$ apart. A weight of ${2 ** e}, kept in ${f.name}, gets an update of ${update} at each of ${steps.toLocaleString("en-US")} steps. How far is it at the end from where exact arithmetic would have put it?`,
          lost,
          {
            explanation: `Half a gap is ${opt(gap / 2, 6)}, which is more than ${update}, so every update is absorbed. What is lost is ${steps} × ${update} = ${opt(lost)}.`,
            hints: ["Does one update change what is stored?", "Then add up everything that was lost."],
            check: nmpy(
              `${2 ** e} + ${steps} * F("${update}") - __import__("functools").reduce(lambda w, _: keep(w + F("${update}"), ${f.py}), range(${steps}), F(${2 ** e}))`,
            ),
          },
        );
      }),
  }),

  // Loss scaling.
  quick({
    id: "nm.loss-scaling.undo",
    concept: "nm.loss-scaling",
    slot: "lp-scaling",
    seconds: 55,
    make: (rng) =>
      retry(() => {
        const scale = 2 ** rng.int(4, 10);
        const gradient = pick(rng, [0.001, 0.002, 0.0005, 0.003, 0.025, 0.0125, 0.005]);
        const stored = Number((gradient * scale).toFixed(6));
        const forwards = rng.next() < 0.35;
        const [asked, value] = forwards
          ? [
              `A gradient is really ${gradient}, and the loss scale is ${scale}. What does the backward pass store for it?`,
              stored,
            ]
          : [
              `The loss scale is ${scale}, and a gradient comes out of the backward pass as ${stored}. What is the true gradient?`,
              gradient,
            ];
        return offered(
          `${asked}`,
          value,
          forwards
            ? [Number((gradient / scale).toFixed(9)), gradient, scale + gradient, Number((stored * 2).toFixed(6))]
            : [
                Number((stored * scale).toFixed(4)),
                stored,
                Number((gradient * 10).toFixed(6)),
                Number((gradient * 2).toFixed(6)),
              ],
          {
            explanation: forwards
              ? `Scaling the loss multiplies every gradient by ${scale}: ${gradient} × ${scale} = ${stored}.`
              : `Every gradient is ${scale} times too large, so divide: ${stored} / ${scale} = ${opt(gradient, 6)}.`,
            hints: ["Scaling the loss multiplies every gradient by the scale."],
            check: nmpy(forwards ? `F("${gradient}") * ${scale}` : `F("${stored}") / ${scale}`),
          },
          6,
        );
      }),
  }),
  quick({
    id: "nm.loss-scaling.lift",
    concept: "nm.loss-scaling",
    slot: "lp-scaling",
    seconds: 60,
    make: (rng) =>
      retry(() => {
        const a = rng.int(17, 38);
        const [low, what] = pick(rng, [
          [
            14,
            "The smallest normal fp16 number is $2^{-14}$. Which $k$ is the smallest that makes these gradients normal?",
          ],
          [24, "The smallest positive fp16 number is $2^{-24}$. Which $k$ is the smallest that brings them up to it?"],
        ] as const);
        if (a <= low) return null;
        return offered(
          `A layer's gradients are $2^{-${a}}$, and the loss is scaled by $2^k$. ${what}`,
          a - low,
          [a, low, a + low, a - low + 1, a - (low === 14 ? 24 : 14)].filter((v) => v > 0),
          {
            explanation: `2ᵏ × 2${sup(-a)} must reach 2${sup(-low)}, so k = ${a} − ${low} = ${a - low}.`,
            hints: ["Multiplying by 2ᵏ adds k to the power."],
            check: nmpy(`next(k for k in range(99) if F(2) ** (k - ${a}) >= F(1, 2 ** ${low}))`),
          },
        );
      }),
  }),
  short({
    id: "nm.loss-scaling.ceiling",
    concept: "nm.loss-scaling",
    slot: "lp-scaling",
    seconds: 95,
    make: (rng) =>
      retry(() => {
        const size = pick(rng, [0.3, 0.7, 1.2, 1.5, 2.5, 3, 5, 6, 7, 9, 11, 12, 20, 25, 40, 50, 90, 100, 150, 300]);
        const limit = pick(rng, [
          ["fp16", 65504],
          ["fp8 E5M2", 57344],
        ] as const);
        const k = Math.floor(Math.log2(limit[1] / size));
        return typed(
          `The largest gradient in a model is ${size}, and ${limit[0]} overflows beyond ${limit[1].toLocaleString("en-US")}. What is the largest $k$ for which a loss scale of $2^k$ overflows nothing?`,
          k,
          {
            explanation: `${size} × 2${sup(k)} = ${opt(size * 2 ** k)} fits, and ${size} × 2${sup(k + 1)} = ${opt(size * 2 ** (k + 1))} does not.`,
            hints: [
              `Divide ${limit[1].toLocaleString("en-US")} by ${size}.`,
              "What is the largest power of 2 that is not more than that?",
            ],
            check: nmpy(`max(k for k in range(40) if F("${size}") * 2 ** k <= ${limit[1]})`),
          },
        );
      }),
  }),
];

export const generators = generated(templates);

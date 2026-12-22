import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "nm-low-precision",
  title: "Low precision",
  dek: "Halve the bits and a chip moves twice as many numbers a second, so models are trained in 16 bits and served in 8. With three significant digits, a small update vanishes and a small gradient becomes 0. Meet the formats, and the two tricks that make training in them work.",
  minutes: 50,
  teaches: [
    {
      id: "nm.formats",
      title: "fp32, fp16, bf16 and fp8: range against precision",
    },
    {
      id: "nm.mixed-precision",
      title: "Mixed precision: compute in 16 bits, and keep the weights in 32",
    },
    {
      id: "nm.loss-scaling",
      title: "Loss scaling: keeping small gradients above underflow",
    },
  ],
  requires: ["nm.ieee754", "nm.special-values", "nm.rounding", "nm.summation", "mv.backpropagation", "prob.variance"],
  revisits: [
    "opt.adam",
    "opt.sgd",
    "mv.chain-rule-practice",
    "nm.compensated-summation",
    "nm.log-sum-exp",
    "info.perplexity",
  ],
  links: [
    {
      type: "applies",
      from: "nm.summation",
      to: "nm.mixed-precision",
      note: "A weight is a long sum of small updates, so it needs the wide format, just as a running total does.",
    },
    {
      type: "applies",
      from: "nm.special-values",
      to: "nm.loss-scaling",
      note: "An infinity among the gradients is the signal that the scale is too large, and the scaler listens for it at every step.",
    },
  ],
  tries: [
    {
      id: "lp-try-updates",
      fileName: "updates.py",
      code: 'import random\nimport struct\n\n\ndef fp16(x):\n    return struct.unpack("<e", struct.pack("<e", x))[0]\n\n\ndef fp32(x):\n    return struct.unpack("<f", struct.pack("<f", x))[0]\n\n\ndef up_or_down(x, gap, rng):\n    # Stochastic rounding to a multiple of gap.\n    below = x // gap * gap\n    return below + gap if rng.random() < (x - below) / gap else below\n\n\nrng = random.Random(1)\nupdate = 0.0002\nin16 = in32 = by_chance = 1.0\nfor step in range(1, 5001):\n    in16 = fp16(in16 + update)\n    in32 = fp32(in32 + update)\n    by_chance = up_or_down(by_chance + update, 2**-10, rng)\n    if step % 1000 == 0:\n        print(step, " fp16", in16, "  fp32", round(in32, 4), "  fp16 by chance", round(by_chance, 4))\n',
    },
  ],
});

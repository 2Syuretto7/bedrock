import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "nm-conditioning",
  title: "Conditioning and stability",
  dek: "When an answer comes out wrong, either the question was hard or the method was bad, and the cures are quite different. Measure how much a question magnifies the errors in its data, do it again for a whole matrix, and learn to tell which of the two is to blame.",
  minutes: 50,
  teaches: [
    {
      id: "nm.condition-number",
      title: "The condition number of a problem: how much it magnifies a relative error",
    },
    {
      id: "nm.matrix-condition",
      title: "The condition number of a matrix, and the digits a linear system loses",
    },
    {
      id: "nm.stability",
      title: "Stable and unstable algorithms: backward error",
    },
  ],
  requires: [
    "nm.rounding",
    "nm.cancellation",
    "nm.stable-formulas",
    "calc.linear-approximation",
    "la2.svd",
    "la2.svd-geometry",
    "la.linear-systems",
  ],
  revisits: ["mv.conditioning", "la.determinant", "calc.by-parts", "seq.recurrence", "nm.summation"],
  links: [
    {
      type: "formalises",
      from: "calc.linear-approximation",
      to: "nm.condition-number",
      note: "Near a point a function multiplies a small change by its derivative. Said in relative terms, that factor is the condition number.",
    },
    {
      type: "applies",
      from: "la2.svd-geometry",
      to: "nm.matrix-condition",
      note: "A matrix turns the unit ball into an ellipsoid, and its condition number is the longest axis over the shortest.",
    },
    {
      type: "contrasts",
      from: "mv.conditioning",
      to: "nm.matrix-condition",
      note: "The same ratio slowed gradient descent down a long valley. Here it decides how many digits of an answer survive.",
    },
  ],
  tries: [
    {
      id: "cn-try-integrals",
      fileName: "integrals.py",
      code: 'import math\n\n# I_n is the integral of x**n * exp(x - 1) from 0 to 1, and I_n = 1 - n * I_(n-1).\n\nup = 1 - math.exp(-1)\nupwards = [up]\nfor n in range(1, 21):\n    up = 1 - n * up\n    upwards.append(up)\n\n# The same rule backwards, from a guess of 0 for I_40.\ndown = 0.0\ndownwards = {40: down}\nfor n in range(40, 0, -1):\n    down = (1 - down) / n\n    downwards[n - 1] = down\n\nfor n in (0, 5, 10, 15, 18, 20):\n    print(f"{n:2}  up {upwards[n]:18.12f}   down {downwards[n]:.12f}")\n',
    },
  ],
});

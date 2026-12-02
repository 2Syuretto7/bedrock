import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "num-estimation",
  title: "Estimation and scientific notation",
  dek: "Round with purpose, write very large and very small numbers in powers of ten, and estimate almost anything in seconds, including whether a model fits on a GPU.",
  minutes: 50,
  teaches: [
    {
      id: "num.rounding",
      title: "Rounding to decimal places and significant figures",
    },
    {
      id: "num.scientific-notation",
      title: "Scientific notation, powers of ten and the SI prefixes",
    },
    {
      id: "num.estimation",
      title: "Estimating with orders of magnitude, and measuring error",
    },
  ],
  requires: ["num.place-value", "num.laws", "py.f-strings"],
  revisits: [
    "num.gcd",
    "num.primes",
    "num.bit-patterns",
    "num.absolute-value",
    "py.int-float",
    "py.builtins",
  ],
  questions: [
    { id: "est-recall", kind: "number" },
    { id: "est-sigfig", kind: "number" },
    { id: "est-exponent", kind: "number" },
    { id: "est-product", kind: "number" },
    {
      id: "est-gpu",
      kind: "choice",
      options: ["About 14 MB", "About 1.4 GB", "About 14 GB", "About 140 GB"],
    },
    {
      id: "est-python",
      kind: "output",
      code: 'print(round(45720, -3))\nprint(f"{0.00052:.1e}")\nprint(7e9 * 2)\n',
    },
    { id: "est-year", kind: "number" },
    { id: "est-prime", kind: "number" },
    { id: "est-error", kind: "number" },
  ],
});

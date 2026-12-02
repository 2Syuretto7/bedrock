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
});

import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "calc-taylor",
  title: "Taylor polynomials",
  dek: "A tangent matches a function's value and slope at a point; a Taylor polynomial matches its first several derivatives too, and hugs the curve far more closely. Build them for eˣ, sin, cos and ln, read off a function's derivatives from its polynomial, then prove Taylor's theorem, which says exactly how large the error can be, and use it to decide how many terms a calculation needs.",
  minutes: 50,
  teaches: [
    {
      id: "calc.taylor-polynomials",
      title: "Taylor polynomials: matching a function's derivatives at a point",
    },
    {
      id: "calc.taylor-remainder",
      title: "Taylor's theorem with the remainder, and bounding the error",
    },
  ],
  requires: [
    "calc.higher-derivatives",
    "calc.elementary-derivatives",
    "calc.chain-rule",
    "calc.linear-approximation",
    "calc.mvt",
  ],
  revisits: [
    "calc.product-quotient",
    "calc.lhopital",
    "seq.geometric-sum",
    "seq.sigma",
    "ex.natural-log",
    "geo.radians",
  ],
  links: [
    {
      type: "formalises",
      from: "calc.linear-approximation",
      to: "calc.taylor-polynomials",
      note: "The tangent line is the Taylor polynomial of degree 1; each further degree matches one more derivative at the point, and shrinks the error by one more power of the step.",
    },
    {
      type: "applies",
      from: "calc.mvt",
      to: "calc.taylor-remainder",
      note: "Taylor's theorem is the mean value theorem carried further: for degree 0 it is the mean value theorem itself, and its proof is Rolle's theorem applied to a cleverly chosen function.",
    },
    {
      type: "applies",
      from: "seq.geometric-sum",
      to: "calc.taylor-polynomials",
      note: "The Taylor polynomials of 1/(1 − x) about 0 are the geometric sums 1 + x + … + xⁿ, whose error, xⁿ⁺¹/(1 − x), is known exactly.",
    },
  ],
});

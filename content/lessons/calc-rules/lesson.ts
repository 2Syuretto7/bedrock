import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "calc-rules",
  title: "Rules for derivatives",
  dek: "The rules that make derivatives quick, each proved once from the definition: the power rule, sums and constant multiples, the product and quotient rules, and the derivatives of eˣ, ln x, sin x and cos x. With them a derivative is worked out by rule, never by a limit again.",
  minutes: 55,
  teaches: [
    {
      id: "calc.derivative-rules",
      title: "The power rule, sums and constant multiples, proved from the definition",
    },
    {
      id: "calc.product-quotient",
      title: "The product and quotient rules",
    },
    {
      id: "calc.elementary-derivatives",
      title: "The derivatives of eˣ, ln x, sin x and cos x",
    },
  ],
  requires: ["calc.derivative", "calc.higher-derivatives", "alg.expand", "ex.natural-log", "geo.unit-circle"],
  revisits: [
    "calc.squeeze",
    "calc.differentiability",
    "count.pascal",
    "dm.induction",
    "ex.exponential-functions",
    "geo.radians",
    "geo.addition-formulas",
    "py.float-representation",
  ],
  links: [
    {
      type: "applies",
      from: "count.pascal",
      to: "calc.derivative-rules",
      note: "The power rule's proof expands (x + h)ⁿ by the binomial theorem and keeps only the term with a single h, n xⁿ⁻¹ h.",
    },
    {
      type: "applies",
      from: "ex.natural-log",
      to: "calc.elementary-derivatives",
      note: "The number e is the base for which the slope of eˣ at 0 is exactly 1, which is why eˣ is its own derivative and ln x has the derivative 1/x.",
    },
    {
      type: "applies",
      from: "calc.squeeze",
      to: "calc.elementary-derivatives",
      note: "The limit sin h / h → 1, found by squeezing, is exactly the limit that makes the derivative of sin x come out as cos x.",
    },
  ],
  tries: [
    {
      id: "dv-try-slopes",
      fileName: "slopes.py",
      code: 'import math\n\na = 1\nexact = math.cos(a)\nfor k in range(1, 13):\n    h = 10 ** -k\n    slope = (math.sin(a + h) - math.sin(a)) / h\n    print(f"h = 1e-{k:<2}  slope = {slope:.12f}  off by {abs(slope - exact):.1e}")\n',
    },
  ],
});

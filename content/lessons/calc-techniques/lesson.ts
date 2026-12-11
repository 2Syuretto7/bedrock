import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "calc-techniques",
  title: "Techniques of integration and improper integrals",
  dek: "The table of antiderivatives stops at single functions; most integrands are products and compositions. Substitution runs the chain rule backwards, and integration by parts runs the product rule backwards, each with a proof in a line or two and an eye for which to use. Then integrals over infinite ranges, and of functions that blow up at an end, as limits: which converge, which do not, and how comparison settles it without working the integral out.",
  minutes: 55,
  teaches: [
    {
      id: "calc.substitution",
      title: "Integration by substitution: the chain rule run backwards",
    },
    {
      id: "calc.by-parts",
      title: "Integration by parts: the product rule run backwards",
    },
    {
      id: "calc.improper-integrals",
      title: "Improper integrals over infinite ranges, and comparison",
    },
  ],
  requires: [
    "calc.ftc",
    "calc.antiderivatives",
    "calc.chain-rule",
    "calc.product-quotient",
    "calc.limits-at-infinity",
    "calc.integral-properties",
  ],
  revisits: [
    "calc.elementary-derivatives",
    "calc.lhopital",
    "calc.numerical-integration",
    "calc.integral",
    "calc.monotonic",
    "ex.natural-log",
    "dm.induction",
    "py.first-class",
  ],
  links: [
    {
      type: "applies",
      from: "calc.chain-rule",
      to: "calc.substitution",
      note: "Substitution is the chain rule read backwards: f(g(x)) g′(x) is the derivative of F(g(x)), so its integral is F at the new ends g(b) and g(a).",
    },
    {
      type: "applies",
      from: "calc.product-quotient",
      to: "calc.by-parts",
      note: "Integrating both sides of the product rule, (uv)′ = u′v + uv′, gives integration by parts: one product's integral traded for another's.",
    },
    {
      type: "applies",
      from: "calc.limits-at-infinity",
      to: "calc.improper-integrals",
      note: "An integral to infinity is the limit as R → ∞ of the integral to R, so whether it exists is a question about a limit at infinity.",
    },
  ],
  tries: [
    {
      id: "tq-try-tails",
      fileName: "tails.py",
      code: 'def midpoint(f, a, b, n=50000):\n    width = (b - a) / n\n    return sum(f(a + (k + 0.5) * width) for k in range(n)) * width\n\n\nfor R in [10, 100, 1000]:\n    square = midpoint(lambda x: 1 / x ** 2, 1, R)\n    plain = midpoint(lambda x: 1 / x, 1, R)\n    print("up to", R, "1/x^2 gives", round(square, 3), "and 1/x gives", round(plain, 3))\n',
    },
  ],
});

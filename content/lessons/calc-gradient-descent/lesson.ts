import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "calc-gradient-descent",
  title: "Gradient descent",
  dek: "When f′(x) = 0 cannot be solved, walk downhill: gradient descent takes steps x − η f′(x), and trains nearly every model in machine learning. See why each small step lowers the function, then how the learning rate η decides whether the steps creep, land or run away, prove when they close in on a quadratic, and meet the places it fails: maxima, flat minima and the wrong valley.",
  minutes: 50,
  teaches: [
    {
      id: "calc.gradient-descent",
      title: "Gradient descent: the step x − η f′(x) and the learning rate η",
    },
    {
      id: "calc.gd-convergence",
      title: "When gradient descent converges: step size against curvature, and where it fails",
    },
  ],
  requires: [
    "calc.extrema",
    "calc.convexity",
    "calc.linear-approximation",
    "calc.taylor-remainder",
    "calc.chain-rule",
  ],
  revisits: [
    "calc.newton",
    "calc.taylor-polynomials",
    "calc.optimisation",
    "calc.higher-derivatives",
    "seq.geometric",
    "seq.limits",
    "seq.recurrence",
    "alg.inequalities",
    "py.first-class",
  ],
  links: [
    {
      type: "applies",
      from: "seq.geometric",
      to: "calc.gd-convergence",
      note: "On f(x) = ax², each step of gradient descent multiplies x by 1 − 2aη, so the guesses form a geometric sequence, which closes in on the minimum exactly when the ratio lies between −1 and 1.",
    },
    {
      type: "contrasts",
      from: "calc.newton",
      to: "calc.gradient-descent",
      note: "Newton's method for a minimum steps to where the tangent of f′ meets 0, using f′ and f′′; gradient descent takes a step of set size down the slope, using f′ alone, which is all a model with millions of parameters can afford.",
    },
    {
      type: "applies",
      from: "calc.taylor-remainder",
      to: "calc.gd-convergence",
      note: "Taylor's theorem with one term and a remainder shows that a step of size η lowers f by at least η f′(x)²(1 − Mη/2) when |f′′| ≤ M, so any rate below 2/M goes downhill at every step.",
    },
  ],
  tries: [
    {
      id: "gd-try-fit",
      fileName: "fit.py",
      code: "xs = [1, 2, 3, 4]\nys = [2.1, 3.9, 6.2, 7.8]\n\n\ndef loss(w):\n    return sum((w * x - y) ** 2 for x, y in zip(xs, ys)) / len(xs)\n\n\ndef slope(w):\n    return sum(2 * x * (w * x - y) for x, y in zip(xs, ys)) / len(xs)\n\n\nw = 0.0\nrate = 0.02\nfor step in range(1, 21):\n    w = w - rate * slope(w)\n    if step % 4 == 0:\n        print(step, round(w, 6), round(loss(w), 6))\n",
    },
  ],
});

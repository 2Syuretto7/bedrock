import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "calc-extrema",
  title: "Maxima, minima and gradient descent",
  dek: "Where a smooth function is largest or smallest, away from the ends of its domain, its derivative is 0. Find those places, tell a maximum from a minimum, and find the best value on an interval. Then meet gradient descent, which walks downhill one small step at a time and trains nearly every model in machine learning, and see how its learning rate decides whether it creeps, lands or runs away.",
  minutes: 55,
  teaches: [
    {
      id: "calc.extrema",
      title:
        "Maxima and minima: local and global extrema, critical points where f′(x) = 0, the first and second derivative tests, the closed interval method, convex functions, and optimisation problems",
    },
    {
      id: "calc.gradient-descent",
      title:
        "Gradient descent: the step x − η f′(x) downhill, the learning rate η, why each step lowers f when η is small, convergence on a quadratic when |1 − 2aη| < 1, and where it fails: flat minima, maxima and local minima",
    },
  ],
  requires: ["calc.derivative", "calc.derivative-rules", "calc.chain-rule", "calc.continuity", "fn.vertex"],
  revisits: [
    "calc.linear-approximation",
    "seq.geometric",
    "seq.recurrence",
    "seq.limits",
    "alg.factorise",
    "alg.inequalities",
    "fn.quadratic-formula",
    "fn.discriminant",
  ],
  links: [
    {
      type: "formalises",
      from: "fn.vertex",
      to: "calc.extrema",
      note: "Completing the square finds the turning point of a parabola; a zero derivative finds the turning points of any smooth function, and for ax² + bx + c gives the same x = −b/(2a).",
    },
    {
      type: "applies",
      from: "seq.geometric",
      to: "calc.gradient-descent",
      note: "On f(x) = ax², each step of gradient descent multiplies x by 1 − 2aη, so the guesses form a geometric sequence, which closes in on the minimum exactly when the ratio lies between −1 and 1.",
    },
    {
      type: "contrasts",
      from: "calc.linear-approximation",
      to: "calc.gradient-descent",
      note: "Newton's method jumps to where the tangent meets 0, using f′ and f′′ to find a minimum; gradient descent takes a small step of set size down the slope, using f′ alone, which is all a model with millions of parameters can afford.",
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

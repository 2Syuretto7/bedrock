import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "nm-odes",
  title: "Differential equations",
  dek: "You are told the slope of a curve at every point, and have to find the curve. Follow the slope in short steps, look ahead to make each step far better, let the error choose the step, and meet the equations where a longer step means disaster.",
  minutes: 55,
  teaches: [
    {
      id: "nm.euler-method",
      title: "Euler's method and its error",
    },
    {
      id: "nm.runge-kutta",
      title: "Runge–Kutta methods, and the order of a method",
    },
    {
      id: "nm.adaptive-steps",
      title: "Choosing the step from an estimate of the error",
    },
    {
      id: "nm.stiffness",
      title: "Stiff equations: when stability, not accuracy, sets the step",
    },
  ],
  requires: [
    "calc.derivative",
    "calc.linear-approximation",
    "calc.taylor-remainder",
    "calc.numerical-integration",
    "seq.geometric-sum",
    "opt.smoothness",
    "nm.stability",
  ],
  revisits: [
    "calc.gradient-descent",
    "calc.newton",
    "la2.eigenvectors",
    "opt.proximal",
    "nm.condition-number",
    "nm.compensated-summation",
    "nm.jacobi-gauss-seidel",
    "nm.conjugate-gradient",
    "nm.preconditioning",
  ],
  links: [
    {
      type: "formalises",
      from: "calc.gradient-descent",
      to: "nm.euler-method",
      note: "A point that slides down the slope of a loss follows a differential equation. Gradient descent is Euler's method on it, and the learning rate is the step.",
    },
    {
      type: "applies",
      from: "calc.numerical-integration",
      to: "nm.runge-kutta",
      note: "When the slope depends on the time alone, solving is integrating, and the classical Runge–Kutta step is Simpson's rule.",
    },
    {
      type: "formalises",
      from: "opt.smoothness",
      to: "nm.stiffness",
      note: "The largest learning rate, 2 over the largest curvature, is the stability limit of Euler's method.",
    },
  ],
  tries: [
    {
      id: "od-try-order",
      fileName: "orders.py",
      code: 'import math\n\n\ndef slope(t, y):\n    return y * math.cos(t)\n\n\ndef exact(t):\n    return math.exp(math.sin(t))\n\n\ndef tangent_step(t, y, h):\n    return y + h * slope(t, y)\n\n\ndef midpoint_step(t, y, h):\n    half = y + h / 2 * slope(t, y)\n    return y + h * slope(t + h / 2, half)\n\n\ndef heun_step(t, y, h):\n    s = slope(t, y)\n    return y + h * (s + slope(t + h, y + h * s)) / 2\n\n\nend = 2.0\nfor step in (tangent_step, midpoint_step, heun_step):\n    print(step.__name__)\n    before = None\n    for n in (10, 20, 40, 80, 160):\n        h, y = end / n, 1.0\n        for i in range(n):\n            y = step(i * h, y, h)\n        error = abs(y - exact(end))\n        ratio = "" if before is None else f"   the last error over this one {before / error:5.2f}"\n        print(f"  {n:3} steps  error {error:.8f}{ratio}")\n        before = error\n',
    },
  ],
});

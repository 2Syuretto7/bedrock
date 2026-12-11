import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "calc-ftc",
  title: "The fundamental theorem of calculus",
  dek: "The area under a curve up to x grows exactly as fast as the curve is tall. That one fact, the fundamental theorem of calculus, ties derivatives to integrals: it turns every integral of a function you can antidifferentiate into one subtraction, F(b) − F(a). Prove it, read the table of derivatives backwards for the antiderivatives of powers, 1/x, eˣ, sin and cos, and add up rates of change into totals: distance from velocity, and the fall in a model's loss from how fast it falls.",
  minutes: 50,
  teaches: [
    {
      id: "calc.ftc",
      title: "The fundamental theorem: area so far has the height as its derivative, and F(b) − F(a)",
    },
    {
      id: "calc.antiderivatives",
      title: "Antiderivatives of powers, 1/x, eˣ, sin and cos, and the total change of a rate",
    },
  ],
  requires: [
    "calc.integral",
    "calc.integral-properties",
    "calc.continuity",
    "calc.derivative-rules",
    "calc.elementary-derivatives",
    "calc.monotonic",
  ],
  revisits: [
    "calc.chain-rule",
    "calc.evt",
    "calc.squeeze",
    "calc.extrema",
    "calc.higher-derivatives",
    "calc.numerical-integration",
    "calc.gradient-descent",
    "calc.linear-approximation",
    "ex.natural-log",
    "py.exact-fractions",
  ],
  links: [
    {
      type: "applies",
      from: "calc.derivative",
      to: "calc.ftc",
      note: "The fundamental theorem says that differentiating the area under a curve up to x gives back the curve's height at x, so integrals are worked out by undoing derivatives.",
    },
    {
      type: "contrasts",
      from: "calc.numerical-integration",
      to: "calc.antiderivatives",
      note: "An antiderivative gives an integral exactly in one subtraction, but most functions, such as e^(−x²), have none made of familiar functions; then the numerical rules are the way to the number, and the theorem still says what they approximate.",
    },
    {
      type: "applies",
      from: "calc.elementary-derivatives",
      to: "calc.antiderivatives",
      note: "The table of antiderivatives is the table of derivatives read backwards: ln x for 1/x, eˣ for eˣ, −cos x for sin x and sin x for cos x.",
    },
  ],
  tries: [
    {
      id: "ftc-try-rate",
      fileName: "area_rate.py",
      code: 'import math\n\n\ndef area(x, n=2000):\n    """The area under cos from 0 to x, by the midpoint rule."""\n    width = x / n\n    return sum(math.cos((k + 0.5) * width) for k in range(n)) * width\n\n\nh = 1e-3\nfor x in [0.5, 1.0, 2.0, 3.0]:\n    rate = (area(x + h) - area(x - h)) / (2 * h)\n    print(x, "area grows at", round(rate, 5), "and cos x is", round(math.cos(x), 5))\n',
    },
  ],
});

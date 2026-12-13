import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "mv-integrals",
  title: "Multiple integrals",
  dek: "Add up a function over a region of the plane or of space by integrating one variable at a time. Change variables with the Jacobian determinant, which says how a map stretches area, above all to polar coordinates, where a small cell has area r dr dθ. Then use them to work out the Gaussian integral, √π, which every normal distribution needs.",
  minutes: 50,
  teaches: [
    {
      id: "mv.double-integrals",
      title:
        "Double and triple integrals as iterated integrals: one variable at a time over rectangles and regions between curves, in either order for a continuous function",
    },
    {
      id: "mv.change-of-variables",
      title: "Change of variables: dx dy = |det J| du dv for a one-to-one map, and dA = r dr dθ in polar coordinates",
    },
    {
      id: "mv.gaussian-integral",
      title:
        "The Gaussian integral: ∫ e^(−x²) dx over the whole line is √π, by squaring it and working in polar coordinates, so ∫ e^(−x²/2σ²) dx = σ√(2π)",
    },
  ],
  requires: ["mv.jacobian", "calc.integral", "calc.ftc", "calc.improper-integrals", "la.determinant"],
  revisits: [
    "mv.linearisation",
    "mv.lagrange",
    "mv.constrained-examples",
    "mv.multiplier-meaning",
    "calc.substitution",
    "calc.by-parts",
    "calc.numerical-integration",
    "calc.antiderivatives",
  ],
  links: [
    {
      type: "applies",
      from: "mv.jacobian",
      to: "mv.change-of-variables",
      note: "Near a point a map is its Jacobian, which takes a small square of area du dv to a parallelogram of area |det J| du dv.",
    },
    {
      type: "formalises",
      from: "calc.substitution",
      to: "mv.change-of-variables",
      note: "Substitution's dx = g′(u) du is the one-variable case: there the Jacobian determinant is the derivative g′.",
    },
    {
      type: "applies",
      from: "mv.change-of-variables",
      to: "mv.gaussian-integral",
      note: "The function e^(−x²) has no antiderivative in elementary functions, but e^(−(x² + y²)) = e^(−r²) in polar coordinates, and the r from dA = r dr dθ makes it integrable.",
    },
    {
      type: "applies",
      from: "mv.constrained-examples",
      to: "mv.gaussian-integral",
      note: "The distribution of greatest entropy with a given variance has density proportional to e^(−x²/2σ²), and the Gaussian integral finds the constant that makes it add up to 1.",
    },
  ],
});

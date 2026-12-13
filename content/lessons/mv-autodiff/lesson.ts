import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "mv-autodiff",
  title: "Automatic differentiation",
  dek: "A program built from elementary operations can be differentiated exactly, up to rounding, in two ways. Forward mode carries a tangent beside every value and gives a Jacobian-vector product a pass; reverse mode runs backwards and gives a vector-Jacobian product, which is why it wins when there are many inputs and one loss. And a gradient worked out by hand is checked against central differences, whose error is known.",
  minutes: 50,
  teaches: [
    {
      id: "mv.forward-mode",
      title:
        "Forward mode: dual numbers a + bε with ε² = 0 carry f(a) + f′(a)bε through every operation, and a pass seeded with u gives the Jacobian-vector product Ju",
    },
    {
      id: "mv.reverse-mode",
      title:
        "Reverse mode: a backward pass seeded with w gives the vector-Jacobian product wᵀJ, so a whole Jacobian costs a pass per output, against forward mode's pass per input",
    },
    {
      id: "mv.gradient-checking",
      title:
        "Gradient checking: the central difference (f(x + h) − f(x − h))/2h is within h²f‴/6 of f′(x), rounding adds about ε/h, and a relative error near 10⁻⁷ or less means the gradient agrees",
    },
  ],
  requires: ["mv.backpropagation", "mv.computational-graphs", "mv.jacobian", "mv.multivariable-chain-rule"],
  revisits: [
    "mv.layer-gradients",
    "mv.directional-derivative",
    "mv.partial-derivatives",
    "calc.taylor-remainder",
    "calc.linear-approximation",
    "py.float-representation",
    "py.special-methods",
  ],
  links: [
    {
      type: "formalises",
      from: "mv.backpropagation",
      to: "mv.reverse-mode",
      note: "Backpropagation is reverse mode for one output seeded with 1; reverse mode seeds any w and gives wᵀJ for any number of outputs.",
    },
    {
      type: "contrasts",
      from: "mv.forward-mode",
      to: "mv.reverse-mode",
      note: "Forward mode pushes a direction from the inputs and gives a column Ju a pass; reverse mode pulls a weighting back from the outputs and gives a row wᵀJ a pass.",
    },
    {
      type: "applies",
      from: "calc.taylor-remainder",
      to: "mv.gradient-checking",
      note: "Taylor's theorem with its remainder gives the error of a difference quotient: h f″/2 for the forward difference and h² f‴/6 for the central one.",
    },
    {
      type: "applies",
      from: "mv.directional-derivative",
      to: "mv.forward-mode",
      note: "A forward pass seeded with a direction u gives Ju, which for one output is the directional derivative ∇f · u, without forming the gradient.",
    },
  ],
});

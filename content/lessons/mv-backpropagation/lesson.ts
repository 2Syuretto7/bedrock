import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "mv-backpropagation",
  title: "Backpropagation",
  dek: "Every gradient a neural network needs comes from one algorithm. Write a function as a graph of simple steps, run the chain rule backwards through it from the output, so that one pass finds the derivative with respect to every input, and work out what it gives for a layer: Wᵀδ for the layer's input and δxᵀ for its weights.",
  minutes: 50,
  teaches: [
    {
      id: "mv.computational-graphs",
      title:
        "Computational graphs: a function as a chain of elementary steps, each node a value computed from earlier ones, evaluated in order by the forward pass",
    },
    {
      id: "mv.backpropagation",
      title:
        "Backpropagation: adjoints v̄ = ∂L/∂v found from the output back, each the sum over a node's children of v̄ₖ ∂vₖ/∂v, at a cost of a few forward passes",
    },
    {
      id: "mv.layer-gradients",
      title:
        "A layer's gradients: for z = Wx + b with δ = ∂L/∂z, ∂L/∂x = Wᵀδ, ∂L/∂W = δxᵀ and ∂L/∂b = δ, and δ = ∂L/∂a ⊙ σ′(z) through an activation",
    },
  ],
  requires: ["mv.multivariable-chain-rule", "mv.chain-rule-practice", "mv.vector-derivatives", "mv.matrix-identities"],
  revisits: [
    "mv.jacobian",
    "mv.gradient",
    "mv.matrix-differentials",
    "calc.chain-rule",
    "calc.elementary-derivatives",
    "la.transpose",
    "la.matrix-vector",
  ],
  links: [
    {
      type: "applies",
      from: "mv.multivariable-chain-rule",
      to: "mv.backpropagation",
      note: "Backpropagation is the chain rule with the product of Jacobians worked out from the output end, so that every factor is a vector times a matrix and never a matrix times a matrix.",
    },
    {
      type: "applies",
      from: "mv.matrix-identities",
      to: "mv.layer-gradients",
      note: "The gradients of a layer are the identities worked by hand put to use: aᵀXb has gradient abᵀ, which with a = δ and b = x is the weight gradient δxᵀ.",
    },
    {
      type: "contrasts",
      from: "mv.computational-graphs",
      to: "mv.backpropagation",
      note: "The forward pass follows the graph's edges from the inputs; the backward pass runs along the same edges the other way, from the output, and needs the values the forward pass stored.",
    },
  ],
});

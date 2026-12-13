import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "prob-conditional-expectation",
  title: "Conditional expectation",
  dek: "Take the mean of a conditional law, E[X | Y = y], and read E[X | Y] as a random variable: the best prediction of X from Y. Average it back with the tower property to find means in stages, split a variance into the part within groups and the part between them, and find the mean and variance of a sum with a random number of terms.",
  minutes: 55,
  teaches: [
    {
      id: "prob.conditional-expectation",
      title:
        "E[X | Y = y] as the mean of the conditional law, E[X | Y] as a random variable, a function of Y, its rules, and E[X | Y] as the best predictor of X from Y in mean squared error",
    },
    {
      id: "prob.total-expectation",
      title:
        "The tower property E[E[X | Y]] = E[X], the law of total variance Var X = E[Var(X | Y)] + Var(E[X | Y]), and sums of a random number of terms",
    },
  ],
  requires: ["prob.conditional-distributions", "prob.expectation", "prob.variance"],
  revisits: [
    "prob.joint",
    "prob.total-probability",
    "prob.linearity",
    "prob.discrete-families",
    "prob.continuous-families",
    "prob.covariance",
    "la.projection",
  ],
  links: [
    {
      type: "formalises",
      from: "prob.total-probability",
      to: "prob.total-expectation",
      note: "Adding a chance over the cases that split the outcomes becomes averaging a conditional mean over the values of Y: E[X] = Σ E[X | Y = y] P(Y = y).",
    },
    {
      type: "applies",
      from: "la.projection",
      to: "prob.conditional-expectation",
      note: "E[X | Y] is the projection of X onto the functions of Y, with E[UV] as the inner product: the error X − E[X | Y] is perpendicular to every function of Y, which is why it is the best predictor.",
    },
    {
      type: "contrasts",
      from: "prob.expectation",
      to: "prob.conditional-expectation",
      note: "E[X] is a single number, the best constant guess for X; E[X | Y] is a random variable, the best guess once Y is known, and it varies as Y does.",
    },
  ],
});

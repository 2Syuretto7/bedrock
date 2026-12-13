import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "prob-multivariate-normal",
  title: "The multivariate normal",
  dek: "Build a vector of jointly normal variables from independent standard normals by a linear map, and read everything about it from its mean vector and covariance matrix: its density, its ellipses along the eigenvectors of the covariance, and the law of any linear function of it. Then condition on some coordinates and the rest stay normal, with a mean on a straight line and a variance that no longer depends on what was seen.",
  minutes: 55,
  teaches: [
    {
      id: "prob.multivariate-normal",
      title:
        "The multivariate normal N(μ, Σ) as μ + AZ with Σ = AAᵀ: its density with Σ⁻¹ and det Σ, linear maps BX + c ~ N(Bμ + c, BΣBᵀ), ellipses along the eigenvectors of Σ, and uncorrelated jointly normal variables are independent",
    },
    {
      id: "prob.gaussian-conditioning",
      title:
        "Marginals and conditionals of a Gaussian: X given Y = y is normal with mean μ_X + ρ(σ_X/σ_Y)(y − μ_Y) and variance σ_X²(1 − ρ²), the block formula Σ_AB Σ_BB⁻¹, and the regression line as E[X | Y]",
    },
  ],
  requires: [
    "prob.continuous-families",
    "prob.joint",
    "prob.covariance",
    "prob.transformations",
    "la2.covariance-matrix",
    "la2.spectral-theorem",
  ],
  revisits: [
    "prob.conditional-distributions",
    "prob.conditional-expectation",
    "prob.total-expectation",
    "prob.mgf",
    "prob.clt",
    "mv.change-of-variables",
    "la.inverse",
    "la.determinant",
    "la2.positive-definite",
    "la2.quadratic-forms",
    "la2.pca",
  ],
  links: [
    {
      type: "applies",
      from: "la2.spectral-theorem",
      to: "prob.multivariate-normal",
      note: "By the spectral theorem Σ = QΛQᵀ with orthonormal eigenvectors, so in the coordinates of Q the density splits into independent normals with variances the eigenvalues: the ellipses' axes are the eigenvectors, with half-lengths √λ.",
    },
    {
      type: "applies",
      from: "prob.conditional-expectation",
      to: "prob.gaussian-conditioning",
      note: "For jointly normal variables the best predictor E[X | Y] is a straight line in Y, the regression line, so the best predictor of any kind is also the best linear one.",
    },
    {
      type: "contrasts",
      from: "prob.covariance",
      to: "prob.multivariate-normal",
      note: "In general, uncorrelated variables can be dependent; for jointly normal ones, zero covariance makes the density split into a product, so uncorrelated means independent.",
    },
  ],
});

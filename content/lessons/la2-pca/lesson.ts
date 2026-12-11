import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "la2-pca",
  title: "Principal component analysis",
  dek: "Centre a cloud of data and its covariance matrix says how it spreads in every direction. Its eigenvectors, the right singular vectors of the data, are the principal components: the directions of greatest variance, each explaining a share of the whole.",
  minutes: 50,
  teaches: [
    {
      id: "la2.covariance-matrix",
      title:
        "The covariance matrix C = AᵀA/(n − 1) of centred data A: symmetric and positive semidefinite, with the variance along a unit vector u given by uᵀCu",
    },
    {
      id: "la2.pca",
      title:
        "PCA: the principal components are the eigenvectors of C, the right singular vectors of A, with variances σᵢ²/(n − 1), and the share of the variance each explains",
    },
  ],
  requires: ["la2.eckart-young", "la2.svd", "la2.spectral-theorem", "la2.quadratic-forms", "la2.positive-definite"],
  revisits: [
    "la2.matrix-powers",
    "la2.pseudoinverse",
    "la2.least-squares",
    "la2.projection-matrices",
    "la2.orthonormal",
  ],
  links: [
    {
      type: "applies",
      from: "la2.quadratic-forms",
      to: "la2.covariance-matrix",
      note: "The variance of data along a unit vector u is the quadratic form uᵀCu of its covariance matrix.",
    },
    {
      type: "applies",
      from: "la2.eckart-young",
      to: "la2.pca",
      note: "The first k principal components span the best k-dimensional fit to centred data: Eckart–Young applied to the data matrix.",
    },
    {
      type: "contrasts",
      from: "la2.least-squares",
      to: "la2.pca",
      note: "Least squares fits a line by the vertical distances to it, treating one variable as the output; PCA fits it by perpendicular distances, treating every variable alike.",
    },
  ],
});

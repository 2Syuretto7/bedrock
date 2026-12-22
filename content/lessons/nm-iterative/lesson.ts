import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "nm-iterative",
  title: "Iterative solvers",
  dek: "With a million unknowns, factoring the matrix is out of reach. Start from a guess and improve it instead: one equation at a time, then along directions that never undo each other, and at last in units that make the system easy.",
  minutes: 50,
  teaches: [
    {
      id: "nm.jacobi-gauss-seidel",
      title: "Jacobi and Gauss–Seidel iteration, and when they converge",
    },
    {
      id: "nm.conjugate-gradient",
      title: "Conjugate gradients",
    },
    {
      id: "nm.preconditioning",
      title: "Preconditioning: solving an easier system with the same answer",
    },
  ],
  requires: [
    "la.linear-systems",
    "la2.matrix-powers",
    "la2.quadratic-forms",
    "la2.positive-definite",
    "opt.linear-convergence",
    "nm.matrix-condition",
  ],
  revisits: [
    "la.dot-product",
    "opt.momentum",
    "opt.line-search",
    "opt.adam",
    "nm.pivoting",
    "nm.cholesky",
    "nm.qr-least-squares",
    "nm.reproducibility",
    "nm.mixed-precision",
    "nm.loss-scaling",
  ],
  links: [
    {
      type: "applies",
      from: "la2.matrix-powers",
      to: "nm.jacobi-gauss-seidel",
      note: "Each step multiplies the error by the same matrix, so the error dies out exactly when the powers of that matrix do.",
    },
    {
      type: "contrasts",
      from: "opt.momentum",
      to: "nm.conjugate-gradient",
      note: "Both turn a condition number into its square root. Momentum needs two settings chosen well, and conjugate gradients works its own out at every step.",
    },
    {
      type: "formalises",
      from: "opt.adam",
      to: "nm.preconditioning",
      note: "Adam divides each part of the step by the usual size of that part of the gradient. That is a diagonal preconditioner, estimated on the way.",
    },
  ],
  tries: [
    {
      id: "it-try-jacobi",
      fileName: "jacobi.py",
      code: 'def jacobi_step(A, b, x):\n    fresh = []\n    for i, row in enumerate(A):\n        others = sum(a * v for j, (a, v) in enumerate(zip(row, x)) if j != i)\n        fresh.append((b[i] - others) / row[i])\n    return fresh\n\n\n# Two systems with the same answer, (1, 2, 3).\ntruth = [1.0, 2.0, 3.0]\nstrong = [[4.0, 1.0, 1.0], [1.0, 5.0, 2.0], [1.0, 1.0, 3.0]]\nweak = [[1.0, 2.0, 1.0], [1.0, 1.0, 2.0], [2.0, 1.0, 1.0]]\n\nfor name, A in (("strong diagonal", strong), ("weak diagonal", weak)):\n    b = [sum(a * t for a, t in zip(row, truth)) for row in A]\n    x = [0.0, 0.0, 0.0]\n    print(name)\n    for step in range(1, 11):\n        x = jacobi_step(A, b, x)\n        worst = max(abs(v - t) for v, t in zip(x, truth))\n        print(f"  step {step:2}  largest error {worst:14.6f}")\n',
    },
  ],
});

import type { CapstoneSpec, WrittenPart } from "./types";

const SPACES: WrittenPart = {
  id: "subspaces-bases",
  title: "Subspaces and bases",
  prompt:
    "(i) Prove that the $2 \\times 2$ matrices with trace 0, $\\begin{pmatrix} a & b \\\\ c & d \\end{pmatrix}$ with $a + d = 0$, form a subspace of the vector space of all $2 \\times 2$ matrices. (ii) Find a basis of that subspace, prove that it is a basis, and give the subspace's dimension. (iii) $v_1, v_2, v_3$ are independent vectors in a vector space. Prove that $v_1 + v_2$, $v_2 + v_3$ and $v_3 + v_1$ are independent too.",
  answer: {
    kind: "written",
    genre: "proof",
    rubric: [
      {
        criterion: "definitions",
        guide:
          "Uses the subspace test as defined: the zero matrix is in the set, and the set is closed under addition and under multiplication by any number. Uses independence as defined: the only combination giving 0 has every weight 0. A basis is an independent set that spans, and the dimension is the number of vectors in a basis.",
        concepts: ["la2.vector-spaces", "la2.subspaces", "la2.independence", "la2.basis"],
      },
      {
        criterion: "justified",
        guide:
          "(i) checks each condition with general matrices: the trace of A + B is the trace of A plus the trace of B, and the trace of cA is c times the trace of A, so both are 0. (ii) shows that a general matrix with d = −a is a(E₁₁ − E₂₂) + bE₁₂ + cE₂₁, so the three matrices span, and that a combination of them giving the zero matrix has every weight 0. (iii) collects a(v₁ + v₂) + b(v₂ + v₃) + c(v₃ + v₁) = 0 as (a + c)v₁ + (a + b)v₂ + (b + c)v₃ = 0, uses the independence of v₁, v₂, v₃ to get a + c = a + b = b + c = 0, and solves to a = b = c = 0. Score 1 for one step asserted without its reason.",
        concepts: ["la2.subspaces", "la2.independence", "la2.basis"],
      },
      {
        criterion: "strategy",
        guide:
          "(ii) proves both halves of being a basis, spanning and independence, rather than one of them. (iii) starts from a general combination of the new vectors that gives 0 and works back to its weights. Score 1 when (iii) checks only particular weights, or when (ii) proves one half only.",
        concepts: ["la2.basis", "la2.independence"],
      },
      {
        criterion: "conclusion",
        guide:
          "States that the matrices with trace 0 form a subspace, names the basis and the dimension, 3, and states that v₁ + v₂, v₂ + v₃, v₃ + v₁ are independent.",
        concepts: ["la2.dimension", "la2.subspaces"],
      },
    ],
  },
  solution: [
    "(i) The zero matrix has trace $0 + 0 = 0$, so it is in the set.",
    "If $A$ and $B$ have trace 0, the diagonal of $A + B$ is the sum of their diagonals, so $\\operatorname{tr}(A + B) = \\operatorname{tr}A + \\operatorname{tr}B = 0$; and $\\operatorname{tr}(cA) = c\\operatorname{tr}A = 0$ for every number $c$.",
    "So the set passes the subspace test, and it is a subspace.",
    "(ii) A matrix in it has $d = -a$, so it is $\\begin{pmatrix} a & b \\\\ c & -a \\end{pmatrix} = a\\begin{pmatrix} 1 & 0 \\\\ 0 & -1 \\end{pmatrix} + b\\begin{pmatrix} 0 & 1 \\\\ 0 & 0 \\end{pmatrix} + c\\begin{pmatrix} 0 & 0 \\\\ 1 & 0 \\end{pmatrix}$, and these three matrices span the subspace.",
    "If such a combination is the zero matrix, its entries $a$, $b$, $c$ and $-a$ are all 0, so every weight is 0 and the three are independent.",
    "So they form a basis, and the subspace has dimension 3.",
    "(iii) Suppose $a(v_1 + v_2) + b(v_2 + v_3) + c(v_3 + v_1) = 0$. Collecting terms, $(a + c)v_1 + (a + b)v_2 + (b + c)v_3 = 0$.",
    "Since $v_1, v_2, v_3$ are independent, $a + c = 0$, $a + b = 0$ and $b + c = 0$.",
    "Adding the three gives $2(a + b + c) = 0$, so $a + b + c = 0$, and subtracting each equation in turn gives $b = 0$, $c = 0$ and $a = 0$.",
    "So the only combination of $v_1 + v_2$, $v_2 + v_3$, $v_3 + v_1$ giving 0 has every weight 0: they are independent.",
  ].join("\n"),
  anchors: [
    {
      label: "complete",
      answer: [
        "(i) The zero matrix has trace 0. If tr A = tr B = 0 then tr(A + B) = tr A + tr B = 0, and tr(cA) = c tr A = 0. So the set is a subspace.",
        "(ii) A matrix with trace 0 is (a, b; c, −a) = a(1, 0; 0, −1) + b(0, 1; 0, 0) + c(0, 0; 1, 0), so these three span.",
        "If a(1, 0; 0, −1) + b(0, 1; 0, 0) + c(0, 0; 1, 0) = 0, the entries give a = b = c = 0, so they are independent: a basis, and the dimension is 3.",
        "(iii) If a(v₁ + v₂) + b(v₂ + v₃) + c(v₃ + v₁) = 0 then (a + c)v₁ + (a + b)v₂ + (b + c)v₃ = 0.",
        "By independence a + c = a + b = b + c = 0. Adding, a + b + c = 0, so a = b = c = 0, and the three new vectors are independent.",
      ].join("\n"),
      scores: { definitions: 2, justified: 2, strategy: 2, conclusion: 2 },
      failsAt: null,
    },
    {
      label: "spanning only",
      answer: [
        "(i) 0 has trace 0, and traces add and scale, so sums and multiples of matrices with trace 0 have trace 0: a subspace.",
        "(ii) Every matrix with trace 0 is a(1, 0; 0, −1) + b(0, 1; 0, 0) + c(0, 0; 1, 0), so these three are a basis and the dimension is 3.",
        "(iii) (a + c)v₁ + (a + b)v₂ + (b + c)v₃ = 0 forces a + c = a + b = b + c = 0 by independence, so a = b = c = 0.",
      ].join("\n"),
      scores: { definitions: 2, justified: 1, strategy: 1, conclusion: 2 },
      failsAt: null,
    },
    {
      label: "particular weights",
      answer: [
        "(i) The matrices with trace 0 include (1, 0; 0, −1) and (0, 1; 0, 0), and their sum (1, 1; 0, −1) has trace 0 too, so the set is a subspace.",
        "(ii) A basis is (1, 0; 0, −1), (0, 1; 0, 0), (0, 0; 1, 0), so the dimension is 3.",
        "(iii) (v₁ + v₂) + (v₂ + v₃) − (v₃ + v₁) = 2v₂, which is not 0, so the three vectors are independent.",
      ].join("\n"),
      scores: { definitions: 0, justified: 0, strategy: 0, conclusion: 1 },
      failsAt: 1,
      failure: "quantifier-slip",
    },
    {
      label: "dependence assumed",
      answer: [
        "(i) 0 is in the set, and tr(A + B) = tr A + tr B and tr(cA) = c tr A, so it is a subspace.",
        "(ii) (1, 0; 0, −1), (0, 1; 0, 0), (0, 0; 1, 0) span it, and a combination giving 0 has all weights 0, so they are a basis: dimension 3.",
        "(iii) Since v₁ + v₂, v₂ + v₃ and v₃ + v₁ are built from independent vectors, they are independent.",
      ].join("\n"),
      scores: { definitions: 2, justified: 1, strategy: 1, conclusion: 1 },
      failsAt: 3,
      failure: "non-sequitur",
    },
  ],
};

const SOLUTIONS: WrittenPart = {
  id: "four-subspaces-complete-solution",
  title: "The four subspaces and the complete solution",
  prompt:
    "Let $A = \\begin{pmatrix} 1 & 2 & 0 & 3 \\\\ 2 & 4 & 1 & 8 \\\\ 3 & 6 & 1 & 11 \\end{pmatrix}$. (i) Find its reduced row echelon form $R$, its rank, a basis of its column space and a basis of its null space, and the dimension of each of its four fundamental subspaces; check rank–nullity. (ii) Find the condition on $b = (b_1, b_2, b_3)$ for $Ax = b$ to have a solution, and the complete solution when $b = (1, 3, 4)$. (iii) For any $m \\times n$ matrix of rank $r$, prove that $Ax = b$ has a solution for every $b$ in $\\mathbb{R}^m$ exactly when $r = m$.",
  answer: {
    kind: "written",
    genre: "proof",
    rubric: [
      {
        criterion: "definitions",
        guide:
          "Uses the reduced row echelon form as defined (pivots 1, zeros above and below each pivot), the rank as the number of pivots, the column space as all Ax, the null space as the solutions of Ax = 0, and the complete solution as a particular solution plus the whole null space.",
        concepts: ["la2.rref", "la2.column-null-space", "la2.rank", "la2.complete-solution"],
      },
      {
        criterion: "justified",
        guide:
          "(i) R = (1, 2, 0, 3; 0, 0, 1, 2; 0, 0, 0, 0), rank 2, pivot columns 1 and 3 of A, (1, 2, 3) and (0, 1, 1), as a basis of the column space, and the special solutions (−2, 1, 0, 0) and (−3, 0, −2, 1) for the null space; dimensions 2, 2, 2 and 1 for the column, null, row and left null spaces, with 2 + 2 = 4. (ii) the zero row of R gives b₃ − b₁ − b₂ = 0; for b = (1, 3, 4), x = (1, 0, 1, 0) + s(−2, 1, 0, 0) + t(−3, 0, −2, 1). (iii) uses that a subspace of ℝᵐ of dimension m is the whole of ℝᵐ, both ways. Score 1 for one slip in the arithmetic.",
        concepts: ["la2.rref", "la2.rank-nullity", "la2.complete-solution", "la2.column-null-space"],
      },
      {
        criterion: "strategy",
        guide:
          "Reads the column-space basis from the columns of A, not of R; finds the particular solution with the free variables set to 0; and proves both directions of (iii) by way of the column space, which is the set of b for which Ax = b can be solved.",
        concepts: ["la2.column-null-space", "la2.complete-solution"],
      },
      {
        criterion: "conclusion",
        guide:
          "States the rank, the bases and the four dimensions, the condition b₃ = b₁ + b₂ with the complete solution, and both directions of (iii).",
        concepts: ["la2.rank", "la2.rank-nullity"],
      },
    ],
  },
  solution: [
    "(i) Take 2 times row 1 from row 2 and 3 times row 1 from row 3, giving rows $(1, 2, 0, 3)$, $(0, 0, 1, 2)$, $(0, 0, 1, 2)$; then take row 2 from row 3. So $R = \\begin{pmatrix} 1 & 2 & 0 & 3 \\\\ 0 & 0 & 1 & 2 \\\\ 0 & 0 & 0 & 0 \\end{pmatrix}$, with pivots in columns 1 and 3, and the rank is 2.",
    "The pivot columns of $A$, $(1, 2, 3)$ and $(0, 1, 1)$, are a basis of the column space.",
    "$x_2$ and $x_4$ are free; $R$ says $x_1 = -2x_2 - 3x_4$ and $x_3 = -2x_4$, so the special solutions $(-2, 1, 0, 0)$ and $(-3, 0, -2, 1)$ are a basis of the null space.",
    "The column space and the row space have dimension $r = 2$, the null space $n - r = 2$, and the left null space $m - r = 1$; and $r + (n - r) = 2 + 2 = 4 = n$, as rank–nullity says.",
    "(ii) The same steps on $[A \\mid b]$ leave a last row $(0, 0, 0, 0 \\mid b_3 - b_1 - b_2)$, so there is a solution exactly when $b_3 = b_1 + b_2$.",
    "For $b = (1, 3, 4)$ the condition holds, and $[R \\mid d]$ has $d = (1, 1, 0)$. Setting $x_2 = x_4 = 0$ gives the particular solution $x_p = (1, 0, 1, 0)$, and indeed $Ax_p = (1, 3, 4)$.",
    "The complete solution is $x = (1, 0, 1, 0) + s(-2, 1, 0, 0) + t(-3, 0, -2, 1)$ for all numbers $s$ and $t$.",
    "(iii) $Ax = b$ has a solution exactly when $b$ is in the column space, so it has one for every $b$ exactly when the column space is all of $\\mathbb{R}^m$.",
    "If $r = m$, the column space is a subspace of $\\mathbb{R}^m$ of dimension $m$; a basis of it is $m$ independent vectors in $\\mathbb{R}^m$, which span $\\mathbb{R}^m$, so it is all of $\\mathbb{R}^m$.",
    "If the column space is all of $\\mathbb{R}^m$, its dimension $r$ is the dimension of $\\mathbb{R}^m$, which is $m$. So every $b$ can be reached exactly when $r = m$.",
  ].join("\n"),
  anchors: [
    {
      label: "complete",
      answer: [
        "(i) Elimination gives R = (1, 2, 0, 3; 0, 0, 1, 2; 0, 0, 0, 0): pivots in columns 1 and 3, rank 2.",
        "Column space basis: columns 1 and 3 of A, (1, 2, 3) and (0, 1, 1). Null space basis: (−2, 1, 0, 0) and (−3, 0, −2, 1).",
        "Dimensions: column space 2, row space 2, null space 2, left null space 1; rank + nullity = 2 + 2 = 4 columns.",
        "(ii) The last row of [R | d] reads 0 = b₃ − b₁ − b₂, so we need b₃ = b₁ + b₂. For b = (1, 3, 4): x_p = (1, 0, 1, 0), and x = x_p + s(−2, 1, 0, 0) + t(−3, 0, −2, 1).",
        "(iii) Ax = b is solvable exactly when b is in C(A). If r = m, C(A) is an m-dimensional subspace of ℝᵐ, so it is ℝᵐ and every b works.",
        "If every b works, C(A) = ℝᵐ, so r = dim C(A) = m.",
      ].join("\n"),
      scores: { definitions: 2, justified: 2, strategy: 2, conclusion: 2 },
      failsAt: null,
    },
    {
      label: "columns of R",
      answer: [
        "(i) R = (1, 2, 0, 3; 0, 0, 1, 2; 0, 0, 0, 0), rank 2.",
        "A basis of the column space is columns 1 and 3 of R, (1, 0, 0) and (0, 1, 0). The null space has basis (−2, 1, 0, 0) and (−3, 0, −2, 1).",
        "Dimensions 2, 2, 2 and 1, and 2 + 2 = 4.",
        "(ii) Solvable when b₃ = b₁ + b₂; for b = (1, 3, 4), x = (1, 0, 1, 0) + s(−2, 1, 0, 0) + t(−3, 0, −2, 1).",
        "(iii) If r = m the column space is all of ℝᵐ, and if every b is reached the column space is ℝᵐ, so r = m.",
      ].join("\n"),
      scores: { definitions: 1, justified: 1, strategy: 0, conclusion: 1 },
      failsAt: 2,
      failure: "non-sequitur",
    },
    {
      label: "one direction only",
      answer: [
        "(i) R = (1, 2, 0, 3; 0, 0, 1, 2; 0, 0, 0, 0). Rank 2; column space basis (1, 2, 3), (0, 1, 1); null space basis (−2, 1, 0, 0), (−3, 0, −2, 1).",
        "The four dimensions are 2, 2, 2 and 1, and 2 + 2 = 4.",
        "(ii) A zero row of R needs b₃ − b₁ − b₂ = 0. For b = (1, 3, 4) the complete solution is (1, 0, 1, 0) + s(−2, 1, 0, 0) + t(−3, 0, −2, 1).",
        "(iii) If r = m, the column space has dimension m inside ℝᵐ, so it is ℝᵐ, and Ax = b can be solved for every b. So this happens exactly when r = m.",
      ].join("\n"),
      scores: { definitions: 2, justified: 1, strategy: 1, conclusion: 1 },
      failsAt: 4,
      failure: "missing-case",
    },
    {
      label: "rank from the rows",
      answer: [
        "(i) A has three rows, so its rank is 3, and its column space is all of ℝ³.",
        "So Ax = b can be solved for every b, and the null space has dimension 4 − 3 = 1.",
        "(ii) There is no condition on b. For b = (1, 3, 4), x = (1, 0, 1, 0).",
        "(iii) Ax = b always has a solution when r = m, as here.",
      ].join("\n"),
      scores: { definitions: 0, justified: 0, strategy: 0, conclusion: 0 },
      failsAt: 1,
      failure: "non-sequitur",
    },
  ],
};

const MAPS: WrittenPart = {
  id: "maps-bases-orthogonality",
  title: "Linear maps, change of basis and orthogonality",
  prompt:
    "(i) On the space of polynomials of degree at most 2, let $T(p)(x) = p(x + 1)$. Prove that $T$ is linear, find its matrix in the basis $1, x, x^2$, and decide whether $T$ is invertible. (ii) $P = \\begin{pmatrix} \\tfrac{1}{2} & \\tfrac{1}{2} \\\\ \\tfrac{1}{2} & \\tfrac{1}{2} \\end{pmatrix}$ projects $\\mathbb{R}^2$ onto the line $y = x$. Find its matrix in the basis $b_1 = (1, 1)$, $b_2 = (1, -1)$, both by computing $M^{-1}PM$ and by saying what $P$ does to each $b_i$. (iii) For any $m \\times n$ matrix $A$, prove that its null space is the orthogonal complement of its row space in $\\mathbb{R}^n$.",
  answer: {
    kind: "written",
    genre: "proof",
    rubric: [
      {
        criterion: "definitions",
        guide:
          "A linear map keeps sums and multiples, T(p + q) = T(p) + T(q) and T(cp) = cT(p). Its matrix in a basis has as column j the coordinates of T of the j-th basis vector. The matrix in a new basis is M⁻¹PM with the new basis as the columns of M. The orthogonal complement of V is every vector perpendicular to all of V.",
        concepts: ["la2.linear-transformations", "la2.change-of-basis", "la2.orthogonal-complement"],
      },
      {
        criterion: "justified",
        guide:
          "(i) checks both rules for general p and q, finds T(1) = 1, T(x) = 1 + x, T(x²) = 1 + 2x + x², so the matrix has columns (1, 0, 0), (1, 1, 0), (1, 2, 1), and argues invertibility, by its determinant 1 or by the inverse p(x − 1). (ii) gets M⁻¹PM = diag(1, 0), and says Pb₁ = b₁ and Pb₂ = 0. (iii) shows a vector in the null space is perpendicular to every row and so to every combination of rows; and shows the reverse inclusion, by dimensions (r + (n − r) = n) or by showing a vector perpendicular to every row satisfies Ax = 0. Score 1 for one slip.",
        concepts: [
          "la2.linear-transformations",
          "la2.change-of-basis",
          "la2.orthogonal-subspaces",
          "la2.orthogonal-complement",
        ],
      },
      {
        criterion: "strategy",
        guide:
          "(iii) proves both inclusions, or one inclusion together with equal dimensions; perpendicular alone is not yet the complement. Score 1 when only orthogonality is shown.",
        concepts: ["la2.orthogonal-subspaces", "la2.orthogonal-complement"],
      },
      {
        criterion: "conclusion",
        guide:
          "States that T is linear and invertible with its matrix, that P becomes diag(1, 0) in the new basis, and that the null space is exactly the orthogonal complement of the row space.",
        concepts: ["la2.change-of-basis", "la2.orthogonal-complement"],
      },
    ],
  },
  solution: [
    "(i) For polynomials $p, q$ and a number $c$, $T(p + q)(x) = (p + q)(x + 1) = p(x + 1) + q(x + 1) = T(p)(x) + T(q)(x)$, and $T(cp)(x) = c\\,p(x + 1) = c\\,T(p)(x)$; so $T$ is linear.",
    "$T(1) = 1$, $T(x) = 1 + x$ and $T(x^2) = (x + 1)^2 = 1 + 2x + x^2$. Their coordinates are the columns of the matrix $\\begin{pmatrix} 1 & 1 & 1 \\\\ 0 & 1 & 2 \\\\ 0 & 0 & 1 \\end{pmatrix}$.",
    "That matrix is upper triangular with 1 on the diagonal, so its determinant is 1 and $T$ is invertible; its inverse is $p(x) \\mapsto p(x - 1)$.",
    "(ii) With $M = \\begin{pmatrix} 1 & 1 \\\\ 1 & -1 \\end{pmatrix}$, $PM = \\begin{pmatrix} 1 & 0 \\\\ 1 & 0 \\end{pmatrix}$ and $M^{-1} = \\tfrac{1}{2}\\begin{pmatrix} 1 & 1 \\\\ 1 & -1 \\end{pmatrix}$, so $M^{-1}PM = \\begin{pmatrix} 1 & 0 \\\\ 0 & 0 \\end{pmatrix}$.",
    "Directly: $b_1$ lies on the line, so $Pb_1 = b_1$, and $b_2$ is perpendicular to it, so $Pb_2 = 0$. Their coordinates, $(1, 0)$ and $(0, 0)$, are the columns of the same matrix.",
    "(iii) If $Ax = 0$, every row $a_i$ of $A$ has $a_i \\cdot x = 0$, so $x$ is perpendicular to every combination of the rows: the null space is inside the orthogonal complement of the row space.",
    "Conversely, if $x$ is perpendicular to the whole row space, it is perpendicular to each row, so each entry $a_i \\cdot x$ of $Ax$ is 0 and $x$ is in the null space.",
    "So the null space is exactly the orthogonal complement of the row space; and their dimensions, $n - r$ and $r$, add to $n$, as they must.",
  ].join("\n"),
  anchors: [
    {
      label: "complete",
      answer: [
        "(i) T(p + q)(x) = p(x + 1) + q(x + 1) = T(p)(x) + T(q)(x) and T(cp) = cT(p), so T is linear.",
        "T(1) = 1, T(x) = 1 + x, T(x²) = 1 + 2x + x², giving the matrix (1, 1, 1; 0, 1, 2; 0, 0, 1). Its determinant is 1, so T is invertible.",
        "(ii) M = (1, 1; 1, −1), M⁻¹ = ½(1, 1; 1, −1), and M⁻¹PM = (1, 0; 0, 0). Indeed Pb₁ = b₁ and Pb₂ = 0.",
        "(iii) If Ax = 0 then each row dotted with x is 0, so x is perpendicular to the row space.",
        "If x is perpendicular to the row space, each row dotted with x is 0, which says Ax = 0. So the null space is the orthogonal complement of the row space.",
      ].join("\n"),
      scores: { definitions: 2, justified: 2, strategy: 2, conclusion: 2 },
      failsAt: null,
    },
    {
      label: "perpendicular only",
      answer: [
        "(i) T keeps sums and multiples, since evaluating at x + 1 does. Its matrix is (1, 1, 1; 0, 1, 2; 0, 0, 1), with determinant 1, so T is invertible.",
        "(ii) M⁻¹PM = (1, 0; 0, 0), since Pb₁ = b₁ and Pb₂ = 0.",
        "(iii) If Ax = 0, x is perpendicular to every row, and so to every combination of rows. So the null space is the orthogonal complement of the row space.",
      ].join("\n"),
      scores: { definitions: 2, justified: 1, strategy: 1, conclusion: 1 },
      failsAt: 3,
      failure: "missing-case",
    },
    {
      label: "dimensions for the converse",
      answer: [
        "(i) T(p + q) = T(p) + T(q) and T(cp) = cT(p), as both sides are evaluated at x + 1. The columns are the coordinates of 1, 1 + x and 1 + 2x + x²: (1, 1, 1; 0, 1, 2; 0, 0, 1). It is invertible, with inverse p(x − 1).",
        "(ii) M⁻¹PM = ½(1, 1; 1, −1)(1, 0; 1, 0) = (1, 0; 0, 0).",
        "(iii) A null-space vector is perpendicular to every row, so N(A) lies in the complement of the row space, which has dimension n − r.",
        "N(A) also has dimension n − r, by rank–nullity, and a subspace inside another of the same dimension is all of it. So N(A) is the orthogonal complement.",
      ].join("\n"),
      scores: { definitions: 2, justified: 2, strategy: 2, conclusion: 1 },
      failsAt: null,
    },
    {
      label: "the matrix by rows",
      answer: [
        "(i) T(1) = 1, T(x) = 1 + x, T(x²) = 1 + 2x + x², so the matrix has rows (1, 0, 0), (1, 1, 0), (1, 2, 1), and it is invertible.",
        "(ii) The matrix of P in any basis is P itself, since P does not depend on the basis.",
        "(iii) A vector in N(A) is perpendicular to every row, so N(A) is the orthogonal complement of the row space.",
      ].join("\n"),
      scores: { definitions: 0, justified: 0, strategy: 1, conclusion: 1 },
      failsAt: 2,
      failure: "non-sequitur",
    },
  ],
};

const SQUARES: WrittenPart = {
  id: "least-squares-gram-schmidt",
  title: "Least squares and Gram–Schmidt",
  prompt:
    "(i) Find the line $y = C + Dt$ that best fits the points $(0, 6)$, $(1, 0)$ and $(2, 0)$ by least squares, its error vector $e$, and check that $e$ is perpendicular to the columns of $A$. (ii) $A$ is any matrix with independent columns and $P = A(A^\\mathsf{T}A)^{-1}A^\\mathsf{T}$. Prove that $P^\\mathsf{T} = P$ and $P^2 = P$, and that $b - Pb$ is perpendicular to every column of $A$. (iii) Apply Gram–Schmidt to the columns of the matrix $A$ of (i) to write $A = QR$, and solve $R\\hat{x} = Q^\\mathsf{T}b$ to find the line of (i) again.",
  answer: {
    kind: "written",
    genre: "proof",
    rubric: [
      {
        criterion: "definitions",
        guide:
          "Sets up A with rows (1, tᵢ) and b with the yᵢ, and the normal equations AᵀAx̂ = Aᵀb. A projection matrix is symmetric with P² = P. Gram–Schmidt makes orthonormal q's, each of length 1 and perpendicular to the others, and R = QᵀA is upper triangular.",
        concepts: ["la2.least-squares", "la2.projection-matrices", "la2.orthonormal", "la2.gram-schmidt"],
      },
      {
        criterion: "justified",
        guide:
          "(i) AᵀA = (3, 3; 3, 5), Aᵀb = (6, 0), so C = 5 and D = −3; e = (6, 0, 0) − (5, 2, −1) = (1, −2, 1), with Aᵀe = 0. (ii) uses (AᵀA)⁻¹ symmetric and the order of a product's transpose for Pᵀ = P, cancels (AᵀA)⁻¹AᵀA for P² = P, and shows Aᵀ(b − Pb) = Aᵀb − Aᵀb = 0. (iii) q₁ = (1, 1, 1)/√3, q₂ = (−1, 0, 1)/√2, R = (√3, √3; 0, √2), Qᵀb = (2√3, −3√2), and back substitution gives D = −3, C = 5. Score 1 for one slip.",
        concepts: ["la2.least-squares", "la2.projection-matrices", "la2.gram-schmidt"],
      },
      {
        criterion: "strategy",
        guide:
          "(ii) proves the general facts from the formula, for any A with independent columns, not from the example. (iii) subtracts from a₂ its projection onto q₁ before normalising.",
        concepts: ["la2.projection-matrices", "la2.gram-schmidt"],
      },
      {
        criterion: "conclusion",
        guide:
          "Gives the line y = 5 − 3t with e = (1, −2, 1), states the three facts of (ii), and the factors Q and R with the same line from them.",
        concepts: ["la2.least-squares", "la2.orthonormal"],
      },
    ],
  },
  solution: [
    "(i) With $A = \\begin{pmatrix} 1 & 0 \\\\ 1 & 1 \\\\ 1 & 2 \\end{pmatrix}$ and $b = (6, 0, 0)$, $A^\\mathsf{T}A = \\begin{pmatrix} 3 & 3 \\\\ 3 & 5 \\end{pmatrix}$ and $A^\\mathsf{T}b = (6, 0)$.",
    "Solving $3C + 3D = 6$ and $3C + 5D = 0$ gives $D = -3$ and $C = 5$: the line $y = 5 - 3t$.",
    "$A\\hat{x} = (5, 2, -1)$, so $e = b - A\\hat{x} = (1, -2, 1)$, and $A^\\mathsf{T}e = (1 - 2 + 1, 0 - 2 + 2) = (0, 0)$: $e$ is perpendicular to both columns.",
    "(ii) $A^\\mathsf{T}A$ is symmetric, so its inverse is too. Then $P^\\mathsf{T} = (A^\\mathsf{T})^\\mathsf{T}((A^\\mathsf{T}A)^{-1})^\\mathsf{T}A^\\mathsf{T} = A(A^\\mathsf{T}A)^{-1}A^\\mathsf{T} = P$.",
    "$P^2 = A(A^\\mathsf{T}A)^{-1}(A^\\mathsf{T}A)(A^\\mathsf{T}A)^{-1}A^\\mathsf{T} = A(A^\\mathsf{T}A)^{-1}A^\\mathsf{T} = P$.",
    "$A^\\mathsf{T}(b - Pb) = A^\\mathsf{T}b - A^\\mathsf{T}A(A^\\mathsf{T}A)^{-1}A^\\mathsf{T}b = A^\\mathsf{T}b - A^\\mathsf{T}b = 0$, so $b - Pb$ is perpendicular to every column of $A$.",
    "(iii) $q_1 = a_1/\\|a_1\\| = \\tfrac{1}{\\sqrt{3}}(1, 1, 1)$. Then $a_2 - (a_2 \\cdot q_1)q_1 = (0, 1, 2) - (1, 1, 1) = (-1, 0, 1)$, so $q_2 = \\tfrac{1}{\\sqrt{2}}(-1, 0, 1)$.",
    "$R = Q^\\mathsf{T}A = \\begin{pmatrix} \\sqrt{3} & \\sqrt{3} \\\\ 0 & \\sqrt{2} \\end{pmatrix}$, and indeed $\\sqrt{3}q_1 + \\sqrt{2}q_2 = (0, 1, 2)$.",
    "$Q^\\mathsf{T}b = (6/\\sqrt{3}, -6/\\sqrt{2}) = (2\\sqrt{3}, -3\\sqrt{2})$. Back substitution: $\\sqrt{2}D = -3\\sqrt{2}$ gives $D = -3$, and $\\sqrt{3}C + \\sqrt{3}D = 2\\sqrt{3}$ gives $C = 5$, the same line.",
  ].join("\n"),
  anchors: [
    {
      label: "complete",
      answer: [
        "(i) A = (1, 0; 1, 1; 1, 2), b = (6, 0, 0). AᵀA = (3, 3; 3, 5), Aᵀb = (6, 0), so C = 5, D = −3 and y = 5 − 3t.",
        "e = (6, 0, 0) − (5, 2, −1) = (1, −2, 1), and Aᵀe = (0, 0).",
        "(ii) (AᵀA)⁻¹ is symmetric, so Pᵀ = A((AᵀA)⁻¹)ᵀAᵀ = P. P² = A(AᵀA)⁻¹AᵀA(AᵀA)⁻¹Aᵀ = P. Aᵀ(b − Pb) = Aᵀb − Aᵀb = 0.",
        "(iii) q₁ = (1, 1, 1)/√3; a₂ − (a₂ · q₁)q₁ = (−1, 0, 1), so q₂ = (−1, 0, 1)/√2, and R = (√3, √3; 0, √2).",
        "Qᵀb = (2√3, −3√2), so √2 D = −3√2 gives D = −3 and √3(C + D) = 2√3 gives C = 5: the same line.",
      ].join("\n"),
      scores: { definitions: 2, justified: 2, strategy: 2, conclusion: 2 },
      failsAt: null,
    },
    {
      label: "brief reasons",
      answer: [
        "(i) AᵀA = (3, 3; 3, 5) and Aᵀb = (6, 0), so C = 5, D = −3; e = (1, −2, 1), and Aᵀe = 0.",
        "(ii) Pᵀ = P because AᵀA is symmetric; P² = P because the middle AᵀA cancels its inverse; and Aᵀ(b − Pb) = 0 for the same reason.",
        "(iii) q₁ = (1, 1, 1)/√3 and q₂ = (−1, 0, 1)/√2, with R = (√3, √3; 0, √2). Qᵀb = (2√3, −3√2), so D = −3 and C = 5.",
      ].join("\n"),
      scores: { definitions: 2, justified: 1, strategy: 2, conclusion: 2 },
      failsAt: null,
    },
    {
      label: "P² from the example",
      answer: [
        "(i) The normal equations give C = 5 and D = −3, with e = (1, −2, 1) perpendicular to both columns.",
        "(ii) For the A of (i), P = (5/6, 1/3, −1/6; 1/3, 1/3, 1/3; −1/6, 1/3, 5/6), which is symmetric, and squaring it gives P again. So Pᵀ = P and P² = P for every A.",
        "(iii) q₁ = (1, 1, 1)/√3, q₂ = (−1, 0, 1)/√2, and solving Rx̂ = Qᵀb gives C = 5, D = −3 again.",
      ].join("\n"),
      scores: { definitions: 1, justified: 1, strategy: 0, conclusion: 1 },
      failsAt: 2,
      failure: "quantifier-slip",
    },
    {
      label: "no projection subtracted",
      answer: [
        "(i) Solving Ax = b directly: the first point gives C = 6 and the second D = −6, so y = 6 − 6t, with e = (0, 0, 6).",
        "(ii) P = AA⁻¹(Aᵀ)⁻¹Aᵀ = I, so Pᵀ = P and P² = P.",
        "(iii) q₁ = (1, 1, 1)/√3 and q₂ = (0, 1, 2)/√5, so A = QR with R diagonal.",
      ].join("\n"),
      scores: { definitions: 0, justified: 0, strategy: 0, conclusion: 0 },
      failsAt: 1,
      failure: "non-sequitur",
    },
  ],
};

const EIGEN: WrittenPart = {
  id: "eigenvalues-symmetric",
  title: "Eigenvalues, diagonalisation and symmetric matrices",
  prompt:
    "(i) Let $A = \\begin{pmatrix} 4 & 1 \\\\ 2 & 3 \\end{pmatrix}$. Find its characteristic polynomial, its eigenvalues and eigenvectors, and write $A = X\\Lambda X^{-1}$. Use it to find $A^k(3, 0)$ for every whole number $k \\ge 0$. (ii) $S$ is a real symmetric matrix with $Sx = \\lambda x$ and $Sy = \\mu y$, where $x, y \\ne 0$ and $\\lambda \\ne \\mu$. Prove that $x$ and $y$ are perpendicular. (iii) For the quadratic form $f(x, y) = 5x^2 + 4xy + 2y^2$, find its symmetric matrix, prove that the matrix is positive definite, and describe the curve $f(x, y) = 1$: its shape, the directions of its axes and their half-lengths.",
  answer: {
    kind: "written",
    genre: "proof",
    rubric: [
      {
        criterion: "definitions",
        guide:
          "An eigenvector is a nonzero x with Ax = λx; the eigenvalues are the roots of det(A − λI) = 0. Diagonalisation puts the eigenvectors in the columns of X and the eigenvalues on the diagonal of Λ, in the same order. The symmetric matrix of ax² + 2bxy + cy² has b off the diagonal, half the coefficient of xy. Positive definite is xᵀSx > 0 for every x ≠ 0, or any of the equivalent tests.",
        concepts: [
          "la2.eigenvectors",
          "la2.characteristic-polynomial",
          "la2.diagonalisation",
          "la2.positive-definite",
          "la2.quadratic-forms",
        ],
      },
      {
        criterion: "justified",
        guide:
          "(i) λ² − 7λ + 10 = (λ − 5)(λ − 2), with eigenvectors along (1, 1) and (1, −2); (3, 0) = 2(1, 1) + (1, −2), so Aᵏ(3, 0) = 2·5ᵏ(1, 1) + 2ᵏ(1, −2). (ii) computes λxᵀy = (Sx)ᵀy = xᵀSᵀy = xᵀSy = μxᵀy, using Sᵀ = S, and divides by λ − μ ≠ 0. (iii) S = (5, 2; 2, 2), with leading determinants 5 and 6 or eigenvalues 6 and 1, so positive definite; the curve is an ellipse with axes along (2, 1) and (1, −2), half-lengths 1/√6 and 1. Score 1 for one slip.",
        concepts: ["la2.characteristic-polynomial", "la2.matrix-powers", "la2.spectral-theorem", "la2.quadratic-forms"],
      },
      {
        criterion: "strategy",
        guide:
          "(i) finds the powers through the eigenvectors, by writing the start in them or by XΛᵏX⁻¹, not by multiplying A out k times. (ii) moves S across the dot product with its transpose. (iii) reads the axes from the eigenvectors and the half-lengths as 1/√λ.",
        concepts: ["la2.matrix-powers", "la2.spectral-theorem", "la2.quadratic-forms"],
      },
      {
        criterion: "conclusion",
        guide:
          "Gives A = XΛX⁻¹ and the formula for Aᵏ(3, 0), states that x and y are perpendicular, and names the ellipse with its axes and half-lengths.",
        concepts: ["la2.diagonalisation", "la2.positive-definite"],
      },
    ],
  },
  solution: [
    "(i) $\\det(A - \\lambda I) = (4 - \\lambda)(3 - \\lambda) - 2 = \\lambda^2 - 7\\lambda + 10 = (\\lambda - 5)(\\lambda - 2)$, so the eigenvalues are 5 and 2.",
    "$A - 5I = \\begin{pmatrix} -1 & 1 \\\\ 2 & -2 \\end{pmatrix}$ sends $(1, 1)$ to 0, and $A - 2I = \\begin{pmatrix} 2 & 1 \\\\ 2 & 1 \\end{pmatrix}$ sends $(1, -2)$ to 0.",
    "So $A = X\\Lambda X^{-1}$ with $X = \\begin{pmatrix} 1 & 1 \\\\ 1 & -2 \\end{pmatrix}$ and $\\Lambda = \\begin{pmatrix} 5 & 0 \\\\ 0 & 2 \\end{pmatrix}$.",
    "$(3, 0) = 2(1, 1) + 1(1, -2)$, and each power of $A$ multiplies each eigenvector by its eigenvalue, so $A^k(3, 0) = 2 \\cdot 5^k(1, 1) + 2^k(1, -2) = (2 \\cdot 5^k + 2^k,\\ 2 \\cdot 5^k - 2^{k+1})$; at $k = 0$ this is $(3, 0)$.",
    "(ii) $\\lambda x^\\mathsf{T}y = (Sx)^\\mathsf{T}y = x^\\mathsf{T}S^\\mathsf{T}y = x^\\mathsf{T}Sy = \\mu x^\\mathsf{T}y$, using $S^\\mathsf{T} = S$.",
    "So $(\\lambda - \\mu)x^\\mathsf{T}y = 0$, and since $\\lambda \\ne \\mu$, $x^\\mathsf{T}y = 0$: $x$ and $y$ are perpendicular.",
    "(iii) $f(x, y) = 5x^2 + 2 \\cdot 2xy + 2y^2$ has $S = \\begin{pmatrix} 5 & 2 \\\\ 2 & 2 \\end{pmatrix}$. Its leading determinants are 5 and $10 - 4 = 6$, both positive, so $S$ is positive definite.",
    "Its eigenvalues are 6 and 1 (trace 7, determinant 6), along $(2, 1)$ and $(1, -2)$. In coordinates along the unit eigenvectors, $f = 6y_1^2 + y_2^2$.",
    "So $f = 1$ is an ellipse with axes along $(2, 1)$ and $(1, -2)$, reaching $1/\\sqrt{6}$ along $(2, 1)$ and 1 along $(1, -2)$.",
  ].join("\n"),
  anchors: [
    {
      label: "complete",
      answer: [
        "(i) det(A − λI) = λ² − 7λ + 10 = (λ − 5)(λ − 2). For 5, (1, 1); for 2, (1, −2). X = (1, 1; 1, −2), Λ = diag(5, 2).",
        "(3, 0) = 2(1, 1) + (1, −2), so Aᵏ(3, 0) = 2·5ᵏ(1, 1) + 2ᵏ(1, −2).",
        "(ii) λxᵀy = (Sx)ᵀy = xᵀSᵀy = xᵀSy = μxᵀy, since S is symmetric. So (λ − μ)xᵀy = 0 and, as λ ≠ μ, xᵀy = 0.",
        "(iii) S = (5, 2; 2, 2), with leading determinants 5 and 6, so it is positive definite.",
        "Eigenvalues 6 along (2, 1) and 1 along (1, −2), so f = 1 is an ellipse with half-length 1/√6 along (2, 1) and 1 along (1, −2).",
      ].join("\n"),
      scores: { definitions: 2, justified: 2, strategy: 2, conclusion: 2 },
      failsAt: null,
    },
    {
      label: "the xy coefficient doubled",
      answer: [
        "(i) λ² − 7λ + 10 = 0 gives 5 and 2, with eigenvectors (1, 1) and (1, −2), and Aᵏ(3, 0) = 2·5ᵏ(1, 1) + 2ᵏ(1, −2).",
        "(ii) λxᵀy = (Sx)ᵀy = xᵀSy = μxᵀy, so xᵀy = 0 since λ ≠ μ.",
        "(iii) S = (5, 4; 4, 2). Its determinant is 10 − 16 = −6, so S is not positive definite, and f = 1 is a hyperbola.",
      ].join("\n"),
      scores: { definitions: 1, justified: 1, strategy: 2, conclusion: 1 },
      failsAt: 3,
      failure: "unjustified-step",
    },
    {
      label: "powers multiplied out",
      answer: [
        "(i) The eigenvalues are 5 and 2, with eigenvectors (1, 1) and (1, −2), so A = XΛX⁻¹ with X = (1, 1; 1, −2).",
        "A(3, 0) = (12, 6), A²(3, 0) = (54, 42), and so on: each step multiplies by A.",
        "(ii) Since S is symmetric, (Sx)ᵀy = xᵀ(Sy), so λxᵀy = μxᵀy and xᵀy = 0 because λ ≠ μ.",
        "(iii) S = (5, 2; 2, 2) has eigenvalues 6 and 1, both positive, so it is positive definite, and f = 1 is an ellipse along (2, 1) and (1, −2) with half-lengths 1/√6 and 1.",
      ].join("\n"),
      scores: { definitions: 2, justified: 1, strategy: 1, conclusion: 1 },
      failsAt: null,
    },
    {
      label: "perpendicular assumed",
      answer: [
        "(i) Eigenvalues 5 and 2, eigenvectors (1, 1) and (1, −2), and Aᵏ(3, 0) = 2·5ᵏ(1, 1) + 2ᵏ(1, −2).",
        "(ii) A symmetric matrix has perpendicular eigenvectors, so x and y are perpendicular.",
        "(iii) S = (5, 2; 2, 2) is positive definite since its entries are positive, and f = 1 is an ellipse.",
      ].join("\n"),
      scores: { definitions: 1, justified: 0, strategy: 0, conclusion: 1 },
      failsAt: 2,
      failure: "circular-step",
    },
  ],
};

const SVD: WrittenPart = {
  id: "svd-low-rank-pca",
  title: "The SVD, low rank and PCA",
  prompt:
    "Let $A = \\begin{pmatrix} 0 & 1 \\\\ 1 & 1 \\\\ 1 & 0 \\end{pmatrix}$. (i) Find its singular values and its singular vectors $v_1, v_2$ and $u_1, u_2$, and its norm $\\|A\\|$. (ii) Find its best approximation $A_1$ of rank one, and $\\|A - A_1\\|$ and $\\|A - A_1\\|_F$. (iii) Find its pseudoinverse $A^+$. (iv) For the points $(0, 0)$, $(0, 3)$, $(1, 1)$ and $(3, 0)$, find the covariance matrix, the principal components and the share of the variance the first one explains. (v) Prove that for any data in $d$ measurements, not all equal, the first $k$ principal components explain at least $k/d$ of the total variance.",
  answer: {
    kind: "written",
    genre: "proof",
    rubric: [
      {
        criterion: "definitions",
        guide:
          "Singular values are the square roots of the eigenvalues of AᵀA, the vᵢ its unit eigenvectors and uᵢ = Avᵢ/σᵢ. ‖A‖ = σ₁. A₁ = σ₁u₁v₁ᵀ. A⁺ = VΣ⁺Uᵀ, or (AᵀA)⁻¹Aᵀ for independent columns. The covariance matrix is AᵀA/(n − 1) of the centred data, and the share of component k is λₖ over the sum of the eigenvalues.",
        concepts: ["la2.svd", "la2.svd-geometry", "la2.pseudoinverse", "la2.covariance-matrix", "la2.pca"],
      },
      {
        criterion: "justified",
        guide:
          "(i) AᵀA = (2, 1; 1, 2), eigenvalues 3 and 1, so σ₁ = √3, σ₂ = 1, v₁ = (1, 1)/√2, v₂ = (1, −1)/√2, u₁ = (1, 2, 1)/√6, u₂ = (−1, 0, 1)/√2, ‖A‖ = √3. (ii) A₁ = ½(1, 1; 2, 2; 1, 1), and by Eckart–Young both errors are σ₂ = 1. (iii) A⁺ = ⅓(−1, 1, 2; 2, 1, −1). (iv) mean (1, 1), C = (2, −1; −1, 2), components along (1, −1) and (1, 1) with variances 3 and 1, the first explaining 3/4. (v) uses λ₁ ≥ … ≥ λ_d ≥ 0 to bound the first k from below by kλₖ and the rest from above by (d − k)λₖ. Score 1 for one slip.",
        concepts: ["la2.svd", "la2.eckart-young", "la2.pseudoinverse", "la2.covariance-matrix", "la2.pca"],
      },
      {
        criterion: "strategy",
        guide:
          "(ii) uses Eckart–Young, or works out A − A₁ and its singular values, rather than guessing. (v) compares the average of the first k eigenvalues with the average of all d, through the eigenvalue λₖ that separates them, or an equivalent argument.",
        concepts: ["la2.eckart-young", "la2.pca"],
      },
      {
        criterion: "conclusion",
        guide:
          "Gives the singular values, vectors and norm, A₁ with both errors, A⁺, the covariance matrix with its components and the share 3/4, and states the bound of (v) for every k.",
        concepts: ["la2.svd-geometry", "la2.pca"],
      },
    ],
  },
  solution: [
    "(i) $A^\\mathsf{T}A = \\begin{pmatrix} 2 & 1 \\\\ 1 & 2 \\end{pmatrix}$ has eigenvalues 3 and 1, with unit eigenvectors $v_1 = \\tfrac{1}{\\sqrt{2}}(1, 1)$ and $v_2 = \\tfrac{1}{\\sqrt{2}}(1, -1)$. So $\\sigma_1 = \\sqrt{3}$ and $\\sigma_2 = 1$.",
    "$u_1 = Av_1/\\sigma_1 = \\tfrac{1}{\\sqrt{2}\\sqrt{3}}(1, 2, 1) = \\tfrac{1}{\\sqrt{6}}(1, 2, 1)$ and $u_2 = Av_2/\\sigma_2 = \\tfrac{1}{\\sqrt{2}}(-1, 0, 1)$. The norm is $\\|A\\| = \\sigma_1 = \\sqrt{3}$.",
    "(ii) $A_1 = \\sigma_1u_1v_1^\\mathsf{T} = \\sqrt{3} \\cdot \\tfrac{1}{\\sqrt{12}}\\begin{pmatrix} 1 & 1 \\\\ 2 & 2 \\\\ 1 & 1 \\end{pmatrix} = \\tfrac{1}{2}\\begin{pmatrix} 1 & 1 \\\\ 2 & 2 \\\\ 1 & 1 \\end{pmatrix}$.",
    "$A - A_1 = \\sigma_2u_2v_2^\\mathsf{T}$ has one singular value, $\\sigma_2 = 1$, so $\\|A - A_1\\| = 1$ and $\\|A - A_1\\|_F = 1$; by Eckart–Young no matrix of rank one comes closer.",
    "(iii) The columns of $A$ are independent, so $A^+ = (A^\\mathsf{T}A)^{-1}A^\\mathsf{T} = \\tfrac{1}{3}\\begin{pmatrix} 2 & -1 \\\\ -1 & 2 \\end{pmatrix}\\begin{pmatrix} 0 & 1 & 1 \\\\ 1 & 1 & 0 \\end{pmatrix} = \\tfrac{1}{3}\\begin{pmatrix} -1 & 1 & 2 \\\\ 2 & 1 & -1 \\end{pmatrix}$.",
    "(iv) The mean is $(1, 1)$, and the centred points are $(-1, -1)$, $(-1, 2)$, $(0, 0)$, $(2, -1)$. Dividing by $n - 1 = 3$, $C = \\tfrac{1}{3}\\begin{pmatrix} 6 & -3 \\\\ -3 & 6 \\end{pmatrix} = \\begin{pmatrix} 2 & -1 \\\\ -1 & 2 \\end{pmatrix}$.",
    "$C$ has eigenvalues 3 along $(1, -1)$ and 1 along $(1, 1)$: the principal components are $\\tfrac{1}{\\sqrt{2}}(1, -1)$ and $\\tfrac{1}{\\sqrt{2}}(1, 1)$, and the first explains $3/(3 + 1) = 3/4$ of the variance.",
    "(v) Let the eigenvalues of the covariance matrix be $\\lambda_1 \\ge \\dots \\ge \\lambda_d \\ge 0$, with $S = \\lambda_1 + \\dots + \\lambda_k$ and total $T = \\lambda_1 + \\dots + \\lambda_d > 0$, since the data are not all equal.",
    "Each of the $k$ terms of $S$ is at least $\\lambda_k$, so $S \\ge k\\lambda_k$; each of the $d - k$ terms of $T - S$ is at most $\\lambda_k$, so $T - S \\le (d - k)\\lambda_k$.",
    "So $k(T - S) \\le k(d - k)\\lambda_k \\le (d - k)S$, which rearranges to $kT \\le dS$, that is $S/T \\ge k/d$.",
  ].join("\n"),
  anchors: [
    {
      label: "complete",
      answer: [
        "(i) AᵀA = (2, 1; 1, 2), eigenvalues 3 and 1: σ₁ = √3, σ₂ = 1, v₁ = (1, 1)/√2, v₂ = (1, −1)/√2, u₁ = Av₁/√3 = (1, 2, 1)/√6, u₂ = Av₂ = (−1, 0, 1)/√2. ‖A‖ = √3.",
        "(ii) A₁ = σ₁u₁v₁ᵀ = ½(1, 1; 2, 2; 1, 1). A − A₁ = σ₂u₂v₂ᵀ, so ‖A − A₁‖ = ‖A − A₁‖_F = 1.",
        "(iii) A⁺ = (AᵀA)⁻¹Aᵀ = ⅓(−1, 1, 2; 2, 1, −1).",
        "(iv) Mean (1, 1); centred points (−1, −1), (−1, 2), (0, 0), (2, −1); C = (2, −1; −1, 2), with eigenvalues 3 along (1, −1) and 1 along (1, 1). The first component explains 3/4.",
        "(v) With λ₁ ≥ … ≥ λ_d ≥ 0, S the first k and T the total: S ≥ kλₖ and T − S ≤ (d − k)λₖ, so k(T − S) ≤ (d − k)S, which gives S/T ≥ k/d.",
      ].join("\n"),
      scores: { definitions: 2, justified: 2, strategy: 2, conclusion: 2 },
      failsAt: null,
    },
    {
      label: "eigenvalues for singular values",
      answer: [
        "(i) The singular values are the eigenvalues of AᵀA = (2, 1; 1, 2): 3 and 1. So ‖A‖ = 3.",
        "(ii) A₁ = 3u₁v₁ᵀ with u₁ = (1, 2, 1)/√6 and v₁ = (1, 1)/√2, and the error is 1.",
        "(iii) A⁺ = ⅓(−1, 1, 2; 2, 1, −1).",
        "(iv) C = (2, −1; −1, 2), components (1, −1) and (1, 1), and the first explains 3/4.",
        "(v) The first k eigenvalues are the largest, so their share is at least k/d.",
      ].join("\n"),
      scores: { definitions: 0, justified: 1, strategy: 0, conclusion: 1 },
      failsAt: 1,
      failure: "unjustified-step",
    },
    {
      label: "covariance not centred",
      answer: [
        "(i) σ₁ = √3 and σ₂ = 1, from AᵀA = (2, 1; 1, 2), with v₁ = (1, 1)/√2, v₂ = (1, −1)/√2, u₁ = (1, 2, 1)/√6, u₂ = (−1, 0, 1)/√2, and ‖A‖ = √3.",
        "(ii) A₁ = ½(1, 1; 2, 2; 1, 1), with both errors σ₂ = 1 by Eckart–Young.",
        "(iii) A⁺ = ⅓(−1, 1, 2; 2, 1, −1).",
        "(iv) Without centring, the points give C = ⅓(10, 1; 1, 10), with components along (1, 1) and (1, −1); the first explains 11/20.",
        "(v) S ≥ kλₖ and T − S ≤ (d − k)λₖ, so S/T ≥ k/d.",
      ].join("\n"),
      scores: { definitions: 1, justified: 1, strategy: 2, conclusion: 1 },
      failsAt: 4,
      failure: "unjustified-step",
    },
  ],
};

/**
 * Mini-capstone for Linear algebra II: six proofs and computations that
 * gather the module's thirty-one ideas, from subspaces and bases to the
 * SVD and principal component analysis.
 */
export const mathematics4: CapstoneSpec = {
  id: "mathematics-4",
  kind: "mini",
  title: "Spaces, eigenvalues and the SVD, proved",
  module: "mathematics-4",
  closes: [
    "la2.vector-spaces",
    "la2.subspaces",
    "la2.independence",
    "la2.basis",
    "la2.dimension",
    "la2.column-null-space",
    "la2.rank",
    "la2.rank-nullity",
    "la2.rref",
    "la2.complete-solution",
    "la2.linear-transformations",
    "la2.change-of-basis",
    "la2.orthogonal-subspaces",
    "la2.orthogonal-complement",
    "la2.projection-matrices",
    "la2.least-squares",
    "la2.orthonormal",
    "la2.gram-schmidt",
    "la2.eigenvectors",
    "la2.characteristic-polynomial",
    "la2.diagonalisation",
    "la2.matrix-powers",
    "la2.spectral-theorem",
    "la2.positive-definite",
    "la2.quadratic-forms",
    "la2.svd",
    "la2.svd-geometry",
    "la2.eckart-young",
    "la2.pseudoinverse",
    "la2.covariance-matrix",
    "la2.pca",
  ],
  minutes: 150,
  dek: "A subspace with its basis and independence kept, the four subspaces of one matrix with every solution of its system, a map and a projection in new bases with the row space's complement, a line fitted twice by least squares and by Gram–Schmidt, eigenvalues with the powers and the ellipse they govern, and the SVD carried through low rank, the pseudoinverse and PCA.",
  brief: [
    "This mini-capstone closes the Linear algebra II module. It asks you to do at length, and unaided, what the module's lessons taught one piece at a time: prove facts about subspaces, bases and dimension, find the four subspaces of a matrix and every solution of its system, work with linear maps in different bases and with orthogonal complements, fit by least squares, diagonalise and classify, and use the singular value decomposition from its geometry to principal component analysis.",
    "There are six parts:",
    [
      "1. **Subspaces and bases.** The matrices with trace 0 as a subspace, with a basis and its dimension, and independence kept when vectors are added in pairs.",
      "2. **The four subspaces and the complete solution.** Elimination on one matrix, the dimensions of its four subspaces, every solution of a system, and when every system can be solved.",
      "3. **Linear maps, change of basis and orthogonality.** A shift of polynomials as a matrix, a projection made diagonal by a new basis, and the null space as the row space's orthogonal complement.",
      "4. **Least squares and Gram–Schmidt.** A best line, the facts every projection matrix obeys, and the same line again from $A = QR$.",
      "5. **Eigenvalues, diagonalisation and symmetric matrices.** Powers from eigenvectors, why a symmetric matrix has perpendicular eigenvectors, and the ellipse of a positive definite form.",
      "6. **The SVD, low rank and PCA.** One matrix's SVD, its best approximation of rank one and its pseudoinverse, the principal components of four points, and a bound on what the first components explain.",
    ].join("\n"),
    "Set aside about two hours and a half. Your answers save as you write, so you can leave and come back. Write each proof in full sentences, with a reason for every step that is not routine, and show the working of each computation.",
    "**How it is graded.** Each part is graded against the rubric shown with it, each criterion 0, 1 or 2. To pass, every criterion needs at least 1, no step may fail, and the total must reach 75 per cent. Grading takes a few minutes, and you can leave the page meanwhile.",
    "**If it does not pass yet.** You see what fell short, and can submit twice more. After three tries it opens again three days later. The ideas behind a low mark come back in your reviews.",
    "**Help.** The tutor gives hints only, never answers.",
  ].join("\n\n"),
  parts: [SPACES, SOLUTIONS, MAPS, SQUARES, EIGEN, SVD],
};

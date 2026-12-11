import type { CapstoneSpec, WrittenPart } from "./types";

const VECTORS: WrittenPart = {
  id: "vectors-dot-product",
  title: "Vectors and the dot product",
  prompt:
    "Vectors here are in $\\mathbb{R}^n$, with length $|v| = \\sqrt{v \\cdot v}$. (i) Prove the parallelogram law: $|u + v|^2 + |u - v|^2 = 2|u|^2 + 2|v|^2$ for all vectors $u$ and $v$. (ii) Prove the triangle inequality, $|u + v| \\le |u| + |v|$ for all vectors $u$ and $v$, using the Cauchy–Schwarz inequality $|u \\cdot v| \\le |u||v|$. (iii) For a vector $u \\ne 0$, the projection of $v$ onto $u$ is $p = \\frac{u \\cdot v}{u \\cdot u}\\,u$. Prove that $v - p$ is perpendicular to $u$.",
  answer: {
    kind: "written",
    genre: "proof",
    rubric: [
      {
        criterion: "definitions",
        guide:
          "Works from |v|² = v · v and the rules of the dot product: it is symmetric, u · v = v · u, and it distributes over addition and scalar multiples. Writes |u + v|² as (u + v) · (u + v), never as |u|² + |v|², which holds only when u and v are perpendicular. In (iii), perpendicular means a dot product of 0.",
        concepts: ["la.vectors", "la.dot-product", "la.length"],
      },
      {
        criterion: "justified",
        guide:
          "(i) expands both squares correctly, |u ± v|² = |u|² ± 2u · v + |v|², and adds them so that the 2u · v terms cancel. (ii) bounds |u + v|² = |u|² + 2u · v + |v|² above by |u|² + 2|u||v| + |v|² = (|u| + |v|)², using u · v ≤ |u · v| ≤ |u||v|. (iii) works out (v − p) · u = u · v − (u · v / u · u)(u · u) = 0, using that u · u ≠ 0 because u ≠ 0. Score 1 for one slip, such as a sign lost in an expansion.",
        concepts: ["la.dot-product", "la.cauchy-schwarz", "la.projection"],
      },
      {
        criterion: "strategy",
        guide:
          "(ii) compares the squares, then takes square roots, and says why that is allowed: |u + v| and |u| + |v| are both at least 0, and for numbers at least 0, a² ≤ b² gives a ≤ b. Score 1 when the square roots are taken with no word on signs, and 1 when the bound from Cauchy–Schwarz is used in the wrong direction.",
        concepts: ["la.length", "la.cauchy-schwarz"],
      },
      {
        criterion: "conclusion",
        guide:
          "States each result for all vectors u and v: the parallelogram law, the triangle inequality, and that v − p is perpendicular to u, each following from what was shown.",
        concepts: ["la.vectors", "la.projection"],
      },
    ],
  },
  solution: [
    "(i) Since $|w|^2 = w \\cdot w$ for every vector $w$, and the dot product is symmetric and distributes over addition, $|u + v|^2 = (u + v) \\cdot (u + v) = u \\cdot u + 2\\, u \\cdot v + v \\cdot v = |u|^2 + 2\\, u \\cdot v + |v|^2$.",
    "In the same way, $|u - v|^2 = |u|^2 - 2\\, u \\cdot v + |v|^2$.",
    "Adding the two, the terms $\\pm 2\\, u \\cdot v$ cancel, and $|u + v|^2 + |u - v|^2 = 2|u|^2 + 2|v|^2$ for all $u$ and $v$.",
    "(ii) As in (i), $|u + v|^2 = |u|^2 + 2\\, u \\cdot v + |v|^2$.",
    "By Cauchy–Schwarz, $u \\cdot v \\le |u \\cdot v| \\le |u||v|$, so $|u + v|^2 \\le |u|^2 + 2|u||v| + |v|^2 = (|u| + |v|)^2$.",
    "Both $|u + v|$ and $|u| + |v|$ are at least 0, and for numbers $a, b \\ge 0$, $a^2 \\le b^2$ gives $a \\le b$, since $a > b \\ge 0$ would give $a^2 > b^2$.",
    "Hence $|u + v| \\le |u| + |v|$ for all vectors $u$ and $v$.",
    "(iii) As $u \\ne 0$, $u \\cdot u = |u|^2$ is not 0, so $p$ is defined. By the rules of the dot product, $(v - p) \\cdot u = v \\cdot u - \\frac{u \\cdot v}{u \\cdot u}\\,(u \\cdot u) = u \\cdot v - u \\cdot v = 0$.",
    "A dot product of 0 means perpendicular, so $v - p$ is perpendicular to $u$.",
  ].join("\n"),
  anchors: [
    {
      label: "complete",
      answer: [
        "(i) $|u + v|^2 = (u + v) \\cdot (u + v) = u \\cdot u + 2\\, u \\cdot v + v \\cdot v = |u|^2 + 2\\, u \\cdot v + |v|^2$, as the dot product is symmetric and distributes over addition.",
        "Likewise $|u - v|^2 = |u|^2 - 2\\, u \\cdot v + |v|^2$, and adding the two, the $u \\cdot v$ terms cancel: $|u + v|^2 + |u - v|^2 = 2|u|^2 + 2|v|^2$.",
        "(ii) By Cauchy–Schwarz, $u \\cdot v \\le |u||v|$, so $|u + v|^2 = |u|^2 + 2\\, u \\cdot v + |v|^2 \\le |u|^2 + 2|u||v| + |v|^2 = (|u| + |v|)^2$.",
        "Both $|u + v|$ and $|u| + |v|$ are at least 0, and for numbers at least 0 a smaller square means a smaller number, so $|u + v| \\le |u| + |v|$.",
        "(iii) $(v - p) \\cdot u = v \\cdot u - \\frac{u \\cdot v}{u \\cdot u}\\,(u \\cdot u) = 0$, as $u \\cdot u \\ne 0$ for $u \\ne 0$, so $v - p$ is perpendicular to $u$.",
      ].join("\n"),
      scores: { definitions: 2, justified: 2, strategy: 2, conclusion: 2 },
      failsAt: null,
    },
    {
      label: "the cross term dropped",
      answer: [
        "(i) $|u + v|^2 = |u|^2 + |v|^2$ and $|u - v|^2 = |u|^2 + |v|^2$.",
        "Adding them gives $|u + v|^2 + |u - v|^2 = 2|u|^2 + 2|v|^2$.",
        "(ii) $|u + v|^2 = |u|^2 + 2\\, u \\cdot v + |v|^2 \\le |u|^2 + 2|u||v| + |v|^2 = (|u| + |v|)^2$, by Cauchy–Schwarz.",
        "Taking square roots of both sides, which are not negative, $|u + v| \\le |u| + |v|$.",
        "(iii) $(v - p) \\cdot u = v \\cdot u - \\frac{u \\cdot v}{u \\cdot u}\\,(u \\cdot u) = 0$, as $u \\cdot u \\ne 0$ for $u \\ne 0$, so $v - p$ is perpendicular to $u$.",
      ].join("\n"),
      scores: { definitions: 0, justified: 1, strategy: 2, conclusion: 1 },
      failsAt: 1,
      failure: "unjustified-step",
    },
    {
      label: "square roots with no word on signs",
      answer: [
        "(i) Expanding with the rules of the dot product, $|u \\pm v|^2 = (u \\pm v) \\cdot (u \\pm v) = |u|^2 \\pm 2\\, u \\cdot v + |v|^2$.",
        "Adding the two cases cancels $\\pm 2\\, u \\cdot v$ and leaves $2|u|^2 + 2|v|^2$.",
        "(ii) $|u + v|^2 = |u|^2 + 2\\, u \\cdot v + |v|^2 \\le |u|^2 + 2|u||v| + |v|^2 = (|u| + |v|)^2$, by Cauchy–Schwarz.",
        "So $|u + v| \\le |u| + |v|$.",
        "(iii) $(v - p) \\cdot u = v \\cdot u - \\frac{u \\cdot v}{u \\cdot u}\\,(u \\cdot u) = 0$, as $u \\cdot u \\ne 0$ for $u \\ne 0$, so $v - p$ is perpendicular to $u$.",
      ].join("\n"),
      scores: { definitions: 2, justified: 2, strategy: 1, conclusion: 2 },
      failsAt: null,
    },
    {
      label: "Cauchy–Schwarz turned round",
      answer: [
        "(i) By the rules of the dot product, $|u + v|^2 = |u|^2 + 2\\, u \\cdot v + |v|^2$ and $|u - v|^2 = |u|^2 - 2\\, u \\cdot v + |v|^2$, so their sum is $2|u|^2 + 2|v|^2$.",
        "(ii) By Cauchy–Schwarz, $u \\cdot v \\ge -|u||v|$.",
        "So $|u + v|^2 = |u|^2 + 2\\, u \\cdot v + |v|^2 \\ge |u|^2 - 2|u||v| + |v|^2 = (|u| - |v|)^2$.",
        "Taking square roots, $|u + v| \\le |u| + |v|$.",
        "(iii) $(v - p) \\cdot u = v \\cdot u - \\frac{u \\cdot v}{u \\cdot u}\\,(u \\cdot u) = 0$, as $u \\cdot u \\ne 0$ for $u \\ne 0$, so $v - p$ is perpendicular to $u$.",
      ].join("\n"),
      scores: { definitions: 2, justified: 0, strategy: 1, conclusion: 1 },
      failsAt: 4,
      failure: "non-sequitur",
    },
  ],
};

const MATRICES: WrittenPart = {
  id: "matrices-products",
  title: "Matrices and their products",
  prompt:
    "(i) $A$ is an $m \\times n$ matrix. Prove from the definition of a matrix times a vector that $A(cx + dy) = c\\,Ax + d\\,Ay$ for all vectors $x$ and $y$ in $\\mathbb{R}^n$ and all numbers $c$ and $d$. (ii) $A$ and $B$ are $n \\times n$ matrices with $AB = BA$. Prove that $(A + B)^2 = A^2 + 2AB + B^2$. Then give two $2 \\times 2$ matrices for which this equation fails, and show that it does. (iii) $A$ is $10 \\times 100$, $B$ is $100 \\times 5$ and $C$ is $5 \\times 50$. A product of an $m \\times n$ and an $n \\times p$ matrix takes $mnp$ multiplications. Which of $(AB)C$ and $A(BC)$ takes fewer, how many fewer, and why are the two the same matrix?",
  answer: {
    kind: "written",
    genre: "proof",
    rubric: [
      {
        criterion: "definitions",
        guide:
          "(i) works from the definition: the i-th entry of Ax is the sum over j of aᵢⱼxⱼ, row i of A dotted with x, or equally Ax is the combination of A's columns with weights from x. (ii) reads (A + B)² as (A + B)(A + B) and A² as AA. (iii) counts mnp for each product, having found the sizes of AB, 10 × 5, and of BC, 100 × 50.",
        concepts: ["la.matrix-vector", "la.matrix-multiply", "la.linear-combinations", "la.matmul-cost"],
      },
      {
        criterion: "justified",
        guide:
          "(i) shows, for every entry i, that the sum over j of aᵢⱼ(cxⱼ + dyⱼ) splits as c times the sum of aᵢⱼxⱼ plus d times the sum of aᵢⱼyⱼ, or does the same with columns, for a matrix of any size. (ii) expands with the distributive law to A² + AB + BA + B², keeping AB and BA apart, and only then uses AB = BA. Score 0 when AB and BA are merged as if all matrices commuted; score 1 when a step is asserted without its reason. (iii) gets 5,000 + 2,500 = 7,500 multiplications for (AB)C and 25,000 + 50,000 = 75,000 for A(BC), and says they are the same matrix because matrix multiplication is associative.",
        concepts: ["la.matrix-vector", "la.linear-maps", "la.matrix-algebra", "la.matmul-cost"],
      },
      {
        criterion: "strategy",
        guide:
          "(ii) gives two specific 2 × 2 matrices with AB ≠ BA and shows by working them out that the two sides differ, either by computing both sides or by computing BA − AB, which is their difference. A claim that the equation fails, with no matrices worked out, or matrices that commute, scores 0.",
        concepts: ["la.matrix-multiply", "la.matrix-algebra"],
      },
      {
        criterion: "conclusion",
        guide:
          "States that a matrix times a vector is linear for every matrix, that the identity holds whenever AB = BA, and that the example shows it can fail otherwise; and that (AB)C is the cheaper order, by 67,500 multiplications.",
        concepts: ["la.linear-maps", "la.matrix-algebra", "la.matmul-cost"],
      },
    ],
  },
  solution: [
    "(i) For each $i$ from 1 to $m$, the $i$-th entry of $A(cx + dy)$ is $\\sum_{j=1}^{n} a_{ij}(c x_j + d y_j)$.",
    "Multiplying out and splitting the sum, this is $c \\sum_j a_{ij} x_j + d \\sum_j a_{ij} y_j$, which is the $i$-th entry of $c\\,Ax + d\\,Ay$.",
    "The two vectors agree in every entry, so $A(cx + dy) = c\\,Ax + d\\,Ay$.",
    "(ii) Matrix multiplication distributes over addition, so $(A + B)^2 = (A + B)(A + B) = A^2 + AB + BA + B^2$.",
    "Since $AB = BA$, $AB + BA = 2AB$, and so $(A + B)^2 = A^2 + 2AB + B^2$.",
    "Without $AB = BA$ it can fail. Take $A = \\begin{pmatrix} 1 & 0 \\\\ 0 & 0 \\end{pmatrix}$ and $B = \\begin{pmatrix} 0 & 1 \\\\ 0 & 0 \\end{pmatrix}$. Then $AB = B$, $BA = 0$, $A^2 = A$ and $B^2 = 0$.",
    "So $(A + B)^2 = \\begin{pmatrix} 1 & 1 \\\\ 0 & 0 \\end{pmatrix}^2 = \\begin{pmatrix} 1 & 1 \\\\ 0 & 0 \\end{pmatrix}$, while $A^2 + 2AB + B^2 = \\begin{pmatrix} 1 & 2 \\\\ 0 & 0 \\end{pmatrix}$. They differ in row 1, column 2, because $AB + BA = B$ is not $2AB = 2B$.",
    "(iii) $AB$ is $10 \\times 5$ and takes $10 \\cdot 100 \\cdot 5 = 5000$ multiplications, and then $(AB)C$ takes $10 \\cdot 5 \\cdot 50 = 2500$ more: $7500$ in all.",
    "$BC$ is $100 \\times 50$ and takes $100 \\cdot 5 \\cdot 50 = 25000$, and then $A(BC)$ takes $10 \\cdot 100 \\cdot 50 = 50000$ more: $75000$ in all. So $(AB)C$ takes $67500$ fewer, a tenth as many.",
    "The two are the same matrix because matrix multiplication is associative: $(AB)C = A(BC)$, each doing $C$, then $B$, then $A$.",
  ].join("\n"),
  anchors: [
    {
      label: "complete",
      answer: [
        "(i) The $i$-th entry of $A(cx + dy)$ is $\\sum_j a_{ij}(c x_j + d y_j) = c \\sum_j a_{ij} x_j + d \\sum_j a_{ij} y_j$, which is the $i$-th entry of $c\\,Ax + d\\,Ay$. This holds for every $i$, so $A(cx + dy) = c\\,Ax + d\\,Ay$.",
        "(ii) By the distributive law, $(A + B)^2 = (A + B)(A + B) = A^2 + AB + BA + B^2$.",
        "As $AB = BA$, the middle terms are $2AB$, so $(A + B)^2 = A^2 + 2AB + B^2$.",
        "For $A = \\begin{pmatrix} 1 & 0 \\\\ 0 & 0 \\end{pmatrix}$ and $B = \\begin{pmatrix} 0 & 1 \\\\ 0 & 0 \\end{pmatrix}$: $A + B = \\begin{pmatrix} 1 & 1 \\\\ 0 & 0 \\end{pmatrix}$, whose square is itself, while $A^2 = A$, $AB = B$ and $B^2 = 0$ give $A^2 + 2AB + B^2 = \\begin{pmatrix} 1 & 2 \\\\ 0 & 0 \\end{pmatrix}$.",
        "The two differ in row 1, column 2, so without $AB = BA$ the equation can fail; here $BA = 0$, which is not $AB$.",
        "(iii) $(AB)C$ takes $10 \\cdot 100 \\cdot 5 + 10 \\cdot 5 \\cdot 50 = 7500$ multiplications and $A(BC)$ takes $100 \\cdot 5 \\cdot 50 + 10 \\cdot 100 \\cdot 50 = 75000$, so $(AB)C$ takes $67500$ fewer; they are the same matrix because matrix multiplication is associative.",
      ].join("\n"),
      scores: { definitions: 2, justified: 2, strategy: 2, conclusion: 2 },
      failsAt: null,
    },
    {
      label: "every pair of matrices taken to commute",
      answer: [
        "(i) $A(cx + dy) = Acx + Ady = c\\,Ax + d\\,Ay$, since numbers can be moved past matrices.",
        "(ii) $(A + B)^2 = A^2 + 2AB + B^2$, by expanding the bracket as for numbers.",
        "It fails for matrices that do not commute, since then $AB \\ne BA$.",
        "(iii) $(AB)C$ takes $10 \\cdot 100 \\cdot 5 + 10 \\cdot 5 \\cdot 50 = 7500$ multiplications and $A(BC)$ takes $100 \\cdot 5 \\cdot 50 + 10 \\cdot 100 \\cdot 50 = 75000$, so $(AB)C$ takes $67500$ fewer; they are the same matrix because matrix multiplication is associative.",
      ].join("\n"),
      scores: { definitions: 1, justified: 0, strategy: 0, conclusion: 1 },
      failsAt: 2,
      failure: "unjustified-step",
    },
    {
      label: "the difference BA − AB",
      answer: [
        "(i) Writing $a_j$ for column $j$ of $A$, $Ax = \\sum_j x_j a_j$, so $A(cx + dy) = \\sum_j (c x_j + d y_j) a_j = c \\sum_j x_j a_j + d \\sum_j y_j a_j = c\\,Ax + d\\,Ay$.",
        "(ii) Multiplying out, $(A + B)^2 = A^2 + AB + BA + B^2$, so $(A + B)^2 - (A^2 + 2AB + B^2) = BA - AB$.",
        "When $AB = BA$ this difference is 0, which proves the identity.",
        "For $A = \\begin{pmatrix} 1 & 0 \\\\ 0 & 0 \\end{pmatrix}$ and $B = \\begin{pmatrix} 0 & 1 \\\\ 0 & 0 \\end{pmatrix}$, $AB = \\begin{pmatrix} 0 & 1 \\\\ 0 & 0 \\end{pmatrix}$ and $BA = \\begin{pmatrix} 0 & 0 \\\\ 0 & 0 \\end{pmatrix}$, so $BA - AB$ is not 0 and the identity fails for them.",
        "(iii) $(AB)C$ takes $10 \\cdot 100 \\cdot 5 + 10 \\cdot 5 \\cdot 50 = 7500$ multiplications and $A(BC)$ takes $100 \\cdot 5 \\cdot 50 + 10 \\cdot 100 \\cdot 50 = 75000$, so $(AB)C$ takes $67500$ fewer; they are the same matrix because matrix multiplication is associative.",
      ].join("\n"),
      scores: { definitions: 2, justified: 2, strategy: 2, conclusion: 2 },
      failsAt: null,
    },
    {
      label: "linearity shown for 2 by 2 only",
      answer: [
        "(i) Take $A = \\begin{pmatrix} a & b \\\\ p & q \\end{pmatrix}$. The first entry of $A(cx + dy)$ is $a(cx_1 + dy_1) + b(cx_2 + dy_2) = c(ax_1 + bx_2) + d(ay_1 + by_2)$, and the second entry works the same way.",
        "So $A(cx + dy) = c\\,Ax + d\\,Ay$ for every matrix $A$.",
        "(ii) $(A + B)^2 = A^2 + AB + BA + B^2$, and $AB = BA$ turns the middle into $2AB$.",
        "With $A = \\begin{pmatrix} 1 & 0 \\\\ 0 & 0 \\end{pmatrix}$ and $B = \\begin{pmatrix} 0 & 1 \\\\ 0 & 0 \\end{pmatrix}$, $AB = B$ but $BA = 0$, so $AB + BA = B$, not $2B = 2AB$, and the identity fails.",
        "(iii) $(AB)C$ takes $10 \\cdot 100 \\cdot 5 + 10 \\cdot 5 \\cdot 50 = 7500$ multiplications and $A(BC)$ takes $100 \\cdot 5 \\cdot 50 + 10 \\cdot 100 \\cdot 50 = 75000$, so $(AB)C$ takes $67500$ fewer; they are the same matrix because matrix multiplication is associative.",
      ].join("\n"),
      scores: { definitions: 2, justified: 1, strategy: 2, conclusion: 1 },
      failsAt: 2,
      failure: "quantifier-slip",
    },
  ],
};

const SYSTEMS: WrittenPart = {
  id: "systems-elimination",
  title: "Systems and elimination",
  prompt:
    "(i) $x_1$ and $x_2$ are two different solutions of $Ax = b$. Prove that $x_1 + t(x_2 - x_1)$ is a solution for every number $t$, and that different values of $t$ give different solutions, so that a system with more than one solution has infinitely many. (ii) Use elimination to find all the numbers $k$ and $m$ for which the system $x + y + z = 1$, $x + 2y + 3z = 2$, $2x + 3y + kz = m$ has no solution, exactly one solution, and infinitely many solutions. Say why the row operations you use do not change the solutions.",
  answer: {
    kind: "written",
    genre: "proof",
    rubric: [
      {
        criterion: "justified",
        guide:
          "(i) uses the linearity of A: A(x₁ + t(x₂ − x₁)) = Ax₁ + t(Ax₂ − Ax₁) = b + t(b − b) = b; and shows that s ≠ t gives different points, because (s − t)(x₂ − x₁) ≠ 0 when x₂ − x₁ ≠ 0. (ii) gets the elimination right: row 2 minus row 1 gives y + 2z = 1, row 3 minus 2 times row 1 gives y + (k − 2)z = m − 2, and subtracting gives (k − 4)z = m − 3; and says that each row operation can be undone, so the old and new systems have the same solutions. Score 1 for one slip in the arithmetic or one missing reason.",
        concepts: ["la.linear-systems", "la.elimination", "la.matrix-vector"],
      },
      {
        criterion: "strategy",
        guide:
          "(i) works with the difference x₂ − x₁, which A sends to 0, for every t at once. (ii) reduces the system to triangular form by elimination and reads the cases off the last row, rather than trying values. Score 1 when (i) checks one value of t and asserts the rest.",
        concepts: ["la.linear-systems", "la.elimination"],
      },
      {
        criterion: "cases",
        guide:
          "(ii) covers every pair: k ≠ 4 gives exactly one solution, whatever m is; k = 4 and m = 3 gives infinitely many; k = 4 and m ≠ 3 gives none. Score 0 when a case is missing, and 1 when all three are there but one is wrong.",
        concepts: ["la.linear-systems", "la.elimination"],
      },
      {
        criterion: "conclusion",
        guide:
          "States both results: the solutions x₁ + t(x₂ − x₁) are infinitely many and all different, and the three cases in terms of k and m, with the solution when there is one, z = (m − 3)/(k − 4), y = 1 − 2z and x = z, or a description of the infinitely many, such as (t, 1 − 2t, t).",
        concepts: ["la.linear-systems"],
      },
    ],
  },
  solution: [
    "(i) Let $w = x_2 - x_1$. Then $Aw = Ax_2 - Ax_1 = b - b = 0$, and $w \\ne 0$ as the two solutions are different.",
    "For any number $t$, $A(x_1 + tw) = Ax_1 + t\\,Aw = b + 0 = b$, by the linearity of a matrix times a vector, so $x_1 + tw$ is a solution.",
    "If $x_1 + sw = x_1 + tw$, then $(s - t)w = 0$, and since $w$ has an entry that is not 0, $s = t$. So different values of $t$ give different solutions, and there are infinitely many.",
    "(ii) Each row operation below adds a multiple of one equation to another. It can be undone by subtracting the same multiple, so every solution of the old system solves the new one and the reverse: the solutions do not change.",
    "Row 2 minus row 1 gives $y + 2z = 1$, and row 3 minus 2 times row 1 gives $y + (k - 2)z = m - 2$.",
    "Subtracting the new row 2 from the new row 3 gives $(k - 4)z = m - 3$, so the system is now $x + y + z = 1$, $y + 2z = 1$, $(k - 4)z = m - 3$.",
    "If $k \\ne 4$, every column has a pivot: $z = \\frac{m - 3}{k - 4}$, then $y = 1 - 2z$ and $x = 1 - y - z = z$. There is exactly one solution, whatever $m$ is.",
    "If $k = 4$ and $m = 3$, the last row is $0 = 0$ and $z$ is free: $(t, 1 - 2t, t)$ is a solution for every number $t$, infinitely many.",
    "If $k = 4$ and $m \\ne 3$, the last row says $0 = m - 3$, which is false, so no $(x, y, z)$ satisfies it and there is no solution.",
  ].join("\n"),
  anchors: [
    {
      label: "complete",
      answer: [
        "(i) Let $w = x_2 - x_1 \\ne 0$. Then $Aw = Ax_2 - Ax_1 = b - b = 0$, so for every $t$, $A(x_1 + tw) = Ax_1 + t\\,Aw = b$.",
        "If $s \\ne t$ then $(x_1 + sw) - (x_1 + tw) = (s - t)w \\ne 0$, as $w \\ne 0$, so different values of $t$ give different solutions: infinitely many.",
        "(ii) Adding a multiple of one equation to another can be undone by subtracting it again, so each such step keeps exactly the same solutions.",
        "Row 2 minus row 1: $y + 2z = 1$. Row 3 minus 2 times row 1: $y + (k - 2)z = m - 2$. Subtracting these: $(k - 4)z = m - 3$.",
        "If $k \\ne 4$: $z = \\frac{m - 3}{k - 4}$, $y = 1 - 2z$ and $x = 1 - y - z = z$, exactly one solution.",
        "If $k = 4$ and $m = 3$: the last row is $0 = 0$, $z = t$ is free, and $(t, 1 - 2t, t)$ is a solution for every $t$: infinitely many.",
        "If $k = 4$ and $m \\ne 3$: the last row reads $0 = m - 3$, which is false, so there is no solution.",
      ].join("\n"),
      scores: { justified: 2, strategy: 2, cases: 2, conclusion: 2 },
      failsAt: null,
    },
    {
      label: "the case k = 4 not split",
      answer: [
        "(i) $A(x_1 + t(x_2 - x_1)) = Ax_1 + t(Ax_2 - Ax_1) = b + t(b - b) = b$, and since $x_2 - x_1 \\ne 0$, different values of $t$ give different points.",
        "(ii) Row operations do not change the solutions, as each can be undone.",
        "Elimination gives $x + y + z = 1$, $y + 2z = 1$ and $(k - 4)z = m - 3$.",
        "If $k \\ne 4$, $z = \\frac{m - 3}{k - 4}$ and back substitution gives exactly one solution.",
        "If $k = 4$, the last equation has no $z$ in it, so there is no solution.",
        "So the system never has infinitely many solutions.",
      ].join("\n"),
      scores: { justified: 1, strategy: 2, cases: 0, conclusion: 0 },
      failsAt: 5,
      failure: "missing-case",
    },
    {
      label: "no reason the row operations are safe",
      answer: [
        "(i) With $w = x_2 - x_1$, $Aw = b - b = 0$, so $A(x_1 + tw) = b + t \\cdot 0 = b$ for every $t$; and $x_1 + sw = x_1 + tw$ only when $(s - t)w = 0$, that is when $s = t$, since $w \\ne 0$.",
        "(ii) $R_2 - R_1$ gives $y + 2z = 1$, $R_3 - 2R_1$ gives $y + (k - 2)z = m - 2$, and then $R_3 - R_2$ gives $(k - 4)z = m - 3$.",
        "$k \\ne 4$: exactly one solution, $z = \\frac{m - 3}{k - 4}$, $y = 1 - 2z$, $x = z$.",
        "$k = 4$, $m = 3$: $z$ is free, so infinitely many, $(t, 1 - 2t, t)$.",
        "$k = 4$, $m \\ne 3$: the last row says $0 = m - 3$, which is impossible, so none.",
      ].join("\n"),
      scores: { justified: 1, strategy: 2, cases: 2, conclusion: 2 },
      failsAt: null,
    },
    {
      label: "one value of t",
      answer: [
        "(i) Take $t = 2$: $x_1 + 2(x_2 - x_1) = 2x_2 - x_1$, and $A(2x_2 - x_1) = 2b - b = b$, so it is a solution.",
        "The same works for any $t$, so there are infinitely many solutions.",
        "(ii) Each row operation can be undone, so none changes the solutions. Elimination leaves $x + y + z = 1$, $y + 2z = 1$ and $(k - 4)z = m - 3$.",
        "$k \\ne 4$ gives exactly one solution; $k = 4$ with $m = 3$ leaves $z$ free, infinitely many; $k = 4$ with $m \\ne 3$ gives $0 = m - 3$, which is false, so none.",
      ].join("\n"),
      scores: { justified: 1, strategy: 1, cases: 2, conclusion: 1 },
      failsAt: 2,
      failure: "quantifier-slip",
    },
  ],
};

const INVERSES: WrittenPart = {
  id: "inverses-determinants",
  title: "Inverses and determinants",
  prompt:
    "(i) $A$ is a square matrix with $A^2 = 0$. Prove that $I - A$ is invertible, with inverse $I + A$. (ii) $A$ is a $3 \\times 3$ matrix whose third column is the sum of its first two. Prove that $A$ has no inverse, and that $\\det A = 0$. (iii) For which numbers $k$ is $\\begin{pmatrix} 1 & 1 & 1 \\\\ 1 & 2 & 3 \\\\ 1 & 3 & k \\end{pmatrix}$ invertible? Prove your answer.",
  answer: {
    kind: "written",
    genre: "proof",
    rubric: [
      {
        criterion: "definitions",
        guide:
          "(i) checks the definition of an inverse in full: (I − A)(I + A) = I and (I + A)(I − A) = I, both orders. Score 1 when only one order is checked. (ii) and (iii) use that a square matrix is singular exactly when its determinant is 0, and exactly when it sends some x ≠ 0 to 0.",
        concepts: ["la.inverse", "la.singular"],
      },
      {
        criterion: "justified",
        guide:
          "(i) multiplies out with the distributive law: (I − A)(I + A) = I + A − A − A² = I − A² = I, and the same in the other order. (ii) names a vector that A sends to 0, such as x = (1, 1, −1), because Ax is the combination c₁ + c₂ − c₃ of the columns, which is 0; and shows A has no inverse, for instance x = A⁻¹Ax = A⁻¹0 = 0 would contradict x ≠ 0, or by the theorem that says so. (iii) finds the determinant k − 5, by expanding or from the pivots 1, 1 and k − 5. Score 1 for one slip in the arithmetic or one step asserted without its reason; score 0 for a step that does not follow, such as A = 0 from A² = 0.",
        concepts: ["la.inverse", "la.singular", "la.matrix-vector", "la.elimination", "la.determinant"],
      },
      {
        criterion: "conclusion",
        guide:
          "Concludes that I + A is the inverse of I − A; that the matrix in (ii) is singular with determinant 0; and that the matrix in (iii) is invertible exactly when k ≠ 5, with both directions said: invertible for every k ≠ 5, and not for k = 5.",
        concepts: ["la.inverse", "la.singular", "la.determinant"],
      },
    ],
  },
  solution: [
    "(i) By the distributive law and $A^2 = 0$, $(I - A)(I + A) = I + A - A - A^2 = I - A^2 = I$.",
    "In the other order, $(I + A)(I - A) = I - A + A - A^2 = I$ as well. So $I + A$ is the inverse of $I - A$, which is therefore invertible.",
    "(ii) Write $c_1, c_2, c_3$ for the columns of $A$, so $c_3 = c_1 + c_2$. For $x = (1, 1, -1)$, which is not 0, $Ax = c_1 + c_2 - c_3 = 0$.",
    "If $A$ had an inverse, then $x = Ix = A^{-1}Ax = A^{-1}0 = 0$, which is false. So $A$ has no inverse: it is singular, and a singular square matrix has determinant 0.",
    "(iii) Row 2 minus row 1 gives $(0, 1, 2)$, row 3 minus row 1 gives $(0, 2, k - 1)$, and row 3 minus 2 times the new row 2 gives $(0, 0, k - 5)$. No rows were swapped, and adding a multiple of one row to another keeps the determinant.",
    "So the determinant is the product of the pivots, $1 \\cdot 1 \\cdot (k - 5) = k - 5$; expanding along the first row gives the same, $(2k - 9) - (k - 3) + (3 - 2) = k - 5$.",
    "A square matrix is invertible exactly when its determinant is not 0. So the matrix is invertible for every $k \\ne 5$, and singular when $k = 5$.",
  ].join("\n"),
  anchors: [
    {
      label: "complete",
      answer: [
        "(i) $(I - A)(I + A) = I + A - A - A^2 = I - A^2 = I$, and $(I + A)(I - A) = I - A + A - A^2 = I$, so $I + A$ is the inverse of $I - A$.",
        "(ii) Call the columns $c_1, c_2, c_3$, so $c_3 = c_1 + c_2$. For $x = (1, 1, -1)$, $Ax = c_1 + c_2 - c_3 = 0$, with $x \\ne 0$.",
        "A matrix that sends a nonzero vector to 0 has no inverse: if it had one, $x = A^{-1}Ax = A^{-1}0 = 0$. So $A$ is singular, and a singular square matrix has determinant 0.",
        "(iii) Expanding along the first row, $\\det = 1(2k - 9) - 1(k - 3) + 1(3 - 2) = k - 5$.",
        "A square matrix is invertible exactly when its determinant is not 0, so this one is invertible for every $k \\ne 5$, and not for $k = 5$.",
      ].join("\n"),
      scores: { definitions: 2, justified: 2, conclusion: 2 },
      failsAt: null,
    },
    {
      label: "one order of the product only",
      answer: [
        "(i) $(I - A)(I + A) = I + A - A - A^2 = I - A^2 = I$, so $(I - A)^{-1} = I + A$.",
        "(ii) The columns satisfy $c_1 + c_2 - c_3 = 0$, so $A(1, 1, -1) = 0$. A matrix that sends a nonzero vector to 0 has no inverse, so $A$ is singular and $\\det A = 0$.",
        "(iii) Elimination leaves the pivots $1$, $1$ and $k - 5$, so the determinant is $k - 5$, and the matrix is invertible exactly when $k \\ne 5$.",
      ].join("\n"),
      scores: { definitions: 1, justified: 2, conclusion: 2 },
      failsAt: null,
    },
    {
      label: "A² = 0 read as A = 0",
      answer: [
        "(i) $A^2 = 0$ means $A = 0$, so $I - A = I$ and $I + A = I$, and $I \\cdot I = I$.",
        "(ii) $A(1, 1, -1) = c_1 + c_2 - c_3 = 0$, so $A$ has no inverse and $\\det A = 0$.",
        "(iii) The determinant is $k - 5$, which is 0 only when $k = 5$, so the matrix is invertible exactly when $k \\ne 5$.",
      ].join("\n"),
      scores: { definitions: 1, justified: 0, conclusion: 1 },
      failsAt: 1,
      failure: "non-sequitur",
    },
    {
      label: "by elimination",
      answer: [
        "(i) Both products are $I$: $(I - A)(I + A) = I + A - A - A^2 = I$ and $(I + A)(I - A) = I - A + A - A^2 = I$, using $A^2 = 0$. So $(I - A)^{-1} = I + A$.",
        "(ii) Since $c_3 = c_1 + c_2$, $A(1, 1, -1) = c_1 + c_2 - c_3 = 0$, and $(1, 1, -1) \\ne 0$. If $A$ had an inverse, then $(1, 1, -1) = A^{-1}A(1, 1, -1) = A^{-1}0 = 0$, which is false; so $A$ is singular and $\\det A = 0$.",
        "(iii) Row 2 minus row 1 and row 3 minus row 1 give the rows $(0, 1, 2)$ and $(0, 2, k - 1)$; then row 3 minus 2 times row 2 gives $(0, 0, k - 5)$.",
        "The determinant is the product of the pivots, $1 \\cdot 1 \\cdot (k - 5) = k - 5$, so the matrix is invertible if $k \\ne 5$ and singular if $k = 5$.",
      ].join("\n"),
      scores: { definitions: 2, justified: 2, conclusion: 2 },
      failsAt: null,
    },
  ],
};

const FACTORS: WrittenPart = {
  id: "lu-transpose",
  title: "LU and the transpose",
  prompt:
    "(i) $A = LU$, where $A$ is $n \\times n$, $L$ is lower triangular with 1s on its diagonal and $U$ is upper triangular. Prove that $\\det A = u_{11} u_{22} \\cdots u_{nn}$, and that $A$ is invertible exactly when none of $u_{11}, \\ldots, u_{nn}$ is 0. (ii) $A$ is any $m \\times n$ matrix. Prove that $A^\\mathsf{T} A$ is symmetric, and that $x \\cdot (A^\\mathsf{T} A x) = |Ax|^2$ for every $x$ in $\\mathbb{R}^n$. (iii) Deduce that if $x = 0$ is the only solution of $Ax = 0$, then $A^\\mathsf{T} A$ is invertible.",
  answer: {
    kind: "written",
    genre: "proof",
    rubric: [
      {
        criterion: "definitions",
        guide:
          "Uses the transpose as defined, (Aᵀ)ᵢⱼ = aⱼᵢ, with the rule (BC)ᵀ = CᵀBᵀ and (Aᵀ)ᵀ = A; symmetric means Sᵀ = S; the dot product as a row times a column, x · y = xᵀy; and |v|² = v · v. In (i), that L has 1s on its diagonal, so det L = 1.",
        concepts: ["la.transpose", "la.lu", "la.dot-product", "la.symmetric"],
      },
      {
        criterion: "justified",
        guide:
          "(i) det A = det L · det U, a triangular matrix's determinant is the product of its diagonal, so det A = u₁₁u₂₂⋯uₙₙ; and A is invertible exactly when det A ≠ 0, which a product of numbers is exactly when none of them is 0. (ii) (AᵀA)ᵀ = Aᵀ(Aᵀ)ᵀ = AᵀA by the rule for the transpose of a product; and x · (AᵀAx) = xᵀAᵀAx = (Ax)ᵀ(Ax) = |Ax|². Score 1 when a step is asserted without its reason, such as the symmetry with no rule named.",
        concepts: ["la.lu", "la.singular", "la.transpose", "la.symmetric", "la.determinant", "la.determinant-rules"],
      },
      {
        criterion: "strategy",
        guide:
          "(iii) supposes AᵀAx = 0, dots with x to get |Ax|² = 0, so Ax = 0 and, by the assumption, x = 0; then uses that a square matrix that sends no vector other than 0 to 0 is invertible. Score 0 for assuming that A itself is invertible, which it need not be: A need not even be square.",
        concepts: ["la.transpose", "la.singular"],
      },
      {
        criterion: "conclusion",
        guide:
          "States the three results: det A is the product of U's diagonal and A is invertible exactly when none of it is 0; AᵀA is symmetric with x · (AᵀAx) = |Ax|²; and AᵀA is invertible when only x = 0 solves Ax = 0.",
        concepts: ["la.lu", "la.transpose", "la.symmetric", "la.determinant"],
      },
    ],
  },
  solution: [
    "(i) The determinant of a product is the product of the determinants, so $\\det A = \\det L \\cdot \\det U$.",
    "The determinant of a triangular matrix is the product of its diagonal. $L$'s diagonal is all 1s, so $\\det L = 1$, and $\\det U = u_{11} u_{22} \\cdots u_{nn}$. Hence $\\det A = u_{11} u_{22} \\cdots u_{nn}$.",
    "A square matrix is invertible exactly when its determinant is not 0, and a product of numbers is 0 exactly when one of them is 0. So $A$ is invertible exactly when no $u_{ii}$ is 0.",
    "(ii) By the rule for the transpose of a product, $(A^\\mathsf{T} A)^\\mathsf{T} = A^\\mathsf{T} (A^\\mathsf{T})^\\mathsf{T} = A^\\mathsf{T} A$, since transposing twice gives $A$ back. So $A^\\mathsf{T} A$, which is $n \\times n$, is symmetric.",
    "For $x$ in $\\mathbb{R}^n$, writing each dot product as a row times a column, $x \\cdot (A^\\mathsf{T} A x) = x^\\mathsf{T} A^\\mathsf{T} A x = (Ax)^\\mathsf{T} (Ax) = (Ax) \\cdot (Ax) = |Ax|^2$, using $(Ax)^\\mathsf{T} = x^\\mathsf{T} A^\\mathsf{T}$.",
    "(iii) Suppose $A^\\mathsf{T} A x = 0$. Then $|Ax|^2 = x \\cdot (A^\\mathsf{T} A x) = x \\cdot 0 = 0$, so $Ax = 0$, as only the zero vector has length 0.",
    "By the assumption, $x = 0$. So the square matrix $A^\\mathsf{T} A$ sends no vector other than 0 to 0, and such a square matrix is not singular: $A^\\mathsf{T} A$ is invertible.",
  ].join("\n"),
  anchors: [
    {
      label: "complete",
      answer: [
        "(i) $\\det A = \\det L \\det U$. Both are triangular, so each determinant is the product of its diagonal: $\\det L = 1$ and $\\det U = u_{11} \\cdots u_{nn}$, so $\\det A = u_{11} \\cdots u_{nn}$.",
        "$A$ is invertible exactly when $\\det A \\ne 0$, which happens exactly when no $u_{ii}$ is 0.",
        "(ii) $(A^\\mathsf{T} A)^\\mathsf{T} = A^\\mathsf{T} (A^\\mathsf{T})^\\mathsf{T} = A^\\mathsf{T} A$ by $(BC)^\\mathsf{T} = C^\\mathsf{T} B^\\mathsf{T}$, so $A^\\mathsf{T} A$ is symmetric.",
        "$x \\cdot (A^\\mathsf{T} A x) = x^\\mathsf{T} A^\\mathsf{T} A x = (Ax)^\\mathsf{T} (Ax) = |Ax|^2$.",
        "(iii) If $A^\\mathsf{T} A x = 0$, then $|Ax|^2 = x \\cdot 0 = 0$, so $Ax = 0$ and, by the assumption, $x = 0$.",
        "So the square matrix $A^\\mathsf{T} A$ sends only 0 to 0, which for a square matrix means it is invertible.",
      ].join("\n"),
      scores: { definitions: 2, justified: 2, strategy: 2, conclusion: 2 },
      failsAt: null,
    },
    {
      label: "A taken to be invertible",
      answer: [
        "(i) $\\det A = \\det L \\det U = 1 \\cdot u_{11} \\cdots u_{nn}$, as both are triangular, and this is 0 exactly when some $u_{ii}$ is, so $A$ is invertible exactly when none is.",
        "(ii) $(A^\\mathsf{T} A)^\\mathsf{T} = A^\\mathsf{T} A$, so it is symmetric, and $x \\cdot (A^\\mathsf{T} A x) = (Ax) \\cdot (Ax) = |Ax|^2$.",
        "(iii) Since only $x = 0$ solves $Ax = 0$, $A$ is invertible.",
        "So $(A^\\mathsf{T} A)^{-1} = A^{-1} (A^\\mathsf{T})^{-1}$, and $A^\\mathsf{T} A$ is invertible.",
      ].join("\n"),
      scores: { definitions: 2, justified: 1, strategy: 0, conclusion: 1 },
      failsAt: 3,
      failure: "unjustified-step",
    },
    {
      label: "the rules used but not named",
      answer: [
        "(i) $\\det(LU) = \\det L \\det U$, and the determinant of a triangular matrix is the product of its diagonal, so $\\det A = 1 \\cdot u_{11} u_{22} \\cdots u_{nn}$. It is not 0, and $A$ is invertible, exactly when every $u_{ii} \\ne 0$.",
        "(ii) $(A^\\mathsf{T} A)^\\mathsf{T} = A^\\mathsf{T} A$, so $A^\\mathsf{T} A$ is symmetric.",
        "$x \\cdot (A^\\mathsf{T} A x) = (Ax) \\cdot (Ax) = |Ax|^2$.",
        "(iii) If $A^\\mathsf{T} A x = 0$ then $|Ax|^2 = 0$, so $Ax = 0$ and $x = 0$. A square matrix that sends only 0 to 0 is invertible, so $A^\\mathsf{T} A$ is invertible.",
      ].join("\n"),
      scores: { definitions: 2, justified: 1, strategy: 2, conclusion: 2 },
      failsAt: null,
    },
  ],
};

const ELIMINATION: WrittenPart = {
  id: "elimination-cofactors",
  title: "Elimination as matrices, and cofactors",
  prompt:
    "(i) $A = \\begin{pmatrix} 1 & 2 & 1 \\\\ 2 & 5 & 3 \\\\ 1 & 4 & 6 \\end{pmatrix}$. Write the elimination that takes $A$ to an upper triangular $U$ as elementary matrices, $E_{32}E_{31}E_{21}A = U$, giving each one, and find the lower triangular $L$ with $A = LU$. Then solve $Ax = b$ for $b = (4, 10, 14)$ with $L$ and $U$, without finding $A^{-1}$. (ii) $P$ is an $n \\times n$ permutation matrix. Prove that $\\det P$ is $1$ or $-1$. (iii) $A$ is a square matrix of whole numbers with $\\det A$ equal to $1$ or $-1$. Prove that every entry of $A^{-1}$ is a whole number. Then find $A^{-1}$ for $A = \\begin{pmatrix} 2 & 1 \\\\ 5 & 3 \\end{pmatrix}$ by Gauss–Jordan on $[A \\mid I]$.",
  answer: {
    kind: "written",
    genre: "proof",
    rubric: [
      {
        criterion: "definitions",
        guide:
          "An elimination step that takes ℓ times row j from row i is the identity with −ℓ in place (i, j); a permutation matrix is the identity with its rows reordered; the cofactor Cᵢⱼ is (−1)ⁱ⁺ʲ times the minor Mᵢⱼ, the determinant left when row i and column j are crossed out, and A⁻¹ = Cᵀ / det A.",
        concepts: ["la.elementary-matrices", "la.permutation-matrices", "la.cofactors"],
      },
      {
        criterion: "justified",
        guide:
          "(i) gives E₂₁, E₃₁ and E₃₂ with −2, −1 and −2 in places (2, 1), (3, 1) and (3, 2); U with the rows (1, 2, 1), (0, 1, 1) and (0, 0, 3); and L with the multipliers 2, 1 and 2 below a diagonal of 1s, not their negatives. It solves Ly = b from the top down, y = (4, 2, 6), then Ux = y from the bottom up, x = (2, 0, 2). (iii) takes row operations on [A | I] to [I | A⁻¹] and reaches the rows (3, −1) and (−5, 2). Score 1 for one slip in the arithmetic, and 0 for L with the signs of the steps, or for x found by inverting A.",
        concepts: ["la.elementary-matrices", "la.lu", "la.lu-solve", "la.gauss-jordan"],
      },
      {
        criterion: "strategy",
        guide:
          "(ii) reaches I from P by exchanging rows, each exchange changing the sign of the determinant, with det I = 1; or uses PᵀP = I and det Pᵀ = det P to get (det P)² = 1. (iii) uses A⁻¹ = Cᵀ / det A: each cofactor is plus or minus a determinant of whole numbers, a sum of products of whole numbers by cofactor expansion, so a whole number, and dividing by 1 or −1 keeps it whole. Score 1 when (ii) is shown for one size or one example only, and 0 when (iii) says that dividing whole numbers by a whole number always gives a whole number.",
        concepts: ["la.permutation-matrices", "la.determinant-rules", "la.cofactors"],
      },
      {
        criterion: "conclusion",
        guide:
          "States x = (2, 0, 2); that det P is 1 or −1 for every permutation matrix; and that A⁻¹ has whole entries whenever det A is 1 or −1, with A⁻¹ = (3, −1; −5, 2) for the example.",
        concepts: ["la.lu-solve", "la.permutation-matrices", "la.cofactors", "la.gauss-jordan"],
      },
    ],
  },
  solution: [
    "(i) Take 2 times row 1 from row 2, then row 1 from row 3: $E_{21} = \\begin{pmatrix} 1 & 0 & 0 \\\\ -2 & 1 & 0 \\\\ 0 & 0 & 1 \\end{pmatrix}$ and $E_{31} = \\begin{pmatrix} 1 & 0 & 0 \\\\ 0 & 1 & 0 \\\\ -1 & 0 & 1 \\end{pmatrix}$ leave the rows $(1, 2, 1)$, $(0, 1, 1)$ and $(0, 2, 5)$.",
    "Then take 2 times row 2 from row 3: $E_{32} = \\begin{pmatrix} 1 & 0 & 0 \\\\ 0 & 1 & 0 \\\\ 0 & -2 & 1 \\end{pmatrix}$ gives $U = \\begin{pmatrix} 1 & 2 & 1 \\\\ 0 & 1 & 1 \\\\ 0 & 0 & 3 \\end{pmatrix}$, with pivots 1, 1 and 3.",
    "$L = E_{21}^{-1}E_{31}^{-1}E_{32}^{-1}$ undoes the steps in reverse order, and holds the multipliers in place: $L = \\begin{pmatrix} 1 & 0 & 0 \\\\ 2 & 1 & 0 \\\\ 1 & 2 & 1 \\end{pmatrix}$, and $A = LU$.",
    "To solve $Ax = LUx = b$, first solve $Ly = b$ from the top down: $y_1 = 4$, $y_2 = 10 - 2 \\cdot 4 = 2$, $y_3 = 14 - 4 - 2 \\cdot 2 = 6$.",
    "Then solve $Ux = y$ from the bottom up: $3x_3 = 6$ gives $x_3 = 2$, $x_2 = 2 - x_3 = 0$, and $x_1 = 4 - 2x_2 - x_3 = 2$. So $x = (2, 0, 2)$, and indeed $A(2, 0, 2) = (4, 10, 14)$.",
    "(ii) $P$ is the identity with its rows reordered, so exchanging rows of $P$ one pair at a time, putting each row in its place in turn, reaches $I$ after some number $k$ of exchanges.",
    "Each exchange changes the sign of the determinant, so $\\det I = (-1)^k \\det P$. As $\\det I = 1$, $\\det P = (-1)^k$, which is $1$ or $-1$.",
    "(iii) As $\\det A \\ne 0$, $A^{-1} = \\frac{1}{\\det A}C^\\mathsf{T}$, where $C$ is the matrix of cofactors.",
    "Each cofactor is $\\pm$ the determinant of a smaller matrix of whole numbers. Expanding that determinant by cofactors again and again writes it as a sum of products of its entries with signs, so it is a whole number.",
    "So $C^\\mathsf{T}$ has whole entries, and dividing each by $\\det A = \\pm 1$ only changes its sign. Every entry of $A^{-1}$ is a whole number.",
    "For $A = \\begin{pmatrix} 2 & 1 \\\\ 5 & 3 \\end{pmatrix}$, $\\det A = 1$. On $[A \\mid I]$, row 2 minus $\\frac{5}{2}$ row 1 gives $(0, \\frac{1}{2} \\mid -\\frac{5}{2}, 1)$; doubling it gives $(0, 1 \\mid -5, 2)$; row 1 minus that row gives $(2, 0 \\mid 6, -2)$; halving gives $(1, 0 \\mid 3, -1)$.",
    "So $A^{-1} = \\begin{pmatrix} 3 & -1 \\\\ -5 & 2 \\end{pmatrix}$, whole as (iii) promised, and $AA^{-1} = I$ checks it.",
  ].join("\n"),
  anchors: [
    {
      label: "complete",
      answer: [
        "(i) $E_{21}$, $E_{31}$ and $E_{32}$ are the identity with $-2$ in place (2, 1), $-1$ in place (3, 1) and $-2$ in place (3, 2). They take $A$ to $U$ with rows $(1, 2, 1)$, $(0, 1, 1)$ and $(0, 0, 3)$.",
        "$L$ undoes them, so it has the multipliers below its diagonal: rows $(1, 0, 0)$, $(2, 1, 0)$ and $(1, 2, 1)$.",
        "$Ly = b$ from the top: $y = (4, 2, 6)$. $Ux = y$ from the bottom: $x_3 = 2$, $x_2 = 2 - 2 = 0$, $x_1 = 4 - 0 - 2 = 2$, so $x = (2, 0, 2)$.",
        "(ii) Exchanging rows of $P$ one pair at a time reaches $I$ after some $k$ exchanges, each of which changes the sign of the determinant, so $1 = \\det I = (-1)^k \\det P$ and $\\det P = \\pm 1$.",
        "(iii) $A^{-1} = C^\\mathsf{T} / \\det A$. Each cofactor is $\\pm$ a determinant of whole numbers, which cofactor expansion writes as sums of products of whole numbers, so it is whole; dividing by $\\pm 1$ keeps it whole.",
        "For the example, Gauss–Jordan on $[A \\mid I]$: $R_2 - \\frac{5}{2}R_1$, then $2R_2$, gives $(0, 1 \\mid -5, 2)$; then $R_1 - R_2$ and $\\frac{1}{2}R_1$ give $(1, 0 \\mid 3, -1)$. So $A^{-1} = \\begin{pmatrix} 3 & -1 \\\\ -5 & 2 \\end{pmatrix}$.",
      ].join("\n"),
      scores: { definitions: 2, justified: 2, strategy: 2, conclusion: 2 },
      failsAt: null,
    },
    {
      label: "L with the signs of the steps",
      answer: [
        "(i) The steps are $E_{21}$, $E_{31}$ and $E_{32}$, with $-2$, $-1$ and $-2$ below the diagonal, and $U$ has rows $(1, 2, 1)$, $(0, 1, 1)$ and $(0, 0, 3)$.",
        "So $L$ has rows $(1, 0, 0)$, $(-2, 1, 0)$ and $(-1, -2, 1)$.",
        "$Ly = b$ gives $y_1 = 4$, $y_2 = 10 + 8 = 18$, $y_3 = 14 + 4 + 36 = 54$, and then $Ux = y$ gives $x_3 = 18$, $x_2 = 0$, $x_1 = -14$.",
        "(ii) Each row exchange changes the sign of the determinant, and some number of exchanges turns $P$ into $I$, whose determinant is 1, so $\\det P = \\pm 1$.",
        "(iii) $A^{-1} = C^\\mathsf{T} / \\det A$, and the cofactors are determinants of whole numbers, so whole, and dividing by $\\pm 1$ keeps them whole. For the example, Gauss–Jordan gives $A^{-1} = \\begin{pmatrix} 3 & -1 \\\\ -5 & 2 \\end{pmatrix}$.",
      ].join("\n"),
      scores: { definitions: 1, justified: 0, strategy: 2, conclusion: 1 },
      failsAt: 2,
      failure: "unjustified-step",
    },
    {
      label: "dividing by a whole number",
      answer: [
        "(i) $E_{21}$, $E_{31}$, $E_{32}$ carry $-2$, $-1$, $-2$ in places (2, 1), (3, 1), (3, 2); $U$ has rows $(1, 2, 1)$, $(0, 1, 1)$, $(0, 0, 3)$; and $L$ has rows $(1, 0, 0)$, $(2, 1, 0)$, $(1, 2, 1)$.",
        "Forward, $y = (4, 2, 6)$; back, $x = (2, 0, 2)$.",
        "(ii) $P^\\mathsf{T}P = I$, and $\\det P^\\mathsf{T} = \\det P$, so $(\\det P)^2 = \\det I = 1$ and $\\det P = \\pm 1$.",
        "(iii) $A^{-1} = C^\\mathsf{T} / \\det A$. The cofactors are whole numbers, and a whole number divided by a whole number is a whole number, so $A^{-1}$ is whole.",
        "For the example, Gauss–Jordan gives $A^{-1} = \\begin{pmatrix} 3 & -1 \\\\ -5 & 2 \\end{pmatrix}$.",
      ].join("\n"),
      scores: { definitions: 2, justified: 2, strategy: 0, conclusion: 1 },
      failsAt: 4,
      failure: "non-sequitur",
    },
    {
      label: "one permutation checked",
      answer: [
        "(i) With $E_{21}$, $E_{31}$, $E_{32}$ the identity with $-2$, $-1$, $-2$ in places (2, 1), (3, 1), (3, 2), $U$ has rows $(1, 2, 1)$, $(0, 1, 1)$, $(0, 0, 3)$ and $L$ has rows $(1, 0, 0)$, $(2, 1, 0)$, $(1, 2, 1)$.",
        "$Ly = b$ gives $y = (4, 2, 6)$, and $Ux = y$ gives $x = (2, 0, 2)$.",
        "(ii) For the permutation matrix with rows $(0, 1, 0)$, $(1, 0, 0)$ and $(0, 0, 1)$, the determinant is $-1$, and the identity's is 1, so a permutation matrix has determinant $\\pm 1$.",
        "(iii) $A^{-1} = C^\\mathsf{T} / \\det A$; the cofactors are determinants of whole numbers, built from sums of products by expansion, so whole, and $\\det A = \\pm 1$ keeps them whole.",
        "For the example, $[A \\mid I]$ reduces to $[I \\mid A^{-1}]$ with $A^{-1} = \\begin{pmatrix} 3 & -1 \\\\ -5 & 2 \\end{pmatrix}$.",
      ].join("\n"),
      scores: { definitions: 2, justified: 2, strategy: 1, conclusion: 1 },
      failsAt: 3,
      failure: "quantifier-slip",
    },
  ],
};

/**
 * Mini-capstone for Linear algebra I: six proofs that gather the module's
 * ideas, each graded against its own rubric: the parallelogram law, the
 * triangle inequality and projection; linearity, when (A + B)² expands as for
 * numbers, and the cheapest order for a product; a line of solutions and a
 * system sorted by elimination; inverses and singular matrices; LU with the
 * matrix AᵀA; and elimination as matrices, permutations and cofactors.
 */
export const mathematics3: CapstoneSpec = {
  id: "mathematics-3",
  kind: "mini",
  title: "Vectors, matrices and systems, proved",
  module: "mathematics-3",
  closes: [
    "la.vectors",
    "la.linear-combinations",
    "la.length",
    "la.dot-product",
    "la.projection",
    "la.cauchy-schwarz",
    "la.matrix-vector",
    "la.linear-maps",
    "la.matrix-multiply",
    "la.matrix-algebra",
    "la.matmul-cost",
    "la.linear-systems",
    "la.elimination",
    "la.elementary-matrices",
    "la.permutation-matrices",
    "la.inverse",
    "la.gauss-jordan",
    "la.singular",
    "la.lu",
    "la.lu-solve",
    "la.transpose",
    "la.symmetric",
    "la.determinant",
    "la.determinant-rules",
    "la.cofactors",
  ],
  minutes: 135,
  dek: "The parallelogram law, the triangle inequality and projection, a matrix product that expands as numbers do only when the matrices commute, a system sorted into its three cases by elimination, inverses and singular matrices, the determinant from LU with the matrix AᵀA that least squares rests on, and elimination as matrices with cofactors.",
  brief: [
    "This mini-capstone closes the Linear algebra I module. It asks you to do at length, and unaided, what the module's lessons taught one piece at a time: reason with lengths and dot products, prove facts about matrices from their entries and their columns, solve and classify systems by elimination, decide when a matrix has an inverse, use the factors L and U and the transpose, and work with elimination matrices, permutations and cofactors.",
    "There are six parts:",
    [
      "1. **Vectors and the dot product.** The parallelogram law, the triangle inequality from Cauchy–Schwarz, and why what is left after a projection is perpendicular.",
      "2. **Matrices and their products.** Why a matrix times a vector is linear, when $(A + B)^2$ expands as it would for numbers, and the cheaper order for a product of three.",
      "3. **Systems and elimination.** Why a system with two solutions has infinitely many, and a system with two unknown numbers in it sorted into no solution, one and infinitely many.",
      "4. **Inverses and determinants.** An inverse found from $A^2 = 0$, a matrix with no inverse, and the numbers for which another has one.",
      "5. **LU and the transpose.** The determinant from the pivots of $U$, and the symmetric matrix $A^\\mathsf{T} A$ with when it is invertible.",
      "6. **Elimination as matrices, and cofactors.** Elimination written as elementary matrices with $A = LU$ used to solve a system, the determinant of a permutation matrix, and when an inverse has whole entries, with one found by Gauss–Jordan.",
    ].join("\n"),
    "Set aside about two hours and a quarter. Your answers save as you write, so you can leave and come back. Write each proof in full sentences, with a reason for every step that is not routine.",
    "**How it is graded.** Each part is graded against the rubric shown with it, each criterion 0, 1 or 2. To pass, every criterion needs at least 1, no step may fail, and the total must reach 75 per cent. Grading takes a few minutes, and you can leave the page meanwhile.",
    "**If it does not pass yet.** You see what fell short, and can submit twice more. After three tries it opens again three days later. The ideas behind a low mark come back in your reviews.",
    "**Help.** The tutor gives hints only, never answers.",
  ].join("\n\n"),
  parts: [VECTORS, MATRICES, SYSTEMS, INVERSES, FACTORS, ELIMINATION],
};

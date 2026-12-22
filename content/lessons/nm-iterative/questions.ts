import "server-only";
import { proof } from "@/content/make";
import { nmpy } from "@/content/numerical";
import { written } from "@/engine/learn/items";

/** The questions written for Iterative solvers. */
export const questions = [
  // Jacobi and Gauss–Seidel.
  written({
    id: "jgs-step",
    concept: "nm.jacobi-gauss-seidel",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 50,
    slot: "it-split",
    prompt:
      "Solve $5x + y = 12$ and $x + 4y = 9$ by Jacobi, starting from $x = 1$, $y = 1$. What is $x$ after one step?",
    question: { kind: "number" },
    key: { kind: "number", value: 2.2 },
    wrong: ["2.4", "11", "2.6"],
    explanation: "Solve the first equation for x with the old y: (12 − 1) / 5 = 2.2.",
    hints: ["Which equation gives x?", "Put the old value of y into it."],
    check: nmpy("jac([[5, 1], [1, 4]], [12, 9], [1, 1], 1)[0]"),
  }),
  written({
    id: "jgs-newest",
    concept: "nm.jacobi-gauss-seidel",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "it-split",
    prompt: "What does Gauss–Seidel do that Jacobi does not?",
    question: {
      kind: "choice",
      options: [
        "It solves with the diagonal of $A$",
        "It takes a longer step along the gradient",
        "It uses each new value as soon as it is worked out",
        "It exchanges rows as it goes",
      ],
    },
    key: { kind: "choice", correct: 2, options: 4 },
    explanation: "Both divide by the diagonal. Jacobi waits for the end of the sweep before using anything new.",
    hints: ["When you reach the second equation, which value of the first unknown do you put in?"],
  }),
  written({
    id: "jgs-dominant",
    concept: "nm.jacobi-gauss-seidel",
    mode: "fluency",
    difficulty: 0,
    seconds: 60,
    slot: "it-split",
    prompt: "Which of these matrices is strictly diagonally dominant?",
    question: {
      kind: "choice",
      options: [
        "$\\begin{pmatrix} 2 & 1 & 1 \\\\ 0 & 3 & 1 \\\\ 1 & 1 & 4 \\end{pmatrix}$",
        "$\\begin{pmatrix} 5 & -4 & 0 \\\\ 1 & 3 & -1 \\\\ 2 & 2 & 6 \\end{pmatrix}$",
        "$\\begin{pmatrix} 4 & 1 & 2 \\\\ 3 & 5 & -3 \\\\ 1 & 0 & 2 \\end{pmatrix}$",
        "$\\begin{pmatrix} 1 & 0 & 0 \\\\ 9 & 9 & 0 \\\\ 0 & 1 & 2 \\end{pmatrix}$",
      ],
    },
    key: { kind: "choice", correct: 1, options: 4 },
    explanation:
      "Its rows have 5 > 4, 3 > 2 and 6 > 4. In each of the others some row only draws level or falls short.",
    hints: ["In each row compare the diagonal entry with the sizes of the others added up.", "Equal is not enough."],
  }),
  written({
    id: "jgs-radius",
    concept: "nm.jacobi-gauss-seidel",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "it-split",
    prompt:
      "Each step multiplies the error by $G$, whose eigenvalues are 0.9, −0.95 and 0.2. After many steps, by about what factor does the size of the error change at each step?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.95 },
    wrong: ["0.9", "0.2", "0.15"],
    explanation:
      "The part of the error along the eigenvalue largest in size outlasts the rest, and here that size is 0.95.",
    hints: ["Which part of the error dies out last?"],
    check: nmpy('max(abs(F(v)) for v in ["0.9", "-0.95", "0.2"])'),
  }),
  written({
    id: "jgs-cores",
    concept: "nm.jacobi-gauss-seidel",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "it-split",
    prompt: "Jacobi often needs more sweeps than Gauss–Seidel. Why might it still finish first on a GPU?",
    question: {
      kind: "choice",
      options: [
        "All its new values can be worked out at the same time",
        "It needs fewer divisions in each sweep",
        "It converges for every matrix",
        "It makes no rounding errors",
      ],
    },
    key: { kind: "choice", correct: 0, options: 4 },
    explanation: "Each new value depends only on old ones. In Gauss–Seidel each has to wait for those before it.",
    hints: ["Which values does each new value depend on?"],
  }),
  written({
    id: "jgs-sweep",
    concept: "nm.jacobi-gauss-seidel",
    mode: "reasoning",
    difficulty: 0,
    seconds: 90,
    slot: "it-split",
    prompt:
      "One sweep of Gauss–Seidel is made on $5x - y = 10$ and $2x + 4y = 9$, from $x = 0$, $y = 5$. What is $y$ after it?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.75 },
    explanation:
      "First x = (10 + 5) / 5 = 3. That new x goes straight into the second equation: y = (9 − 6) / 4 = 0.75.",
    hints: ["Work out the new x first.", "Which x goes into the second equation?"],
    check: nmpy("gs([[5, -1], [2, 4]], [10, 9], [0, 5], 1)[1]"),
  }),
  written({
    id: "jgs-factor",
    concept: "nm.jacobi-gauss-seidel",
    mode: "reasoning",
    difficulty: 0,
    seconds: 90,
    slot: "it-split",
    prompt:
      "Jacobi is run on a system with matrix $\\begin{pmatrix} 10 & 2 & -3 \\\\ 1 & 8 & 3 \\\\ 2 & 2 & 5 \\end{pmatrix}$. By diagonal dominance, at least what fraction of the largest error is sure to be gone after one step?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.2 },
    explanation:
      "The rows give 5/10, 4/8 and 4/5. The largest is 0.8, so at most 0.8 of the error is left and at least 0.2 is gone.",
    hints: ["Work out the bound c of the theorem, row by row.", "It says how much may be left."],
    check: nmpy("1 - max(F(5, 10), F(4, 8), F(4, 5))"),
  }),
  written({
    id: "jgs-count",
    concept: "nm.jacobi-gauss-seidel",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 80,
    slot: "it-split",
    prompt:
      "Every step of a solver halves the error. How many steps are needed to make it at least 1000 times smaller?",
    question: { kind: "number" },
    key: { kind: "number", value: 10 },
    explanation: "2⁹ = 512 is too little and 2¹⁰ = 1024 is enough.",
    hints: ["Which power of 2 first reaches 1000?"],
    check: nmpy("next(k for k in range(99) if 2 ** k >= 1000)"),
  }),
  written({
    id: "jgs-code",
    concept: "nm.jacobi-gauss-seidel",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "it-split",
    prompt:
      "Define `gauss_seidel(A, b, tol, most)`. Start from zeros and sweep until no unknown changes by more than `tol` in a sweep, or `most` sweeps are done. Return a pair: the list $\\mathbf x$, and the number of sweeps made.",
    question: {
      kind: "code",
      fileName: "gauss_seidel.py",
      starterCode: `def gauss_seidel(A, b, tol, most):
    x = [0.0] * len(b)
    return x, 0
`,
      tests: `def close(got, wanted, tol=1e-8):
    expect_equal(len(got), len(wanted))
    for g, w in zip(got, wanted):
        expect_close(g, w, tol)


def test_one_sweep_uses_new_values_at_once():
    x, sweeps = gauss_seidel([[4.0, 1.0], [1.0, 2.0]], [6.0, 5.0], 0.0, 1)
    close(x, [1.5, 1.75])
    expect_equal(sweeps, 1)


def test_it_reaches_the_answer():
    x, sweeps = gauss_seidel([[4.0, 1.0], [1.0, 2.0]], [6.0, 5.0], 1e-10, 100)
    close(x, [1.0, 2.0])
    expect_equal(sweeps < 20, True)


def test_three_unknowns_with_negative_entries():
    A = [[5.0, -1.0, 2.0], [1.0, 6.0, -2.0], [-1.0, 2.0, 7.0]]
    x, sweeps = gauss_seidel(A, [-3.0, -9.0, 17.0], 1e-12, 200)
    close([sum(p * q for p, q in zip(row, x)) for row in A], [-3.0, -9.0, 17.0])


def test_a_diagonal_matrix_needs_one_sweep_and_one_to_see_it():
    x, sweeps = gauss_seidel([[2.0, 0.0], [0.0, -4.0]], [6.0, 8.0], 1e-12, 50)
    close(x, [3.0, -2.0])
    expect_equal(sweeps, 2)


def test_it_gives_up():
    x, sweeps = gauss_seidel([[1.0, 3.0], [3.0, 1.0]], [4.0, 4.0], 1e-6, 5)
    expect_equal(sweeps, 5)
`,
    },
    solution: `def gauss_seidel(A, b, tol, most):
    x = [0.0] * len(b)
    for sweep in range(1, most + 1):
        change = 0.0
        for i in range(len(b)):
            rest = sum(A[i][j] * x[j] for j in range(len(b)) if j != i)
            new = (b[i] - rest) / A[i][i]
            change = max(change, abs(new - x[i]))
            x[i] = new
        if change <= tol:
            return x, sweep
    return x, most
`,
    hints: [
      "Write each new value straight into x, so the next equation sees it.",
      "Keep the largest change of the sweep, and compare it with tol after the sweep.",
    ],
  }),
  written({
    id: "jgs-prove",
    concept: "nm.jacobi-gauss-seidel",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "it-prove",
    ...proof(
      "Let $A$ be strictly diagonally dominant, let $c = \\max_i \\sum_{j \\ne i}|a_{ij}|/|a_{ii}|$, and let $A\\mathbf x^* = \\mathbf b$. Write $E$ for the size of the largest entry of $\\mathbf x - \\mathbf x^*$. Prove that after one sweep of Gauss–Seidel from $\\mathbf x$ no entry is off by more than $cE$, and deduce that the method converges from every start.",
      {
        rubric: [
          {
            criterion: "strategy",
            guide:
              "Subtracts the exact equation from the update to write the new error in place i as a sum over j < i of new errors and over j > i of old errors, divided by the diagonal entry.",
            concepts: ["nm.jacobi-gauss-seidel"],
          },
          {
            criterion: "cases",
            guide:
              "Argues in order of i (an induction along the sweep) that the new errors already made are at most cE. The first place, which uses old errors only, is covered.",
            concepts: ["dm.induction"],
          },
          {
            criterion: "justified",
            guide:
              "Uses c < 1, which follows from strict dominance, to say that the new errors are at most E as well, and then the triangle inequality to reach cE.",
            concepts: ["nm.jacobi-gauss-seidel"],
          },
          {
            criterion: "conclusion",
            guide:
              "Repeats the bound: after k sweeps the error is at most c^k E, which goes to 0 because c < 1, whatever the start.",
            concepts: ["seq.geometric"],
          },
        ],
        solution: [
          "Write $e_j$ for the old errors and $e'_j$ for the new ones. The sweep sets $a_{ii}x'_i = b_i - \\sum_{j<i}a_{ij}x'_j - \\sum_{j>i}a_{ij}x_j$, and the answer satisfies $a_{ii}x^*_i = b_i - \\sum_{j \\ne i}a_{ij}x^*_j$. Subtract: $a_{ii}e'_i = -\\sum_{j<i}a_{ij}e'_j - \\sum_{j>i}a_{ij}e_j$.",
          "Since every row is strictly dominant, $c < 1$. We show $|e'_i| \\le cE$ for $i = 1, 2, \\dots$ in turn.",
          "Suppose it holds for all $j < i$; for $i = 1$ there are none. Then $|e'_j| \\le cE \\le E$ for $j < i$, and $|e_j| \\le E$ for $j > i$. By the triangle inequality $|e'_i| \\le \\frac{1}{|a_{ii}|}\\sum_{j \\ne i}|a_{ij}|\\,E \\le cE$.",
          "So one sweep multiplies the largest error by at most $c$. After $k$ sweeps it is at most $c^kE$, which goes to 0 as $k$ grows, since $0 \\le c < 1$. This holds from every start. $\\blacksquare$",
        ].join("\n"),
        anchors: [
          {
            label: "complete",
            answer: [
              "Let e = x − x* before the sweep and f = the error after it.",
              "Subtracting the exact equation i from the update gives a_ii f_i = − Σ_{j<i} a_ij f_j − Σ_{j>i} a_ij e_j.",
              "Claim |f_i| ≤ cE for every i. For i = 1 only old errors occur, all ≤ E, so |f_1| ≤ E Σ_{j≠1}|a_1j|/|a_11| ≤ cE.",
              "If it is true for all j < i then |f_j| ≤ cE ≤ E because c < 1 (each row is strictly dominant and there are finitely many rows). So |f_i| ≤ (Σ_{j<i}|a_ij| E + Σ_{j>i}|a_ij| E)/|a_ii| ≤ cE.",
              "Hence each sweep shrinks the largest error by a factor c at least. After k sweeps it is ≤ c^k E → 0, so it converges from any starting point.",
            ].join("\n"),
            scores: { strategy: 2, cases: 2, justified: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "right, but passes over why the new errors are at most E",
            answer: [
              "The new error satisfies a_ii e'_i = −Σ_{j<i} a_ij e'_j − Σ_{j>i} a_ij e_j.",
              "All the errors on the right are at most E in size.",
              "So |e'_i| ≤ E Σ_{j≠i}|a_ij| / |a_ii| ≤ cE.",
              "After k sweeps the error is at most c^k E, and c < 1, so it tends to 0.",
            ].join("\n"),
            scores: { strategy: 2, cases: 1, justified: 1, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "proves it for Jacobi",
            answer: [
              "x'_i = (b_i − Σ_{j≠i} a_ij x_j)/a_ii, so the new error is −Σ_{j≠i} a_ij e_j / a_ii.",
              "Each |e_j| ≤ E, so |e'_i| ≤ cE.",
              "Since c < 1 the errors go to 0.",
            ].join("\n"),
            scores: { strategy: 0, cases: 0, justified: 1, conclusion: 1 },
            failsAt: 1,
            failure: "equivocation",
          },
          {
            label: "assumes the convergence",
            answer: [
              "Gauss–Seidel converges to x*, so the errors get smaller at each sweep.",
              "The ratio of new to old errors is at most c, since the diagonal is dominant.",
              "So after one sweep the error is at most cE, and the method converges.",
            ].join("\n"),
            scores: { strategy: 0, cases: 0, justified: 0, conclusion: 0 },
            failsAt: 1,
            failure: "circular-step",
          },
        ],
        hints: [
          "Subtract the equation the true answer satisfies from the update, and see which errors are new and which are old.",
          "Take the places in order. When you reach place i, what do you already know of the new errors before it?",
        ],
      },
    ),
  }),

  // Conjugate gradients.
  written({
    id: "cgr-minimise",
    concept: "nm.conjugate-gradient",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 45,
    slot: "it-cg",
    prompt:
      "$A$ is symmetric and positive definite. Which function is smallest exactly at the solution of $A\\mathbf x = \\mathbf b$?",
    question: {
      kind: "choice",
      options: [
        "$\\mathbf x^{\\mathsf T}A\\mathbf x$",
        "$\\mathbf b^{\\mathsf T}\\mathbf x - \\frac12\\mathbf x^{\\mathsf T}A\\mathbf x$",
        "$\\frac12\\mathbf x^{\\mathsf T}\\mathbf x - \\mathbf b^{\\mathsf T}A\\mathbf x$",
        "$\\frac12\\mathbf x^{\\mathsf T}A\\mathbf x - \\mathbf b^{\\mathsf T}\\mathbf x$",
      ],
    },
    key: { kind: "choice", correct: 3, options: 4 },
    explanation:
      "Its gradient is Ax − b, which is 0 only at the solution, and its Hessian A is positive definite. The second one has its largest value there.",
    hints: ["Which of them has gradient Ax − b?"],
  }),
  written({
    id: "cgr-most",
    concept: "nm.conjugate-gradient",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 35,
    slot: "it-cg",
    prompt:
      "In exact arithmetic, after how many steps at most has conjugate gradients solved a system with 25 unknowns?",
    question: { kind: "number" },
    key: { kind: "number", value: 25 },
    wrong: ["5", "625", "50"],
    explanation:
      "Each step settles one of 25 conjugate directions for good, and 25 independent directions span the space.",
    hints: ["How many independent directions are there?"],
  }),
  written({
    id: "cgr-root",
    concept: "nm.conjugate-gradient",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "it-cg",
    prompt:
      "The condition number of a system goes up from 100 to 6400. By about what factor does the number of steps of conjugate gradients go up?",
    question: { kind: "number" },
    key: { kind: "number", value: 8 },
    wrong: ["64", "4096", "6"],
    explanation: "The steps grow with the square root of the condition number, and √64 = 8.",
    hints: ["By what factor did the condition number go up?", "The steps grow with its square root."],
    check: nmpy("math.isqrt(6400 // 100)"),
  }),
  written({
    id: "cgr-conjugate",
    concept: "nm.conjugate-gradient",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "it-cg",
    prompt: "$\\mathbf p$ and $\\mathbf s$ are conjugate with respect to $A$. What does that mean?",
    question: {
      kind: "choice",
      options: [
        "$\\mathbf p^{\\mathsf T}\\mathbf s = 0$",
        "$\\mathbf p^{\\mathsf T}A\\mathbf s = 0$",
        "$A\\mathbf p = \\mathbf s$",
        "$\\mathbf p$ and $\\mathbf s$ are eigenvectors of $A$",
      ],
    },
    key: { kind: "choice", correct: 1, options: 4 },
    explanation:
      "They are orthogonal once A has acted on one of them, so a move along one leaves the slope along the other alone.",
    hints: ["It is like being orthogonal, but A has a part in it."],
  }),
  written({
    id: "cgr-one-product",
    concept: "nm.conjugate-gradient",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "it-cg",
    prompt: "What does one step of conjugate gradients need to know about $A$?",
    question: {
      kind: "choice",
      options: [
        "Its largest and smallest eigenvalues",
        "Its $LU$ factors",
        "Its product with one vector",
        "Its determinant",
      ],
    },
    key: { kind: "choice", correct: 2, options: 4 },
    explanation: "Only Ap is needed. So A may be a function that returns products, and never be written out.",
    hints: ["Where does A occur in the formulas of a step?"],
  }),
  written({
    id: "cgr-alpha",
    concept: "nm.conjugate-gradient",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 100,
    slot: "it-cg",
    prompt:
      "Conjugate gradients starts from $\\mathbf 0$ on $\\begin{pmatrix} 4 & 1 \\\\ 1 & 3 \\end{pmatrix}\\mathbf x = \\begin{pmatrix} 2 \\\\ 0 \\end{pmatrix}$. What is the first $\\alpha$?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.25 },
    explanation: "r = p = (2, 0), so rᵀr = 4. Ap = (8, 2) and pᵀAp = 16. So α = 4/16 = 0.25.",
    hints: ["At the start r and p are both b.", "α is rᵀr over pᵀAp."],
    check: nmpy("cg([[4, 1], [1, 3]], [2, 0], 1)[0] / 2"),
  }),
  written({
    id: "cgr-beta",
    concept: "nm.conjugate-gradient",
    mode: "reasoning",
    difficulty: 0,
    seconds: 80,
    slot: "it-cg",
    prompt:
      "One step of conjugate gradients turns the residual $(3, -4)$ into $(1.6, 1.2)$. What is $\\beta$, the share of the old direction kept in the new one?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.16 },
    explanation: "The new squared length over the old: (2.56 + 1.44) / (9 + 16) = 4/25 = 0.16.",
    hints: ["Work out the squared lengths of the two residuals.", "New over old."],
    check: nmpy('(F("1.6") ** 2 + F("1.2") ** 2) / 25'),
  }),
  written({
    id: "cgr-find",
    concept: "nm.conjugate-gradient",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 90,
    slot: "it-cg",
    prompt:
      "For which $c$ are $(1, 1)$ and $(c, 2)$ conjugate with respect to $\\begin{pmatrix} 3 & 1 \\\\ 1 & 5 \\end{pmatrix}$?",
    question: { kind: "number" },
    key: { kind: "number", value: -3 },
    explanation: "A times (1, 1) is (4, 6), and 4c + 6 × 2 = 0 gives c = −3.",
    hints: ["First multiply (1, 1) by the matrix.", "Then make its dot product with (c, 2) equal to 0."],
    check: nmpy("next(c for c in range(-9, 10) if dot([c, 2], mv([[3, 1], [1, 5]], [1, 1])) == 0)"),
  }),
  written({
    id: "cgr-code",
    concept: "nm.conjugate-gradient",
    mode: "reasoning",
    difficulty: 1,
    slot: "it-cg",
    prompt:
      "Define `conjugate_gradients(multiply, b, tol)`. The matrix is symmetric and positive definite, but you never see it: `multiply(v)` returns $A\\mathbf v$. Start from zeros, stop as soon as $\\|\\mathbf r\\| \\le$ `tol` $\\times \\|\\mathbf b\\|$, and return $\\mathbf x$ as a list. Call `multiply` once for each step, and no more.",
    question: {
      kind: "code",
      fileName: "conjugate.py",
      starterCode: `def conjugate_gradients(multiply, b, tol):
    x = [0.0] * len(b)
    return x
`,
      tests: `def system(A):
    calls = []

    def multiply(v):
        calls.append(1)
        return [sum(p * q for p, q in zip(row, v)) for row in A]

    return multiply, calls


def close(got, wanted, tol=1e-7):
    expect_equal(len(got), len(wanted))
    for g, w in zip(got, wanted):
        expect_close(g, w, tol)


def test_two_unknowns_in_two_steps():
    multiply, calls = system([[2.0, 1.0], [1.0, 2.0]])
    close(conjugate_gradients(multiply, [3.0, 0.0], 1e-10), [2.0, -1.0])
    expect_equal(len(calls), 2)


def test_the_identity_takes_one_step():
    multiply, calls = system([[1.0, 0.0, 0.0], [0.0, 1.0, 0.0], [0.0, 0.0, 1.0]])
    close(conjugate_gradients(multiply, [4.0, -5.0, 6.0], 1e-10), [4.0, -5.0, 6.0])
    expect_equal(len(calls), 1)


def test_nothing_to_solve():
    multiply, calls = system([[2.0, 1.0], [1.0, 2.0]])
    close(conjugate_gradients(multiply, [0.0, 0.0], 1e-10), [0.0, 0.0])
    expect_equal(len(calls), 0)


def test_a_chain_of_thirty():
    n = 30
    A = [[2.1 if i == j else -1.0 if abs(i - j) == 1 else 0.0 for j in range(n)] for i in range(n)]
    wanted = [float((7 * i) % 11 - 5) for i in range(n)]
    b = [sum(p * q for p, q in zip(row, wanted)) for row in A]
    multiply, calls = system(A)
    close(conjugate_gradients(multiply, b, 1e-10), wanted)
    expect_equal(len(calls) <= 32, True)


def test_a_loose_tolerance_stops_early():
    n = 30
    A = [[2.1 if i == j else -1.0 if abs(i - j) == 1 else 0.0 for j in range(n)] for i in range(n)]
    b = [1.0 if i == 0 else 0.0 for i in range(n)]
    multiply, calls = system(A)
    x = conjugate_gradients(multiply, b, 0.1)
    r = [v - sum(p * q for p, q in zip(row, x)) for v, row in zip(b, A)]
    expect_equal(sum(v * v for v in r) ** 0.5 <= 0.1, True)
    expect_equal(len(calls) <= 12, True)
`,
    },
    solution: `def conjugate_gradients(multiply, b, tol):
    x = [0.0] * len(b)
    r = list(b)
    p = list(b)
    rr = sum(v * v for v in r)
    enough = tol * tol * rr
    while rr > enough:
        Ap = multiply(p)
        alpha = rr / sum(v * w for v, w in zip(p, Ap))
        x = [v + alpha * w for v, w in zip(x, p)]
        r = [v - alpha * w for v, w in zip(r, Ap)]
        new = sum(v * v for v in r)
        p = [v + new / rr * w for v, w in zip(r, p)]
        rr = new
    return x
`,
    hints: [
      "Keep rᵀr from one step to the next: it is needed for α, for β and for the test at the top of the loop.",
      "Store multiply(p) in a variable, since both α and the new residual need it.",
    ],
  }),

  // Preconditioning.
  written({
    id: "prc-same",
    concept: "nm.preconditioning",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "it-precondition",
    prompt: "What does a good preconditioner change?",
    question: {
      kind: "choice",
      options: [
        "The solution of the system, which becomes easier to store",
        "The number of unknowns",
        "The spread of the eigenvalues, and so the number of steps",
        "The precision of the arithmetic",
      ],
    },
    key: { kind: "choice", correct: 2, options: 4 },
    explanation:
      "Both sides are multiplied by the same invertible matrix, so the solution stays. The condition number falls.",
    hints: ["The answer has to stay the same. What do the steps depend on?"],
  }),
  written({
    id: "prc-good",
    concept: "nm.preconditioning",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 45,
    slot: "it-precondition",
    prompt: "Which two properties should a preconditioner $M$ of $A$ have?",
    question: {
      kind: "choice",
      options: [
        "It is close to $A$, and $M\\mathbf z = \\mathbf r$ is easy to solve",
        "It is close to the identity, and has no zeros",
        "It is close to $A$, and has a large condition number",
        "It is sparse, and commutes with $A$",
      ],
    },
    key: { kind: "choice", correct: 0, options: 4 },
    explanation:
      "Close to A, so that M⁻¹A is near the identity. Easy to solve with, since every step has to do it once.",
    hints: ["What would the perfect M be, if it cost nothing?", "What does each step have to do with M?"],
  }),
  written({
    id: "prc-perfect",
    concept: "nm.preconditioning",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "it-precondition",
    prompt:
      "Conjugate gradients is run on 50 unknowns with $A$ itself as the preconditioner. In exact arithmetic, how many steps does it take?",
    question: { kind: "number" },
    key: { kind: "number", value: 1 },
    wrong: ["50", "0", "7"],
    explanation:
      "M⁻¹A is the identity, whose condition number is 1. The first step lands on the answer. But that step solved the whole system.",
    hints: ["What is M⁻¹A here?"],
  }),
  written({
    id: "prc-diagonal",
    concept: "nm.preconditioning",
    mode: "fluency",
    difficulty: 0,
    seconds: 50,
    slot: "it-precondition",
    prompt:
      "$A$ is diagonal, with 4, 100 and 0.01 on its diagonal, and its diagonal is also the preconditioner. What is the condition number of the preconditioned system?",
    question: { kind: "number" },
    key: { kind: "number", value: 1 },
    wrong: ["10000", "100", "25"],
    explanation:
      "Dividing each equation by its own diagonal entry leaves the identity, and its condition number is 1. Before, it was 100 / 0.01 = 10,000.",
    hints: ["What is each diagonal entry divided by itself?"],
  }),
  written({
    id: "prc-adam",
    concept: "nm.preconditioning",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "it-precondition",
    prompt: "Which part of Adam works as a preconditioner?",
    question: {
      kind: "choice",
      options: [
        "Averaging the gradients of several steps",
        "Dividing each part of the step by the usual size of that part of the gradient",
        "The warm-up of the learning rate",
        "Drawing a new batch at every step",
      ],
    },
    key: { kind: "choice", correct: 1, options: 4 },
    explanation: "Each weight gets a unit of its own, as with a diagonal M. Averaging the gradients is momentum.",
    hints: ["A diagonal preconditioner divides each entry by a number of its own."],
  }),
  written({
    id: "prc-scaled",
    concept: "nm.preconditioning",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 85,
    slot: "it-precondition",
    prompt:
      "$A = \\begin{pmatrix} 4 & 6 \\\\ 6 & 25 \\end{pmatrix}$ and $S$ is the diagonal matrix for which $SAS$ has ones on its diagonal. What is the other entry of $SAS$, off the diagonal?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.6 },
    explanation: "S has 1/2 and 1/5 on its diagonal, so the entry is 6 / (2 × 5) = 0.6.",
    hints: ["Entry (i, j) of SAS is sᵢ aᵢⱼ sⱼ. Which s₁ turns 4 into 1?"],
    check: nmpy("F(6) / (math.isqrt(4) * math.isqrt(25))"),
  }),
  written({
    id: "prc-kappa",
    concept: "nm.preconditioning",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 110,
    slot: "it-precondition",
    prompt:
      "$A = \\begin{pmatrix} 9 & 12 \\\\ 12 & 25 \\end{pmatrix}$ is preconditioned by its diagonal. What takes the place of $\\kappa(A)$ in the bound?",
    question: { kind: "number" },
    key: { kind: "number", value: 9 },
    explanation:
      "Scaled to ones on the diagonal, the other entry is 12 / (3 × 5) = 0.8. The eigenvalues are 1.8 and 0.2, and their ratio is 9.",
    hints: [
      "First divide rows and columns by the roots of the diagonal.",
      "A matrix with ones on the diagonal and ρ beside them has eigenvalues 1 + ρ and 1 − ρ.",
    ],
    check: nmpy("(1 + F(12, 15)) / (1 - F(12, 15))"),
  }),
  written({
    id: "prc-worth",
    concept: "nm.preconditioning",
    mode: "reasoning",
    difficulty: 0,
    seconds: 80,
    slot: "it-precondition",
    prompt:
      "Without a preconditioner a solve takes 900 steps of 2 ms each. With an incomplete Cholesky factor a step takes 5 ms, and 120 steps are enough. How many times faster is the solve?",
    question: { kind: "number" },
    key: { kind: "number", value: 3 },
    explanation: "900 × 2 = 1800 ms against 120 × 5 = 600 ms: three times faster, though each step is dearer.",
    hints: ["Work out both total times."],
    check: nmpy("F(900 * 2, 120 * 5)"),
  }),
  written({
    id: "prc-code",
    concept: "nm.preconditioning",
    mode: "reasoning",
    difficulty: 1,
    slot: "it-precondition",
    prompt:
      "Define `solve_scaled(multiply, diagonal, b, tol)`: conjugate gradients with the diagonal of $A$ as its preconditioner. `multiply(v)` returns $A\\mathbf v$, and `diagonal` is a list. Start from zeros and stop as soon as $\\|\\mathbf r\\| \\le$ `tol` $\\times \\|\\mathbf b\\|$. Return a pair: $\\mathbf x$, and the number of steps.",
    question: {
      kind: "code",
      fileName: "scaled.py",
      starterCode: `def solve_scaled(multiply, diagonal, b, tol):
    x = [0.0] * len(b)
    return x, 0
`,
      tests: `def times(A):
    return lambda v: [sum(p * q for p, q in zip(row, v)) for row in A]


def close(got, wanted, tol=1e-6):
    expect_equal(len(got), len(wanted))
    for g, w in zip(got, wanted):
        expect_close(g, w, tol)


def chain(n, units):
    T = [[2.5 if i == j else -1.0 if abs(i - j) == 1 else 0.0 for j in range(n)] for i in range(n)]
    return [[T[i][j] * units[i] * units[j] for j in range(n)] for i in range(n)]


def test_a_diagonal_matrix_takes_one_step():
    A = [[4.0, 0.0, 0.0], [0.0, 100.0, 0.0], [0.0, 0.0, 0.01]]
    x, steps = solve_scaled(times(A), [4.0, 100.0, 0.01], [8.0, -300.0, 0.05], 1e-9)
    close(x, [2.0, -3.0, 5.0])
    expect_equal(steps, 1)


def test_two_unknowns():
    A = [[1.0, 5.0], [5.0, 100.0]]
    x, steps = solve_scaled(times(A), [1.0, 100.0], [11.0, 205.0], 1e-10)
    close(x, [1.0, 2.0])
    expect_equal(steps, 2)


def test_nothing_to_solve():
    x, steps = solve_scaled(times([[2.0]]), [2.0], [0.0], 1e-9)
    close(x, [0.0])
    expect_equal(steps, 0)


def test_bad_units_do_not_slow_it():
    n = 40
    units = [float((11 * i) % 30 + 1) for i in range(n)]
    A = chain(n, units)
    wanted = [((7 * i) % 11 + 1) / units[i] for i in range(n)]
    b = times(A)(wanted)
    x, steps = solve_scaled(times(A), [A[i][i] for i in range(n)], b, 1e-10)
    close(x, wanted)
    # Without the preconditioner this takes more than fifty.
    expect_equal(steps <= 40, True)
`,
    },
    solution: `def solve_scaled(multiply, diagonal, b, tol):
    x = [0.0] * len(b)
    r = list(b)
    z = [v / d for v, d in zip(r, diagonal)]
    p = list(z)
    rz = sum(v * w for v, w in zip(r, z))
    enough = tol * tol * sum(v * v for v in b)
    steps = 0
    while sum(v * v for v in r) > enough:
        Ap = multiply(p)
        alpha = rz / sum(v * w for v, w in zip(p, Ap))
        x = [v + alpha * w for v, w in zip(x, p)]
        r = [v - alpha * w for v, w in zip(r, Ap)]
        z = [v / d for v, d in zip(r, diagonal)]
        new = sum(v * w for v, w in zip(r, z))
        p = [v + new / rz * w for v, w in zip(z, p)]
        rz = new
        steps += 1
    return x, steps
`,
    hints: [
      "Solving Mz = r is one division for each entry.",
      "rᵀz takes the place of rᵀr in α and β, and the new direction starts from z. The test for stopping still looks at r.",
    ],
  }),
];

import "server-only";
import { proof } from "@/content/make";
import { mvpy, mvpyq } from "@/content/multivariable";
import { written } from "@/engine/learn/items";

/** The questions written for functions of several variables, partial derivatives and the gradient, each served as written. */
export const questions = [
  // Functions of several variables.
  written({
    id: "mf-value",
    concept: "mv.multivariable-functions",
    mode: "fluency",
    difficulty: -1,
    seconds: 30,
    slot: "pd-functions",
    prompt: "$f(x, y) = x^2y - 3y$. What is $f(2, -1)$?",
    question: { kind: "number" },
    key: { kind: "number", value: -1 },
    wrong: ["-7", "1", "7"],
    explanation: "Put x = 2 and y = −1 in: 4 × (−1) − 3 × (−1) = −4 + 3 = −1.",
    hints: ["Replace x by 2 and y by −1.", "Mind the sign of −3y when y is negative."],
    check: "(lambda x, y: x ** 2 * y - 3 * y)(2, -1)",
  }),
  written({
    id: "mf-circle-radius",
    concept: "mv.multivariable-functions",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 35,
    slot: "pd-functions",
    prompt: "$f(x, y) = x^2 + y^2 - 2$. The level set $f = 23$ is a circle. What is its radius?",
    question: { kind: "number" },
    key: { kind: "number", value: 5 },
    wrong: ["25", "23", "21"],
    explanation: "f = 23 means x² + y² = 25, the circle about the origin of radius √25 = 5.",
    hints: ["Move the −2 across first.", "x² + y² = r² is a circle of radius r."],
    check: "(23 + 2) ** 0.5",
  }),
  written({
    id: "mf-hyperbola",
    concept: "mv.multivariable-functions",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 30,
    slot: "pd-functions",
    prompt: "What kind of curve is the level set $f = 1$ of $f(x, y) = x^2 - y^2$?",
    question: { kind: "word" },
    key: { kind: "word", expected: "hyperbola", accept: ["a hyperbola"] },
    wrong: ["circle", "parabola", "ellipse"],
    explanation:
      "x² − y² = 1 is a hyperbola: it crosses the x-axis at ±1, never meets the y-axis, and its two branches close in on the lines y = x and y = −x.",
    hints: ["Find where it crosses each axis.", "A minus sign between the squares is the mark of which curve?"],
  }),
  written({
    id: "mf-surface-dimension",
    concept: "mv.multivariable-functions",
    mode: "fluency",
    difficulty: -1,
    seconds: 25,
    slot: "pd-functions",
    prompt:
      "The graph of a function $f : \\mathbb{R}^2 \\to \\mathbb{R}$ is a surface in $\\mathbb{R}^n$. What is $n$?",
    question: { kind: "number" },
    key: { kind: "number", value: 3 },
    wrong: ["2", "4", "1"],
    explanation:
      "The graph is every point (x, y, f(x, y)): two coordinates for the input and one for the output, so 3.",
    hints: ["A point of the graph lists the input and the output.", "Count its coordinates."],
    check: "2 + 1",
  }),
  written({
    id: "mf-line-crossing",
    concept: "mv.multivariable-functions",
    mode: "fluency",
    difficulty: -1,
    seconds: 30,
    slot: "pd-functions",
    prompt: "$f(x, y) = 2x + 5y$. Where does the level set $f = 10$ cross the $x$-axis? Give its $x$-coordinate.",
    question: { kind: "number" },
    key: { kind: "number", value: 5 },
    wrong: ["2", "10", "20"],
    explanation: "On the x-axis y = 0, so 2x = 10 and x = 5.",
    hints: ["What is y on the x-axis?", "Solve 2x = 10."],
    check: "10 / 2",
  }),
  written({
    id: "mf-complete-square",
    concept: "mv.multivariable-functions",
    mode: "reasoning",
    difficulty: 0,
    seconds: 70,
    slot: "pd-functions",
    prompt: "The level set $x^2 - 4x + y^2 + 2y = 4$ is a circle. What is its radius?",
    question: { kind: "number" },
    key: { kind: "number", value: 3 },
    explanation:
      "Completing both squares gives (x − 2)² + (y + 1)² = 4 + 4 + 1 = 9, a circle about (2, −1) of radius 3.",
    hints: ["Complete the square in x and in y.", "Add the same numbers to the right-hand side."],
    check: "(4 + 2 ** 2 + 1 ** 2) ** 0.5",
  }),
  written({
    id: "mf-through-point",
    concept: "mv.multivariable-functions",
    mode: "reasoning",
    difficulty: -0.5,
    seconds: 45,
    slot: "pd-functions",
    prompt: "The level set $f = c$ of $f(x, y) = y - x^2$ passes through $(2, 1)$. What is $c$?",
    question: { kind: "number" },
    key: { kind: "number", value: -3 },
    explanation: "The level set through a point is the one at that point's value: c = f(2, 1) = 1 − 4 = −3.",
    hints: ["Every point lies on the level set of its own value.", "Work out f(2, 1)."],
    check: "(lambda x, y: y - x ** 2)(2, 1)",
  }),
  written({
    id: "mf-parallel-distance",
    concept: "mv.multivariable-functions",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 90,
    slot: "pd-functions",
    prompt:
      "The level sets of $f(x, y) = 3x - 4y + 1$ are parallel lines. How far apart are the lines $f = 0$ and $f = 10$?",
    question: { kind: "number" },
    key: { kind: "number", value: 2 },
    explanation:
      "Moving a distance t along the unit vector (3, −4)/5 changes f by 5t, since that direction raises f fastest and the lines are perpendicular to it. A change of 10 needs t = 2.",
    hints: [
      "Which direction crosses the lines at a right angle?",
      "How much does f change per unit of distance along it?",
    ],
    check: "(10 - 0) / (3 ** 2 + 4 ** 2) ** 0.5",
  }),
  written({
    id: "mf-count-points",
    concept: "mv.multivariable-functions",
    mode: "reasoning",
    difficulty: 0,
    seconds: 60,
    slot: "pd-functions",
    prompt:
      "How many of the points $(1, 2)$, $(2, 1)$, $(-1, -2)$, $(4, 0.5)$ and $(3, 1)$ lie on the level set $xy = 2$?",
    question: { kind: "number" },
    key: { kind: "number", value: 4 },
    explanation: "Their products are 2, 2, 2, 2 and 3, so all but (3, 1) lie on it.",
    hints: ["Multiply the coordinates of each point.", "Count those that give 2."],
    check: "sum(1 for x, y in [(1, 2), (2, 1), (-1, -2), (4, 0.5), (3, 1)] if x * y == 2)",
  }),
  written({
    id: "mf-write",
    concept: "mv.multivariable-functions",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "pd-functions",
    prompt:
      "Define `sublevel_share(f, c, n)`: cut the square from $-1$ to $1$ in $x$ and in $y$ into $n$ by $n$ equal cells, and return the share of the cells whose midpoint $(x, y)$ has `f(x, y) <= c`, as a float. Then print `sublevel_share(lambda x, y: x * x + y * y, 1, 200)`, which estimates the share of the square inside the unit circle.",
    question: {
      kind: "code",
      fileName: "sublevel.py",
      starterCode: `def sublevel_share(f, c, n):
    return 0.0
`,
      tests: `def test_a_plane_cuts_it_through_the_diagonal():
    expect_equal(sublevel_share(lambda x, y: x + y, 0, 4), 0.625)


def test_everything_and_nothing():
    expect_equal(sublevel_share(lambda x, y: x * x + y * y, 5, 6), 1.0)
    expect_equal(sublevel_share(lambda x, y: x * x + y * y, -1, 6), 0.0)


def test_a_coarse_disc():
    expect_equal(sublevel_share(lambda x, y: x * x + y * y, 1, 10), 0.8)


def test_a_diamond():
    expect_equal(sublevel_share(lambda x, y: abs(x) + abs(y), 1, 8), 0.625)


def test_program():
    expect_equal(output(), "0.7857\\n")
`,
    },
    solution: `def sublevel_share(f, c, n):
    inside = 0
    for i in range(n):
        for j in range(n):
            x = -1 + (2 * i + 1) / n
            y = -1 + (2 * j + 1) / n
            if f(x, y) <= c:
                inside += 1
    return inside / (n * n)


print(sublevel_share(lambda x, y: x * x + y * y, 1, 200))
`,
    hints: [
      "The midpoints of n equal cells between −1 and 1 are at −1 + (2i + 1)/n for i from 0 to n − 1.",
      "Count the midpoints in the sublevel set, then divide by the number of cells.",
    ],
  }),

  // Partial derivatives.
  written({
    id: "pd-power",
    concept: "mv.partial-derivatives",
    mode: "fluency",
    difficulty: -1,
    seconds: 30,
    slot: "pd-partials",
    prompt: "What is $\\frac{\\partial}{\\partial x}\\left(x^3y^2\\right)$?",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "3x^{2}y^{2}" },
    wrong: ["3x^{2}", "6x^{2}y", "2x^{3}y"],
    explanation: "Hold y still: y² is a constant factor, and the x-derivative of x³ is 3x², so the answer is 3x²y².",
    hints: ["Treat y² as a number.", "Differentiate x³ alone."],
    check: "3 * x ** 2 * y ** 2",
  }),
  written({
    id: "pd-at-point",
    concept: "mv.partial-derivatives",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "pd-partials",
    prompt: "$f(x, y) = x^2y + 5y^3$. What is $f_y(1, 2)$?",
    question: { kind: "number" },
    key: { kind: "number", value: 61 },
    wrong: ["4", "60", "62"],
    explanation: "f_y = x² + 15y², with x a constant. At (1, 2) that is 1 + 60 = 61.",
    hints: ["Differentiate in y, holding x still.", "Then put x = 1 and y = 2 in."],
    check: mvpy("d(lambda x, y: x ** 2 * y + 5 * y ** 3, [1, 2], 1)"),
  }),
  written({
    id: "pd-three-variables",
    concept: "mv.partial-derivatives",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "pd-partials",
    prompt: "$f(x, y, z) = xyz + z^2$. What is $\\frac{\\partial f}{\\partial z}$ at $(1, 2, 3)$?",
    question: { kind: "number" },
    key: { kind: "number", value: 8 },
    wrong: ["6", "2", "15"],
    explanation: "Holding x and y still, ∂f/∂z = xy + 2z, which at (1, 2, 3) is 2 + 6 = 8.",
    hints: ["x and y are constants here.", "Differentiate xyz and z² in z."],
    check: mvpy("d(lambda x, y, z: x * y * z + z ** 2, [1, 2, 3], 2)"),
  }),
  written({
    id: "pd-exponential",
    concept: "mv.partial-derivatives",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "pd-partials",
    prompt: "$f(x, y) = e^{2x}\\cos y$. What is $f_x(0, 0)$?",
    question: { kind: "number" },
    key: { kind: "number", value: 2 },
    wrong: ["1", "0", "4"],
    explanation:
      "f_x = 2e^(2x) cos y, by the chain rule on e^(2x) with cos y a constant factor. At (0, 0) it is 2 × 1 × 1 = 2.",
    hints: ["cos y is a constant factor.", "The chain rule gives the derivative of e^(2x)."],
    check: mvpy("round(d(lambda x, y: math.exp(2 * x) * math.cos(y), [0, 0], 0), 9)"),
  }),
  written({
    id: "pd-constant-factor",
    concept: "mv.partial-derivatives",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 35,
    slot: "pd-partials",
    prompt: "$f(x, y) = 4x^2y - y^3$. What is $f_y$?",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "4x^{2}-3y^{2}" },
    wrong: ["-3y^{2}", "8xy-3y^{2}", "4x^{2}y-3y^{2}"],
    explanation: "With x held still, 4x²y is 4x² times y, whose y-derivative is 4x². So f_y = 4x² − 3y².",
    hints: ["4x² is a constant factor in 4x²y.", "Held still means constant, not zero."],
    check: "4 * x ** 2 - 3 * y ** 2",
  }),
  written({
    id: "pd-log",
    concept: "mv.partial-derivatives",
    mode: "reasoning",
    difficulty: 0,
    seconds: 70,
    slot: "pd-partials",
    prompt: "$f(x, y) = \\ln(x^2 + y^2)$. What is $f_x(3, 4)$? Give an exact fraction.",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "\\frac{6}{25}" },
    explanation: "By the chain rule f_x = 2x / (x² + y²), which at (3, 4) is 6/25.",
    hints: ["The chain rule: the derivative of ln u is u′/u.", "Here u = x² + y², whose x-derivative is 2x."],
    check: `str(__import__('fractions').Fraction(${mvpy("d(lambda x, y: math.log(x ** 2 + y ** 2), [3, 4], 0)")}).limit_denominator(1000))`,
  }),
  written({
    id: "pd-x-to-the-y",
    concept: "mv.partial-derivatives",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 80,
    slot: "pd-partials",
    prompt: "$f(x, y) = x^y$. What is $f_y(2, 3)$, to 3 decimal places?",
    question: { kind: "number" },
    key: { kind: "number", value: 5.545 },
    explanation:
      "With x held still, x^y = e^(y ln x) is an exponential in y, with y-derivative x^y ln x. At (2, 3) that is 8 ln 2 ≈ 5.545.",
    hints: ["With x fixed, x^y is an exponential function of y.", "Write it as e^(y ln x)."],
    check: mvpy("round(d(lambda x, y: x ** y, [2, 3], 1), 3)"),
  }),
  written({
    id: "pd-quotient",
    concept: "mv.partial-derivatives",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 80,
    slot: "pd-partials",
    prompt: "$f(x, y) = \\dfrac{x + y}{x - y}$. What is $f_x(2, 1)$?",
    question: { kind: "number" },
    key: { kind: "number", value: -2 },
    explanation:
      "By the quotient rule with y held still, f_x = ((x − y) − (x + y)) / (x − y)² = −2y / (x − y)². At (2, 1) that is −2.",
    hints: ["Use the quotient rule, with y a constant.", "Both the top and the bottom have x-derivative 1."],
    check: mvpy("round(d(lambda x, y: (x + y) / (x - y), [2, 1], 0), 9)"),
  }),
  written({
    id: "pd-make-zero",
    concept: "mv.partial-derivatives",
    mode: "reasoning",
    difficulty: 0,
    seconds: 60,
    slot: "pd-partials",
    prompt:
      "For which number $c$ is $\\frac{\\partial}{\\partial x}\\left(x^2 + cxy + y^2\\right)$ equal to 0 at $(1, 2)$?",
    question: { kind: "number" },
    key: { kind: "number", value: -1 },
    explanation: "The x-derivative is 2x + cy, which at (1, 2) is 2 + 2c. It is 0 when c = −1.",
    hints: ["Differentiate in x, holding y still.", "Set the result at (1, 2) to 0 and solve for c."],
    check: "next(c for c in range(-5, 6) if 2 * 1 + c * 2 == 0)",
  }),
  written({
    id: "pd-difference-quotient",
    concept: "mv.partial-derivatives",
    mode: "reasoning",
    difficulty: -0.5,
    seconds: 60,
    slot: "pd-partials",
    prompt: "$f(x, y) = x^2 + y$. Work out the difference quotient $\\dfrac{f(1 + h, 2) - f(1, 2)}{h}$ for $h = 0.1$.",
    question: { kind: "number" },
    key: { kind: "number", value: 2.1 },
    explanation:
      "f(1.1, 2) = 1.21 + 2 = 3.21 and f(1, 2) = 3, so the quotient is 0.21 / 0.1 = 2.1. As h tends to 0 it tends to f_x(1, 2) = 2.",
    hints: ["Only x moves; y stays at 2.", "Work out f(1.1, 2) and f(1, 2) first."],
    check: "round(((1.1 ** 2 + 2) - (1 + 2)) / 0.1, 9)",
  }),
  written({
    id: "pd-write",
    concept: "mv.partial-derivatives",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "pd-partials",
    prompt:
      "Define `partials(f, point, h=1e-6)`, which returns a list of estimates of every partial derivative of `f` at `point`, a list of numbers: for each coordinate, move only it by $h$ each way and take $\\frac{f(\\dots, x_i + h, \\dots) - f(\\dots, x_i - h, \\dots)}{2h}$. `f` takes the coordinates as separate arguments. Then print `[round(v, 6) for v in partials(lambda x, y: x * x * y, [1.0, 2.0])]`.",
    question: {
      kind: "code",
      fileName: "partials.py",
      starterCode: `def partials(f, point, h=1e-6):
    return []
`,
      tests: `def test_a_plane():
    got = partials(lambda x, y: 3 * x - 2 * y + 1, [5.0, -4.0])
    expect_equal(len(got), 2)
    expect_close(got[0], 3, tol=1e-6)
    expect_close(got[1], -2, tol=1e-6)


def test_three_variables():
    got = partials(lambda x, y, z: x * y + y * z * z, [1.0, 2.0, 3.0])
    for v, want in zip(got, [2, 10, 12]):
        expect_close(v, want, tol=1e-5)


def test_the_point_is_not_changed():
    point = [1.0, 2.0]
    partials(lambda x, y: x * y, point)
    expect_equal(point, [1.0, 2.0])


def test_program():
    expect_equal(output(), "[4.0, 1.0]\\n")
`,
    },
    solution: `def partials(f, point, h=1e-6):
    out = []
    for i in range(len(point)):
        up = list(point)
        down = list(point)
        up[i] += h
        down[i] -= h
        out.append((f(*up) - f(*down)) / (2 * h))
    return out


print([round(v, 6) for v in partials(lambda x, y: x * x * y, [1.0, 2.0])])
`,
    hints: [
      "For each i, copy the point twice and move coordinate i up by h in one copy and down in the other.",
      "f(*p) calls f with the coordinates of p as separate arguments.",
    ],
  }),

  // The gradient.
  written({
    id: "gr-entry",
    concept: "mv.gradient",
    mode: "fluency",
    difficulty: -1,
    seconds: 35,
    slot: "pd-gradient",
    prompt: "$f(x, y) = x^2 + 3xy$. What is the first entry of $\\nabla f(1, 2)$?",
    question: { kind: "number" },
    key: { kind: "number", value: 8 },
    wrong: ["3", "2", "7"],
    explanation: "The first entry is ∂f/∂x = 2x + 3y, which at (1, 2) is 2 + 6 = 8.",
    hints: ["The first entry of the gradient is the x-derivative.", "Hold y still in 3xy."],
    check: mvpy("grad(lambda x, y: x ** 2 + 3 * x * y, [1, 2])[0]"),
  }),
  written({
    id: "gr-length-linear",
    concept: "mv.gradient",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 35,
    slot: "pd-gradient",
    prompt: "$f(x, y, z) = 2x - 6y + 3z + 4$. What is $|\\nabla f|$?",
    question: { kind: "number" },
    key: { kind: "number", value: 7 },
    wrong: ["49", "11", "-1"],
    explanation: "∇f = (2, −6, 3) at every point, with length √(4 + 36 + 9) = √49 = 7.",
    hints: [
      "The gradient of a linear function is its list of coefficients.",
      "Its length is the square root of the sum of squares.",
    ],
    check: mvpy("math.sqrt(sum(v * v for v in grad(lambda x, y, z: 2 * x - 6 * y + 3 * z + 4, [0, 0, 0])))"),
  }),
  written({
    id: "gr-third-entry",
    concept: "mv.gradient",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "pd-gradient",
    prompt: "$f(x, y, z) = x^2yz$. What is the third entry of $\\nabla f(1, 2, 3)$?",
    question: { kind: "number" },
    key: { kind: "number", value: 2 },
    wrong: ["12", "3", "6"],
    explanation: "The third entry is ∂f/∂z = x²y, which at (1, 2, 3) is 2. The others are 2xyz = 12 and x²z = 3.",
    hints: ["The third entry is the z-derivative.", "Hold x and y still."],
    check: mvpy("grad(lambda x, y, z: x ** 2 * y * z, [1, 2, 3])[2]"),
  }),
  written({
    id: "gr-bowl-length",
    concept: "mv.gradient",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "pd-gradient",
    prompt: "$f(x, y) = x^2 + y^2$. What is $|\\nabla f(5, 12)|$?",
    question: { kind: "number" },
    key: { kind: "number", value: 26 },
    wrong: ["13", "34", "169"],
    explanation: "∇f = (2x, 2y) = (10, 24) at (5, 12), of length √(100 + 576) = 26: twice the distance to the origin.",
    hints: ["∇f = (2x, 2y).", "Its length is twice that of (x, y)."],
    check: mvpy("math.sqrt(sum(v * v for v in grad(lambda x, y: x ** 2 + y ** 2, [5, 12])))"),
  }),
  written({
    id: "gr-flat-point",
    concept: "mv.gradient",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "pd-gradient",
    prompt: "$\\nabla f(x, y) = (2x - 4, 2y + 6)$. At the one point where $\\nabla f = 0$, what is $x + y$?",
    question: { kind: "number" },
    key: { kind: "number", value: -1 },
    wrong: ["1", "-2", "5"],
    explanation: "Both entries are 0 when x = 2 and y = −3, so x + y = −1.",
    hints: ["Set each entry to 0.", "Solve 2x − 4 = 0 and 2y + 6 = 0 separately."],
    check: "4 / 2 + -6 / 2",
  }),
  written({
    id: "gr-tangent-slope",
    concept: "mv.gradient",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 80,
    slot: "pd-gradient",
    prompt:
      "The level curve $x^2 + xy + y^2 = 7$ passes through $(1, 2)$. Using the gradient, what is the slope of its tangent line there?",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "-\\frac{4}{5}" },
    explanation:
      "∇f = (2x + y, x + 2y) = (4, 5) at (1, 2). The tangent is perpendicular to it, so it runs along (5, −4), with slope −4/5.",
    hints: ["The tangent is perpendicular to the gradient.", "A vector perpendicular to (a, b) is (b, −a)."],
    check: mvpyq(
      "-d(lambda x, y: x ** 2 + x * y + y ** 2, [1, 2], 0) / d(lambda x, y: x ** 2 + x * y + y ** 2, [1, 2], 1)",
    ),
  }),
  written({
    id: "gr-unit-normal",
    concept: "mv.gradient",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 80,
    slot: "pd-gradient",
    prompt:
      "$f(x, y) = x^2y$. What is the first entry of the unit vector perpendicular to the level curve of $f$ through $(1, 2)$, pointing towards higher values? Give it to 3 decimal places.",
    question: { kind: "number" },
    key: { kind: "number", value: 0.97 },
    explanation:
      "∇f = (2xy, x²) = (4, 1) at (1, 2). It is perpendicular to the level curve and points uphill; divided by its length √17, its first entry is 4/√17 ≈ 0.970.",
    hints: ["The gradient is perpendicular to the level curve and points uphill.", "Divide it by its length."],
    check: mvpy("round(grad(lambda x, y: x ** 2 * y, [1, 2])[0] / math.sqrt(17), 3)"),
  }),
  written({
    id: "gr-parallel",
    concept: "mv.gradient",
    mode: "reasoning",
    difficulty: 1,
    seconds: 100,
    slot: "pd-gradient",
    prompt:
      "$f(x, y) = x^2 + 4y^2$. At one point of the level set $f = 20$ with $x > 0$ and $y > 0$, $\\nabla f$ is parallel to $(1, 1)$. What is $x$ there?",
    question: { kind: "number" },
    key: { kind: "number", value: 4 },
    explanation:
      "∇f = (2x, 8y) is parallel to (1, 1) when 2x = 8y, that is x = 4y. Then 16y² + 4y² = 20 gives y = 1, so x = 4.",
    hints: ["Parallel to (1, 1) means both entries are equal.", "Put the relation between x and y into f = 20."],
    check: "next(x for x in range(1, 10) for y in [x / 4] if x * x + 4 * y * y == 20)",
  }),
  written({
    id: "gr-radial-length",
    concept: "mv.gradient",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 90,
    slot: "pd-gradient",
    prompt: "$f(x, y) = (x^2 + y^2)^2$. What is $|\\nabla f(1, 2)|$, to 3 decimal places?",
    question: { kind: "number" },
    key: { kind: "number", value: 44.721 },
    explanation:
      "By the chain rule f_x = 4x(x² + y²) and f_y = 4y(x² + y²), so ∇f = 20(1, 2) at (1, 2), of length 20√5 ≈ 44.721.",
    hints: ["Use the chain rule on the outer square.", "Both entries carry the factor 4(x² + y²)."],
    check: mvpy("round(math.sqrt(sum(v * v for v in grad(lambda x, y: (x ** 2 + y ** 2) ** 2, [1, 2]))), 3)"),
  }),
  written({
    id: "grad-prove",
    concept: "mv.gradient",
    mode: "reasoning",
    difficulty: 1,
    slot: "pd-prove",
    ...proof(
      "$g$ is a differentiable function of one variable, and $f(x, y) = g(x^2 + y^2)$. Prove that $\\nabla f(x, y) = 2g'(x^2 + y^2)\\,(x, y)$, and deduce that at every point $(x, y) \\neq (0, 0)$, $\\nabla f$ is perpendicular to the circle about the origin through that point, whose direction there is $(-y, x)$.",
      {
        rubric: [
          {
            criterion: "definitions",
            guide:
              "Uses the gradient as the vector of the two partial derivatives, and perpendicular as a dot product of 0.",
            concepts: ["mv.gradient", "la.dot-product"],
          },
          {
            criterion: "justified",
            guide:
              "Finds each partial derivative by the one-variable chain rule with the other variable held still: f_x = g′(x² + y²) · 2x and f_y = g′(x² + y²) · 2y.",
            concepts: ["mv.partial-derivatives", "calc.chain-rule"],
          },
          {
            criterion: "strategy",
            guide: "Computes the gradient first, then dots it with (−y, x) and simplifies to 0.",
          },
          {
            criterion: "conclusion",
            guide:
              "Concludes that ∇f has dot product 0 with the circle's direction at every point other than the origin.",
          },
        ],
        solution: [
          "Hold $y$ still. By the chain rule, $f_x = g'(x^2 + y^2) \\cdot 2x$, since the $x$-derivative of $x^2 + y^2$ is $2x$.",
          "Likewise, holding $x$ still, $f_y = g'(x^2 + y^2) \\cdot 2y$.",
          "So $\\nabla f = (f_x, f_y) = 2g'(x^2 + y^2)\\,(x, y)$.",
          "The dot product with $(-y, x)$ is $2g'(x^2 + y^2)\\,(-xy + yx) = 0$.",
          "So at every point other than the origin, $\\nabla f$ is perpendicular to the circle about the origin through it. $\\blacksquare$",
        ].join("\n"),
        anchors: [
          {
            label: "complete",
            answer: [
              "With y fixed, the chain rule gives f_x = g′(x² + y²) · 2x.",
              "With x fixed, f_y = g′(x² + y²) · 2y.",
              "So ∇f = 2g′(x² + y²)(x, y).",
              "Then ∇f · (−y, x) = 2g′(x² + y²)(−xy + xy) = 0, so ∇f is perpendicular to the circle.",
            ].join("\n"),
            scores: { definitions: 2, justified: 2, strategy: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "inner derivative dropped",
            answer: [
              "f_x = g′(x² + y²) and f_y = g′(x² + y²), differentiating g.",
              "So ∇f = g′(x² + y²)(1, 1).",
              "Its dot product with (−y, x) is g′(x² + y²)(x − y), which is 0.",
            ].join("\n"),
            scores: { definitions: 1, justified: 0, strategy: 1, conclusion: 0 },
            failsAt: 1,
            failure: "unjustified-step",
          },
          {
            label: "picture only",
            answer: [
              "f only depends on the distance from the origin, so its level sets are circles.",
              "The gradient is always perpendicular to level sets, so it is perpendicular to the circles.",
            ].join("\n"),
            scores: { definitions: 1, justified: 0, strategy: 1, conclusion: 1 },
            failsAt: 2,
            failure: "unjustified-step",
          },
          {
            label: "radius named",
            answer: [
              "Let r² = x² + y². Holding y still, ∂(r²)/∂x = 2x, so f_x = 2x g′(r²) by the chain rule; in the same way f_y = 2y g′(r²).",
              "So ∇f = 2g′(r²)(x, y), a multiple of the radius vector (x, y).",
              "(x, y) · (−y, x) = 0, so ∇f · (−y, x) = 0 too, and ∇f is perpendicular to the circle through (x, y).",
            ].join("\n"),
            scores: { definitions: 2, justified: 2, strategy: 2, conclusion: 2 },
            failsAt: null,
          },
        ],
        hints: ["Find f_x with y held still, using the chain rule on g.", "Then dot the gradient with (−y, x)."],
      },
    ),
  }),

  // Directional derivatives.
  written({
    id: "dd-greatest",
    concept: "mv.directional-derivative",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 35,
    slot: "pd-directional",
    prompt:
      "$\\nabla f(a) = (2, -3, 6)$. What is the greatest rate at which $f$ increases at $a$, over all directions?",
    question: { kind: "number" },
    key: { kind: "number", value: 7 },
    wrong: ["49", "11", "5"],
    explanation: "The greatest rate is |∇f(a)| = √(4 + 9 + 36) = 7, along the gradient itself.",
    hints: ["Which direction climbs fastest?", "The rate along it is the gradient's length."],
    check: "(2 ** 2 + 3 ** 2 + 6 ** 2) ** 0.5",
  }),
  written({
    id: "dd-least",
    concept: "mv.directional-derivative",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 35,
    slot: "pd-directional",
    prompt: "$\\nabla f(a) = (5, 12)$. What is the least value of $D_u f(a)$ over all unit vectors $u$?",
    question: { kind: "number" },
    key: { kind: "number", value: -13 },
    wrong: ["13", "-17", "0"],
    explanation: "D_u f = |∇f| cos θ is least when u points against the gradient: −|∇f| = −13.",
    hints: ["D_u f(a) = |∇f(a)| cos θ.", "Where is the cosine least?"],
    check: "-((5 ** 2 + 12 ** 2) ** 0.5)",
  }),
  written({
    id: "dd-perpendicular",
    concept: "mv.directional-derivative",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 30,
    slot: "pd-directional",
    prompt: "$\\nabla f(a) = (2, 3)$ and $u$ is the unit vector along $(3, -2)$. What is $D_u f(a)$?",
    question: { kind: "number" },
    key: { kind: "number", value: 0 },
    wrong: ["12", "13", "1"],
    explanation: "∇f · u = (2 × 3 + 3 × (−2)) / √13 = 0: u is perpendicular to the gradient, along the level curve.",
    hints: ["Dot the gradient with the direction.", "What does a dot product of 0 say?"],
    check: "(2 * 3 + 3 * -2) / 13 ** 0.5",
  }),
  written({
    id: "dd-not-unit",
    concept: "mv.directional-derivative",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "pd-directional",
    prompt: "$f(x, y) = xy$. At what rate does $f$ change at $(2, 3)$ in the direction of $v = (3, 4)$?",
    question: { kind: "number" },
    key: { kind: "number", value: 3.4 },
    wrong: ["17", "5", "13"],
    explanation:
      "∇f = (y, x) = (3, 2). The unit vector is u = (3, 4)/5 = (0.6, 0.8), so D_u f = 1.8 + 1.6 = 3.4. Dotting with v itself gives 17, five times too much.",
    hints: ["Make v a unit vector first.", "Then dot it with ∇f(2, 3)."],
    check: mvpy("along(lambda x, y: x * y, [2, 3], [F(3, 5), F(4, 5)])"),
  }),
  written({
    id: "dd-axis",
    concept: "mv.directional-derivative",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "pd-directional",
    prompt: "$f(x, y) = x^3 + xy$. What is $D_u f(1, 1)$ for $u = (0, -1)$?",
    question: { kind: "number" },
    key: { kind: "number", value: -1 },
    wrong: ["1", "-4", "4"],
    explanation: "∇f = (3x² + y, x) = (4, 1) at (1, 1). Dotting with (0, −1) gives −1: minus the y-derivative.",
    hints: ["Find the gradient at (1, 1).", "Dot it with (0, −1)."],
    check: mvpy("along(lambda x, y: x ** 3 + x * y, [1, 1], [0, -1])"),
  }),
  written({
    id: "dd-diagonal",
    concept: "mv.directional-derivative",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 80,
    slot: "pd-directional",
    prompt:
      "$f(x, y) = x^2y$. What is $D_u f(1, 2)$ for the unit vector $u$ along $(1, 1)$? Give it to 3 decimal places.",
    question: { kind: "number" },
    key: { kind: "number", value: 3.536 },
    explanation: "∇f = (2xy, x²) = (4, 1), and u = (1, 1)/√2, so D_u f = 5/√2 ≈ 3.536.",
    hints: ["Find ∇f(1, 2).", "The unit vector along (1, 1) is (1, 1)/√2."],
    check: mvpy("round(along(lambda x, y: x ** 2 * y, [1, 2], [1 / math.sqrt(2), 1 / math.sqrt(2)]), 3)"),
  }),
  written({
    id: "dd-how-many",
    concept: "mv.directional-derivative",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 70,
    slot: "pd-directional",
    prompt: "$\\nabla f(a) = (6, 8)$. For how many unit vectors $u$ in the plane is $D_u f(a) = 5$?",
    question: { kind: "number" },
    key: { kind: "number", value: 2 },
    explanation:
      "D_u f = 10 cos θ, where θ is the angle from the gradient. 10 cos θ = 5 at θ = 60°, on either side of the gradient: two directions.",
    hints: ["Write D_u f(a) as |∇f(a)| cos θ.", "How many angles have cosine 1/2?"],
    check: "sum(1 for k in range(360) if abs(10 * __import__('math').cos(__import__('math').radians(k)) - 5) < 1e-9)",
  }),
  written({
    id: "dd-recover",
    concept: "mv.directional-derivative",
    mode: "reasoning",
    difficulty: 1,
    seconds: 90,
    slot: "pd-directional",
    prompt:
      "At a point $a$, $D_u f(a) = 2$ for $u = (1, 0)$, and $D_v f(a) = 3$ for $v = (\\frac{3}{5}, \\frac{4}{5})$. What is $f_y(a)$?",
    question: { kind: "number" },
    key: { kind: "number", value: 2.25 },
    explanation: "D_u f = f_x = 2. Then D_v f = 0.6 × 2 + 0.8 f_y = 3, so 0.8 f_y = 1.8 and f_y = 2.25.",
    hints: ["The direction (1, 0) gives f_x.", "Write D_v f as ∇f · v and solve for f_y."],
    check: "(3 - 0.6 * 2) / 0.8",
  }),
  written({
    id: "dd-angle",
    concept: "mv.directional-derivative",
    mode: "reasoning",
    difficulty: 0,
    seconds: 60,
    slot: "pd-directional",
    prompt: "$|\\nabla f(a)| = 8$ and $D_u f(a) = 4$. What is the angle between $u$ and $\\nabla f(a)$, in degrees?",
    question: { kind: "number" },
    key: { kind: "number", value: 60 },
    explanation: "D_u f = |∇f| cos θ, so cos θ = 4/8 = 1/2 and θ = 60°.",
    hints: ["D_u f(a) = |∇f(a)| cos θ for a unit vector u.", "Which angle has cosine 1/2?"],
    check: "round(__import__('math').degrees(__import__('math').acos(4 / 8)), 9)",
  }),
  written({
    id: "dd-prove",
    concept: "mv.directional-derivative",
    mode: "reasoning",
    difficulty: 1,
    slot: "pd-prove",
    ...proof(
      "$f(x, y)$ has continuous partial derivatives near $a$, and $D_u f(a) = 0$ and $D_v f(a) = 0$ for two unit vectors $u$ and $v$ that are not parallel. Prove that $\\nabla f(a) = 0$.",
      {
        rubric: [
          {
            criterion: "justified",
            guide:
              "Uses D_u f(a) = ∇f(a) · u, naming the continuity of the partial derivatives as what allows it, to turn both facts into g · u = 0 and g · v = 0 for g = ∇f(a).",
            concepts: ["mv.directional-derivative", "mv.gradient"],
          },
          {
            criterion: "strategy",
            guide:
              "Shows that a vector with dot product 0 against two non-parallel vectors of the plane is 0: for instance, the 2 by 2 system with rows u and v has determinant u₁v₂ − u₂v₁ ≠ 0, so g = 0 is its only solution.",
            concepts: ["la.singular", "la.dot-product"],
          },
          {
            criterion: "cases",
            guide: "Says where non-parallel is used: it makes the determinant non-zero, or rules out v = ±u.",
          },
          {
            criterion: "conclusion",
            guide: "Concludes that both partial derivatives at a are 0, so ∇f(a) = 0.",
          },
        ],
        solution: [
          "The partial derivatives are continuous near $a$, so $D_w f(a) = \\nabla f(a) \\cdot w$ for every unit vector $w$. Write $g = \\nabla f(a) = (g_1, g_2)$.",
          "So $u_1g_1 + u_2g_2 = 0$ and $v_1g_1 + v_2g_2 = 0$: a 2 by 2 system for $g$ with right-hand side 0.",
          "Its matrix has rows $u$ and $v$, and determinant $u_1v_2 - u_2v_1$. This is 0 exactly when $u$ and $v$ are parallel, which they are not.",
          "So the matrix is invertible, and the only solution is $g = 0$.",
          "So $\\nabla f(a) = 0$. $\\blacksquare$",
        ].join("\n"),
        anchors: [
          {
            label: "complete",
            answer: [
              "Since the partials are continuous, D_u f(a) = ∇f(a) · u and D_v f(a) = ∇f(a) · v.",
              "Let g = ∇f(a). Then g · u = 0 and g · v = 0, which is Mg = 0 for the matrix M with rows u and v.",
              "det M = u₁v₂ − u₂v₁ ≠ 0 because u and v are not parallel, so M is invertible.",
              "So g = M⁻¹0 = 0, that is ∇f(a) = 0.",
            ].join("\n"),
            scores: { justified: 2, strategy: 2, cases: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "perpendicular to two directions",
            answer: [
              "D_u f(a) = ∇f(a) · u because the partial derivatives are continuous, so ∇f(a) · u = 0.",
              "In the plane, the vectors perpendicular to u are the multiples of u⊥ = (−u₂, u₁), so ∇f(a) = c u⊥ for some c.",
              "Then 0 = ∇f(a) · v = c (u⊥ · v) = c (u₁v₂ − u₂v₁).",
              "u and v are not parallel, so u₁v₂ − u₂v₁ ≠ 0, and c = 0. So ∇f(a) = 0.",
            ].join("\n"),
            scores: { justified: 2, strategy: 2, cases: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "one direction only",
            answer: [
              "D_u f(a) = ∇f(a) · u = 0, so ∇f(a) is perpendicular to u.",
              "A vector perpendicular to a unit vector must be 0.",
              "So ∇f(a) = 0.",
            ].join("\n"),
            scores: { justified: 1, strategy: 0, cases: 0, conclusion: 1 },
            failsAt: 2,
            failure: "non-sequitur",
          },
          {
            label: "the axes assumed",
            answer: [
              "Take u = (1, 0) and v = (0, 1).",
              "Then D_u f(a) = f_x(a) = 0 and D_v f(a) = f_y(a) = 0.",
              "So ∇f(a) = (0, 0).",
            ].join("\n"),
            scores: { justified: 1, strategy: 0, cases: 0, conclusion: 1 },
            failsAt: 1,
            failure: "missing-case",
          },
        ],
        hints: [
          "Turn each fact into a dot product with ∇f(a).",
          "When does a 2 by 2 system with right-hand side 0 have only the solution 0?",
        ],
      },
    ),
  }),
];

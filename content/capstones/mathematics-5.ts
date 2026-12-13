import type { CapstoneSpec, WrittenPart } from "./types";

const GRADIENTS: WrittenPart = {
  id: "gradients-jacobian",
  title: "Gradients, differentiability and the Jacobian",
  prompt:
    "(i) Let $f(x, y) = x^2 y + y^3$. Find $\\nabla f(1, 2)$, the directional derivative of $f$ at $(1, 2)$ in the direction of $(3, 4)$, the direction in which $f$ increases fastest there with that fastest rate, and the tangent line at $(1, 2)$ to the level set of $f$ through that point. (ii) Let $g(x, y) = \\frac{xy}{x^2 + y^2}$ for $(x, y) \\neq (0, 0)$, and $g(0, 0) = 0$. Prove that both partial derivatives of $g$ exist at the origin, but that $g$ is not differentiable there. (iii) Let $F(u, v) = (u^2 - v^2, 2uv)$. Find its Jacobian matrix and that matrix's determinant, and use the linearisation of $F$ at $(1, 2)$ to estimate $F(1.1, 1.9)$; compare the estimate with the true value.",
  answer: {
    kind: "written",
    genre: "proof",
    rubric: [
      {
        criterion: "definitions",
        guide:
          "Uses the definitions as stated: a partial derivative as a limit with the other variable held still; the directional derivative along a unit vector u as ∇f · u, so (3, 4) is scaled to (3, 4)/5 first; differentiability at a point as the existence of a linear map L with (g(p + h) − g(p) − Lh)/‖h‖ → 0; and the Jacobian as the matrix of first partial derivatives, one row for each component.",
        concepts: ["mv.partial-derivatives", "mv.directional-derivative", "mv.total-derivative", "mv.jacobian"],
      },
      {
        criterion: "justified",
        guide:
          "(i) ∇f = (2xy, x² + 3y²) = (4, 13) at (1, 2); the directional derivative is (4·3 + 13·4)/5 = 64/5; f increases fastest along (4, 13)/√185, at rate √185; and the level set f = 10 has tangent line 4(x − 1) + 13(y − 2) = 0, because the gradient is perpendicular to the level set. (ii) g(x, 0) = 0 and g(0, y) = 0, so both partial derivatives at the origin are 0; but g = 1/2 all along y = x, so g is not continuous at the origin, and a function differentiable at a point is continuous there (or: the only candidate for L is 0, and along y = x the error ratio grows without bound). (iii) J = (2u, −2v; 2v, 2u) with det J = 4(u² + v²); F(1, 2) = (−3, 4) and J(1, 2) = (2, −4; 4, 2), so the estimate is (−3, 4) + J(1, 2)(0.1, −0.1) = (−2.4, 4.2), against the true (−2.4, 4.18). Score 1 for one step asserted without its reason, or one slip in the arithmetic.",
        concepts: ["mv.gradient", "mv.directional-derivative", "mv.linearisation", "mv.jacobian"],
      },
      {
        criterion: "strategy",
        guide:
          "(ii) separates what the partial derivatives see, the two axes, from what differentiability needs, every way of approaching the point at once, and finds a way of approach along which g misbehaves. Continuous partial derivatives are enough for differentiability but not needed, so showing that they are not continuous proves nothing: score 0 for that route. (iii) uses the linearisation F(p) + J(p)h rather than working F out again.",
        concepts: ["mv.total-derivative", "mv.multivariable-functions", "mv.linearisation"],
      },
      {
        criterion: "conclusion",
        guide:
          "States the gradient, the directional derivative, the direction and rate of fastest increase and the tangent line; states that g has both partial derivatives at the origin and is not differentiable there; and gives the estimate (−2.4, 4.2) beside the true value (−2.4, 4.18).",
        concepts: ["mv.gradient", "mv.multivariable-functions"],
      },
    ],
  },
  solution: [
    "(i) $f_x = 2xy$ and $f_y = x^2 + 3y^2$, so $\\nabla f(1, 2) = (4, 13)$.",
    "The unit vector in the direction of $(3, 4)$ is $u = (3, 4)/5$, so $D_u f(1, 2) = \\nabla f \\cdot u = (12 + 52)/5 = \\frac{64}{5}$.",
    "Since $D_u f = \\lVert \\nabla f \\rVert \\cos\\theta$, $f$ increases fastest along $\\nabla f$, in the direction $(4, 13)/\\sqrt{185}$, at the rate $\\lVert \\nabla f \\rVert = \\sqrt{185}$.",
    "The level set through $(1, 2)$ is $f = 10$. The gradient is perpendicular to it, so its tangent line there is $4(x - 1) + 13(y - 2) = 0$, that is $4x + 13y = 30$.",
    "(ii) $g(x, 0) = 0$ for every $x$, so $g_x(0, 0) = \\lim_{h \\to 0} (g(h, 0) - g(0, 0))/h = 0$; in the same way $g(0, y) = 0$ gives $g_y(0, 0) = 0$. Both partial derivatives exist.",
    "But on the line $y = x$, $g(t, t) = t^2/(2t^2) = \\frac{1}{2}$ for every $t \\neq 0$, so $g$ does not tend to $g(0, 0) = 0$ at the origin: $g$ is not continuous there.",
    "A function differentiable at a point is continuous there, since $g(p + h) - g(p) = Lh + o(\\lVert h \\rVert) \\to 0$. So $g$ is not differentiable at the origin.",
    "(iii) $J_F(u, v) = \\begin{pmatrix} 2u & -2v \\\\ 2v & 2u \\end{pmatrix}$, with $\\det J_F = 4u^2 + 4v^2 = 4(u^2 + v^2)$.",
    "At $(1, 2)$, $F(1, 2) = (-3, 4)$ and $J_F(1, 2) = \\begin{pmatrix} 2 & -4 \\\\ 4 & 2 \\end{pmatrix}$. The step is $h = (0.1, -0.1)$, and $J_F(1, 2)h = (0.2 + 0.4, 0.4 - 0.2) = (0.6, 0.2)$.",
    "So $F(1.1, 1.9) \\approx (-3, 4) + (0.6, 0.2) = (-2.4, 4.2)$. The true value is $(1.21 - 3.61, 2 \\cdot 1.1 \\cdot 1.9) = (-2.4, 4.18)$: the error, $(0, -0.02)$, is of the size of the step squared.",
  ].join("\n"),
  anchors: [
    {
      label: "complete",
      answer: [
        "(i) ∇f = (2xy, x² + 3y²) = (4, 13) at (1, 2). With u = (3, 4)/5, the directional derivative is ∇f · u = (12 + 52)/5 = 64/5.",
        "f increases fastest along ∇f, the direction (4, 13)/√185, at rate ‖∇f‖ = √185.",
        "The level set is f = 10, and ∇f is perpendicular to it, so the tangent line is 4(x − 1) + 13(y − 2) = 0.",
        "(ii) g(x, 0) = 0 and g(0, y) = 0, so g_x(0, 0) = g_y(0, 0) = 0, and both exist.",
        "On y = x, g(t, t) = 1/2 for t ≠ 0, so g is not continuous at the origin. A function differentiable at a point is continuous there, so g is not differentiable at the origin.",
        "(iii) J = (2u, −2v; 2v, 2u) and det J = 4(u² + v²). At (1, 2), F = (−3, 4) and J = (2, −4; 4, 2).",
        "F(1.1, 1.9) ≈ (−3, 4) + J(0.1, −0.1) = (−3, 4) + (0.6, 0.2) = (−2.4, 4.2). The true value is (−2.4, 4.18), so the estimate is off by 0.02.",
      ].join("\n"),
      scores: { definitions: 2, justified: 2, strategy: 2, conclusion: 2 },
      failsAt: null,
    },
    {
      label: "tangent line and comparison left out",
      answer: [
        "(i) ∇f(1, 2) = (4, 13). The unit vector is (3, 4)/5, so the directional derivative is 64/5.",
        "The fastest increase is along (4, 13), at rate √185. The tangent line is 4(x − 1) + 13(y − 2) = 0.",
        "(ii) g is 0 on both axes, so both partial derivatives at the origin are 0.",
        "But g = 1/2 on the line y = x, so g is not continuous at the origin, and a differentiable function must be continuous. So g is not differentiable there.",
        "(iii) J = (2u, −2v; 2v, 2u), with determinant 4(u² + v²). The linearisation at (1, 2) gives F(1.1, 1.9) ≈ (−3, 4) + (0.6, 0.2) = (−2.4, 4.2).",
      ].join("\n"),
      scores: { definitions: 2, justified: 1, strategy: 2, conclusion: 1 },
      failsAt: null,
    },
    {
      label: "partial derivatives not continuous",
      answer: [
        "(i) ∇f(1, 2) = (4, 13), and with u = (3, 4)/5 the directional derivative is 64/5. The fastest rate is √185, along (4, 13), and the tangent line is 4(x − 1) + 13(y − 2) = 0.",
        "(ii) g(x, 0) = 0 and g(0, y) = 0, so g_x(0, 0) = g_y(0, 0) = 0.",
        "Away from the origin, g_x = (y³ − x²y)/(x² + y²)², which does not tend to 0 as (x, y) → (0, 0) along y = x.",
        "So the partial derivatives are not continuous at the origin, and therefore g is not differentiable there.",
        "(iii) J = (2u, −2v; 2v, 2u), det J = 4(u² + v²), and the estimate is (−2.4, 4.2), against the true (−2.4, 4.18).",
      ].join("\n"),
      scores: { definitions: 1, justified: 1, strategy: 0, conclusion: 1 },
      failsAt: 4,
      failure: "non-sequitur",
    },
    {
      label: "direction not made a unit vector",
      answer: [
        "(i) ∇f(1, 2) = (4, 13). The directional derivative in the direction (3, 4) is (4, 13) · (3, 4) = 64.",
        "The fastest rate is ‖∇f‖ = √185, along (4, 13), and the tangent line to f = 10 is 4(x − 1) + 13(y − 2) = 0.",
        "(ii) Both partial derivatives at the origin are 0, as g is 0 on the axes. On y = x, g = 1/2, so g is not continuous at the origin, and so not differentiable there.",
        "(iii) J = (2u, −2v; 2v, 2u), det J = 4(u² + v²); F(1.1, 1.9) ≈ (−3, 4) + (0.6, 0.2) = (−2.4, 4.2), and the true value is (−2.4, 4.18).",
      ].join("\n"),
      scores: { definitions: 0, justified: 1, strategy: 2, conclusion: 1 },
      failsAt: 1,
      failure: "unjustified-step",
    },
  ],
};

const SECOND: WrittenPart = {
  id: "chain-rule-critical-points",
  title: "The chain rule, the Hessian and critical points",
  prompt:
    "(i) Let $z = f(x, y)$ for a differentiable $f$, with $x = s^2 - t^2$ and $y = 2st$. Prove that $\\left(\\frac{\\partial z}{\\partial s}\\right)^2 + \\left(\\frac{\\partial z}{\\partial t}\\right)^2 = 4(s^2 + t^2)\\left(f_x^2 + f_y^2\\right)$. (ii) The curve $x^3 + y^3 = 6xy$ passes through $(3, 3)$. Find $\\frac{dy}{dx}$ there by implicit differentiation, and say what must hold there for the method to apply. (iii) Let $g(x, y) = x^3 + y^3 - 3xy$. Find its critical points and its Hessian, and classify each critical point. Write the second-order Taylor polynomial of $g$ at its local minimum in the step $(u, v)$, prove that its quadratic part is positive for every step $(u, v) \\neq (0, 0)$, and say whether that minimum is a global one.",
  answer: {
    kind: "written",
    genre: "proof",
    rubric: [
      {
        criterion: "definitions",
        guide:
          "Uses the multivariable chain rule as stated, z_s = f_x x_s + f_y y_s and the same for t; a critical point as one where the gradient is zero; the Hessian as the matrix of second partial derivatives; and the second-order Taylor polynomial as the value, plus the gradient term, plus half the quadratic form of the Hessian.",
        concepts: ["mv.multivariable-chain-rule", "mv.hessian", "mv.second-order-taylor", "mv.critical-points"],
      },
      {
        criterion: "justified",
        guide:
          "(i) z_s = 2s f_x + 2t f_y and z_t = −2t f_x + 2s f_y; squaring and adding, the cross terms ±8st f_x f_y cancel, leaving 4(s² + t²)(f_x² + f_y²). (ii) With F = x³ + y³ − 6xy, F_x = 3x² − 6y = 9 and F_y = 3y² − 6x = 9 at (3, 3), so dy/dx = −F_x/F_y = −1. (iii) g_x = 3x² − 3y and g_y = 3y² − 3x vanish where y = x² and x = y², so x⁴ = x, giving (0, 0) and (1, 1); the Hessian is (6x, −3; −3, 6y), with determinant −9 at (0, 0), a saddle, and 27 with g_xx = 6 > 0 at (1, 1), a local minimum with g(1, 1) = −1; the Taylor polynomial is −1 + 3u² − 3uv + 3v², and 3(u² − uv + v²) = 3((u − v/2)² + 3v²/4), which is positive unless u = v = 0. Score 1 for one step asserted without its working, or one slip in the arithmetic.",
        concepts: [
          "mv.chain-rule-practice",
          "mv.implicit-differentiation",
          "mv.critical-points",
          "mv.hessian",
          "mv.second-order-taylor",
        ],
      },
      {
        criterion: "strategy",
        guide:
          "(i) applies the chain rule through both x and y for each of s and t before squaring. (ii) differentiates the whole equation, or uses −F_x/F_y, rather than solving for y. (iii) shows the quadratic part positive for every step, by completing the square or by the Hessian's leading minors 6 and 27, never by trying a few steps.",
        concepts: ["mv.multivariable-chain-rule", "mv.second-order-taylor"],
      },
      {
        criterion: "cases",
        guide:
          "Finds every solution of g_x = g_y = 0, x = 0 included, and classifies both critical points; states that the method of (ii) needs F_y ≠ 0 at the point; and shows the minimum is not global by a point where g is below −1, such as g(−2, 0) = −8, since g(x, 0) = x³ has no lower bound.",
        concepts: ["mv.critical-points", "mv.implicit-differentiation"],
      },
    ],
  },
  solution: [
    "(i) By the chain rule, $z_s = f_x x_s + f_y y_s = 2s f_x + 2t f_y$ and $z_t = f_x x_t + f_y y_t = -2t f_x + 2s f_y$.",
    "Squaring, $z_s^2 = 4s^2 f_x^2 + 8st f_x f_y + 4t^2 f_y^2$ and $z_t^2 = 4t^2 f_x^2 - 8st f_x f_y + 4s^2 f_y^2$.",
    "Adding, the cross terms cancel: $z_s^2 + z_t^2 = 4(s^2 + t^2) f_x^2 + 4(s^2 + t^2) f_y^2 = 4(s^2 + t^2)(f_x^2 + f_y^2)$.",
    "(ii) Let $F(x, y) = x^3 + y^3 - 6xy$, so the curve is $F = 0$. Differentiating along the curve, $F_x + F_y \\frac{dy}{dx} = 0$, so $\\frac{dy}{dx} = -\\frac{F_x}{F_y}$ wherever $F_y \\neq 0$.",
    "At $(3, 3)$, $F_x = 3x^2 - 6y = 9$ and $F_y = 3y^2 - 6x = 9 \\neq 0$, so $\\frac{dy}{dx} = -1$.",
    "(iii) $g_x = 3x^2 - 3y$ and $g_y = 3y^2 - 3x$. Both are 0 when $y = x^2$ and $x = y^2$, so $x = x^4$, that is $x(x^3 - 1) = 0$: $x = 0$ or $x = 1$. The critical points are $(0, 0)$ and $(1, 1)$.",
    "The Hessian is $H = \\begin{pmatrix} 6x & -3 \\\\ -3 & 6y \\end{pmatrix}$.",
    "At $(0, 0)$, $\\det H = -9 < 0$: the eigenvalues have opposite signs, so $(0, 0)$ is a saddle point.",
    "At $(1, 1)$, $\\det H = 36 - 9 = 27 > 0$ and $g_{xx} = 6 > 0$: $H$ is positive definite, so $(1, 1)$ is a local minimum, with $g(1, 1) = -1$.",
    "The gradient is zero there, so the second-order Taylor polynomial is $g(1 + u, 1 + v) \\approx -1 + \\frac{1}{2}(6u^2 - 6uv + 6v^2) = -1 + 3u^2 - 3uv + 3v^2$.",
    "Its quadratic part is $3(u^2 - uv + v^2) = 3\\left((u - \\tfrac{v}{2})^2 + \\tfrac{3}{4}v^2\\right)$, a sum of squares, which is 0 only when $v = 0$ and $u = v/2 = 0$. So it is positive for every step $(u, v) \\neq (0, 0)$.",
    "The minimum is not global: $g(x, 0) = x^3$ falls without bound as $x \\to -\\infty$, and already $g(-2, 0) = -8 < -1$.",
  ].join("\n"),
  anchors: [
    {
      label: "complete",
      answer: [
        "(i) z_s = 2s f_x + 2t f_y and z_t = −2t f_x + 2s f_y by the chain rule.",
        "z_s² = 4s² f_x² + 8st f_x f_y + 4t² f_y² and z_t² = 4t² f_x² − 8st f_x f_y + 4s² f_y². Adding, the cross terms cancel, giving 4(s² + t²)(f_x² + f_y²).",
        "(ii) F = x³ + y³ − 6xy. F_x + F_y y′ = 0, so y′ = −F_x/F_y, which needs F_y ≠ 0. At (3, 3), F_x = 9 and F_y = 9, so dy/dx = −1.",
        "(iii) g_x = 3x² − 3y = 0 and g_y = 3y² − 3x = 0 give y = x² and x = x⁴, so x = 0 or x = 1: the points (0, 0) and (1, 1).",
        "H = (6x, −3; −3, 6y). At (0, 0), det H = −9 < 0, a saddle. At (1, 1), det H = 27 > 0 and g_xx = 6 > 0, a local minimum, g = −1.",
        "Taylor at (1, 1): −1 + 3u² − 3uv + 3v², and 3(u² − uv + v²) = 3((u − v/2)² + 3v²/4) > 0 unless u = v = 0.",
        "Not a global minimum: g(−2, 0) = −8 < −1.",
      ].join("\n"),
      scores: { definitions: 2, justified: 2, strategy: 2, cases: 2 },
      failsAt: null,
    },
    {
      label: "cancellation asserted, condition left out",
      answer: [
        "(i) z_s = 2s f_x + 2t f_y and z_t = −2t f_x + 2s f_y. Squaring and adding gives 4(s² + t²)(f_x² + f_y²).",
        "(ii) Differentiating, 3x² + 3y²y′ = 6y + 6xy′, so at (3, 3), 27 + 27y′ = 18 + 18y′, and y′ = −1.",
        "(iii) Critical points where y = x² and x = y²: x⁴ = x, so (0, 0) and (1, 1). The Hessian is (6x, −3; −3, 6y).",
        "At (0, 0) its determinant is −9, a saddle; at (1, 1) it is 27 with g_xx = 6, a local minimum of −1.",
        "Taylor: −1 + 3u² − 3uv + 3v². The quadratic part has leading minors 6 and 27 in its matrix, both positive, so it is positive definite: positive for every nonzero step.",
        "It is not a global minimum, as g(−2, 0) = −8.",
      ].join("\n"),
      scores: { definitions: 2, justified: 1, strategy: 2, cases: 1 },
      failsAt: null,
    },
    {
      label: "x = 0 divided away",
      answer: [
        "(i) z_s = 2s f_x + 2t f_y, z_t = −2t f_x + 2s f_y; squared and added, the ±8st f_x f_y cancel and leave 4(s² + t²)(f_x² + f_y²).",
        "(ii) dy/dx = −F_x/F_y = −9/9 = −1, which needs F_y ≠ 0 at (3, 3).",
        "(iii) From y = x² and x = y², x = x⁴. Dividing by x, x³ = 1, so x = 1 and the only critical point is (1, 1).",
        "The Hessian there is (6, −3; −3, 6), with determinant 27 and g_xx = 6, so (1, 1) is a local minimum.",
        "Taylor: −1 + 3u² − 3uv + 3v² = −1 + 3((u − v/2)² + 3v²/4), positive in its quadratic part for every nonzero step.",
        "Since (1, 1) is the only critical point, it is the global minimum.",
      ].join("\n"),
      scores: { definitions: 2, justified: 1, strategy: 2, cases: 0 },
      failsAt: 3,
      failure: "missing-case",
    },
    {
      label: "a few steps tried",
      answer: [
        "(i) z_s = 2s f_x + 2t f_y and z_t = −2t f_x + 2s f_y; adding their squares, the cross terms cancel, giving 4(s² + t²)(f_x² + f_y²).",
        "(ii) At (3, 3), F_x = 9 and F_y = 9, so dy/dx = −1, as F_y ≠ 0.",
        "(iii) The critical points are (0, 0) and (1, 1); the Hessian (6x, −3; −3, 6y) has determinant −9 at (0, 0), a saddle, and 27 at (1, 1), a minimum.",
        "Taylor at (1, 1): −1 + 3u² − 3uv + 3v².",
        "The quadratic part is 3 at (1, 0), 3 at (0, 1), 3 at (1, 1) and 9 at (1, −1), so it is positive for every step.",
        "g(1, 1) = −1 is the smallest value of g.",
      ].join("\n"),
      scores: { definitions: 2, justified: 1, strategy: 0, cases: 0 },
      failsAt: 5,
      failure: "quantifier-slip",
    },
  ],
};

const MATRIX: WrittenPart = {
  id: "matrix-calculus-backpropagation",
  title: "Matrix calculus and backpropagation",
  prompt:
    "(i) $A$ is a symmetric $n \\times n$ matrix, and $f(x) = \\frac{x^\\top A x}{x^\\top x}$ for $x \\neq 0$. Prove with differentials that $\\nabla f(x) = \\frac{2}{x^\\top x}\\big(Ax - f(x)\\,x\\big)$, and deduce that the points where $\\nabla f = 0$ are exactly the eigenvectors of $A$, with $f$ equal to the eigenvalue there. (ii) $X$ is an $m \\times n$ matrix, $y \\in \\mathbb{R}^m$ and $L(w) = \\frac{1}{2}\\lVert Xw - y \\rVert^2$. Prove that $\\nabla L(w) = X^\\top (Xw - y)$. Then, for a layer with weight matrix $W$, input $x$ and target $y$, prove that $\\ell(W) = \\frac{1}{2}\\lVert Wx - y \\rVert^2$ has gradient $\\frac{\\partial \\ell}{\\partial W} = (Wx - y)x^\\top$. (iii) A small network takes $x = (1, 2)$ through $a = Wx$, $h = \\operatorname{relu}(a)$, $\\hat{y} = v^\\top h$ and $L = \\frac{1}{2}(\\hat{y} - y)^2$, with $W = \\begin{pmatrix} 1 & -1 \\\\ 2 & 1 \\end{pmatrix}$, $v = (3, -1)$ and $y = 1$. Name the nodes and edges of its computational graph, run the forward pass, then find $\\frac{\\partial L}{\\partial v}$, $\\frac{\\partial L}{\\partial W}$ and $\\frac{\\partial L}{\\partial x}$ by one backward pass, and explain why the backward pass costs about as much as the forward pass.",
  answer: {
    kind: "written",
    genre: "proof",
    rubric: [
      {
        criterion: "definitions",
        guide:
          "Uses the differential as stated: df is the part of f(x + dx) − f(x) linear in dx, and df = ∇f · dx, or tr(Gᵀ dW) for a matrix variable, reads off the gradient G; uses the product and quotient rules for differentials and that a number is its own transpose; and takes the relu's derivative as 1 where its input is positive and 0 where it is negative.",
        concepts: ["mv.vector-derivatives", "mv.matrix-differentials", "mv.matrix-identities"],
      },
      {
        criterion: "justified",
        guide:
          "(i) With N = xᵀAx and D = xᵀx, dN = dxᵀAx + xᵀA dx = 2xᵀA dx, since dxᵀAx is a number, equal to its transpose xᵀAᵀ dx, and Aᵀ = A; dD = 2xᵀ dx; so df = (D dN − N dD)/D² = (2/D)(Ax − f(x)x) · dx. The gradient is 0 exactly when Ax = f(x)x, so a critical point is an eigenvector with eigenvalue f(x); and conversely, at an eigenvector with Ax = λx, f(x) = λ and the gradient is 0. (ii) dL = (Xw − y)ᵀX dw, so ∇L = Xᵀ(Xw − y); dℓ = (Wx − y)ᵀ dW x = tr(x(Wx − y)ᵀ dW), so the gradient is (Wx − y)xᵀ. (iii) a = (−1, 4), h = (0, 4), ŷ = −4 and L = 12.5; then ∂L/∂ŷ = −5, ∂L/∂v = (0, −20), ∂L/∂h = (−15, 5), ∂L/∂a = (0, 5), ∂L/∂W = (0, 0; 5, 10) and ∂L/∂x = Wᵀ(0, 5) = (10, 5). A gradient found entry by entry is as good, if every entry is covered. Score 1 for one step asserted without its working, or one slip in the arithmetic.",
        concepts: ["mv.matrix-identities", "mv.layer-gradients", "mv.backpropagation"],
      },
      {
        criterion: "strategy",
        guide:
          "In (iii), runs the forward pass first and keeps its values, then passes the gradient back node by node from L to the inputs by the chain rule, multiplying by each node's local derivative, the relu's 0 or 1 included, and using ∂L/∂a for both W and x.",
        concepts: ["mv.computational-graphs", "mv.backpropagation"],
      },
      {
        criterion: "conclusion",
        guide:
          "States the three gradient formulas, and that the critical points of f are the eigenvectors of A, where f is the eigenvalue; the forward values and the three gradients of (iii); and why a backward pass costs a small constant times the forward pass: each edge's local derivative is used once, in reverse order, with the forward values already kept.",
        concepts: ["mv.backpropagation", "mv.layer-gradients", "mv.computational-graphs"],
      },
    ],
  },
  solution: [
    "(i) Write $N = x^\\top A x$ and $D = x^\\top x$, so $f = N/D$. By the product rule, $dN = (dx)^\\top A x + x^\\top A \\, dx$; the first term is a number, so it equals its transpose $x^\\top A^\\top dx = x^\\top A \\, dx$, as $A$ is symmetric. So $dN = 2x^\\top A \\, dx$, and in the same way $dD = 2x^\\top dx$.",
    "By the quotient rule, $df = \\frac{D \\, dN - N \\, dD}{D^2} = \\frac{2}{D}\\left(x^\\top A - \\frac{N}{D} x^\\top\\right) dx = \\frac{2}{x^\\top x}\\big(Ax - f(x)\\,x\\big) \\cdot dx$, so $\\nabla f(x) = \\frac{2}{x^\\top x}\\big(Ax - f(x)\\,x\\big)$.",
    "So $\\nabla f(x) = 0$ exactly when $Ax = f(x)\\,x$, that is when $x \\neq 0$ is an eigenvector of $A$ with eigenvalue $f(x)$. Conversely, if $Ax = \\lambda x$ with $x \\neq 0$, then $f(x) = \\lambda x^\\top x / x^\\top x = \\lambda$, and $Ax - f(x)\\,x = 0$.",
    "(ii) Let $r = Xw - y$, so $L = \\frac{1}{2} r^\\top r$ and $dr = X \\, dw$. Then $dL = r^\\top dr = (Xw - y)^\\top X \\, dw = \\big(X^\\top (Xw - y)\\big) \\cdot dw$, so $\\nabla L(w) = X^\\top (Xw - y)$.",
    "For the layer, let $e = Wx - y$, so $de = dW \\, x$ and $d\\ell = e^\\top dW \\, x$. This is a number, so it equals its trace, and $\\operatorname{tr}(e^\\top dW \\, x) = \\operatorname{tr}(x e^\\top dW) = \\operatorname{tr}\\big((e x^\\top)^\\top dW\\big)$.",
    "So $\\frac{\\partial \\ell}{\\partial W} = e x^\\top = (Wx - y)x^\\top$.",
    "(iii) The graph has nodes $x, W, a, h, v, \\hat{y}, L$, with edges $x \\to a$, $W \\to a$, $a \\to h$, $h \\to \\hat{y}$, $v \\to \\hat{y}$ and $\\hat{y} \\to L$.",
    "Forward: $a = Wx = (1 - 2, 2 + 2) = (-1, 4)$, $h = \\operatorname{relu}(a) = (0, 4)$, $\\hat{y} = v^\\top h = -4$ and $L = \\frac{1}{2}(-4 - 1)^2 = 12.5$.",
    "Backward: $\\frac{\\partial L}{\\partial \\hat{y}} = \\hat{y} - y = -5$; then $\\frac{\\partial L}{\\partial v} = -5h = (0, -20)$ and $\\frac{\\partial L}{\\partial h} = -5v = (-15, 5)$.",
    "The relu passes the gradient only where $a > 0$, so $\\frac{\\partial L}{\\partial a} = (-15 \\cdot 0, 5 \\cdot 1) = (0, 5)$.",
    "By (ii)'s rule for a layer, $\\frac{\\partial L}{\\partial W} = \\frac{\\partial L}{\\partial a} x^\\top = \\begin{pmatrix} 0 & 0 \\\\ 5 & 10 \\end{pmatrix}$, and $\\frac{\\partial L}{\\partial x} = W^\\top \\frac{\\partial L}{\\partial a} = (10, 5)$.",
    "The backward pass visits each edge once, in reverse order, multiplying by that edge's local derivative, which it works out from values the forward pass kept. So it does a small constant times the forward pass's work, however many inputs there are.",
  ].join("\n"),
  anchors: [
    {
      label: "complete",
      answer: [
        "(i) Let N = xᵀAx and D = xᵀx. dN = dxᵀAx + xᵀA dx = 2xᵀA dx, since dxᵀAx is a number equal to its transpose xᵀAᵀdx and Aᵀ = A; and dD = 2xᵀdx.",
        "df = (D dN − N dD)/D² = (2/D)(xᵀA − f(x)xᵀ)dx, so ∇f = (2/D)(Ax − f(x)x).",
        "So ∇f = 0 exactly when Ax = f(x)x: x is an eigenvector with eigenvalue f(x). Conversely, if Ax = λx then f(x) = λ and ∇f = 0.",
        "(ii) With r = Xw − y, dL = rᵀX dw, so ∇L = Xᵀ(Xw − y).",
        "For the layer, dℓ = (Wx − y)ᵀ dW x = tr(x(Wx − y)ᵀ dW), so ∂ℓ/∂W = (Wx − y)xᵀ.",
        "(iii) Graph: x and W feed a, a feeds h, h and v feed ŷ, ŷ feeds L. Forward: a = (−1, 4), h = (0, 4), ŷ = −4, L = 12.5.",
        "Backward: ∂L/∂ŷ = −5, ∂L/∂v = −5h = (0, −20), ∂L/∂h = −5v = (−15, 5), and the relu kills the first entry: ∂L/∂a = (0, 5).",
        "∂L/∂W = (0, 5)xᵀ = (0, 0; 5, 10) and ∂L/∂x = Wᵀ(0, 5) = (10, 5).",
        "Each edge's local derivative is used once, from kept forward values, so the backward pass costs a small multiple of the forward pass.",
      ].join("\n"),
      scores: { definitions: 2, justified: 2, strategy: 2, conclusion: 2 },
      failsAt: null,
    },
    {
      label: "converse left out, layer rule asserted",
      answer: [
        "(i) d(xᵀAx) = 2xᵀA dx and d(xᵀx) = 2xᵀdx, so by the quotient rule ∇f = (2/xᵀx)(Ax − f(x)x). Where ∇f = 0, Ax = f(x)x, so x is an eigenvector with eigenvalue f(x).",
        "(ii) dL = (Xw − y)ᵀX dw, so ∇L = Xᵀ(Xw − y). In the same way ∂ℓ/∂W = (Wx − y)xᵀ.",
        "(iii) a = (−1, 4), h = (0, 4), ŷ = −4, L = 12.5.",
        "∂L/∂ŷ = −5, ∂L/∂v = (0, −20), ∂L/∂h = (−15, 5), ∂L/∂a = (0, 5) through the relu, ∂L/∂W = (0, 0; 5, 10), ∂L/∂x = (10, 5).",
      ].join("\n"),
      scores: { definitions: 2, justified: 1, strategy: 2, conclusion: 1 },
      failsAt: null,
    },
    {
      label: "quotient rule with the wrong sign",
      answer: [
        "(i) With N = xᵀAx and D = xᵀx, dN = 2xᵀA dx and dD = 2xᵀdx, so df = (D dN + N dD)/D² and ∇f = (2/D)(Ax + f(x)x).",
        "So ∇f = 0 where Ax = −f(x)x: the critical points are eigenvectors whose eigenvalue is −f(x).",
        "(ii) dL = (Xw − y)ᵀX dw, so ∇L = Xᵀ(Xw − y), and dℓ = (Wx − y)ᵀ dW x gives ∂ℓ/∂W = (Wx − y)xᵀ.",
        "(iii) a = (−1, 4), h = (0, 4), ŷ = −4, L = 12.5; backward, ∂L/∂v = (0, −20), ∂L/∂a = (0, 5), ∂L/∂W = (0, 0; 5, 10), ∂L/∂x = (10, 5).",
        "The backward pass uses each edge once, so it costs about what the forward pass does.",
      ].join("\n"),
      scores: { definitions: 1, justified: 0, strategy: 2, conclusion: 0 },
      failsAt: 1,
      failure: "unjustified-step",
    },
    {
      label: "relu skipped on the way back",
      answer: [
        "(i) d(xᵀAx) = 2xᵀA dx, as dxᵀAx equals its transpose and A = Aᵀ, and d(xᵀx) = 2xᵀdx; the quotient rule gives ∇f = (2/xᵀx)(Ax − f(x)x), which is 0 exactly when Ax = f(x)x, and at an eigenvector f is its eigenvalue.",
        "(ii) ∇L = Xᵀ(Xw − y) from dL = (Xw − y)ᵀX dw, and ∂ℓ/∂W = (Wx − y)xᵀ from dℓ = tr(x(Wx − y)ᵀ dW).",
        "(iii) Forward: a = (−1, 4), h = (0, 4), ŷ = −4, L = 12.5.",
        "Backward: ∂L/∂ŷ = −5, ∂L/∂v = (0, −20), ∂L/∂h = (−15, 5), so ∂L/∂a = (−15, 5).",
        "∂L/∂W = (−15, 5)xᵀ = (−15, −30; 5, 10) and ∂L/∂x = Wᵀ(−15, 5) = (−5, 20).",
      ].join("\n"),
      scores: { definitions: 1, justified: 1, strategy: 1, conclusion: 1 },
      failsAt: 4,
      failure: "unjustified-step",
    },
  ],
};

const DESCENT: WrittenPart = {
  id: "autodiff-descent",
  title: "Automatic differentiation and gradient descent",
  prompt:
    "(i) Let $f(x, y) = x^2 y + xy$, computed as $a = xy$, $b = ax$ and $f = b + a$. At $(x, y) = (2, 3)$, find $\\nabla f$ by forward mode, with one tangent pass for each input, and again by reverse mode, with one adjoint pass. Say which mode you would use for a loss of a million parameters, and why. (ii) Prove that for a function with a continuous third derivative, the central difference $\\frac{f(x + h) - f(x - h)}{2h}$ differs from $f'(x)$ by at most a constant times $h^2$, while the one-sided difference $\\frac{f(x + h) - f(x)}{h}$ differs from it by about a constant times $h$. Then estimate $\\frac{\\partial f}{\\partial x}(2, 3)$ for the $f$ of (i) with $h = 0.1$ both ways, and explain why the central difference is exact here. (iii) Gradient descent with a fixed step $\\eta > 0$ minimises $q(x, y) = \\frac{1}{2}(x^2 + 9y^2)$. Take one step from $(1, 1)$ with $\\eta = 0.1$. Prove that the iterates tend to $(0, 0)$ from every start exactly when $0 < \\eta < \\frac{2}{9}$. Find the step that makes the slower of the two coordinates shrink fastest, and that rate, and say how the condition number of the Hessian governs it.",
  answer: {
    kind: "written",
    genre: "proof",
    rubric: [
      {
        criterion: "definitions",
        guide:
          "Uses forward mode as carrying each value's derivative along one input direction, seeded with (ẋ, ẏ) = (1, 0) or (0, 1); reverse mode as carrying adjoints, the derivative of f with respect to each node, from f back to the inputs; the gradient descent step as p − η∇q(p); and the condition number as the Hessian's largest eigenvalue over its smallest.",
        concepts: ["mv.forward-mode", "mv.reverse-mode", "mv.gradient-descent", "mv.conditioning"],
      },
      {
        criterion: "justified",
        guide:
          "(i) a = 6, b = 12, f = 18; the tangent passes give ȧ = 3, ḃ = 12, ḟ = 15 and ȧ = 2, ḃ = 4, ḟ = 6; the adjoint pass gives b̄ = 1, ā = 1 + x b̄ = 3, x̄ = a b̄ + y ā = 15 and ȳ = x ā = 6, so ∇f = (15, 6). (ii) By Taylor's theorem with remainder, f(x ± h) = f(x) ± hf′(x) + h²f″(x)/2 ± h³f‴(ξ±)/6, so the central difference is f′(x) + h²(f‴(ξ₊) + f‴(ξ₋))/12, within Mh²/6 of f′(x) where |f‴| ≤ M, and the one-sided difference is f′(x) + hf″(ξ)/2; the values are 15.0 and 15.3, and the central one is exact because f is quadratic in x, so its third derivative in x is 0. (iii) The step is ((1 − η)x, (1 − 9η)y), so (1, 1) goes to (0.9, 0.1); after k steps the coordinates are (1 − η)ᵏx₀ and (1 − 9η)ᵏy₀; the rate max(|1 − η|, |1 − 9η|) is least when 1 − η = 9η − 1, at η = 1/5, where it is 4/5. Score 1 for one step asserted without its working, or one slip in the arithmetic.",
        concepts: ["mv.forward-mode", "mv.reverse-mode", "mv.gradient-checking", "mv.gradient-descent"],
      },
      {
        criterion: "strategy",
        guide:
          "Chooses reverse mode for many inputs and one output, since one adjoint pass gives every partial derivative while forward mode needs a pass for each input; proves (ii) from Taylor's theorem with a remainder, never from the numbers of one example; and treats the two coordinates of (iii) separately, as the diagonal Hessian allows.",
        concepts: ["mv.reverse-mode", "mv.gradient-checking", "mv.conditioning"],
      },
      {
        criterion: "cases",
        guide:
          "(iii) proves both directions of 'exactly when': for 0 < η < 2/9 both factors |1 − η| and |1 − 9η| are below 1, so every start tends to 0; and for η ≥ 2/9, |1 − 9η| ≥ 1, so a start with y₀ ≠ 0 does not tend to 0 (at η = 2/9 its y-coordinate flips sign without shrinking).",
        concepts: ["mv.gradient-descent", "mv.conditioning"],
      },
      {
        criterion: "conclusion",
        guide:
          "States ∇f(2, 3) = (15, 6) from both modes and the mode for a million parameters; both orders of error, with the values 15.0 and 15.3; the step to (0.9, 0.1); the range 0 < η < 2/9; and the best step 1/5 with rate 4/5 = (κ − 1)/(κ + 1), which nears 1, so descent slows, as the condition number κ = 9 grows.",
        concepts: ["mv.conditioning", "mv.gradient-checking"],
      },
    ],
  },
  solution: [
    "(i) Forward values at $(2, 3)$: $a = xy = 6$, $b = ax = 12$, $f = b + a = 18$.",
    "Tangent pass with $(\\dot{x}, \\dot{y}) = (1, 0)$: $\\dot{a} = \\dot{x}y + x\\dot{y} = 3$, $\\dot{b} = \\dot{a}x + a\\dot{x} = 6 + 6 = 12$, $\\dot{f} = \\dot{b} + \\dot{a} = 15$. So $\\frac{\\partial f}{\\partial x} = 15$.",
    "Tangent pass with $(\\dot{x}, \\dot{y}) = (0, 1)$: $\\dot{a} = x = 2$, $\\dot{b} = \\dot{a}x = 4$, $\\dot{f} = 4 + 2 = 6$. So $\\frac{\\partial f}{\\partial y} = 6$.",
    "Adjoint pass: $\\bar{f} = 1$, so $\\bar{b} = 1$; $a$ feeds $f$ and $b$, so $\\bar{a} = 1 + \\bar{b}x = 3$; $x$ feeds $a$ and $b$, so $\\bar{x} = \\bar{a}y + \\bar{b}a = 9 + 6 = 15$; and $\\bar{y} = \\bar{a}x = 6$. Both modes give $\\nabla f(2, 3) = (15, 6)$, which $(2xy + y, x^2 + x)$ confirms.",
    "For a loss of a million parameters, use reverse mode: one adjoint pass gives every partial derivative of the one output, while forward mode would need a million tangent passes.",
    "(ii) Taylor's theorem with remainder gives $f(x \\pm h) = f(x) \\pm hf'(x) + \\frac{h^2}{2}f''(x) \\pm \\frac{h^3}{6}f'''(\\xi_\\pm)$ for some $\\xi_\\pm$ between $x$ and $x \\pm h$.",
    "Subtracting, the $f(x)$ and $f''$ terms cancel: $\\frac{f(x + h) - f(x - h)}{2h} = f'(x) + \\frac{h^2}{12}\\big(f'''(\\xi_+) + f'''(\\xi_-)\\big)$. If $|f'''| \\le M$ near $x$, the error is at most $\\frac{M}{6}h^2$.",
    "With one fewer term, $f(x + h) = f(x) + hf'(x) + \\frac{h^2}{2}f''(\\xi)$, so $\\frac{f(x + h) - f(x)}{h} = f'(x) + \\frac{h}{2}f''(\\xi)$, an error of about $\\frac{h}{2}f''(x)$, a constant times $h$ whenever $f''(x) \\neq 0$.",
    "For $f$ of (i) with $y = 3$, $f(x, 3) = 3x^2 + 3x$: the central difference is $\\frac{f(2.1, 3) - f(1.9, 3)}{0.2} = \\frac{19.53 - 16.53}{0.2} = 15.0$, and the one-sided one is $\\frac{19.53 - 18}{0.1} = 15.3$, off by $\\frac{h}{2}f_{xx} = 0.05 \\cdot 6 = 0.3$.",
    "The central difference is exact because $f$ is quadratic in $x$, so its third derivative in $x$ is 0 and the error term vanishes.",
    "(iii) $\\nabla q = (x, 9y)$, so a step sends $(x, y)$ to $((1 - \\eta)x, (1 - 9\\eta)y)$. From $(1, 1)$ with $\\eta = 0.1$ it gives $(0.9, 0.1)$.",
    "After $k$ steps, $x_k = (1 - \\eta)^k x_0$ and $y_k = (1 - 9\\eta)^k y_0$.",
    "If $0 < \\eta < \\frac{2}{9}$, then $|1 - \\eta| < 1$ and $-1 < 1 - 9\\eta < 1$, so both coordinates tend to 0 from every start.",
    "If $\\eta \\ge \\frac{2}{9}$, then $1 - 9\\eta \\le -1$, so $|y_k| = |1 - 9\\eta|^k |y_0| \\ge |y_0|$, and a start with $y_0 \\neq 0$ never reaches 0. So the iterates tend to $(0, 0)$ from every start exactly when $0 < \\eta < \\frac{2}{9}$.",
    "The slower coordinate shrinks by $\\rho(\\eta) = \\max(|1 - \\eta|, |1 - 9\\eta|)$ a step. The first falls and the second rises as $\\eta$ grows past $\\frac{1}{9}$, so the maximum is least where $1 - \\eta = 9\\eta - 1$, at $\\eta = \\frac{1}{5}$, where $\\rho = \\frac{4}{5}$.",
    "The Hessian is $\\operatorname{diag}(1, 9)$, with condition number $\\kappa = 9$, and the best rate is $\\frac{\\kappa - 1}{\\kappa + 1} = \\frac{8}{10} = \\frac{4}{5}$. The larger $\\kappa$, the nearer this is to 1, and the slower descent goes.",
  ].join("\n"),
  anchors: [
    {
      label: "complete",
      answer: [
        "(i) a = 6, b = 12, f = 18. Seed (1, 0): ȧ = 3, ḃ = ȧx + aẋ = 12, ḟ = 15. Seed (0, 1): ȧ = 2, ḃ = 4, ḟ = 6.",
        "Reverse: b̄ = 1, ā = 1 + x b̄ = 3, x̄ = y ā + a b̄ = 15, ȳ = x ā = 6. So ∇f = (15, 6) both ways. For a million parameters, reverse mode: one pass gives all of them, forward mode needs one pass for each.",
        "(ii) By Taylor with remainder, f(x ± h) = f ± hf′ + h²f″/2 ± h³f‴(ξ±)/6. So the central difference is f′ + h²(f‴(ξ₊) + f‴(ξ₋))/12, within Mh²/6 of f′ when |f‴| ≤ M.",
        "The one-sided difference is f′ + hf″(ξ)/2, an error of order h.",
        "With h = 0.1: central (19.53 − 16.53)/0.2 = 15.0, one-sided (19.53 − 18)/0.1 = 15.3. The central one is exact because f is quadratic in x, so its third x-derivative is 0.",
        "(iii) ∇q = (x, 9y), so a step gives ((1 − η)x, (1 − 9η)y): (0.9, 0.1) from (1, 1).",
        "After k steps, (1 − η)ᵏx₀ and (1 − 9η)ᵏy₀. For 0 < η < 2/9 both factors have size below 1, so both tend to 0. For η ≥ 2/9, 1 − 9η ≤ −1, so y never shrinks when y₀ ≠ 0.",
        "The rate max(|1 − η|, |1 − 9η|) is least at 1 − η = 9η − 1, η = 1/5, rate 4/5 = (κ − 1)/(κ + 1) with κ = 9. A larger condition number brings the rate nearer 1, so descent is slower.",
      ].join("\n"),
      scores: { definitions: 2, justified: 2, strategy: 2, cases: 2, conclusion: 2 },
      failsAt: null,
    },
    {
      label: "one tangent pass, rate not tied to κ",
      answer: [
        "(i) a = 6, b = 12, f = 18. Forward with seed (1, 0) gives ḟ = 15, and the same with (0, 1) gives 6.",
        "Reverse: b̄ = 1, ā = 3, x̄ = 15, ȳ = 6. Reverse mode suits a million parameters, as one adjoint pass gives every partial derivative.",
        "(ii) Taylor: f(x ± h) = f ± hf′ + h²f″/2 ± h³f‴(ξ±)/6, so the central difference is f′ + O(h²), and the one-sided one is f′ + hf″(ξ)/2.",
        "The values are 15.0 and 15.3; the central one is exact because f is quadratic in x.",
        "(iii) The step gives (0.9, 0.1). The coordinates are (1 − η)ᵏx₀ and (1 − 9η)ᵏy₀: they tend to 0 when both |1 − η| < 1 and |1 − 9η| < 1, which is 0 < η < 2/9, and y does not when η ≥ 2/9 and y₀ ≠ 0.",
        "The best step is η = 1/5, where |1 − η| = |1 − 9η| = 4/5.",
      ].join("\n"),
      scores: { definitions: 2, justified: 1, strategy: 2, cases: 2, conclusion: 1 },
      failsAt: null,
    },
    {
      label: "one direction only",
      answer: [
        "(i) Forward passes give ∂f/∂x = 15 and ∂f/∂y = 6; the adjoint pass gives x̄ = 15 and ȳ = 6. Reverse mode for a million parameters, since one pass gives them all.",
        "(ii) Taylor with remainder gives the central difference f′ + h²(f‴(ξ₊) + f‴(ξ₋))/12 and the one-sided f′ + hf″(ξ)/2.",
        "With h = 0.1 they give 15.0 and 15.3; the first is exact since f is quadratic in x.",
        "(iii) A step gives ((1 − η)x, (1 − 9η)y), so (0.9, 0.1) from (1, 1).",
        "If 0 < η < 2/9 both factors are below 1 in size, so the iterates tend to (0, 0). That proves the claim.",
        "The best step is 1/5, with rate 4/5.",
      ].join("\n"),
      scores: { definitions: 2, justified: 2, strategy: 1, cases: 0, conclusion: 1 },
      failsAt: null,
    },
    {
      label: "example for a proof",
      answer: [
        "(i) ∇f(2, 3) = (15, 6) by two tangent passes, and by the adjoint pass b̄ = 1, ā = 3, x̄ = 15, ȳ = 6. Reverse mode for a million parameters.",
        "(ii) With h = 0.1 the central difference gives 15.0 and the one-sided one 15.3, against the true 15.",
        "So the central difference has error of order h² and the one-sided one of order h.",
        "(iii) One step gives (0.9, 0.1). The iterates converge exactly when 0 < η < 2/9, since both |1 − η| and |1 − 9η| must be below 1, and the best step is 1/5, with rate 4/5.",
      ].join("\n"),
      scores: { definitions: 2, justified: 1, strategy: 0, cases: 1, conclusion: 1 },
      failsAt: 3,
      failure: "non-sequitur",
    },
  ],
};

const LAGRANGE: WrittenPart = {
  id: "lagrange-multipliers",
  title: "Lagrange multipliers",
  prompt:
    "(i) Let $f$ and $g$ have continuous partial derivatives, and suppose that $f$, restricted to the curve $g(x, y) = c$, has a local maximum at a point $p$ where $\\nabla g(p) \\neq 0$. Taking for granted that near $p$ the curve is traced by a differentiable path $r(t)$ with $r(0) = p$ and $r'(0) \\neq 0$, prove that $\\nabla f(p) = \\lambda \\nabla g(p)$ for some number $\\lambda$. (ii) Find the largest and smallest values of $3x + 4y$ on the circle $x^2 + y^2 = 25$, with the multiplier at each, and explain why they exist. Then estimate the largest value on the circle $x^2 + y^2 = 26$ from the multiplier alone, and compare the estimate with the exact value. (iii) Find the point of the plane $x + 2y + 2z = 9$ nearest the origin, and prove that it is the nearest.",
  answer: {
    kind: "written",
    genre: "proof",
    rubric: [
      {
        criterion: "definitions",
        guide:
          "Uses the Lagrange condition as stated, ∇f = λ∇g at a constrained extreme point where ∇g ≠ 0, with the constraint itself; and the multiplier as the rate at which the best value changes with the level c, so a change Δc moves the best value by about λΔc.",
        concepts: ["mv.lagrange", "mv.multiplier-meaning"],
      },
      {
        criterion: "justified",
        guide:
          "(i) f(r(t)) has a local maximum at t = 0, so its derivative there, ∇f(p) · r′(0), is 0; g(r(t)) = c for every t, so ∇g(p) · r′(0) = 0; in the plane the vectors perpendicular to the nonzero r′(0) form a line, which the nonzero ∇g(p) spans, so ∇f(p) = λ∇g(p). (ii) (3, 4) = λ(2x, 2y) gives (x, y) = (3, 4)/(2λ), and the constraint gives λ = ±1/2: the largest value 25 at (3, 4) with λ = 1/2, the smallest −25 at (−3, −4) with λ = −1/2; the estimate is 25 + 1/2 = 25.5, against the exact 5√26 ≈ 25.495. (iii) (2x, 2y, 2z) = λ(1, 2, 2) gives (λ/2, λ, λ), and the plane gives λ = 2: the point (1, 2, 2), at distance 3. Score 1 for one step asserted without its reason, or one slip in the arithmetic.",
        concepts: ["mv.lagrange", "mv.constrained-examples", "mv.multiplier-meaning"],
      },
      {
        criterion: "cases",
        guide:
          "(ii) says why the extremes exist, a continuous function on a closed and bounded circle, and why the Lagrange points are the only candidates, ∇g = (2x, 2y) ≠ 0 on the circle, and finds both. (iii) proves that (1, 2, 2) is the nearest point, by Cauchy–Schwarz (9 = n · p ≤ 3‖p‖) or by Pythagoras, since Lagrange's condition alone only names a candidate on an unbounded plane.",
        concepts: ["mv.constrained-examples", "mv.lagrange"],
      },
      {
        criterion: "conclusion",
        guide:
          "States the Lagrange condition proved in (i); the largest value 25 and smallest −25 with their points and multipliers 1/2 and −1/2; the estimate 25.5 beside the exact 5√26 ≈ 25.495; and the nearest point (1, 2, 2) at distance 3.",
        concepts: ["mv.multiplier-meaning", "mv.constrained-examples"],
      },
    ],
  },
  solution: [
    "(i) Since $r(t)$ lies on the curve and $f$ restricted to the curve has a local maximum at $p = r(0)$, the function $\\phi(t) = f(r(t))$ has a local maximum at $t = 0$, so $\\phi'(0) = 0$. By the chain rule, $\\phi'(0) = \\nabla f(p) \\cdot r'(0)$, so $\\nabla f(p) \\cdot r'(0) = 0$.",
    "Also $g(r(t)) = c$ for every $t$ near 0, so differentiating, $\\nabla g(p) \\cdot r'(0) = 0$.",
    "In the plane, the vectors perpendicular to the nonzero vector $r'(0)$ form a line through 0. The nonzero vector $\\nabla g(p)$ lies on it, so it spans it, and $\\nabla f(p)$, which lies on it too, is a multiple of it: $\\nabla f(p) = \\lambda \\nabla g(p)$.",
    "(ii) $3x + 4y$ is continuous and the circle is closed and bounded, so both extremes exist. On the circle $\\nabla g = (2x, 2y) \\neq 0$, so by (i) each extreme is a point where $(3, 4) = \\lambda(2x, 2y)$.",
    "Then $\\lambda \\neq 0$ and $(x, y) = \\frac{1}{2\\lambda}(3, 4)$. The constraint gives $\\frac{25}{4\\lambda^2} = 25$, so $\\lambda = \\pm \\frac{1}{2}$.",
    "$\\lambda = \\frac{1}{2}$ gives $(3, 4)$, where $3x + 4y = 25$, the largest value; $\\lambda = -\\frac{1}{2}$ gives $(-3, -4)$, where it is $-25$, the smallest.",
    "The multiplier is the rate of change of the largest value with $c$. Raising $c$ from 25 to 26 should raise it by about $\\frac{1}{2} \\cdot 1$, to $25.5$. On $x^2 + y^2 = c$ the largest value is exactly $5\\sqrt{c}$, so the true value is $5\\sqrt{26} \\approx 25.495$, and the estimate is off by about $0.005$.",
    "(iii) Minimise $d = x^2 + y^2 + z^2$ on the plane. The Lagrange condition $(2x, 2y, 2z) = \\lambda(1, 2, 2)$ gives $(x, y, z) = (\\frac{\\lambda}{2}, \\lambda, \\lambda)$, and the plane gives $\\frac{\\lambda}{2} + 2\\lambda + 2\\lambda = 9$, so $\\lambda = 2$ and the point is $(1, 2, 2)$, at distance 3.",
    "It is the nearest: with $n = (1, 2, 2)$, every point $p$ of the plane has $9 = n \\cdot p \\le \\lVert n \\rVert \\lVert p \\rVert = 3\\lVert p \\rVert$ by Cauchy–Schwarz, so $\\lVert p \\rVert \\ge 3$, with equality only when $p$ is a multiple of $n$, which on the plane means $p = (1, 2, 2)$.",
  ].join("\n"),
  anchors: [
    {
      label: "complete",
      answer: [
        "(i) φ(t) = f(r(t)) has a local maximum at t = 0, so φ′(0) = ∇f(p) · r′(0) = 0. Since g(r(t)) = c, also ∇g(p) · r′(0) = 0.",
        "In the plane the vectors perpendicular to r′(0) ≠ 0 form a line, spanned by ∇g(p) ≠ 0. So ∇f(p) = λ∇g(p).",
        "(ii) The circle is closed and bounded and 3x + 4y is continuous, so both extremes exist, and ∇g = (2x, 2y) ≠ 0 on the circle, so they satisfy (3, 4) = λ(2x, 2y).",
        "So (x, y) = (3, 4)/(2λ), and 25/(4λ²) = 25 gives λ = ±1/2: the maximum 25 at (3, 4) with λ = 1/2, the minimum −25 at (−3, −4) with λ = −1/2.",
        "On x² + y² = 26 the estimate is 25 + 1/2 = 25.5; the exact value is 5√26 ≈ 25.495.",
        "(iii) (2x, 2y, 2z) = λ(1, 2, 2) gives (λ/2, λ, λ); the plane gives λ = 2, so the point is (1, 2, 2), at distance 3.",
        "For any p on the plane, 9 = (1, 2, 2) · p ≤ 3‖p‖ by Cauchy–Schwarz, so ‖p‖ ≥ 3: (1, 2, 2) is the nearest.",
      ].join("\n"),
      scores: { definitions: 2, justified: 2, cases: 2, conclusion: 2 },
      failsAt: null,
    },
    {
      label: "existence and comparison left out",
      answer: [
        "(i) f(r(t)) has a maximum at 0, so ∇f(p) · r′(0) = 0, and g(r(t)) = c gives ∇g(p) · r′(0) = 0. In two dimensions both gradients are then perpendicular to the same nonzero vector, and ∇g(p) ≠ 0, so ∇f(p) = λ∇g(p).",
        "(ii) (3, 4) = λ(2x, 2y) and x² + y² = 25 give λ = ±1/2, the points (3, 4) and (−3, −4), and the values 25 and −25.",
        "With λ = 1/2, the largest value on x² + y² = 26 is about 25.5.",
        "(iii) (2x, 2y, 2z) = λ(1, 2, 2) and the plane give λ = 2 and the point (1, 2, 2), at distance 3. Any other point p of the plane has ‖p‖ ≥ 9/‖(1, 2, 2)‖ = 3 by Cauchy–Schwarz, so this is the nearest.",
      ].join("\n"),
      scores: { definitions: 2, justified: 2, cases: 1, conclusion: 1 },
      failsAt: null,
    },
    {
      label: "parallel gradients assumed",
      answer: [
        "(i) At a maximum on the curve, ∇f must point the same way as ∇g, so ∇f(p) = λ∇g(p).",
        "(ii) (3, 4) = λ(2x, 2y) with x² + y² = 25 gives λ = ±1/2, so the largest value is 25 at (3, 4) and the smallest −25 at (−3, −4). The estimate on x² + y² = 26 is 25.5, and the exact value is 5√26 ≈ 25.495.",
        "(iii) The Lagrange condition gives (1, 2, 2), at distance 3, and by Cauchy–Schwarz every point of the plane is at least 3 from the origin.",
      ].join("\n"),
      scores: { definitions: 1, justified: 0, cases: 1, conclusion: 1 },
      failsAt: 1,
      failure: "circular-step",
    },
    {
      label: "candidate taken as the answer",
      answer: [
        "(i) f(r(t)) has a local maximum at 0, so ∇f(p) · r′(0) = 0; and g(r(t)) = c, so ∇g(p) · r′(0) = 0. Both are perpendicular to r′(0) ≠ 0 in the plane, and ∇g(p) ≠ 0, so ∇f(p) = λ∇g(p).",
        "(ii) λ = ±1/2 gives 25 at (3, 4) and −25 at (−3, −4), extremes of a continuous function on a closed bounded circle. Estimate 25.5 on x² + y² = 26, against 5√26 ≈ 25.495.",
        "(iii) (2x, 2y, 2z) = λ(1, 2, 2) gives (λ/2, λ, λ), and the plane gives λ = 2.",
        "The Lagrange condition holds only at (1, 2, 2), so (1, 2, 2) is the nearest point, at distance 3.",
      ].join("\n"),
      scores: { definitions: 2, justified: 1, cases: 0, conclusion: 1 },
      failsAt: 4,
      failure: "unjustified-step",
    },
  ],
};

const INTEGRALS: WrittenPart = {
  id: "multiple-integrals-gaussian",
  title: "Multiple integrals and the Gaussian integral",
  prompt:
    "(i) Evaluate $\\int_0^1 \\int_y^1 e^{x^2} \\, dx \\, dy$ by changing the order of integration, describing the region first. (ii) $a$ and $b$ are positive, and $E$ is the region $\\frac{x^2}{a^2} + \\frac{y^2}{b^2} \\le 1$. Use the map $x = au$, $y = bv$ to prove that $E$ has area $\\pi ab$, and then find $\\iint_E \\left(\\frac{x^2}{a^2} + \\frac{y^2}{b^2}\\right) dA$. (iii) Prove that $\\int_{-\\infty}^{\\infty} e^{-x^2} \\, dx = \\sqrt{\\pi}$, and deduce that $\\int_{-\\infty}^{\\infty} e^{-x^2/(2\\sigma^2)} \\, dx = \\sigma\\sqrt{2\\pi}$ for every $\\sigma > 0$.",
  answer: {
    kind: "written",
    genre: "proof",
    rubric: [
      {
        criterion: "definitions",
        guide:
          "Uses Fubini's theorem as stated, an integral over a region done as iterated integrals in either order with the limits read from the region; the change of variables formula with the absolute value of the Jacobian determinant, dx dy = |det J| du dv; polar coordinates with dA = r dr dθ; and an integral over the whole line or plane as a limit of integrals over bounded pieces.",
        concepts: ["mv.double-integrals", "mv.change-of-variables", "mv.gaussian-integral"],
      },
      {
        criterion: "justified",
        guide:
          "(i) The region is 0 ≤ y ≤ x ≤ 1, so the integral is ∫₀¹ ∫₀ˣ e^(x²) dy dx = ∫₀¹ x e^(x²) dx = (e − 1)/2. (ii) |det J| = ab and the region in (u, v) is the unit disc, so the area is πab; the integrand becomes u² + v², and ab ∫₀^(2π) ∫₀¹ r² · r dr dθ = πab/2. (iii) I² = ∬ e^(−(x² + y²)) dA = ∫₀^(2π) ∫₀^∞ e^(−r²) r dr dθ = 2π · 1/2 = π, and I > 0, so I = √π; the substitution x = σ√2 u gives σ√2 · √π = σ√(2π). Score 1 for one step asserted without its reason, such as taking the square root without saying I > 0, or one slip in the arithmetic.",
        concepts: ["mv.double-integrals", "mv.change-of-variables", "mv.gaussian-integral"],
      },
      {
        criterion: "strategy",
        guide:
          "(i) swaps the order because e^(x²) has no antiderivative in elementary functions, so the inner integral as written cannot be done, while after the swap the inner integral brings a factor x. (iii) squares the integral, writes the square as one integral over the plane, and moves to polar coordinates, where the factor r makes e^(−r²) integrable; it never uses the result it is proving.",
        concepts: ["mv.gaussian-integral", "mv.double-integrals"],
      },
      {
        criterion: "conclusion",
        guide:
          "States the value (e − 1)/2, the area πab and the integral πab/2, and both Gaussian integrals, √π and σ√(2π).",
        concepts: ["mv.gaussian-integral", "mv.change-of-variables"],
      },
    ],
  },
  solution: [
    "(i) The region is $0 \\le y \\le 1$, $y \\le x \\le 1$: the triangle with corners $(0, 0)$, $(1, 0)$ and $(1, 1)$, which is also $0 \\le x \\le 1$, $0 \\le y \\le x$.",
    "$e^{x^2}$ has no antiderivative in elementary functions, so integrate in $y$ first instead. By Fubini's theorem, $\\int_0^1 \\int_y^1 e^{x^2} \\, dx \\, dy = \\int_0^1 \\int_0^x e^{x^2} \\, dy \\, dx = \\int_0^1 x e^{x^2} \\, dx = \\left[\\frac{1}{2}e^{x^2}\\right]_0^1 = \\frac{e - 1}{2}$.",
    "(ii) The map $(u, v) \\mapsto (au, bv)$ has Jacobian $\\begin{pmatrix} a & 0 \\\\ 0 & b \\end{pmatrix}$, with $|\\det J| = ab$, and it takes the unit disc $u^2 + v^2 \\le 1$ one to one onto $E$, since $\\frac{x^2}{a^2} + \\frac{y^2}{b^2} = u^2 + v^2$.",
    "So the area of $E$ is $\\iint_E dA = \\iint_{u^2 + v^2 \\le 1} ab \\, du \\, dv = ab \\cdot \\pi = \\pi ab$.",
    "In the same way, $\\iint_E \\left(\\frac{x^2}{a^2} + \\frac{y^2}{b^2}\\right) dA = ab \\iint_{u^2 + v^2 \\le 1} (u^2 + v^2) \\, du \\, dv = ab \\int_0^{2\\pi} \\int_0^1 r^2 \\cdot r \\, dr \\, d\\theta = ab \\cdot 2\\pi \\cdot \\frac{1}{4} = \\frac{\\pi ab}{2}$.",
    "(iii) Let $I = \\int_{-\\infty}^{\\infty} e^{-x^2} \\, dx$. It converges, since $e^{-x^2} \\le e^{-|x|}$ for $|x| \\ge 1$, and $I > 0$, since the integrand is positive.",
    "Then $I^2 = \\int e^{-x^2} dx \\int e^{-y^2} dy = \\iint_{\\mathbb{R}^2} e^{-(x^2 + y^2)} \\, dA$, by Fubini's theorem for a positive integrand.",
    "In polar coordinates, $dA = r \\, dr \\, d\\theta$ and $x^2 + y^2 = r^2$, so $I^2 = \\int_0^{2\\pi} \\int_0^\\infty e^{-r^2} r \\, dr \\, d\\theta = 2\\pi \\left[-\\frac{1}{2}e^{-r^2}\\right]_0^\\infty = 2\\pi \\cdot \\frac{1}{2} = \\pi$.",
    "Since $I > 0$, $I = \\sqrt{\\pi}$.",
    "For $\\sigma > 0$, substitute $x = \\sigma\\sqrt{2} \\, u$, so $dx = \\sigma\\sqrt{2} \\, du$ and $\\frac{x^2}{2\\sigma^2} = u^2$: $\\int_{-\\infty}^{\\infty} e^{-x^2/(2\\sigma^2)} \\, dx = \\sigma\\sqrt{2} \\int_{-\\infty}^{\\infty} e^{-u^2} \\, du = \\sigma\\sqrt{2}\\sqrt{\\pi} = \\sigma\\sqrt{2\\pi}$.",
  ].join("\n"),
  anchors: [
    {
      label: "complete",
      answer: [
        "(i) The region is 0 ≤ y ≤ x ≤ 1, a triangle. e^(x²) has no elementary antiderivative, so swap: ∫₀¹ ∫₀ˣ e^(x²) dy dx = ∫₀¹ x e^(x²) dx = (e − 1)/2.",
        "(ii) x = au, y = bv has |det J| = ab and maps the unit disc onto E, so the area is ab · π = πab.",
        "The integrand becomes u² + v², so the integral is ab ∫₀^(2π) ∫₀¹ r² · r dr dθ = ab · 2π · 1/4 = πab/2.",
        "(iii) Let I = ∫ e^(−x²) dx, which converges and is positive. I² = ∬ e^(−(x² + y²)) dA over the plane.",
        "In polar coordinates, I² = ∫₀^(2π) ∫₀^∞ e^(−r²) r dr dθ = 2π · 1/2 = π, so I = √π, as I > 0.",
        "With x = σ√2 u, dx = σ√2 du, so ∫ e^(−x²/(2σ²)) dx = σ√2 · √π = σ√(2π).",
      ].join("\n"),
      scores: { definitions: 2, justified: 2, strategy: 2, conclusion: 2 },
      failsAt: null,
    },
    {
      label: "square root without a sign",
      answer: [
        "(i) Swapping the order over the triangle 0 ≤ y ≤ x ≤ 1: ∫₀¹ ∫₀ˣ e^(x²) dy dx = ∫₀¹ x e^(x²) dx = (e − 1)/2.",
        "(ii) |det J| = ab and the unit disc maps onto E, so the area is πab, and the second integral is ab ∫₀^(2π) ∫₀¹ r³ dr dθ = πab/2.",
        "(iii) I² = ∬ e^(−(x² + y²)) dA = ∫₀^(2π) ∫₀^∞ e^(−r²) r dr dθ = π, so I = √π.",
        "Substituting x = σ√2 u gives σ√(2π).",
      ].join("\n"),
      scores: { definitions: 2, justified: 1, strategy: 2, conclusion: 2 },
      failsAt: null,
    },
    {
      label: "region swapped the wrong way",
      answer: [
        "(i) Swapping the order gives ∫₀¹ ∫ₓ¹ e^(x²) dy dx = ∫₀¹ (1 − x) e^(x²) dx, which has no elementary form, so the integral has no exact value.",
        "(ii) The map has |det J| = ab and takes the unit disc to E, so the area is πab, and the second integral is ab · 2π · 1/4 = πab/2.",
        "(iii) I² = ∫₀^(2π) ∫₀^∞ e^(−r²) r dr dθ = π and I > 0, so I = √π; with x = σ√2 u the second integral is σ√(2π).",
      ].join("\n"),
      scores: { definitions: 1, justified: 0, strategy: 1, conclusion: 1 },
      failsAt: 1,
      failure: "unjustified-step",
    },
    {
      label: "the r left out",
      answer: [
        "(i) Over 0 ≤ y ≤ x ≤ 1, swapping gives ∫₀¹ x e^(x²) dx = (e − 1)/2.",
        "(ii) |det J| = ab, so E has area πab, and the second integral is πab/2.",
        "(iii) I² = ∬ e^(−(x² + y²)) dA = ∫₀^(2π) ∫₀^∞ e^(−r²) dr dθ.",
        "The inner integral is half of I, √π/2, so I² = 2π · √π/2 = π√π, and I = π^(3/4).",
      ].join("\n"),
      scores: { definitions: 0, justified: 0, strategy: 0, conclusion: 1 },
      failsAt: 3,
      failure: "unjustified-step",
    },
  ],
};

/**
 * Mini-capstone for Multivariable and matrix calculus: six proofs and
 * computations that gather the module's thirty ideas, from the gradient
 * and the Jacobian to backpropagation, Lagrange multipliers and the
 * Gaussian integral.
 */
export const mathematics5: CapstoneSpec = {
  id: "mathematics-5",
  kind: "mini",
  title: "Gradients, backpropagation and integrals, proved",
  module: "mathematics-5",
  closes: [
    "mv.multivariable-functions",
    "mv.partial-derivatives",
    "mv.gradient",
    "mv.directional-derivative",
    "mv.total-derivative",
    "mv.linearisation",
    "mv.jacobian",
    "mv.multivariable-chain-rule",
    "mv.chain-rule-practice",
    "mv.implicit-differentiation",
    "mv.hessian",
    "mv.second-order-taylor",
    "mv.critical-points",
    "mv.vector-derivatives",
    "mv.matrix-identities",
    "mv.matrix-differentials",
    "mv.computational-graphs",
    "mv.backpropagation",
    "mv.layer-gradients",
    "mv.forward-mode",
    "mv.reverse-mode",
    "mv.gradient-checking",
    "mv.gradient-descent",
    "mv.conditioning",
    "mv.lagrange",
    "mv.constrained-examples",
    "mv.multiplier-meaning",
    "mv.double-integrals",
    "mv.change-of-variables",
    "mv.gaussian-integral",
  ],
  minutes: 150,
  dek: "A gradient with the direction it climbs fastest and a function with partial derivatives that is still not differentiable, the chain rule through a change of variables and a critical point classified by its Hessian, the gradients of the Rayleigh quotient, a loss and a layer with a network differentiated by hand, two modes of automatic differentiation with a check by differences and descent slowed by conditioning, Lagrange multipliers proved and put to work, and the Gaussian integral from a change to polar coordinates.",
  brief: [
    "This mini-capstone closes the Multivariable and matrix calculus module. It asks you to do at length, and unaided, what the module's lessons taught one piece at a time: find and use gradients and Jacobians, prove when a function is differentiable, carry the chain rule through several variables and classify critical points, differentiate with respect to vectors and matrices, run backpropagation and both modes of automatic differentiation by hand, analyse gradient descent, optimise under a constraint, and integrate over regions of the plane.",
    "There are six parts:",
    [
      "1. **Gradients, differentiability and the Jacobian.** A gradient, a directional derivative and a tangent line; a function with both partial derivatives that is not differentiable; and a map's Jacobian with its linearisation.",
      "2. **The chain rule, the Hessian and critical points.** An identity through a change of variables, a slope on a curve found implicitly, and critical points classified by the Hessian and the second-order Taylor polynomial.",
      "3. **Matrix calculus and backpropagation.** The gradient of the Rayleigh quotient, whose critical points are the eigenvectors, of a least-squares loss and of a layer, proved with differentials, and a small network differentiated by one backward pass.",
      "4. **Automatic differentiation and gradient descent.** Forward and reverse mode on one function, why central differences check gradients better, and the steps for which descent converges, with the part the condition number plays.",
      "5. **Lagrange multipliers.** Why the gradients are parallel at a constrained maximum, the extremes of a function on a circle with what the multiplier means, and the nearest point of a plane.",
      "6. **Multiple integrals and the Gaussian integral.** An integral done by changing the order, the area of an ellipse by a change of variables, and the Gaussian integral by polar coordinates.",
    ].join("\n"),
    "Set aside about two hours and a half. Your answers save as you write, so you can leave and come back. Write each proof in full sentences, with a reason for every step that is not routine, and show the working of each computation.",
    "**How it is graded.** Each part is graded against the rubric shown with it, each criterion 0, 1 or 2. To pass, every criterion needs at least 1, no step may fail, and the total must reach 75 per cent. Grading takes a few minutes, and you can leave the page meanwhile.",
    "**If it does not pass yet.** You see what fell short, and can submit twice more. After three tries it opens again three days later. The ideas behind a low mark come back in your reviews.",
    "**Help.** The tutor gives hints only, never answers.",
  ].join("\n\n"),
  parts: [GRADIENTS, SECOND, MATRIX, DESCENT, LAGRANGE, INTEGRALS],
};

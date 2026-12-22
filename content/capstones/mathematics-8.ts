import type { CapstoneSpec, WrittenPart } from "./types";

const CONVEXITY: WrittenPart = {
  id: "sharing-hours",
  title: "A convex problem, stated and solved",
  prompt:
    "Two training runs share 6 hours of a machine. With $x$ hours the first ends with loss $\\frac{9}{1 + x}$, and with $y$ hours the second ends with loss $\\frac{4}{1 + y}$. Make the sum of the losses as small as possible. (i) Write this as an optimisation problem: name its variables, its objective $f$, and each constraint in the form $g(x, y) \\le 0$. (ii) Prove from the definition of a convex set that any half-plane $\\{z \\in \\mathbb{R}^2 : a^{\\mathsf T}z \\le c\\}$ is convex and that the intersection of convex sets is convex, and deduce that the feasible set is convex. (iii) Prove that $f$ is strictly convex on the feasible set, saying which test you use. (iv) Prove that a local minimum of a convex function on a convex set is a global minimum. (v) Explain why all 6 hours are used at the minimum, find the best $x$ and $y$ and the least loss, and say why there is no other minimiser.",
  answer: {
    kind: "written",
    genre: "proof",
    rubric: [
      {
        criterion: "definitions",
        guide:
          "Names the variables x and y, the objective 9/(1 + x) + 4/(1 + y), and the constraints −x ≤ 0, −y ≤ 0 and x + y − 6 ≤ 0. Uses a convex set as one holding tz + (1 − t)w for all its points z, w and every t in [0, 1], and a convex function by the chord inequality.",
        concepts: ["opt.problems", "opt.convex-sets", "opt.convex-functions"],
      },
      {
        criterion: "justified",
        guide:
          "(ii) aᵀ(tz + (1 − t)w) = t aᵀz + (1 − t)aᵀw ≤ c, using t ≥ 0 and 1 − t ≥ 0; a point between two points of an intersection is in every one of the sets. (iii) The Hessian is diagonal with entries 18/(1 + x)³ and 8/(1 + y)³, both positive for x, y ≥ 0. (iv) If f(w) < f(z) for some w in the set, then f(z + t(w − z)) ≤ (1 − t)f(z) + t f(w) < f(z) for every t in (0, 1], however small, so z is not a local minimum. (v) f falls as x or y grows, so x + y = 6; then 9/(1 + x)² = 4/(1 + y)² gives x = 3.8, y = 2.2 and f = 3.125. Score 1 for one step asserted without its reason.",
        concepts: ["opt.convex-sets", "opt.convex-functions", "opt.convexity-tests", "opt.problems"],
      },
      {
        criterion: "strategy",
        guide:
          "Builds the feasible set from half-planes; uses the second-order test for f rather than sampled values; proves (iv) by moving a little way towards a better point; and uses convexity to turn the critical point on x + y = 6 into the global minimum.",
        concepts: ["opt.convexity-tests", "opt.convex-functions"],
      },
      {
        criterion: "conclusion",
        guide:
          "States that the feasible set and f are convex, that every local minimum is global, that the best split is 3.8 and 2.2 hours with least loss 3.125, and that strict convexity leaves room for only one minimiser.",
        concepts: ["opt.problems", "opt.convex-functions"],
      },
    ],
  },
  solution: [
    "(i) The variables are $x$ and $y$, the objective is $f(x, y) = \\frac{9}{1 + x} + \\frac{4}{1 + y}$, to be minimised, and the constraints are $-x \\le 0$, $-y \\le 0$ and $x + y - 6 \\le 0$.",
    "(ii) Let $a^{\\mathsf T}z \\le c$, $a^{\\mathsf T}w \\le c$ and $0 \\le t \\le 1$. Then $a^{\\mathsf T}(tz + (1 - t)w) = t\\,a^{\\mathsf T}z + (1 - t)\\,a^{\\mathsf T}w \\le tc + (1 - t)c = c$, as neither $t$ nor $1 - t$ is negative. So a half-plane is convex.",
    "If $z$ and $w$ lie in every one of some convex sets, then $tz + (1 - t)w$ lies in each of them, and so in their intersection. The feasible set is the intersection of three half-planes, so it is convex.",
    "(iii) $f_{xx} = \\frac{18}{(1 + x)^3}$, $f_{yy} = \\frac{8}{(1 + y)^3}$ and $f_{xy} = 0$. For $x, y \\ge 0$ the Hessian is diagonal with positive entries, so it is positive definite, and by the second-order test $f$ is strictly convex.",
    "(iv) Let $z$ be a local minimum of a convex $f$ on a convex set $C$, and suppose some $w \\in C$ has $f(w) < f(z)$. For $0 < t \\le 1$ the point $z + t(w - z)$ is in $C$, and $f(z + t(w - z)) \\le (1 - t)f(z) + t f(w) < f(z)$. Taking $t$ small puts such points as near $z$ as we like, so $z$ is not a local minimum. This contradiction shows that $z$ is a global minimum.",
    "(v) $f$ falls when $x$ grows, so with hours left over it could be made smaller: at the minimum $x + y = 6$. Put $y = 6 - x$. The derivative is $-\\frac{9}{(1 + x)^2} + \\frac{4}{(7 - x)^2}$, which is 0 when $\\frac{3}{1 + x} = \\frac{2}{7 - x}$, so $21 - 3x = 2 + 2x$ and $x = 3.8$, $y = 2.2$.",
    "There $f = \\frac{9}{4.8} + \\frac{4}{3.2} = 1.875 + 1.25 = 3.125$. Along the line $f$ is convex, so this critical point is its global minimum there, and so the least loss of all.",
    "If two different points both had the least value, strict convexity would make $f$ smaller still half-way between them. So the minimiser is the only one.",
  ].join("\n"),
  anchors: [
    {
      label: "complete",
      answer: [
        "(i) Minimise f(x, y) = 9/(1 + x) + 4/(1 + y) over x and y, subject to −x ≤ 0, −y ≤ 0, x + y − 6 ≤ 0.",
        "(ii) If aᵀz ≤ c and aᵀw ≤ c, then for 0 ≤ t ≤ 1, aᵀ(tz + (1 − t)w) = t aᵀz + (1 − t)aᵀw ≤ tc + (1 − t)c = c, so a half-plane is convex.",
        "If z and w are in every one of several convex sets, so is each point between them, so the intersection is convex. The feasible set is three half-planes intersected, so it is convex.",
        "(iii) By the second-order test: the Hessian is diagonal, with 18/(1 + x)³ and 8/(1 + y)³, both positive when x, y ≥ 0. So it is positive definite and f is strictly convex.",
        "(iv) Let z be a local minimum, and suppose f(w) < f(z) for some w in the set. By convexity f(z + t(w − z)) ≤ (1 − t)f(z) + t f(w) < f(z) for all 0 < t ≤ 1. For small t these points are as close to z as we like and lie in the set, so z is not a local minimum. Contradiction.",
        "(v) More hours lower either loss, so none are left over: y = 6 − x. Setting the derivative to 0, 9/(1 + x)² = 4/(7 − x)², so 3(7 − x) = 2(1 + x) and x = 3.8, y = 2.2.",
        "f = 9/4.8 + 4/3.2 = 3.125. By convexity this is the global minimum.",
        "Two minimisers would have a point between them with a smaller value, by strict convexity, so it is the only one.",
      ].join("\n"),
      scores: { definitions: 2, justified: 2, strategy: 2, conclusion: 2 },
      failsAt: null,
    },
    {
      label: "the intersection and the full use of the hours asserted",
      answer: [
        "(i) Variables x, y; minimise 9/(1 + x) + 4/(1 + y) with −x ≤ 0, −y ≤ 0 and x + y − 6 ≤ 0.",
        "(ii) For a half-plane, aᵀ(tz + (1 − t)w) = t aᵀz + (1 − t)aᵀw ≤ c. Intersections of convex sets are convex, so the feasible set is.",
        "(iii) The Hessian has 18/(1 + x)³ and 8/(1 + y)³ on its diagonal and 0 off it, so it is positive definite and f is strictly convex.",
        "(iv) If f(w) < f(z), then along the segment from z to w, f ≤ (1 − t)f(z) + t f(w) < f(z), even for tiny t, so z could not be a local minimum.",
        "(v) On x + y = 6, 3/(1 + x) = 2/(7 − x) gives x = 3.8, y = 2.2 and a loss of 3.125, the global minimum because f is convex.",
      ].join("\n"),
      scores: { definitions: 2, justified: 1, strategy: 2, conclusion: 1 },
      failsAt: null,
    },
    {
      label: "convexity judged from a few points",
      answer: [
        "(i) Minimise 9/(1 + x) + 4/(1 + y) with x + y ≤ 6.",
        "(ii) aᵀ(tz + (1 − t)w) = t aᵀz + (1 − t)aᵀw ≤ c, so a half-plane is convex, and points between two points of an intersection are in every set, so the triangle is convex.",
        "(iii) At (0, 0), (3, 3) and (6, 0) the values are 13, 3.25 and 5.29, and the middle one is the smallest, so f is convex.",
        "(iv) A convex function is bowl-shaped, so it has only one minimum, which is the global one.",
        "(v) Trying values, x = 4 and y = 2 gives 3.13, which is the least.",
      ].join("\n"),
      scores: { definitions: 1, justified: 0, strategy: 0, conclusion: 0 },
      failsAt: 3,
      failure: "unjustified-step",
    },
    {
      label: "the hours split where the losses are equal",
      answer: [
        "(i) Variables x and y, objective f = 9/(1 + x) + 4/(1 + y), constraints −x ≤ 0, −y ≤ 0, x + y − 6 ≤ 0.",
        "(ii) aᵀ(tz + (1 − t)w) = t aᵀz + (1 − t)aᵀw ≤ c for a half-plane, and a point between two points of an intersection is in every set, so the triangle is convex.",
        "(iii) The Hessian is diagonal with positive entries 18/(1 + x)³ and 8/(1 + y)³, so f is strictly convex.",
        "(iv) If f(w) < f(z), points just off z towards w are lower than z by the chord inequality, so z is not a local minimum.",
        "(v) At the minimum the two losses must be equal, or hours could be moved to the worse run. So 9/(1 + x) = 4/(1 + y) with x + y = 6, which gives x ≈ 4.54, y ≈ 1.46 and a loss of about 3.25.",
      ].join("\n"),
      scores: { definitions: 2, justified: 1, strategy: 1, conclusion: 0 },
      failsAt: 5,
      failure: "non-sequitur",
    },
  ],
};

const RATES: WrittenPart = {
  id: "rates-momentum",
  title: "How fast descent converges, and with momentum",
  prompt:
    "Let $f: \\mathbb{R}^n \\to \\mathbb{R}$ be $L$-smooth and $\\mu$-strongly convex, with least value $f^*$, and let $x_{k+1} = x_k - \\frac1L\\nabla f(x_k)$. You may use the quadratic bounds that smoothness and strong convexity give. (i) Prove that $f(x_{k+1}) \\le f(x_k) - \\frac{1}{2L}\\|\\nabla f(x_k)\\|^2$ and that $\\|\\nabla f(x)\\|^2 \\ge 2\\mu(f(x) - f^*)$ for every $x$. Deduce that $f(x_k) - f^* \\le \\left(1 - \\frac\\mu L\\right)^k(f(x_0) - f^*)$. (ii) Take $L = 25$, $\\mu = 1$ and $f(x_0) - f^* = 1$. How many steps does this bound need to promise an error of at most $10^{-6}$? For a convex function that is only 25-smooth, with $\\|x_0 - x^*\\| = 1$, how many does $\\frac{L\\|x_0 - x^*\\|^2}{2k}$ need? Name the two kinds of convergence, and say what one more factor of ten costs in each. (iii) Heavy ball, $v_{k+1} = \\beta v_k + \\nabla f(x_k)$ and $x_{k+1} = x_k - \\eta v_{k+1}$ with $v_0 = 0$, runs on $f(x) = \\frac\\lambda2x^2$. Show that $x_{k+1} = (1 + \\beta - \\eta\\lambda)x_k - \\beta x_{k-1}$ for $k \\ge 1$. For a quadratic with $\\mu = 1$ and $L = 25$, give the best $\\beta$ and $\\eta$ and the factor by which the error shrinks a step, and compare it with the best fixed rate of plain descent. (iv) With those settings, show that heavy ball's first step makes an error along the direction with eigenvalue 25 larger, and that the first step of Nesterov's method with $\\eta = \\frac{1}{25}$ and $x_{-1} = x_0$ removes it. What does Nesterov's method do differently?",
  answer: {
    kind: "written",
    genre: "proof",
    rubric: [
      {
        criterion: "definitions",
        guide:
          "Uses L-smoothness as f(y) ≤ f(x) + ∇f(x)ᵀ(y − x) + (L/2)‖y − x‖² and μ-strong convexity as f(y) ≥ f(x) + ∇f(x)ᵀ(y − x) + (μ/2)‖y − x‖²; linear convergence as an error multiplied by a fixed factor below 1 each step, sublinear as one that falls like 1/k; κ = L/μ = 25; and Nesterov's gradient as taken at the look-ahead point y = x + β(x − previous x).",
        concepts: ["opt.smoothness", "opt.convergence-rates", "opt.linear-convergence", "opt.momentum", "opt.nesterov"],
      },
      {
        criterion: "justified",
        guide:
          "(i) Puts y = x − ∇f/L in the upper bound; minimises the lower bound over y, at y = x − ∇f/μ, to get f* ≥ f(x) − ‖∇f(x)‖²/(2μ); combines them and repeats k times. (ii) 0.96ᵏ ≤ 10⁻⁶ first at k = 339; 12.5/k ≤ 10⁻⁶ at k = 12,500,000; a further factor of ten costs about 56 more steps, against ten times as many. (iii) Uses ηvₖ = xₖ₋₁ − xₖ to remove the velocity; √β = 4/6, so β = 4/9, √η = 2/6, so η = 1/9; factor 2/3 against 24/26 ≈ 0.923. (iv) x₁ = (1 − 25/9)x₀ = −(16/9)x₀; Nesterov's x₁ = (1 − 25/25)x₀ = 0. Score 1 for one step asserted without its reason or one slip in arithmetic.",
        concepts: ["opt.smoothness", "opt.linear-convergence", "opt.convergence-rates", "opt.momentum", "opt.nesterov"],
      },
      {
        criterion: "strategy",
        guide:
          "Turns a guaranteed fall into a rate by comparing the squared gradient with the error; takes logarithms to count steps; removes the velocity to reach a second-order recurrence; and reads the behaviour in one direction from its eigenvalue.",
        concepts: ["opt.linear-convergence", "opt.momentum"],
      },
      {
        criterion: "conclusion",
        guide:
          "States the linear rate, 339 against 12.5 million steps, β = 4/9 and η = 1/9 with factor 2/3 against 12/13, and that Nesterov's method takes the gradient after the momentum move, which damps steep directions that heavy ball overshoots.",
        concepts: ["opt.convergence-rates", "opt.momentum", "opt.nesterov"],
      },
    ],
  },
  solution: [
    "(i) Put $y = x_k - \\frac1L\\nabla f(x_k)$ in the quadratic upper bound: $f(x_{k+1}) \\le f(x_k) - \\frac1L\\|\\nabla f(x_k)\\|^2 + \\frac L2\\cdot\\frac{1}{L^2}\\|\\nabla f(x_k)\\|^2 = f(x_k) - \\frac{1}{2L}\\|\\nabla f(x_k)\\|^2$.",
    "Strong convexity says $f(y) \\ge f(x) + \\nabla f(x)^{\\mathsf T}(y - x) + \\frac\\mu2\\|y - x\\|^2$ for every $y$. The right side is least at $y = x - \\frac1\\mu\\nabla f(x)$, where it is $f(x) - \\frac{1}{2\\mu}\\|\\nabla f(x)\\|^2$. So every value of $f$, and $f^*$ too, is at least that, which rearranges to $\\|\\nabla f(x)\\|^2 \\ge 2\\mu(f(x) - f^*)$.",
    "Together, $f(x_{k+1}) - f^* \\le f(x_k) - f^* - \\frac{1}{2L}\\cdot2\\mu(f(x_k) - f^*) = \\left(1 - \\frac\\mu L\\right)(f(x_k) - f^*)$. Repeating this $k$ times gives the claim.",
    "(ii) $0.96^k \\le 10^{-6}$ needs $k \\ge \\frac{6\\ln10}{-\\ln0.96} \\approx 338.4$, so 339 steps. The other bound is $\\frac{25}{2k} \\le 10^{-6}$, so $k \\ge 12{,}500{,}000$.",
    "The first is linear convergence: another factor of ten costs $\\frac{\\ln10}{-\\ln0.96} \\approx 56$ more steps, always. The second is sublinear: another factor of ten needs ten times as many steps.",
    "(iii) The gradient is $\\lambda x_k$, so $x_{k+1} = x_k - \\eta\\beta v_k - \\eta\\lambda x_k$. Since $x_k = x_{k-1} - \\eta v_k$, $\\eta v_k = x_{k-1} - x_k$, and so $x_{k+1} = x_k + \\beta(x_k - x_{k-1}) - \\eta\\lambda x_k = (1 + \\beta - \\eta\\lambda)x_k - \\beta x_{k-1}$.",
    "With $\\kappa = 25$, $\\sqrt\\beta = \\frac{5 - 1}{5 + 1} = \\frac23$, so $\\beta = \\frac49$, and $\\sqrt\\eta = \\frac{2}{5 + 1} = \\frac13$, so $\\eta = \\frac19$. The error shrinks by about $\\sqrt\\beta = \\frac23$ a step. Plain descent at its best fixed rate manages $\\frac{25 - 1}{25 + 1} = \\frac{12}{13} \\approx 0.923$.",
    "(iv) As $v_0 = 0$, heavy ball's first step is $x_1 = (1 - \\eta\\lambda)x_0 = \\left(1 - \\frac{25}{9}\\right)x_0 = -\\frac{16}{9}x_0$, which is further from 0 than $x_0$.",
    "For Nesterov's method $y_0 = x_0$, as $x_{-1} = x_0$, and $x_1 = (1 - \\eta\\lambda)y_0 = \\left(1 - \\frac{25}{25}\\right)x_0 = 0$.",
    "Nesterov's method moves along with its momentum first and takes the gradient there, so $x_{k+1} = (1 - \\eta\\lambda)((1 + \\beta)x_k - \\beta x_{k-1})$. The factor $1 - \\eta\\lambda$ multiplies the momentum too, and damps it most where the curvature is highest.",
  ].join("\n"),
  anchors: [
    {
      label: "complete",
      answer: [
        "(i) In the upper bound take y = x − ∇f(x)/L: f(y) ≤ f(x) − ‖∇f‖²/L + ‖∇f‖²/(2L) = f(x) − ‖∇f‖²/(2L).",
        "The strong convexity bound f(y) ≥ f(x) + ∇fᵀ(y − x) + (μ/2)‖y − x‖² holds for all y, and its right side is least at y − x = −∇f/μ, where it equals f(x) − ‖∇f‖²/(2μ). So f* ≥ f(x) − ‖∇f‖²/(2μ), that is ‖∇f‖² ≥ 2μ(f(x) − f*).",
        "Then f(xₖ₊₁) − f* ≤ f(xₖ) − f* − (μ/L)(f(xₖ) − f*) = (1 − μ/L)(f(xₖ) − f*), and by induction the error after k steps is at most (1 − μ/L)ᵏ times the first.",
        "(ii) 0.96ᵏ ≤ 10⁻⁶ needs k ≥ 13.816/0.04082 = 338.4, so 339 steps. 12.5/k ≤ 10⁻⁶ needs 12,500,000 steps.",
        "The first is linear: ten times more accuracy costs about 56 more steps. The second is sublinear: it costs ten times as many steps.",
        "(iii) ηvₖ = xₖ₋₁ − xₖ, so xₖ₊₁ = xₖ − β(xₖ₋₁ − xₖ) − ηλxₖ = (1 + β − ηλ)xₖ − βxₖ₋₁.",
        "κ = 25: √β = (5 − 1)/(5 + 1) = 2/3, β = 4/9; √η = 2/(5 + 1), η = 1/9. The factor is 2/3 a step, against (25 − 1)/(25 + 1) = 12/13 for descent.",
        "(iv) Heavy ball: x₁ = x₀ − η·25x₀ = (1 − 25/9)x₀ = −(16/9)x₀, which is larger. Nesterov: y₀ = x₀, so x₁ = (1 − 1)x₀ = 0.",
        "Nesterov takes the gradient at the point the momentum has reached, so the steep direction's 1 − ηλ damps the momentum as well.",
      ].join("\n"),
      scores: { definitions: 2, justified: 2, strategy: 2, conclusion: 2 },
      failsAt: null,
    },
    {
      label: "the gradient bound quoted",
      answer: [
        "(i) From the upper bound at y = x − ∇f/L, f(y) ≤ f(x) − ‖∇f‖²/(2L).",
        "Strong convexity gives ‖∇f(x)‖² ≥ 2μ(f(x) − f*), as shown in the lesson.",
        "So each step multiplies the error by at most 1 − μ/L, and k steps by (1 − μ/L)ᵏ.",
        "(ii) k ≥ ln(10⁶)/−ln(0.96) ≈ 338.4, so 339; and 12.5/k ≤ 10⁻⁶ gives 12.5 million. Linear and sublinear: 56 more steps for the next digit, or ten times as many.",
        "(iii) Since ηvₖ = xₖ₋₁ − xₖ, xₖ₊₁ = (1 + β − ηλ)xₖ − βxₖ₋₁. β = 4/9, η = 1/9, factor 2/3 against 12/13.",
        "(iv) Heavy ball goes to (1 − 25/9)x₀ = −1.78x₀, further away, and Nesterov to 0, because it takes its gradient at the look-ahead point.",
      ].join("\n"),
      scores: { definitions: 2, justified: 1, strategy: 2, conclusion: 2 },
      failsAt: null,
    },
    {
      label: "convexity used the wrong way round",
      answer: [
        "(i) f(xₖ₊₁) ≤ f(xₖ) − ‖∇f(xₖ)‖²/(2L) from the upper bound.",
        "By smoothness ‖∇f(x)‖² ≤ 2L(f(x) − f*), so f(xₖ₊₁) − f* ≤ (1 − μ/L)(f(xₖ) − f*).",
        "(ii) The bound falls like 1/k in both cases, so about 25 million steps are needed.",
        "(iii) β = 4/9 and η = 1/9.",
        "(iv) Momentum always speeds descent up, so both methods shrink the error at the first step.",
      ].join("\n"),
      scores: { definitions: 1, justified: 0, strategy: 0, conclusion: 0 },
      failsAt: 2,
      failure: "non-sequitur",
    },
    {
      label: "the first step of heavy ball taken as a gain",
      answer: [
        "(i) y = x − ∇f/L in the upper bound gives a fall of at least ‖∇f‖²/(2L).",
        "Minimising the strong convexity bound over y gives f* ≥ f(x) − ‖∇f‖²/(2μ), so ‖∇f‖² ≥ 2μ(f(x) − f*), and the error is multiplied by at most 1 − μ/L each step.",
        "(ii) 339 steps, against 12.5 million: linear and sublinear.",
        "(iii) xₖ₊₁ = (1 + β − ηλ)xₖ − βxₖ₋₁ by removing the velocity. β = 4/9, η = 1/9, and the factor is 2/3.",
        "(iv) Since the factor is 2/3 a step in every direction, heavy ball's first step takes the error along the steep direction from x₀ to (2/3)x₀, so it is smaller, not larger, and Nesterov's method behaves in the same way.",
      ].join("\n"),
      scores: { definitions: 1, justified: 1, strategy: 2, conclusion: 0 },
      failsAt: 5,
      failure: "unjustified-step",
    },
  ],
};

const NOISE: WrittenPart = {
  id: "noise-schedules",
  title: "Noisy gradients, their floor, and a schedule",
  prompt:
    "(i) A loss is $F(w) = \\frac1n\\sum_{i=1}^nf_i(w)$. A mini-batch of $B$ examples is drawn independently and evenly, and $\\hat g$ is the average of their gradients at $w$. Prove that $E[\\hat g] = \\nabla F(w)$ and that $E\\|\\hat g - \\nabla F(w)\\|^2 = \\frac{\\sigma^2}{B}$, where $\\sigma^2 = \\frac1n\\sum_i\\|\\nabla f_i(w) - \\nabla F(w)\\|^2$. (ii) Numbers $x_1, x_2, \\dots$ are drawn independently with mean $m$ and variance $\\sigma^2$, and $w$ learns $m$ by descent on $\\frac12(w - x)^2$, one number a step: $w_k = w_{k-1} - \\eta_k(w_{k-1} - x_k)$. With a fixed rate $0 < \\eta < 1$, let $a_k = E[(w_k - m)^2]$. Prove that $a_k = (1 - \\eta)^2a_{k-1} + \\eta^2\\sigma^2$, and that $a_k \\to \\frac{\\eta\\sigma^2}{2 - \\eta}$. (iii) With $\\eta_k = \\frac1k$ instead, prove that $w_k$ is the mean of the first $k$ numbers and find $a_k$. For $\\sigma^2 = 4$ and $\\eta = 0.1$, find the floor of the fixed rate, the step from which the decaying rate has a smaller error than that floor, and the floor when each step averages the gradients of 4 numbers. (iv) A run of 2,000 steps warms up in a straight line from 0 to 0.3 over its first 200 steps, then follows a cosine down to 0.03 at step 2,000. Find its rate at steps 50, 200, 800, 1,100 and 2,000. Say what warm-up protects against and what the decay is for.",
  answer: {
    kind: "written",
    genre: "proof",
    rubric: [
      {
        criterion: "definitions",
        guide:
          "Uses unbiased as E[ĝ] = ∇F(w); the mean squared error as the expected squared distance; the noise floor as the limit of the error under a fixed rate, above 0 however long the run; and cosine decay counted from the end of the warm-up, η = 0.03 + 0.135(1 + cos(π(k − 200)/1800)).",
        concepts: ["opt.sgd", "opt.sgd-noise", "opt.lr-schedules"],
      },
      {
        criterion: "justified",
        guide:
          "(i) One draw has mean (1/n)Σ∇fᵢ = ∇F, and the average keeps it by linearity; the cross terms of independent deviations with mean 0 vanish, leaving Bσ²/B². (ii) wₖ − m = (1 − η)(wₖ₋₁ − m) + η(xₖ − m), with the two parts independent and the second of mean 0; the fixed point a = ησ²/(2 − η), with aₖ − a multiplied by (1 − η)² < 1. (iii) kwₖ = (k − 1)wₖ₋₁ + xₖ, by induction, so aₖ = σ²/k; the floor is 0.4/1.9 ≈ 0.2105 = 4/19, so the decaying rate is smaller from step 20; a batch of 4 gives 0.0526. (iv) 0.075, 0.3, 0.2325, 0.165, 0.03. Score 1 for one step asserted without its reason or one slip in arithmetic.",
        concepts: ["opt.sgd", "opt.sgd-noise", "opt.lr-schedules"],
      },
      {
        criterion: "strategy",
        guide:
          "Splits one draw from the average of B; splits the new error into the old error shrunk and fresh noise; subtracts the fixed point to prove the limit; and treats warm-up and cosine as two pieces that meet at step 200.",
        concepts: ["opt.sgd", "opt.sgd-noise"],
      },
      {
        criterion: "conclusion",
        guide:
          "States that the noise falls like 1/B and the fixed rate stops at a floor in proportion to η while η = 1/k has none; gives every number asked for; and says that warm-up avoids large early steps where curvature and gradients are high, and that decay lowers the noise floor at the end.",
        concepts: ["opt.sgd-noise", "opt.lr-schedules"],
      },
    ],
  },
  solution: [
    "(i) One draw gives $\\nabla f_i(w)$ with probability $\\frac1n$ for each $i$, so its mean is $\\frac1n\\sum_i\\nabla f_i(w) = \\nabla F(w)$. By linearity the average of $B$ draws has the same mean.",
    "Let $d_1, \\dots, d_B$ be the draws' deviations from $\\nabla F(w)$. Then $E\\|\\hat g - \\nabla F(w)\\|^2 = \\frac{1}{B^2}E\\big\\|\\sum_jd_j\\big\\|^2 = \\frac{1}{B^2}\\sum_{j,l}E[d_j^{\\mathsf T}d_l]$. For $j \\ne l$ independence gives $E[d_j]^{\\mathsf T}E[d_l] = 0$, and each $E\\|d_j\\|^2 = \\sigma^2$. So the total is $\\frac{B\\sigma^2}{B^2} = \\frac{\\sigma^2}{B}$.",
    "(ii) $w_k - m = (1 - \\eta)(w_{k-1} - m) + \\eta(x_k - m)$. Square and take expectations. $x_k$ is independent of $w_{k-1}$, which depends only on earlier numbers, and $E[x_k - m] = 0$, so the cross term is 0 and $a_k = (1 - \\eta)^2a_{k-1} + \\eta^2\\sigma^2$.",
    "Let $a = \\frac{\\eta\\sigma^2}{2 - \\eta}$. Since $1 - (1 - \\eta)^2 = \\eta(2 - \\eta)$, $a = (1 - \\eta)^2a + \\eta^2\\sigma^2$. Subtracting, $a_k - a = (1 - \\eta)^2(a_{k-1} - a)$, so $a_k - a = (1 - \\eta)^{2k}(a_0 - a) \\to 0$, as $0 < 1 - \\eta < 1$.",
    "(iii) $w_1 = w_0 - (w_0 - x_1) = x_1$. If $w_{k-1}$ is the mean of the first $k - 1$ numbers, then $kw_k = kw_{k-1} - w_{k-1} + x_k = (k - 1)w_{k-1} + x_k$, the sum of the first $k$. So by induction $w_k$ is their mean, and $a_k = \\frac{\\sigma^2}{k}$, which goes to 0.",
    "With $\\sigma^2 = 4$ and $\\eta = 0.1$ the floor is $\\frac{0.4}{1.9} = \\frac{4}{19} \\approx 0.2105$. $\\frac4k < \\frac{4}{19}$ from step $k = 20$. Averaging 4 gradients divides $\\sigma^2$ by 4, so the floor is $\\frac{1}{19} \\approx 0.0526$.",
    "(iv) In the warm-up $\\eta_k = 0.3 \\times \\frac{k}{200}$, so 0.075 at step 50 and 0.3 at step 200. After it $\\eta_k = 0.03 + 0.135\\left(1 + \\cos\\frac{\\pi(k - 200)}{1800}\\right)$. At 800 the angle is $\\frac\\pi3$: $0.03 + 0.135 \\times 1.5 = 0.2325$. At 1,100 it is $\\frac\\pi2$: 0.165. At 2,000 it is $\\pi$: 0.03.",
    "Warm-up keeps the first steps small while the weights are random and the curvature and gradients are often large, when the full rate could throw the run far away. The decay lowers the noise floor, which is in proportion to the rate, once the ground has been covered.",
  ].join("\n"),
  anchors: [
    {
      label: "complete",
      answer: [
        "(i) A single draw equals ∇fᵢ with probability 1/n, so its mean is ∇F. ĝ averages B of these, so by linearity E[ĝ] = ∇F.",
        "With dⱼ the deviation of draw j, E‖ĝ − ∇F‖² = (1/B²)ΣⱼΣₗE[dⱼ·dₗ]. For j ≠ l the draws are independent with mean 0, so the term is 0; the B terms with j = l are σ² each. Total σ²/B.",
        "(ii) wₖ − m = (1 − η)(wₖ₋₁ − m) + η(xₖ − m). The two parts are independent and the second has mean 0, so squaring, aₖ = (1 − η)²aₖ₋₁ + η²σ².",
        "The value a = ησ²/(2 − η) satisfies a = (1 − η)²a + η²σ², since 1 − (1 − η)² = η(2 − η). So aₖ − a = (1 − η)²(aₖ₋₁ − a), which goes to 0 as (1 − η)² < 1.",
        "(iii) w₁ = x₁, and k·wₖ = (k − 1)wₖ₋₁ + xₖ, so by induction wₖ is the mean of the first k, with aₖ = σ²/k.",
        "Floor: 0.1 × 4/1.9 = 4/19 ≈ 0.211. 4/k is below 4/19 from k = 20. With 4 numbers a step σ² becomes 1 and the floor is 1/19 ≈ 0.053.",
        "(iv) 0.3 × 50/200 = 0.075; 0.3; at 800 the cosine has angle 600π/1800 = π/3, so 0.03 + 0.135 × 1.5 = 0.2325; at 1,100 half-way, 0.165; at the end 0.03.",
        "Warm-up stops a full-size step while curvature and gradients at random weights are large. Decay brings the noise floor down at the end, since the floor is in proportion to the rate.",
      ].join("\n"),
      scores: { definitions: 2, justified: 2, strategy: 2, conclusion: 2 },
      failsAt: null,
    },
    {
      label: "the limit read off as a balance",
      answer: [
        "(i) Each draw has mean ∇F, so the average does. The deviations are independent with mean 0, so their cross terms vanish and E‖ĝ − ∇F‖² = Bσ²/B² = σ²/B.",
        "(ii) wₖ − m = (1 − η)(wₖ₋₁ − m) + η(xₖ − m), and as xₖ is independent of wₖ₋₁ with mean m, aₖ = (1 − η)²aₖ₋₁ + η²σ².",
        "At the limit a = (1 − η)²a + η²σ², so a = ησ²/(2 − η).",
        "(iii) kwₖ = (k − 1)wₖ₋₁ + xₖ, so by induction wₖ is the running mean, with error σ²/k. Floor 4/19 ≈ 0.21; the decaying rate beats it from step 20; with batches of 4, 0.053.",
        "(iv) 0.075, 0.3, 0.2325, 0.165, 0.03. Warm-up is for the unstable start, decay for a lower floor at the end.",
      ].join("\n"),
      scores: { definitions: 2, justified: 1, strategy: 2, conclusion: 2 },
      failsAt: null,
    },
    {
      label: "the noise said to average out",
      answer: [
        "(i) ĝ is an average of gradients, so E[ĝ] = ∇F, and its error is σ²/B² since it is divided by B.",
        "(ii) The noise has mean 0, so over many steps it averages out, and aₖ → 0 for any fixed η.",
        "(iii) η = 1/k also goes to 0, only slower.",
        "(iv) The rate at 50 is 0.3 × 50/2000 = 0.0075, and by step 2,000 it is 0.03.",
        "Warm-up saves computation.",
      ].join("\n"),
      scores: { definitions: 0, justified: 0, strategy: 0, conclusion: 0 },
      failsAt: 1,
      failure: "non-sequitur",
    },
    {
      label: "the cosine counted from step 0",
      answer: [
        "(i) Each draw has mean ∇F; the average keeps it. Independent deviations give σ²/B.",
        "(ii) aₖ = (1 − η)²aₖ₋₁ + η²σ² because xₖ is independent of wₖ₋₁, and aₖ − a shrinks by (1 − η)² each step, with a = ησ²/(2 − η).",
        "(iii) wₖ is the mean of the first k by induction, with error σ²/k; the floor is 0.2105 and the decaying rate is below it from step 20. A batch of 4 has floor 0.0526.",
        "(iv) At step 50 the rate is 0.075 and at step 200 it is 0.3. After that it is 0.03 + 0.135(1 + cos(πk/2000)): at 800, 0.207; at 1,100, 0.144; at 2,000, 0.03.",
        "So the schedule falls smoothly from its peak at step 200, and the decay lowers the noise.",
      ].join("\n"),
      scores: { definitions: 1, justified: 1, strategy: 1, conclusion: 0 },
      failsAt: 4,
      failure: "unjustified-step",
    },
  ],
};

const ADAPTIVE: WrittenPart = {
  id: "adaptive-steps",
  title: "Adaptive steps, corrected and decayed",
  prompt:
    "Take $\\varepsilon = 0$ throughout. (i) One weight has the same gradient $g \\ne 0$ at every step. Prove that AdaGrad's $t$-th step has length $\\frac{\\eta}{\\sqrt t}$, and that RMSProp's has length $\\frac{\\eta}{\\sqrt{1 - \\rho^t}}$, which tends to $\\eta$. Which of the two suits a very long run, and why? (ii) Adam's $m_t = \\beta_1m_{t-1} + (1 - \\beta_1)g_t$ starts from $m_0 = 0$. Prove by induction that $m_t = (1 - \\beta_1)\\sum_{j=1}^t\\beta_1^{t-j}g_j$. Deduce that if every $g_j$ has mean $\\bar g$, then $E[m_t] = (1 - \\beta_1^t)\\bar g$, and say what bias correction does. (iii) With $\\eta = 0.1$, $\\beta_1 = 0.5$ and $\\beta_2 = 0.75$, a weight's first two gradients are 4 and 2. Find Adam's first two steps. (iv) Show that for plain descent, adding the penalty $\\frac\\lambda2\\|w\\|^2$ to the loss is the same as shrinking the weights by a fixed factor each step. Then let $\\eta = 0.001$ and $\\lambda = 0.01$, and take two weights whose loss gradient is 0, one at 10 and one at 0.01. Find where the first step of Adam with the penalty takes each, and where AdamW takes each. Which method decays the weights as intended, and what goes wrong in the other?",
  answer: {
    kind: "written",
    genre: "proof",
    rubric: [
      {
        criterion: "definitions",
        guide:
          "Uses AdaGrad's s as the sum of squared gradients and RMSProp's as a running mean of them with weight 1 − ρ on the newest; Adam's m̂ = m/(1 − β₁ᵗ) and v̂ = v/(1 − β₂ᵗ); and AdamW's decay as ηλw taken outside the division by √v̂.",
        concepts: ["opt.adagrad-rmsprop", "opt.adam", "opt.adamw"],
      },
      {
        criterion: "justified",
        guide:
          "(i) s = tg², so η|g|/(√t|g|); s = (1 − ρ)g²(1 + ρ + … + ρᵗ⁻¹) = (1 − ρᵗ)g². (ii) Base case m₁ = (1 − β₁)g₁, and the step multiplies the sum by β₁ and adds the newest term; the mean uses the geometric sum. (iii) m = 2, v = 4, m̂ = 4, v̂ = 16, step 0.1; then m = 2, v = 4, m̂ = 8/3, v̂ = 64/7, step 0.1 × (8/3)/√(64/7) = 0.1 × √7/3 ≈ 0.0882. (iv) w − η(∇f + λw) = (1 − ηλ)w − η∇f; Adam's gradient is λw, so its first step has length η: 9.999 and 0.009; AdamW's factor is 1 − 10⁻⁵: 9.9999 and 0.0099999. Score 1 for one step asserted without its reason or one slip in arithmetic.",
        concepts: ["opt.adagrad-rmsprop", "opt.adam", "opt.adamw"],
      },
      {
        criterion: "strategy",
        guide:
          "Reduces the running means under a constant gradient to geometric sums; proves the unrolled form by induction rather than by writing a few terms; and compares penalty and decay on weights the loss ignores, so that only the decay moves them.",
        concepts: ["opt.adagrad-rmsprop", "opt.adam"],
      },
      {
        criterion: "conclusion",
        guide:
          "States that AdaGrad's steps fade while RMSProp's settle at η, so RMSProp suits a long run; that bias correction undoes the start from 0; the steps 0.1 and about 0.088; and that AdamW decays every weight by the same factor, while Adam divides the penalty by its own size, taking the same amount from both weights and so far too large a share of the small one.",
        concepts: ["opt.adagrad-rmsprop", "opt.adam", "opt.adamw"],
      },
    ],
  },
  solution: [
    "(i) AdaGrad: after $t$ steps $s = tg^2$, so the step has length $\\frac{\\eta|g|}{\\sqrt t\\,|g|} = \\frac{\\eta}{\\sqrt t}$.",
    "RMSProp: unrolled from 0, $s = (1 - \\rho)g^2(1 + \\rho + \\dots + \\rho^{t-1}) = (1 - \\rho^t)g^2$, so the step has length $\\frac{\\eta}{\\sqrt{1 - \\rho^t}}$. As $\\rho^t \\to 0$ this tends to $\\eta$.",
    "RMSProp suits a very long run: AdaGrad's $s$ never falls, so its steps fade towards 0, while RMSProp forgets old gradients and its steps keep a useful length.",
    "(ii) For $t = 1$, $m_1 = (1 - \\beta_1)g_1$, which is the formula. If it holds for $t - 1$, then $m_t = \\beta_1(1 - \\beta_1)\\sum_{j=1}^{t-1}\\beta_1^{t-1-j}g_j + (1 - \\beta_1)g_t = (1 - \\beta_1)\\sum_{j=1}^t\\beta_1^{t-j}g_j$, as the last term of the sum is $\\beta_1^0g_t$. So it holds for every $t$, by induction.",
    "By linearity $E[m_t] = (1 - \\beta_1)\\bar g\\sum_{j=1}^t\\beta_1^{t-j} = (1 - \\beta_1)\\bar g\\cdot\\frac{1 - \\beta_1^t}{1 - \\beta_1} = (1 - \\beta_1^t)\\bar g$. Starting from 0 makes $m_t$ too small by the factor $1 - \\beta_1^t$, and bias correction divides by it, so that $\\hat m_t$ has mean $\\bar g$.",
    "(iii) Step 1: $m = 0.5 \\times 4 = 2$ and $v = 0.25 \\times 16 = 4$. $\\hat m = \\frac{2}{0.5} = 4$, $\\hat v = \\frac{4}{0.25} = 16$, and the step is $0.1 \\times \\frac44 = 0.1$.",
    "Step 2: $m = 0.5 \\times 2 + 0.5 \\times 2 = 2$ and $v = 0.75 \\times 4 + 0.25 \\times 4 = 4$. $\\hat m = \\frac{2}{0.75} \\approx 2.667$, $\\hat v = \\frac{4}{1 - 0.5625} \\approx 9.143$, and the step is $0.1 \\times \\frac{2.667}{3.024} \\approx 0.0882$.",
    "(iv) The penalty's gradient is $\\lambda w$, so $w - \\eta(\\nabla f(w) + \\lambda w) = (1 - \\eta\\lambda)w - \\eta\\nabla f(w)$: the weights shrink by the factor $1 - \\eta\\lambda$, and then take the usual step.",
    "Adam with the penalty sees $g = \\lambda w$, and its first step has length $\\eta$ whatever $g > 0$ is, since $\\hat m/\\sqrt{\\hat v} = g/|g| = 1$. So 10 goes to 9.999, and 0.01 goes to 0.009.",
    "AdamW multiplies each by $1 - \\eta\\lambda = 0.99999$: 10 goes to 9.9999, and 0.01 to 0.0099999.",
    "AdamW decays as intended, every weight by the same factor. In the other the penalty is divided by its own size, so $\\lambda$ hardly matters, both weights lose the same 0.001, and the small one loses a tenth of itself in one step.",
  ].join("\n"),
  anchors: [
    {
      label: "complete",
      answer: [
        "(i) AdaGrad: s = tg² after t steps, so the step is η|g|/√(tg²) = η/√t.",
        "RMSProp: s = (1 − ρ)g²(1 + ρ + … + ρᵗ⁻¹) = (1 − ρᵗ)g², so the step is η/√(1 − ρᵗ), and as ρᵗ → 0 it tends to η.",
        "On a long run AdaGrad's steps shrink to nothing, since s only grows. RMSProp forgets, so it suits a long run.",
        "(ii) t = 1: m₁ = (1 − β₁)g₁. Suppose the formula holds for t − 1. Then mₜ = β₁mₜ₋₁ + (1 − β₁)gₜ = (1 − β₁)(Σ_{j<t}β₁^{t−j}gⱼ + gₜ), which is the formula for t.",
        "Taking means, E[mₜ] = (1 − β₁)ḡ(1 + β₁ + … + β₁ᵗ⁻¹) = (1 − β₁ᵗ)ḡ. Bias correction divides by 1 − β₁ᵗ, so the average is right from the first step.",
        "(iii) m₁ = 2, v₁ = 4, corrected 4 and 16, so the step is 0.1 × 4/4 = 0.1.",
        "m₂ = 1 + 1 = 2, v₂ = 3 + 1 = 4, corrected 2/0.75 = 8/3 and 4/0.4375 = 9.143, so the step is 0.1 × 2.667/3.024 = 0.088.",
        "(iv) w − η(∇f + λw) = (1 − ηλ)w − η∇f, so for descent the penalty is a shrinking by 1 − ηλ.",
        "Adam with the penalty: the gradient is λw, and the first step is always η long, so 10 → 9.999 and 0.01 → 0.009.",
        "AdamW: multiply by 1 − 0.001 × 0.01 = 0.99999, so 10 → 9.9999 and 0.01 → 0.0099999.",
        "AdamW decays every weight by the same factor, as intended. Adam divides the penalty by its own size, so it takes 0.001 from both, a tenth of the small weight.",
      ].join("\n"),
      scores: { definitions: 2, justified: 2, strategy: 2, conclusion: 2 },
      failsAt: null,
    },
    {
      label: "the induction shown by its first terms",
      answer: [
        "(i) AdaGrad has s = tg², so steps of η/√t. RMSProp has s = (1 − ρ)g²(1 + … + ρᵗ⁻¹) = (1 − ρᵗ)g², so steps of η/√(1 − ρᵗ) → η. RMSProp suits long runs, as AdaGrad's steps die away.",
        "(ii) m₁ = (1 − β₁)g₁, m₂ = (1 − β₁)(β₁g₁ + g₂), m₃ = (1 − β₁)(β₁²g₁ + β₁g₂ + g₃), and so on, which is the formula.",
        "Its mean is (1 − β₁)ḡ(1 − β₁ᵗ)/(1 − β₁) = (1 − β₁ᵗ)ḡ, and bias correction divides out 1 − β₁ᵗ.",
        "(iii) First step: m̂ = 4, v̂ = 16, step 0.1. Second: m̂ = 2.667, v̂ = 9.143, step 0.088.",
        "(iv) (1 − ηλ)w − η∇f is what the penalised step of descent comes to. Adam with the penalty: 9.999 and 0.009. AdamW: 9.9999 and 0.0099999. AdamW shrinks all weights in proportion; Adam takes the same η from each.",
      ].join("\n"),
      scores: { definitions: 2, justified: 1, strategy: 1, conclusion: 2 },
      failsAt: null,
    },
    {
      label: "the penalty treated the same in both",
      answer: [
        "(i) AdaGrad divides by the root of the sum of squares, √(tg²), so its step is η/√t. RMSProp's s is (1 − ρᵗ)g², so its step is η/√(1 − ρᵗ).",
        "(ii) mₜ is an average of the gradients, so E[mₜ] = ḡ, and bias correction makes it more accurate.",
        "(iii) The first step is 0.1 × 2/2 = 0.1, and the second is 0.1 × 2/2 = 0.1.",
        "(iv) The gradient of the penalty is λw, so every method shrinks the weights by 1 − ηλ, and Adam and AdamW take 10 to 9.9999 and 0.01 to 0.0099999.",
        "So AdamW is only a faster way to compute the same thing.",
      ].join("\n"),
      scores: { definitions: 0, justified: 0, strategy: 1, conclusion: 0 },
      failsAt: 2,
      failure: "non-sequitur",
    },
    {
      label: "no correction in the second step",
      answer: [
        "(i) s = tg² gives η/√t for AdaGrad; s = (1 − ρᵗ)g² by the geometric sum gives η/√(1 − ρᵗ) → η for RMSProp, which suits long runs.",
        "(ii) The formula holds for t = 1, and mₜ = β₁mₜ₋₁ + (1 − β₁)gₜ multiplies every old term by β₁ and adds the new one, so it holds for all t. The mean is (1 − β₁ᵗ)ḡ, which the correction divides out.",
        "(iii) Step 1: m̂ = 4, v̂ = 16, so 0.1. Step 2: m = 2 and v = 4, and by now the averages have warmed up, so the step is 0.1 × 2/2 = 0.1.",
        "(iv) Descent: (1 − ηλ)w − η∇f. Adam with the penalty moves both by η, to 9.999 and 0.009; AdamW multiplies both by 0.99999.",
        "So Adam with a penalty is the better of the two, since it gets rid of small weights faster.",
      ].join("\n"),
      scores: { definitions: 1, justified: 1, strategy: 2, conclusion: 0 },
      failsAt: 3,
      failure: "unjustified-step",
    },
  ],
};

const CONSTRAINTS: WrittenPart = {
  id: "constraints-penalties",
  title: "Constraints, prices and penalties",
  prompt:
    "(i) Minimise $x^2 + y^2$ subject to $x + 2y \\ge 5$. Write the constraint as $g(x, y) \\le 0$, find the point and multiplier that satisfy the KKT conditions, and check each condition. (ii) For the problem of minimising $f(x)$ subject to $g(x) \\le 0$, let $q(\\lambda) = \\inf_x(f(x) + \\lambda g(x))$. Prove that $q(\\lambda) \\le f(x)$ for every $\\lambda \\ge 0$ and every feasible $x$. Then work out $q$ for the problem in (i), maximise it, and deduce that your point is a global minimum. (iii) Use the multiplier to estimate the least value when the constraint becomes $x + 2y \\ge 5.1$, and compare it with the true value. (iv) Let $t > 0$. Prove that $\\frac12(x - v)^2 + t|x|$ is least at $x = v - t$ when $v > t$ and at $x = 0$ when $|v| \\le t$. Hence minimise $\\frac12\\|w - z\\|^2 + \\|w\\|_1$ for $z = (3, -0.5, 1)$, and set the answer beside the minimiser of $\\frac12\\|w - z\\|^2 + \\frac12\\|w\\|^2$. Why does one of them have exact zeros? (v) Take one step of proximal gradient descent with $\\eta = 0.1$ on $\\frac12(2w - 6)^2 + 2|w|$ from $w = 0$. Then show that the step leaves $w = 2.5$ where it is, and say what that means.",
  answer: {
    kind: "written",
    genre: "proof",
    rubric: [
      {
        criterion: "definitions",
        guide:
          "Uses stationarity, feasibility, λ ≥ 0 and complementary slackness for g = 5 − x − 2y; the dual function as the least of the Lagrangian over all x, feasible or not; a subgradient of |x| at 0 as any number in [−1, 1]; and the proximal step as a gradient step on the smooth part, then soft thresholding by ηλ.",
        concepts: ["opt.kkt", "opt.duality", "opt.regularisation", "opt.proximal"],
      },
      {
        criterion: "justified",
        guide:
          "(i) 2x = λ, 2y = 2λ and x + 2y = 5 give λ = 2 at (1, 2), with every condition checked. (ii) λg(x) ≤ 0 at a feasible x, so q(λ) ≤ f(x) + λg(x) ≤ f(x); q(λ) = 5λ − 5λ²/4, largest at λ = 2 with value 5 = f(1, 2). (iii) 5 + 2 × 0.1 = 5.2, against 5.1²/5 = 5.202. (iv) The slope x − v + t is 0 at v − t > 0 when v > t, and 0 lies in [−v − t, −v + t] when |v| ≤ t, with convexity making each the global minimum; (2, 0, 0) against (1.5, −0.25, 0.5). (v) The gradient is −12, so 1.2, then 1.0; at 2.5 the gradient is −2, so 2.7, then 2.5. Score 1 for one step asserted without its reason or one slip in arithmetic.",
        concepts: ["opt.kkt", "opt.duality", "opt.regularisation", "opt.proximal"],
      },
      {
        criterion: "strategy",
        guide:
          "Takes the constraint as active because the free minimum (0, 0) breaks it; proves optimality by matching a dual value with a feasible one; treats the corner of |x| with subgradients, not by differentiating at 0; and solves the penalised problems one coordinate at a time.",
        concepts: ["opt.duality", "opt.proximal"],
      },
      {
        criterion: "conclusion",
        guide:
          "States (1, 2) with λ = 2 and least value 5; that equal primal and dual values prove it optimal; that λ is the price of the constraint, 5.2 against 5.202; that L1 pulls with full strength right up to 0 while L2's pull fades, so only L1 gives exact zeros; and that 2.5 is the minimiser of the sum in (v).",
        concepts: ["opt.kkt", "opt.duality", "opt.regularisation", "opt.proximal"],
      },
    ],
  },
  solution: [
    "(i) $g(x, y) = 5 - x - 2y \\le 0$. The free minimum $(0, 0)$ breaks it, so take it as active. Stationarity of $x^2 + y^2 + \\lambda(5 - x - 2y)$ gives $2x = \\lambda$ and $2y = 2\\lambda$. With $x + 2y = 5$, $\\frac\\lambda2 + 2\\lambda = 5$, so $\\lambda = 2$ and the point is $(1, 2)$.",
    "Checks: $2 \\times 1 - 2 = 0$ and $2 \\times 2 - 2 \\times 2 = 0$; $g(1, 2) = 0 \\le 0$; $\\lambda = 2 \\ge 0$; and $\\lambda g = 0$. The value is $1 + 4 = 5$.",
    "(ii) Let $x$ be feasible and $\\lambda \\ge 0$. The infimum is at most the value at this $x$, so $q(\\lambda) \\le f(x) + \\lambda g(x) \\le f(x)$, as $\\lambda g(x) \\le 0$.",
    "Here $L = x^2 - \\lambda x + y^2 - 2\\lambda y + 5\\lambda$ is least at $x = \\frac\\lambda2$, $y = \\lambda$, so $q(\\lambda) = 5\\lambda - \\frac{\\lambda^2}{4} - \\lambda^2 = 5\\lambda - \\frac54\\lambda^2$. It is concave, with slope 0 at $\\lambda = 2$, where $q(2) = 10 - 5 = 5$.",
    "So every feasible point has $f \\ge q(2) = 5$, and $(1, 2)$ is feasible with $f = 5$. It is a global minimum.",
    "(iii) The multiplier is the price of the constraint: 0.1 more costs about $2 \\times 0.1 = 0.2$, so about 5.2. Exactly, the point scales to $1.02 \\times (1, 2)$, and the value is $\\frac{5.1^2}{5} = 5.202$.",
    "(iv) The function is strictly convex, so a point where 0 is a subgradient is its one minimiser. For $x > 0$ the slope is $x - v + t$, which is 0 at $x = v - t$, and that is positive exactly when $v > t$. At $x = 0$ the subgradients are the numbers from $-v - t$ to $-v + t$, and 0 is among them exactly when $|v| \\le t$.",
    "The problem separates into coordinates, each with $t = 1$. So $3 \\to 2$, $-0.5 \\to 0$ and $1 \\to 0$, which gives $(2, 0, 0)$. The other has $w - z + w = 0$, so $w = \\frac z2 = (1.5, -0.25, 0.5)$.",
    "The L1 penalty pulls towards 0 with the same strength 1 however small the weight is, so a weight whose pull from the data is at most 1 stays at exactly 0. The L2 penalty's pull is $w$ itself, which fades to nothing near 0, so it shrinks every weight and removes none.",
    "(v) The smooth part has gradient $2(2w - 6)$, which is $-12$ at $w = 0$. Descent goes to $0 + 1.2 = 1.2$, and soft thresholding by $\\eta\\lambda = 0.2$ gives 1.",
    "At $w = 2.5$ the gradient is $2(5 - 6) = -2$. Descent goes to 2.7, and thresholding brings it back to 2.5. A point that the step leaves alone minimises the sum: indeed the slope there is $-2 + 2 = 0$.",
  ].join("\n"),
  anchors: [
    {
      label: "complete",
      answer: [
        "(i) g = 5 − x − 2y ≤ 0. (0, 0) is not feasible, so the constraint is active. 2x − λ = 0, 2y − 2λ = 0, x + 2y = 5, so λ/2 + 2λ = 5, λ = 2, and the point is (1, 2) with value 5.",
        "Stationarity holds: 2 − 2 = 0 and 4 − 4 = 0. Feasible: g = 0. λ = 2 ≥ 0. Slackness: 2 × 0 = 0.",
        "(ii) For feasible x and λ ≥ 0, q(λ) ≤ f(x) + λg(x), since q is the least over all x, and λg(x) ≤ 0, so q(λ) ≤ f(x).",
        "Here the Lagrangian is least at x = λ/2, y = λ, so q(λ) = 5λ − 5λ²/4, whose maximum is at λ = 2, with q = 5.",
        "So no feasible point has a value below 5, and (1, 2) reaches it, so it is a global minimum.",
        "(iii) About 5 + 2 × 0.1 = 5.2. The true value is 5.1²/5 = 5.202.",
        "(iv) The function is convex, so it is enough to find a point with subgradient 0. If v > t, x = v − t is positive and the slope x − v + t is 0 there. At x = 0 the subgradients are −v + s with |s| ≤ t, and one of them is 0 exactly when |v| ≤ t.",
        "Coordinate by coordinate with t = 1: (2, 0, 0). With the L2 penalty w − z + w = 0, so w = z/2 = (1.5, −0.25, 0.5).",
        "L1 pulls with strength 1 right up to 0, so small weights are held there. L2's pull dies away as w → 0, so nothing stops exactly at 0.",
        "(v) Gradient 2(2w − 6) = −12 at 0, so the descent step goes to 1.2, and thresholding by 0.1 × 2 = 0.2 gives 1.0.",
        "At 2.5 the gradient is −2: 2.5 + 0.2 = 2.7, thresholded back to 2.5. A fixed point of the step is a minimiser of the sum, so 2.5 is the answer.",
      ].join("\n"),
      scores: { definitions: 2, justified: 2, strategy: 2, conclusion: 2 },
      failsAt: null,
    },
    {
      label: "the case at zero asserted",
      answer: [
        "(i) g = 5 − x − 2y. Stationarity 2x = λ, 2y = 2λ, with the constraint active gives λ = 2 and (1, 2). λ ≥ 0, g = 0, so all four conditions hold.",
        "(ii) q(λ) ≤ f(x) + λg(x) ≤ f(x) for feasible x, as λg(x) ≤ 0. q(λ) = 5λ − 1.25λ², with maximum 5 at λ = 2, and f(1, 2) = 5, so the point is a global minimum.",
        "(iii) 5 + 2(0.1) = 5.2, against 5.202.",
        "(iv) For x > 0 the slope x − v + t vanishes at v − t, which is positive when v > t. Otherwise the best x is 0.",
        "So the L1 answer is (2, 0, 0) and the L2 answer (1.5, −0.25, 0.5). L1 keeps a constant pull near 0 and L2 does not, so L1 gives zeros.",
        "(v) 0 → 1.2 → 1.0. At 2.5: 2.7, then 2.5, so it is the minimiser.",
      ].join("\n"),
      scores: { definitions: 2, justified: 1, strategy: 2, conclusion: 2 },
      failsAt: null,
    },
    {
      label: "the constraint turned round",
      answer: [
        "(i) g = x + 2y − 5 ≤ 0, so 2x + λ = 0 and 2y + 2λ = 0, which gives λ = −2 and the point (1, 2).",
        "The multiplier is negative because the constraint is a lower bound, and that is allowed.",
        "(ii) q(λ) ≤ f(x) because the dual is always smaller than the primal.",
        "(iii) The least value does not change much, so about 5.",
        "(iv) |x| has slope 0 at x = 0, so the minimum is at v − t for every v, and w = z − 1 = (2, −1.5, 0).",
        "(v) The gradient at 0 is −12, so the step goes to 1.2.",
      ].join("\n"),
      scores: { definitions: 0, justified: 0, strategy: 1, conclusion: 0 },
      failsAt: 1,
      failure: "unjustified-step",
    },
    {
      label: "the threshold not scaled by the rate",
      answer: [
        "(i) With g = 5 − x − 2y, 2x = λ, 2y = 2λ and x + 2y = 5 give λ = 2 at (1, 2), with g = 0, λ ≥ 0 and λg = 0.",
        "(ii) For feasible x, f(x) + λg(x) ≤ f(x), and q(λ) is at most the left side. q(λ) = 5λ − 1.25λ² has maximum 5, equal to f(1, 2), so (1, 2) is optimal.",
        "(iii) About 5.2; the true value is 5.202.",
        "(iv) Slope x − v + t = 0 at v − t when v > t; at 0 the subgradients −v ± t surround 0 when |v| ≤ t. So (2, 0, 0) for L1 and z/2 for L2, since L1's pull does not fade.",
        "(v) Descent goes from 0 to 1.2, and thresholding by λ = 2 gives 0, so w = 0 does not move. The step has converged there, so 0 is the minimiser of the sum, and 2.5 cannot be.",
      ].join("\n"),
      scores: { definitions: 1, justified: 1, strategy: 1, conclusion: 0 },
      failsAt: 5,
      failure: "unjustified-step",
    },
  ],
};

const CURVATURE: WrittenPart = {
  id: "curvature-landscapes",
  title: "Curvature, saddles and sharp minima",
  prompt:
    "(i) Let $f(x) = \\frac12x^{\\mathsf T}Hx - b^{\\mathsf T}x$ with $H$ symmetric and positive definite. Prove that one step of Newton's method reaches the minimiser from any start, and that Newton's step points downhill wherever the gradient is not 0. (ii) Take $f(x, y) = \\frac12(x^2 + 9y^2)$ at $(9, 1)$, with $p = -\\nabla f$. Backtracking halves $t$ from 1 and asks for $f(x + tp) \\le f(x) + \\frac14t\\,\\nabla f(x)^{\\mathsf T}p$. Which $t$ is accepted, and where does the step land? With $s$ this step and $y$ the change in the gradient, work out $y^{\\mathsf T}s$. (iii) The BFGS update of a symmetric $C$ is $C^+ = (I - r\\,s\\,y^{\\mathsf T})\\,C\\,(I - r\\,y\\,s^{\\mathsf T}) + r\\,s\\,s^{\\mathsf T}$ with $r = \\frac{1}{y^{\\mathsf T}s}$. Prove that $C^+y = s$, and say what that equation asks of $C^+$. For $n$ weights, compare what Newton's method, BFGS and L-BFGS with $m$ pairs must store. (iv) Now let $f(a, b) = \\frac12(ab - 1)^2$. Show that $(0, 0)$ is a saddle. From $(0.1, 0.1)$, take one Newton step and, separately, one step of descent with $\\eta = 0.5$. Which one leaves the saddle? (v) At a minimum, where $ab = 1$, show that the Hessian has eigenvalues 0 and $a^2 + b^2$. At which of $(1, 1)$, $(2, \\frac12)$ and $(3, \\frac13)$ can descent with $\\eta = 0.4$ settle, and why? All three compute the same function $x \\mapsto abx$. What does that say about sharpness as an explanation of how well a network generalises?",
  answer: {
    kind: "written",
    genre: "proof",
    rubric: [
      {
        criterion: "definitions",
        guide:
          "Uses Newton's step as the solution of Hp = −∇f; downhill as ∇fᵀp < 0; the Armijo condition with the share ¼ of the fall the slope promises; the secant condition C⁺y = s; a saddle as a critical point whose Hessian has eigenvalues of both signs; and sharpness as the largest eigenvalue of the Hessian at a minimum.",
        concepts: ["opt.newton", "opt.line-search", "opt.quasi-newton", "opt.saddle-points", "opt.loss-landscapes"],
      },
      {
        criterion: "justified",
        guide:
          "(i) x + p = x − H⁻¹(Hx − b) = H⁻¹b, where the gradient is 0, the minimiser as f is convex; ∇fᵀp = −pᵀHp < 0 as p ≠ 0. (ii) ∇f = (9, 9); f = 45 − 162t + 405t² against 45 − 40.5t, so t ≤ 0.3; 1 and 0.5 are refused and 0.25 accepted, landing at (6.75, −1.25); s = (−2.25, −2.25), y = (−2.25, −20.25), yᵀs = 50.625. (iii) (I − r y sᵀ)y = y − y = 0 and r s(sᵀy) = s; about n²/2, n²/2 and 2mn numbers. (iv) The Hessian at 0 has 0 on its diagonal and −1 off it, eigenvalues ±1; Newton goes to about (−0.002, −0.002), descent to (0.1495, 0.1495). (v) Determinant a²b² − 1 = 0 and trace a² + b²; 2, 4.25 and 9.11 against 2/0.4 = 5. Score 1 for one step asserted without its reason or one slip in arithmetic.",
        concepts: ["opt.newton", "opt.line-search", "opt.quasi-newton", "opt.saddle-points", "opt.loss-landscapes"],
      },
      {
        criterion: "strategy",
        guide:
          "Uses positive definiteness both for the minimum and for the downhill direction; turns the Armijo condition into an inequality in t; finds eigenvalues from the trace and the determinant; and tests a minimum's stability by the factor 1 − ηλ.",
        concepts: ["opt.newton", "opt.line-search", "opt.loss-landscapes"],
      },
      {
        criterion: "conclusion",
        guide:
          "States t = 0.25 and the point (6.75, −1.25); that C⁺ must turn the last change of gradient into the last step, as the true inverse Hessian does; that Newton's step heads for the saddle and descent leaves it; that descent can settle at (1, 1) and (2, ½) and not at (3, ⅓); and that since the same function has minima of any sharpness, sharpness alone cannot explain generalisation.",
        concepts: ["opt.quasi-newton", "opt.saddle-points", "opt.loss-landscapes"],
      },
    ],
  },
  solution: [
    "(i) $\\nabla f(x) = Hx - b$ and the Hessian is $H$, so $p = -H^{-1}(Hx - b)$ and $x + p = H^{-1}b$, whatever $x$ is. There the gradient is $b - b = 0$, and as $f$ is convex that point is its minimiser.",
    "If $\\nabla f(x) \\ne 0$ then $p \\ne 0$, and since $\\nabla f(x) = -Hp$, $\\nabla f(x)^{\\mathsf T}p = -p^{\\mathsf T}Hp < 0$. So the step points downhill.",
    "(ii) $\\nabla f = (x, 9y) = (9, 9)$, so $p = (-9, -9)$, $\\nabla f^{\\mathsf T}p = -162$ and $f(9, 1) = 45$. Then $f(9 - 9t, 1 - 9t) = \\frac12(81(1 - t)^2 + 9(1 - 9t)^2) = 45 - 162t + 405t^2$. The condition is $45 - 162t + 405t^2 \\le 45 - 40.5t$, that is $t \\le \\frac{121.5}{405} = 0.3$.",
    "So 1 and 0.5 are refused, 0.25 is accepted, and the step lands at $(9 - 2.25, 1 - 2.25) = (6.75, -1.25)$.",
    "$s = (-2.25, -2.25)$, and the gradient goes from $(9, 9)$ to $(6.75, -11.25)$, so $y = (-2.25, -20.25)$ and $y^{\\mathsf T}s = 5.0625 + 45.5625 = 50.625$.",
    "(iii) $(I - r\\,y\\,s^{\\mathsf T})y = y - r\\,y\\,(s^{\\mathsf T}y) = y - y = 0$, so the first term sends $y$ to 0. The second gives $r\\,s\\,(s^{\\mathsf T}y) = s$. So $C^+y = s$.",
    "On a quadratic $y = Hs$, so the true inverse Hessian satisfies $H^{-1}y = s$. The equation asks $C^+$ to agree with the curvature just measured.",
    "Newton's method stores the Hessian, and BFGS the matrix $C$, each about $\\frac{n^2}{2}$ numbers, as both are symmetric. L-BFGS stores $m$ pairs, $2mn$ numbers.",
    "(iv) $\\nabla f = (b(ab - 1), a(ab - 1))$ is 0 at $(0, 0)$. The Hessian is $\\begin{pmatrix}b^2 & 2ab - 1\\\\ 2ab - 1 & a^2\\end{pmatrix}$, which at the origin has 0 on its diagonal and $-1$ off it. Its trace is 0 and its determinant $-1$, so its eigenvalues are 1 and $-1$: a saddle.",
    "At $(0.1, 0.1)$ the gradient is $0.1 \\times (0.01 - 1) = -0.099$ in both places. It points along $(1, 1)$, an eigenvector of the Hessian there with eigenvalue $0.01 + 0.02 - 1 = -0.97$. So Newton's step adds $-\\frac{-0.099}{-0.97} \\approx -0.102$ to both, and lands at about $(-0.002, -0.002)$, almost on the saddle.",
    "Descent goes to $0.1 + 0.5 \\times 0.099 = 0.1495$ in both, further from the saddle and towards $(1, 1)$. Descent leaves; Newton's method is drawn in.",
    "(v) Where $ab = 1$ the Hessian has diagonal $b^2$, $a^2$ and 1 off it. Its determinant is $a^2b^2 - 1 = 0$, so one eigenvalue is 0, and the other is the trace, $a^2 + b^2$.",
    "Near a minimum descent multiplies the error in the sharpest direction by $1 - \\eta\\lambda$, so it can settle only if $\\lambda \\le \\frac2\\eta = 5$. The sharpness is 2 at $(1, 1)$, 4.25 at $(2, \\frac12)$ and $9 + \\frac19 \\approx 9.11$ at $(3, \\frac13)$. So it can settle at the first two and not at the third.",
    "The three compute the same function, and so do equally well on new data, though their sharpness runs from 2 to 9.11. So sharpness by itself cannot be what makes a network generalise.",
  ].join("\n"),
  anchors: [
    {
      label: "complete",
      answer: [
        "(i) The gradient is Hx − b, so Newton's step is p = −H⁻¹(Hx − b) and x + p = H⁻¹b for every x. The gradient there is 0 and f is convex, so it is the minimiser.",
        "∇f = −Hp, so ∇fᵀp = −pᵀHp, which is negative as H is positive definite and p ≠ 0 when ∇f ≠ 0. So it points downhill.",
        "(ii) ∇f(9, 1) = (9, 9), f = 45, ∇fᵀp = −162. f after a step t is 45 − 162t + 405t², and it must be at most 45 − 40.5t, so t ≤ 0.3. 1 and 0.5 fail and 0.25 is accepted, landing at (6.75, −1.25).",
        "s = (−2.25, −2.25). The new gradient is (6.75, −11.25), so y = (−2.25, −20.25) and yᵀs = 50.625.",
        "(iii) (I − r y sᵀ)y = y − y(r sᵀy) = 0, so C⁺y = 0 + r s(sᵀy) = s. It asks C⁺ to turn the last change in gradient into the last step, as H⁻¹ does on a quadratic.",
        "Newton and BFGS keep a symmetric n × n matrix, about n²/2 numbers each; L-BFGS keeps 2mn.",
        "(iv) At (0, 0) the gradient is 0 and the Hessian [[0, −1], [−1, 0]] has eigenvalues 1 and −1, so it is a saddle.",
        "At (0.1, 0.1) the gradient is (−0.099, −0.099), along (1, 1), where the Hessian [[0.01, −0.98], [−0.98, 0.01]] has eigenvalue −0.97. Newton's step is −0.099/0.97 = −0.102 each, to (−0.002, −0.002), nearly at the saddle. Descent goes to 0.1 + 0.5(0.099) = 0.1495 each, away from it. Descent leaves.",
        "(v) With ab = 1 the Hessian is [[b², 1], [1, a²]], determinant 0 and trace a² + b², so the eigenvalues are 0 and a² + b².",
        "Descent settles only where 1 − ηλ is no less than −1, so λ ≤ 2/0.4 = 5. The sharpnesses are 2, 4.25 and 9.11, so (1, 1) and (2, ½) can hold it and (3, ⅓) cannot.",
        "All three are the same function and generalise alike, so sharpness alone does not explain generalisation.",
      ].join("\n"),
      scores: { definitions: 2, justified: 2, strategy: 2, conclusion: 2 },
      failsAt: null,
    },
    {
      label: "the saddle's eigenvalues and the storage stated",
      answer: [
        "(i) x − H⁻¹(Hx − b) = H⁻¹b, where the gradient is 0, so one step reaches the minimiser. ∇fᵀp = −∇fᵀH⁻¹∇f < 0 as H⁻¹ is positive definite too.",
        "(ii) f(t) = 45 − 162t + 405t² ≤ 45 − 40.5t needs t ≤ 0.3, so 0.25 is accepted, at (6.75, −1.25). s = (−2.25, −2.25), y = (−2.25, −20.25), yᵀs = 50.625.",
        "(iii) (I − r y sᵀ)y = 0 and r s sᵀy = s, so C⁺y = s: it matches the curvature just seen. Newton n²/2, BFGS n²/2, L-BFGS 2mn.",
        "(iv) The Hessian at 0 has eigenvalues ±1, so it is a saddle. Newton's step goes to about (−0.002, −0.002) and descent to (0.15, 0.15), so descent leaves it and Newton does not.",
        "(v) The determinant is a²b² − 1 = 0 and the trace a² + b², so these are the eigenvalues. 2/η = 5, and the sharpness is 2, 4.25 and 9.11, so the first two can hold the point.",
        "Since rescaling changes the sharpness and not the function, sharpness alone cannot explain generalisation.",
      ].join("\n"),
      scores: { definitions: 2, justified: 1, strategy: 2, conclusion: 2 },
      failsAt: null,
    },
    {
      label: "Newton said to find minima anywhere",
      answer: [
        "(i) Newton's method uses second derivatives, so it reaches the minimum in one step.",
        "(ii) The first t tried, 1, gives (0, −8), and f there is 288, so halve: 0.5 gives (4.5, −3.5) with f = 65.25, and 0.25 gives (6.75, −1.25) with f = 29.8, which is less than 45, so it is accepted.",
        "(iii) C⁺ is close to H⁻¹, and H⁻¹y = s, so C⁺y = s.",
        "(iv) The gradient at (0, 0) is 0, so it is a critical point. Newton's step uses the curvature and so leaves the saddle faster than descent.",
        "(v) The flattest minimum is (1, 1), so descent always ends there, and it generalises best because it is flattest.",
      ].join("\n"),
      scores: { definitions: 1, justified: 0, strategy: 0, conclusion: 0 },
      failsAt: 1,
      failure: "unjustified-step",
    },
    {
      label: "any minimum said to hold descent",
      answer: [
        "(i) x + p = x − H⁻¹(Hx − b) = H⁻¹b, the minimiser, and ∇fᵀp = −pᵀHp < 0.",
        "(ii) 45 − 162t + 405t² ≤ 45 − 40.5t for t ≤ 0.3, so t = 0.25 and the point is (6.75, −1.25); yᵀs = 50.625.",
        "(iii) The first factor kills y and the second term gives s, so C⁺y = s, the secant condition. L-BFGS stores 2mn numbers and the others about n²/2.",
        "(iv) Eigenvalues ±1 make it a saddle. Newton lands at about −0.002 in both and descent at 0.1495, so descent leaves.",
        "(v) The eigenvalues are 0 and a² + b², from the determinant and the trace. At each of the three points the gradient is 0, and a point with gradient 0 does not move, so descent can settle at all three.",
        "The flattest of them, (1, 1), is the network that will generalise best.",
      ].join("\n"),
      scores: { definitions: 1, justified: 1, strategy: 1, conclusion: 0 },
      failsAt: 5,
      failure: "equivocation",
    },
  ],
};

/**
 * Mini-capstone for Optimisation: six parts that gather the module's
 * twenty-four ideas, from a convex problem stated and solved to saddles
 * and sharp minima.
 */
export const mathematics8: CapstoneSpec = {
  id: "mathematics-8",
  kind: "mini",
  title: "Optimisation, from convex problems to sharp minima",
  module: "mathematics-8",
  closes: [
    "opt.problems",
    "opt.convex-sets",
    "opt.convex-functions",
    "opt.convexity-tests",
    "opt.smoothness",
    "opt.convergence-rates",
    "opt.linear-convergence",
    "opt.momentum",
    "opt.nesterov",
    "opt.sgd",
    "opt.sgd-noise",
    "opt.lr-schedules",
    "opt.adagrad-rmsprop",
    "opt.adam",
    "opt.adamw",
    "opt.newton",
    "opt.line-search",
    "opt.quasi-newton",
    "opt.kkt",
    "opt.duality",
    "opt.regularisation",
    "opt.proximal",
    "opt.saddle-points",
    "opt.loss-landscapes",
  ],
  minutes: 180,
  dek: "A shared machine's hours as a convex problem, the rate of descent proved and then beaten with momentum, the noise floor and a schedule that gets under it, Adam's steps by hand and what weight decay does to them, a price on a constraint and a penalty that cuts weights to 0, and curvature used well near a minimum and badly near a saddle.",
  brief: [
    "This mini-capstone closes the Optimisation module. It asks you to do at length, and unaided, what the module's lessons taught one piece at a time: state a problem and prove it convex, prove how fast descent converges, add momentum, live with noisy gradients, give each weight its own step, use curvature and approximate it, price a constraint, penalise size, and read the ground where nothing is convex.",
    "There are six parts:",
    [
      "1. **A convex problem, stated and solved.** Two runs share a machine: variables, objective and constraints, convex sets and functions, and why a local minimum is global.",
      "2. **How fast descent converges, and with momentum.** The linear rate proved, steps counted, and heavy ball and Nesterov's method set beside plain descent.",
      "3. **Noisy gradients, their floor, and a schedule.** Mini-batches, the noise floor of a fixed rate, a rate that decays past it, and warm-up with a cosine.",
      "4. **Adaptive steps, corrected and decayed.** AdaGrad and RMSProp under a steady gradient, Adam with its bias correction, and AdamW.",
      "5. **Constraints, prices and penalties.** KKT conditions, weak duality as a proof of optimality, shadow prices, soft thresholding and a proximal step.",
      "6. **Curvature, saddles and sharp minima.** Newton's method, a line search and the BFGS update, then a saddle and a valley of minima.",
    ].join("\n"),
    "Set aside about three hours. Your answers save as you write, so you can leave and come back. Write each proof in full sentences, with a reason for every step that is not routine, and show the working of each computation.",
    "**How it is graded.** Each part is graded against the rubric shown with it, each criterion 0, 1 or 2. To pass, every criterion needs at least 1, no step may fail, and the total must reach 75 per cent. Grading takes a few minutes, and you can leave the page meanwhile.",
    "**If it does not pass yet.** You see what fell short, and can submit twice more. After three tries it opens again three days later. The ideas behind a low mark come back in your reviews.",
    "**Help.** The tutor gives hints only, never answers.",
  ].join("\n\n"),
  parts: [CONVEXITY, RATES, NOISE, ADAPTIVE, CONSTRAINTS, CURVATURE],
};

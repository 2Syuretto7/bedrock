import type { CapstoneSpec, WrittenPart } from "./types";

const LIMITS: WrittenPart = {
  id: "limits-continuity",
  title: "Limits and continuity",
  prompt:
    "(i) Prove from the ε–δ definition that $\\lim_{x \\to 1} \\frac{1}{x} = 1$. (ii) Prove that for any real numbers $b$, $c$ and $d$, the cubic $p(x) = x^3 + bx^2 + cx + d$ has at least one real root.",
  answer: {
    kind: "written",
    genre: "proof",
    rubric: [
      {
        criterion: "definitions",
        guide:
          "Uses the ε–δ definition exactly: for every ε > 0 there is a δ > 0 such that 0 < |x − 1| < δ implies |1/x − 1| < ε, with δ chosen once ε is given and depending on ε alone, never on x. In (ii), uses the intermediate value theorem with its conditions: p continuous on a closed interval, with values of opposite signs at its ends.",
        concepts: ["calc.epsilon-delta", "calc.ivt"],
      },
      {
        criterion: "strategy",
        guide:
          "(i) writes |1/x − 1| as |x − 1|/|x| and keeps x away from 0, for instance by asking first that δ ≤ 1/2, so that x > 1/2; any δ shown to work earns full marks, such as δ = ε/(1 + ε). (ii) finds a number where p is negative and one where it is positive, for instance from p(x) = x³(1 + b/x + c/x² + d/x³) for large |x|, and then applies the intermediate value theorem. Score 1 when only one of the two is set up rightly.",
        concepts: ["calc.epsilon-delta", "calc.limits-at-infinity", "calc.ivt"],
      },
      {
        criterion: "justified",
        guide:
          "In (i), shows the bound on 1/|x| that the chosen δ gives, such as |x| > 1/2 from |x − 1| < 1/2, and so |1/x − 1| < 2|x − 1| < 2δ ≤ ε. In (ii), shows why the bracket is positive for large |x|, with an explicit M such as 1 + |b| + |c| + |d|, or from b/x, c/x² and d/x³ each tending to 0; and says why p is continuous: it is a polynomial. Score 1 when p's signs far out are only asserted.",
        concepts: ["calc.limits", "calc.limits-at-infinity", "calc.continuity"],
      },
      {
        criterion: "conclusion",
        guide:
          "Concludes in (i) with a δ that works for every ε, such as δ = min(1/2, ε/2), and in (ii) that p has a root between the two numbers where its signs differ, by the intermediate value theorem.",
        concepts: ["calc.epsilon-delta", "calc.ivt"],
      },
    ],
  },
  solution: [
    "(i) Let $\\varepsilon > 0$, and take $\\delta = \\min\\left(\\tfrac{1}{2}, \\tfrac{\\varepsilon}{2}\\right)$. Suppose $0 < |x - 1| < \\delta$.",
    "Since $|x - 1| < \\tfrac{1}{2}$, we have $x > \\tfrac{1}{2}$, so $|x| > \\tfrac{1}{2}$ and $\\frac{1}{|x|} < 2$.",
    "Then $\\left|\\frac{1}{x} - 1\\right| = \\frac{|1 - x|}{|x|} < 2|x - 1| < 2\\delta \\le \\varepsilon$.",
    "So for every $\\varepsilon > 0$ there is a $\\delta > 0$ that works, and $\\lim_{x \\to 1} \\frac{1}{x} = 1$.",
    "(ii) Let $M = 1 + |b| + |c| + |d|$, so $M \\ge 1$. For $|x| \\ge M$, $p(x) = x^3 \\left(1 + \\frac{b}{x} + \\frac{c}{x^2} + \\frac{d}{x^3}\\right)$.",
    "As $|x| \\ge 1$, $\\left|\\frac{b}{x} + \\frac{c}{x^2} + \\frac{d}{x^3}\\right| \\le \\frac{|b| + |c| + |d|}{|x|} \\le \\frac{M - 1}{M} < 1$, so the bracket is positive.",
    "So $p(M)$ has the sign of $M^3$ and is positive, and $p(-M)$ has the sign of $-M^3$ and is negative.",
    "A polynomial is continuous, so $p$ is continuous on $[-M, M]$, and by the intermediate value theorem there is an $r$ between $-M$ and $M$ with $p(r) = 0$.",
  ].join("\n"),
  anchors: [
    {
      label: "complete",
      answer: [
        "(i) Let $\\varepsilon > 0$ and take $\\delta = \\min(\\tfrac{1}{2}, \\tfrac{\\varepsilon}{2})$. Suppose $0 < |x - 1| < \\delta$.",
        "Then $|x - 1| < \\tfrac{1}{2}$, so $x > \\tfrac{1}{2}$ and $\\frac{1}{|x|} < 2$.",
        "So $\\left|\\frac{1}{x} - 1\\right| = \\frac{|x - 1|}{|x|} < 2|x - 1| < 2\\delta \\le \\varepsilon$, and the limit is 1.",
        "(ii) Let $M = 1 + |b| + |c| + |d| \\ge 1$. For $|x| \\ge M$, $p(x) = x^3(1 + \\frac{b}{x} + \\frac{c}{x^2} + \\frac{d}{x^3})$, and since $|x| \\ge 1$ the last three terms add to at most $\\frac{|b| + |c| + |d|}{|x|} \\le \\frac{M - 1}{M} < 1$ in size, so the bracket is positive.",
        "So $p(M) > 0$ and $p(-M) < 0$. As a polynomial, $p$ is continuous on $[-M, M]$, so by the intermediate value theorem $p(r) = 0$ for some $r$ between $-M$ and $M$.",
      ].join("\n"),
      scores: { definitions: 2, strategy: 2, justified: 2, conclusion: 2 },
      failsAt: null,
    },
    {
      label: "a δ that depends on x",
      answer: [
        "(i) Given $\\varepsilon > 0$, take $\\delta = \\varepsilon |x|$.",
        "If $0 < |x - 1| < \\delta$, then $\\left|\\frac{1}{x} - 1\\right| = \\frac{|x - 1|}{|x|} < \\frac{\\varepsilon |x|}{|x|} = \\varepsilon$. So the limit is 1.",
        "(ii) For large positive $x$ the $x^3$ term is larger than the others put together, so $p(x) > 0$; for large negative $x$, likewise $p(x) < 0$.",
        "$p$ is a polynomial, so continuous, and by the intermediate value theorem it is 0 somewhere in between.",
      ].join("\n"),
      scores: { definitions: 0, strategy: 1, justified: 1, conclusion: 1 },
      failsAt: 1,
      failure: "quantifier-slip",
    },
    {
      label: "the large values asserted",
      answer: [
        "(i) Let $\\varepsilon > 0$ and $\\delta = \\min(\\tfrac{1}{2}, \\tfrac{\\varepsilon}{2})$. If $0 < |x - 1| < \\delta$, then $x > \\tfrac{1}{2}$, so $\\left|\\frac{1}{x} - 1\\right| = \\frac{|x - 1|}{x} < 2\\delta \\le \\varepsilon$.",
        "So $\\frac{1}{x} \\to 1$ as $x \\to 1$.",
        "(ii) The $x^3$ term outgrows the others, so $p(x) \\to \\infty$ as $x \\to \\infty$ and $p(x) \\to -\\infty$ as $x \\to -\\infty$.",
        "So there are numbers $s < t$ with $p(s) < 0 < p(t)$. $p$ is continuous, being a polynomial, so the intermediate value theorem gives a root between $s$ and $t$.",
      ].join("\n"),
      scores: { definitions: 2, strategy: 2, justified: 1, conclusion: 2 },
      failsAt: null,
    },
    {
      label: "signs guessed at 0 and 1",
      answer: [
        "(i) Take $\\delta = \\min(\\tfrac{1}{2}, \\tfrac{\\varepsilon}{2})$ for a given $\\varepsilon > 0$. When $0 < |x - 1| < \\delta$, $|x| > \\tfrac{1}{2}$, so $\\left|\\frac{1}{x} - 1\\right| = \\frac{|x - 1|}{|x|} < 2\\delta \\le \\varepsilon$.",
        "(ii) $p(0) = d$ and $p(1) = 1 + b + c + d$.",
        "These have opposite signs, so as $p$ is continuous, the intermediate value theorem gives a root between 0 and 1.",
      ].join("\n"),
      scores: { definitions: 2, strategy: 1, justified: 0, conclusion: 1 },
      failsAt: 3,
      failure: "unjustified-step",
    },
  ],
};

const DERIVATIVES: WrittenPart = {
  id: "derivatives",
  title: "Derivatives",
  prompt:
    "(i) Prove from the definition of the derivative that $\\frac{d}{dx} \\frac{1}{x} = -\\frac{1}{x^2}$ for every $x \\ne 0$. (ii) A function $f$ is differentiable everywhere and even: $f(-x) = f(x)$ for every $x$. Prove that $f'$ is odd, $f'(-x) = -f'(x)$, and hence that $f'(0) = 0$. (iii) Find the linear approximation $L(x)$ to $\\sqrt{x}$ at $x = 4$, and use it to estimate $\\sqrt{4.1}$. Then prove that $\\sqrt{x} \\le L(x)$ for every $x \\ge 0$, so that the estimate is never too small.",
  answer: {
    kind: "written",
    genre: "proof",
    rubric: [
      {
        criterion: "definitions",
        guide:
          "(i) starts from the limit of the difference quotient, (f(x + h) − f(x))/h as h → 0, and takes the limit only after the h on the bottom has cancelled, never by putting h = 0 into a quotient that still divides by h. (iii) takes L(x) = g(4) + g′(4)(x − 4) for g(x) = √x.",
        concepts: ["calc.derivative", "calc.linear-approximation"],
      },
      {
        criterion: "justified",
        guide:
          "(i) gets the algebra right: 1/(x + h) − 1/x = −h/(x(x + h)), so the quotient is −1/(x(x + h)), which tends to −1/x² since x ≠ 0. (ii) differentiates both sides of f(−x) = f(x) with the chain rule's factor −1 on the left, −f′(−x) = f′(x), or argues from difference quotients with h replaced by −h. (iii) gets the derivative 1/(2√x), which is 1/4 at 4, L(x) = 2 + (x − 4)/4, and √4.1 ≈ 2.025. Score 1 for one slip among these.",
        concepts: ["calc.derivative", "calc.derivative-rules", "calc.elementary-derivatives", "calc.chain-rule"],
      },
      {
        criterion: "strategy",
        guide:
          "(iii) proves √x ≤ L(x) by an argument that covers every x ≥ 0 at once, such as writing L(x) − √x as (√x − 2)²/4, which is never negative, or a derivative argument on L(x) − √x. Checking a few values, or a picture, is not a proof and scores 0.",
        concepts: ["calc.linear-approximation", "calc.convexity"],
      },
      {
        criterion: "conclusion",
        guide:
          "Concludes each part: the derivative is −1/x² for every x ≠ 0; f′ is odd, so f′(0) = −f′(0) and f′(0) = 0; and the estimate 2.025 is at least √4.1, because L lies on or above √x everywhere.",
        concepts: ["calc.differentiability", "calc.chain-rule", "calc.linear-approximation"],
      },
    ],
  },
  solution: [
    "(i) For $x \\ne 0$ and $h \\ne 0$ small enough that $x + h \\ne 0$, $\\frac{1}{x + h} - \\frac{1}{x} = \\frac{x - (x + h)}{x(x + h)} = \\frac{-h}{x(x + h)}$.",
    "So the difference quotient is $\\frac{1}{h}\\left(\\frac{1}{x + h} - \\frac{1}{x}\\right) = -\\frac{1}{x(x + h)}$.",
    "As $h \\to 0$, $x(x + h) \\to x^2 \\ne 0$, so by the limit laws the quotient tends to $-\\frac{1}{x^2}$. Hence $\\frac{d}{dx}\\frac{1}{x} = -\\frac{1}{x^2}$.",
    "(ii) Differentiate both sides of $f(-x) = f(x)$. By the chain rule the left side has derivative $f'(-x) \\cdot (-1)$, so $-f'(-x) = f'(x)$, that is $f'(-x) = -f'(x)$, and $f'$ is odd.",
    "Putting $x = 0$ gives $f'(0) = -f'(0)$, so $2f'(0) = 0$ and $f'(0) = 0$.",
    "(iii) With $g(x) = \\sqrt{x} = x^{1/2}$, $g'(x) = \\frac{1}{2\\sqrt{x}}$, so $g(4) = 2$ and $g'(4) = \\frac{1}{4}$, and $L(x) = 2 + \\frac{x - 4}{4} = 1 + \\frac{x}{4}$.",
    "So $\\sqrt{4.1} \\approx L(4.1) = 2 + \\frac{0.1}{4} = 2.025$.",
    "For every $x \\ge 0$, $L(x) - \\sqrt{x} = \\frac{x - 4\\sqrt{x} + 4}{4} = \\frac{(\\sqrt{x} - 2)^2}{4} \\ge 0$, since a square is never negative.",
    "So $\\sqrt{x} \\le L(x)$ for every $x \\ge 0$, with equality only at $x = 4$, and the estimate $2.025$ is never below $\\sqrt{4.1}$.",
  ].join("\n"),
  anchors: [
    {
      label: "complete",
      answer: [
        "(i) For $x \\ne 0$ and small $h \\ne 0$, $\\frac{1}{h}\\left(\\frac{1}{x + h} - \\frac{1}{x}\\right) = \\frac{1}{h} \\cdot \\frac{x - (x + h)}{x(x + h)} = -\\frac{1}{x(x + h)}$.",
        "As $h \\to 0$ this tends to $-\\frac{1}{x^2}$, since $x(x + h) \\to x^2 \\ne 0$. So $\\frac{d}{dx}\\frac{1}{x} = -\\frac{1}{x^2}$.",
        "(ii) Differentiating $f(-x) = f(x)$, with the chain rule on the left, gives $-f'(-x) = f'(x)$, so $f'(-x) = -f'(x)$ and $f'$ is odd.",
        "At $x = 0$ this says $f'(0) = -f'(0)$, so $f'(0) = 0$.",
        "(iii) $\\frac{d}{dx}\\sqrt{x} = \\frac{1}{2\\sqrt{x}}$, which is $\\frac{1}{4}$ at 4, so $L(x) = 2 + \\frac{x - 4}{4}$ and $\\sqrt{4.1} \\approx L(4.1) = 2.025$.",
        "For $x \\ge 0$, $L(x) - \\sqrt{x} = 1 + \\frac{x}{4} - \\sqrt{x} = \\frac{(\\sqrt{x} - 2)^2}{4} \\ge 0$, so $\\sqrt{x} \\le L(x)$, and 2.025 is never below $\\sqrt{4.1}$.",
      ].join("\n"),
      scores: { definitions: 2, justified: 2, strategy: 2, conclusion: 2 },
      failsAt: null,
    },
    {
      label: "the chain rule's −1 forgotten",
      answer: [
        "(i) $\\frac{1}{h}\\left(\\frac{1}{x + h} - \\frac{1}{x}\\right) = \\frac{-h}{h\\,x(x + h)} = -\\frac{1}{x(x + h)} \\to -\\frac{1}{x^2}$ as $h \\to 0$, for $x \\ne 0$.",
        "(ii) Differentiating both sides of $f(-x) = f(x)$ gives $f'(-x) = f'(x)$.",
        "So $f'$ is odd, and at 0, $f'(0) = -f'(0)$, so $f'(0) = 0$.",
        "(iii) $L(x) = 2 + \\frac{1}{4}(x - 4)$, since $\\sqrt{4} = 2$ and the slope there is $\\frac{1}{2\\sqrt{4}} = \\frac{1}{4}$. So $\\sqrt{4.1} \\approx 2.025$.",
        "$L(x) - \\sqrt{x} = \\frac{1}{4}(\\sqrt{x} - 2)^2 \\ge 0$ for $x \\ge 0$, so the estimate is never too small.",
      ].join("\n"),
      scores: { definitions: 2, justified: 1, strategy: 2, conclusion: 1 },
      failsAt: 2,
      failure: "unjustified-step",
    },
    {
      label: "checked at a few points",
      answer: [
        "(i) The difference quotient is $\\frac{1}{h}\\left(\\frac{1}{x + h} - \\frac{1}{x}\\right) = -\\frac{1}{x(x + h)}$, which tends to $-\\frac{1}{x^2}$ as $h \\to 0$, for $x \\ne 0$.",
        "(ii) By the chain rule, the derivative of $f(-x)$ is $-f'(-x)$, so $-f'(-x) = f'(x)$: $f'$ is odd. At 0, $f'(0) = -f'(0)$, so $f'(0) = 0$.",
        "(iii) $L(x) = 2 + \\frac{x - 4}{4}$, so $\\sqrt{4.1} \\approx 2.025$.",
        "$L(0) = 1 \\ge 0 = \\sqrt{0}$, $L(1) = 1.25 \\ge 1$, $L(9) = 3.25 \\ge 3$ and $L(16) = 5 \\ge 4$, so $\\sqrt{x} \\le L(x)$ for every $x \\ge 0$.",
      ].join("\n"),
      scores: { definitions: 2, justified: 2, strategy: 0, conclusion: 1 },
      failsAt: 4,
      failure: "quantifier-slip",
    },
    {
      label: "brief, the limit step bare",
      answer: [
        "(i) $\\frac{1}{h}\\left(\\frac{1}{x + h} - \\frac{1}{x}\\right) = -\\frac{1}{x(x + h)} \\to -\\frac{1}{x^2}$.",
        "(ii) The chain rule on $f(-x) = f(x)$ gives $-f'(-x) = f'(x)$, so $f'$ is odd, and $f'(0) = -f'(0)$ forces $f'(0) = 0$.",
        "(iii) $L(x) = 1 + \\frac{x}{4}$, giving $\\sqrt{4.1} \\approx 2.025$, and $L(x) - \\sqrt{x} = \\frac{(\\sqrt{x} - 2)^2}{4} \\ge 0$, so the estimate is never below the root.",
      ].join("\n"),
      scores: { definitions: 2, justified: 1, strategy: 2, conclusion: 2 },
      failsAt: null,
    },
  ],
};

const OPTIMISATION: WrittenPart = {
  id: "optimisation",
  title: "Optimisation and gradient descent",
  prompt:
    "(i) Find the largest and the smallest value of $f(x) = x^3 - 3x$ on the interval $[-2, 3]$, and every point where each is taken, and prove that they are the largest and the smallest. (ii) Gradient descent on $g(x) = (x - 3)^2$ with learning rate $\\eta = 0.1$ starts from $x_0 = 0$ and takes $x_{n+1} = x_n - \\eta\\, g'(x_n)$. Prove that $x_n = 3 - 3(0.8)^n$ for every $n \\ge 0$, and hence that $x_n \\to 3$, where $g$ is least, and that $g(x_n)$ falls at every step.",
  answer: {
    kind: "written",
    genre: "proof",
    rubric: [
      {
        criterion: "strategy",
        guide:
          "(i) uses the closed interval method: f is continuous on a closed interval, so it has a largest and a smallest value, each at an end or at a critical point inside; then compares f at all of them. (ii) proves the formula by induction on n, from the recurrence x_{n+1} = 0.8x_n + 0.6. Score 1 when only one of the two is set up rightly.",
        concepts: ["calc.evt", "calc.extrema", "calc.optimisation", "calc.gradient-descent"],
      },
      {
        criterion: "cases",
        guide:
          "(i) takes every candidate: the critical points −1 and 1, where f′(x) = 3x² − 3 = 0, both inside the interval, and the ends −2 and 3; and notices that the smallest value is taken twice, at −2 and at 1. (ii) proves the case n = 0 as well as the step.",
        concepts: ["calc.extrema"],
      },
      {
        criterion: "justified",
        guide:
          "Gets f′ and the four values right: f(−2) = −2, f(−1) = 2, f(1) = −2 and f(3) = 18. In (ii), gets the recurrence from g′(x) = 2(x − 3), and the step's algebra: 0.8(3 − 3(0.8)^n) + 0.6 = 3 − 3(0.8)^(n+1).",
        concepts: ["calc.derivative-rules", "calc.gradient-descent"],
      },
      {
        criterion: "conclusion",
        guide:
          "States the largest value, 18 at x = 3, and the smallest, −2 at x = −2 and at x = 1; and that x_n → 3 because (0.8)^n → 0, while g(x_n) = 9(0.64)^n falls at every step.",
        concepts: ["calc.extrema", "calc.gradient-descent", "calc.gd-convergence"],
      },
    ],
  },
  solution: [
    "(i) $f$ is a polynomial, so it is continuous on the closed interval $[-2, 3]$ and takes a largest and a smallest value there, each at an end or at a point inside where $f'$ is 0.",
    "$f'(x) = 3x^2 - 3 = 3(x - 1)(x + 1)$, which is 0 at $x = -1$ and $x = 1$, both inside the interval.",
    "$f(-2) = -8 + 6 = -2$, $f(-1) = -1 + 3 = 2$, $f(1) = 1 - 3 = -2$ and $f(3) = 27 - 9 = 18$.",
    "So the largest value is 18, at $x = 3$, and the smallest is $-2$, at both $x = -2$ and $x = 1$.",
    "(ii) $g'(x) = 2(x - 3)$, so $x_{n+1} = x_n - 0.2(x_n - 3) = 0.8x_n + 0.6$.",
    "For $n = 0$, $3 - 3(0.8)^0 = 0 = x_0$. Suppose $x_n = 3 - 3(0.8)^n$. Then $x_{n+1} = 0.8(3 - 3(0.8)^n) + 0.6 = 3 - 3(0.8)^{n+1}$, so by induction the formula holds for every $n \\ge 0$.",
    "As $0 < 0.8 < 1$, $(0.8)^n \\to 0$, so $x_n \\to 3$, where $g$ is least, since $g(x) \\ge 0 = g(3)$.",
    "And $g(x_n) = (3(0.8)^n)^2 = 9(0.64)^n$, which is multiplied by $0.64 < 1$ at each step, so it falls at every step.",
  ].join("\n"),
  anchors: [
    {
      label: "complete",
      answer: [
        "(i) $f$ is continuous on the closed interval $[-2, 3]$, so its largest and smallest values are at the ends or where $f' = 0$.",
        "$f'(x) = 3x^2 - 3 = 0$ at $x = \\pm 1$, both in the interval.",
        "$f(-2) = -2$, $f(-1) = 2$, $f(1) = -2$, $f(3) = 18$.",
        "So the largest value is 18, at $x = 3$, and the smallest is $-2$, at $x = -2$ and at $x = 1$.",
        "(ii) $g'(x) = 2(x - 3)$, so $x_{n+1} = x_n - 0.2(x_n - 3) = 0.8x_n + 0.6$.",
        "At $n = 0$, $3 - 3(0.8)^0 = 0 = x_0$. If $x_n = 3 - 3(0.8)^n$, then $x_{n+1} = 2.4 - 2.4(0.8)^n + 0.6 = 3 - 3(0.8)^{n+1}$. By induction the formula holds for every $n$.",
        "Since $(0.8)^n \\to 0$, $x_n \\to 3$, where $g$ is least; and $g(x_n) = 9(0.64)^n$ falls at every step, as $0.64 < 1$.",
      ].join("\n"),
      scores: { strategy: 2, cases: 2, justified: 2, conclusion: 2 },
      failsAt: null,
    },
    {
      label: "the ends left out",
      answer: [
        "(i) $f'(x) = 3x^2 - 3$, which is 0 at $x = -1$ and $x = 1$.",
        "$f''(x) = 6x$, so $x = -1$ is a maximum, with $f(-1) = 2$, and $x = 1$ a minimum, with $f(1) = -2$.",
        "So on $[-2, 3]$ the largest value is 2 and the smallest is $-2$.",
        "(ii) $x_{n+1} = x_n - 0.1 \\cdot 2(x_n - 3) = 0.8x_n + 0.6$. The formula gives $x_0 = 0$, and if it holds for $n$, then $x_{n+1} = 0.8(3 - 3(0.8)^n) + 0.6 = 3 - 3(0.8)^{n+1}$, so it holds for every $n$.",
        "So $x_n \\to 3$, and $g(x_n) = 9(0.64)^n$ decreases.",
      ].join("\n"),
      scores: { strategy: 1, cases: 0, justified: 2, conclusion: 1 },
      failsAt: 3,
      failure: "missing-case",
    },
    {
      label: "the formula checked, not proved",
      answer: [
        "(i) The extremes on a closed interval are at the ends or at critical points. $f'(x) = 3x^2 - 3 = 0$ at $\\pm 1$.",
        "$f(-2) = -2$, $f(-1) = 2$, $f(1) = -2$ and $f(3) = 18$: largest 18 at $x = 3$, smallest $-2$ at $x = -2$ and $x = 1$.",
        "(ii) $x_1 = 0 - 0.1 \\cdot 2(0 - 3) = 0.6$, $x_2 = 1.08$, $x_3 = 1.464$.",
        "The formula gives $3 - 2.4 = 0.6$, $3 - 1.92 = 1.08$ and $3 - 1.536 = 1.464$, the same, so $x_n = 3 - 3(0.8)^n$ for every $n$.",
        "So $x_n \\to 3$, and $g(x_n)$ falls.",
      ].join("\n"),
      scores: { strategy: 1, cases: 1, justified: 1, conclusion: 1 },
      failsAt: 4,
      failure: "quantifier-slip",
    },
    {
      label: "brief, where the least value is taken unsaid",
      answer: [
        "(i) The candidates are the ends $-2$ and $3$ and the critical points $-1$ and $1$, where $3x^2 - 3 = 0$; $f$ is continuous on the closed interval, so its extremes are among them.",
        "$f$ there is $-2$, $18$, $2$ and $-2$, so the largest value is 18, at 3, and the smallest is $-2$.",
        "(ii) $x_{n+1} = 0.8x_n + 0.6$; the formula holds at $n = 0$, and $0.8(3 - 3(0.8)^n) + 0.6 = 3 - 3(0.8)^{n+1}$ carries it from $n$ to $n + 1$.",
        "So $x_n \\to 3$, the minimum, and $g(x_n) = 9(0.64)^n$ falls each step.",
      ].join("\n"),
      scores: { strategy: 2, cases: 1, justified: 2, conclusion: 1 },
      failsAt: null,
    },
  ],
};

const INTEGRALS: WrittenPart = {
  id: "integrals",
  title: "Integrals and the fundamental theorem",
  prompt:
    "(i) Prove that $1 + \\frac{1}{2} + \\frac{1}{3} + \\cdots + \\frac{1}{n} > \\ln(n + 1)$ for every whole number $n \\ge 1$, by comparing the sum with an integral, and conclude that the sum grows without bound. (ii) Let $F(x) = \\int_0^{x^2} \\sqrt{1 + t^3}\\, dt$. Find $F'(x)$, justifying each step.",
  answer: {
    kind: "written",
    genre: "proof",
    rubric: [
      {
        criterion: "strategy",
        guide:
          "(i) reads the sum as the area of rectangles of width 1 on [1, n + 1], each standing on or above the curve y = 1/x, and compares it with the integral of 1/x there. (ii) writes F as G(x²), where G(u) is the integral from 0 to u, and uses the fundamental theorem for G′ and the chain rule for F′. Score 1 when only one of the two is set up rightly.",
        concepts: ["calc.integral", "calc.ftc", "calc.chain-rule"],
      },
      {
        criterion: "definitions",
        guide:
          "Uses the fundamental theorem as it is stated: the integral from a to b of a continuous function is F(b) − F(a) for any antiderivative F, here ln x, giving ln(n + 1); and the integral from a fixed point to u of a continuous function has derivative the function at u. Never differentiates with respect to t, nor puts x where x² belongs.",
        concepts: ["calc.ftc", "calc.antiderivatives"],
      },
      {
        criterion: "justified",
        guide:
          "(i) says why each rectangle's area exceeds the integral over its interval: 1/x is decreasing, so 1/x ≤ 1/k on [k, k + 1], and on the right half of it 1/x ≤ 1/(k + 1/2), so bounding each half by its largest value puts the integral below 1/k. (ii) notes the integrand √(1 + t³) is continuous for t ≥ −1, which covers every value x² takes, so the fundamental theorem applies. Score 1 when one of these is left unsaid.",
        concepts: ["calc.integral-properties", "calc.monotonic", "calc.ftc"],
      },
      {
        criterion: "conclusion",
        guide:
          "Concludes that the sum exceeds ln(n + 1) for every n ≥ 1, and grows without bound because ln(n + 1) does; and gives F′(x) = 2x√(1 + x⁶).",
        concepts: ["calc.integral", "calc.ftc"],
      },
    ],
  },
  solution: [
    "(i) For $k \\ge 1$, $\\frac{1}{x}$ is decreasing, so $\\frac{1}{x} \\le \\frac{1}{k}$ on $[k, k + \\tfrac{1}{2}]$ and $\\frac{1}{x} \\le \\frac{1}{k + 1/2}$ on $[k + \\tfrac{1}{2}, k + 1]$.",
    "Bounding each half by its largest value, $\\int_k^{k+1} \\frac{1}{x}\\, dx \\le \\frac{1}{2k} + \\frac{1}{2k + 1} < \\frac{1}{k}$: each term of the sum is the area of a rectangle of width 1 that stands above the curve.",
    "Adding over $k = 1, \\ldots, n$ gives $1 + \\frac{1}{2} + \\cdots + \\frac{1}{n} > \\int_1^{n+1} \\frac{1}{x}\\, dx$.",
    "$\\ln x$ is an antiderivative of $\\frac{1}{x}$ for $x > 0$, so by the fundamental theorem $\\int_1^{n+1} \\frac{1}{x}\\, dx = \\ln(n + 1) - \\ln 1 = \\ln(n + 1)$.",
    "Hence the sum is greater than $\\ln(n + 1)$ for every $n \\ge 1$, and as $\\ln(n + 1) \\to \\infty$, the sum grows without bound.",
    "(ii) Let $G(u) = \\int_0^u \\sqrt{1 + t^3}\\, dt$ for $u > -1$, so that $F(x) = G(x^2)$.",
    "$\\sqrt{1 + t^3}$ is continuous for $t \\ge -1$, so by the fundamental theorem $G'(u) = \\sqrt{1 + u^3}$ for every $u > -1$.",
    "By the chain rule, $F'(x) = G'(x^2) \\cdot 2x = 2x\\sqrt{1 + x^6}$.",
  ].join("\n"),
  anchors: [
    {
      label: "complete",
      answer: [
        "(i) For $k \\ge 1$, $\\frac{1}{x}$ is decreasing, so on $[k, k + 1]$ it is at most $\\frac{1}{k}$, and on the right half at most $\\frac{1}{k + 1/2}$. Bounding each half by its largest value, $\\int_k^{k+1} \\frac{dx}{x} \\le \\frac{1}{2k} + \\frac{1}{2k + 1} < \\frac{1}{k}$.",
        "Adding for $k = 1$ to $n$: $1 + \\frac{1}{2} + \\cdots + \\frac{1}{n} > \\int_1^{n+1} \\frac{dx}{x}$.",
        "By the fundamental theorem, with the antiderivative $\\ln x$, $\\int_1^{n+1} \\frac{dx}{x} = \\ln(n + 1) - \\ln 1 = \\ln(n + 1)$.",
        "So the sum exceeds $\\ln(n + 1)$, which tends to infinity, and the sum grows without bound.",
        "(ii) Let $G(u) = \\int_0^u \\sqrt{1 + t^3}\\, dt$ for $u > -1$, so that $F(x) = G(x^2)$. The integrand is continuous for $t \\ge -1$, so $G'(u) = \\sqrt{1 + u^3}$ by the fundamental theorem.",
        "By the chain rule, $F'(x) = G'(x^2) \\cdot 2x = 2x\\sqrt{1 + x^6}$.",
      ].join("\n"),
      scores: { strategy: 2, definitions: 2, justified: 2, conclusion: 2 },
      failsAt: null,
    },
    {
      label: "the chain rule's factor missing",
      answer: [
        "(i) Each term $\\frac{1}{k}$ is the area of a rectangle of width 1 and height $\\frac{1}{k}$ over $[k, k + 1]$, and since $\\frac{1}{x}$ decreases, the curve lies under it there.",
        "So the sum is more than $\\int_1^{n+1} \\frac{dx}{x} = \\ln(n + 1)$, which grows without bound, and so does the sum.",
        "(ii) By the fundamental theorem, the derivative of $\\int_0^{u} \\sqrt{1 + t^3}\\, dt$ is the integrand at the upper limit.",
        "So $F'(x) = \\sqrt{1 + (x^2)^3} = \\sqrt{1 + x^6}$.",
      ].join("\n"),
      scores: { strategy: 1, definitions: 1, justified: 1, conclusion: 1 },
      failsAt: 4,
      failure: "unjustified-step",
    },
    {
      label: "the comparison turned round",
      answer: [
        "(i) On $[k, k + 1]$, $\\frac{1}{x} \\ge \\frac{1}{k + 1}$, so the rectangle of height $\\frac{1}{k + 1}$ lies under the curve.",
        "Adding, $\\frac{1}{2} + \\frac{1}{3} + \\cdots + \\frac{1}{n + 1} < \\int_1^{n+1} \\frac{dx}{x} = \\ln(n + 1)$.",
        "So $1 + \\frac{1}{2} + \\cdots + \\frac{1}{n} > \\ln(n + 1)$, and the sum grows without bound.",
        "(ii) With $G(u) = \\int_0^u \\sqrt{1 + t^3}\\, dt$, $F(x) = G(x^2)$, and the fundamental theorem and the chain rule give $F'(x) = 2x\\sqrt{1 + x^6}$.",
      ].join("\n"),
      scores: { strategy: 1, definitions: 2, justified: 0, conclusion: 1 },
      failsAt: 3,
      failure: "non-sequitur",
    },
    {
      label: "brief, the continuity unchecked",
      answer: [
        "(i) As $\\frac{1}{x} \\le \\frac{1}{k}$ on $[k, k + 1]$, $\\int_k^{k+1} \\frac{dx}{x} < \\frac{1}{k}$; adding, $\\sum_{k=1}^{n} \\frac{1}{k} > \\int_1^{n+1} \\frac{dx}{x} = \\ln(n + 1) \\to \\infty$.",
        "(ii) $F(x) = G(x^2)$ with $G(u) = \\int_0^u \\sqrt{1 + t^3}\\, dt$, so $G'(u) = \\sqrt{1 + u^3}$ and $F'(x) = 2x\\sqrt{1 + x^6}$.",
      ].join("\n"),
      scores: { strategy: 2, definitions: 2, justified: 1, conclusion: 2 },
      failsAt: null,
    },
  ],
};

const MVT_TAYLOR: WrittenPart = {
  id: "mvt-taylor",
  title: "The mean value theorem and Taylor's theorem",
  prompt:
    "(i) Use the mean value theorem to prove that $\\ln(1 + x) < x$ for every $x > -1$ other than $x = 0$. (ii) Use Taylor's theorem to prove that $\\left|\\sin x - \\left(x - \\frac{x^3}{6}\\right)\\right| \\le \\frac{|x|^5}{120}$ for every real $x$, and hence that $\\frac{23}{48}$ is within $\\frac{1}{3840}$ of $\\sin 0.5$. (iii) Find $\\lim_{x \\to 0} \\frac{x - \\sin x}{x^3}$, from (ii) or by l'Hôpital's rule, justifying each step.",
  answer: {
    kind: "written",
    genre: "proof",
    rubric: [
      {
        criterion: "definitions",
        guide:
          "Uses the mean value theorem with its conditions met: the function continuous on a closed interval and with a derivative inside it, giving a c strictly inside where the derivative equals the chord's slope. Uses Taylor's theorem as stated: the remainder after the polynomial of degree n about 0 is f⁽ⁿ⁺¹⁾(c)xⁿ⁺¹/(n + 1)! for some c between 0 and x. If l'Hôpital's rule is used, checks that the quotient is 0/0 before each use.",
        concepts: ["calc.mvt", "calc.taylor-remainder", "calc.lhopital"],
      },
      {
        criterion: "strategy",
        guide:
          "(i) applies the mean value theorem to h(x) = x − ln(1 + x) on the interval between 0 and x. (ii) reads x − x³/6 as the Taylor polynomial of degree 4, since the x⁴ coefficient of sin is 0, so that the remainder carries x⁵ and the fifth derivative. (iii) divides the error of (ii) by x³ and squeezes, or applies l'Hôpital's rule three times. Score 1 when (ii) takes the polynomial as degree 3 and so reaches only |x|⁴/24, which does not give the bound asked.",
        concepts: ["calc.monotonic", "calc.taylor-polynomials", "calc.squeeze"],
      },
      {
        criterion: "cases",
        guide:
          "(i) treats −1 < x < 0 as well as x > 0: the interval is [x, 0] rather than [0, x], and the sign argument changes with it. Saying the negative case is the same, without the argument, scores 1. (ii) covers negative x too, which the |x| in the bound does.",
        concepts: ["calc.mvt", "calc.monotonic"],
      },
      {
        criterion: "justified",
        guide:
          "Gets h′(x) = 1 − 1/(1 + x) = x/(1 + x), which has the sign of x because 1 + x > 0; the derivatives of sin at 0, which run 0, 1, 0, −1, 0, and the fifth derivative, cos, which is at most 1 in size; 0.5 − 0.125/6 = 23/48 and 0.5⁵/120 = 1/3840; and in (iii) the bound x²/120, which tends to 0. Score 1 for one slip or one bare assertion among these.",
        concepts: ["calc.elementary-derivatives", "calc.higher-derivatives", "calc.taylor-remainder"],
      },
      {
        criterion: "conclusion",
        guide:
          "Concludes that ln(1 + x) < x for every x > −1 other than 0; that the bound holds for every real x and puts 23/48 within 1/3840 of sin 0.5; and that the limit is 1/6.",
        concepts: ["calc.mvt", "calc.taylor-remainder", "calc.lhopital"],
      },
    ],
  },
  solution: [
    "(i) Let $h(x) = x - \\ln(1 + x)$ for $x > -1$. Then $h(0) = 0$, and $h'(x) = 1 - \\frac{1}{1 + x} = \\frac{x}{1 + x}$, which has the sign of $x$, as $1 + x > 0$.",
    "For $x > 0$, $h$ is continuous on $[0, x]$ with a derivative inside, so by the mean value theorem $h(x) - h(0) = h'(c)\\,x$ for some $c$ in $(0, x)$. There $h'(c) > 0$ and $x > 0$, so $h(x) > 0$.",
    "For $-1 < x < 0$, the mean value theorem on $[x, 0]$ gives $h(0) - h(x) = h'(c)(0 - x)$ for some $c$ in $(x, 0)$. There $h'(c) < 0$ and $-x > 0$, so $h(0) - h(x) < 0$, and again $h(x) > 0$.",
    "So $\\ln(1 + x) < x$ for every $x > -1$ other than 0.",
    "(ii) The derivatives of $\\sin$ at 0 are $0, 1, 0, -1, 0$ in turn, so the Taylor polynomial of degree 4 about 0 is $T_4(x) = x - \\frac{x^3}{6}$: its $x^4$ coefficient is 0.",
    "By Taylor's theorem with $n = 4$, $\\sin x - T_4(x) = \\frac{\\sin^{(5)}(c)}{5!} x^5 = \\frac{\\cos c}{120} x^5$ for some $c$ between 0 and $x$.",
    "As $|\\cos c| \\le 1$, $\\left|\\sin x - \\left(x - \\frac{x^3}{6}\\right)\\right| \\le \\frac{|x|^5}{120}$ for every real $x$, negative or not.",
    "At $x = 0.5$, $T_4(0.5) = 0.5 - \\frac{0.125}{6} = \\frac{23}{48}$, and the bound is $\\frac{0.5^5}{120} = \\frac{1}{32 \\cdot 120} = \\frac{1}{3840}$.",
    "(iii) For $x \\ne 0$, $\\frac{x - \\sin x}{x^3} = \\frac{1}{6} - \\frac{\\sin x - (x - x^3/6)}{x^3}$, and by (ii) the last fraction is at most $\\frac{x^2}{120}$ in size.",
    "As $\\frac{x^2}{120} \\to 0$, the squeeze theorem gives $\\lim_{x \\to 0} \\frac{x - \\sin x}{x^3} = \\frac{1}{6}$.",
  ].join("\n"),
  anchors: [
    {
      label: "complete",
      answer: [
        "(i) Let $h(x) = x - \\ln(1 + x)$, so $h(0) = 0$ and $h'(x) = \\frac{x}{1 + x}$, which has the sign of $x$ since $1 + x > 0$.",
        "If $x > 0$, the mean value theorem on $[0, x]$ gives $h(x) = h'(c)\\,x$ with $0 < c < x$, so $h(x) > 0$.",
        "If $-1 < x < 0$, on $[x, 0]$ it gives $-h(x) = h'(c)(-x)$ with $x < c < 0$, so $h'(c) < 0$, $-h(x) < 0$ and $h(x) > 0$.",
        "Either way $\\ln(1 + x) < x$.",
        "(ii) $\\sin$ has derivatives $0, 1, 0, -1, 0$ at 0, so $x - \\frac{x^3}{6}$ is $T_4$, and Taylor's theorem gives $\\sin x - T_4(x) = \\frac{\\cos c}{120} x^5$ for some $c$ between 0 and $x$.",
        "Since $|\\cos c| \\le 1$, the error is at most $\\frac{|x|^5}{120}$ for every $x$. At 0.5, $T_4 = \\frac{23}{48}$ and the bound is $\\frac{1}{3840}$.",
        "(iii) $\\frac{x - \\sin x}{x^3} = \\frac{1}{6} - \\frac{\\sin x - T_4(x)}{x^3}$, and the last term is at most $\\frac{x^2}{120}$ in size, which tends to 0. By the squeeze theorem the limit is $\\frac{1}{6}$.",
      ].join("\n"),
      scores: { definitions: 2, strategy: 2, cases: 2, justified: 2, conclusion: 2 },
      failsAt: null,
    },
    {
      label: "only positive x",
      answer: [
        "(i) Let $h(x) = x - \\ln(1 + x)$. Then $h(0) = 0$ and $h'(x) = \\frac{x}{1 + x}$.",
        "For $x > 0$, by the mean value theorem $h(x) - h(0) = h'(c)\\,x$ for some $c$ in $(0, x)$, and $h'(c) > 0$, so $h(x) > 0$.",
        "So $\\ln(1 + x) < x$ for every $x > -1$ other than 0.",
        "(ii) $x - \\frac{x^3}{6}$ is $T_4$ for $\\sin$ at 0, as the $x^4$ term is 0, so the remainder is $\\frac{\\cos c}{120} x^5$, at most $\\frac{|x|^5}{120}$. At 0.5 this is $\\frac{1}{3840}$, about $\\frac{23}{48}$.",
        "(iii) By l'Hôpital's rule three times, each time 0/0: $\\frac{x - \\sin x}{x^3} \\to \\frac{1 - \\cos x}{3x^2} \\to \\frac{\\sin x}{6x} \\to \\frac{\\cos x}{6} \\to \\frac{1}{6}$.",
      ].join("\n"),
      scores: { definitions: 2, strategy: 2, cases: 0, justified: 2, conclusion: 1 },
      failsAt: 3,
      failure: "missing-case",
    },
    {
      label: "the remainder of degree 3",
      answer: [
        "(i) With $h(x) = x - \\ln(1 + x)$, $h'(x) = \\frac{x}{1 + x}$. The mean value theorem on $[0, x]$ for $x > 0$, or on $[x, 0]$ for $-1 < x < 0$, gives $h(x) - h(0) = h'(c)\\,x$ with $c$ between 0 and $x$, and $h'(c)$ has the sign of $x$, so $h(x) > 0$.",
        "(ii) $x - \\frac{x^3}{6}$ is $T_3$ for $\\sin$ at 0, so by Taylor's theorem the remainder is $\\frac{\\sin^{(4)}(c)}{4!} x^4 = \\frac{\\sin c}{24} x^4$.",
        "So the error is at most $\\frac{x^4}{24}$, and so at most $\\frac{|x|^5}{120}$.",
        "At 0.5 the estimate is $\\frac{23}{48}$, within $\\frac{1}{3840}$.",
        "(iii) Dividing by $x^3$, the limit is $\\frac{1}{6}$.",
      ].join("\n"),
      scores: { definitions: 2, strategy: 1, cases: 2, justified: 1, conclusion: 1 },
      failsAt: 3,
      failure: "non-sequitur",
    },
    {
      label: "brief, the derivative's sign bare",
      answer: [
        "(i) $h(x) = x - \\ln(1 + x)$ has $h(0) = 0$ and $h'(x) = \\frac{x}{1 + x}$. For $x > 0$ the mean value theorem on $[0, x]$ gives $h(x) = h'(c)x > 0$; for $-1 < x < 0$, on $[x, 0]$, $h(x) = h'(c)x$ with $h'(c) < 0$ and $x < 0$, so again $h(x) > 0$.",
        "(ii) $x - \\frac{x^3}{6}$ is $T_4$, so $|\\sin x - T_4(x)| = \\frac{|\\cos c|}{120}|x|^5 \\le \\frac{|x|^5}{120}$, which at 0.5 is $\\frac{1}{3840}$, about $\\frac{23}{48}$.",
        "(iii) The quotient is $\\frac{1}{6}$ minus something at most $\\frac{x^2}{120}$ in size, so it tends to $\\frac{1}{6}$.",
      ].join("\n"),
      scores: { definitions: 2, strategy: 2, cases: 2, justified: 1, conclusion: 2 },
      failsAt: null,
    },
  ],
};

const SERIES: WrittenPart = {
  id: "improper-series",
  title: "Improper integrals and series",
  prompt:
    "(i) Prove that $\\int_0^\\infty x e^{-x}\\, dx = 1$. (ii) Use the substitution $u = \\ln x$ to show that $\\int_2^\\infty \\frac{dx}{x (\\ln x)^2} = \\frac{1}{\\ln 2}$, and deduce that $\\sum_{n=2}^\\infty \\frac{1}{n (\\ln n)^2}$ converges. (iii) Find the radius of convergence of $\\sum_{n=1}^\\infty \\frac{n x^n}{2^n}$, and decide whether it converges at $x = 2$ and at $x = -2$.",
  answer: {
    kind: "written",
    genre: "proof",
    rubric: [
      {
        criterion: "definitions",
        guide:
          "Writes each improper integral as the limit of the integral over [a, b] as b → ∞, which converges only if that limit exists. Uses the integral test with its conditions checked: the function positive, continuous and decreasing from 2 on. Reads the radius of convergence as the R with convergence for |x| < R and divergence for |x| > R, which says nothing at |x| = R.",
        concepts: ["calc.improper-integrals", "calc.series-tests", "calc.power-series"],
      },
      {
        criterion: "strategy",
        guide:
          "(i) integrates by parts with u = x and v′ = e⁻ˣ. (ii) substitutes u = ln x, du = dx/x, moving the ends 2 and b to ln 2 and ln b. (iii) applies the ratio test to the sizes of the terms, whose ratio tends to |x|/2. Score 1 when one of the three is set up wrongly.",
        concepts: ["calc.by-parts", "calc.substitution", "calc.series-tests"],
      },
      {
        criterion: "justified",
        guide:
          "Gets ∫₀ᵇ xe⁻ˣ dx = 1 − (b + 1)e⁻ᵇ and says why be⁻ᵇ → 0, by l'Hôpital's rule or because eᵇ outgrows every power; gets ∫₂ᵇ = 1/ln 2 − 1/ln b, which tends to 1/ln 2; says why 1/(x(ln x)²) decreases, as x and ln x both grow and ln x > 0 there; and gets the ratio (n + 1)|x|/(2n) → |x|/2. Score 1 for one slip or one bare assertion among these.",
        concepts: ["calc.by-parts", "calc.lhopital", "calc.limits-at-infinity", "calc.improper-integrals"],
      },
      {
        criterion: "cases",
        guide:
          "(iii) settles both ends, x = 2 and x = −2, which the ratio test leaves open: there the terms are n and (−1)ⁿn, which do not tend to 0, so the series diverges at both. Settling one end only scores 1.",
        concepts: ["calc.power-series", "calc.series-tests"],
      },
      {
        criterion: "conclusion",
        guide:
          "Concludes that the first integral is 1; that the second is 1/ln 2, so the series converges by the integral test; and that the radius is 2, with convergence for |x| < 2 and divergence at both ends.",
        concepts: ["calc.improper-integrals", "calc.series-tests", "calc.power-series"],
      },
    ],
  },
  solution: [
    "(i) For $b > 0$, integrate by parts with $u = x$ and $v' = e^{-x}$, so $u' = 1$ and $v = -e^{-x}$: $\\int_0^b x e^{-x}\\, dx = \\left[-x e^{-x}\\right]_0^b + \\int_0^b e^{-x}\\, dx = -b e^{-b} + 1 - e^{-b}$.",
    "As $b \\to \\infty$, $e^{-b} \\to 0$, and $b e^{-b} = \\frac{b}{e^b} \\to 0$ by l'Hôpital's rule, since $\\frac{1}{e^b} \\to 0$. So the integral converges, and $\\int_0^\\infty x e^{-x}\\, dx = \\lim_{b \\to \\infty} \\left(1 - (b + 1)e^{-b}\\right) = 1$.",
    "(ii) For $b > 2$, put $u = \\ln x$, so $du = \\frac{dx}{x}$, and the ends $2$ and $b$ become $\\ln 2$ and $\\ln b$: $\\int_2^b \\frac{dx}{x (\\ln x)^2} = \\int_{\\ln 2}^{\\ln b} \\frac{du}{u^2} = \\frac{1}{\\ln 2} - \\frac{1}{\\ln b}$.",
    "As $b \\to \\infty$, $\\ln b \\to \\infty$, so the integral converges to $\\frac{1}{\\ln 2}$.",
    "$f(x) = \\frac{1}{x (\\ln x)^2}$ is continuous and positive for $x \\ge 2$, and decreasing, as $x$ and $(\\ln x)^2$ both increase there, $\\ln x$ being positive. So by the integral test, $\\sum_{n=2}^\\infty \\frac{1}{n (\\ln n)^2}$ converges.",
    "(iii) With $a_n = \\frac{n x^n}{2^n}$ and $x \\ne 0$, $\\left|\\frac{a_{n+1}}{a_n}\\right| = \\frac{n + 1}{n} \\cdot \\frac{|x|}{2} \\to \\frac{|x|}{2}$.",
    "By the ratio test the series converges when $\\frac{|x|}{2} < 1$ and diverges when $\\frac{|x|}{2} > 1$, so the radius of convergence is 2.",
    "At $x = 2$ the terms are $n$, and at $x = -2$ they are $(-1)^n n$. Neither tends to 0, so the series diverges at both ends, and it converges exactly for $-2 < x < 2$.",
  ].join("\n"),
  anchors: [
    {
      label: "complete",
      answer: [
        "(i) By parts, with $u = x$ and $v' = e^{-x}$: $\\int_0^b x e^{-x}\\, dx = [-x e^{-x}]_0^b + \\int_0^b e^{-x}\\, dx = 1 - (b + 1)e^{-b}$.",
        "Since $\\frac{b}{e^b} \\to 0$ by l'Hôpital's rule and $e^{-b} \\to 0$, the limit as $b \\to \\infty$ is 1, so $\\int_0^\\infty x e^{-x}\\, dx = 1$.",
        "(ii) With $u = \\ln x$, $du = \\frac{dx}{x}$, $\\int_2^b \\frac{dx}{x(\\ln x)^2} = \\int_{\\ln 2}^{\\ln b} u^{-2}\\, du = \\frac{1}{\\ln 2} - \\frac{1}{\\ln b} \\to \\frac{1}{\\ln 2}$.",
        "$\\frac{1}{x(\\ln x)^2}$ is positive, continuous and decreasing for $x \\ge 2$, since $x$ and $\\ln x > 0$ both increase, so the series converges by the integral test.",
        "(iii) $\\left|\\frac{a_{n+1}}{a_n}\\right| = \\frac{n + 1}{2n}|x| \\to \\frac{|x|}{2}$, so by the ratio test the radius is 2.",
        "At $x = \\pm 2$ the terms are $(\\pm 1)^n n$, whose size $n$ does not tend to 0, so the series diverges at both ends.",
      ].join("\n"),
      scores: { definitions: 2, strategy: 2, justified: 2, cases: 2, conclusion: 2 },
      failsAt: null,
    },
    {
      label: "infinity put in as a number",
      answer: [
        "(i) By parts, $\\int_0^\\infty x e^{-x}\\, dx = [-x e^{-x}]_0^\\infty + \\int_0^\\infty e^{-x}\\, dx = (-\\infty \\cdot 0 - 0) + 1 = 1$.",
        "(ii) $u = \\ln x$ turns it into $\\int_{\\ln 2}^{\\infty} \\frac{du}{u^2} = \\frac{1}{\\ln 2}$, and so the series converges too.",
        "(iii) The ratio of terms tends to $\\frac{x}{2}$, so the radius is 2.",
        "At $x = 2$ the terms are $n$, which grow, so it diverges there.",
      ].join("\n"),
      scores: { definitions: 0, strategy: 2, justified: 0, cases: 1, conclusion: 1 },
      failsAt: 1,
      failure: "unjustified-step",
    },
    {
      label: "an end taken as convergent",
      answer: [
        "(i) $\\int_0^b x e^{-x}\\, dx = 1 - (b + 1)e^{-b}$ by parts, and $(b + 1)e^{-b} \\to 0$ as $e^b$ outgrows $b + 1$, so the integral is 1.",
        "(ii) With $u = \\ln x$ the integral from 2 to $b$ is $\\frac{1}{\\ln 2} - \\frac{1}{\\ln b} \\to \\frac{1}{\\ln 2}$; the function is positive, continuous and decreasing for $x \\ge 2$, so the series converges by the integral test.",
        "(iii) By the ratio test, $\\frac{n + 1}{2n}|x| \\to \\frac{|x|}{2}$, so the radius is 2.",
        "At $x = -2$ the signs alternate, so the series converges there, and at $x = 2$ the terms are $n$, so it diverges.",
      ].join("\n"),
      scores: { definitions: 2, strategy: 2, justified: 2, cases: 1, conclusion: 1 },
      failsAt: 4,
      failure: "non-sequitur",
    },
    {
      label: "brief, the decrease unchecked",
      answer: [
        "(i) By parts, $\\int_0^b x e^{-x}\\, dx = 1 - (b + 1)e^{-b}$, which tends to 1 since the exponential outgrows $b + 1$.",
        "(ii) $u = \\ln x$ gives $\\int_2^b \\frac{dx}{x(\\ln x)^2} = \\frac{1}{\\ln 2} - \\frac{1}{\\ln b} \\to \\frac{1}{\\ln 2}$, so by the integral test the series converges.",
        "(iii) The ratio test gives $\\frac{|x|}{2}$ in the limit, so $R = 2$; at $x = \\pm 2$ the terms have size $n$, which does not tend to 0, so both ends diverge.",
      ].join("\n"),
      scores: { definitions: 1, strategy: 2, justified: 1, cases: 2, conclusion: 2 },
      failsAt: null,
    },
  ],
};

/**
 * Mini-capstone for Single-variable calculus: six proofs that gather the
 * module's ideas, each graded against its own rubric: a limit from ε and δ
 * and a root every cubic has, derivatives from first principles and the
 * chain rule with a tangent line that never falls below its curve, a
 * largest value and gradient descent solved exactly, an inequality from the
 * mean value theorem and an error bound from Taylor's theorem, the harmonic
 * sum compared with an integral, and improper integrals and series settled
 * by parts, by substitution and by the tests for convergence.
 */
export const mathematics2: CapstoneSpec = {
  id: "mathematics-2",
  kind: "mini",
  title: "Limits, derivatives and integrals, proved",
  module: "mathematics-2",
  closes: [
    "calc.limits",
    "calc.limits-at-infinity",
    "calc.squeeze",
    "calc.epsilon-delta",
    "calc.continuity",
    "calc.ivt",
    "calc.evt",
    "calc.derivative",
    "calc.differentiability",
    "calc.higher-derivatives",
    "calc.derivative-rules",
    "calc.product-quotient",
    "calc.elementary-derivatives",
    "calc.chain-rule",
    "calc.implicit",
    "calc.mvt",
    "calc.monotonic",
    "calc.lhopital",
    "calc.extrema",
    "calc.convexity",
    "calc.optimisation",
    "calc.linear-approximation",
    "calc.newton",
    "calc.taylor-polynomials",
    "calc.taylor-remainder",
    "calc.gradient-descent",
    "calc.gd-convergence",
    "calc.integral",
    "calc.integral-properties",
    "calc.numerical-integration",
    "calc.ftc",
    "calc.antiderivatives",
    "calc.substitution",
    "calc.by-parts",
    "calc.improper-integrals",
    "calc.series-tests",
    "calc.power-series",
  ],
  minutes: 150,
  dek: "A limit proved from ε and δ and a root that every cubic must have, a derivative from first principles and a tangent line that never falls below its curve, a largest value found and gradient descent solved exactly, a logarithm bounded by the mean value theorem and a sine by Taylor's theorem, the harmonic sum outgrowing a logarithm, and improper integrals and series settled.",
  brief: [
    "This mini-capstone closes the Single-variable calculus module. It asks you to do at length, and unaided, what the module's lessons taught one piece at a time: prove a limit from the ε–δ definition and a root from the intermediate value theorem, differentiate from first principles and with the chain rule, bound a function by its linear approximation, find a function's extremes on a closed interval and follow gradient descent to a minimum, prove an inequality with the mean value theorem and bound an error with Taylor's theorem, compare a sum with an integral through the fundamental theorem of calculus, and settle improper integrals and series by parts, by substitution and by the tests for convergence.",
    "There are six parts:",
    [
      "1. **Limits and continuity.** A limit proved from the ε–δ definition, and a real root that every cubic has, by the intermediate value theorem.",
      "2. **Derivatives.** A derivative from first principles, what the chain rule says about the derivative of an even function, and a linear approximation that never falls below its curve.",
      "3. **Optimisation and gradient descent.** The largest and smallest values on a closed interval, and gradient descent's steps found exactly by induction.",
      "4. **The mean value theorem and Taylor's theorem.** A logarithm that never rises above its tangent, a sine approximated by a cubic with a bound on the error, and a limit that the bound settles.",
      "5. **Integrals and the fundamental theorem.** The harmonic sum compared with the integral of 1/x, and the derivative of an integral whose upper limit moves.",
      "6. **Improper integrals and series.** An improper integral by parts, another by substitution that settles a series by the integral test, and a power series's radius of convergence with both its ends.",
    ].join("\n"),
    "Set aside about two and a half hours. Your answers save as you write, so you can leave and come back. Write each proof in full sentences, with a reason for every step that is not routine.",
    "**How it is graded.** Each part is graded against the rubric shown with it, each criterion 0, 1 or 2. To pass, every criterion needs at least 1, no step may fail, and the total must reach 75 per cent. Grading takes a few minutes, and you can leave the page meanwhile.",
    "**If it does not pass yet.** You see what fell short, and can submit twice more. After three tries it opens again three days later. The ideas behind a low mark come back in your reviews.",
    "**Help.** The tutor gives hints only, never answers.",
  ].join("\n\n"),
  parts: [LIMITS, DERIVATIVES, OPTIMISATION, MVT_TAYLOR, INTEGRALS, SERIES],
};

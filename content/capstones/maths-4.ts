import type { CapstoneSpec } from "./types";

/**
 * Mini-capstone for Functions and graphs: four proofs that gather
 * the module's ideas, written unaided and graded against a rubric.
 */
export const maths4: CapstoneSpec = {
  id: "maths-4",
  kind: "mini",
  title: "Functions and their graphs, proved",
  module: "maths-4",
  closes: [
    "fn.function",
    "fn.graph",
    "fn.gradient",
    "fn.line-equation",
    "fn.roots",
    "fn.vertex",
    "fn.composition",
    "fn.inverse",
    "fn.translation",
    "fn.reflection",
  ],
  minutes: 90,
  dek: "Two taxi fares that meet once, a parabola's roots and lowest point, a composite undone in reverse, and a parabola moved and turned over, each proved in your own hand from start to finish.",
  brief: [
    "This mini-capstone closes the Functions and graphs module. It asks you to do at length, and unaided, what the module's lessons taught one piece at a time: find a straight line from two of its points and prove what its gradient means, find a quadratic's roots and its lowest point and prove there are no others, build a composite and its inverse and prove the inverse works, and follow a graph through a translation and a reflection.",
    "There are four parts:",
    [
      "1. **Two taxi fares.** A fare found from two journeys, what its gradient means, and the one distance where two fares agree.",
      "2. **A parabola's roots and vertex.** Its roots by factorising, its least value by completing the square, and its line of symmetry.",
      "3. **Undoing a composite.** Two composites that differ, and an inverse that undoes them in reverse order.",
      "4. **A parabola moved and turned over.** A rule built from moves, its greatest value, and where it meets the x-axis.",
    ].join("\n"),
    "Set aside about an hour and a half. It need not be one sitting: your answers save as you write, so you can leave and come back.",
    "**How it is graded.** When you submit, each part is graded against the rubric shown with it. Every criterion scores 0, 1 or 2. To pass, every criterion must score at least 1, no line of reasoning may fail, and the total must reach 75 per cent. Grading takes a few minutes and runs on its own, so you can leave the page while it happens.",
    "**If it does not pass yet.** You see what fell short, part by part, and you can revise and submit again, up to two times. Criteria that scored low send their ideas back into review either way, so Learn helps you make them solid.",
    "**Help.** The tutor gives hints only. It can point you to the idea that matters or suggest an approach, and it never writes any part for you.",
  ].join("\n\n"),
  parts: [
    {
      id: "fares",
      title: "Two taxi fares",
      prompt:
        "A taxi's fare, in rupees, is a straight-line function of the distance $d$ in kilometres: a 3 km ride costs ₹86 and an 8 km ride costs ₹186. Find the fare function $F(d) = md + c$, and say what $m$ and $c$ mean for a rider. Prove that, at any distance, one more kilometre adds the same amount to the fare. A second company charges $G(d) = 15d + 50$. Prove that there is exactly one distance at which the two fares are equal, and find it.",
      answer: {
        kind: "written",
        genre: "proof",
        rubric: [
          {
            criterion: "strategy",
            guide:
              "Finds the gradient from the two rides, $m = \\frac{186 - 86}{8 - 3} = 20$, then $c$ from either ride, $c = 86 - 60 = 26$, and checks with the other; then sets $F(d) = G(d)$ to find where the fares agree. Guessing $F$ and checking it against one ride only scores 0.",
            concepts: ["fn.gradient", "fn.line-equation"],
          },
          {
            criterion: "justified",
            guide:
              "Shows $F(d + 1) - F(d) = 20(d + 1) + 26 - (20d + 26) = 20$ for every $d$, not for a few distances; and solves $20d + 26 = 15d + 50$ to $5d = 24$, saying why there is only one solution (every solution satisfies $5d = 24$, and $5 \\neq 0$, or the gradients differ). Checking the extra kilometre at one or two distances scores 0 for that step.",
            concepts: ["fn.function", "alg.linear-equations"],
          },
          {
            criterion: "conclusion",
            guide:
              "States $F(d) = 20d + 26$, with $m = 20$ the rupees for each kilometre and $c = 26$ the fixed charge before any distance; that each extra kilometre always adds ₹20; and that the fares agree at exactly one distance, $d = 4.8$ km, where both are ₹122.",
            concepts: ["fn.graph"],
          },
        ],
      },
      solution: [
        "The gradient is $m = \\frac{186 - 86}{8 - 3} = \\frac{100}{5} = 20$.",
        "Then $86 = 20 \\times 3 + c$ gives $c = 26$, and the other ride agrees: $20 \\times 8 + 26 = 186$. So $F(d) = 20d + 26$.",
        "For a rider, $m = 20$ is the charge in rupees for each kilometre, and $c = 26$ is the fixed charge, the fare before any distance at all.",
        "For any distance $d$, $F(d + 1) - F(d) = 20(d + 1) + 26 - (20d + 26) = 20$, so one more kilometre always adds ₹20.",
        "The fares are equal exactly when $20d + 26 = 15d + 50$, that is, when $5d = 24$.",
        "Since $5 \\neq 0$, this has exactly one solution, $d = 4.8$; there both fares are $20 \\times 4.8 + 26 = 122$ rupees, and $15 \\times 4.8 + 50 = 122$ agrees.",
        "So the fares are equal at exactly one distance, 4.8 km.",
      ].join("\n"),
      alternatives: [
        "Write the two rides as simultaneous equations, $3m + c = 86$ and $8m + c = 186$, and take the first from the second to eliminate $c$: $5m = 100$.",
      ],
      anchors: [
        {
          label: "complete",
          answer: [
            "$m = (186 - 86) \\div (8 - 3) = 20$, and $86 = 60 + c$ gives $c = 26$; check: $160 + 26 = 186$. So $F(d) = 20d + 26$.",
            "$m$ is ₹20 a kilometre and $c$ is a fixed ₹26 charge.",
            "$F(d + 1) - F(d) = 20d + 20 + 26 - 20d - 26 = 20$ for every $d$.",
            "$F(d) = G(d)$ means $20d + 26 = 15d + 50$, so $5d = 24$.",
            "As $5 \\neq 0$ there is just one solution, $d = 4.8$ km, where both fares are ₹122.",
          ].join("\n"),
          scores: { strategy: 2, justified: 2, conclusion: 2 },
          failsAt: null,
        },
        {
          label: "uniqueness asserted without a reason",
          answer: [
            "$3m + c = 86$ and $8m + c = 186$, so $5m = 100$, $m = 20$ and $c = 26$: $F(d) = 20d + 26$.",
            "$m$ is the rate per kilometre and $c$ the starting charge.",
            "$F(d + 1) - F(d) = 20(d + 1) + 26 - (20d + 26) = 20$, whatever $d$ is.",
            "$20d + 26 = 15d + 50$ gives $d = 4.8$ km, where both fares are ₹122, and that is the only such distance.",
          ].join("\n"),
          scores: { strategy: 2, justified: 1, conclusion: 2 },
          failsAt: null,
        },
        {
          label: "the extra kilometre by examples",
          answer: [
            "$m = 20$ and $c = 26$, so $F(d) = 20d + 26$: ₹20 a kilometre and ₹26 to start.",
            "$F(4) - F(3) = 106 - 86 = 20$ and $F(9) - F(8) = 206 - 186 = 20$, so one more kilometre always adds ₹20.",
            "$20d + 26 = 15d + 50$, so $d = 4.8$, the only distance.",
          ].join("\n"),
          scores: { strategy: 2, justified: 0, conclusion: 1 },
          failsAt: 2,
          failure: "quantifier-slip",
        },
        {
          label: "gradient upside down",
          answer: [
            "$m = (8 - 3) \\div (186 - 86) = 0.05$, so $F(d) = 0.05d + 85.85$.",
            "One more kilometre adds ₹0.05.",
            "$0.05d + 85.85 = 15d + 50$ gives one distance, about 2.4 km.",
          ].join("\n"),
          scores: { strategy: 1, justified: 0, conclusion: 0 },
          failsAt: 1,
          failure: "unjustified-step",
        },
      ],
    },
    {
      id: "parabola",
      title: "A parabola's roots and vertex",
      prompt:
        "Let $f(x) = x^2 - 8x + 12$. Prove that the roots of $f$ are exactly 2 and 6. Complete the square, and prove that the least value of $f$ is $-4$, reached at $x = 4$ and nowhere else. Then prove that the graph of $f$ is symmetrical about the line $x = 4$: that $f(4 + t) = f(4 - t)$ for every number $t$.",
      answer: {
        kind: "written",
        genre: "proof",
        rubric: [
          {
            criterion: "strategy",
            guide:
              "Factorises $f(x) = (x - 2)(x - 6)$ for the roots, completes the square as $(x - 4)^2 - 4$ for the least value, and uses that form, or direct substitution, for the symmetry.",
            concepts: ["fn.roots", "fn.vertex"],
          },
          {
            criterion: "justified",
            guide:
              "Checks the factorisation and the completed square by expanding; names the reason a product is 0 only when a factor is; and gives $(x - 4)^2 \\geq 0$, equal to 0 only when $x = 4$, as the reason for the least value. Asserting the least value from a sketch, or from a table of values, scores 0.",
            concepts: ["alg.expand", "fn.vertex"],
          },
          {
            criterion: "cases",
            guide:
              "Shows both directions for the roots (every root is 2 or 6, and both are roots) and for the least value (it is never below $-4$, and it is $-4$ at 4 alone), and the symmetry for every $t$, not one or two.",
            concepts: ["fn.roots"],
          },
          {
            criterion: "conclusion",
            guide:
              "States all three results: the roots are exactly 2 and 6; the least value is $-4$, at $x = 4$ only; and $f(4 + t) = f(4 - t)$ for every $t$.",
          },
        ],
      },
      solution: [
        "Expanding, $(x - 2)(x - 6) = x^2 - 6x - 2x + 12 = x^2 - 8x + 12$, so $f(x) = (x - 2)(x - 6)$.",
        "A product is 0 only when a factor is, so $f(x) = 0$ exactly when $x = 2$ or $x = 6$; and both make a factor 0, so both are roots. The roots are exactly 2 and 6.",
        "Since $(x - 4)^2 = x^2 - 8x + 16$, we have $f(x) = (x - 4)^2 - 4$.",
        "A square is never negative, so $f(x) \\geq -4$ for every $x$, and $f(4) = 0 - 4 = -4$.",
        "$f(x) = -4$ exactly when $(x - 4)^2 = 0$, which means $x - 4 = 0$, so $x = 4$ and nowhere else.",
        "For any $t$, $f(4 + t) = t^2 - 4$ and $f(4 - t) = (-t)^2 - 4 = t^2 - 4$, so $f(4 + t) = f(4 - t)$.",
        "So the graph of $f$ is symmetrical about the line $x = 4$.",
      ].join("\n"),
      alternatives: ["For the symmetry, put $4 + t$ and $4 - t$ straight into $x^2 - 8x + 12$: both give $t^2 - 4$."],
      anchors: [
        {
          label: "complete",
          answer: [
            "$f(x) = (x - 2)(x - 6)$, which expands back to $x^2 - 8x + 12$.",
            "A product is 0 only if a factor is, so the roots can only be 2 and 6, and both are roots.",
            "$f(x) = (x - 4)^2 - 4$, as $(x - 4)^2 = x^2 - 8x + 16$.",
            "$(x - 4)^2 \\geq 0$, so $f(x) \\geq -4$, with equality only when $x - 4 = 0$, at $x = 4$.",
            "$f(4 + t) = t^2 - 4 = (-t)^2 - 4 = f(4 - t)$ for every $t$, so the graph is symmetrical about $x = 4$.",
          ].join("\n"),
          scores: { strategy: 2, justified: 2, cases: 2, conclusion: 2 },
          failsAt: null,
        },
        {
          label: "no checks by expanding",
          answer: [
            "$f(x) = (x - 2)(x - 6) = 0$ gives $x = 2$ or $x = 6$, and both work.",
            "$f(x) = (x - 4)^2 - 4 \\geq -4$, since a square is at least 0, with $-4$ only at $x = 4$.",
            "$f(4 + t) = t^2 - 4$ and $f(4 - t) = t^2 - 4$, so they are equal for all $t$.",
          ].join("\n"),
          scores: { strategy: 2, justified: 1, cases: 2, conclusion: 2 },
          failsAt: null,
        },
        {
          label: "the least value from a table",
          answer: [
            "$f(x) = (x - 2)(x - 6)$, so the roots are 2 and 6.",
            "$f(3) = -3$, $f(4) = -4$, $f(5) = -3$, so the least value is $-4$ at $x = 4$.",
            "$f(3) = f(5)$ and $f(2) = f(6)$, so the graph is symmetrical about $x = 4$.",
          ].join("\n"),
          scores: { strategy: 1, justified: 0, cases: 0, conclusion: 1 },
          failsAt: 2,
          failure: "quantifier-slip",
        },
        {
          label: "wrong completed square",
          answer: [
            "The roots are 2 and 6, since $(x - 2)(x - 6) = x^2 - 8x + 12$ and a product is 0 only if a factor is.",
            "$f(x) = (x - 4)^2 + 12$, so the least value is 12, at $x = 4$.",
            "$f(4 + t) = t^2 + 12 = f(4 - t)$.",
          ].join("\n"),
          scores: { strategy: 2, justified: 0, cases: 1, conclusion: 0 },
          failsAt: 2,
          failure: "unjustified-step",
        },
      ],
    },
    {
      id: "undo",
      title: "Undoing a composite",
      prompt:
        "Let $f(x) = 2x + 3$ and $g(x) = 5x - 1$, and let $h(x) = f(g(x))$. Write $h(x)$ and $g(f(x))$ as simply as you can, and show that they are different functions. Find $h^{-1}(x)$, and prove that it is the inverse of $h$: that $h^{-1}(h(x)) = x$ and $h(h^{-1}(x)) = x$ for every number $x$. Then find $f^{-1}$ and $g^{-1}$, and prove that $h^{-1}(x) = g^{-1}(f^{-1}(x))$ for every $x$.",
      answer: {
        kind: "written",
        genre: "proof",
        rubric: [
          {
            criterion: "strategy",
            guide:
              "Builds each composite by putting the inside function, in a bracket, in place of $x$ in the outside one; finds each inverse by making $x$ the subject of $y = \\ldots$; and compares $h^{-1}$ with $g^{-1}(f^{-1}(x))$ by working the second out as one rule.",
            concepts: ["fn.composition", "fn.inverse"],
          },
          {
            criterion: "justified",
            guide:
              "Gets $h(x) = 10x + 1$ and $g(f(x)) = 10x + 14$, and shows they differ at some $x$ (or everywhere, as $1 \\neq 14$); gets $h^{-1}(x) = \\frac{x - 1}{10}$, $f^{-1}(x) = \\frac{x - 3}{2}$, $g^{-1}(x) = \\frac{x + 1}{5}$; and simplifies each composite of these correctly to $x$ or to $\\frac{x - 1}{10}$.",
            concepts: ["alg.rearrange", "alg.expand"],
          },
          {
            criterion: "cases",
            guide:
              "Checks both $h^{-1}(h(x)) = x$ and $h(h^{-1}(x)) = x$, for every $x$, not one direction or one number.",
            concepts: ["fn.inverse"],
          },
          {
            criterion: "conclusion",
            guide:
              "States that the two composites differ, that $h^{-1}(x) = \\frac{x - 1}{10}$ is the inverse of $h$, and that it equals $g^{-1}(f^{-1}(x))$: undoing $f$ first and $g$ last.",
          },
        ],
      },
      solution: [
        "$h(x) = f(g(x)) = 2(5x - 1) + 3 = 10x + 1$, and $g(f(x)) = 5(2x + 3) - 1 = 10x + 14$.",
        "These differ for every $x$, since $10x + 1 \\neq 10x + 14$; for example $h(0) = 1$ but $g(f(0)) = 14$.",
        "Writing $y = 10x + 1$ and making $x$ the subject gives $x = \\frac{y - 1}{10}$, so $h^{-1}(x) = \\frac{x - 1}{10}$.",
        "For every $x$, $h^{-1}(h(x)) = \\frac{(10x + 1) - 1}{10} = x$, and $h(h^{-1}(x)) = 10 \\cdot \\frac{x - 1}{10} + 1 = x$.",
        "Likewise $f^{-1}(x) = \\frac{x - 3}{2}$ and $g^{-1}(x) = \\frac{x + 1}{5}$.",
        "Then $g^{-1}(f^{-1}(x)) = \\frac{1}{5}\\left(\\frac{x - 3}{2} + 1\\right) = \\frac{1}{5} \\cdot \\frac{x - 1}{2} = \\frac{x - 1}{10} = h^{-1}(x)$ for every $x$.",
        "So $h^{-1}$ undoes $h$, and it is $f$ undone first and $g$ last.",
      ].join("\n"),
      anchors: [
        {
          label: "complete",
          answer: [
            "$h(x) = 2(5x - 1) + 3 = 10x + 1$ and $g(f(x)) = 5(2x + 3) - 1 = 10x + 14$; at $x = 0$ they give 1 and 14, so they differ.",
            "$y = 10x + 1$ gives $x = \\frac{y - 1}{10}$, so $h^{-1}(x) = \\frac{x - 1}{10}$.",
            "$h^{-1}(h(x)) = \\frac{10x + 1 - 1}{10} = x$ and $h(h^{-1}(x)) = (x - 1) + 1 = x$ for all $x$.",
            "$f^{-1}(x) = \\frac{x - 3}{2}$ and $g^{-1}(x) = \\frac{x + 1}{5}$.",
            "$g^{-1}(f^{-1}(x)) = \\frac{\\frac{x - 3}{2} + 1}{5} = \\frac{x - 1}{10} = h^{-1}(x)$.",
          ].join("\n"),
          scores: { strategy: 2, justified: 2, cases: 2, conclusion: 2 },
          failsAt: null,
        },
        {
          label: "inverses stated without working",
          answer: [
            "$h(x) = 2(5x - 1) + 3 = 10x + 1$ and $g(f(x)) = 5(2x + 3) - 1 = 10x + 14$: different, as $1 \\neq 14$.",
            "$h^{-1}(x) = \\frac{x - 1}{10}$.",
            "$h^{-1}(h(x)) = \\frac{10x + 1 - 1}{10} = x$ and $h(h^{-1}(x)) = 10 \\cdot \\frac{x - 1}{10} + 1 = x$.",
            "$f^{-1}(x) = \\frac{x - 3}{2}$ and $g^{-1}(x) = \\frac{x + 1}{5}$.",
            "$g^{-1}(f^{-1}(x)) = \\frac{\\frac{x - 3}{2} + 1}{5} = \\frac{x - 1}{10} = h^{-1}(x)$, so $h^{-1} = g^{-1} \\circ f^{-1}$.",
          ].join("\n"),
          scores: { strategy: 2, justified: 1, cases: 2, conclusion: 2 },
          failsAt: null,
        },
        {
          label: "inverses in the wrong order",
          answer: [
            "$h(x) = 10x + 1$ and $g(f(x)) = 10x + 14$, which differ.",
            "$h^{-1}(x) = \\frac{x - 1}{10}$, and $h^{-1}(h(x)) = x$.",
            "$f^{-1}(g^{-1}(x)) = \\frac{\\frac{x + 1}{5} - 3}{2} = \\frac{x - 14}{10}$, which is $h^{-1}(x)$.",
          ].join("\n"),
          scores: { strategy: 1, justified: 0, cases: 1, conclusion: 0 },
          failsAt: 3,
          failure: "non-sequitur",
        },
        {
          label: "numbers only",
          answer: [
            "$h(1) = f(4) = 11$ and $g(f(1)) = g(5) = 24$, so they differ.",
            "$h^{-1}(11) = 1$, so $h^{-1}(x) = \\frac{x - 1}{10}$ works.",
            "$g^{-1}(f^{-1}(11)) = g^{-1}(4) = 1$, the same.",
          ].join("\n"),
          scores: { strategy: 1, justified: 0, cases: 0, conclusion: 1 },
          failsAt: 2,
          failure: "quantifier-slip",
        },
      ],
    },
    {
      id: "moves",
      title: "A parabola moved and turned over",
      prompt:
        "The graph of $y = x^2$ is moved 3 to the right, then reflected in the x-axis, then moved 4 up, giving the graph of $y = p(x)$. Write $p(x)$, and expand it. Prove that the greatest value of $p$ is 4, reached at $x = 3$ and nowhere else. Then find where the graph of $p$ crosses the x-axis, and prove that the two crossings are the same distance either side of $x = 3$.",
      answer: {
        kind: "written",
        genre: "proof",
        rubric: [
          {
            criterion: "strategy",
            guide:
              "Builds the rule a move at a time: $(x - 3)^2$ for the move right, $-(x - 3)^2$ for the reflection, $-(x - 3)^2 + 4$ for the move up; uses that form for the greatest value, and solves $p(x) = 0$ for the crossings.",
            concepts: ["fn.translation", "fn.reflection"],
          },
          {
            criterion: "justified",
            guide:
              "Expands correctly to $-x^2 + 6x - 5$; gives $-(x - 3)^2 \\leq 0$, equal to 0 only at $x = 3$, as the reason for the greatest value; and solves $(x - 3)^2 = 4$, or factorises $-(x - 1)(x - 5)$, to get the crossings 1 and 5, each 2 from 3. Moving the graph 3 to the left, as $(x + 3)^2$, scores 0.",
            concepts: ["fn.vertex", "fn.roots", "alg.expand"],
          },
          {
            criterion: "conclusion",
            guide:
              "States $p(x) = -(x - 3)^2 + 4 = -x^2 + 6x - 5$; that the greatest value is 4, at $x = 3$ only; and that the graph crosses the x-axis at 1 and 5, each 2 from $x = 3$.",
          },
        ],
      },
      solution: [
        "Moving $y = x^2$ 3 to the right gives $y = (x - 3)^2$; reflecting in the x-axis gives $y = -(x - 3)^2$; moving 4 up gives $p(x) = -(x - 3)^2 + 4$.",
        "Expanding, $p(x) = -(x^2 - 6x + 9) + 4 = -x^2 + 6x - 5$.",
        "A square is never negative, so $-(x - 3)^2 \\leq 0$ and $p(x) \\leq 4$ for every $x$.",
        "$p(x) = 4$ exactly when $(x - 3)^2 = 0$, that is, when $x = 3$; so the greatest value is 4, at $x = 3$ and nowhere else.",
        "$p(x) = 0$ exactly when $(x - 3)^2 = 4$, that is, when $x - 3 = 2$ or $x - 3 = -2$: at $x = 5$ and $x = 1$.",
        "These are $3 + 2$ and $3 - 2$, the same distance, 2, either side of $x = 3$.",
      ].join("\n"),
      alternatives: [
        "Factorise $-x^2 + 6x - 5 = -(x - 1)(x - 5)$, which is 0 only when a factor is: at $x = 1$ and $x = 5$.",
      ],
      anchors: [
        {
          label: "complete",
          answer: [
            "Right 3: $(x - 3)^2$. Reflect: $-(x - 3)^2$. Up 4: $p(x) = -(x - 3)^2 + 4 = -x^2 + 6x - 5$.",
            "$(x - 3)^2 \\geq 0$, so $p(x) \\leq 4$, with equality only when $x - 3 = 0$, at $x = 3$.",
            "$p(x) = 0$ when $(x - 3)^2 = 4$, so $x - 3 = \\pm 2$: $x = 1$ or $x = 5$.",
            "1 and 5 are each 2 from 3, so the crossings are symmetrical about $x = 3$.",
          ].join("\n"),
          scores: { strategy: 2, justified: 2, conclusion: 2 },
          failsAt: null,
        },
        {
          label: "the greatest value asserted from the vertex",
          answer: [
            "$p(x) = -(x - 3)^2 + 4 = -x^2 + 6x - 5$.",
            "The vertex is $(3, 4)$ and the parabola opens downwards, so 4 is the greatest value, at $x = 3$ alone, since the square is only 0 there.",
            "$-x^2 + 6x - 5 = -(x - 1)(x - 5)$, so it crosses at 1 and 5, each 2 from 3.",
          ].join("\n"),
          scores: { strategy: 2, justified: 1, conclusion: 2 },
          failsAt: null,
        },
        {
          label: "moved the wrong way",
          answer: [
            "$p(x) = -(x + 3)^2 + 4 = -x^2 - 6x - 5$.",
            "The greatest value is 4, at $x = -3$.",
            "It crosses at $-1$ and $-5$, each 2 from $-3$.",
          ].join("\n"),
          scores: { strategy: 1, justified: 0, conclusion: 0 },
          failsAt: 1,
          failure: "unjustified-step",
        },
        {
          label: "reflection left out",
          answer: [
            "$p(x) = (x - 3)^2 + 4 = x^2 - 6x + 13$.",
            "Its least value is 4 at $x = 3$, so the greatest value is 4.",
            "$(x - 3)^2 + 4 = 0$ has no solution, so it does not cross the x-axis.",
          ].join("\n"),
          scores: { strategy: 1, justified: 0, conclusion: 0 },
          failsAt: 1,
          failure: "unjustified-step",
        },
      ],
    },
  ],
};

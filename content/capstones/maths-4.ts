import type { CapstoneSpec } from "./types";

/**
 * Mini-capstone for Functions and graphs: six proofs that gather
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
    "fn.perpendicular",
    "fn.roots",
    "fn.quadratic-formula",
    "fn.discriminant",
    "fn.vertex",
    "fn.polynomials",
    "fn.factor-theorem",
    "fn.composition",
    "fn.inverse",
    "fn.translation",
    "fn.reflection",
  ],
  minutes: 130,
  dek: "Two taxi fares that meet once, a rectangle found from gradients, a parabola's roots and lowest point, a cubic taken apart, a composite undone in reverse, and a parabola moved and turned over, each proved in your own hand from start to finish.",
  brief: [
    "This mini-capstone closes the Functions and graphs module. It asks you to do at length, and unaided, what the module's lessons taught one piece at a time: find a straight line from two of its points and prove what its gradient means, find right angles from gradients, find a quadratic's roots and its lowest point and prove there are no others, take a cubic apart with the factor theorem and the quadratic formula, build a composite and its inverse and prove the inverse works, and follow a graph through a translation and a reflection.",
    "There are six parts:",
    [
      "1. **Two taxi fares.** A fare found from two journeys, what its gradient means, and the one distance where two fares agree.",
      "2. **A rectangle from gradients.** A right angle shown by gradients, two lines through given points, where they meet, and four right angles.",
      "3. **A parabola's roots and vertex.** Its roots by factorising, its least value by completing the square, and its line of symmetry.",
      "4. **A cubic taken apart.** A factor found by the factor theorem, a quadratic left over, its discriminant and its roots by the formula, and the ends of the graph.",
      "5. **Undoing a composite.** Two composites that differ, and an inverse that undoes them in reverse order.",
      "6. **A parabola moved and turned over.** A rule built from moves, its greatest value, and where it meets the x-axis.",
    ].join("\n"),
    "Set aside about two hours and ten minutes. Your answers save as you write, so you can leave and come back.",
    "**How it is graded.** Each part is graded against the rubric shown with it, each criterion 0, 1 or 2. To pass, every criterion needs at least 1, no step may fail, and the total must reach 75 per cent. Grading takes a few minutes, and you can leave the page meanwhile.",
    "**If it does not pass yet.** You see what fell short, and can submit twice more. After three tries it opens again three days later. The ideas behind a low mark come back in your reviews.",
    "**Help.** The tutor gives hints only, never answers.",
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
      id: "corners",
      title: "A rectangle from gradients",
      prompt:
        "The points $A(-1, 1)$, $B(3, 3)$ and $C(1, 7)$ are three corners of a quadrilateral $ABCD$. Prove that the angle at $B$ is a right angle. The line through $C$ parallel to $AB$ and the line through $A$ perpendicular to $AB$ meet at $D$. Find the equations of both lines and the point $D$, and prove that $ABCD$ is a rectangle: that all four of its corners are right angles.",
      answer: {
        kind: "written",
        genre: "proof",
        rubric: [
          {
            criterion: "strategy",
            guide:
              "Tests the angle at $B$ with the gradients of $AB$ and $BC$; finds each line from its gradient and a point on it; finds $D$ by setting the two rules equal; and tests the corners of $ABCD$ with the gradients of its four sides.",
            concepts: ["fn.perpendicular", "fn.line-equation"],
          },
          {
            criterion: "justified",
            guide:
              "Works each gradient out as rise over run with the points in the same order, $AB = \\frac{1}{2}$ and $BC = -2$; gives the perpendicular gradient as $-1 \\div \\frac{1}{2} = -2$; finds each $c$ from its point; solves for $D = (-3, 5)$ and checks it on both lines; and names the rule that lines are perpendicular exactly when their gradients multiply to $-1$. Reading $D$ off a sketch scores 0.",
            concepts: ["fn.gradient", "fn.perpendicular", "alg.linear-equations"],
          },
          {
            criterion: "cases",
            guide:
              "Shows all four corners of $ABCD$ are right angles: each tested, or one tested with the reason the others follow, that opposite sides share a gradient, so every corner meets a side of gradient $\\frac{1}{2}$ and one of gradient $-2$.",
            concepts: ["fn.perpendicular"],
          },
          {
            criterion: "conclusion",
            guide:
              "States that the angle at $B$ is right, the lines $y = \\frac{1}{2}x + \\frac{13}{2}$ and $y = -2x - 1$, the point $D = (-3, 5)$, and that $ABCD$ is a rectangle.",
          },
        ],
      },
      solution: [
        "The gradient of $AB$ is $\\frac{3 - 1}{3 - (-1)} = \\frac{1}{2}$, and of $BC$ is $\\frac{7 - 3}{1 - 3} = -2$.",
        "Lines are perpendicular exactly when their gradients multiply to $-1$, and $\\frac{1}{2} \\times (-2) = -1$, so the angle at $B$ is a right angle.",
        "The line through $C$ parallel to $AB$ has gradient $\\frac{1}{2}$, and $7 = \\frac{1}{2} \\times 1 + c$ gives $c = \\frac{13}{2}$: it is $y = \\frac{1}{2}x + \\frac{13}{2}$.",
        "The line through $A$ perpendicular to $AB$ has gradient $-1 \\div \\frac{1}{2} = -2$, and $1 = -2 \\times (-1) + c$ gives $c = -1$: it is $y = -2x - 1$.",
        "Where they meet, $\\frac{1}{2}x + \\frac{13}{2} = -2x - 1$, so $x + 13 = -4x - 2$, $5x = -15$ and $x = -3$. Then $y = -2 \\times (-3) - 1 = 5$, and $\\frac{1}{2} \\times (-3) + \\frac{13}{2} = 5$ agrees, so $D = (-3, 5)$.",
        "The sides $CD$ and $DA$ have gradients $\\frac{5 - 7}{-3 - 1} = \\frac{1}{2}$ and $\\frac{1 - 5}{-1 - (-3)} = -2$.",
        "So at each of the four corners one side has gradient $\\frac{1}{2}$ and the other $-2$, whose product is $-1$: every corner is a right angle, and $ABCD$ is a rectangle.",
      ].join("\n"),
      alternatives: [
        "Clear the fractions first: the line through $C$ is $x - 2y + 13 = 0$, and putting $y = -2x - 1$ into it gives $5x + 15 = 0$.",
      ],
      anchors: [
        {
          label: "complete",
          answer: [
            "$AB$ has gradient $\\frac{2}{4} = \\frac{1}{2}$ and $BC$ has $\\frac{4}{-2} = -2$; their product is $-1$, so they are perpendicular and the angle at $B$ is right.",
            "Through $C$ with gradient $\\frac{1}{2}$: $7 = \\frac{1}{2} + c$, so $y = \\frac{1}{2}x + \\frac{13}{2}$.",
            "Through $A$ with gradient $-1 \\div \\frac{1}{2} = -2$: $1 = 2 + c$, so $y = -2x - 1$.",
            "$\\frac{1}{2}x + \\frac{13}{2} = -2x - 1$ gives $x = -3$, $y = 5$, which is on both lines: $D = (-3, 5)$.",
            "$CD$ has gradient $\\frac{-2}{-4} = \\frac{1}{2}$ and $DA$ has $\\frac{-4}{2} = -2$, so every corner meets gradients $\\frac{1}{2}$ and $-2$, product $-1$.",
            "All four corners are right angles, so $ABCD$ is a rectangle.",
          ].join("\n"),
          scores: { strategy: 2, justified: 2, cases: 2, conclusion: 2 },
          failsAt: null,
        },
        {
          label: "perpendicular gradient and D unchecked",
          answer: [
            "$AB$ has gradient $\\frac{1}{2}$ and $BC$ has $-2$, and $\\frac{1}{2} \\times (-2) = -1$, so the angle at $B$ is a right angle.",
            "The line through $C$ is $y = \\frac{1}{2}x + \\frac{13}{2}$, and the line through $A$ has gradient $-2$, so it is $y = -2x - 1$.",
            "Setting them equal, $5x = -15$, so $D = (-3, 5)$.",
            "$CD$ has gradient $\\frac{1}{2}$ and $DA$ has $-2$, so each corner has gradients multiplying to $-1$, and $ABCD$ is a rectangle.",
          ].join("\n"),
          scores: { strategy: 2, justified: 1, cases: 2, conclusion: 2 },
          failsAt: null,
        },
        {
          label: "D read off a sketch",
          answer: [
            "$AB$ has gradient $\\frac{1}{2}$ and $BC$ has $-2$, so the angle at $B$ is a right angle.",
            "Drawing the two lines on squared paper, they cross at $D = (-3, 5)$.",
            "So $ABCD$ is a rectangle.",
          ].join("\n"),
          scores: { strategy: 1, justified: 0, cases: 0, conclusion: 1 },
          failsAt: 2,
          failure: "unjustified-step",
        },
        {
          label: "perpendicular taken as upside down",
          answer: [
            "$AB$ has gradient $\\frac{1}{2}$ and $BC$ has $-2$, so the angle at $B$ is right.",
            "The line through $C$ is $y = \\frac{1}{2}x + \\frac{13}{2}$. A line perpendicular to $AB$ has gradient 2, so the line through $A$ is $y = 2x + 3$.",
            "They meet where $\\frac{1}{2}x + \\frac{13}{2} = 2x + 3$, at $x = \\frac{7}{3}$, so $D = (\\frac{7}{3}, \\frac{23}{3})$, and $ABCD$ is a rectangle.",
          ].join("\n"),
          scores: { strategy: 2, justified: 0, cases: 0, conclusion: 0 },
          failsAt: 2,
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
      id: "cubic",
      title: "A cubic taken apart",
      prompt:
        "Let $p(x) = x^3 - 4x^2 + 2x + 1$. Prove that $x - 1$ is a factor of $p$, and write $p(x) = (x - 1)\\,q(x)$ with $q$ a quadratic. Use the discriminant of $q$ to prove that $p$ has exactly three different roots, and find them exactly with the quadratic formula. Then say which way the graph of $p$ heads at each end, and why.",
      answer: {
        kind: "written",
        genre: "proof",
        rubric: [
          {
            criterion: "strategy",
            guide:
              "Shows $p(1) = 0$ and uses the factor theorem; finds $q$ by matching numbers or by dividing; works out the discriminant of $q$ and its roots by the formula; and reads the ends of the graph from the leading term.",
            concepts: ["fn.factor-theorem", "fn.quadratic-formula", "fn.discriminant", "fn.polynomials"],
          },
          {
            criterion: "justified",
            guide:
              "Checks $q(x) = x^2 - 3x - 1$ by expanding; gives the discriminant $9 + 4 = 13 > 0$ as the reason $q$ has two different roots; shows neither of them is 1; and gives the reason for the ends, that far from 0 the term $x^3$ outweighs the rest. Saying a cubic always has three roots scores 0.",
            concepts: ["fn.discriminant", "fn.polynomials", "alg.expand"],
          },
          {
            criterion: "cases",
            guide:
              "Covers both directions for the roots: every root of $p$ is 1 or a root of $q$, as a product is 0 only when a factor is, and each of the three is a root; and describes both ends of the graph.",
            concepts: ["fn.roots", "fn.factor-theorem"],
          },
          {
            criterion: "conclusion",
            guide:
              "States $p(x) = (x - 1)(x^2 - 3x - 1)$; that the roots are exactly $1$, $\\frac{3 + \\sqrt{13}}{2}$ and $\\frac{3 - \\sqrt{13}}{2}$; and that the graph falls to the left and rises to the right.",
          },
        ],
      },
      solution: [
        "$p(1) = 1 - 4 + 2 + 1 = 0$, so by the factor theorem $x - 1$ is a factor: $p(x) = (x - 1)(x^2 + sx + t)$ for some numbers $s$ and $t$.",
        "Expanding, $(x - 1)(x^2 + sx + t) = x^3 + (s - 1)x^2 + (t - s)x - t$. Matching $p$ gives $t = -1$ and $s = -3$, and $t - s = 2$ agrees. So $q(x) = x^2 - 3x - 1$.",
        "A product is 0 only when a factor is, so $p(x) = 0$ exactly when $x = 1$ or $q(x) = 0$.",
        "The discriminant of $q$ is $(-3)^2 - 4 \\times 1 \\times (-1) = 13 > 0$, so $q$ has two different roots, which the formula gives as $\\frac{3 \\pm \\sqrt{13}}{2}$.",
        "Neither is 1, since $\\frac{3 \\pm \\sqrt{13}}{2} = 1$ would need $\\pm\\sqrt{13} = -1$, and $\\sqrt{13} > 3$. So $p$ has exactly three different roots: $1$, $\\frac{3 + \\sqrt{13}}{2}$ and $\\frac{3 - \\sqrt{13}}{2}$.",
        "$p$ has degree 3 and leading coefficient 1, and far from 0 the term $x^3$ outweighs the others together, so the graph falls at its left end and rises at its right end.",
      ].join("\n"),
      alternatives: [
        "Find $q$ by long division of $p$ by $x - 1$; any way of finding it is fine once it is checked by expanding.",
      ],
      anchors: [
        {
          label: "complete",
          answer: [
            "$p(1) = 0$, so $x - 1$ is a factor by the factor theorem, and $p(x) = (x - 1)(x^2 - 3x - 1)$, which expands back to $p$.",
            "$p(x) = 0$ exactly when $x = 1$ or $x^2 - 3x - 1 = 0$, as a product is 0 only when a factor is.",
            "The discriminant of $x^2 - 3x - 1$ is $9 + 4 = 13 > 0$, so it has two different roots, $\\frac{3 \\pm \\sqrt{13}}{2}$.",
            "Neither is 1, as that would need $\\pm\\sqrt{13} = -1$. So the roots of $p$ are exactly $1$, $\\frac{3 + \\sqrt{13}}{2}$ and $\\frac{3 - \\sqrt{13}}{2}$.",
            "Degree 3 with leading coefficient 1: $x^3$ outweighs the rest far from 0, so the graph falls to the left and rises to the right.",
          ].join("\n"),
          scores: { strategy: 2, justified: 2, cases: 2, conclusion: 2 },
          failsAt: null,
        },
        {
          label: "quotient and distinctness not checked",
          answer: [
            "$p(1) = 0$, so by the factor theorem $p(x) = (x - 1)(x^2 - 3x - 1)$.",
            "So the roots of $p$ are 1 and the roots of $x^2 - 3x - 1$, since a product is 0 only when a factor is.",
            "Its discriminant is 13, which is positive, so the formula gives two roots, $\\frac{3 \\pm \\sqrt{13}}{2}$, and $p$ has three roots.",
            "The leading term $x^3$ wins far from 0, so the graph falls on the left and rises on the right.",
          ].join("\n"),
          scores: { strategy: 2, justified: 1, cases: 2, conclusion: 2 },
          failsAt: null,
        },
        {
          label: "wrong quadratic factor",
          answer: [
            "$p(1) = 0$, so $p(x) = (x - 1)(x^2 - 3x + 1)$.",
            "The discriminant of $x^2 - 3x + 1$ is $9 - 4 = 5 > 0$, so its roots are $\\frac{3 \\pm \\sqrt{5}}{2}$.",
            "So the roots of $p$ are $1$ and $\\frac{3 \\pm \\sqrt{5}}{2}$, and its graph falls to the left and rises to the right.",
          ].join("\n"),
          scores: { strategy: 2, justified: 0, cases: 1, conclusion: 0 },
          failsAt: 1,
          failure: "unjustified-step",
        },
        {
          label: "three roots from the degree",
          answer: [
            "$p$ is a cubic, so it has three roots.",
            "One is 1, since $p(1) = 0$, and the other two are the roots of $x^2 - 3x - 1$, which are $\\frac{3 \\pm \\sqrt{13}}{2}$.",
            "The graph goes down on the left and up on the right.",
          ].join("\n"),
          scores: { strategy: 1, justified: 0, cases: 1, conclusion: 1 },
          failsAt: 1,
          failure: "non-sequitur",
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

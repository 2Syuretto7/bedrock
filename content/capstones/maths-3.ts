import type { CapstoneSpec } from "./types";

/**
 * Mini-capstone for Algebra: five proofs that gather the module's
 * ideas, written unaided and graded against a rubric.
 */
export const maths3: CapstoneSpec = {
  id: "maths-3",
  kind: "mini",
  title: "Letters for numbers, proved",
  module: "maths-3",
  closes: [
    "alg.expressions",
    "alg.like-terms",
    "alg.expand",
    "alg.factorise",
    "alg.linear-equations",
    "alg.forming-equations",
    "alg.rearrange",
    "alg.algebraic-fractions",
    "alg.inequalities",
    "alg.interval-notation",
    "alg.absolute-inequalities",
    "alg.substitution",
    "alg.elimination",
  ],
  minutes: 110,
  dek: "Odd squares, a shopping bill, the lens formula, the numbers within a distance and a pair of lines that meet once or everywhere, each proved in your own hand from start to finish.",
  brief: [
    "This mini-capstone closes the Algebra module. It asks you to do at length, and unaided, what the module's lessons taught one piece at a time: write a claim about every number with letters and prove it by expanding and factorising, form an equation from words and show its answer is the only one, turn a formula with fractions in it round and say what must be true of it, solve an inequality with an absolute value and write its answer as an interval, and solve a pair of equations whose answer depends on a number you are not given.",
    "There are five parts:",
    [
      "1. **Odd squares.** Why the gap between the squares of two odd numbers in a row is always a multiple of 8.",
      "2. **Pens and notebooks.** An equation formed from a bill, its only solution, and a bill that cannot happen.",
      "3. **The lens formula.** A formula made to give $v$, and an inequality it forces.",
      "4. **Within a distance.** An inequality with an absolute value, its solutions as an interval, and a bound on a fraction they give.",
      "5. **Where two lines meet.** A pair of equations with exactly one solution, or infinitely many.",
    ].join("\n"),
    "Set aside about two hours. Your answers save as you write, so you can leave and come back.",
    "**How it is graded.** Each part is graded against the rubric shown with it, each criterion 0, 1 or 2. To pass, every criterion needs at least 1, no step may fail, and the total must reach 75 per cent. Grading takes a few minutes, and you can leave the page meanwhile.",
    "**If it does not pass yet.** You see what fell short, and can submit twice more. After three tries it opens again three days later. The ideas behind a low mark come back in your reviews.",
    "**Help.** The tutor gives hints only, never answers.",
  ].join("\n\n"),
  parts: [
    {
      id: "odd-squares",
      title: "Odd squares",
      prompt:
        "Prove that the difference between the squares of two consecutive odd numbers is always a multiple of $8$. Then show that no whole number larger than $8$ divides every such difference.",
      answer: {
        kind: "written",
        genre: "proof",
        rubric: [
          {
            criterion: "definitions",
            guide:
              "Writes the two odd numbers in terms of one whole number, such as $2n - 1$ and $2n + 1$, or $2n + 1$ and $2n + 3$, and uses a multiple of $8$ as $8$ times a whole number. Two unrelated letters for the two numbers, or examples in place of letters, scores 0.",
            concepts: ["alg.expressions"],
          },
          {
            criterion: "justified",
            guide:
              "Reaches $8n$, or $8(n + 1)$, correctly: by the difference of two squares, or by expanding both squares and collecting like terms. An expansion with a slip in it, such as $(2n + 3)^2 = 4n^2 + 9$, scores 0.",
            concepts: ["alg.expand", "alg.factorise", "alg.like-terms"],
          },
          {
            criterion: "conclusion",
            guide:
              "States that the difference is always a multiple of $8$, and settles the second claim with one difference equal to $8$, such as $3^2 - 1^2 = 8$: a number that divides every difference divides $8$. Leaving the second claim out scores 0.",
          },
        ],
      },
      solution: [
        "Two consecutive odd numbers differ by $2$, so they can be written $2n - 1$ and $2n + 1$ for a whole number $n \\geq 1$.",
        "By the difference of two squares, $(2n + 1)^2 - (2n - 1)^2 = \\big((2n + 1) - (2n - 1)\\big)\\big((2n + 1) + (2n - 1)\\big)$.",
        "The first bracket is $2$ and the second is $4n$, so the difference is $8n$.",
        "Since $n$ is a whole number, $8n$ is a multiple of $8$.",
        "For $n = 1$ the numbers are $1$ and $3$, and $3^2 - 1^2 = 8$. A number that divides every such difference divides $8$, so none larger than $8$ does.",
      ].join("\n"),
      alternatives: ["Expand both squares: $(4n^2 + 4n + 1) - (4n^2 - 4n + 1) = 8n$, collecting like terms."],
      anchors: [
        {
          label: "complete",
          answer: [
            "Two consecutive odd numbers are $2n + 1$ and $2n + 3$ for some whole number $n$.",
            "$(2n + 3)^2 - (2n + 1)^2 = 4n^2 + 12n + 9 - (4n^2 + 4n + 1) = 8n + 8$.",
            "$8n + 8 = 8(n + 1)$ and $n + 1$ is a whole number, so the difference is a multiple of $8$.",
            "With $n = 0$ the numbers are $1$ and $3$, and $9 - 1 = 8$, so a number dividing every difference divides $8$ and is at most $8$.",
          ].join("\n"),
          scores: { definitions: 2, justified: 2, conclusion: 2 },
          failsAt: null,
        },
        {
          label: "the first claim only",
          answer: [
            "Write the numbers as $2n - 1$ and $2n + 1$, with $n$ whole.",
            "By the difference of two squares, $(2n + 1)^2 - (2n - 1)^2 = 2 \\times 4n = 8n$.",
            "So the difference is always a multiple of $8$.",
          ].join("\n"),
          scores: { definitions: 2, justified: 2, conclusion: 0 },
          failsAt: null,
        },
        {
          label: "a few examples",
          answer:
            "$3^2 - 1^2 = 8$, $5^2 - 3^2 = 16$ and $7^2 - 5^2 = 24$.\nThey are all multiples of $8$, so the difference always is.",
          scores: { definitions: 0, justified: 0, conclusion: 1 },
          failsAt: 2,
          failure: "quantifier-slip",
        },
        {
          label: "squares a sum term by term",
          answer:
            "Let the numbers be $2n + 1$ and $2n + 3$.\n$(2n + 3)^2 - (2n + 1)^2 = 4n^2 + 9 - 4n^2 - 1 = 8$.\nSo the difference is always $8$, a multiple of $8$.",
          scores: { definitions: 2, justified: 0, conclusion: 1 },
          failsAt: 2,
          failure: "non-sequitur",
        },
      ],
    },
    {
      id: "pens",
      title: "Pens and notebooks",
      prompt:
        "Pens cost ₹12 each and notebooks ₹30 each. Meera buys $5$ more pens than notebooks and spends ₹312. Form an equation, solve it, and prove that there is only one number of notebooks she could have bought. Then prove that no purchase of the same kind, $5$ more pens than notebooks, costs exactly ₹300.",
      answer: {
        kind: "written",
        genre: "proof",
        rubric: [
          {
            criterion: "strategy",
            guide:
              "Uses one letter for the number of notebooks, writes the pens as that number plus $5$, and forms the cost as $30n + 12(n + 5)$, with the bracket expanded correctly to $42n + 60$. Two unrelated letters, or trying numbers until one fits, scores 0.",
            concepts: ["alg.forming-equations", "alg.expand"],
          },
          {
            criterion: "justified",
            guide:
              "Solves $42n + 60 = 312$ by doing the same to both sides, says why $n = 6$ is the only solution (any solution must pass through the same steps, or each step can be undone), and checks that $6$ notebooks and $11$ pens cost $312$. For ₹300, finds $n = \\frac{40}{7}$ and says why that rules it out: a number of notebooks is a whole number. Finding $n = 6$ with no word on why it is the only one scores 1.",
            concepts: ["alg.linear-equations"],
          },
          {
            criterion: "conclusion",
            guide:
              "States both results: $6$ notebooks and $11$ pens is the only possibility, and no such purchase costs exactly ₹300.",
          },
        ],
      },
      solution: [
        "Let $n$ be the number of notebooks, a whole number; then Meera buys $n + 5$ pens.",
        "The cost in rupees is $30n + 12(n + 5) = 30n + 12n + 60 = 42n + 60$.",
        "So $42n + 60 = 312$. Taking $60$ from both sides gives $42n = 252$, and dividing both sides by $42$ gives $n = 6$.",
        "Every solution of the equation passes through these steps, so every solution has $n = 6$: there is only one. And $n = 6$ works: $6$ notebooks and $11$ pens cost $180 + 132 = 312$.",
        "For ₹300, the same steps give $42n = 240$, so $n = \\frac{240}{42} = \\frac{40}{7}$.",
        "$\\frac{40}{7}$ is not a whole number, since $7$ does not divide $40$, and a number of notebooks is whole, so no such purchase costs exactly ₹300.",
      ].join("\n"),
      anchors: [
        {
          label: "complete",
          answer: [
            "Let $n$ be the number of notebooks, so she buys $n + 5$ pens.",
            "The cost is $30n + 12(n + 5) = 42n + 60$.",
            "$42n + 60 = 312$, so $42n = 252$ and $n = 6$, taking $60$ from both sides and then dividing both by $42$.",
            "Any solution must reach $n = 6$ by these steps, so it is the only one; and $6$ notebooks and $11$ pens cost $180 + 132 = 312$.",
            "For ₹300, the same steps give $42n = 240$, so $n = \\frac{40}{7}$, which is not a whole number.",
            "A number of notebooks must be whole, so ₹300 is impossible.",
          ].join("\n"),
          scores: { strategy: 2, justified: 2, conclusion: 2 },
          failsAt: null,
        },
        {
          label: "trial and error",
          answer:
            "Try $5$ notebooks: $150 + 120 = 270$. Try $6$: $180 + 132 = 312$.\nSo she bought $6$ notebooks and $11$ pens.\n₹300 did not come up in my tries, so it is impossible.",
          scores: { strategy: 0, justified: 0, conclusion: 1 },
          failsAt: 3,
          failure: "quantifier-slip",
        },
        {
          label: "drops the bracket",
          answer:
            "Let $n$ be the notebooks; the pens are $n + 5$.\n$30n + 12n + 5 = 312$.\nSo $42n = 307$ and $n = \\frac{307}{42}$, which is not whole, so no number of notebooks works.",
          scores: { strategy: 1, justified: 0, conclusion: 0 },
          failsAt: 2,
          failure: "unjustified-step",
        },
      ],
    },
    {
      id: "lens",
      title: "The lens formula",
      prompt:
        "For a thin lens, the distance $u$ of an object from the lens, the distance $v$ of its image and the focal length $f$ are positive numbers with $\\frac{1}{u} + \\frac{1}{v} = \\frac{1}{f}$. Prove that $v = \\frac{fu}{u - f}$, and that the object must be further from the lens than its focal length: $u > f$.",
      answer: {
        kind: "written",
        genre: "proof",
        rubric: [
          {
            criterion: "strategy",
            guide:
              "Makes $v$ the subject: either isolates $\\frac{1}{v}$ and writes $\\frac{1}{f} - \\frac{1}{u}$ over the common denominator $fu$, or clears the fractions by multiplying through by $fuv$ and gathers the $v$ terms to reach $v(u - f) = fu$. Either route earns full marks.",
            concepts: ["alg.rearrange", "alg.algebraic-fractions", "num.fraction-add"],
          },
          {
            criterion: "justified",
            guide:
              "Each step does the same to both sides, and the fraction work is right. The inequality comes from $u$, $v$ and $f$ being positive, and each multiplication or division of an inequality is by a number whose sign is known: a positive number keeps the direction. Dividing by $u - f$ without first knowing it is not zero scores 1.",
            concepts: ["alg.inequalities", "alg.rearrange", "alg.factorise"],
          },
          {
            criterion: "conclusion",
            guide: "States both results: $v = \\frac{fu}{u - f}$, and $u > f$.",
          },
        ],
      },
      solution: [
        "Take $\\frac{1}{u}$ from both sides: $\\frac{1}{v} = \\frac{1}{f} - \\frac{1}{u} = \\frac{u - f}{fu}$, over the common denominator $fu$.",
        "Since $v > 0$, $\\frac{1}{v} > 0$, so $\\frac{u - f}{fu} > 0$.",
        "Multiplying both sides by $fu$, which is positive because $f$ and $u$ are, keeps the direction of the inequality: $u - f > 0$, so $u > f$.",
        "In particular $u - f \\neq 0$, so $\\frac{1}{v}$ and $\\frac{u - f}{fu}$ are equal numbers that are not zero, and turning both upside down keeps them equal: $v = \\frac{fu}{u - f}$.",
      ].join("\n"),
      alternatives: [
        "Multiply through by $fuv$ to get $fv + fu = uv$, so $v(u - f) = fu$. Since $fu > 0$ and $v > 0$, dividing by $v$ gives $u - f > 0$; then divide by $u - f$.",
      ],
      anchors: [
        {
          label: "complete",
          answer: [
            "Multiply both sides by $fuv$, which is not zero: $fv + fu = uv$.",
            "Gather the $v$ terms: $uv - fv = fu$, so $v(u - f) = fu$.",
            "$f$ and $u$ are positive, so $fu > 0$, and so $v(u - f) > 0$.",
            "Dividing by $v$, which is positive, keeps the direction: $u - f > 0$, so $u > f$.",
            "Now $u - f \\neq 0$, so dividing by it gives $v = \\frac{fu}{u - f}$.",
          ].join("\n"),
          scores: { strategy: 2, justified: 2, conclusion: 2 },
          failsAt: null,
        },
        {
          label: "turns it over first",
          answer: [
            "$\\frac{1}{v} = \\frac{1}{f} - \\frac{1}{u} = \\frac{u - f}{fu}$.",
            "So $v = \\frac{fu}{u - f}$.",
            "$v$ is positive and $fu$ is positive, so $u - f$ must be positive: $u > f$.",
          ].join("\n"),
          scores: { strategy: 2, justified: 1, conclusion: 2 },
          failsAt: null,
        },
        {
          label: "subtracts fractions wrongly",
          answer:
            "$\\frac{1}{v} = \\frac{1}{f} - \\frac{1}{u}$.\n$\\frac{1}{f} - \\frac{1}{u} = \\frac{1}{f - u}$.\nSo $v = f - u$, and since $v > 0$, $f > u$.",
          scores: { strategy: 1, justified: 0, conclusion: 0 },
          failsAt: 2,
          failure: "non-sequitur",
        },
        {
          label: "one example",
          answer:
            "Take $f = 10$ and $u = 30$: $\\frac{1}{v} = \\frac{1}{10} - \\frac{1}{30} = \\frac{1}{15}$, so $v = 15$, and $\\frac{10 \\times 30}{30 - 10} = 15$.\nSo the formula holds, and $u > f$ always.",
          scores: { strategy: 0, justified: 0, conclusion: 1 },
          failsAt: 2,
          failure: "quantifier-slip",
        },
      ],
    },
    {
      id: "distance",
      title: "Within a distance",
      prompt:
        "Let $S$ be the set of numbers $x$ with $|2x - 5| \\leq 3$. Write $S$ in interval notation, and prove that it is exactly that interval. Then prove that every $x$ in $S$ has $\\frac{1}{x + 1} \\geq \\frac{1}{5}$.",
      answer: {
        kind: "written",
        genre: "proof",
        rubric: [
          {
            criterion: "strategy",
            guide:
              "Removes the bars: $|2x - 5| \\leq 3$ exactly when $-3 \\leq 2x - 5 \\leq 3$, by the distance reading or by the two cases for the sign of $2x - 5$. Then bounds $x + 1$ on $S$ and takes reciprocals.",
            concepts: ["alg.absolute-inequalities"],
          },
          {
            criterion: "justified",
            guide:
              "Each move on the inequality adds a number to every part or divides every part by a positive number, so keeps its direction, and the steps run both ways, so $S$ is exactly the interval. For the second claim, $2 \\leq x + 1 \\leq 5$ makes $x + 1$ positive, and the reciprocal step is given a reason: dividing $x + 1 \\leq 5$ by the positive number $5(x + 1)$, or that larger positive numbers have smaller reciprocals.",
            concepts: ["alg.inequalities", "alg.algebraic-fractions"],
          },
          {
            criterion: "definitions",
            guide:
              "Writes $S$ as $[1, 4]$, with square brackets because both ends satisfy the inequality: $|2 - 5| = |8 - 5| = 3$. Round brackets, or a set that leaves out an end, scores 0.",
            concepts: ["alg.interval-notation"],
          },
          {
            criterion: "conclusion",
            guide: "States both results: $S = [1, 4]$, and $\\frac{1}{x + 1} \\geq \\frac{1}{5}$ for every $x$ in $S$.",
          },
        ],
      },
      solution: [
        "For $b \\geq 0$, $|y| \\leq b$ exactly when $-b \\leq y \\leq b$: $y$ is at most $b$ from 0. So $|2x - 5| \\leq 3$ exactly when $-3 \\leq 2x - 5 \\leq 3$.",
        "Adding 5 to every part, which keeps the order and can be undone, this holds exactly when $2 \\leq 2x \\leq 8$.",
        "Halving every part, which keeps the order and can be undone, this holds exactly when $1 \\leq x \\leq 4$. So $S = [1, 4]$, both ends in.",
        "For $x$ in $S$, adding 1 gives $2 \\leq x + 1 \\leq 5$, so $x + 1$ is positive.",
        "Dividing $x + 1 \\leq 5$ by $5(x + 1)$, which is positive, keeps the order: $\\frac{1}{5} \\leq \\frac{1}{x + 1}$.",
      ].join("\n"),
      alternatives: [
        "Take the cases $2x - 5 \\geq 0$, where the inequality is $2x - 5 \\leq 3$, giving $\\frac{5}{2} \\leq x \\leq 4$, and $2x - 5 < 0$, where it is $5 - 2x \\leq 3$, giving $1 \\leq x < \\frac{5}{2}$; together they make $[1, 4]$.",
        "Show $\\frac{1}{x + 1} - \\frac{1}{5} = \\frac{4 - x}{5(x + 1)}$, which is at least 0 as $4 - x \\geq 0$ and $5(x + 1) > 0$.",
      ],
      anchors: [
        {
          label: "complete",
          answer: [
            "$|2x - 5| \\leq 3$ exactly when $-3 \\leq 2x - 5 \\leq 3$, since $2x - 5$ is at most 3 from 0.",
            "Adding 5 and halving, which keep the order and can be undone: $1 \\leq x \\leq 4$. So $S = [1, 4]$.",
            "For $x$ in $S$, $2 \\leq x + 1 \\leq 5$, so $x + 1 > 0$.",
            "Dividing $x + 1 \\leq 5$ by the positive $5(x + 1)$: $\\frac{1}{5} \\leq \\frac{1}{x + 1}$.",
          ].join("\n"),
          scores: { strategy: 2, justified: 2, definitions: 2, conclusion: 2 },
          failsAt: null,
        },
        {
          label: "round brackets",
          answer: [
            "$-3 \\leq 2x - 5 \\leq 3$, so $2 \\leq 2x \\leq 8$ and $1 \\leq x \\leq 4$.",
            "So $S = (1, 4)$.",
            "Then $2 \\leq x + 1 \\leq 5$, and as these are positive, $\\frac{1}{x + 1} \\geq \\frac{1}{5}$.",
          ].join("\n"),
          scores: { strategy: 2, justified: 1, definitions: 0, conclusion: 1 },
          failsAt: 2,
          failure: "unjustified-step",
        },
        {
          label: "turns the reciprocals the wrong way",
          answer: [
            "$|2x - 5| \\leq 3$ means $-3 \\leq 2x - 5 \\leq 3$, so $1 \\leq x \\leq 4$ and $S = [1, 4]$.",
            "Then $2 \\leq x + 1 \\leq 5$, so $\\frac{1}{2} \\leq \\frac{1}{x + 1} \\leq \\frac{1}{5}$.",
            "So $\\frac{1}{x + 1} \\geq \\frac{1}{5}$ fails, except at $x = 4$.",
          ].join("\n"),
          scores: { strategy: 2, justified: 0, definitions: 2, conclusion: 0 },
          failsAt: 2,
          failure: "unjustified-step",
        },
        {
          label: "checks the ends",
          answer: [
            "At $x = 1$, $|2 - 5| = 3$, and at $x = 4$, $|8 - 5| = 3$, so $S = [1, 4]$.",
            "At $x = 1$, $\\frac{1}{2} \\geq \\frac{1}{5}$, and at $x = 4$, $\\frac{1}{5} \\geq \\frac{1}{5}$.",
            "So it holds for every $x$ in $S$.",
          ].join("\n"),
          scores: { strategy: 0, justified: 0, definitions: 1, conclusion: 1 },
          failsAt: 1,
          failure: "quantifier-slip",
        },
      ],
    },
    {
      id: "lines",
      title: "Where two lines meet",
      prompt:
        "Let $k$ be a number. Prove that the pair of equations $x + 2y = 4$ and $3x + ky = 12$ has exactly one solution when $k \\neq 6$, and find it. Then prove that when $k = 6$ the pair has infinitely many solutions.",
      answer: {
        kind: "written",
        genre: "proof",
        rubric: [
          {
            criterion: "strategy",
            guide:
              "Removes one letter: by elimination, taking $3$ times the first equation from the second to reach $(k - 6)y = 0$, or by substitution, putting $x = 4 - 2y$ from the first into the second. Either route earns full marks.",
            concepts: ["alg.elimination", "alg.substitution"],
          },
          {
            criterion: "justified",
            guide:
              "Divides by $k - 6$ only when it is not zero, says why $x = 4$, $y = 0$ is the only solution (every solution satisfies $(k - 6)y = 0$), and checks that it satisfies both equations. For $k = 6$, says why every solution of the first equation solves the second. Leaving out the check, or the reason there is no other solution, scores 1.",
            concepts: ["alg.linear-equations", "alg.elimination"],
          },
          {
            criterion: "cases",
            guide:
              "Treats both $k \\neq 6$ and $k = 6$, and for $k = 6$ shows infinitely many solutions, such as $(4 - 2t, t)$ for every number $t$, or one for each value of $y$. Naming two or three solutions with no reason there are endlessly many scores 1; leaving out a case scores 0.",
          },
          {
            criterion: "conclusion",
            guide:
              "States both results: exactly one solution, $x = 4$ and $y = 0$, when $k \\neq 6$, and infinitely many when $k = 6$.",
          },
        ],
      },
      solution: [
        "Three times the first equation is $3x + 6y = 12$.",
        "Taking this from the second equation gives $(k - 6)y = 0$, so every solution of the pair satisfies it.",
        "When $k \\neq 6$, dividing by $k - 6$ gives $y = 0$, and the first equation then gives $x = 4 - 2y = 4$.",
        "So the only possible solution is $x = 4$, $y = 0$, and it is one: $4 + 2 \\times 0 = 4$ and $3 \\times 4 + k \\times 0 = 12$. There is exactly one solution.",
        "When $k = 6$, the second equation is $3x + 6y = 12$, which is $3$ times the first, so a pair of numbers satisfies one exactly when it satisfies the other.",
        "For every number $t$, $x = 4 - 2t$ and $y = t$ satisfy $x + 2y = 4$, so the pair has infinitely many solutions.",
      ].join("\n"),
      anchors: [
        {
          label: "complete",
          answer: [
            "Three times the first equation is $3x + 6y = 12$.",
            "Taking it from the second gives $(k - 6)y = 0$, which every solution satisfies.",
            "If $k \\neq 6$, dividing by $k - 6$ gives $y = 0$, and then $x = 4 - 2y = 4$.",
            "So the only possible solution is $(4, 0)$, and it works: $4 + 0 = 4$ and $12 + 0 = 12$.",
            "If $k = 6$, the second equation is three times the first, so they have the same solutions.",
            "Then $(4 - 2t, t)$ solves both for every number $t$: infinitely many solutions.",
          ].join("\n"),
          scores: { strategy: 2, justified: 2, cases: 2, conclusion: 2 },
          failsAt: null,
        },
        {
          label: "substitutes, no check",
          answer: [
            "Put $x = 4 - 2y$ into the second: $12 - 6y + ky = 12$, so $(k - 6)y = 0$.",
            "When $k \\neq 6$, $y = 0$ and $x = 4$, so there is one solution, $(4, 0)$.",
            "When $k = 6$, the second equation is $3$ times the first, so every solution of the first works, one for each value of $y$: infinitely many.",
          ].join("\n"),
          scores: { strategy: 2, justified: 1, cases: 2, conclusion: 2 },
          failsAt: null,
        },
        {
          label: "forgets k = 6",
          answer:
            "$3x + 6y = 12$, three times the first.\nSubtracting, $(k - 6)y = 0$, so $y = 0$.\nThen $x = 4$: the one solution is $(4, 0)$.",
          scores: { strategy: 2, justified: 0, cases: 0, conclusion: 1 },
          failsAt: 2,
          failure: "missing-case",
        },
        {
          label: "a picture",
          answer:
            "The lines $x + 2y = 4$ and $3x + ky = 12$ both pass through $(4, 0)$.\nTwo lines cross at one point, so there is one solution.\nWhen $k = 6$ they are the same line.",
          scores: { strategy: 0, justified: 0, cases: 1, conclusion: 1 },
          failsAt: 2,
          failure: "unjustified-step",
        },
      ],
    },
  ],
};

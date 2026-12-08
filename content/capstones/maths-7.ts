import type { CapstoneSpec } from "./types";

/**
 * Mini-capstone for Sequences and series: four proofs that gather
 * the module's ideas, written unaided and graded against a rubric.
 */
export const maths7: CapstoneSpec = {
  id: "maths-7",
  kind: "mini",
  title: "Sequences, sums and limits, proved",
  module: "maths-7",
  closes: [
    "seq.nth-term",
    "seq.recurrence",
    "seq.arithmetic",
    "seq.arithmetic-sum",
    "seq.sigma",
    "seq.sum-rules",
    "seq.geometric",
    "seq.geometric-sum",
    "seq.limits",
    "seq.infinite-sum",
  ],
  minutes: 100,
  dek: "Rows of seats added up two ways, a sum of products and a sum that telescopes, a tree whose growth slows so that it never reaches 320 cm, and a rule from one term to the next whose terms are proved to close in on 6.",
  brief: [
    "This mini-capstone closes the Sequences and series module. It asks you to do at length, and unaided, what the module's lessons taught one piece at a time: find the nth term of a sequence, prove the sums of arithmetic and geometric series, read and work with sigma notation and the rules for sums, add a series that telescopes, and say exactly what it means for a sequence to tend to a limit, and prove that one does.",
    "There are four parts:",
    [
      "1. **Rows of seats.** The nth term of an arithmetic sequence, the sum of n terms proved, and the fewest rows that seat a thousand.",
      "2. **Sums in sigma notation.** A sum of products from the standard sums, a sum that starts part way, and a sum that telescopes.",
      "3. **A tree that slows down.** The sum of a geometric series proved, a total that never reaches its sum to infinity, and the year it passes 300 cm.",
      "4. **Where a rule leads.** A term-to-term rule turned into a formula for the nth term, and a proof that its terms tend to 6.",
    ].join("\n"),
    "Set aside about an hour and forty minutes. It need not be one sitting: your answers save as you write, so you can leave and come back. You may use a calculator for the final decimals, but every step before them must be exact and given a reason.",
    "**How it is graded.** When you submit, each part is graded against the rubric shown with it. Every criterion scores 0, 1 or 2. To pass, every criterion must score at least 1, no line of reasoning may fail, and the total must reach 75 per cent. Grading takes a few minutes and runs on its own, so you can leave the page while it happens.",
    "**If it does not pass yet.** You see what fell short, part by part, and you can revise and submit again, up to two times. Criteria that scored low send their ideas back into review either way, so Learn helps you make them solid.",
    "**Help.** The tutor gives hints only. It can point you to the idea that matters or suggest an approach, and it never writes any part for you.",
  ].join("\n\n"),
  parts: [
    {
      id: "seats",
      title: "Rows of seats",
      prompt:
        "The front row of a theatre has 20 seats, and each row behind it has 2 more seats than the row in front of it. Find a formula for the number of seats in the $n$th row, and say which row has 60 seats. Prove that the first $n$ terms of an arithmetic sequence with first term $a$ and common difference $d$ add up to $\\frac{n}{2}\\left(2a + (n - 1)d\\right)$, by writing the sum forwards and backwards. Use it to show that the first $n$ rows hold $n(n + 19)$ seats, and find the fewest rows that seat 1000 people.",
      answer: {
        kind: "written",
        genre: "proof",
        rubric: [
          {
            criterion: "definitions",
            guide:
              "Uses the nth term of an arithmetic sequence as a + (n − 1)d, since the nth term is reached after n − 1 steps of d: the nth row has 20 + 2(n − 1) = 2n + 18 seats, so 2n + 18 = 60 gives row 21. Taking the nth term as a + nd, and so row 20, scores 0.",
            concepts: ["seq.arithmetic", "seq.nth-term"],
          },
          {
            criterion: "strategy",
            guide:
              "Writes S = a + (a + d) + ⋯ + (a + (n − 1)d) forwards and then backwards, adds the two lines term by term so that each of the n pairs is 2a + (n − 1)d, and halves: 2S = n(2a + (n − 1)d). Quoting the formula without proving it scores 0.",
            concepts: ["seq.arithmetic-sum"],
          },
          {
            criterion: "justified",
            guide:
              "Works the seats out correctly: n/2 × (40 + 2(n − 1)) = n/2 × (2n + 38) = n(n + 19). Solves n(n + 19) ≥ 1000 with a reason the answer is the fewest: 23 × 42 = 966 is short and 24 × 43 = 1032 is enough, with n(n + 19) growing as n grows, or n² + 19n − 1000 ≥ 0 solved by the quadratic formula, n ≥ about 23.5.",
            concepts: ["seq.arithmetic-sum"],
          },
          {
            criterion: "conclusion",
            guide:
              "States that the nth row has 2n + 18 seats and row 21 has 60; that the sum formula holds for every arithmetic sequence; that the first n rows hold n(n + 19) seats; and that 24 rows are the fewest that seat 1000.",
          },
        ],
      },
      solution: [
        "Row $n$ is $n - 1$ rows behind the front, so it has $20 + 2(n - 1) = 2n + 18$ seats, and $2n + 18 = 60$ gives $n = 21$: row 21 has 60 seats.",
        "Let $S = a + (a + d) + \\cdots + (a + (n - 1)d)$. Written backwards, $S = (a + (n - 1)d) + (a + (n - 2)d) + \\cdots + a$.",
        "Adding the two lines term by term, each of the $n$ pairs is $2a + (n - 1)d$, as one term goes up by $d$ when the other goes down by $d$. So $2S = n\\left(2a + (n - 1)d\\right)$ and $S = \\frac{n}{2}\\left(2a + (n - 1)d\\right)$.",
        "With $a = 20$ and $d = 2$, the first $n$ rows hold $\\frac{n}{2}\\left(40 + 2(n - 1)\\right) = \\frac{n}{2}(2n + 38) = n(n + 19)$ seats.",
        "$n(n + 19)$ grows as $n$ grows. $23 \\times 42 = 966 < 1000$ and $24 \\times 43 = 1032 \\geq 1000$, so 24 rows are the fewest that seat 1000 people.",
      ].join("\n"),
      alternatives: [
        "For the fewest rows: $n^2 + 19n - 1000 \\geq 0$, and the positive root of $n^2 + 19n - 1000 = 0$ is $\\frac{-19 + \\sqrt{4361}}{2} \\approx 23.5$, so the least whole $n$ is 24.",
      ],
      anchors: [
        {
          label: "complete",
          answer: [
            "Row n has 20 + 2(n − 1) = 2n + 18 seats, since it is n − 1 steps of 2 behind the front. 2n + 18 = 60 gives row 21.",
            "S = a + (a + d) + ... + (a + (n − 1)d), and backwards S = (a + (n − 1)d) + ... + (a + d) + a.",
            "Adding them term by term, each pair is 2a + (n − 1)d, and there are n pairs, so 2S = n(2a + (n − 1)d) and S = n/2 (2a + (n − 1)d).",
            "Here a = 20, d = 2: S = n/2 (40 + 2n − 2) = n/2 (2n + 38) = n(n + 19).",
            "n(n + 19) increases with n. 23 × 42 = 966 is under 1000 and 24 × 43 = 1032 is over, so 24 rows are the fewest.",
          ].join("\n"),
          scores: { definitions: 2, strategy: 2, justified: 2, conclusion: 2 },
          failsAt: null,
        },
        {
          label: "the fewest rows by the quadratic formula",
          answer: [
            "The nth row has 20 + (n − 1) × 2 = 2n + 18 seats, so 60 seats is row 21.",
            "Write S forwards, a + (a + d) + ... + (a + (n − 1)d), and backwards. Each column adds to 2a + (n − 1)d, as one term rises by d while the other falls by d.",
            "There are n columns, so 2S = n(2a + (n − 1)d), which gives S = n(2a + (n − 1)d)/2.",
            "With a = 20 and d = 2 this is n(2n + 38)/2 = n(n + 19).",
            "n² + 19n ≥ 1000 means n ≥ (−19 + √4361)/2 ≈ 23.5, as n is positive, so the fewest rows is 24.",
          ].join("\n"),
          scores: { definitions: 2, strategy: 2, justified: 2, conclusion: 2 },
          failsAt: null,
        },
        {
          label: "the sum formula quoted",
          answer: [
            "The nth row has 20 + 2(n − 1) = 2n + 18 seats, so row 21 has 60.",
            "The sum of an arithmetic series is n/2 (2a + (n − 1)d), which is the standard formula.",
            "So the first n rows hold n/2 (40 + 2n − 2) = n(n + 19).",
            "24 × 43 = 1032 and 23 × 42 = 966, so 24 rows.",
          ].join("\n"),
          scores: { definitions: 2, strategy: 0, justified: 1, conclusion: 1 },
          failsAt: 2,
          failure: "circular-step",
        },
        {
          label: "the nth term taken as a + nd",
          answer: [
            "The nth row has 20 + 2n seats, so 20 + 2n = 60 gives row 20.",
            "Writing the sum forwards and backwards, each of the n pairs adds to 2a + (n − 1)d, so S = n/2 (2a + (n − 1)d).",
            "So the first n rows hold n(n + 19), and 24 rows seat 1032, while 23 rows seat only 966.",
          ].join("\n"),
          scores: { definitions: 0, strategy: 2, justified: 1, conclusion: 1 },
          failsAt: 1,
          failure: "unjustified-step",
        },
      ],
    },
    {
      id: "sigma",
      title: "Sums in sigma notation",
      prompt:
        "Using the standard sums $\\sum_{k=1}^{n} k = \\frac{n(n+1)}{2}$ and $\\sum_{k=1}^{n} k^2 = \\frac{n(n+1)(2n+1)}{6}$ and the rules for sums, prove that $\\sum_{k=1}^{n} k(k+1) = \\frac{n(n+1)(n+2)}{3}$ for every whole number $n \\geq 1$. Say how many terms $\\sum_{k=11}^{20} k(k+1)$ has, and find its value. Then prove that $\\sum_{k=1}^{n} \\frac{2}{k(k+2)} = \\frac{3}{2} - \\frac{1}{n+1} - \\frac{1}{n+2}$, by writing each term as a difference of two fractions and letting the sum telescope.",
      answer: {
        kind: "written",
        genre: "proof",
        rubric: [
          {
            criterion: "strategy",
            guide:
              "Splits the sum of k(k + 1) = k² + k into the sum of k² plus the sum of k, by the rule that a sum of two terms splits into two sums; finds the sum from 11 to 20 as the sum to 20 less the sum to 10; and writes 2/(k(k + 2)) as 1/k − 1/(k + 2), so that, written out, all but four of the fractions cancel. Treating the sum of products as the product of the sums scores 0.",
            concepts: ["seq.sum-rules"],
          },
          {
            criterion: "justified",
            guide:
              "Does the algebra in full: n(n + 1)(2n + 1)/6 + n(n + 1)/2 = n(n + 1)((2n + 1) + 3)/6 = n(n + 1)(2n + 4)/6 = n(n + 1)(n + 2)/3; checks that 1/k − 1/(k + 2) = 2/(k(k + 2)); and writes enough terms of the telescoping sum to show which are left: 1 and 1/2 at the start, −1/(n + 1) and −1/(n + 2) at the end. Checking the formula for a few values of n instead of proving it scores 0.",
            concepts: ["seq.sum-rules"],
          },
          {
            criterion: "definitions",
            guide:
              "Reads sigma notation exactly: the sum from k = 11 to 20 has 20 − 11 + 1 = 10 terms, and is the sum from 1 to 20 less the sum from 1 to 10, so 3080 − 440. Subtracting the sum to 11, or counting 9 terms, scores 0.",
            concepts: ["seq.sigma"],
          },
          {
            criterion: "conclusion",
            guide:
              "States that the formula n(n + 1)(n + 2)/3 holds for every n; that the sum from 11 to 20 has 10 terms and is 2640; and that the telescoping sum is 3/2 − 1/(n + 1) − 1/(n + 2).",
          },
        ],
      },
      solution: [
        "$k(k+1) = k^2 + k$, and a sum of two terms splits into two sums, so $\\sum_{k=1}^{n} k(k+1) = \\sum_{k=1}^{n} k^2 + \\sum_{k=1}^{n} k = \\frac{n(n+1)(2n+1)}{6} + \\frac{n(n+1)}{2}$.",
        "Taking out $\\frac{n(n+1)}{6}$, this is $\\frac{n(n+1)}{6}\\left((2n+1) + 3\\right) = \\frac{n(n+1)(2n+4)}{6} = \\frac{n(n+1)(n+2)}{3}$, for every $n \\geq 1$.",
        "$\\sum_{k=11}^{20} k(k+1)$ has $20 - 11 + 1 = 10$ terms. It is the sum from 1 to 20 less the sum from 1 to 10: $\\frac{20 \\cdot 21 \\cdot 22}{3} - \\frac{10 \\cdot 11 \\cdot 12}{3} = 3080 - 440 = 2640$.",
        "$\\frac{1}{k} - \\frac{1}{k+2} = \\frac{(k+2) - k}{k(k+2)} = \\frac{2}{k(k+2)}$, so $\\sum_{k=1}^{n} \\frac{2}{k(k+2)} = \\left(1 - \\frac{1}{3}\\right) + \\left(\\frac{1}{2} - \\frac{1}{4}\\right) + \\left(\\frac{1}{3} - \\frac{1}{5}\\right) + \\cdots + \\left(\\frac{1}{n-1} - \\frac{1}{n+1}\\right) + \\left(\\frac{1}{n} - \\frac{1}{n+2}\\right)$.",
        "Each $-\\frac{1}{j}$ with $3 \\leq j \\leq n$ cancels the $+\\frac{1}{j}$ two brackets later, leaving $1 + \\frac{1}{2} - \\frac{1}{n+1} - \\frac{1}{n+2} = \\frac{3}{2} - \\frac{1}{n+1} - \\frac{1}{n+2}$.",
      ].join("\n"),
      alternatives: [
        "For the sum from 11 to 20: it is $\\sum_{k=11}^{20} k^2 + \\sum_{k=11}^{20} k = (2870 - 385) + (210 - 55) = 2485 + 155 = 2640$.",
      ],
      anchors: [
        {
          label: "complete",
          answer: [
            "k(k + 1) = k² + k, and the sum splits: Σk(k + 1) = Σk² + Σk = n(n + 1)(2n + 1)/6 + n(n + 1)/2.",
            "That is n(n + 1)/6 × (2n + 1 + 3) = n(n + 1)(2n + 4)/6 = n(n + 1)(n + 2)/3.",
            "From k = 11 to 20 there are 20 − 11 + 1 = 10 terms, and the sum is the sum to 20 minus the sum to 10: 20·21·22/3 − 10·11·12/3 = 3080 − 440 = 2640.",
            "1/k − 1/(k + 2) = 2/(k(k + 2)), so the sum is (1 − 1/3) + (1/2 − 1/4) + (1/3 − 1/5) + ... + (1/n − 1/(n + 2)).",
            "Every −1/j cancels with a +1/j two terms on, leaving 1 + 1/2 − 1/(n + 1) − 1/(n + 2) = 3/2 − 1/(n + 1) − 1/(n + 2).",
          ].join("\n"),
          scores: { strategy: 2, justified: 2, definitions: 2, conclusion: 2 },
          failsAt: null,
        },
        {
          label: "the sum to 11 taken away",
          answer: [
            "Σk(k + 1) = Σk² + Σk = n(n + 1)(2n + 1)/6 + 3n(n + 1)/6 = n(n + 1)(2n + 4)/6 = n(n + 1)(n + 2)/3.",
            "The sum from 11 to 20 has 20 − 11 = 9 terms, and it is the sum to 20 minus the sum to 11: 3080 − 11·12·13/3 = 3080 − 572 = 2508.",
            "2/(k(k + 2)) = 1/k − 1/(k + 2), and writing the terms out, everything cancels except 1 + 1/2 − 1/(n + 1) − 1/(n + 2).",
          ].join("\n"),
          scores: { strategy: 2, justified: 2, definitions: 0, conclusion: 1 },
          failsAt: 2,
          failure: "unjustified-step",
        },
        {
          label: "checked for a few n",
          answer: [
            "n = 1: 1 × 2 = 2, and 1 × 2 × 3/3 = 2.",
            "n = 2: 2 + 6 = 8, and 2 × 3 × 4/3 = 8.",
            "n = 3: 2 + 6 + 12 = 20, and 3 × 4 × 5/3 = 20. So the formula is true for every n.",
            "The sum from 11 to 20 has 10 terms: 3080 − 440 = 2640.",
            "The fractions telescope to 3/2 − 1/(n + 1) − 1/(n + 2).",
          ].join("\n"),
          scores: { strategy: 0, justified: 0, definitions: 2, conclusion: 1 },
          failsAt: 3,
          failure: "quantifier-slip",
        },
        {
          label: "the sum of products as a product of sums",
          answer: [
            "Σk(k + 1) = Σk × Σ(k + 1) = n(n + 1)/2 × (n(n + 1)/2 + n).",
            "This simplifies to n(n + 1)(n + 2)/3.",
            "The sum from 11 to 20 is 3080 − 440 = 2640, with 10 terms.",
          ].join("\n"),
          scores: { strategy: 0, justified: 0, definitions: 2, conclusion: 0 },
          failsAt: 1,
          failure: "unjustified-step",
        },
      ],
    },
    {
      id: "tree",
      title: "A tree that slows down",
      prompt:
        "Prove that the first $n$ terms of a geometric sequence with first term $a$ and common ratio $r \\neq 1$ add up to $\\frac{a(1 - r^n)}{1 - r}$, by multiplying the sum by $r$ and subtracting. A young tree grows 80 cm in its first year, and in each year after that it grows $\\frac{3}{4}$ of what it grew the year before. Find exactly how much it grows in its 5th year, and how much it has grown in all after 5 years. Prove that however long it lives, it never grows as much as 320 cm in all, and find the first year at the end of which it has grown more than 300 cm.",
      answer: {
        kind: "written",
        genre: "proof",
        rubric: [
          {
            criterion: "strategy",
            guide:
              "Writes S = a + ar + ⋯ + arⁿ⁻¹ and rS = ar + ar² + ⋯ + arⁿ, subtracts so that every term but a and arⁿ cancels, S − rS = a − arⁿ, and divides by 1 − r, which is not 0 because r ≠ 1. Quoting the formula without this scores 0.",
            concepts: ["seq.geometric-sum"],
          },
          {
            criterion: "definitions",
            guide:
              "Uses the nth term of a geometric sequence as arⁿ⁻¹: the 5th year's growth is 80 × (3/4)⁴ = 405/16 = 25.3125 cm. Using (3/4)⁵ scores 0.",
            concepts: ["seq.geometric", "seq.nth-term"],
          },
          {
            criterion: "justified",
            guide:
              "Gets the total after n years as 80(1 − (3/4)ⁿ) ÷ (1/4) = 320(1 − (3/4)ⁿ), so 3905/16 = 244.0625 cm after 5 years; says why it is always under 320: (3/4)ⁿ is above 0 for every n, so 1 − (3/4)ⁿ is below 1, with 320 the sum to infinity that the totals tend to; and solves 320(1 − (3/4)ⁿ) > 300, that is (3/4)ⁿ < 1/16, with logarithms, n > log 16 ÷ log(4/3) ≈ 9.64, or by checking that year 9 gives about 296.0 cm and year 10 about 302.0 cm, as the total grows each year.",
            concepts: ["seq.geometric-sum", "seq.infinite-sum", "seq.limits"],
          },
          {
            criterion: "conclusion",
            guide:
              "States the sum formula for every r ≠ 1; 405/16 cm in the 5th year; 3905/16 cm, or 244.0625 cm, after five years; that the total never reaches 320 cm; and that year 10 is the first to end above 300 cm.",
          },
        ],
      },
      solution: [
        "Let $S = a + ar + ar^2 + \\cdots + ar^{n-1}$. Then $rS = ar + ar^2 + \\cdots + ar^{n-1} + ar^n$.",
        "Subtracting, every term but $a$ and $ar^n$ cancels: $S - rS = a - ar^n$, so $S(1 - r) = a(1 - r^n)$, and as $r \\neq 1$ we may divide by $1 - r$: $S = \\frac{a(1 - r^n)}{1 - r}$.",
        "The tree's growth each year is a geometric sequence with $a = 80$ and $r = \\frac{3}{4}$, so in year $n$ it grows $80\\left(\\frac{3}{4}\\right)^{n-1}$, and in the 5th year $80 \\times \\frac{81}{256} = \\frac{405}{16} = 25.3125$ cm.",
        "After $n$ years it has grown $\\frac{80\\left(1 - (3/4)^n\\right)}{1 - 3/4} = 320\\left(1 - \\left(\\frac{3}{4}\\right)^n\\right)$ cm, which after 5 years is $320\\left(1 - \\frac{243}{1024}\\right) = \\frac{3905}{16} = 244.0625$ cm.",
        "For every $n$, $\\left(\\frac{3}{4}\\right)^n > 0$, so $1 - \\left(\\frac{3}{4}\\right)^n < 1$ and the total is less than 320 cm, the sum to infinity, however long the tree lives.",
        "It is more than 300 cm when $1 - \\left(\\frac{3}{4}\\right)^n > \\frac{15}{16}$, that is $\\left(\\frac{3}{4}\\right)^n < \\frac{1}{16}$, so $n \\log\\frac{4}{3} > \\log 16$ and $n > \\frac{\\log 16}{\\log(4/3)} \\approx 9.64$. The first such year is year 10.",
      ].join("\n"),
      alternatives: [
        "For the year: the total grows every year, and $320\\left(1 - (3/4)^9\\right) \\approx 296.0$ while $320\\left(1 - (3/4)^{10}\\right) \\approx 302.0$, so year 10 is the first to end above 300 cm.",
      ],
      anchors: [
        {
          label: "complete",
          answer: [
            "S = a + ar + ... + ar^(n−1), and rS = ar + ... + ar^(n−1) + ar^n.",
            "Subtracting, all but two terms cancel: S − rS = a − ar^n, so S(1 − r) = a(1 − r^n) and, as r ≠ 1, S = a(1 − r^n)/(1 − r).",
            "Year n's growth is 80(3/4)^(n−1), so the 5th year is 80 × 81/256 = 405/16 = 25.3125 cm.",
            "After n years: 80(1 − (3/4)^n)/(1/4) = 320(1 − (3/4)^n). After 5 years that is 320 × 781/1024 = 3905/16 = 244.0625 cm.",
            "(3/4)^n > 0 for every n, so the total is 320 minus something positive, always under 320.",
            "Over 300 means (3/4)^n < 1/16, so n > log 16 / log(4/3) ≈ 9.64, and the first year is year 10.",
          ].join("\n"),
          scores: { strategy: 2, definitions: 2, justified: 2, conclusion: 2 },
          failsAt: null,
        },
        {
          label: "the year found by checking",
          answer: [
            "S = a + ar + ... + ar^(n−1) and rS = ar + ar² + ... + ar^n, so S − rS = a − ar^n, as the middle terms cancel. Since r ≠ 1, S = a(1 − r^n)/(1 − r).",
            "The 5th year's growth is the 5th term, 80 × (3/4)^4 = 25.3125 cm.",
            "Total after n years = 80(1 − (3/4)^n)/(1 − 3/4) = 320(1 − (3/4)^n), which is 244.0625 cm after 5 years.",
            "Because (3/4)^n is always positive, the total is always less than 320.",
            "The total goes up every year. After 9 years it is 320(1 − 0.0751) ≈ 296.0 cm, and after 10 years 320(1 − 0.0563) ≈ 302.0 cm, so year 10.",
          ].join("\n"),
          scores: { strategy: 2, definitions: 2, justified: 2, conclusion: 2 },
          failsAt: null,
        },
        {
          label: "the 5th year taken as ar⁵",
          answer: [
            "S = a + ar + ... + ar^(n−1) and rS = ar + ... + ar^n, so S − rS = a − ar^n and S = a(1 − r^n)/(1 − r), as r ≠ 1.",
            "In the 5th year it grows 80 × (3/4)^5 = 18.98 cm.",
            "After 5 years: 320(1 − (3/4)^5) = 244.0625 cm. The total is 320(1 − (3/4)^n), always under 320 as (3/4)^n > 0.",
            "(3/4)^n < 1/16 when n > 9.64, so year 10.",
          ].join("\n"),
          scores: { strategy: 2, definitions: 0, justified: 2, conclusion: 1 },
          failsAt: 2,
          failure: "unjustified-step",
        },
        {
          label: "the logarithm rounded down",
          answer: [
            "S = a + ar + ... + ar^(n−1). Multiplying by r gives rS = ar + ... + ar^n, and subtracting leaves S − rS = a − ar^n, so S = a(1 − r^n)/(1 − r) for r ≠ 1.",
            "The 5th year: 80 × (3/4)^4 = 405/16 cm. After 5 years: 320(1 − (3/4)^5) = 3905/16 cm.",
            "The total 320(1 − (3/4)^n) is under 320 because (3/4)^n > 0.",
            "(3/4)^n < 1/16 gives n > log 16 / log(4/3) = 9.64, so the tree passes 300 cm at the end of year 9.",
          ].join("\n"),
          scores: { strategy: 2, definitions: 2, justified: 1, conclusion: 0 },
          failsAt: 4,
          failure: "non-sequitur",
        },
      ],
    },
    {
      id: "rule",
      title: "Where a rule leads",
      prompt:
        "A sequence has $u_1 = 0$ and $u_{n+1} = \\frac{1}{2}u_n + 3$. Show that if it has a limit $L$, then $L = 6$. Let $v_n = u_n - 6$. Prove that $v_{n+1} = \\frac{1}{2}v_n$, and so that $u_n = 6 - 6\\left(\\frac{1}{2}\\right)^{n-1}$ for every $n$. Use this to prove that the sequence does tend to 6, from the meaning of a limit, and find the first term that is within 0.001 of 6.",
      answer: {
        kind: "written",
        genre: "proof",
        rubric: [
          {
            criterion: "strategy",
            guide:
              "Finds the only possible limit from the rule: as u_n and u_(n+1) both tend to L, L = L/2 + 3, so L = 6. Then shows that v is a geometric sequence with ratio 1/2 and first term v₁ = −6, writes v_n = −6(1/2)ⁿ⁻¹, and so gets the formula for u_n, which gives the distance from 6 exactly.",
            concepts: ["seq.recurrence", "seq.geometric", "seq.nth-term"],
          },
          {
            criterion: "justified",
            guide:
              "Does the algebra: v_(n+1) = u_(n+1) − 6 = u_n/2 + 3 − 6 = (u_n − 6)/2 = v_n/2; v₁ = 0 − 6 = −6; and solves 6(1/2)ⁿ⁻¹ < 0.001, that is 2ⁿ⁻¹ > 6000, from 2¹² = 4096 too small and 2¹³ = 8192 enough, so n − 1 = 13 and n = 14.",
            concepts: ["seq.geometric", "seq.nth-term"],
          },
          {
            criterion: "definitions",
            guide:
              "Uses the meaning of a limit: the terms tend to 6 when, for every tolerance, however small, they come within it of 6 and stay within it. Shows that |u_n − 6| = 6(1/2)ⁿ⁻¹ falls below any tolerance ε > 0 once 2ⁿ⁻¹ > 6/ε, and stays below it, as it only falls as n grows. Saying that L = 6 solves L = L/2 + 3, so the sequence tends to 6, scores 0, as that only shows what the limit must be if there is one; so does saying only that the terms get closer to 6, as they get closer to 7 too.",
            concepts: ["seq.limits"],
          },
          {
            criterion: "conclusion",
            guide:
              "States that a limit, if there is one, must be 6; that u_n = 6 − 6(1/2)ⁿ⁻¹ for every n; that the sequence does tend to 6; and that u₁₄ is the first term within 0.001 of 6.",
          },
        ],
      },
      solution: [
        "If $u_n \\to L$ then $u_{n+1} \\to L$ too, and $\\frac{1}{2}u_n + 3 \\to \\frac{1}{2}L + 3$, so $L = \\frac{1}{2}L + 3$ and $L = 6$. This says only what the limit must be if there is one.",
        "$v_{n+1} = u_{n+1} - 6 = \\frac{1}{2}u_n + 3 - 6 = \\frac{1}{2}(u_n - 6) = \\frac{1}{2}v_n$, so $v$ is a geometric sequence with ratio $\\frac{1}{2}$, and $v_1 = u_1 - 6 = -6$.",
        "So $v_n = -6\\left(\\frac{1}{2}\\right)^{n-1}$ and $u_n = 6 + v_n = 6 - 6\\left(\\frac{1}{2}\\right)^{n-1}$ for every $n$.",
        "The distance of $u_n$ from 6 is $|u_n - 6| = 6\\left(\\frac{1}{2}\\right)^{n-1} = \\frac{6}{2^{n-1}}$. Given any tolerance $\\varepsilon > 0$, it is below $\\varepsilon$ once $2^{n-1} > \\frac{6}{\\varepsilon}$, which happens for some $n$ as the powers of 2 grow without bound, and it stays below for every later $n$, as it halves each step. So $u_n$ tends to 6.",
        "Within 0.001 means $\\frac{6}{2^{n-1}} < 0.001$, that is $2^{n-1} > 6000$. $2^{12} = 4096$ is too small and $2^{13} = 8192$ is enough, so $n - 1 = 13$: the first term within 0.001 of 6 is $u_{14} = 6 - \\frac{6}{8192} \\approx 5.99927$.",
      ].join("\n"),
      alternatives: [
        "For the tolerance: $\\frac{6}{2^{n-1}} < \\varepsilon$ when $n > 1 + \\log_2\\frac{6}{\\varepsilon}$; with $\\varepsilon = 0.001$ that is $n > 1 + \\log_2 6000 \\approx 13.55$, so $n = 14$.",
      ],
      anchors: [
        {
          label: "complete",
          answer: [
            "If u_n → L then u_(n+1) → L as well, so L = L/2 + 3, which gives L = 6. That only says what a limit would have to be.",
            "v_(n+1) = u_(n+1) − 6 = u_n/2 + 3 − 6 = (u_n − 6)/2 = v_n/2, so v is geometric with ratio 1/2 and v_1 = 0 − 6 = −6.",
            "So v_n = −6(1/2)^(n−1), and u_n = 6 − 6(1/2)^(n−1).",
            "|u_n − 6| = 6/2^(n−1). For any tolerance ε > 0, this is below ε once 2^(n−1) > 6/ε, and it keeps halving after that, so it stays below. So u_n tends to 6.",
            "6/2^(n−1) < 0.001 means 2^(n−1) > 6000. 2^12 = 4096 is too small and 2^13 = 8192 is enough, so n − 1 = 13 and u_14 is the first term within 0.001.",
          ].join("\n"),
          scores: { strategy: 2, justified: 2, definitions: 2, conclusion: 2 },
          failsAt: null,
        },
        {
          label: "the tolerance by logarithms",
          answer: [
            "A limit L would satisfy L = L/2 + 3, since both sides of the rule tend to the same value, so L = 6.",
            "v_(n+1) = (u_n/2 + 3) − 6 = (u_n − 6)/2 = v_n/2, and v_1 = −6, so v_n = −6 × (1/2)^(n−1) and u_n = 6 − 6(1/2)^(n−1).",
            "The gap from 6 is 6/2^(n−1), which halves every step. It is under ε exactly when n > 1 + log2(6/ε), so for any ε > 0 every term from there on is within ε of 6: the limit is 6.",
            "With ε = 0.001, n > 1 + log2(6000) ≈ 13.55, so u_14 is the first.",
          ].join("\n"),
          scores: { strategy: 2, justified: 2, definitions: 2, conclusion: 2 },
          failsAt: null,
        },
        {
          label: "the limit taken from L = L/2 + 3",
          answer: [
            "L = L/2 + 3 gives L = 6, so the sequence tends to 6.",
            "v_(n+1) = u_n/2 + 3 − 6 = (u_n − 6)/2 = v_n/2, and v_1 = −6, so u_n = 6 − 6(1/2)^(n−1).",
            "2^(n−1) > 6000 first when n − 1 = 13, so u_14.",
          ].join("\n"),
          scores: { strategy: 1, justified: 2, definitions: 0, conclusion: 1 },
          failsAt: 1,
          failure: "non-sequitur",
        },
        {
          label: "the power of 2 off by one",
          answer: [
            "If there is a limit L, L = L/2 + 3, so L = 6.",
            "v_(n+1) = (u_n − 6)/2 = v_n/2 and v_1 = −6, so u_n = 6 − 6(1/2)^(n−1).",
            "|u_n − 6| = 6/2^(n−1) falls below any ε > 0 once 2^(n−1) > 6/ε, and stays below, as it halves each step. So u_n → 6.",
            "6/2^n < 0.001 means 2^n > 6000, so n = 13, and u_13 is the first term within 0.001 of 6.",
          ].join("\n"),
          scores: { strategy: 2, justified: 1, definitions: 2, conclusion: 1 },
          failsAt: 4,
          failure: "unjustified-step",
        },
      ],
    },
  ],
};

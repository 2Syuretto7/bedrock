import type { CapstoneSpec } from "./types";

/**
 * Mini-capstone for Arithmetic and number sense: four proofs that
 * gather the module's ideas, written unaided and graded against a rubric.
 */
export const maths1: CapstoneSpec = {
  id: "maths-1",
  kind: "mini",
  title: "Whole numbers, proved",
  module: "maths-1",
  closes: [
    "num.place-value",
    "num.binary",
    "num.bit-patterns",
    "num.hex",
    "num.integers",
    "num.number-line",
    "num.absolute-value",
    "num.negative-multiplication",
    "num.laws",
    "num.identities",
    "num.order-of-operations",
    "num.sign-proof",
    "num.division-algorithm",
    "num.divisibility",
    "num.modular",
    "num.primes",
    "num.prime-factorisation",
    "num.gcd",
    "num.rounding",
    "num.scientific-notation",
    "num.estimation",
  ],
  minutes: 90,
  dek: "Bit patterns, a law of signs, remainders and Euclid's algorithm, each proved in your own hand from start to finish.",
  brief: [
    "This mini-capstone closes the Arithmetic and number sense module. It asks you to do at length, and unaided, what the module's lessons taught one piece at a time: count what binary digits can write, prove a law of signs from the laws of arithmetic, reason about remainders, and use the greatest common divisor.",
    "There are four parts:",
    [
      "1. **Bit patterns.** How many patterns $n$ binary digits make, and the largest number they write.",
      "2. **A law of signs.** Why a negative times a positive is negative, from the laws alone.",
      "3. **Squares and remainders.** What a square can leave on division by $4$.",
      "4. **Common divisors.** Why neighbouring numbers share no divisor but $1$, and Euclid's algorithm by hand.",
    ].join("\n"),
    "Set aside about an hour and a half. It need not be one sitting: your answers save as you write, so you can leave and come back.",
    "**How it is graded.** When you submit, each part is graded against the rubric shown with it. Every criterion scores 0, 1 or 2. To pass, every criterion must score at least 1, no line of reasoning may fail, and the total must reach 75 per cent. Grading takes a few minutes and runs on its own, so you can leave the page while it happens.",
    "**If it does not pass yet.** You see what fell short, part by part, and you can revise and submit again, up to two times. Criteria that scored low send their ideas back into review either way, so Learn helps you make them solid.",
    "**Help.** The tutor gives hints only. It can point you to the idea that matters or suggest an approach, and it never writes any part for you.",
  ].join("\n\n"),
  parts: [
    {
      id: "bits",
      title: "Bit patterns",
      prompt:
        "Prove that $n$ binary digits make exactly $2^n$ different patterns, for every whole number $n \\ge 1$. Then use place value to prove that the largest number $n$ binary digits can write is $2^n - 1$.",
      answer: {
        kind: "written",
        genre: "proof",
        rubric: [
          {
            criterion: "definitions",
            guide:
              "Uses place value exactly: in binary, a digit in place $k$, counting from $0$ at the right, is worth that digit times $2^k$. A vague 'binary works like decimal' scores 1.",
            concepts: ["num.place-value", "num.binary"],
          },
          {
            criterion: "justified",
            guide:
              "Gives a reason for both facts: each digit has two choices, so each extra digit doubles the count (or two choices for each of $n$ digits makes $2^n$); and $n$ ones plus $1$ carries through every place to give $1$ followed by $n$ zeros, which is $2^n$. Either fact asserted without a reason scores at most 1.",
            concepts: ["num.bit-patterns", "num.binary"],
          },
          {
            criterion: "cases",
            guide:
              "Proves the count for every $n \\ge 1$, not for a few. Checking $n = 1$, $2$ and $3$ and saying 'and so on' scores 0.",
            concepts: ["num.bit-patterns"],
          },
          {
            criterion: "conclusion",
            guide: "States both results: exactly $2^n$ patterns, and the largest number is $2^n - 1$.",
          },
        ],
      },
      solution: [
        "Each of the $n$ binary digits is $0$ or $1$: two choices, made independently of the other digits.",
        "One digit gives $2$ patterns. Each pattern of $k$ digits extends to two patterns of $k + 1$ digits, one with a $0$ added and one with a $1$, so each extra digit doubles the count.",
        "So $n$ digits make $2 \\times 2 \\times \\dots \\times 2 = 2^n$ patterns, for every $n \\ge 1$.",
        "A digit in place $k$ is worth that digit times $2^k$, so a $1$ is worth more than a $0$ in every place, and the largest number has every digit $1$.",
        "Adding $1$ to the pattern of $n$ ones, each place holds $1 + 1 = 2$, which is $0$ carry $1$, all the way to the left, giving $1$ followed by $n$ zeros.",
        "By place value, $1$ followed by $n$ zeros in binary is $2^n$.",
        "So the largest number is $2^n - 1$, and $n$ binary digits make exactly $2^n$ patterns.",
      ].join("\n"),
      alternatives: [
        "Sum the place values of $n$ ones, $1 + 2 + 4 + \\dots + 2^{n-1}$, and show the sum is $2^n - 1$, for example by doubling it and subtracting.",
        "Count by the multiplication principle: two choices for each of $n$ digits gives $2^n$ patterns.",
      ],
      anchors: [
        {
          label: "complete",
          answer: [
            "Each digit can be $0$ or $1$, whatever the other digits are.",
            "By the multiplication principle, $n$ digits with two choices each make $2^n$ patterns, for any $n$.",
            "In place $k$ a digit is worth digit $\\times 2^k$, so the largest number puts a $1$ in every place.",
            "$11\\dots1$ (n ones) $+ 1$ carries in every place and gives $100\\dots0$, a $1$ and $n$ zeros.",
            "That is $2^n$ by place value, so the largest number is $2^n - 1$.",
          ].join("\n"),
          scores: { definitions: 2, justified: 2, cases: 2, conclusion: 2 },
          failsAt: null,
        },
        {
          label: "checks small cases",
          answer:
            "One digit: $0$, $1$, so $2$.\nTwo digits: $00$, $01$, $10$, $11$, so $4$.\nThree digits make $8$.\nSo $n$ digits make $2^n$, and the largest is $2^n - 1$.",
          scores: { definitions: 0, justified: 0, cases: 0, conclusion: 1 },
          failsAt: 4,
          failure: "quantifier-slip",
        },
        {
          label: "counts, then asserts the largest",
          answer:
            "Each digit is $0$ or $1$, so each extra digit doubles the number of patterns.\nSo $n$ digits make $2^n$ patterns.\nThe largest is $2^n - 1$, because there are $2^n$ of them.",
          scores: { definitions: 1, justified: 1, cases: 2, conclusion: 2 },
          failsAt: 3,
          failure: "unjustified-step",
        },
      ],
    },
    {
      id: "signs",
      title: "A law of signs",
      prompt:
        "Using only the laws of arithmetic, prove that $(-a) \\times b = -(a \\times b)$ for all integers $a$ and $b$, naming the law or fact behind each step. Here $-x$ is the opposite of $x$: the number with $x + (-x) = 0$, and the only such number. You may use that $0 \\times x = 0$ for every $x$.",
      answer: {
        kind: "written",
        genre: "proof",
        rubric: [
          {
            criterion: "definitions",
            guide:
              "Uses what an opposite is exactly: to show a number is $-(a \\times b)$, shows it adds to $a \\times b$ to give $0$, and appeals to there being only one such number. Leaving out the appeal to only one scores 1.",
            concepts: ["num.identities", "num.integers"],
          },
          {
            criterion: "justified",
            guide:
              "Each step names its law or fact: the distributive law to collect $(-a) \\times b + a \\times b$ as $((-a) + a) \\times b$, opposites to make $(-a) + a = 0$, and $0 \\times b = 0$. Using the rule being proved, or 'a negative times a positive is negative', scores 0.",
            concepts: ["num.laws", "num.sign-proof"],
          },
          {
            criterion: "conclusion",
            guide: "Ends with $(-a) \\times b = -(a \\times b)$ for all integers $a$ and $b$, the claim itself.",
            concepts: ["num.negative-multiplication"],
          },
        ],
      },
      solution: [
        "By the distributive law, $(-a) \\times b + a \\times b = ((-a) + a) \\times b$.",
        "$(-a) + a = 0$, since $-a$ is the opposite of $a$.",
        "So the sum is $0 \\times b = 0$, since zero times any number is zero.",
        "So $(-a) \\times b$ is a number which, added to $a \\times b$, gives $0$.",
        "The opposite of $a \\times b$ is the only such number, so $(-a) \\times b = -(a \\times b)$ for all integers $a$ and $b$.",
      ].join("\n"),
      anchors: [
        {
          label: "complete",
          answer: [
            "$a \\times b + (-a) \\times b = (a + (-a)) \\times b$ by the distributive law.",
            "$= 0 \\times b$, because $a$ and $-a$ are opposites.",
            "$= 0$, since zero times anything is zero.",
            "Only one number adds to $a \\times b$ to make $0$, its opposite, so $(-a) \\times b = -(a \\times b)$.",
          ].join("\n"),
          scores: { definitions: 2, justified: 2, conclusion: 2 },
          failsAt: null,
        },
        {
          label: "uses the rule it proves",
          answer: "A negative times a positive is negative.\nSo $(-a) \\times b = -(a \\times b)$.",
          scores: { definitions: 0, justified: 0, conclusion: 1 },
          failsAt: 1,
          failure: "circular-step",
        },
        {
          label: "right steps, no appeal to only one",
          answer: [
            "$(-a) \\times b + a \\times b = ((-a) + a) \\times b$, by the distributive law.",
            "$= 0 \\times b = 0$, by opposites and zero times anything.",
            "So $(-a) \\times b = -(a \\times b)$.",
          ].join("\n"),
          scores: { definitions: 1, justified: 2, conclusion: 2 },
          failsAt: 3,
          failure: "unjustified-step",
        },
      ],
    },
    {
      id: "squares",
      title: "Squares and remainders",
      prompt:
        "Prove that the square of every whole number leaves a remainder of $0$ or $1$ on division by $4$. Then use this to prove that no whole number of the form $4k + 3$ is a square.",
      answer: {
        kind: "written",
        genre: "proof",
        rubric: [
          {
            criterion: "cases",
            guide:
              "Covers every whole number by splitting into even, $n = 2m$, and odd, $n = 2m + 1$, and says these are the only cases. Treating one case only, or checking a few numbers, scores 0.",
            concepts: ["num.division-algorithm"],
          },
          {
            criterion: "justified",
            guide:
              "Works each square into the form $4q + r$: $4m^2$ and $4(m^2 + m) + 1$. For the second claim, appeals to the remainder being unique, so $4k + 3$ leaves $3$, which no square does.",
            concepts: ["num.modular", "num.divisibility"],
          },
          {
            criterion: "conclusion",
            guide:
              "States both results: every square leaves $0$ or $1$ on division by $4$, and no number $4k + 3$ is a square.",
          },
        ],
      },
      solution: [
        "Every whole number $n$ is even or odd: $n = 2m$ or $n = 2m + 1$ for some whole number $m$, by division by $2$, and there is no other case.",
        "If $n = 2m$, then $n^2 = 4m^2 = 4 \\times m^2 + 0$, so the remainder on division by $4$ is $0$.",
        "If $n = 2m + 1$, then $n^2 = 4m^2 + 4m + 1 = 4(m^2 + m) + 1$, so the remainder is $1$.",
        "So every square leaves remainder $0$ or $1$ on division by $4$.",
        "A number $4k + 3$ leaves remainder $3$ on division by $4$, and the remainder in $a = qb + r$ with $0 \\le r < b$ is unique.",
        "So no whole number of the form $4k + 3$ is a square.",
      ].join("\n"),
      alternatives: ["Work modulo $4$ with the four cases $n \\equiv 0, 1, 2, 3$, squaring each."],
      anchors: [
        {
          label: "complete",
          answer: [
            "Divide $n$ by $2$: $n = 2m$ or $n = 2m + 1$, and nothing else.",
            "$(2m)^2 = 4m^2$, which is $4 \\times m^2 + 0$: remainder $0$.",
            "$(2m + 1)^2 = 4m^2 + 4m + 1 = 4(m^2 + m) + 1$: remainder $1$.",
            "So a square always leaves $0$ or $1$ when divided by $4$.",
            "$4k + 3$ leaves $3$, and a remainder is unique, so $4k + 3$ is never a square.",
          ].join("\n"),
          scores: { cases: 2, justified: 2, conclusion: 2 },
          failsAt: null,
        },
        {
          label: "the odd case only",
          answer:
            "Let $n = 2m + 1$.\n$n^2 = 4(m^2 + m) + 1$, so the remainder is $1$.\nSo a square leaves $0$ or $1$, and $4k + 3$ is never a square.",
          scores: { cases: 0, justified: 1, conclusion: 1 },
          failsAt: 3,
          failure: "missing-case",
        },
        {
          label: "checks some numbers",
          answer:
            "$1^2 = 1$, $2^2 = 4$, $3^2 = 9 = 8 + 1$, $4^2 = 16$.\nThe remainders are $1, 0, 1, 0$, so it is always $0$ or $1$.\nSo $4k + 3$ is never a square.",
          scores: { cases: 0, justified: 0, conclusion: 1 },
          failsAt: 2,
          failure: "quantifier-slip",
        },
      ],
    },
    {
      id: "divisors",
      title: "Common divisors",
      prompt:
        "Prove that $\\gcd(n, n + 1) = 1$ for every whole number $n \\ge 1$. Then find $\\gcd(1071, 462)$ by Euclid's algorithm, writing out each division as $a = qb + r$.",
      answer: {
        kind: "written",
        genre: "proof",
        rubric: [
          {
            criterion: "definitions",
            guide:
              "Uses 'divides' exactly, as $n = dx$ for a whole number $x$, and the gcd as the greatest common divisor. 'They have nothing in common' scores 0.",
            concepts: ["num.divisibility", "num.gcd"],
          },
          {
            criterion: "justified",
            guide:
              "Shows a common divisor $d$ divides $(n + 1) - n = 1$, so $d = 1$. Each division in Euclid's algorithm is right, with $0 \\le r < b$: $1071 = 2 \\times 462 + 147$, $462 = 3 \\times 147 + 21$, $147 = 7 \\times 21 + 0$. An arithmetic slip scores at most 1.",
            concepts: ["num.gcd", "num.division-algorithm"],
          },
          {
            criterion: "conclusion",
            guide: "States both results: $\\gcd(n, n + 1) = 1$, and $\\gcd(1071, 462) = 21$.",
          },
        ],
      },
      solution: [
        "Let $d$ be a common divisor of $n$ and $n + 1$: $n = dx$ and $n + 1 = dy$ for whole numbers $x$ and $y$.",
        "Then $1 = (n + 1) - n = dy - dx = d(y - x)$, so $d$ divides $1$.",
        "The only whole number that divides $1$ is $1$, so the only common divisor is $1$, and $\\gcd(n, n + 1) = 1$.",
        "For $\\gcd(1071, 462)$: $1071 = 2 \\times 462 + 147$.",
        "$462 = 3 \\times 147 + 21$.",
        "$147 = 7 \\times 21 + 0$.",
        "Each division keeps the same common divisors, so $\\gcd(1071, 462) = \\gcd(462, 147) = \\gcd(147, 21) = 21$.",
      ].join("\n"),
      anchors: [
        {
          label: "complete",
          answer: [
            "If $d$ divides $n$ and $n + 1$, write $n = dx$ and $n + 1 = dy$.",
            "Subtracting, $1 = d(y - x)$, so $d$ divides $1$ and $d = 1$. So $\\gcd(n, n + 1) = 1$.",
            "$1071 = 2 \\times 462 + 147$",
            "$462 = 3 \\times 147 + 21$",
            "$147 = 7 \\times 21 + 0$, so $\\gcd(1071, 462) = 21$.",
          ].join("\n"),
          scores: { definitions: 2, justified: 2, conclusion: 2 },
          failsAt: null,
        },
        {
          label: "asserts the first fact",
          answer:
            "Neighbouring numbers have no common factor, so $\\gcd(n, n + 1) = 1$.\n$1071 = 2 \\times 462 + 147$, $462 = 3 \\times 147 + 21$, $147 = 7 \\times 21$.\nSo $\\gcd(1071, 462) = 21$.",
          scores: { definitions: 0, justified: 1, conclusion: 2 },
          failsAt: 1,
          failure: "unjustified-step",
        },
        {
          label: "an arithmetic slip",
          answer: [
            "A common divisor $d$ of $n$ and $n + 1$ divides their difference, $1$, so $d = 1$.",
            "$1071 = 2 \\times 462 + 157$",
            "$462 = 2 \\times 157 + 148$",
            "Continuing, $\\gcd(1071, 462) = 1$.",
          ].join("\n"),
          scores: { definitions: 1, justified: 1, conclusion: 1 },
          failsAt: 2,
          failure: "non-sequitur",
        },
      ],
    },
  ],
};

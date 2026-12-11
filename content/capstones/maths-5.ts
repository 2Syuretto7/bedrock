import type { CapstoneSpec } from "./types";

/**
 * Mini-capstone for Exponents and logarithms: four proofs that
 * gather the module's ideas, written unaided and graded against a rubric.
 */
export const maths5: CapstoneSpec = {
  id: "maths-5",
  kind: "mini",
  title: "Powers and logarithms, proved",
  module: "maths-5",
  closes: [
    "ex.laws",
    "ex.zero-negative",
    "ex.roots",
    "ex.fractional",
    "ex.exponential-functions",
    "ex.growth-models",
    "ex.logarithms",
    "ex.log-laws",
    "ex.log-scales",
    "ex.exponential-equations",
    "ex.natural-log",
  ],
  minutes: 120,
  dek: "A tower of powers brought down to one number, a medicine that wears off by the same factor every hour, the laws of logarithms proved from their meaning, a scaling law read off log axes, and two savings accounts that meet exactly once.",
  brief: [
    "This mini-capstone closes the Exponents and logarithms module. It asks you to do at length, and unaided, what the module's lessons taught one piece at a time: bring powers, roots and surds down to a single number by the laws of indices, follow a quantity that decays by a fixed factor and prove its half-life never changes, prove the laws of logarithms from what a logarithm means, read a law off a graph drawn on logarithmic scales, and solve an exponential equation and prove it has only one solution.",
    "There are five parts:",
    [
      "1. **Powers, roots and surds.** A fraction of fractional and negative powers worked out exactly, and two facts about surds.",
      "2. **A medicine wearing off.** The factor over any stretch of time, a half-life that is the same at every time, and how long until 50 mg is left.",
      "3. **The laws of logarithms.** The quotient law proved from the meaning of a logarithm, used once, and the change of base to natural logarithms.",
      "4. **A scaling law on log axes.** A power law found from a straight line on log axes, a prediction from it, and why a line on a log scale up the side alone means exponential change.",
      "5. **Two savings that meet.** The one time two accounts hold the same, and how continuous compounding changes a doubling time.",
    ].join("\n"),
    "Set aside about two hours. Your answers save as you write, so you can leave and come back. You may use a calculator for the final decimals, but every step before them must be exact and given a reason.",
    "**How it is graded.** Each part is graded against the rubric shown with it, each criterion 0, 1 or 2. To pass, every criterion needs at least 1, no step may fail, and the total must reach 75 per cent. Grading takes a few minutes, and you can leave the page meanwhile.",
    "**If it does not pass yet.** You see what fell short, and can submit twice more. After three tries it opens again three days later. The ideas behind a low mark come back in your reviews.",
    "**Help.** The tutor gives hints only, never answers.",
  ].join("\n\n"),
  parts: [
    {
      id: "powers",
      title: "Powers, roots and surds",
      prompt:
        "Write $\\dfrac{27^{2/3} \\times 9^{-1/2}}{3^{-2}}$ as a single power of 3, naming the law of indices or the meaning of the power behind each step, and so show that it equals 27. Then prove that $\\sqrt{12} + \\sqrt{27} = \\sqrt{75}$, and that $(\\sqrt{3} + \\sqrt{12})^2 = 27$, saying why the rule you use about square roots holds for positive numbers.",
      answer: {
        kind: "written",
        genre: "proof",
        rubric: [
          {
            criterion: "strategy",
            guide:
              "Writes every number in the fraction as a power of 3 ($27 = 3^3$, $9 = 3^2$) and combines the powers by the laws; and simplifies each surd by taking out its largest square factor ($12 = 4 \\times 3$, $27 = 9 \\times 3$, $75 = 25 \\times 3$) so that like surds can be added. Working either result out in decimals on a calculator scores 0.",
            concepts: ["ex.laws", "ex.roots"],
          },
          {
            criterion: "definitions",
            guide:
              "Uses the meanings exactly: $a^{1/n}$ is the positive $n$th root, so $27^{2/3} = (\\sqrt[3]{27})^2 = 9$, or $(3^3)^{2/3} = 3^2$; and $a^{-n} = \\frac{1}{a^n}$, so $9^{-1/2} = \\frac{1}{3}$ and dividing by $3^{-2}$ multiplies by 9. Reading $9^{-1/2}$ as $-3$, or $3^{-2}$ as $-9$, scores 0.",
            concepts: ["ex.fractional", "ex.zero-negative"],
          },
          {
            criterion: "justified",
            guide:
              "Names the law for each step: $(a^m)^n = a^{mn}$, $a^m \\times a^n = a^{m + n}$ and $a^m \\div a^n = a^{m - n}$, getting $3^{2 - 1 - (-2)} = 3^3$ with the sign of the last power right; and gives the reason $\\sqrt{ab} = \\sqrt{a}\\sqrt{b}$ for positive $a$ and $b$: $\\sqrt{a}\\sqrt{b}$ is positive and its square is $ab$. Adding the numbers under the roots, as $\\sqrt{12} + \\sqrt{27} = \\sqrt{39}$, scores 0.",
            concepts: ["ex.laws", "ex.roots"],
          },
          {
            criterion: "conclusion",
            guide:
              "States that the fraction is $3^3 = 27$; that $\\sqrt{12} + \\sqrt{27} = 2\\sqrt{3} + 3\\sqrt{3} = 5\\sqrt{3} = \\sqrt{75}$; and that $(\\sqrt{3} + \\sqrt{12})^2 = (3\\sqrt{3})^2 = 27$.",
          },
        ],
      },
      solution: [
        "$27 = 3^3$ and $9 = 3^2$, so $27^{2/3} = (3^3)^{2/3} = 3^2$ and $9^{-1/2} = (3^2)^{-1/2} = 3^{-1}$, both by $(a^m)^n = a^{mn}$.",
        "So the fraction is $\\frac{3^2 \\times 3^{-1}}{3^{-2}} = \\frac{3^1}{3^{-2}} = 3^{1 - (-2)} = 3^3 = 27$, by $a^m \\times a^n = a^{m + n}$ and $a^m \\div a^n = a^{m - n}$.",
        "As a check from the meanings: $27^{2/3} = (\\sqrt[3]{27})^2 = 9$, $9^{-1/2} = \\frac{1}{\\sqrt{9}} = \\frac{1}{3}$, and dividing by $3^{-2} = \\frac{1}{9}$ multiplies by 9, so the fraction is $9 \\times \\frac{1}{3} \\times 9 = 27$.",
        "For positive $a$ and $b$, $\\sqrt{a}\\sqrt{b}$ is positive and $(\\sqrt{a}\\sqrt{b})^2 = ab$, so $\\sqrt{a}\\sqrt{b}$ is the positive square root of $ab$: $\\sqrt{ab} = \\sqrt{a}\\sqrt{b}$.",
        "So $\\sqrt{12} = \\sqrt{4}\\sqrt{3} = 2\\sqrt{3}$, $\\sqrt{27} = \\sqrt{9}\\sqrt{3} = 3\\sqrt{3}$ and $\\sqrt{75} = \\sqrt{25}\\sqrt{3} = 5\\sqrt{3}$.",
        "Then $\\sqrt{12} + \\sqrt{27} = 2\\sqrt{3} + 3\\sqrt{3} = 5\\sqrt{3} = \\sqrt{75}$.",
        "And $\\sqrt{3} + \\sqrt{12} = \\sqrt{3} + 2\\sqrt{3} = 3\\sqrt{3}$, so $(\\sqrt{3} + \\sqrt{12})^2 = 3^2 \\times (\\sqrt{3})^2 = 9 \\times 3 = 27$.",
      ].join("\n"),
      alternatives: [
        "For the last claim, expand: $(\\sqrt{3} + \\sqrt{12})^2 = 3 + 2\\sqrt{36} + 12 = 3 + 12 + 12 = 27$.",
      ],
      anchors: [
        {
          label: "complete",
          answer: [
            "$27^{2/3} = (3^3)^{2/3} = 3^2$ and $9^{-1/2} = (3^2)^{-1/2} = 3^{-1}$, by $(a^m)^n = a^{mn}$.",
            "$\\frac{3^2 \\times 3^{-1}}{3^{-2}} = \\frac{3^{1}}{3^{-2}} = 3^{1 + 2} = 27$, adding powers to multiply and taking them away to divide.",
            "For positive $a$, $b$: $\\sqrt{a}\\sqrt{b} > 0$ and $(\\sqrt{a}\\sqrt{b})^2 = ab$, so $\\sqrt{ab} = \\sqrt{a}\\sqrt{b}$.",
            "$\\sqrt{12} + \\sqrt{27} = 2\\sqrt{3} + 3\\sqrt{3} = 5\\sqrt{3} = \\sqrt{25 \\times 3} = \\sqrt{75}$.",
            "$\\sqrt{3} + \\sqrt{12} = 3\\sqrt{3}$, so its square is $9 \\times 3 = 27$.",
          ].join("\n"),
          scores: { strategy: 2, definitions: 2, justified: 2, conclusion: 2 },
          failsAt: null,
        },
        {
          label: "laws used without naming them",
          answer: [
            "$27^{2/3} = 3^2 = 9$ and $9^{-1/2} = 3^{-1} = \\frac{1}{3}$.",
            "So the fraction is $\\frac{3^2 \\times 3^{-1}}{3^{-2}} = 3^{2 - 1 + 2} = 3^3 = 27$.",
            "$\\sqrt{12} = 2\\sqrt{3}$, $\\sqrt{27} = 3\\sqrt{3}$ and $\\sqrt{75} = 5\\sqrt{3}$, so $\\sqrt{12} + \\sqrt{27} = 5\\sqrt{3} = \\sqrt{75}$.",
            "$(\\sqrt{3} + \\sqrt{12})^2 = (3\\sqrt{3})^2 = 27$.",
          ].join("\n"),
          scores: { strategy: 2, definitions: 2, justified: 1, conclusion: 2 },
          failsAt: null,
        },
        {
          label: "decimals from a calculator",
          answer: [
            "$27^{2/3} \\times 9^{-1/2} \\div 3^{-2} = 26.9999$, which is 27.",
            "$\\sqrt{12} + \\sqrt{27} = 3.4641 + 5.1962 = 8.6603$, and $\\sqrt{75} = 8.6603$, so they are equal.",
            "$(\\sqrt{3} + \\sqrt{12})^2 = 5.1962^2 = 27.0$.",
          ].join("\n"),
          scores: { strategy: 0, definitions: 0, justified: 0, conclusion: 1 },
          failsAt: 1,
          failure: "unjustified-step",
        },
        {
          label: "negative powers read as negative numbers",
          answer: [
            "$27^{2/3} = (\\sqrt[3]{27})^2 = 9$.",
            "$9^{-1/2} = -3$ and $3^{-2} = -9$.",
            "So the fraction is $9 \\times (-3) \\div (-9) = 3$, not 27.",
            "$\\sqrt{12} + \\sqrt{27} = 2\\sqrt{3} + 3\\sqrt{3} = 5\\sqrt{3} = \\sqrt{75}$, since $\\sqrt{ab} = \\sqrt{a}\\sqrt{b}$.",
          ].join("\n"),
          scores: { strategy: 1, definitions: 0, justified: 1, conclusion: 0 },
          failsAt: 2,
          failure: "unjustified-step",
        },
      ],
    },
    {
      id: "medicine",
      title: "A medicine wearing off",
      prompt:
        "After a dose, the amount of a medicine in the blood is $A(t) = 400 \\times 0.8^t$ milligrams, $t$ hours later. Prove that over any $h$ hours the amount is multiplied by $0.8^h$, whatever time you start from. Find the half-life, the time the amount takes to halve, to two decimal places, and prove that it is the same at every time. Then find, to two decimal places, when the amount falls to 50 mg, and prove that this is exactly three half-lives.",
      answer: {
        kind: "written",
        genre: "proof",
        rubric: [
          {
            criterion: "strategy",
            guide:
              "Compares $A(t + h)$ with $A(t)$ for any starting time $t$, using $0.8^{t + h} = 0.8^t \\times 0.8^h$; finds the half-life by solving $0.8^h = \\frac{1}{2}$ with logarithms; and solves $400 \\times 0.8^t = 50$ the same way.",
            concepts: ["ex.growth-models", "ex.exponential-equations"],
          },
          {
            criterion: "justified",
            guide:
              "Shows $A(t + h) = A(t) \\times 0.8^h$ by the law $a^{m + n} = a^m \\times a^n$; takes logarithms of $0.8^h = 0.5$ to get $h \\ln 0.8 = \\ln 0.5$ by the power law, so $h = \\frac{\\ln 0.5}{\\ln 0.8} \\approx 3.11$; and gets $t = \\frac{\\ln(1/8)}{\\ln 0.8} \\approx 9.32$ and shows it is $3h$ because $\\ln \\frac{1}{8} = 3 \\ln \\frac{1}{2}$. Finding the half-life by trying values until one comes close scores 0, and dividing the logarithms the wrong way round scores 0.",
            concepts: ["ex.log-laws", "ex.natural-log", "ex.laws"],
          },
          {
            criterion: "cases",
            guide:
              "Shows that the factor, and so the half-life, holds from every starting time $t$, not only from $t = 0$ or from one or two times worked out.",
            concepts: ["ex.exponential-functions"],
          },
          {
            criterion: "conclusion",
            guide:
              "States that over $h$ hours the amount is multiplied by $0.8^h$ whatever the start; that the half-life is about 3.11 hours, the same at every time; and that the amount falls to 50 mg after about 9.32 hours, exactly three half-lives, as 400 halved three times is 50.",
          },
        ],
      },
      solution: [
        "For any time $t$ and any $h$, $A(t + h) = 400 \\times 0.8^{t + h} = 400 \\times 0.8^t \\times 0.8^h = A(t) \\times 0.8^h$, by $a^{m + n} = a^m \\times a^n$.",
        "So over any $h$ hours the amount is multiplied by $0.8^h$, a factor that does not depend on the starting time $t$.",
        "The amount halves over $h$ hours exactly when $0.8^h = \\frac{1}{2}$. Taking natural logarithms, $h \\ln 0.8 = \\ln 0.5$ by the power law, so $h = \\frac{\\ln 0.5}{\\ln 0.8} \\approx 3.11$ hours.",
        "Since the factor over $h$ hours is the same from every starting time, the amount halves in 3.11 hours whenever you start: the half-life is the same at every time.",
        "The amount is 50 mg when $400 \\times 0.8^t = 50$, that is, when $0.8^t = \\frac{1}{8}$, so $t = \\frac{\\ln(1/8)}{\\ln 0.8} \\approx 9.32$ hours.",
        "Since $\\frac{1}{8} = \\left(\\frac{1}{2}\\right)^3$, the power law gives $\\ln \\frac{1}{8} = 3 \\ln \\frac{1}{2}$, so $t = 3 \\times \\frac{\\ln 0.5}{\\ln 0.8}$: exactly three half-lives, as 400 halved three times is 50.",
      ].join("\n"),
      alternatives: [
        "For the last step, use the half-life directly: the amount halves every half-life from any time, so after three half-lives it is $400 \\times \\left(\\frac{1}{2}\\right)^3 = 50$, and since $A$ only ever falls, it is 50 at no other time.",
        "Logarithms to base 10, or to base 0.8, serve as well as natural ones: $h = \\log_{0.8} 0.5$.",
      ],
      anchors: [
        {
          label: "complete",
          answer: [
            "$A(t + h) = 400 \\times 0.8^t \\times 0.8^h = A(t) \\times 0.8^h$ for every $t$, since $0.8^{t + h} = 0.8^t \\times 0.8^h$.",
            "So the factor over $h$ hours is $0.8^h$, whatever $t$ is.",
            "Halving: $0.8^h = 0.5$, so $h \\ln 0.8 = \\ln 0.5$ and $h = \\frac{\\ln 0.5}{\\ln 0.8} \\approx 3.11$ hours, from any start, because the factor does not depend on $t$.",
            "$400 \\times 0.8^t = 50$ gives $0.8^t = \\frac{1}{8}$, so $t = \\frac{\\ln(1/8)}{\\ln 0.8} \\approx 9.32$ hours.",
            "$\\ln \\frac{1}{8} = 3 \\ln \\frac{1}{2}$, so $t = 3 \\times \\frac{\\ln 0.5}{\\ln 0.8}$: exactly three half-lives.",
          ].join("\n"),
          scores: { strategy: 2, justified: 2, cases: 2, conclusion: 2 },
          failsAt: null,
        },
        {
          label: "the factor shown from the start only",
          answer: [
            "$A(h) = 400 \\times 0.8^h$, so in the first $h$ hours the amount is multiplied by $0.8^h$, and the same is true from any other time.",
            "$0.8^h = 0.5$ gives $h = \\frac{\\ln 0.5}{\\ln 0.8} \\approx 3.11$ hours, the half-life.",
            "$400 \\times 0.8^t = 50$ gives $0.8^t = \\frac{1}{8}$, so $t = \\frac{\\ln(1/8)}{\\ln 0.8} \\approx 9.32$ hours.",
            "As $\\ln \\frac{1}{8} = 3 \\ln \\frac{1}{2}$, that is exactly three half-lives.",
          ].join("\n"),
          scores: { strategy: 2, justified: 2, cases: 0, conclusion: 2 },
          failsAt: 1,
          failure: "quantifier-slip",
        },
        {
          label: "half-life by trial",
          answer: [
            "$A(3) = 204.8$ and $A(4) = 163.84$, so the amount halves a little after 3 hours.",
            "It is exponential, so the half-life is the same at every time.",
            "50 mg is an eighth of 400, so it takes about 9 hours, three half-lives.",
          ].join("\n"),
          scores: { strategy: 1, justified: 0, cases: 0, conclusion: 1 },
          failsAt: 2,
          failure: "unjustified-step",
        },
        {
          label: "logarithms divided the wrong way",
          answer: [
            "$A(t + h) = A(t) \\times 0.8^h$, so the factor over $h$ hours is $0.8^h$ from any time $t$.",
            "$0.8^h = 0.5$, so $h = \\frac{\\ln 0.8}{\\ln 0.5} \\approx 0.32$ hours.",
            "50 mg is reached after three half-lives, about 0.97 hours.",
          ].join("\n"),
          scores: { strategy: 2, justified: 0, cases: 1, conclusion: 0 },
          failsAt: 2,
          failure: "unjustified-step",
        },
      ],
    },
    {
      id: "laws",
      title: "The laws of logarithms",
      prompt:
        "Let $b$ be a positive number other than 1. Using only the meaning of a logarithm, that $\\log_b x = y$ exactly when $b^y = x$, and the laws of indices, prove that $\\log_b \\frac{x}{y} = \\log_b x - \\log_b y$ for all positive $x$ and $y$. Use it to show that $\\log_2 24 - \\log_2 3 = 3$. Then prove that $\\log_b x = \\frac{\\ln x}{\\ln b}$ for every positive $x$, and say why $\\ln b$ is not 0.",
      answer: {
        kind: "written",
        genre: "proof",
        rubric: [
          {
            criterion: "strategy",
            guide:
              "Names the two logarithms, $m = \\log_b x$ and $n = \\log_b y$, turns them into powers, $x = b^m$ and $y = b^n$, divides, and turns the result back into a logarithm; for the change of base, writes $k = \\log_b x$, so $b^k = x$, and takes natural logarithms of both sides.",
            concepts: ["ex.logarithms", "ex.log-laws"],
          },
          {
            criterion: "definitions",
            guide:
              "Uses the meaning of a logarithm in both directions exactly: from $\\log_b x = m$ to $b^m = x$, and from $\\frac{x}{y} = b^{m - n}$ back to $\\log_b \\frac{x}{y} = m - n$. Assuming the quotient law in order to prove it, or treating $\\log_b \\frac{x}{y}$ as $\\frac{\\log_b x}{\\log_b y}$, scores 0.",
            concepts: ["ex.logarithms"],
          },
          {
            criterion: "justified",
            guide:
              "Gives $\\frac{b^m}{b^n} = b^{m - n}$ as the law of indices it is; gets $\\log_2 24 - \\log_2 3 = \\log_2 8 = 3$ because $2^3 = 8$; takes $\\ln$ of $b^k = x$ to get $k \\ln b = \\ln x$ by the power law; and divides by $\\ln b$ only after saying it is not 0, because $\\ln b = 0$ only when $b = e^0 = 1$, and $b \\neq 1$.",
            concepts: ["ex.laws", "ex.natural-log"],
          },
          {
            criterion: "conclusion",
            guide:
              "States the quotient law for all positive $x$ and $y$; that $\\log_2 24 - \\log_2 3 = 3$; and that $\\log_b x = \\frac{\\ln x}{\\ln b}$ for every positive $x$.",
          },
        ],
      },
      solution: [
        "Let $m = \\log_b x$ and $n = \\log_b y$. By the meaning of a logarithm, $x = b^m$ and $y = b^n$.",
        "Then $\\frac{x}{y} = \\frac{b^m}{b^n} = b^{m - n}$, by the law $a^m \\div a^n = a^{m - n}$.",
        "By the meaning of a logarithm again, $\\log_b \\frac{x}{y} = m - n = \\log_b x - \\log_b y$, for all positive $x$ and $y$.",
        "So $\\log_2 24 - \\log_2 3 = \\log_2 \\frac{24}{3} = \\log_2 8 = 3$, since $2^3 = 8$.",
        "For the change of base, let $k = \\log_b x$, so $b^k = x$. Taking natural logarithms of both sides, $\\ln(b^k) = \\ln x$, and the power law gives $k \\ln b = \\ln x$.",
        "$\\ln b = 0$ only when $b = e^0 = 1$, and $b \\neq 1$, so $\\ln b \\neq 0$ and we may divide by it: $k = \\frac{\\ln x}{\\ln b}$.",
        "So $\\log_b x = \\frac{\\ln x}{\\ln b}$ for every positive $x$.",
      ].join("\n"),
      alternatives: [
        "Prove the quotient law from the product and power laws: $\\log_b \\frac{x}{y} = \\log_b x + \\log_b y^{-1} = \\log_b x - \\log_b y$, provided those laws are proved first from the meaning.",
      ],
      anchors: [
        {
          label: "complete",
          answer: [
            "Let $m = \\log_b x$ and $n = \\log_b y$, so $b^m = x$ and $b^n = y$.",
            "$\\frac{x}{y} = \\frac{b^m}{b^n} = b^{m - n}$, by the law for dividing powers.",
            "So $\\log_b \\frac{x}{y} = m - n = \\log_b x - \\log_b y$.",
            "$\\log_2 24 - \\log_2 3 = \\log_2 8 = 3$, as $2^3 = 8$.",
            "If $k = \\log_b x$ then $b^k = x$, so $\\ln(b^k) = \\ln x$, that is, $k \\ln b = \\ln x$.",
            "$\\ln b = 0$ would mean $b = e^0 = 1$, which it is not, so $k = \\frac{\\ln x}{\\ln b}$.",
          ].join("\n"),
          scores: { strategy: 2, definitions: 2, justified: 2, conclusion: 2 },
          failsAt: null,
        },
        {
          label: "the division by ln b unexplained",
          answer: [
            "Put $x = b^m$ and $y = b^n$, where $m = \\log_b x$ and $n = \\log_b y$.",
            "$\\frac{x}{y} = b^{m - n}$, so $\\log_b \\frac{x}{y} = m - n = \\log_b x - \\log_b y$.",
            "Then $\\log_2 24 - \\log_2 3 = \\log_2 8 = 3$.",
            "$b^k = x$ where $k = \\log_b x$, so $k \\ln b = \\ln x$ and $k = \\frac{\\ln x}{\\ln b}$.",
          ].join("\n"),
          scores: { strategy: 2, definitions: 2, justified: 1, conclusion: 2 },
          failsAt: null,
        },
        {
          label: "the law assumed",
          answer: [
            "$\\log_b \\frac{x}{y} = \\log_b x - \\log_b y$ by the quotient law for logarithms.",
            "So $\\log_2 24 - \\log_2 3 = \\log_2 8 = 3$.",
            "Change of base: $\\log_b x = \\frac{\\ln x}{\\ln b}$, as that is the rule.",
          ].join("\n"),
          scores: { strategy: 0, definitions: 0, justified: 0, conclusion: 1 },
          failsAt: 1,
          failure: "circular-step",
        },
        {
          label: "checked on numbers",
          answer: [
            "$\\log_2 \\frac{8}{2} = \\log_2 4 = 2$, and $\\log_2 8 - \\log_2 2 = 3 - 1 = 2$, so the quotient law holds.",
            "$\\log_2 24 - \\log_2 3 = \\log_2 8 = 3$.",
            "$\\log_2 8 = 3$ and $\\frac{\\ln 8}{\\ln 2} = 3$, so $\\log_b x = \\frac{\\ln x}{\\ln b}$, and $\\ln b$ is not 0 because $b > 0$.",
          ].join("\n"),
          scores: { strategy: 1, definitions: 1, justified: 0, conclusion: 1 },
          failsAt: 1,
          failure: "quantifier-slip",
        },
      ],
    },
    {
      id: "scales",
      title: "A scaling law on log axes",
      prompt:
        "A team trains models of several sizes and plots each one's test loss $L$ against its number of parameters $N$ on log axes both ways, with $X = \\log_{10} N$ across and $Y = \\log_{10} L$ up. The points lie on the straight line through $(6, 1)$ and $(9, 0)$. Prove that the loss follows a power law $L = aN^k$, find $a$ and $k$ exactly, and predict the loss of a model with $10^{12}$ parameters. A second team's points lie on a straight line when $\\log_{10} L$ is plotted against $N$ itself instead. Say what kind of law that is, and prove that their loss is multiplied by the same factor whenever $N$ grows by the same amount, wherever it starts.",
      answer: {
        kind: "written",
        genre: "proof",
        rubric: [
          {
            criterion: "strategy",
            guide:
              "Finds the line in the logarithms, $Y = mX + c$, from the two points, and then undoes the logarithms, $L = 10^Y$, to turn the line back into a law between $L$ and $N$; does the same for the second team's line in $N$.",
            concepts: ["ex.log-scales", "fn.line-equation"],
          },
          {
            criterion: "justified",
            guide:
              "Works the gradient out in logarithms, $\\frac{0 - 1}{9 - 6} = -\\frac{1}{3}$, never from the numbers the marks stand for; turns $10^{3 - \\frac{1}{3}\\log_{10} N}$ into $1000N^{-1/3}$ by naming the laws of indices and $10^{\\log_{10} N} = N$; and shows the second team's factor over a step $h$ is $\\frac{10^{m(N + h) + c}}{10^{mN + c}} = 10^{mh}$, which has no $N$ in it.",
            concepts: ["ex.log-scales", "ex.laws", "ex.logarithms"],
          },
          {
            criterion: "conclusion",
            guide:
              "States that $L = 1000N^{-1/3}$, so $a = 1000$ and $k = -\\frac{1}{3}$; that a model with $10^{12}$ parameters has loss $0.1$; and that the second team's law is exponential in $N$, multiplied by $10^{mh}$ for every step of $h$, whatever $N$ it starts from.",
            concepts: ["ex.log-scales", "ex.exponential-functions"],
          },
        ],
      },
      solution: [
        "The line through $(6, 1)$ and $(9, 0)$ has gradient $\\frac{0 - 1}{9 - 6} = -\\frac{1}{3}$, so $Y = 1 - \\frac{1}{3}(X - 6) = 3 - \\frac{1}{3}X$.",
        "So for every model $\\log_{10} L = 3 - \\frac{1}{3}\\log_{10} N$, and undoing the logarithm, $L = 10^{3 - \\frac{1}{3}\\log_{10} N} = 10^3 \\left(10^{\\log_{10} N}\\right)^{-1/3} = 1000N^{-1/3}$, by the laws of indices.",
        "That is a power law $L = aN^k$ with $a = 1000$ and $k = -\\frac{1}{3}$.",
        "With $N = 10^{12}$, $L = 1000 \\times \\left(10^{12}\\right)^{-1/3} = 10^3 \\times 10^{-4} = 0.1$. On the line, $X = 12$ gives $Y = 3 - 4 = -1$, the same.",
        "If instead $\\log_{10} L = mN + c$ for every $N$, then $L = 10^{mN + c} = 10^c \\left(10^m\\right)^N$, an exponential law in $N$ with base $10^m$.",
        "When $N$ grows by $h$, $\\frac{L(N + h)}{L(N)} = \\frac{10^{m(N + h) + c}}{10^{mN + c}} = 10^{mh}$, which does not depend on $N$. So the loss is multiplied by the same factor $10^{mh}$ for every step of $h$, wherever it starts.",
      ].join("\n"),
      alternatives: [
        "Use the theorem that data straight on log axes both ways, on $Y = mX + c$, follow $y = 10^c x^m$, quoting it with its reason, and read off $a = 10^3$ and $k = -\\frac{1}{3}$ directly.",
      ],
      anchors: [
        {
          label: "complete",
          answer: [
            "Gradient $= \\frac{0 - 1}{9 - 6} = -\\frac{1}{3}$, so $Y = 3 - \\frac{1}{3}X$.",
            "Then $L = 10^{3 - \\frac{1}{3}\\log N} = 10^3 \\times (10^{\\log N})^{-1/3} = 1000N^{-1/3}$ by the laws of indices, so $a = 1000$ and $k = -\\frac{1}{3}$.",
            "At $N = 10^{12}$, $L = 1000 \\times 10^{-4} = 0.1$.",
            "If $\\log L = mN + c$, then $L = 10^c (10^m)^N$, exponential in $N$.",
            "$\\frac{L(N + h)}{L(N)} = 10^{m(N + h) + c - mN - c} = 10^{mh}$, the same for every $N$.",
          ].join("\n"),
          scores: { strategy: 2, justified: 2, conclusion: 2 },
          failsAt: null,
        },
        {
          label: "the indices not named",
          answer: [
            "The line has gradient $-\\frac{1}{3}$ and meets $X = 0$ at 3, so $\\log L = 3 - \\frac{1}{3}\\log N$.",
            "So $L = 1000N^{-1/3}$, with $a = 1000$ and $k = -\\frac{1}{3}$, and at $10^{12}$ parameters $L = 0.1$.",
            "For the second team $L = 10^{mN + c}$, an exponential, and a step of $h$ multiplies it by $10^{mh}$ whatever $N$ is.",
          ].join("\n"),
          scores: { strategy: 2, justified: 1, conclusion: 2 },
          failsAt: null,
        },
        {
          label: "the factor checked at two places",
          answer: [
            "Gradient $-\\frac{1}{3}$, so $\\log L = 3 - \\frac{1}{3}\\log N$ and $L = 10^3 N^{-1/3}$ by the laws of indices: $a = 1000$, $k = -\\frac{1}{3}$.",
            "At $N = 10^{12}$, $L = 0.1$.",
            "The second team's law is exponential, $L = 10^{mN + c}$.",
            "From $N = 0$ to $1$ it is multiplied by $10^m$, and from $N = 5$ to $6$ also by $10^m$, so the factor is always the same.",
          ].join("\n"),
          scores: { strategy: 2, justified: 1, conclusion: 1 },
          failsAt: 4,
          failure: "quantifier-slip",
        },
        {
          label: "gradient from the numbers on the marks",
          answer: [
            "The points are $(10^6, 10)$ and $(10^9, 1)$, so the gradient is $\\frac{1 - 10}{10^9 - 10^6} \\approx -9 \\times 10^{-9}$.",
            "So $L = 10 - 9 \\times 10^{-9}(N - 10^6)$, a straight line, and at $N = 10^{12}$ the loss is negative.",
            "The second team's law is also a straight line.",
          ].join("\n"),
          scores: { strategy: 0, justified: 0, conclusion: 0 },
          failsAt: 1,
          failure: "unjustified-step",
        },
      ],
    },
    {
      id: "savings",
      title: "Two savings that meet",
      prompt:
        "Asha puts ₹10,000 in an account that grows by 6 per cent a year, compounded yearly, and Ravi puts ₹15,000 in one that grows by 2 per cent a year. After $t$ years they hold $10000 \\times 1.06^t$ and $15000 \\times 1.02^t$ rupees. Prove that there is exactly one time when they hold the same amount, and find it to two decimal places. Then suppose Asha's 6 per cent were compounded continuously instead, so that she holds $10000e^{0.06t}$ rupees. Prove that her money doubles after exactly $\\frac{\\ln 2}{0.06}$ years, and say whether that is sooner or later than with yearly compounding, and by how much.",
      answer: {
        kind: "written",
        genre: "proof",
        rubric: [
          {
            criterion: "strategy",
            guide:
              "Sets the two amounts equal and gathers the powers on one side, $\\left(\\frac{1.06}{1.02}\\right)^t = 1.5$, or takes logarithms of both sides at once; then solves $e^{0.06t} = 2$ with the natural logarithm, and $1.06^t = 2$ the same way to compare.",
            concepts: ["ex.exponential-equations", "ex.growth-models"],
          },
          {
            criterion: "justified",
            guide:
              "Takes logarithms correctly, $t \\ln 1.06 - t \\ln 1.02 = \\ln 1.5$, or $t \\ln \\frac{1.06}{1.02} = \\ln 1.5$, giving $t \\approx 10.54$; says why there is only one solution (every solution satisfies this linear equation, whose coefficient is not 0 because $1.06 \\neq 1.02$, or $\\left(\\frac{1.06}{1.02}\\right)^t$ only ever grows); uses $\\ln e^{0.06t} = 0.06t$ to get $\\frac{\\ln 2}{0.06} \\approx 11.55$; and gets $\\frac{\\ln 2}{\\ln 1.06} \\approx 11.90$ for yearly compounding. Writing $\\ln(10000 \\times 1.06^t)$ as $10000 \\times t \\ln 1.06$ scores 0.",
            concepts: ["ex.log-laws", "ex.natural-log", "alg.linear-equations"],
          },
          {
            criterion: "conclusion",
            guide:
              "States that the amounts are equal at exactly one time, about 10.54 years, when each holds about ₹18,482; that with continuous compounding the money doubles after exactly $\\frac{\\ln 2}{0.06} \\approx 11.55$ years; and that this is sooner than the 11.90 years of yearly compounding, by about 0.34 years, or four months.",
          },
        ],
      },
      solution: [
        "The amounts are equal exactly when $10000 \\times 1.06^t = 15000 \\times 1.02^t$, that is, when $\\frac{1.06^t}{1.02^t} = 1.5$, or $\\left(\\frac{1.06}{1.02}\\right)^t = 1.5$.",
        "Both sides are positive, so taking natural logarithms gives an equivalent equation: $t \\ln \\frac{1.06}{1.02} = \\ln 1.5$, by the power law.",
        "Since $\\frac{1.06}{1.02} \\neq 1$, $\\ln \\frac{1.06}{1.02} \\neq 0$, so this linear equation has exactly one solution, $t = \\frac{\\ln 1.5}{\\ln(1.06 / 1.02)} \\approx 10.54$ years.",
        "Then each holds about $10000 \\times 1.06^{10.54} \\approx$ ₹18,482.",
        "With continuous compounding Asha's money doubles when $10000e^{0.06t} = 20000$, that is, $e^{0.06t} = 2$.",
        "Taking natural logarithms, $0.06t = \\ln 2$, since $\\ln e^{u} = u$; so $t = \\frac{\\ln 2}{0.06} \\approx 11.55$ years, and it is the only such time.",
        "With yearly compounding it doubles when $1.06^t = 2$, so $t = \\frac{\\ln 2}{\\ln 1.06} \\approx 11.90$ years.",
        "So continuous compounding doubles the money sooner, by $\\frac{\\ln 2}{\\ln 1.06} - \\frac{\\ln 2}{0.06} \\approx 0.34$ years, about four months.",
      ].join("\n"),
      alternatives: [
        "Take logarithms of the first equation as it stands: $\\ln 10000 + t \\ln 1.06 = \\ln 15000 + t \\ln 1.02$, so $t(\\ln 1.06 - \\ln 1.02) = \\ln 1.5$.",
        "For the comparison, note that $e^{0.06} \\approx 1.0618$ is more than 1.06, so continuous compounding grows faster each year and doubles sooner.",
      ],
      anchors: [
        {
          label: "complete",
          answer: [
            "$10000 \\times 1.06^t = 15000 \\times 1.02^t$ exactly when $\\left(\\frac{1.06}{1.02}\\right)^t = 1.5$.",
            "Taking $\\ln$ of both sides, $t \\ln \\frac{1.06}{1.02} = \\ln 1.5$.",
            "$\\frac{1.06}{1.02} \\neq 1$, so $\\ln \\frac{1.06}{1.02} \\neq 0$, and there is exactly one solution: $t = \\frac{\\ln 1.5}{\\ln(1.06/1.02)} \\approx 10.54$ years.",
            "Continuous: $10000e^{0.06t} = 20000$ gives $e^{0.06t} = 2$, so $0.06t = \\ln 2$ and $t = \\frac{\\ln 2}{0.06} \\approx 11.55$ years.",
            "Yearly: $1.06^t = 2$ gives $t = \\frac{\\ln 2}{\\ln 1.06} \\approx 11.90$ years, so continuous compounding doubles it about 0.34 years sooner.",
          ].join("\n"),
          scores: { strategy: 2, justified: 2, conclusion: 2 },
          failsAt: null,
        },
        {
          label: "one solution asserted without a reason",
          answer: [
            "$\\ln 10000 + t \\ln 1.06 = \\ln 15000 + t \\ln 1.02$, so $t = \\frac{\\ln 1.5}{\\ln 1.06 - \\ln 1.02} \\approx 10.54$ years, the only time they are equal.",
            "$e^{0.06t} = 2$ gives $t = \\frac{\\ln 2}{0.06} \\approx 11.55$ years.",
            "$1.06^t = 2$ gives $t \\approx 11.90$ years, so continuous is sooner by about 0.34 years.",
          ].join("\n"),
          scores: { strategy: 2, justified: 1, conclusion: 2 },
          failsAt: null,
        },
        {
          label: "logarithm taken through the product",
          answer: [
            "$\\ln(10000 \\times 1.06^t) = 10000 t \\ln 1.06$ and $\\ln(15000 \\times 1.02^t) = 15000 t \\ln 1.02$.",
            "So $10000 t \\ln 1.06 = 15000 t \\ln 1.02$, which holds only at $t = 0$.",
            "$e^{0.06t} = 2$ gives $t = \\frac{\\ln 2}{0.06} \\approx 11.55$ years, sooner than yearly.",
          ].join("\n"),
          scores: { strategy: 1, justified: 0, conclusion: 0 },
          failsAt: 1,
          failure: "unjustified-step",
        },
        {
          label: "found by trying years",
          answer: [
            "After 10 years Asha has ₹17,908 and Ravi ₹18,285; after 11 years Asha has ₹18,983 and Ravi ₹18,651.",
            "So they meet once, between 10 and 11 years.",
            "Continuous compounding doubles the money sooner, since $e^{0.06}$ is more than 1.06.",
          ].join("\n"),
          scores: { strategy: 1, justified: 0, conclusion: 1 },
          failsAt: 2,
          failure: "quantifier-slip",
        },
      ],
    },
  ],
};

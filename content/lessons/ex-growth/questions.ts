import "server-only";
import { proof } from "@/content/make";
import { written } from "@/engine/learn/items";

/** The questions written for Exponential growth and decay, each served as written. */
export const questions = [
  // The exponential function.
  written({
    id: "eg-four-three-halves",
    concept: "ex.exponential-functions",
    mode: "fluency",
    difficulty: 0,
    seconds: 35,
    slot: "eg-values",
    prompt: "$f(x) = 4^x$. What is $f\\left(\\frac{3}{2}\\right)$?",
    question: { kind: "number" },
    key: { kind: "number", value: 8 },
    wrong: ["6", "64", "12"],
    explanation:
      "f(3/2) = 4^(3/2) = (√4)³ = 2³ = 8: the bottom of the index takes the square root and the top cubes it.",
    hints: ["Put 3/2 in place of x.", "Take the square root of 4 first."],
    check: "round(4 ** 1.5, 9)",
  }),
  written({
    id: "eg-intercept",
    concept: "ex.exponential-functions",
    mode: "fluency",
    difficulty: -1,
    seconds: 25,
    slot: "eg-values",
    prompt: "The graph of $y = 7^x$ crosses the y-axis at $(0, c)$. What is $c$?",
    question: { kind: "number" },
    key: { kind: "number", value: 1 },
    wrong: ["0", "7", "-7"],
    explanation:
      "The graph crosses the y-axis where x = 0, and 7⁰ = 1, so c = 1. Every graph y = bˣ passes through (0, 1).",
    hints: ["What is x on the y-axis?", "What is any number to the power 0?"],
    check: "7 ** 0",
  }),
  written({
    id: "eg-two-steps",
    concept: "ex.exponential-functions",
    mode: "fluency",
    difficulty: 0,
    seconds: 35,
    slot: "eg-values",
    prompt: "$y = 0.8^x$. By what factor is $y$ multiplied when $x$ goes up by 2?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.64 },
    wrong: ["1.6", "0.6", "0.16"],
    explanation:
      "Each step of 1 multiplies y by 0.8, so two steps multiply it by 0.8 × 0.8 = 0.64: 0.8^(x+2) = 0.8ˣ × 0.8².",
    hints: ["What does one step of 1 in x do?", "Two steps multiply twice."],
    check: "round(0.8 ** 2, 9)",
  }),
  written({
    id: "eg-reflect",
    concept: "ex.exponential-functions",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "eg-graph",
    prompt: "The graph of $y = 3^x$ is reflected in the y-axis. The new graph is $y = b^x$. What is $b$?",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "\\frac{1}{3}", form: "fraction" },
    wrong: ["-3", "3", "-\\frac{1}{3}"],
    explanation:
      "Reflecting in the y-axis puts −x in place of x, giving y = 3^(−x), and 3^(−x) = (1/3)ˣ. So b = 1/3: a growing curve becomes a decaying one.",
    hints: ["What does reflecting in the y-axis do to x?", "Write 3^(−x) as a power of a single base."],
    check: "__import__('fractions').Fraction(1, 3)",
  }),
  written({
    id: "eg-asymptote",
    concept: "ex.exponential-functions",
    mode: "reasoning",
    difficulty: 0,
    seconds: 50,
    slot: "eg-graph",
    prompt:
      "The graph of $y = 2^{x+3} - 5$ comes ever closer to a horizontal line $y = c$ without meeting it. What is $c$?",
    question: { kind: "number" },
    key: { kind: "number", value: -5 },
    explanation:
      "2^(x+3) is always positive and comes ever closer to 0 as x goes left, so y comes ever closer to 0 − 5 = −5. The + 3 in the index moves the graph across, not up, so it does not move the asymptote.",
    hints: [
      "What value does 2^(x+3) come close to, far to the left?",
      "Which part of the rule moves the graph up or down?",
    ],
    check: "round(2 ** (-1000 + 3) - 5, 9)",
  }),
  written({
    id: "eg-shifted-intercept",
    concept: "ex.exponential-functions",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 75,
    slot: "eg-graph",
    prompt:
      "The graph of $y = 2^x$ is moved 3 to the right and 4 up. At what $y$ does the new graph cross the y-axis? Give a decimal.",
    question: { kind: "number" },
    key: { kind: "number", value: 4.125 },
    explanation: "The new graph is y = 2^(x − 3) + 4. At x = 0 this is 2^(−3) + 4 = 1/8 + 4 = 4.125.",
    hints: ["Write the rule of the new graph.", "Then put x = 0 into it."],
    check: "2 ** (0 - 3) + 4",
  }),
  written({
    id: "eg-overtake",
    concept: "ex.exponential-functions",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 90,
    slot: "eg-values",
    prompt: "What is the smallest whole number $x \\geq 2$ for which $2^x > x^3$?",
    question: { kind: "number" },
    key: { kind: "number", value: 10 },
    explanation:
      "At x = 9, 2⁹ = 512 is still less than 9³ = 729. At x = 10, 2¹⁰ = 1024 is more than 10³ = 1000, and from then on 2ˣ stays ahead.",
    hints: ["Try x = 8, 9 and 10.", "2¹⁰ = 1024."],
    check: "[x for x in range(2, 100) if 2 ** x > x ** 3][0]",
  }),
  written({
    id: "eg-reflect-proof",
    concept: "ex.exponential-functions",
    mode: "reasoning",
    difficulty: 1,
    slot: "eg-graph",
    ...proof(
      "Let $b > 0$. Prove that the graph of $y = \\left(\\frac{1}{b}\\right)^x$ is the reflection of the graph of $y = b^x$ in the y-axis.",
      {
        rubric: [
          {
            criterion: "strategy",
            guide:
              "Shows that $\\left(\\frac{1}{b}\\right)^x = b^{-x}$ for every $x$, and uses that putting $-x$ in place of $x$ reflects a graph in the y-axis, or shows directly that $(p, q)$ lies on one graph exactly when $(-p, q)$ lies on the other.",
            concepts: ["ex.exponential-functions", "fn.reflection"],
          },
          {
            criterion: "justified",
            guide:
              "Justifies $\\left(\\frac{1}{b}\\right)^x = \\frac{1}{b^x} = b^{-x}$ by the laws of indices, and checks the reflection both ways, that every point of each graph has its mirror image on the other, or quotes the rule that the graph of $y = f(-x)$ is the graph of $y = f(x)$ reflected in the y-axis.",
            concepts: ["ex.zero-negative", "fn.reflection"],
          },
          {
            criterion: "conclusion",
            guide: "Concludes that the two graphs are reflections of each other in the y-axis, for every $b > 0$.",
          },
        ],
        solution: [
          "By the laws of indices, $\\left(\\frac{1}{b}\\right)^x = \\frac{1}{b^x} = b^{-x}$ for every $x$, so the second graph is $y = b^{-x}$.",
          "A point $(p, q)$ lies on $y = b^x$ exactly when $q = b^p$.",
          "That holds exactly when $q = b^{-(-p)}$, which says that $(-p, q)$ lies on $y = b^{-x}$.",
          "So each point of either graph has its mirror image in the y-axis on the other, and the graphs are reflections of each other.",
        ].join("\n"),
        alternatives: [
          "Quote the rule that the graph of $y = f(-x)$ is the graph of $y = f(x)$ reflected in the y-axis, with $f(x) = b^x$, after showing $\\left(\\frac{1}{b}\\right)^x = b^{-x} = f(-x)$.",
        ],
        anchors: [
          {
            label: "complete",
            answer: [
              "$\\left(\\frac{1}{b}\\right)^x = \\frac{1^x}{b^x} = \\frac{1}{b^x} = b^{-x}$.",
              "So the second graph is $y = f(-x)$ where $f(x) = b^x$, and putting $-x$ in place of $x$ reflects a graph in the y-axis.",
              "Hence the graph of $y = (1/b)^x$ is the graph of $y = b^x$ reflected in the y-axis.",
            ].join("\n"),
            scores: { strategy: 2, justified: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "by points",
            answer: [
              "$(1/b)^x = b^{-x}$ by the laws of indices.",
              "$(p, q)$ is on $y = b^x$ when $q = b^p = b^{-(-p)}$, which is when $(-p, q)$ is on $y = b^{-x}$, and the other way round.",
              "So the graphs are mirror images in the y-axis.",
            ].join("\n"),
            scores: { strategy: 2, justified: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "one base checked",
            answer: [
              "For $b = 2$: $2^1 = 2$ and $(1/2)^{-1} = 2$, and $2^2 = 4$ and $(1/2)^{-2} = 4$.",
              "So the graphs are reflections of each other for every $b$.",
            ].join("\n"),
            scores: { strategy: 1, justified: 0, conclusion: 1 },
            failsAt: 2,
            failure: "quantifier-slip",
          },
          {
            label: "wrong reflection",
            answer: [
              "$(1/b)^x = b^{-x}$, which is $-b^x$.",
              "So the graph is $y = b^x$ turned upside down, a reflection in the y-axis.",
            ].join("\n"),
            scores: { strategy: 0, justified: 0, conclusion: 0 },
            failsAt: 1,
            failure: "unjustified-step",
          },
        ],
        hints: [
          "Write $\\left(\\frac{1}{b}\\right)^x$ as a power of $b$.",
          "What does putting $-x$ in place of $x$ do to a graph?",
        ],
      },
    ),
  }),

  // Growth and decay models.
  written({
    id: "gm-colony",
    concept: "ex.growth-models",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 35,
    slot: "gm-model",
    prompt: "A colony of 300 cells doubles every hour. How many cells are there after 4 hours?",
    question: { kind: "number" },
    key: { kind: "number", value: 4800 },
    wrong: ["2400", "1500", "9600"],
    explanation:
      "Four doublings multiply by 2⁴ = 16, so there are 300 × 16 = 4,800 cells. Doubling is not adding 300 each hour.",
    hints: ["How many times has it doubled?", "Four doublings multiply by 2 × 2 × 2 × 2."],
    check: "300 * 2 ** 4",
  }),
  written({
    id: "gm-rise-factor",
    concept: "ex.growth-models",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 30,
    slot: "gm-model",
    prompt: "A price rises by 6 per cent a year, so it follows $A = A_0 \\times b^t$ with $t$ in years. What is $b$?",
    question: { kind: "number" },
    key: { kind: "number", value: 1.06 },
    wrong: ["0.06", "6", "1.6"],
    explanation: "Each year the price becomes 100% + 6% = 106% of what it was, so it is multiplied by b = 1.06.",
    hints: ["After a year, what percentage of the old price is the new one?", "Write that percentage as a decimal."],
    check: "1 + 6 / 100",
  }),
  written({
    id: "gm-fall-factor",
    concept: "ex.growth-models",
    mode: "fluency",
    difficulty: 0,
    seconds: 30,
    slot: "gm-model",
    prompt: "A car loses 15 per cent of its value each year, so its value follows $V = V_0 \\times b^t$. What is $b$?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.85 },
    wrong: ["0.15", "-0.15", "1.15"],
    explanation: "Each year the car keeps 100% − 15% = 85% of its value, so the value is multiplied by b = 0.85.",
    hints: ["What percentage of its value does it keep each year?", "Write that percentage as a decimal."],
    check: "1 - 15 / 100",
  }),
  written({
    id: "gm-dose",
    concept: "ex.growth-models",
    mode: "fluency",
    difficulty: 0,
    seconds: 35,
    slot: "gm-half-life",
    prompt:
      "A medicine has a half-life of 6 hours in the body. Of a dose of 80 mg, how many mg are left after 18 hours?",
    question: { kind: "number" },
    key: { kind: "number", value: 10 },
    wrong: ["20", "40", "26.67"],
    explanation: "18 hours is three half-lives, so the dose halves three times: 80 → 40 → 20 → 10 mg.",
    hints: ["How many half-lives are there in 18 hours?", "Halve the dose that many times."],
    check: "80 * 0.5 ** (18 / 6)",
  }),
  written({
    id: "gm-two-years",
    concept: "ex.growth-models",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 60,
    slot: "gm-model",
    prompt: "A savings account grows by 10 per cent a year. By what percentage has it grown altogether after 2 years?",
    question: { kind: "number" },
    key: { kind: "number", value: 21 },
    explanation:
      "Two years multiply by 1.1² = 1.21, so the account is 121% of what it was: a growth of 21 per cent, not 20, since the second year's growth is on the larger sum.",
    hints: ["What is the growth factor for one year?", "Multiply by it twice, then read off the growth."],
    check: "round((1.1 ** 2 - 1) * 100, 9)",
  }),
  written({
    id: "gm-half-time",
    concept: "ex.growth-models",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 75,
    slot: "gm-half-life",
    prompt:
      "A quantity grows exponentially and is multiplied by 9 every 4 years. By what factor is it multiplied every 2 years?",
    question: { kind: "number" },
    key: { kind: "number", value: 3 },
    explanation:
      "Two 2-year stretches make 4 years, and equal times give equal factors, so the 2-year factor f has f × f = 9, and f = 3. In symbols, b⁴ = 9, so b² = 9^(1/2) = 3.",
    hints: ["How many 2-year stretches make 4 years?", "Equal stretches of time multiply by equal factors."],
    check: "round(9 ** (2 / 4), 9)",
  }),
  written({
    id: "gm-evaluate",
    concept: "ex.growth-models",
    mode: "reasoning",
    difficulty: 0,
    seconds: 75,
    slot: "gm-model",
    prompt: "A herd of deer follows $N = 2000 \\times 0.9^t$, with $t$ in years. How many deer are there when $t = 3$?",
    question: { kind: "number" },
    key: { kind: "number", value: 1458 },
    explanation: "0.9³ = 0.729, so N = 2000 × 0.729 = 1,458. The herd loses 10 per cent of itself each year.",
    hints: ["Work out 0.9³ first.", "Then multiply by 2000."],
    check: "round(2000 * 0.9 ** 3, 6)",
  }),
  written({
    id: "gm-doubling-proof",
    concept: "ex.growth-models",
    mode: "reasoning",
    difficulty: 1,
    slot: "gm-half-life",
    ...proof(
      "A quantity follows $A(t) = A_0 b^t$ with $A_0 > 0$ and $b > 1$, and $A(d) = 2A_0$ for some $d > 0$. Prove that $A(t + d) = 2A(t)$ for every $t$, so the quantity doubles in every stretch of time of length $d$.",
      {
        rubric: [
          {
            criterion: "strategy",
            guide:
              "Uses $A(d) = 2A_0$ to find $b^d = 2$, then writes $A(t + d)$ with the law for multiplying powers; or takes $t = 0$ in $A(t + s) = A(t)b^s$, the theorem that equal times give equal factors, to get $b^d = A(d)/A_0 = 2$.",
            concepts: ["ex.growth-models"],
          },
          {
            criterion: "justified",
            guide:
              "Divides $A_0 b^d = 2A_0$ by $A_0$, allowed since $A_0 > 0$, to get $b^d = 2$, and justifies $A_0 b^{t+d} = A_0 b^t b^d$ by the law of indices; or quotes the theorem that $A(t + s) = A(t)b^s$ for every $t$ and takes $t = 0$ in it.",
            concepts: ["ex.laws", "ex.growth-models"],
          },
          {
            criterion: "conclusion",
            guide: "Concludes $A(t + d) = 2A(t)$ for every $t$, not only for $t = 0$ or a few values.",
          },
        ],
        solution: [
          "From $A(d) = 2A_0$, we have $A_0 b^d = 2A_0$, and dividing by $A_0$, which is not 0, gives $b^d = 2$.",
          "For any $t$, $A(t + d) = A_0 b^{t+d} = A_0 b^t \\times b^d$, by the law for multiplying powers.",
          "So $A(t + d) = A_0 b^t \\times 2 = 2A(t)$, for every $t$.",
        ].join("\n"),
        alternatives: [
          "By the theorem that equal times give equal factors, $A(t + d) = A(t) \\times b^d$ for every $t$; taking $t = 0$ gives $b^d = A(d) / A_0 = 2$, so $A(t + d) = 2A(t)$.",
        ],
        anchors: [
          {
            label: "complete",
            answer: [
              "$A_0 b^d = 2A_0$, so $b^d = 2$, dividing by $A_0 > 0$.",
              "Then $A(t+d) = A_0 b^{t+d} = A_0 b^t b^d = 2 A_0 b^t = 2A(t)$ for every $t$.",
            ].join("\n"),
            scores: { strategy: 2, justified: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "by the theorem",
            answer: [
              "Over any stretch of length $d$, $A$ is multiplied by $b^d$, whenever the stretch starts.",
              "From $t = 0$ to $t = d$ it is multiplied by 2, so $b^d = 2$.",
              "So $A(t + d) = A(t) b^d = 2A(t)$ for all $t$.",
            ].join("\n"),
            scores: { strategy: 2, justified: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "checks a few times",
            answer: [
              "$A(d) = 2A_0$, and $A(2d) = A_0 b^{2d} = A_0 (b^d)^2 = 4A_0 = 2A(d)$.",
              "So it doubles every $d$ for all $t$.",
            ].join("\n"),
            scores: { strategy: 1, justified: 1, conclusion: 0 },
            failsAt: 2,
            failure: "quantifier-slip",
          },
          {
            label: "adds instead of multiplying",
            answer: [
              "$A(t + d) = A(t) + A(d)$, since the times add.",
              "$A(d) = 2A_0$, so $A(t+d) = A(t) + 2A_0$, which is $2A(t)$.",
            ].join("\n"),
            scores: { strategy: 0, justified: 0, conclusion: 0 },
            failsAt: 1,
            failure: "unjustified-step",
          },
        ],
        hints: ["What does $A(d) = 2A_0$ tell you about $b^d$?", "Write $b^{t+d}$ as a product of two powers."],
      },
    ),
  }),
];

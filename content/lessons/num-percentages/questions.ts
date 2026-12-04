import "server-only";
import { proof } from "@/content/make";
import { written } from "@/engine/learn/items";

/** The questions written for Percentages and growth, each served as written. */
export const questions = [
  written({
    id: "pc-to-fraction",
    concept: "num.percentages",
    mode: "fluency",
    difficulty: -1,
    seconds: 30,
    slot: "pc-to-fraction",
    prompt: "Write 35% as a fraction in simplest form.",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "\\frac{7}{20}", form: "fraction" },
    wrong: ["\\frac{35}{100}", "\\frac{7}{2}", "\\frac{7}{10}"],
    explanation: "35% is 35/100. The gcd of 35 and 100 is 5, so it simplifies to 7/20.",
    hints: ["35% is 35 over 100.", "Simplify by the gcd."],
  }),
  written({
    id: "pc-left",
    concept: "num.percentages",
    mode: "reasoning",
    seconds: 75,
    difficulty: 0,
    slot: "pc-to-fraction",
    prompt:
      "A team spends $\\tfrac{3}{8}$ of its compute budget on training and $\\tfrac{1}{4}$ on evaluation. What percentage of the budget is left?",
    question: { kind: "number" },
    key: { kind: "number", value: 37.5 },
    explanation: "Spent: 3/8 + 1/4 = 3/8 + 2/8 = 5/8. Left: 1 − 5/8 = 3/8. As a percentage, 3/8 × 100 = 37.5%.",
    hints: ["Add 3/8 and 1/4 to find what is spent.", "Take it from 1, then multiply by 100."],
  }),
  written({
    id: "pc-sixth",
    concept: "num.percentages",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "pc-to-fraction",
    prompt: "Write $\\tfrac{1}{6}$ as a percentage, to 1 decimal place.",
    question: { kind: "number" },
    key: { kind: "number", value: 16.7 },
    wrong: ["16.6", "16.67", "6"],
    explanation:
      "1/6 × 100 = 100/6 = 16.666..., recurring, because 6 has the prime 3. To 1 decimal place that is 16.7%.",
    hints: ["Work out 100 ÷ 6.", "Does it stop or recur? Round to 1 decimal place."],
  }),
  written({
    id: "pc-of",
    concept: "num.percentages",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "pc-of",
    prompt: "What is 18% of 2,450?",
    question: { kind: "number" },
    key: { kind: "number", value: 441 },
    wrong: ["136.1", "4410", "44.1"],
    explanation:
      "10% of 2,450 is 245 and 1% is 24.5, so 8% is 196. Then 18% is 245 + 196 = 441. Or 0.18 × 2,450 = 441.",
    hints: ["10% of 2,450 is 245.", "18% is 10% plus 8%."],
  }),
  written({
    id: "pc-change",
    concept: "num.percentage-change",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "pc-change",
    prompt: "A model's loss falls from 2.5 to 2.1. What is the percentage decrease?",
    question: { kind: "number" },
    key: { kind: "number", value: 16 },
    wrong: ["19", "40", "84"],
    explanation:
      "The loss fell by 2.5 − 2.1 = 0.4. As a share of where it started, 0.4 ÷ 2.5 = 0.16, which is a 16% decrease.",
    hints: ["Find the fall first.", "Divide by the starting loss."],
  }),
  written({
    id: "pc-points",
    concept: "num.percentage-change",
    mode: "reasoning",
    seconds: 75,
    difficulty: 0.5,
    slot: "pc-points",
    version: "2",
    prompt:
      "A model's accuracy rises from 80% to 92%, a rise of 12 percentage points. By what per cent did its accuracy rise?",
    question: { kind: "number" },
    key: { kind: "number", value: 15 },
    check: "(92 - 80) / 80 * 100",
    explanation:
      "92 − 80 = 12, so accuracy rose by 12 percentage points. As a change relative to where it started, 12 ÷ 80 = 0.15, a 15 per cent rise. The two figures answer different questions.",
    hints: ["Subtract for percentage points.", "Divide that by the starting value for per cent."],
  }),
  written({
    id: "pc-multiplier",
    concept: "num.percentage-change",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 45,
    slot: "pc-multiplier",
    prompt: "A cloud plan costs ₹1,250 a month and the price rises by 8%. What is the new price, in rupees?",
    question: { kind: "number" },
    key: { kind: "number", value: 1350 },
    wrong: ["100", "1258", "1150"],
    explanation: "An 8% rise multiplies by 1 + 0.08 = 1.08. ₹1,250 × 1.08 = ₹1,350.",
    hints: ["The multiplier for an 8% rise is 1.08."],
  }),
  written({
    id: "pc-reverse",
    concept: "num.percentage-change",
    mode: "reasoning",
    seconds: 75,
    difficulty: 0.5,
    slot: "pc-reverse",
    prompt: "After a 20% discount, a laptop costs ₹56,000. What was its price before the discount, in rupees?",
    question: { kind: "number" },
    key: { kind: "number", value: 70000 },
    explanation:
      "A 20% discount multiplies the original price by 0.8, so the original times 0.8 is ₹56,000. Undo it by dividing: 56,000 ÷ 0.8 = ₹70,000. Adding 20% to ₹56,000 would give ₹67,200, which is wrong.",
    hints: ["What is the multiplier for a 20% discount?", "Divide by it to undo it."],
  }),
  written({
    id: "pc-up-down",
    concept: "num.compound",
    mode: "reasoning",
    seconds: 75,
    difficulty: 0,
    slot: "pc-reverse",
    version: "2",
    prompt:
      "A share price rises by 10% one day and falls by 10% the next. Where does it end, as a percentage of its price at the start?",
    question: { kind: "number" },
    key: { kind: "number", value: 99 },
    check: "1.1 * 0.9 * 100",
    explanation:
      "The multipliers are 1.1 and 0.9, and 1.1 × 0.9 = 0.99. So it ends at 99% of where it started: 1 per cent lower. The fall is 10% of a larger amount than the rise was.",
    hints: ["Write each change as a multiplier.", "Multiply the two multipliers."],
  }),
  written({
    id: "pc-compound",
    concept: "num.compound",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 60,
    slot: "pc-compound",
    prompt:
      "₹10,000 is put in a deposit paying 8% a year, compounded each year. What is it worth after 3 years, to the nearest rupee?",
    question: { kind: "number" },
    key: { kind: "number", value: 12597, tolerance: 0.5 },
    wrong: ["12400", "11664", "13605"],
    explanation:
      "Each year multiplies the balance by 1.08, so after 3 years it is 10,000 × 1.08³ = 10,000 × 1.259712 = ₹12,597.12, which is ₹12,597 to the nearest rupee. Simple interest would give only ₹12,400.",
    hints: ["The multiplier for one year is 1.08.", "Use it three times: 1.08³."],
  }),
  written({
    id: "pc-times-four",
    concept: "num.compound",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "pc-compound",
    prompt:
      "The compute used to train frontier models has grown about 4 times each year. What percentage increase per year is that?",
    question: { kind: "number" },
    key: { kind: "number", value: 300 },
    wrong: ["400", "4", "40"],
    explanation:
      "Multiplying by 4 is multiplying by 1 + 3, so the increase is 3 times the old amount: a 300% increase each year. A 100% increase would only double it.",
    hints: ["Multiplying by 4 is multiplying by 1 + something.", "What percentage is that something?"],
  }),
  written({
    id: "pc-python",
    concept: "num.compound",
    mode: "reasoning",
    seconds: 105,
    difficulty: 0.5,
    slot: "pc-python",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `balance = 10000 * 1.08 ** 3
print(round(balance, 2))
print(f"{0.375:.1%}")
`,
    },
    key: {
      kind: "output",
      expected: `12597.12
37.5%`,
    },
    explanation:
      "1.08 ** 3 is the multiplier for three years, so balance is the compound total, rounded to 2 places. The format .1% multiplies by 100, adds a per cent sign and keeps 1 decimal place.",
    hints: ["10,000 × 1.08³ is the compound total.", "0.375 × 100 is 37.5."],
  }),
  written({
    id: "pc-proof-up-down",
    concept: "num.percentage-change",
    mode: "reasoning",
    difficulty: 1,
    slot: "pc-reverse",
    ...proof(
      "Let $0 < p < 100$. Prove that increasing a positive amount by $p\\%$ and then decreasing the result by $p\\%$ always leaves less than the amount you started with.",
      {
        rubric: [
          {
            criterion: "strategy",
            guide:
              "Uses multipliers: the rise multiplies by $1 + \\frac{p}{100}$ and the fall by $1 - \\frac{p}{100}$; any other route that works earns full marks too.",
          },
          {
            criterion: "justified",
            guide:
              "Multiplies the two multipliers out correctly to $1 - \\frac{p^2}{10000}$, or otherwise shows that their product is less than 1.",
          },
          {
            criterion: "conclusion",
            guide:
              "Concludes that the final amount, the starting amount times a number less than 1, is less than it, using that the amount and $p$ are positive.",
          },
        ],
        solution: [
          "Let the amount be $x > 0$. A rise of $p\\%$ multiplies by $1 + \\frac{p}{100}$, giving $x\\left(1 + \\frac{p}{100}\\right)$.",
          "A fall of $p\\%$ then multiplies that by $1 - \\frac{p}{100}$, giving $x\\left(1 + \\frac{p}{100}\\right)\\left(1 - \\frac{p}{100}\\right)$.",
          "Multiplying out, $\\left(1 + \\frac{p}{100}\\right)\\left(1 - \\frac{p}{100}\\right) = 1 - \\frac{p}{100} + \\frac{p}{100} - \\frac{p^2}{10000} = 1 - \\frac{p^2}{10000}$.",
          "Since $p > 0$, $\\frac{p^2}{10000} > 0$, so the multiplier $1 - \\frac{p^2}{10000}$ is less than 1.",
          "Since $x > 0$, $x$ times a number less than 1 is less than $x$, so the final amount is less than $x$.",
        ].join("\n"),
        alternatives: [
          "Compare the changes: the rise adds $\\frac{p}{100}x$, and the fall takes away $\\frac{p}{100}$ of the bigger amount $x\\left(1 + \\frac{p}{100}\\right)$, so it takes away more than was added.",
        ],
        anchors: [
          {
            label: "complete",
            answer: [
              "The two changes multiply $x$ by $\\left(1 + \\frac{p}{100}\\right)\\left(1 - \\frac{p}{100}\\right) = 1 - \\frac{p^2}{10000}$.",
              "As $p > 0$, this multiplier is less than 1.",
              "So for $x > 0$ the result is less than $x$.",
            ].join("\n"),
            scores: { strategy: 2, justified: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "one example",
            answer: "Start with 100. Up 10% is 110, and down 10% is 99.\nSo you always end with less.",
            scores: { strategy: 0, justified: 0, conclusion: 0 },
            failsAt: 2,
            failure: "quantifier-slip",
          },
          {
            label: "right idea, a step unjustified",
            answer: "The fall is $p\\%$ of a bigger number than the rise was.\nSo you end with less.",
            scores: { strategy: 2, justified: 1, conclusion: 1 },
            failsAt: 1,
            failure: "unjustified-step",
          },
        ],
        hints: [
          "Write each change as a multiplier.",
          "Multiply the two multipliers together and simplify.",
          "Is the product bigger or smaller than 1, and why?",
        ],
      },
    ),
  }),
  written({
    id: "pc-proof-compound",
    concept: "num.compound",
    mode: "reasoning",
    difficulty: 1.2,
    slot: "pc-compound",
    ...proof(
      "Let $p$ and $q$ be positive. Prove that a rise of $p\\%$ followed by a rise of $q\\%$ gives the same result as a rise of $q\\%$ followed by $p\\%$, and that either way the total rise is more than $(p + q)\\%$.",
      {
        rubric: [
          {
            criterion: "claim",
            guide:
              "Proves both parts of the claim: the order does not matter, and the total rise is more than $(p + q)\\%$.",
          },
          {
            criterion: "justified",
            guide:
              "Uses the multipliers $1 + \\frac{p}{100}$ and $1 + \\frac{q}{100}$, the commutative law for the order, and multiplies them out correctly for the size.",
          },
          {
            criterion: "conclusion",
            guide:
              "Concludes from the extra term $\\frac{pq}{10000} > 0$ that the combined multiplier is more than $1 + \\frac{p + q}{100}$, which would be a rise of exactly $(p + q)\\%$.",
          },
        ],
        solution: [
          "A rise of $p\\%$ multiplies by $1 + \\frac{p}{100}$, and a rise of $q\\%$ by $1 + \\frac{q}{100}$.",
          "Rising by $p\\%$ then $q\\%$ multiplies an amount by $\\left(1 + \\frac{p}{100}\\right)\\left(1 + \\frac{q}{100}\\right)$, and the other order by $\\left(1 + \\frac{q}{100}\\right)\\left(1 + \\frac{p}{100}\\right)$.",
          "By the commutative law these two products are equal, so the order does not matter.",
          "Multiplying out, $\\left(1 + \\frac{p}{100}\\right)\\left(1 + \\frac{q}{100}\\right) = 1 + \\frac{p + q}{100} + \\frac{pq}{10000}$.",
          "Since $p$ and $q$ are positive, $\\frac{pq}{10000} > 0$, so the multiplier is more than $1 + \\frac{p + q}{100}$.",
          "A multiplier of $1 + \\frac{p + q}{100}$ is a rise of exactly $(p + q)\\%$, so the total rise is more than $(p + q)\\%$.",
        ].join("\n"),
        anchors: [
          {
            label: "complete",
            answer: [
              "The rises multiply by $1 + \\frac{p}{100}$ and $1 + \\frac{q}{100}$, and multiplication does not care about order.",
              "$\\left(1 + \\frac{p}{100}\\right)\\left(1 + \\frac{q}{100}\\right) = 1 + \\frac{p + q}{100} + \\frac{pq}{10000}$.",
              "$\\frac{pq}{10000} > 0$, so the total rise is more than $(p + q)\\%$.",
            ].join("\n"),
            scores: { claim: 2, justified: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "the order only",
            answer: [
              "The rises multiply by $1 + \\frac{p}{100}$ and $1 + \\frac{q}{100}$.",
              "Multiplication is commutative, so the order of the two rises does not matter.",
              "That proves the claim.",
            ].join("\n"),
            scores: { claim: 1, justified: 2, conclusion: 0 },
            failsAt: 3,
            failure: "missing-case",
          },
          {
            label: "adds the percentages",
            answer:
              "Rising by $p\\%$ then $q\\%$ is a rise of $(p + q)\\%$ in either order, since addition does not care about order.",
            scores: { claim: 1, justified: 0, conclusion: 0 },
            failsAt: 1,
            failure: "non-sequitur",
          },
        ],
        hints: [
          "Write each rise as a multiplier.",
          "Which law says the order of a multiplication does not matter?",
          "Multiply the two brackets out. What is left over beyond 1 + (p + q)/100?",
        ],
      },
    ),
  }),
  written({
    id: "pc-proof-swap",
    concept: "num.percentages",
    mode: "reasoning",
    difficulty: 0.9,
    slot: "pc-of",
    ...proof("Prove that for any numbers $x$ and $y$, $x\\%$ of $y$ is equal to $y\\%$ of $x$.", {
      rubric: [
        {
          criterion: "definitions",
          guide:
            "Uses that $x\\%$ means $\\tfrac{x}{100}$, so $x\\%$ of $y$ is $\\tfrac{x}{100} \\times y$, and $y\\%$ of $x$ is $\\tfrac{y}{100} \\times x$.",
        },
        {
          criterion: "justified",
          guide:
            "Rewrites both as $\\tfrac{xy}{100}$, naming the reason: the rule for multiplying by a fraction, and that the order of multiplying does not matter.",
        },
        {
          criterion: "conclusion",
          guide: "Concludes that the two are equal for every $x$ and $y$.",
        },
      ],
      solution: [
        "A percentage is a fraction out of a hundred, so $x\\%$ of $y$ is $\\tfrac{x}{100} \\times y = \\tfrac{x \\times y}{100}$.",
        "In the same way, $y\\%$ of $x$ is $\\tfrac{y}{100} \\times x = \\tfrac{y \\times x}{100}$.",
        "The order of multiplying does not matter, so $x \\times y = y \\times x$, and the two fractions are the same.",
        "So $x\\%$ of $y$ equals $y\\%$ of $x$, for every $x$ and $y$.",
      ].join("\n"),
      anchors: [
        {
          label: "complete",
          answer: [
            "$x\\%$ of $y$ is $\\tfrac{x}{100} \\times y = \\tfrac{xy}{100}$.",
            "$y\\%$ of $x$ is $\\tfrac{y}{100} \\times x = \\tfrac{yx}{100}$, and $yx = xy$.",
            "So they are equal.",
          ].join("\n"),
          scores: { definitions: 2, justified: 2, conclusion: 2 },
          failsAt: null,
        },
        {
          label: "one example",
          answer: "$8\\%$ of 50 is 4, and $50\\%$ of 8 is 4.\nSo they are always equal.",
          scores: { definitions: 0, justified: 0, conclusion: 1 },
          failsAt: 2,
          failure: "quantifier-slip",
        },
        {
          label: "names a law without the percentages",
          answer: "Multiplying can be done in any order.\nSo $x\\%$ of $y$ is $y\\%$ of $x$.",
          scores: { definitions: 0, justified: 1, conclusion: 1 },
          failsAt: 2,
          failure: "unjustified-step",
        },
      ],
      hints: [
        "Write x per cent as a fraction.",
        "Write x per cent of y as a multiplication, and y per cent of x as another.",
        "Does the order of multiplying matter?",
      ],
    }),
  }),
];

import "server-only";
import { proof } from "@/content/make";
import { written } from "@/engine/learn/items";

/** The questions written for Fractions as decimals, each served as written. */
export const questions = [
  written({
    id: "de-to-decimal",
    concept: "num.fraction-decimal",
    mode: "fluency",
    difficulty: -1,
    seconds: 30,
    slot: "de-to-decimal",
    prompt: "Write $\\tfrac{7}{8}$ as a decimal.",
    question: { kind: "number" },
    key: { kind: "number", value: 0.875 },
    wrong: ["0.78", "1.143", "0.87"],
    explanation:
      "Divide 7 by 8: 70 ÷ 8 is 8 remainder 6, 60 ÷ 8 is 7 remainder 4, 40 ÷ 8 is 5 remainder 0. So 0.875. Or: 7/8 = 875/1000, since 8 × 125 = 1000.",
    hints: ["Divide 7 by 8.", "Or multiply top and bottom by 125."],
  }),
  written({
    id: "de-to-fraction",
    concept: "num.fraction-decimal",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "de-to-fraction",
    prompt: "Write 0.36 as a fraction in simplest form.",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "\\frac{9}{25}", form: "fraction" },
    wrong: ["\\frac{36}{10}", "\\frac{18}{50}", "\\frac{9}{20}"],
    explanation: "0.36 is 36 hundredths, 36/100. The gcd of 36 and 100 is 4, so it simplifies to 9/25.",
    hints: ["0.36 is 36 hundredths.", "Divide top and bottom by their gcd."],
  }),
  written({
    id: "de-round",
    concept: "num.fraction-decimal",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "de-to-fraction",
    prompt: "Write $\\tfrac{2}{7}$ as a decimal rounded to 3 decimal places.",
    question: { kind: "number" },
    key: { kind: "number", value: 0.286 },
    wrong: ["0.285", "0.29", "0.2857"],
    explanation:
      "2 ÷ 7 = 0.285714..., repeating. To 3 decimal places, keep 285 and look at the next digit, 7: that rounds the 5 up, giving 0.286.",
    hints: ["Divide 2 by 7 to four decimal places.", "Look at the fourth digit to decide."],
  }),
  written({
    id: "de-period",
    concept: "num.recurring-decimals",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "de-period",
    prompt: "How many digits are in the repeating block of $\\tfrac{1}{7}$?",
    question: { kind: "number" },
    key: { kind: "number", value: 6 },
    wrong: ["7", "3", "5"],
    explanation:
      "1/7 = 0.142857142857..., and the block 142857 repeats. The long division meets the remainders 3, 2, 6, 4, 5, 1 and is then back where it started, so the block has 6 digits. Dividing by 7 can leave only 6 non-zero remainders, so it could not be longer.",
    hints: ["Follow the remainders in the table.", "When does the remainder return to 1?"],
  }),
  written({
    id: "de-digit",
    concept: "num.recurring-decimals",
    mode: "reasoning",
    seconds: 75,
    difficulty: 0.5,
    slot: "de-period",
    prompt: "What is the 20th digit after the point in $\\tfrac{1}{7}$?",
    question: { kind: "number" },
    key: { kind: "number", value: 4 },
    explanation:
      "The digits repeat in blocks of 6: 142857. 20 = 3 × 6 + 2, so after three whole blocks the 20th digit is the 2nd of the block, which is 4.",
    hints: ["The block 142857 has 6 digits.", "Work out 20 mod 6 to find the place within a block."],
  }),
  written({
    id: "de-which-stops",
    concept: "num.recurring-decimals",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "de-which-stops",
    prompt: "Which of these fractions has a terminating decimal?",
    question: { kind: "choice", options: ["7/40", "5/12", "2/15", "4/21"] },
    key: { kind: "choice", correct: 0, options: 4 },
    explanation:
      "Each is in simplest form, so look at the denominators. 40 = 2³ × 5 has only 2s and 5s, so 7/40 stops: it is 175/1000 = 0.175. 12 has a 3, 15 has a 3, and 21 has a 3 and a 7, so the others recur.",
    hints: ["Factorise each denominator.", "Look for any prime other than 2 and 5."],
  }),
  written({
    id: "de-simplest",
    concept: "num.recurring-decimals",
    mode: "reasoning",
    seconds: 75,
    difficulty: 0.5,
    slot: "de-simplest",
    version: "2",
    prompt:
      "The denominator of $\\tfrac{21}{56}$ has the prime factor 7, yet its decimal stops. Write $\\tfrac{21}{56}$ as a decimal.",
    question: { kind: "number" },
    key: { kind: "number", value: 0.375 },
    check: "21 / 56",
    explanation:
      "The rule is about the simplest form. 21 and 56 share the factor 7, and 21/56 = 3/8. 8 = 2³, so it stops: 0.375. The 7 in 56 cancels and never matters.",
    hints: ["Do 21 and 56 share a factor?", "Simplify, then factorise the denominator."],
  }),
  written({
    id: "de-back",
    concept: "num.recurring-to-fraction",
    mode: "fluency",
    difficulty: 0,
    seconds: 60,
    slot: "de-back",
    prompt: "Write $0.\\overline{36} = 0.363636\\ldots$ as a fraction in simplest form.",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "\\frac{4}{11}", form: "fraction" },
    wrong: ["\\frac{9}{25}", "\\frac{36}{99}", "\\frac{2}{5}"],
    explanation:
      "Let x = 0.363636... The block has 2 digits, so 100x = 36.363636... Subtract: 99x = 36, so x = 36/99, which simplifies to 4/11.",
    hints: ["The block has 2 digits, so multiply by 100.", "Subtract x from 100x."],
  }),
  written({
    id: "de-back-late",
    concept: "num.recurring-to-fraction",
    mode: "reasoning",
    seconds: 105,
    difficulty: 0.5,
    slot: "de-back-late",
    prompt: "Write $0.1\\overline{6} = 0.1666\\ldots$ as a fraction in simplest form.",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "\\frac{1}{6}", form: "fraction" },
    explanation:
      "Let x = 0.1666... Then 10x = 1.666... and 100x = 16.666..., which have the same tail. Subtract: 90x = 15, so x = 15/90 = 1/6.",
    hints: ["Compare 10x = 1.666... and 100x = 16.666...", "Subtract them: what is 90x?"],
  }),
  written({
    id: "de-nines",
    concept: "num.recurring-to-fraction",
    mode: "reasoning",
    seconds: 75,
    difficulty: 0.5,
    slot: "de-back-late",
    version: "2",
    prompt: "Apply the trick to $0.\\overline{9} = 0.999\\ldots$. What number is it, exactly?",
    question: { kind: "number" },
    key: { kind: "number", value: 1 },
    check: "9 / 9",
    explanation:
      "Let x = 0.999... Then 10x = 9.999..., and subtracting gives 9x = 9, so x = 1 exactly. Two different numbers have numbers between them, and there is no number between 0.999... and 1. They are one number written two ways.",
    hints: ["Let x = 0.999... and work out 10x − x.", "What number is between 0.999... and 1?"],
  }),
  written({
    id: "de-binary",
    concept: "num.recurring-decimals",
    mode: "reasoning",
    seconds: 75,
    difficulty: 1,
    slot: "de-binary",
    version: "2",
    prompt: "Written in binary, $\\tfrac{3}{16}$ stops. How many binary digits does it have after the point?",
    question: { kind: "number" },
    key: { kind: "number", value: 4 },
    check: "len(bin(3)[2:].zfill(4))",
    explanation:
      "In base 2, a fraction in simplest form stops exactly when its denominator is a power of 2, the prime of base 2. 16 = 2⁴, so 3/16 needs four binary places: it is 0.0011 in binary, which is 1/8 + 1/16. A fraction such as 1/10, 1/3 or 2/5 brings in another prime, so its binary digits never stop.",
    hints: ["Factorise the denominator.", "Each binary place is half the one before: 1/2, 1/4, 1/8, 1/16."],
  }),
  written({
    id: "de-proof-ninths",
    concept: "num.recurring-to-fraction",
    mode: "reasoning",
    difficulty: 0.9,
    slot: "de-back",
    ...proof(
      "Let $d$ be a digit from 1 to 9. Prove that the recurring decimal $0.\\overline{d} = 0.ddd\\ldots$ equals $\\frac{d}{9}$.",
      {
        rubric: [
          {
            criterion: "strategy",
            guide: "Calls the decimal $x$ and multiplies by 10, so that the endless tails line up.",
          },
          {
            criterion: "justified",
            guide:
              "Says why subtracting cancels the tails exactly: after the point, $10x = d.ddd\\ldots$ has the same digits as $x$, $d$ in every place.",
          },
          {
            criterion: "conclusion",
            guide: "Solves $9x = d$ to reach $x = \\frac{d}{9}$.",
          },
        ],
        solution: [
          "Let $x = 0.ddd\\ldots$, with the digit $d$ repeating for ever.",
          "Multiplying by 10 moves every digit one place to the left: $10x = d.ddd\\ldots$",
          "After the point, $10x$ and $x$ have the same digits, $d$ in every place, so their tails are equal.",
          "Subtracting, the tails cancel: $10x - x = d$, so $9x = d$.",
          "Dividing both sides by 9, $x = \\frac{d}{9}$.",
        ].join("\n"),
        anchors: [
          {
            label: "complete",
            answer: [
              "Let $x = 0.ddd\\ldots$ Then $10x = d.ddd\\ldots$, with the same digits after the point.",
              "So the tails cancel when we subtract: $10x - x = d$.",
              "$9x = d$, so $x = \\frac{d}{9}$.",
            ].join("\n"),
            scores: { strategy: 2, justified: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "one example",
            answer: "$0.\\overline{3} = \\frac{1}{3} = \\frac{3}{9}$.\nSo $0.\\overline{d} = \\frac{d}{9}$.",
            scores: { strategy: 0, justified: 0, conclusion: 1 },
            failsAt: 2,
            failure: "quantifier-slip",
          },
          {
            label: "subtracts without saying why the tails cancel",
            answer: "Let $x = 0.ddd\\ldots$\nThen $10x = d.ddd\\ldots$\nSo $9x = d$ and $x = \\frac{d}{9}$.",
            scores: { strategy: 2, justified: 1, conclusion: 2 },
            failsAt: 3,
            failure: "unjustified-step",
          },
        ],
        hints: [
          "Give the decimal a name, such as x.",
          "Multiply by 10. What happens to the digits after the point?",
          "Subtract so that the endless tails cancel.",
        ],
      },
    ),
  }),
  written({
    id: "de-proof-stops",
    concept: "num.recurring-decimals",
    mode: "reasoning",
    difficulty: 1.3,
    slot: "de-simplest",
    ...proof(
      "Prove that a fraction whose denominator is $2^m \\times 5^n$, for whole numbers $m$ and $n$, has a terminating decimal.",
      {
        rubric: [
          {
            criterion: "strategy",
            guide:
              "Turns the fraction into an equivalent one over a power of ten, by multiplying top and bottom so that the powers of 2 and 5 match.",
          },
          {
            criterion: "justified",
            guide:
              "Chooses a multiplier that works and is a whole number, such as $2^{k - m} \\times 5^{k - n}$ with $k$ the larger of $m$ and $n$, and checks that the denominator becomes a power of ten.",
          },
          {
            criterion: "conclusion",
            guide: "Concludes that a whole number over $10^k$ has a decimal that stops after at most $k$ digits.",
          },
        ],
        solution: [
          "Let the fraction be $\\frac{a}{2^m \\times 5^n}$, and let $k$ be the larger of $m$ and $n$.",
          "Multiply top and bottom by $2^{k - m} \\times 5^{k - n}$, a whole number since $k \\ge m$ and $k \\ge n$.",
          "The denominator becomes $2^m \\times 5^n \\times 2^{k - m} \\times 5^{k - n} = 2^k \\times 5^k = 10^k$.",
          "By equivalent fractions, $\\frac{a}{2^m \\times 5^n} = \\frac{a \\times 2^{k - m} \\times 5^{k - n}}{10^k}$, a whole number over $10^k$.",
          "Dividing a whole number by $10^k$ moves its digits $k$ places to the right of the point, so the decimal stops after at most $k$ digits.",
        ].join("\n"),
        alternatives: [
          "Multiply top and bottom by $2^n \\times 5^m$ instead, which makes the denominator $2^{m + n} \\times 5^{m + n} = 10^{m + n}$.",
        ],
        anchors: [
          {
            label: "complete",
            answer: [
              "Let $k = \\max(m, n)$ and multiply top and bottom by $2^{k - m} 5^{k - n}$, a whole number.",
              "The denominator becomes $2^k 5^k = 10^k$, and the fraction is unchanged.",
              "A whole number over $10^k$ is a decimal with at most $k$ digits after the point, so it stops.",
            ].join("\n"),
            scores: { strategy: 2, justified: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "examples only",
            answer:
              "$\\frac{1}{8} = 0.125$, $\\frac{1}{20} = 0.05$ and $\\frac{3}{40} = 0.075$ all stop.\nSo every such fraction stops.",
            scores: { strategy: 0, justified: 0, conclusion: 0 },
            failsAt: 2,
            failure: "quantifier-slip",
          },
          {
            label: "restates the rule",
            answer: "The denominator has no primes but 2 and 5, so the decimal stops, as the lesson says.",
            scores: { strategy: 0, justified: 0, conclusion: 1 },
            failsAt: 1,
            failure: "circular-step",
          },
        ],
        hints: [
          "A terminating decimal is a whole number over a power of ten. Aim for that.",
          "What must you multiply 2^m × 5^n by to get a power of ten?",
          "Make the powers of 2 and of 5 equal.",
        ],
      },
    ),
  }),
  written({
    id: "de-proof-over-power",
    concept: "num.fraction-decimal",
    mode: "reasoning",
    difficulty: 1.1,
    slot: "de-to-fraction",
    ...proof(
      "Prove that every decimal between 0 and 1 with $k$ digits after the point is a fraction with denominator $10^k$: that $0.d_1 d_2 \\ldots d_k = \\tfrac{N}{10^k}$, where $N$ is the whole number whose digits are $d_1 d_2 \\ldots d_k$.",
      {
        rubric: [
          {
            criterion: "definitions",
            guide:
              "Writes the decimal by place value, $\\tfrac{d_1}{10} + \\tfrac{d_2}{10^2} + \\cdots + \\tfrac{d_k}{10^k}$: the $i$th digit after the point is worth $\\tfrac{1}{10^i}$ of it.",
          },
          {
            criterion: "justified",
            guide:
              "Puts every term over the common denominator $10^k$, using $\\tfrac{d_i}{10^i} = \\tfrac{d_i \\times 10^{k-i}}{10^k}$, and adds the numerators.",
          },
          {
            criterion: "conclusion",
            guide:
              "Recognises the numerator $d_1 \\times 10^{k-1} + \\cdots + d_{k-1} \\times 10 + d_k$ as the place-value form of $N$, so the decimal is $\\tfrac{N}{10^k}$.",
          },
        ],
        solution: [
          "By place value, $0.d_1 d_2 \\ldots d_k = \\tfrac{d_1}{10} + \\tfrac{d_2}{10^2} + \\cdots + \\tfrac{d_k}{10^k}$.",
          "Multiplying the top and bottom of $\\tfrac{d_i}{10^i}$ by $10^{k-i}$ gives the equivalent fraction $\\tfrac{d_i \\times 10^{k-i}}{10^k}$.",
          "So the decimal is $\\tfrac{d_1 \\times 10^{k-1} + d_2 \\times 10^{k-2} + \\cdots + d_k}{10^k}$.",
          "By place value, the top is the whole number with digits $d_1 d_2 \\ldots d_k$, which is $N$. So $0.d_1 d_2 \\ldots d_k = \\tfrac{N}{10^k}$.",
        ].join("\n"),
        anchors: [
          {
            label: "complete",
            answer: [
              "$0.d_1 \\ldots d_k = \\tfrac{d_1}{10} + \\cdots + \\tfrac{d_k}{10^k}$.",
              "Over $10^k$: $\\tfrac{d_i}{10^i} = \\tfrac{d_i 10^{k-i}}{10^k}$, so the sum is $\\tfrac{d_1 10^{k-1} + \\cdots + d_k}{10^k}$.",
              "The top is $N$ written by place value, so the decimal is $\\tfrac{N}{10^k}$.",
            ].join("\n"),
            scores: { definitions: 2, justified: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "skips the common denominator",
            answer:
              "$0.d_1 \\ldots d_k = \\tfrac{d_1}{10} + \\cdots + \\tfrac{d_k}{10^k}$.\nSo it is $\\tfrac{N}{10^k}$.",
            scores: { definitions: 2, justified: 0, conclusion: 1 },
            failsAt: 2,
            failure: "unjustified-step",
          },
          {
            label: "one example",
            answer:
              "$0.375 = \\tfrac{375}{1000} = \\tfrac{375}{10^3}$.\nSo every decimal with $k$ places is $\\tfrac{N}{10^k}$.",
            scores: { definitions: 0, justified: 0, conclusion: 1 },
            failsAt: 2,
            failure: "quantifier-slip",
          },
        ],
        hints: [
          "Write the decimal by place value: tenths, hundredths and so on.",
          "Put every term over the same denominator, 10 to the k.",
          "Read the numerator you get as a whole number. Which one is it?",
        ],
      },
    ),
  }),
];

import "server-only";
import { proof } from "@/content/make";
import { written } from "@/engine/learn/items";

/** The questions written for Place value and bases, each served as written. */
export const questions = [
  written({
    id: "pv-digit",
    concept: "num.place-value",
    mode: "fluency",
    difficulty: -2,
    seconds: 15,
    slot: "pv-digit",
    prompt: "In the number 47,302, how much is the digit 7 worth?",
    question: { kind: "number" },
    key: { kind: "number", value: 7000 },
    wrong: ["7", "700", "70000"],
    explanation:
      "In 47,302 the 7 sits in the thousands place, four places from the right, so it stands for 7 × 1000 = 7000.",
    hints: [
      "Count the places from the right: ones, tens, hundreds, and so on.",
      "The digit is worth its value times the size of its place.",
    ],
  }),
  written({
    id: "pv-expanded",
    concept: "num.place-value",
    mode: "fluency",
    difficulty: -1,
    seconds: 30,
    slot: "pv-digit",
    prompt: "Write $3 \\times 10^4 + 5 \\times 10^2 + 9$ as an ordinary number.",
    question: { kind: "number" },
    key: { kind: "number", value: 30509 },
    wrong: ["3509", "30059", "305009"],
    explanation:
      "3 ten-thousands, no thousands, 5 hundreds, no tens and 9 ones. The empty places still need a digit, 0, which gives 30509.",
    hints: [
      "Which places are missing from the sum? They still need a digit.",
      "Write the digits from the ten-thousands place down to the ones.",
    ],
  }),
  written({
    id: "pv-binary-read",
    concept: "num.binary",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "pv-binary-read",
    prompt: "What is $101101_2$ in decimal?",
    question: { kind: "number" },
    key: { kind: "number", value: 45 },
    wrong: ["101101", "53", "22"],
    explanation:
      "Reading from the right, the places are 1, 2, 4, 8, 16 and 32. The 1s sit on 32, 8, 4 and 1, and 32 + 8 + 4 + 1 = 45.",
    hints: [
      "Write the place values above the bits, starting with 1 on the right.",
      "Add the places where the bit is 1.",
    ],
  }),
  written({
    id: "pv-binary-write",
    concept: "num.binary",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "pv-binary-write",
    prompt: "Write 13 in binary. Type the bits only, such as 101.",
    question: { kind: "number" },
    key: { kind: "number", value: 1101 },
    wrong: ["1011", "1100", "111"],
    explanation:
      "13 = 8 + 4 + 1. That uses the 8, the 4 and the 1 but not the 2, so the bits from the 8 down are 1, 1, 0, 1: 1101.",
    hints: [
      "Which powers of two add up to 13?",
      "Mark each power from 8 down to 1 with a 1 if you used it and a 0 if not.",
    ],
  }),
  written({
    id: "pv-byte-max",
    concept: "num.bit-patterns",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 30,
    slot: "pv-byte-max",
    prompt: "What is the largest whole number 8 bits can hold?",
    question: { kind: "number" },
    key: { kind: "number", value: 255 },
    wrong: ["256", "128", "127"],
    explanation: "With every bit on, 8 bits make 128 + 64 + 32 + 16 + 8 + 4 + 2 + 1 = 255, one less than 2⁸ = 256.",
    hints: ["Switch every bit on.", "Or: how many patterns are there, and where does counting start?"],
  }),
  written({
    id: "pv-sixteen-bits",
    concept: "num.bit-patterns",
    mode: "reasoning",
    seconds: 75,
    difficulty: 0.5,
    slot: "pv-byte-max",
    prompt:
      "A number format used for model weights, fp16, has 16 bits. How many different bit patterns can 16 bits make?",
    question: { kind: "number" },
    key: { kind: "number", value: 65536 },
    explanation:
      "Each bit doubles the number of patterns, so 16 bits make 2¹⁶ = 65,536 different values, from 0 up to 65,535.",
    hints: ["Each extra bit doubles the number of patterns.", "Work out 2 to the power 16, perhaps as 256 times 256."],
  }),
  written({
    id: "pv-hex",
    concept: "num.hex",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "pv-hex",
    prompt: "What is $2A_{16}$ in decimal?",
    question: { kind: "number" },
    key: { kind: "number", value: 42 },
    wrong: ["210", "12", "32"],
    explanation:
      "In base sixteen the places are 16 and 1. 2A means 2 sixteens and A, which is ten, ones: 32 + 10 = 42.",
    hints: ["In base sixteen, the places are 16 and 1.", "A stands for ten."],
  }),
  written({
    id: "pv-literals",
    concept: "num.hex",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 60,
    slot: "pv-literals",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `print(0b1011)
print(0x1f)
print(1_000_000)
`,
    },
    key: {
      kind: "output",
      expected: `11
31
1000000`,
    },
    wrong: ["0b1011\n0x1f\n1_000_000", "1011\n1f\n1000000", "11\n31\n1_000_000"],
    explanation:
      "Python reads `0b1011` as binary, 8 + 2 + 1 = 11, and `0x1f` as hexadecimal, 16 + 15 = 31. Underscores are only for reading, like the commas in 1,000,000. print always shows numbers in decimal.",
    hints: ["Convert each one to decimal.", "Underscores in a number are ignored."],
  }),
  written({
    id: "pv-binary-sum",
    concept: "num.binary",
    mode: "reasoning",
    seconds: 75,
    difficulty: 0.5,
    slot: "pv-literals",
    version: "2",
    prompt: "What does this print?",
    question: {
      kind: "output",
      code: `print(0b100 + 0b100)
`,
    },
    key: { kind: "output", expected: "8" },
    explanation:
      "`0b100` is just another way of writing 4. Python adds the numbers, 4 + 4 = 8, and prints the result in decimal. How a number was written does not change what it is.",
    hints: ["What number is 0b100?", "print shows numbers in decimal, whatever base they were written in."],
  }),
  written({
    id: "pv-leading-zero",
    concept: "num.place-value",
    mode: "reasoning",
    seconds: 75,
    difficulty: 1,
    slot: "pv-leading-zero",
    version: "2",
    prompt: "What happens when this runs? Type what it prints, or the name of the error it stops with.",
    question: {
      kind: "word",
      code: `print(012)
`,
    },
    key: { kind: "word", expected: "SyntaxError" },
    explanation:
      "A decimal number with a leading zero is not valid Python 3. Older languages read 012 as base eight, and Python refuses rather than guess which you meant; write `0o12` for base eight.",
    hints: ["Is a leading zero allowed in a decimal number in Python 3?"],
    run: "error",
  }),
  written({
    id: "pv-proof-times-ten",
    concept: "num.place-value",
    mode: "reasoning",
    difficulty: 1,
    slot: "pv-digit",
    ...proof(
      "Prove that multiplying a whole number by 10 moves each of its digits one place to the left and puts a 0 in the ones place. Write the number's digits as $d_{n-1} \\ldots d_1\\, d_0$.",
      {
        rubric: [
          {
            criterion: "definitions",
            guide:
              "Writes the number by place value as $d_{n-1} \\times 10^{n-1} + \\cdots + d_1 \\times 10 + d_0$: each digit times the power of ten its place is worth.",
          },
          {
            criterion: "justified",
            guide:
              "Multiplies every term by 10 and uses $10 \\times 10^{i} = 10^{i+1}$, so each digit $d_i$ now multiplies the power of ten that the place to its left is worth.",
          },
          {
            criterion: "conclusion",
            guide:
              "Reads the result back as place value: $d_i$ now sits one place to the left, no digit is left for the ones place, so it holds 0, and the digits are $d_{n-1} \\ldots d_1\\, d_0\\, 0$.",
          },
        ],
        solution: [
          "By place value, $N = d_{n-1} \\times 10^{n-1} + \\cdots + d_1 \\times 10^{1} + d_0 \\times 10^{0}$.",
          "Multiplying by 10 multiplies each term by 10, and $10 \\times 10^{i} = 10^{i+1}$, so $10N = d_{n-1} \\times 10^{n} + \\cdots + d_1 \\times 10^{2} + d_0 \\times 10^{1}$.",
          "No term has $10^{0}$, so the ones place holds 0: $10N = d_{n-1} \\times 10^{n} + \\cdots + d_0 \\times 10^{1} + 0 \\times 10^{0}$.",
          "Each digit is still one of 0 to 9, so this is the place-value form of $10N$, with digits $d_{n-1} \\ldots d_1\\, d_0\\, 0$.",
          "So every digit has moved one place to the left, and the ones place holds 0.",
        ].join("\n"),
        anchors: [
          {
            label: "complete",
            answer: [
              "By place value, $N = d_{n-1} 10^{n-1} + \\cdots + d_1 10 + d_0$.",
              "So $10N = d_{n-1} 10^{n} + \\cdots + d_1 10^{2} + d_0 10$, because $10 \\times 10^{i} = 10^{i+1}$.",
              "Now $d_i$ multiplies $10^{i+1}$, the place one to its left, and nothing multiplies $10^{0}$, so the ones digit is 0.",
              "The digits are still 0 to 9, so $10N$ is written $d_{n-1} \\ldots d_0\\, 0$.",
            ].join("\n"),
            scores: { definitions: 2, justified: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "one example",
            answer:
              "$47 \\times 10 = 470$: the 4 and the 7 moved one place left and a 0 appeared.\nSo it works for every number.",
            scores: { definitions: 0, justified: 0, conclusion: 1 },
            failsAt: 2,
            failure: "quantifier-slip",
          },
          {
            label: "asserts the shift",
            answer: [
              "Write the number as $d_{n-1} \\ldots d_1 d_0$.",
              "Multiplying by 10 makes every digit worth ten times as much.",
              "So each digit moves one place to the left, and a 0 goes at the end.",
            ].join("\n"),
            scores: { definitions: 1, justified: 0, conclusion: 1 },
            failsAt: 3,
            failure: "unjustified-step",
          },
        ],
        hints: [
          "Write the number as a sum: each digit times the power of ten its place is worth.",
          "What does multiplying by 10 do to each power of ten?",
          "After multiplying, which power of ten has no digit in front of it?",
        ],
      },
    ),
  }),
  written({
    id: "pv-proof-odd",
    concept: "num.binary",
    mode: "reasoning",
    difficulty: 1,
    slot: "pv-binary-write",
    ...proof(
      "Prove that a whole number is odd exactly when the last bit of its binary form, the bit in the ones place, is 1.",
      {
        rubric: [
          {
            criterion: "definitions",
            guide:
              "Writes the number by place value in base two, $N = b_{n-1} 2^{n-1} + \\cdots + b_1 \\times 2 + b_0$, with every bit 0 or 1.",
          },
          {
            criterion: "justified",
            guide:
              "Shows that every place but the ones place is worth a multiple of 2, so $N = 2m + b_0$ for a whole number $m$.",
          },
          {
            criterion: "cases",
            guide:
              "Covers both values of the last bit, and so both directions: $b_0 = 1$ makes $N = 2m + 1$ odd, and $b_0 = 0$ makes $N = 2m$ even, so an odd number cannot end in 0.",
          },
          {
            criterion: "conclusion",
            guide: "Concludes that $N$ is odd exactly when its last bit is 1.",
          },
        ],
        solution: [
          "By place value, $N = b_{n-1} \\times 2^{n-1} + \\cdots + b_1 \\times 2 + b_0$, where each bit is 0 or 1.",
          "Every term except $b_0$ has a factor 2, so $N = 2m + b_0$, where $m = b_{n-1} \\times 2^{n-2} + \\cdots + b_1$ is a whole number.",
          "If $b_0 = 1$, then $N = 2m + 1$, which is odd.",
          "If $b_0 = 0$, then $N = 2m$, which is even, so not odd.",
          "The last bit is either 0 or 1, so $N$ is odd exactly when its last bit is 1.",
        ].join("\n"),
        anchors: [
          {
            label: "complete",
            answer: [
              "$N = b_{n-1}2^{n-1} + \\cdots + b_1 2 + b_0$ with each $b_i$ 0 or 1.",
              "All the places except the last are even, so $N = 2m + b_0$ for a whole number $m$.",
              "If $b_0 = 1$, $N = 2m + 1$ is odd; if $b_0 = 0$, $N = 2m$ is even.",
              "So $N$ is odd exactly when $b_0 = 1$.",
            ].join("\n"),
            scores: { definitions: 2, justified: 2, cases: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "one direction only",
            answer: [
              "$N = b_{n-1}2^{n-1} + \\cdots + b_1 2 + b_0$.",
              "Every place but the last is even, so $N = 2m + b_0$.",
              "If $b_0 = 1$ then $N = 2m + 1$ is odd.",
              "So $N$ is odd exactly when its last bit is 1.",
            ].join("\n"),
            scores: { definitions: 2, justified: 2, cases: 0, conclusion: 1 },
            failsAt: 4,
            failure: "missing-case",
          },
          {
            label: "examples only",
            answer:
              "$13 = 1101_2$ is odd and ends in 1, and $6 = 110_2$ is even and ends in 0.\nSo odd numbers are the ones that end in 1.",
            scores: { definitions: 0, justified: 0, cases: 0, conclusion: 1 },
            failsAt: 2,
            failure: "quantifier-slip",
          },
        ],
        hints: [
          "Write the number as a sum of bits times powers of two.",
          "Which of the places are worth an even amount?",
          "There are two directions: odd means the last bit is 1, and a last bit of 1 means odd.",
        ],
      },
    ),
  }),
  written({
    id: "pv-proof-half-start-with-one",
    concept: "num.bit-patterns",
    mode: "reasoning",
    difficulty: 1,
    slot: "pv-byte-max",
    ...proof(
      "Prove that, for every whole number $n \\ge 1$, exactly half of the $2^n$ patterns of $n$ bits start with a 1.",
      {
        rubric: [
          {
            criterion: "strategy",
            guide:
              "Matches each pattern that starts with 1 with the pattern of the other $n - 1$ bits after it, so that counting them is counting the patterns of $n - 1$ bits.",
          },
          {
            criterion: "justified",
            guide:
              "Uses the theorem that $n - 1$ bits make $2^{n-1}$ patterns (one empty rest when $n = 1$, and $2^0 = 1$), and that different rests give different patterns.",
          },
          {
            criterion: "conclusion",
            guide:
              "Concludes that $2^{n-1}$ patterns start with 1, and $2^{n-1} = \\tfrac{1}{2} \\times 2^n$, half of them all.",
          },
        ],
        solution: [
          "A pattern of $n$ bits that starts with 1 is a 1 followed by $n - 1$ more bits, and those can be any pattern of $n - 1$ bits.",
          "Different patterns of the last $n - 1$ bits give different patterns of $n$ bits, and every pattern that starts with 1 comes from one of them.",
          "So there are as many patterns starting with 1 as there are patterns of $n - 1$ bits: $2^{n-1}$, by the theorem on how many values fit. When $n = 1$ that is the single pattern 1, and $2^0 = 1$.",
          "All $n$ bits make $2^n = 2 \\times 2^{n-1}$ patterns, so the $2^{n-1}$ that start with 1 are exactly half of them.",
        ].join("\n"),
        anchors: [
          {
            label: "complete",
            answer: [
              "A pattern starting with 1 is a 1 followed by any pattern of the other $n - 1$ bits, and different rests give different patterns.",
              "There are $2^{n-1}$ patterns of $n - 1$ bits, so $2^{n-1}$ patterns start with 1.",
              "That is half of $2^n$, since $2^n = 2 \\times 2^{n-1}$.",
            ].join("\n"),
            scores: { strategy: 2, justified: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "assumes the halves are equal",
            answer:
              "The first bit is 0 or 1, two choices, so half the patterns start with 0 and half with 1.\nSo exactly half start with 1.",
            scores: { strategy: 1, justified: 0, conclusion: 1 },
            failsAt: 1,
            failure: "unjustified-step",
          },
          {
            label: "one example",
            answer:
              "With 3 bits, the patterns 100, 101, 110 and 111 start with 1: 4 of the 8.\nSo half of the patterns always start with 1.",
            scores: { strategy: 0, justified: 0, conclusion: 1 },
            failsAt: 2,
            failure: "quantifier-slip",
          },
        ],
        hints: [
          "A pattern that starts with 1 is a 1 with something after it. What can come after it?",
          "How many patterns do n - 1 bits make?",
          "Compare that count with 2 to the n.",
        ],
      },
    ),
  }),
  written({
    id: "pv-proof-byte-hex",
    concept: "num.hex",
    mode: "reasoning",
    difficulty: 1,
    slot: "pv-hex",
    ...proof(
      "Prove that two hexadecimal digits can write exactly the same whole numbers as eight bits, and say which numbers they are.",
      {
        rubric: [
          {
            criterion: "justified",
            guide:
              "Uses the theorem on how many values fit for both: $n$ digits in base $b$ write $b^n$ different numbers, none below 0 or above $b^n - 1$, so exactly the numbers from 0 to $b^n - 1$. Two hex digits write 0 to $16^2 - 1$; eight bits write 0 to $2^8 - 1$.",
          },
          {
            criterion: "strategy",
            guide: "Compares the two ranges through $16 = 2^4$, so $16^2 = 2^4 \\times 2^4 = 2^8$.",
          },
          {
            criterion: "conclusion",
            guide: "Concludes that both write exactly the whole numbers from 0 to 255.",
          },
        ],
        solution: [
          "By the theorem on how many values fit, two digits in base 16 make $16^2$ different patterns, and the largest number they write is $16^2 - 1$.",
          "Different patterns are different numbers, none of them below 0, so they write $16^2$ different whole numbers from 0 to $16^2 - 1$: every number in that range.",
          "In the same way, eight bits write every whole number from 0 to $2^8 - 1$, and no others.",
          "Since $16 = 2^4$, $16^2 = 2^4 \\times 2^4 = 2^8 = 256$.",
          "So both write exactly the whole numbers from 0 to 255.",
        ].join("\n"),
        anchors: [
          {
            label: "complete",
            answer: [
              "Two hex digits make $16^2$ patterns, each a different number from 0 up to the largest, $16^2 - 1$, so they write every number from 0 to $16^2 - 1$.",
              "Likewise eight bits write every number from 0 to $2^8 - 1$.",
              "$16^2 = (2^4)^2 = 2^8 = 256$, so both write exactly 0 to 255.",
            ].join("\n"),
            scores: { justified: 2, strategy: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "compares the largest only",
            answer: "$FF_{16} = 255$ and $11111111_2 = 255$.\nSo they write the same numbers.",
            scores: { justified: 0, strategy: 1, conclusion: 1 },
            failsAt: 2,
            failure: "unjustified-step",
          },
          {
            label: "counts patterns only",
            answer:
              "Two hex digits make $16^2 = 256$ patterns, and eight bits make $2^8 = 256$ patterns.\nSo they write the same numbers, 0 to 255.",
            scores: { justified: 1, strategy: 2, conclusion: 1 },
            failsAt: 2,
            failure: "unjustified-step",
          },
        ],
        hints: [
          "Use the theorem on how many values fit, once for base 16 and once for base 2.",
          "Which numbers can two hex digits write? Which can eight bits write?",
          "Write 16 as a power of 2.",
        ],
      },
    ),
  }),
];

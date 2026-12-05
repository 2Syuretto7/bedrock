import "server-only";
import { proof } from "@/content/make";
import { written } from "@/engine/learn/items";

/** The questions written for Sine, cosine and tangent, each served as written. */
export const questions = [
  // The ratios.
  written({
    id: "tg-opposite",
    concept: "geo.trig-ratios",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "tg-sides",
    prompt:
      "A right-angled triangle has a hypotenuse of 10 cm and an angle of $35^\\circ$. How long is the side opposite that angle, in centimetres to 2 decimal places?",
    question: { kind: "number" },
    key: { kind: "number", value: 5.74, tolerance: 0.005 },
    wrong: ["8.19", "7", "17.43"],
    explanation: "Opposite and hypotenuse mean sine: opp = 10 × sin 35° = 5.7357..., which is 5.74 cm.",
    hints: ["Which two sides are involved: the one you know and the one you want?", "sin θ = opp ÷ hyp."],
    check: "round(10 * __import__('math').sin(__import__('math').radians(35)), 2)",
  }),
  written({
    id: "tg-adjacent",
    concept: "geo.trig-ratios",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "tg-sides",
    prompt:
      "A right-angled triangle has a hypotenuse of 12 cm and an angle of $50^\\circ$. How long is the side adjacent to that angle, in centimetres to 2 decimal places?",
    question: { kind: "number" },
    key: { kind: "number", value: 7.71, tolerance: 0.005 },
    wrong: ["9.19", "14.3", "18.67"],
    explanation: "Adjacent and hypotenuse mean cosine: adj = 12 × cos 50° = 7.7134..., which is 7.71 cm.",
    hints: ["Which two sides are involved?", "cos θ = adj ÷ hyp."],
    check: "round(12 * __import__('math').cos(__import__('math').radians(50)), 2)",
  }),
  written({
    id: "tg-tangent",
    concept: "geo.trig-ratios",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "tg-sides",
    prompt:
      "In a right-angled triangle, the side adjacent to an angle of $40^\\circ$ is 8 cm. How long is the side opposite it, in centimetres to 2 decimal places?",
    question: { kind: "number" },
    key: { kind: "number", value: 6.71, tolerance: 0.005 },
    wrong: ["5.14", "9.53", "6.13"],
    explanation: "Opposite and adjacent mean tangent: opp = 8 × tan 40° = 6.7128..., which is 6.71 cm.",
    hints: ["Neither side is the hypotenuse.", "tan θ = opp ÷ adj."],
    check: "round(8 * __import__('math').tan(__import__('math').radians(40)), 2)",
  }),
  written({
    id: "tg-ratio",
    concept: "geo.trig-ratios",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "tg-sides",
    prompt:
      "A right-angled triangle has sides of 5 cm, 12 cm and 13 cm, and $\\theta$ is the angle opposite the 5 cm side. What is $\\cos\\theta$, to 2 decimal places?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.92, tolerance: 0.005 },
    wrong: ["0.38", "0.42", "2.4"],
    explanation: "The side adjacent to θ is 12 and the hypotenuse 13, so cos θ = 12/13 = 0.923..., which is 0.92.",
    hints: ["Which side is the hypotenuse, and which is next to θ?", "cos θ = adj ÷ hyp."],
    check: "round(12 / 13, 2)",
  }),
  written({
    id: "tg-cos-60",
    concept: "geo.trig-ratios",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 20,
    slot: "tg-exact",
    prompt: "What is $\\cos 60^\\circ$, exactly, as a decimal?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.5 },
    wrong: ["0.866", "2", "1.732"],
    explanation:
      "Half an equilateral triangle of side 2 has a hypotenuse of 2 and, next to its 60° angle, a side of 1, so cos 60° = 1/2 = 0.5.",
    hints: ["Picture half an equilateral triangle of side 2.", "Which side is next to the 60° angle?"],
    check: "round(__import__('math').cos(__import__('math').radians(60)), 9)",
  }),
  written({
    id: "tg-hypotenuse",
    concept: "geo.trig-ratios",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 75,
    slot: "tg-sides",
    prompt:
      "In a right-angled triangle, the side opposite an angle of $40^\\circ$ is 6 cm. How long is the hypotenuse, in centimetres to 2 decimal places?",
    question: { kind: "number" },
    key: { kind: "number", value: 9.33, tolerance: 0.005 },
    explanation:
      "sin 40° = 6 ÷ hyp, so hyp = 6 ÷ sin 40° = 9.3343..., which is 9.33 cm. It must be longer than 6, as the hypotenuse is the longest side.",
    hints: ["Write sin 40° as a fraction with the hypotenuse in it.", "The unknown is on the bottom: rearrange."],
    check: "round(6 / __import__('math').sin(__import__('math').radians(40)), 2)",
  }),
  written({
    id: "tg-exact-side",
    concept: "geo.trig-ratios",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 75,
    slot: "tg-exact",
    prompt:
      "A right-angled triangle has a hypotenuse of 8 cm and an angle of $60^\\circ$. The side opposite that angle is $a\\sqrt{3}$ cm. What is $a$?",
    question: { kind: "number" },
    key: { kind: "number", value: 4 },
    explanation: "opp = 8 × sin 60° = 8 × √3/2 = 4√3, so a = 4.",
    hints: ["Which ratio links the opposite side and the hypotenuse?", "Use the exact value of sin 60°."],
    check: "round(8 * __import__('math').sin(__import__('math').radians(60)) / 3 ** 0.5, 9)",
  }),
  written({
    id: "tg-tower",
    concept: "geo.trig-ratios",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 75,
    slot: "tg-sides",
    prompt:
      "From a point on level ground 30 m from the foot of a tower, the angle up to its top is $52^\\circ$. How tall is the tower, to the nearest metre?",
    question: { kind: "number" },
    key: { kind: "number", value: 38, tolerance: 0.5 },
    explanation:
      "The tower and the ground meet at a right angle. The height is opposite the 52° angle and the 30 m adjacent to it, so height = 30 × tan 52° = 38.39..., which is 38 m.",
    hints: ["Where is the right angle?", "Which two sides do you know and want?"],
    check: "round(30 * __import__('math').tan(__import__('math').radians(52)))",
  }),
  written({
    id: "tg-complement-proof",
    concept: "geo.trig-ratios",
    mode: "reasoning",
    difficulty: 1,
    slot: "tg-prove",
    ...proof("Prove that for every acute angle $\\theta$, $\\sin\\theta = \\cos(90^\\circ - \\theta)$.", {
      rubric: [
        {
          criterion: "strategy",
          guide:
            "Draws a right-angled triangle with an angle θ, and finds the other acute angle in it, so that both sides of the equation are ratios in the same triangle.",
          concepts: ["geo.trig-ratios"],
        },
        {
          criterion: "justified",
          guide:
            "Says why the third angle is 90° − θ (the angles of a triangle add up to 180°, and one is 90°), and that the side opposite θ is the side adjacent to the angle 90° − θ, with the same hypotenuse.",
          concepts: ["geo.polygons", "geo.trig-ratios"],
        },
        {
          criterion: "conclusion",
          guide:
            "Concludes that both sin θ and cos(90° − θ) equal that side divided by the hypotenuse, so they are equal, for every acute θ.",
        },
      ],
      solution: [
        "Take a right-angled triangle with an angle $\\theta$; its angles add up to $180^\\circ$, so its third angle is $180^\\circ - 90^\\circ - \\theta = 90^\\circ - \\theta$.",
        "Let $x$ be the side opposite $\\theta$ and $h$ the hypotenuse. Then $\\sin\\theta = \\frac{x}{h}$.",
        "The side $x$ runs from the angle $90^\\circ - \\theta$ to the right angle, so it is adjacent to $90^\\circ - \\theta$, and $\\cos(90^\\circ - \\theta) = \\frac{x}{h}$.",
        "So $\\sin\\theta = \\cos(90^\\circ - \\theta)$, and as $\\theta$ was any acute angle, this holds for all of them.",
      ].join("\n"),
      anchors: [
        {
          label: "complete",
          answer: [
            "In a right-angled triangle with angle θ, the third angle is 180° − 90° − θ = 90° − θ.",
            "The side opposite θ is next to the angle 90° − θ, and the hypotenuse is the same for both.",
            "So sin θ = opp/hyp = cos(90° − θ).",
          ].join("\n"),
          scores: { strategy: 2, justified: 2, conclusion: 2 },
          failsAt: null,
        },
        {
          label: "checked with numbers",
          answer: ["sin 30° = 0.5 and cos 60° = 0.5.", "sin 45° = cos 45°, so sin θ = cos(90° − θ)."].join("\n"),
          scores: { strategy: 0, justified: 0, conclusion: 0 },
          failsAt: 2,
          failure: "quantifier-slip",
        },
        {
          label: "the third angle not explained",
          answer: [
            "The other angle is 90° − θ.",
            "The side opposite θ is adjacent to that angle, so sin θ = cos(90° − θ).",
          ].join("\n"),
          scores: { strategy: 2, justified: 1, conclusion: 2 },
          failsAt: null,
        },
        {
          label: "the sides swapped",
          answer: [
            "The third angle is 90° − θ, as the angles add up to 180°.",
            "The side adjacent to θ is also adjacent to 90° − θ, so cos θ = cos(90° − θ), and so sin θ = cos(90° − θ).",
          ].join("\n"),
          scores: { strategy: 1, justified: 0, conclusion: 0 },
          failsAt: 2,
          failure: "non-sequitur",
        },
      ],
      hints: [
        "In a right-angled triangle with an angle θ, what is the other acute angle?",
        "Which side is opposite θ, and what is that side to the other angle?",
      ],
    }),
  }),

  // Finding an angle.
  written({
    id: "it-half",
    concept: "geo.inverse-trig",
    mode: "fluency",
    difficulty: -1,
    seconds: 20,
    slot: "it-angle",
    prompt: "$\\sin\\theta = 0.5$, and $\\theta$ is acute. What is $\\theta$, in degrees?",
    question: { kind: "number" },
    key: { kind: "number", value: 30 },
    wrong: ["60", "45", "90"],
    explanation: "sin 30° = 1/2, from half an equilateral triangle, so θ = sin⁻¹(0.5) = 30°.",
    hints: ["Which of the exact values is 1/2?", "Sine is the opposite over the hypotenuse."],
    check: "round(__import__('math').degrees(__import__('math').asin(0.5)), 9)",
  }),
  written({
    id: "it-tangent",
    concept: "geo.inverse-trig",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "it-angle",
    prompt:
      "A right-angled triangle has a side of 4 cm opposite an angle $\\theta$, and 9 cm adjacent to it. What is $\\theta$, in degrees to 1 decimal place?",
    question: { kind: "number" },
    key: { kind: "number", value: 24, tolerance: 0.05 },
    wrong: ["66", "26.4", "63.6"],
    explanation: "Opposite and adjacent mean tangent: tan θ = 4/9, so θ = tan⁻¹(4/9) = 23.96...°, which is 24.0°.",
    hints: ["Which ratio uses the opposite and adjacent sides?", "Then use the inverse."],
    check: "round(__import__('math').degrees(__import__('math').atan(4 / 9)), 1)",
  }),
  written({
    id: "it-cosine",
    concept: "geo.inverse-trig",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "it-angle",
    prompt:
      "A right-angled triangle has a hypotenuse of 9 cm, and the side adjacent to an angle $\\theta$ is 4 cm. What is $\\theta$, in degrees to 1 decimal place?",
    question: { kind: "number" },
    key: { kind: "number", value: 63.6, tolerance: 0.05 },
    wrong: ["26.4", "24", "66"],
    explanation: "Adjacent and hypotenuse mean cosine: cos θ = 4/9, so θ = cos⁻¹(4/9) = 63.61...°, which is 63.6°.",
    hints: ["Which ratio uses the adjacent side and the hypotenuse?", "Then use the inverse."],
    check: "round(__import__('math').degrees(__import__('math').acos(4 / 9)), 1)",
  }),
  written({
    id: "it-root-three",
    concept: "geo.inverse-trig",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 25,
    slot: "it-angle",
    prompt: "$\\tan\\theta = \\sqrt{3}$, and $\\theta$ is acute. What is $\\theta$, in degrees?",
    question: { kind: "number" },
    key: { kind: "number", value: 60 },
    wrong: ["30", "45", "90"],
    explanation: "tan 60° = √3/1 = √3, from half an equilateral triangle, so θ = 60°.",
    hints: [
      "Which of the exact values is √3?",
      "In half an equilateral triangle, which angle has the √3 side opposite it?",
    ],
    check: "round(__import__('math').degrees(__import__('math').atan(3 ** 0.5)), 9)",
  }),
  written({
    id: "it-smallest",
    concept: "geo.inverse-trig",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "it-angle",
    prompt:
      "A right-angled triangle has legs of 8 cm and 15 cm. What is its smallest angle, in degrees to 1 decimal place?",
    question: { kind: "number" },
    key: { kind: "number", value: 28.1, tolerance: 0.05 },
    wrong: ["61.9", "32.2", "57.8"],
    explanation:
      "The smallest angle is opposite the shortest side, 8, with 15 adjacent to it: tan θ = 8/15, so θ = tan⁻¹(8/15) = 28.07...°, which is 28.1°.",
    hints: ["The smallest angle is opposite the shortest side.", "Both sides you know are legs: which ratio?"],
    check: "round(__import__('math').degrees(__import__('math').atan(8 / 15)), 1)",
  }),
  written({
    id: "it-ladder",
    concept: "geo.inverse-trig",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 75,
    slot: "it-angle",
    prompt:
      "A ladder 6 m long leans against an upright wall, with its foot on level ground 1.5 m from the wall. What angle does the ladder make with the ground, in degrees to 1 decimal place?",
    question: { kind: "number" },
    key: { kind: "number", value: 75.5, tolerance: 0.05 },
    explanation:
      "The ladder is the hypotenuse, and the 1.5 m along the ground is adjacent to the angle at the foot: cos θ = 1.5/6 = 0.25, so θ = cos⁻¹(0.25) = 75.52...°, which is 75.5°.",
    hints: ["Which angle is wanted, and which sides are next to it and across from it?", "cos θ = adj ÷ hyp."],
    check: "round(__import__('math').degrees(__import__('math').acos(1.5 / 6)), 1)",
  }),
  written({
    id: "it-isosceles",
    concept: "geo.inverse-trig",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 90,
    slot: "it-angle",
    prompt:
      "An isosceles triangle has two sides of 10 cm and a base of 12 cm. What is each of its two equal angles, in degrees to 1 decimal place?",
    question: { kind: "number" },
    key: { kind: "number", value: 53.1, tolerance: 0.05 },
    explanation:
      "Drop the height h from the top corner. It cuts the base into two parts, each √(10² − h²) by Pythagoras, so they are equal, 6 cm each, and each half is a right-angled triangle with hypotenuse 10 and 6 along the base next to the angle: cos θ = 6/10, so θ = cos⁻¹(0.6) = 53.13...°, which is 53.1°.",
    hints: ["Cut the triangle in half along its height.", "In each half, which sides do you know?"],
    check: "round(__import__('math').degrees(__import__('math').acos(6 / 10)), 1)",
  }),
  written({
    id: "it-gradient",
    concept: "geo.inverse-trig",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 75,
    slot: "it-angle",
    prompt: "What angle does the line $y = 2x + 1$ make with the $x$-axis, in degrees to 1 decimal place?",
    question: { kind: "number" },
    key: { kind: "number", value: 63.4, tolerance: 0.05 },
    explanation:
      "The gradient is 2: the line rises 2 for every 1 across, a right-angled triangle with 2 opposite the angle and 1 adjacent. So tan θ = 2 and θ = tan⁻¹(2) = 63.43...°, which is 63.4°.",
    hints: ["The gradient is the rise for each 1 across.", "Rise and run are opposite and adjacent to the angle."],
    check: "round(__import__('math').degrees(__import__('math').atan(2)), 1)",
  }),
  written({
    id: "it-sum-proof",
    concept: "geo.inverse-trig",
    mode: "reasoning",
    difficulty: 1,
    slot: "tg-prove",
    ...proof(
      "Prove that for every positive number $x$, $\\tan^{-1}(x) + \\tan^{-1}\\left(\\frac{1}{x}\\right) = 90^\\circ$.",
      {
        rubric: [
          {
            criterion: "strategy",
            guide:
              "Builds a right-angled triangle with legs x and 1, and shows that its two acute angles are tan⁻¹(x) and tan⁻¹(1/x).",
            concepts: ["geo.inverse-trig"],
          },
          {
            criterion: "justified",
            guide:
              "Says why each angle is the inverse tangent: the angle opposite the leg x has the leg 1 adjacent to it, so its tangent is x/1 = x, and it is acute, so it is tan⁻¹(x); in the same way the other has tangent 1/x, so it is tan⁻¹(1/x). Says why the two acute angles add up to 90°: the angles add up to 180° and one is 90°.",
            concepts: ["geo.inverse-trig", "geo.trig-ratios", "geo.polygons"],
          },
          {
            criterion: "conclusion",
            guide: "Concludes that tan⁻¹(x) + tan⁻¹(1/x) = 90° for every positive x, not only for values tried.",
          },
        ],
        solution: [
          "Take a right-angled triangle with legs $x$ and $1$; one exists for every $x > 0$.",
          "The angle opposite the leg $x$ has the leg $1$ adjacent to it, so its tangent is $\\frac{x}{1} = x$. It is acute, so it is $\\tan^{-1}(x)$.",
          "The angle opposite the leg $1$ has $x$ adjacent to it, so its tangent is $\\frac{1}{x}$, and it is $\\tan^{-1}\\left(\\frac{1}{x}\\right)$.",
          "The triangle's angles add up to $180^\\circ$ and one is $90^\\circ$, so these two add up to $90^\\circ$.",
        ].join("\n"),
        anchors: [
          {
            label: "complete",
            answer: [
              "Draw a right-angled triangle with legs x and 1.",
              "The angle opposite x has tan = x/1 = x, so it is tan⁻¹(x). The angle opposite 1 has tan = 1/x, so it is tan⁻¹(1/x).",
              "The three angles add up to 180° and one is 90°, so the two acute angles add up to 90°.",
            ].join("\n"),
            scores: { strategy: 2, justified: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "tried for one value",
            answer: ["When x = 1, tan⁻¹(1) = 45°, and 45° + 45° = 90°.", "So tan⁻¹(x) + tan⁻¹(1/x) = 90°."].join("\n"),
            scores: { strategy: 0, justified: 1, conclusion: 0 },
            failsAt: 2,
            failure: "quantifier-slip",
          },
          {
            label: "the inverse taken as a reciprocal",
            answer: [
              "tan⁻¹(x) = 1/tan(x) and tan⁻¹(1/x) = tan(x)... so their sum is 1/tan x + tan x.",
              "That is always 90°.",
            ].join("\n"),
            scores: { strategy: 0, justified: 0, conclusion: 0 },
            failsAt: 1,
            failure: "equivocation",
          },
        ],
        hints: [
          "Draw a right-angled triangle whose legs are x and 1.",
          "What is the tangent of each of its acute angles, and what do those angles add up to?",
        ],
      },
    ),
  }),
];

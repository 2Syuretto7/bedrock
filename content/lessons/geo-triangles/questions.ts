import "server-only";
import { proof } from "@/content/make";
import { written } from "@/engine/learn/items";

/** Python's sine and cosine of an angle in degrees, and the inverses in degrees, for the checks. */
const sin = (d: number | string) => `__import__('math').sin(__import__('math').radians(${d}))`;
const cos = (d: number | string) => `__import__('math').cos(__import__('math').radians(${d}))`;
const asin = (x: string) => `__import__('math').degrees(__import__('math').asin(${x}))`;
const acos = (x: string) => `__import__('math').degrees(__import__('math').acos(${x}))`;

/** The questions written for Any triangle: the sine and cosine rules, each served as written. */
export const questions = [
  // The area of any triangle.
  written({
    id: "ta-sas",
    concept: "geo.triangle-area",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 45,
    slot: "ta-area",
    prompt:
      "Two sides of a triangle are 8 cm and 11 cm, with an angle of $35^\\circ$ between them. What is its area, in cm² to 2 decimal places?",
    question: { kind: "number" },
    key: { kind: "number", value: 25.24, tolerance: 0.005 },
    wrong: ["50.47", "36.04", "44"],
    explanation: "Area = ½ × 8 × 11 × sin 35° = 44 × 0.5736... = 25.236..., which is 25.24 cm².",
    hints: ["Which angle does the formula need?", "Area = ½ab sin C, with C between a and b."],
    check: `round(0.5 * 8 * 11 * ${sin(35)}, 2)`,
  }),
  written({
    id: "ta-obtuse",
    concept: "geo.triangle-area",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "ta-area",
    prompt:
      "Two sides of a triangle are 9 cm and 12 cm, with an angle of $130^\\circ$ between them. What is its area, in cm² to 2 decimal places?",
    question: { kind: "number" },
    key: { kind: "number", value: 41.37, tolerance: 0.005 },
    wrong: ["82.73", "34.71", "54"],
    explanation:
      "Area = ½ × 9 × 12 × sin 130° = 54 × 0.7660... = 41.366..., which is 41.37 cm². The formula holds for an obtuse angle, as sin 130° = sin 50°.",
    hints: ["Does the formula still work when the angle is obtuse?", "Area = ½ab sin C."],
    check: `round(0.5 * 9 * 12 * ${sin(130)}, 2)`,
  }),
  written({
    id: "ta-equilateral",
    concept: "geo.triangle-area",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "ta-area",
    prompt: "An equilateral triangle has sides of 10 cm. What is its area, in cm² to 2 decimal places?",
    question: { kind: "number" },
    key: { kind: "number", value: 43.3, tolerance: 0.005 },
    wrong: ["50", "86.6", "25"],
    explanation:
      "Every angle of an equilateral triangle is 60°, so its area is ½ × 10 × 10 × sin 60° = 50 × 0.8660... = 43.30 cm².",
    hints: ["What is each angle of an equilateral triangle?", "Area = ½ab sin C."],
    check: `round(0.5 * 10 * 10 * ${sin(60)}, 2)`,
  }),
  written({
    id: "ta-exact",
    concept: "geo.triangle-area",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 30,
    slot: "ta-area",
    prompt:
      "Two sides of a triangle are 6 cm and 10 cm, with an angle of $30^\\circ$ between them. What is its area, in cm², exactly?",
    question: { kind: "number" },
    key: { kind: "number", value: 15 },
    wrong: ["30", "25.98", "7.5"],
    explanation: "sin 30° = ½, so the area is ½ × 6 × 10 × ½ = 15 cm².",
    hints: ["What is sin 30° exactly?", "Area = ½ab sin C."],
    check: `round(0.5 * 6 * 10 * ${sin(30)}, 9)`,
  }),
  written({
    id: "ta-parallelogram",
    concept: "geo.triangle-area",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 50,
    slot: "ta-area",
    prompt:
      "A parallelogram has sides of 7 cm and 9 cm, with an angle of $70^\\circ$ between them. What is its area, in cm² to 2 decimal places?",
    question: { kind: "number" },
    key: { kind: "number", value: 59.2, tolerance: 0.005 },
    wrong: ["29.6", "63", "21.55"],
    explanation:
      "A diagonal cuts the parallelogram into two congruent triangles, each ½ × 7 × 9 × sin 70°, so the area is 7 × 9 × sin 70° = 59.20 cm².",
    hints: ["Cut the parallelogram along a diagonal.", "What is the area of each triangle?"],
    check: `round(7 * 9 * ${sin(70)}, 2)`,
  }),
  written({
    id: "ta-reverse-side",
    concept: "geo.triangle-area",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 90,
    slot: "ta-area",
    prompt:
      "A triangle has an area of 30 cm². Two of its sides meet at an angle of $40^\\circ$, and one of them is 8 cm. How long is the other, in centimetres to 2 decimal places?",
    question: { kind: "number" },
    key: { kind: "number", value: 11.67, tolerance: 0.005 },
    explanation: "30 = ½ × 8 × b × sin 40°, so b = 60 ÷ (8 sin 40°) = 60 ÷ 5.142... = 11.668..., which is 11.67 cm.",
    hints: ["Write the area formula with the unknown side in it.", "Then rearrange for that side."],
    check: `round(60 / (8 * ${sin(40)}), 2)`,
  }),
  written({
    id: "ta-reverse-angle",
    concept: "geo.triangle-area",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 90,
    slot: "ta-area",
    prompt:
      "Two sides of a triangle are 10 cm and 12 cm, the angle between them is acute, and its area is 45 cm². What is that angle, in degrees to 1 decimal place?",
    question: { kind: "number" },
    key: { kind: "number", value: 48.6, tolerance: 0.05 },
    explanation:
      "45 = ½ × 10 × 12 × sin C, so sin C = 45 ÷ 60 = 0.75 and C = sin⁻¹(0.75) = 48.59...°, which is 48.6°. The obtuse angle 131.4° has the same sine, but the angle is acute.",
    hints: ["Put what you know into area = ½ab sin C.", "Find sin C, then the acute angle with that sine."],
    check: `round(${asin("0.75")}, 1)`,
  }),
  written({
    id: "ta-hexagon",
    concept: "geo.triangle-area",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 100,
    slot: "ta-area",
    prompt:
      "A regular hexagon has its six corners on a circle of radius 5 cm. What is the hexagon's area, in cm² to 2 decimal places?",
    question: { kind: "number" },
    key: { kind: "number", value: 64.95, tolerance: 0.005 },
    explanation:
      "Lines from the centre to the corners cut it into six triangles, each with two sides of 5 cm and 360° ÷ 6 = 60° between them. So the area is 6 × ½ × 5 × 5 × sin 60° = 75 × 0.8660... = 64.95 cm².",
    hints: ["Join each corner to the centre of the circle.", "What angle does each triangle have at the centre?"],
    check: `round(6 * 0.5 * 5 * 5 * ${sin(60)}, 2)`,
  }),
  written({
    id: "ta-segment",
    concept: "geo.triangle-area",
    mode: "reasoning",
    difficulty: 1,
    seconds: 120,
    slot: "ta-area",
    prompt:
      "A chord cuts a circle of radius 6 cm, and the radii to its ends meet at the centre at an angle of 1.2 radians. What is the area of the smaller piece the chord cuts off, between the chord and the arc, in cm² to 2 decimal places?",
    question: { kind: "number" },
    key: { kind: "number", value: 4.82, tolerance: 0.005 },
    explanation:
      "The sector has area ½ × 6² × 1.2 = 21.6. Take away the triangle of the two radii and the chord, ½ × 6 × 6 × sin 1.2 = 18 × 0.9320... = 16.776...; that leaves 4.823..., which is 4.82 cm².",
    hints: [
      "The piece is a sector with a triangle taken away.",
      "The sector is ½r²θ in radians; the triangle is ½ab sin C.",
    ],
    check: "round(0.5 * 36 * 1.2 - 0.5 * 36 * __import__('math').sin(1.2), 2)",
  }),
  written({
    id: "ta-largest-proof",
    concept: "geo.triangle-area",
    mode: "reasoning",
    difficulty: 1,
    slot: "tr-prove",
    ...proof(
      "Two sides of a triangle have fixed lengths $a$ and $b$, and the angle $C$ between them can change. Prove that the area is largest when $C = 90^\\circ$, and at no other angle.",
      {
        rubric: [
          {
            criterion: "strategy",
            guide:
              "Writes the area as ½ab sin C, so that with a and b fixed the area depends only on sin C, and compares it with ½ab.",
            concepts: ["geo.triangle-area"],
          },
          {
            criterion: "justified",
            guide:
              "Says why sin C is at most 1, as it is the height of a point on the unit circle, and why it equals 1 only at 90° among angles between 0° and 180°: the only point of the unit circle at height 1 is its top, at 90°.",
            concepts: ["geo.unit-circle", "geo.triangle-area"],
          },
          {
            criterion: "conclusion",
            guide:
              "Concludes that the area is at most ½ab, reached at C = 90° and at no other angle, for every pair of lengths, not only for values tried.",
          },
        ],
        solution: [
          "The area is $\\tfrac{1}{2}ab\\sin C$, and $a$ and $b$ are fixed and positive, so the area is largest when $\\sin C$ is.",
          "$\\sin C$ is the height of the point at angle $C$ on the unit circle, so $\\sin C \\le 1$, and the area is at most $\\tfrac{1}{2}ab$.",
          "The only point of the unit circle at height 1 is its top, at $90^\\circ$, so for $0^\\circ < C < 180^\\circ$, $\\sin C = 1$ only when $C = 90^\\circ$.",
          "So the area reaches $\\tfrac{1}{2}ab$ when $C = 90^\\circ$, and is less than that at every other angle.",
        ].join("\n"),
        anchors: [
          {
            label: "complete",
            answer: [
              "Area = ½ab sin C, with a and b fixed, so the area is largest when sin C is largest.",
              "sin C is the y-coordinate of a point on the unit circle, so it is at most 1, and the area is at most ½ab.",
              "It is 1 only at the top of the circle, C = 90°, among angles from 0° to 180°.",
              "So the area is largest at 90° and smaller at any other angle.",
            ].join("\n"),
            scores: { strategy: 2, justified: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "tried a few angles",
            answer: [
              "With a = b = 1: at 60° the area is 0.433, at 90° it is 0.5, at 120° it is 0.433.",
              "So the area is largest at 90°.",
            ].join("\n"),
            scores: { strategy: 1, justified: 0, conclusion: 0 },
            failsAt: 2,
            failure: "quantifier-slip",
          },
          {
            label: "the largest value not shown to be only at 90°",
            answer: [
              "The area is ½ab sin C.",
              "sin C can be at most 1, the top of the unit circle, and sin 90° = 1.",
              "So the area is largest, ½ab, when C = 90°.",
            ].join("\n"),
            scores: { strategy: 2, justified: 1, conclusion: 1 },
            failsAt: null,
          },
          {
            label: "the wrong formula",
            answer: [
              "The area is ½ × base × height = ½ab, whatever the angle.",
              "So it is the same at every angle, and largest at 90° too.",
            ].join("\n"),
            scores: { strategy: 0, justified: 0, conclusion: 0 },
            failsAt: 1,
            failure: "unjustified-step",
          },
        ],
        hints: [
          "Write the area with sin C in it. What changes as C changes?",
          "How large can the sine of an angle be, and where on the unit circle is it that large?",
        ],
      },
    ),
  }),

  // The sine rule.
  written({
    id: "sr-side",
    concept: "geo.sine-rule",
    mode: "fluency",
    difficulty: 0,
    seconds: 50,
    slot: "sr-sides",
    prompt:
      "In triangle $ABC$, $A = 50^\\circ$, $B = 60^\\circ$ and $a = 8$ cm. How long is $b$, in centimetres to 2 decimal places?",
    question: { kind: "number" },
    key: { kind: "number", value: 9.04, tolerance: 0.005 },
    wrong: ["7.08", "9.81", "9.6"],
    explanation: "b ÷ sin 60° = 8 ÷ sin 50°, so b = 8 sin 60° ÷ sin 50° = 9.044..., which is 9.04 cm.",
    hints: ["Which side and angle make a whole pair?", "b ÷ sin B = a ÷ sin A."],
    check: `round(8 * ${sin(60)} / ${sin(50)}, 2)`,
  }),
  written({
    id: "sr-third-angle",
    concept: "geo.sine-rule",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 55,
    slot: "sr-sides",
    prompt:
      "In triangle $ABC$, $A = 35^\\circ$, $C = 100^\\circ$ and $b = 12$ cm. How long is $a$, in centimetres to 2 decimal places?",
    question: { kind: "number" },
    key: { kind: "number", value: 9.73, tolerance: 0.005 },
    wrong: ["6.99", "14.79", "16.71"],
    explanation:
      "The side b is opposite B, so find B first: 180° − 35° − 100° = 45°. Then a = 12 sin 35° ÷ sin 45° = 9.733..., which is 9.73 cm.",
    hints: ["Which angle is opposite the side you know?", "The angles add up to 180°."],
    check: `round(12 * ${sin(35)} / ${sin(45)}, 2)`,
  }),
  written({
    id: "sr-obtuse-side",
    concept: "geo.sine-rule",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 55,
    slot: "sr-sides",
    prompt:
      "In triangle $ABC$, $A = 120^\\circ$, $B = 25^\\circ$ and $c = 10$ cm. How long is $a$, in centimetres to 2 decimal places?",
    question: { kind: "number" },
    key: { kind: "number", value: 15.1, tolerance: 0.005 },
    wrong: ["7.37", "6.62", "20.49"],
    explanation:
      "C = 180° − 120° − 25° = 35°, which pairs with c. So a = 10 sin 120° ÷ sin 35° = 15.098..., which is 15.10 cm.",
    hints: ["Find the angle opposite c first.", "a ÷ sin A = c ÷ sin C."],
    check: `round(10 * ${sin(120)} / ${sin(35)}, 2)`,
  }),
  written({
    id: "sr-ratio",
    concept: "geo.sine-rule",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 30,
    slot: "sr-sides",
    prompt:
      "In a triangle, each side divided by the sine of the angle opposite it is 20 cm. How long is the side opposite an angle of $30^\\circ$, in centimetres?",
    question: { kind: "number" },
    key: { kind: "number", value: 10 },
    wrong: ["40", "17.32", "600"],
    explanation: "side ÷ sin 30° = 20, so the side is 20 × sin 30° = 20 × ½ = 10 cm.",
    hints: ["side ÷ sin(opposite angle) = 20.", "What is sin 30°?"],
    check: `round(20 * ${sin(30)}, 9)`,
  }),
  written({
    id: "sr-angle",
    concept: "geo.sine-rule",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 55,
    slot: "sr-ambiguous",
    prompt:
      "In triangle $ABC$, $a = 7$ cm, $b = 9$ cm and $A = 40^\\circ$, and the angle $B$ is acute. What is $B$, in degrees to 1 decimal place?",
    question: { kind: "number" },
    key: { kind: "number", value: 55.7, tolerance: 0.05 },
    wrong: ["124.3", "30", "51.4"],
    explanation: "sin B = 9 sin 40° ÷ 7 = 0.8264..., and the acute angle with that sine is 55.73...°, which is 55.7°.",
    hints: ["Which pair is whole?", "sin B ÷ b = sin A ÷ a."],
    check: `round(${asin(`9 * ${sin(40)} / 7`)}, 1)`,
  }),
  written({
    id: "sr-count",
    concept: "geo.sine-rule",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 90,
    slot: "sr-ambiguous",
    prompt:
      "A triangle has $a = 5$ cm, $b = 8$ cm and $A = 30^\\circ$. How many different triangles have these measurements?",
    question: { kind: "number" },
    key: { kind: "number", value: 2 },
    explanation:
      "sin B = 8 × 0.5 ÷ 5 = 0.8, so B = 53.13...° or 180° − 53.13...° = 126.86...°. Both leave room for A, as 30° + 126.87° < 180°, so two triangles fit.",
    hints: [
      "Find sin B with the sine rule.",
      "Which angles below 180° have that sine, and does each leave room for A?",
    ],
    check: `2 if 30 + (180 - ${asin("8 * 0.5 / 5")}) < 180 else 1`,
  }),
  written({
    id: "sr-ambiguous-obtuse",
    concept: "geo.sine-rule",
    mode: "reasoning",
    difficulty: 1,
    seconds: 100,
    slot: "sr-ambiguous",
    prompt:
      "In triangle $ABC$, $a = 6$ cm, $b = 9$ cm and $A = 35^\\circ$, and the angle $B$ is obtuse. What is $B$, in degrees to 1 decimal place?",
    question: { kind: "number" },
    key: { kind: "number", value: 120.6, tolerance: 0.05 },
    explanation:
      "sin B = 9 sin 35° ÷ 6 = 0.8604..., whose acute angle is 59.36...°. The obtuse angle with the same sine is 180° − 59.36...° = 120.64...°, which is 120.6°, and it leaves room for the 35°.",
    hints: ["Find sin B, and the acute angle a calculator gives.", "Which obtuse angle has the same sine?"],
    check: `round(180 - ${asin(`9 * ${sin(35)} / 6`)}, 1)`,
  }),
  written({
    id: "sr-ship",
    concept: "geo.sine-rule",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 100,
    slot: "sr-sides",
    prompt:
      "Two coastguard stations, P and Q, are 5 km apart, and both can see a ship S. The angle SPQ is $62^\\circ$ and the angle SQP is $48^\\circ$. How far is the ship from P, in kilometres to 2 decimal places?",
    question: { kind: "number" },
    key: { kind: "number", value: 3.95, tolerance: 0.005 },
    explanation:
      "The angle at the ship is 180° − 62° − 48° = 70°, opposite the 5 km. PS is opposite the 48° at Q, so PS = 5 sin 48° ÷ sin 70° = 3.954..., which is 3.95 km.",
    hints: ["Find the angle at the ship first.", "Which angle is opposite PS?"],
    check: `round(5 * ${sin(48)} / ${sin(70)}, 2)`,
  }),
  written({
    id: "sr-one-triangle",
    concept: "geo.sine-rule",
    mode: "reasoning",
    difficulty: 1,
    seconds: 110,
    slot: "sr-ambiguous",
    prompt:
      "In triangle $ABC$, $a = 10$ cm, $b = 7$ cm and $A = 65^\\circ$. What is the angle $C$, in degrees to 1 decimal place?",
    question: { kind: "number" },
    key: { kind: "number", value: 75.6, tolerance: 0.05 },
    explanation:
      "sin B = 7 sin 65° ÷ 10 = 0.6344..., so B = 39.37...°. b is shorter than a, so B is smaller than A and the obtuse choice cannot fit. Then C = 180° − 65° − 39.37...° = 75.62...°, which is 75.6°.",
    hints: ["Find B first with the sine rule.", "Can B be obtuse here? Then the angles add up to 180°."],
    check: `round(180 - 65 - ${asin(`7 * ${sin(65)} / 10`)}, 1)`,
  }),
  written({
    id: "sr-height-proof",
    concept: "geo.sine-rule",
    mode: "reasoning",
    difficulty: 1,
    slot: "tr-prove",
    ...proof(
      "Prove that in any triangle $ABC$ whose angles $A$ and $B$ are both acute, $\\dfrac{a}{\\sin A} = \\dfrac{b}{\\sin B}$, without using the formula for the area: drop the height from $C$.",
      {
        rubric: [
          {
            criterion: "strategy",
            guide:
              "Drops the height h from C to the side AB, and writes h in two ways, once from each of the two right-angled triangles it makes.",
            concepts: ["geo.sine-rule"],
          },
          {
            criterion: "justified",
            guide:
              "Says why h = b sin A (in the right-angled triangle with hypotenuse b = CA and the angle A, h is opposite A) and h = a sin B (hypotenuse a = CB, opposite B), and why the foot of the height lies on AB, between A and B, as both angles are acute.",
            concepts: ["geo.trig-ratios", "geo.sine-rule"],
          },
          {
            criterion: "conclusion",
            guide:
              "Sets b sin A = a sin B and divides by sin A sin B, which is not zero, to reach a ÷ sin A = b ÷ sin B.",
          },
        ],
        solution: [
          "Drop the height $h$ from $C$ to $AB$, meeting it at $H$. As $A$ and $B$ are acute, $H$ lies between $A$ and $B$.",
          "In the right-angled triangle $AHC$, the hypotenuse is $b$ and $h$ is opposite $A$, so $h = b\\sin A$.",
          "In the right-angled triangle $BHC$, the hypotenuse is $a$ and $h$ is opposite $B$, so $h = a\\sin B$.",
          "So $b\\sin A = a\\sin B$. Both sines are positive, so dividing by $\\sin A\\sin B$ gives $\\dfrac{b}{\\sin B} = \\dfrac{a}{\\sin A}$.",
        ].join("\n"),
        anchors: [
          {
            label: "complete",
            answer: [
              "Drop the height h from C onto AB at H; H is between A and B as A and B are acute.",
              "In triangle AHC the hypotenuse is b and h is opposite A, so h = b sin A.",
              "In triangle BHC the hypotenuse is a and h is opposite B, so h = a sin B.",
              "So b sin A = a sin B, and dividing by sin A sin B gives a/sin A = b/sin B.",
            ].join("\n"),
            scores: { strategy: 2, justified: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "the right-angled triangles not named",
            answer: [
              "The height from C is b sin A and also a sin B.",
              "So b sin A = a sin B, and a/sin A = b/sin B.",
            ].join("\n"),
            scores: { strategy: 2, justified: 1, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "used the area formula",
            answer: [
              "½bc sin A = ½ac sin B, as both are the area.",
              "Dividing by ½abc... gives sin A/a = sin B/b, so a/sin A = b/sin B.",
            ].join("\n"),
            scores: { strategy: 0, justified: 1, conclusion: 1 },
            failsAt: null,
          },
          {
            label: "sine and cosine mixed up",
            answer: [
              "Drop the height h from C onto AB.",
              "In triangle AHC, h is next to A, so h = b cos A, and likewise h = a cos B.",
              "So b cos A = a cos B, which gives a/sin A = b/sin B.",
            ].join("\n"),
            scores: { strategy: 2, justified: 0, conclusion: 0 },
            failsAt: 2,
            failure: "unjustified-step",
          },
        ],
        hints: [
          "Drop a height from C to AB. How many right-angled triangles does it make?",
          "Write the height using each of them.",
        ],
      },
    ),
  }),

  // The cosine rule.
  written({
    id: "cr-side",
    concept: "geo.cosine-rule",
    mode: "fluency",
    difficulty: 0,
    seconds: 55,
    slot: "cr-side",
    prompt:
      "In triangle $ABC$, $b = 5$ cm, $c = 7$ cm and $A = 60^\\circ$. How long is $a$, in centimetres to 2 decimal places?",
    question: { kind: "number" },
    key: { kind: "number", value: 6.24, tolerance: 0.005 },
    wrong: ["8.6", "10.44", "7.52"],
    explanation: "a² = 5² + 7² − 2 × 5 × 7 × cos 60° = 74 − 35 = 39, so a = √39 = 6.244..., which is 6.24 cm.",
    hints: ["Two sides and the angle between them: which rule?", "a² = b² + c² − 2bc cos A."],
    check: `round((25 + 49 - 70 * ${cos(60)}) ** 0.5, 2)`,
  }),
  written({
    id: "cr-obtuse-side",
    concept: "geo.cosine-rule",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 55,
    slot: "cr-side",
    prompt:
      "In triangle $ABC$, $a = 6$ cm, $b = 8$ cm and $C = 120^\\circ$. How long is $c$, in centimetres to 2 decimal places?",
    question: { kind: "number" },
    key: { kind: "number", value: 12.17, tolerance: 0.005 },
    wrong: ["7.21", "10", "148"],
    explanation:
      "cos 120° = −½, so c² = 36 + 64 − 2 × 6 × 8 × (−½) = 100 + 48 = 148, and c = √148 = 12.165..., which is 12.17 cm.",
    hints: ["What is the sign of cos 120°?", "c² = a² + b² − 2ab cos C."],
    check: `round((36 + 64 - 96 * ${cos(120)}) ** 0.5, 2)`,
  }),
  written({
    id: "cr-angle",
    concept: "geo.cosine-rule",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 60,
    slot: "cr-angle",
    prompt:
      "A triangle has sides of 7 cm, 8 cm and 9 cm. What is the angle opposite the 9 cm side, in degrees to 1 decimal place?",
    question: { kind: "number" },
    key: { kind: "number", value: 73.4, tolerance: 0.05 },
    wrong: ["48.2", "106.6", "58.4"],
    explanation: "cos C = (7² + 8² − 9²) ÷ (2 × 7 × 8) = 32 ÷ 112 = 0.2857..., so C = 73.39...°, which is 73.4°.",
    hints: ["Three sides: which rule finds an angle?", "cos C = (a² + b² − c²) ÷ 2ab, with c opposite C."],
    check: `round(${acos("(49 + 64 - 81) / 112")}, 1)`,
  }),
  written({
    id: "cr-largest",
    concept: "geo.cosine-rule",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 60,
    slot: "cr-angle",
    prompt: "A triangle has sides of 4 cm, 5 cm and 8 cm. What is its largest angle, in degrees to 1 decimal place?",
    question: { kind: "number" },
    key: { kind: "number", value: 125.1, tolerance: 0.05 },
    wrong: ["54.9", "24.1", "90"],
    explanation:
      "The largest angle is opposite the longest side: cos C = (16 + 25 − 64) ÷ 40 = −0.575, so C = 125.10...°, which is 125.1°. The cosine is negative, so the angle is obtuse.",
    hints: ["Which side is the largest angle opposite?", "A negative cosine means an obtuse angle."],
    check: `round(${acos("(16 + 25 - 64) / 40")}, 1)`,
  }),
  written({
    id: "cr-cosine-value",
    concept: "geo.cosine-rule",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "cr-angle",
    prompt:
      "A triangle has sides $a = 3$, $b = 5$ and $c = 7$. What is $\\cos C$, where $C$ is the angle opposite $c$, as a decimal?",
    question: { kind: "number" },
    key: { kind: "number", value: -0.5 },
    wrong: ["0.5", "-1", "-0.25"],
    explanation: "cos C = (9 + 25 − 49) ÷ (2 × 3 × 5) = −15 ÷ 30 = −0.5, so C = 120°.",
    hints: ["cos C = (a² + b² − c²) ÷ 2ab.", "Watch the sign: c² is the largest square."],
    check: "(9 + 25 - 49) / 30",
  }),
  written({
    id: "cr-roads",
    concept: "geo.cosine-rule",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 100,
    slot: "cr-side",
    prompt:
      "Two straight roads leave a junction at $72^\\circ$ to each other. One car drives 30 km along one road and another 45 km along the other. How far apart are they in a straight line, in kilometres to 2 decimal places?",
    question: { kind: "number" },
    key: { kind: "number", value: 45.72, tolerance: 0.005 },
    explanation:
      "The two roads and the line between the cars make a triangle with 72° between the 30 km and 45 km. So d² = 30² + 45² − 2 × 30 × 45 × cos 72° = 2925 − 834.4... = 2090.6..., and d = 45.72 km.",
    hints: ["Draw the triangle: which angle is between which sides?", "Two sides and the angle between them."],
    check: `round((900 + 2025 - 2700 * ${cos(72)}) ** 0.5, 2)`,
  }),
  written({
    id: "cr-diagonal",
    concept: "geo.cosine-rule",
    mode: "reasoning",
    difficulty: 1,
    seconds: 110,
    slot: "cr-side",
    prompt:
      "A parallelogram has sides of 5 cm and 8 cm, and one of its angles is $60^\\circ$. How long is its longer diagonal, in centimetres to 2 decimal places?",
    question: { kind: "number" },
    key: { kind: "number", value: 11.36, tolerance: 0.005 },
    explanation:
      "Next to the 60° angle the parallelogram's other angle is 120°. The longer diagonal is opposite the 120° angle in the triangle it cuts off: d² = 25 + 64 − 2 × 5 × 8 × cos 120° = 89 + 40 = 129, so d = 11.357..., which is 11.36 cm.",
    hints: ["What are the parallelogram's other angles?", "Which angle is the longer diagonal opposite?"],
    check: `round((25 + 64 - 80 * ${cos(120)}) ** 0.5, 2)`,
  }),
  written({
    id: "cr-quadratic",
    concept: "geo.cosine-rule",
    mode: "reasoning",
    difficulty: 1,
    seconds: 120,
    slot: "cr-angle",
    prompt: "In triangle $ABC$, $a = 7$ cm, $b = 5$ cm and $A = 60^\\circ$. How long is $c$, in centimetres?",
    question: { kind: "number" },
    key: { kind: "number", value: 8, tolerance: 0.005 },
    explanation:
      "The cosine rule for a: 49 = 25 + c² − 2 × 5 × c × ½, so c² − 5c − 24 = 0, which factorises as (c − 8)(c + 3) = 0. A side is positive, so c = 8 cm.",
    hints: ["Write the cosine rule for the side you know opposite the angle you know.", "It is a quadratic in c."],
    check: "max(r for r in [(5 + (25 + 96) ** 0.5) / 2, (5 - (25 + 96) ** 0.5) / 2])",
  }),
  written({
    id: "cr-smallest",
    concept: "geo.cosine-rule",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 100,
    slot: "cr-angle",
    prompt: "A triangle has sides of 6 cm, 7 cm and 8 cm. What is its smallest angle, in degrees to 1 decimal place?",
    question: { kind: "number" },
    key: { kind: "number", value: 46.6, tolerance: 0.05 },
    explanation:
      "The smallest angle is opposite the shortest side, 6: cos θ = (49 + 64 − 36) ÷ (2 × 7 × 8) = 77 ÷ 112 = 0.6875, so θ = 46.56...°, which is 46.6°.",
    hints: ["Which side is the smallest angle opposite?", "cos θ = (b² + c² − a²) ÷ 2bc, with a the side opposite θ."],
    check: `round(${acos("(49 + 64 - 36) / 112")}, 1)`,
  }),
  written({
    id: "cr-obtuse-proof",
    concept: "geo.cosine-rule",
    mode: "reasoning",
    difficulty: 1,
    slot: "tr-prove",
    ...proof(
      "Prove that the angle $C$ of a triangle is obtuse exactly when $c^2 > a^2 + b^2$: if it is obtuse the inequality holds, and if the inequality holds it is obtuse.",
      {
        rubric: [
          {
            criterion: "strategy",
            guide:
              "Uses the cosine rule to write c² − (a² + b²) = −2ab cos C, so the question becomes one about the sign of cos C.",
            concepts: ["geo.cosine-rule"],
          },
          {
            criterion: "justified",
            guide:
              "Says why −2ab cos C has the opposite sign to cos C (a and b are positive), and why, for an angle between 0° and 180°, cos C is negative exactly when C is between 90° and 180°: the point at angle C on the unit circle is left of the y-axis exactly then.",
            concepts: ["geo.unit-circle", "geo.cosine-rule"],
          },
          {
            criterion: "cases",
            guide: "Proves both directions: obtuse gives the inequality, and the inequality gives obtuse.",
          },
          {
            criterion: "conclusion",
            guide: "Concludes that C is obtuse if and only if c² > a² + b², for every triangle.",
          },
        ],
        solution: [
          "By the cosine rule, $c^2 - (a^2 + b^2) = -2ab\\cos C$.",
          "$a$ and $b$ are positive, so $c^2 > a^2 + b^2$ exactly when $\\cos C < 0$.",
          "For $0^\\circ < C < 180^\\circ$, the point at angle $C$ on the unit circle has a negative $x$-coordinate exactly when $90^\\circ < C < 180^\\circ$, so $\\cos C < 0$ exactly when $C$ is obtuse.",
          "So if $C$ is obtuse, $\\cos C < 0$ and $c^2 > a^2 + b^2$; and if $c^2 > a^2 + b^2$, $\\cos C < 0$ and $C$ is obtuse.",
        ].join("\n"),
        anchors: [
          {
            label: "complete",
            answer: [
              "By the cosine rule, c² − a² − b² = −2ab cos C.",
              "As a, b > 0, c² > a² + b² exactly when cos C < 0.",
              "For an angle between 0° and 180°, cos C < 0 exactly when C is between 90° and 180°, from the unit circle.",
              "So C obtuse gives c² > a² + b², and c² > a² + b² gives C obtuse.",
            ].join("\n"),
            scores: { strategy: 2, justified: 2, cases: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "one direction only",
            answer: [
              "If C is obtuse, cos C is negative.",
              "So −2ab cos C is positive, and c² = a² + b² − 2ab cos C is more than a² + b².",
            ].join("\n"),
            scores: { strategy: 2, justified: 2, cases: 0, conclusion: 1 },
            failsAt: null,
          },
          {
            label: "Pythagoras alone",
            answer: [
              "In a right-angled triangle c² = a² + b².",
              "An obtuse angle is bigger than a right angle, so c is longer and c² > a² + b².",
            ].join("\n"),
            scores: { strategy: 0, justified: 0, cases: 0, conclusion: 1 },
            failsAt: 2,
            failure: "non-sequitur",
          },
          {
            label: "the sign not explained",
            answer: [
              "c² = a² + b² − 2ab cos C.",
              "So c² > a² + b² exactly when cos C < 0, which is when C is obtuse, and the other way round.",
            ].join("\n"),
            scores: { strategy: 2, justified: 1, cases: 1, conclusion: 2 },
            failsAt: null,
          },
        ],
        hints: [
          "What does the cosine rule say c² − (a² + b²) is?",
          "When is the cosine of an angle between 0° and 180° negative?",
        ],
      },
    ),
  }),
];

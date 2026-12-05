import "server-only";
import { proof } from "@/content/make";
import { written } from "@/engine/learn/items";

/** The questions written for Area and circles, each served as written. */
export const questions = [
  // Shapes with straight sides.
  written({
    id: "sa-triangle",
    concept: "geo.area",
    mode: "fluency",
    difficulty: -1,
    seconds: 25,
    slot: "sa-shapes",
    prompt:
      "A triangle has a base of 12 cm and a perpendicular height of 7 cm. What is its area, in square centimetres?",
    question: { kind: "number" },
    key: { kind: "number", value: 42 },
    wrong: ["84", "19", "38"],
    explanation: "A triangle's area is half its base times its height: ½ × 12 × 7 = 42 cm².",
    hints: ["A triangle is half of a rectangle with the same base and height.", "Multiply base by height, then halve."],
    check: "12 * 7 / 2",
  }),
  written({
    id: "sa-parallelogram",
    concept: "geo.area",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 30,
    slot: "sa-shapes",
    prompt:
      "A parallelogram has a base of 9 cm and slanted sides of 5 cm, and the perpendicular height between its base and the side opposite is 4 cm. What is its area, in square centimetres?",
    question: { kind: "number" },
    key: { kind: "number", value: 36 },
    wrong: ["45", "18", "28"],
    explanation:
      "A parallelogram's area is its base times its perpendicular height: 9 × 4 = 36 cm². The slanted side of 5 cm is not the height.",
    hints: ["Which length is at right angles to the base?", "Cut a triangle off one end and move it to the other."],
    check: "9 * 4",
  }),
  written({
    id: "sa-trapezium",
    concept: "geo.area",
    mode: "fluency",
    difficulty: 0,
    seconds: 35,
    slot: "sa-shapes",
    prompt:
      "A trapezium has parallel sides of 6 cm and 10 cm, which are 5 cm apart. What is its area, in square centimetres?",
    question: { kind: "number" },
    key: { kind: "number", value: 40 },
    wrong: ["80", "150", "30"],
    explanation:
      "A trapezium's area is half the sum of its parallel sides times the height: ½ × (6 + 10) × 5 = 40 cm².",
    hints: ["Two copies of a trapezium make a parallelogram.", "Add the parallel sides first."],
    check: "(6 + 10) * 5 / 2",
  }),
  written({
    id: "sa-height",
    concept: "geo.area",
    mode: "fluency",
    difficulty: 0,
    seconds: 35,
    slot: "sa-shapes",
    prompt:
      "A triangle has an area of 30 square centimetres and a base of 12 cm. What is its perpendicular height, in centimetres?",
    question: { kind: "number" },
    key: { kind: "number", value: 5 },
    wrong: ["2.5", "18", "360"],
    explanation: "½ × 12 × h = 30, so 6h = 30 and h = 5 cm.",
    hints: ["Put what you know into A = ½bh.", "Then solve for h."],
    check: "2 * 30 / 12",
  }),
  written({
    id: "sa-hole",
    concept: "geo.area",
    mode: "fluency",
    difficulty: 0,
    seconds: 35,
    slot: "sa-built",
    prompt:
      "An L-shape is a rectangle 10 cm by 8 cm with a rectangle 4 cm by 3 cm cut from one corner. What is its area, in square centimetres?",
    question: { kind: "number" },
    key: { kind: "number", value: 68 },
    wrong: ["92", "80", "36"],
    explanation:
      "The whole rectangle is 10 × 8 = 80 cm², and the piece cut out is 4 × 3 = 12 cm², so 80 − 12 = 68 cm².",
    hints: ["Find the area of the whole rectangle.", "Then take away the corner that is missing."],
    check: "10 * 8 - 4 * 3",
  }),
  written({
    id: "sa-house",
    concept: "geo.area",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 75,
    slot: "sa-built",
    prompt:
      "A shape is a square with sides of 6 cm, with a triangle on top: the triangle's base is the square's top side, and its top corner is 4 cm above it. What is the area of the whole shape, in square centimetres?",
    question: { kind: "number" },
    key: { kind: "number", value: 48 },
    explanation: "The square is 6 × 6 = 36 cm² and the triangle ½ × 6 × 4 = 12 cm², so together 48 cm².",
    hints: ["Split the shape into pieces whose areas you know.", "Add the pieces."],
    check: "6 * 6 + 6 * 4 / 2",
  }),
  written({
    id: "sa-trapezium-height",
    concept: "geo.area",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 75,
    slot: "sa-shapes",
    prompt:
      "A trapezium has an area of 54 square centimetres, and its parallel sides are 5 cm and 13 cm. How far apart are the parallel sides, in centimetres?",
    question: { kind: "number" },
    key: { kind: "number", value: 6 },
    explanation: "½ × (5 + 13) × h = 54, so 9h = 54 and h = 6 cm.",
    hints: ["Put what you know into the trapezium's formula.", "Half of 5 + 13 is a number you can divide by."],
    check: "2 * 54 / (5 + 13)",
  }),
  written({
    id: "sa-median-proof",
    concept: "geo.area",
    mode: "reasoning",
    difficulty: 1,
    slot: "sa-prove",
    ...proof(
      "In a triangle $ABC$, the point $M$ is the midpoint of the side $BC$. Prove that the line $AM$ cuts the triangle into two triangles, $ABM$ and $AMC$, of equal area.",
      {
        rubric: [
          {
            criterion: "strategy",
            guide:
              "Takes BM and MC as the bases of the two smaller triangles, both on the line BC, and compares their areas with A = ½ × base × height.",
            concepts: ["geo.area"],
          },
          {
            criterion: "justified",
            guide:
              "Says why the bases are equal (M is the midpoint, so BM = MC) and why the heights are equal: both triangles have their top corner at A, and the perpendicular from A to the line BC is the same line for both.",
            concepts: ["geo.area"],
          },
          {
            criterion: "conclusion",
            guide:
              "Concludes that each area is ½ × BM × h = ½ × MC × h, so the two are equal, for every triangle, not only one drawn or measured.",
          },
        ],
        solution: [
          "Let $h$ be the perpendicular distance from $A$ to the line $BC$.",
          "Triangle $ABM$ has base $BM$ on that line and its top corner at $A$, so its height is $h$ and its area is $\\frac{1}{2} \\times BM \\times h$.",
          "Triangle $AMC$ has base $MC$ on the same line and its top corner at $A$ too, so its height is also $h$ and its area is $\\frac{1}{2} \\times MC \\times h$.",
          "$M$ is the midpoint of $BC$, so $BM = MC$, and the two areas are equal.",
        ].join("\n"),
        anchors: [
          {
            label: "complete",
            answer: [
              "Both triangles have their bases on BC and the same top corner A, so they have the same height h, the distance from A to BC.",
              "Area of ABM = ½ × BM × h and area of AMC = ½ × MC × h.",
              "BM = MC because M is the midpoint, so the areas are equal.",
            ].join("\n"),
            scores: { strategy: 2, justified: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "one example measured",
            answer: [
              "Take BC = 10 and the height from A as 6. Then BM = MC = 5.",
              "Each triangle has area ½ × 5 × 6 = 15, so they are equal.",
            ].join("\n"),
            scores: { strategy: 1, justified: 1, conclusion: 0 },
            failsAt: 2,
            failure: "quantifier-slip",
          },
          {
            label: "heights not explained",
            answer: [
              "BM = MC because M is the midpoint of BC.",
              "So the two triangles have equal bases, and so they have equal areas.",
            ].join("\n"),
            scores: { strategy: 1, justified: 0, conclusion: 1 },
            failsAt: 2,
            failure: "non-sequitur",
          },
          {
            label: "the sides AB and AC used as heights",
            answer: [
              "Triangle ABM has area ½ × BM × AB and triangle AMC has area ½ × MC × AC.",
              "BM = MC, so the areas are equal.",
            ].join("\n"),
            scores: { strategy: 1, justified: 0, conclusion: 0 },
            failsAt: 1,
            failure: "unjustified-step",
          },
        ],
        hints: [
          "What are the bases of the two triangles, and where do they lie?",
          "Where is the top corner of each, and so how high is each?",
        ],
      },
    ),
  }),

  // Circles.
  written({
    id: "ci-circumference",
    concept: "geo.circles",
    mode: "fluency",
    difficulty: -1,
    seconds: 25,
    slot: "ci-circle",
    prompt: "A circle has a radius of 5 cm. Its circumference is $k\\pi$ cm. What is $k$?",
    question: { kind: "number" },
    key: { kind: "number", value: 10 },
    wrong: ["25", "5", "50"],
    explanation: "C = 2πr = 2 × π × 5 = 10π cm, so k = 10.",
    hints: ["The circumference is π times the diameter.", "How long is the diameter?"],
    check: "2 * 5",
  }),
  written({
    id: "ci-area",
    concept: "geo.circles",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 30,
    slot: "ci-circle",
    prompt: "A circle is 14 cm across: its diameter is 14 cm. Its area is $k\\pi$ square centimetres. What is $k$?",
    question: { kind: "number" },
    key: { kind: "number", value: 49 },
    wrong: ["196", "14", "28"],
    explanation: "The radius is half the diameter, 7 cm, so the area is π × 7² = 49π cm², and k = 49.",
    hints: ["The area uses the radius, not the diameter.", "Square the radius."],
    check: "(14 / 2) ** 2",
  }),
  written({
    id: "ci-decimal",
    concept: "geo.circles",
    mode: "fluency",
    difficulty: 0,
    seconds: 35,
    slot: "ci-circle",
    prompt: "A circle has a radius of 3 cm. What is its area in square centimetres, to 1 decimal place?",
    question: { kind: "number" },
    key: { kind: "number", value: 28.3, tolerance: 0.05 },
    wrong: ["18.8", "113.1", "9.4"],
    explanation: "A = πr² = π × 9 = 28.27..., which is 28.3 cm² to 1 decimal place.",
    hints: ["Square the radius first.", "Then multiply by π, about 3.14159."],
    check: "round(__import__('math').pi * 3 ** 2, 1)",
  }),
  written({
    id: "ci-arc",
    concept: "geo.circles",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "ci-sector",
    prompt:
      "A sector of a circle of radius 9 cm has an angle of $80^\\circ$ at the centre. Its arc length is $k\\pi$ cm. What is $k$?",
    question: { kind: "number" },
    key: { kind: "number", value: 4 },
    wrong: ["18", "2", "9"],
    explanation: "The sector is 80/360 = 2/9 of the circle, so its arc is 2/9 of 2π × 9 = 18π, which is 4π cm.",
    hints: ["What fraction of the circle is the sector?", "Take that fraction of the circumference."],
    check: "80 / 360 * 2 * 9",
  }),
  written({
    id: "ci-sector",
    concept: "geo.circles",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "ci-sector",
    prompt:
      "A sector of a circle of radius 6 cm has an angle of $120^\\circ$ at the centre. Its area is $k\\pi$ square centimetres. What is $k$?",
    question: { kind: "number" },
    key: { kind: "number", value: 12 },
    wrong: ["4", "36", "24"],
    explanation: "The sector is 120/360 = 1/3 of the circle, whose area is π × 6² = 36π, so the sector is 12π cm².",
    hints: ["What fraction of the circle is the sector?", "Take that fraction of the circle's area."],
    check: "120 / 360 * 6 ** 2",
  }),
  written({
    id: "ci-radius",
    concept: "geo.circles",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 75,
    slot: "ci-circle",
    prompt: "A circle has an area of 50 square centimetres. What is its radius in centimetres, to 1 decimal place?",
    question: { kind: "number" },
    key: { kind: "number", value: 4, tolerance: 0.05 },
    explanation: "πr² = 50, so r² = 50 ÷ π = 15.92 and r = √15.92 = 3.99..., which is 4.0 cm to 1 decimal place.",
    hints: ["Make r² the subject of A = πr².", "Then take the square root."],
    check: "round((50 / __import__('math').pi) ** 0.5, 1)",
  }),
  written({
    id: "ci-semicircle",
    concept: "geo.circles",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 75,
    slot: "ci-circle",
    prompt:
      "A semicircle, half a circle, has a diameter of 10 cm. What is the distance all the way round its edge, the curve and the straight side, in centimetres to 1 decimal place?",
    question: { kind: "number" },
    key: { kind: "number", value: 25.7, tolerance: 0.05 },
    explanation:
      "The curved edge is half the circumference: ½ × π × 10 = 5π = 15.71 cm. Add the straight side of 10 cm: 25.71..., which is 25.7 cm.",
    hints: ["The curve is half of a whole circle's circumference.", "Do not forget the straight side."],
    check: "round(__import__('math').pi * 10 / 2 + 10, 1)",
  }),
  written({
    id: "ci-sector-angle",
    concept: "geo.circles",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 75,
    slot: "ci-sector",
    prompt:
      "A sector of a circle of radius 10 cm has an area of $25\\pi$ square centimetres. What is its angle at the centre, in degrees?",
    question: { kind: "number" },
    key: { kind: "number", value: 90 },
    explanation:
      "The whole circle's area is π × 10² = 100π, so the sector is 25π ÷ 100π = 1/4 of the circle, and its angle is 1/4 of 360° = 90°.",
    hints: ["What is the area of the whole circle?", "What fraction of it is the sector?"],
    check: "25 / 10 ** 2 * 360",
  }),
  written({
    id: "ci-square-proof",
    concept: "geo.circles",
    mode: "reasoning",
    difficulty: 1,
    slot: "sa-prove",
    ...proof(
      "A square is drawn round a circle, so that each side of the square touches the circle once. You may use the fact that where a straight line touches a circle, it is at right angles to the radius there. Prove that the circle covers exactly $\\frac{\\pi}{4}$ of the square, whatever the circle's size.",
      {
        rubric: [
          {
            criterion: "definitions",
            guide:
              "Says why the square's side is the circle's diameter, 2r: two opposite sides are parallel, and each is at right angles to the radius where it touches, so the two radii to those points lie on one line, a diameter, and the sides are 2r apart. Saying that the circle fits exactly across the square, so the side is the diameter, earns 1.",
            concepts: ["geo.circles"],
          },
          {
            criterion: "strategy",
            guide:
              "Writes both areas in terms of the radius r: the circle πr² and the square (2r)² = 4r², and divides one by the other.",
            concepts: ["geo.circles", "geo.area"],
          },
          {
            criterion: "conclusion",
            guide:
              "Concludes that the fraction is πr² ÷ 4r² = π/4, and says that r cancels, so it holds for every size of circle.",
          },
        ],
        solution: [
          "Let the circle have radius $r$.",
          "Two opposite sides of the square touch the circle at the ends of one diameter, so they are $2r$ apart: each side of the square is $2r$.",
          "The square's area is $(2r)^2 = 4r^2$, and the circle's is $\\pi r^2$.",
          "So the circle covers $\\frac{\\pi r^2}{4r^2} = \\frac{\\pi}{4}$ of the square. The radius cancels, so this is the same for every circle.",
        ].join("\n"),
        anchors: [
          {
            label: "complete",
            answer: [
              "Call the radius r. The square's opposite sides touch the circle at opposite ends of a diameter, so the side of the square is the diameter, 2r.",
              "Square: (2r)² = 4r². Circle: πr².",
              "Fraction: πr²/4r² = π/4. The r² cancels, so it does not matter how big the circle is.",
            ].join("\n"),
            scores: { definitions: 2, strategy: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "one size only",
            answer: [
              "Take a circle of radius 1. The square round it has sides of 2, so area 4.",
              "The circle has area π, so it covers π/4 of the square.",
            ].join("\n"),
            scores: { definitions: 1, strategy: 1, conclusion: 0 },
            failsAt: 2,
            failure: "quantifier-slip",
          },
          {
            label: "the side taken as the radius",
            answer: [
              "The square's side is r, so its area is r².",
              "The circle's area is πr², so the fraction is πr²/r² = π.",
            ].join("\n"),
            scores: { definitions: 0, strategy: 1, conclusion: 0 },
            failsAt: 1,
            failure: "unjustified-step",
          },
        ],
        hints: [
          "How long is the side of the square, in terms of the circle's radius, and why?",
          "Write both areas with r in them, and divide.",
        ],
      },
    ),
  }),
];

import "server-only";
import { proof } from "@/content/make";
import { written } from "@/engine/learn/items";

/** The questions written for Angles and polygons, each served as written. */
export const questions = [
  // Angles where lines meet.
  written({
    id: "an-line",
    concept: "geo.angles",
    mode: "fluency",
    difficulty: -1,
    seconds: 25,
    slot: "an-line",
    prompt: "Two angles lie side by side on a straight line. One is $117^\\circ$. What is the other, in degrees?",
    question: { kind: "number" },
    key: { kind: "number", value: 63 },
    wrong: ["243", "73", "117"],
    explanation: "Angles on a straight line add up to 180°, so the other is 180° − 117° = 63°.",
    hints: ["What do angles on a straight line add up to?", "Take 117 away from that."],
    check: "180 - 117",
  }),
  written({
    id: "an-point",
    concept: "geo.angles",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 30,
    slot: "an-line",
    prompt: "Three angles meet at a point: $90^\\circ$, $130^\\circ$ and $x^\\circ$. What is $x$?",
    question: { kind: "number" },
    key: { kind: "number", value: 140 },
    wrong: ["220", "40", "-40"],
    explanation: "Angles round a point add up to 360°, so x = 360 − 90 − 130 = 140.",
    hints: ["What do the angles round a point add up to?", "Take away the two angles you know."],
    check: "360 - 90 - 130",
  }),
  written({
    id: "an-crossing",
    concept: "geo.angles",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 30,
    slot: "an-line",
    prompt:
      "Two straight lines cross. One of the four angles they make is $48^\\circ$. What is the angle next to it, in degrees?",
    question: { kind: "number" },
    key: { kind: "number", value: 132 },
    wrong: ["48", "312", "42"],
    explanation:
      "The angle next to it lies with it on one of the straight lines, so the two add up to 180°: 180° − 48° = 132°. The angle opposite would be 48°.",
    hints: ["Next to it, or opposite it?", "Which two angles lie together on one straight line?"],
    check: "180 - 48",
  }),
  written({
    id: "an-letters",
    concept: "geo.angles",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "an-line",
    prompt: "Two angles on a straight line are $3x^\\circ$ and $2x^\\circ$. What is $x$?",
    question: { kind: "number" },
    key: { kind: "number", value: 36 },
    wrong: ["72", "108", "60"],
    explanation: "They add up to 180°, so 5x = 180 and x = 36. The angles are 108° and 72°.",
    hints: ["What do the two angles add up to?", "Collect the x terms first."],
    check: "180 / 5",
  }),
  written({
    id: "an-co-interior",
    concept: "geo.angles",
    mode: "fluency",
    difficulty: 0,
    seconds: 35,
    slot: "an-parallel",
    prompt:
      "A line crosses two parallel lines. Two co-interior angles lie between the parallel lines, on the same side of the crossing line. One is $72^\\circ$. What is the other, in degrees?",
    question: { kind: "number" },
    key: { kind: "number", value: 108 },
    wrong: ["72", "18", "288"],
    explanation:
      "Co-interior angles add up to 180°, so the other is 180° − 72° = 108°. It is alternate and corresponding angles that are equal.",
    hints: ["Equal, or adding up to something?", "Co-interior angles add up to a straight line's angle."],
    check: "180 - 72",
  }),
  written({
    id: "an-point-algebra",
    concept: "geo.angles",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 60,
    slot: "an-line",
    prompt:
      "Four angles meet at a point: $2x^\\circ$, $(3x + 10)^\\circ$, $(4x - 10)^\\circ$ and a right angle. What is $x$?",
    question: { kind: "number" },
    key: { kind: "number", value: 30 },
    explanation: "They add up to 360°: 2x + 3x + 10 + 4x − 10 + 90 = 360, so 9x + 90 = 360, 9x = 270 and x = 30.",
    hints: ["What do angles round a point add up to?", "Collect the x terms and the numbers, then solve."],
    check: "(360 - 90) / 9",
  }),
  written({
    id: "an-alternate-algebra",
    concept: "geo.angles",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 60,
    slot: "an-parallel",
    prompt:
      "A line crosses two parallel lines. Two alternate angles are $(5x - 20)^\\circ$ and $(3x + 30)^\\circ$. How big is each angle, in degrees?",
    question: { kind: "number" },
    key: { kind: "number", value: 105 },
    explanation:
      "Alternate angles are equal, so 5x − 20 = 3x + 30, 2x = 50 and x = 25. Each angle is 5 × 25 − 20 = 105°.",
    hints: [
      "Are alternate angles equal, or do they add up to 180°?",
      "Solve for x, then put it back into either angle.",
    ],
    check: "5 * 25 - 20",
  }),
  written({
    id: "an-bisectors-proof",
    concept: "geo.angles",
    mode: "reasoning",
    difficulty: 1,
    slot: "an-prove",
    ...proof(
      "A point $O$ lies on a straight line, and a ray from $O$ splits the angle on one side of the line into two angles, $a$ and $b$. Each of the two angles is cut in half by its bisector, a ray from $O$. Prove that the two bisectors are at right angles.",
      {
        rubric: [
          {
            criterion: "strategy",
            guide:
              "Works out the angle between the two bisectors as the sum of the two halves on either side of the ray that splits the angle, a/2 + b/2, and compares it with 90°.",
            concepts: ["geo.angles"],
          },
          {
            criterion: "justified",
            guide:
              "Says why a + b = 180°: a and b lie side by side on one side of a straight line, so they add up to 180°. Says that each bisector halves its angle, so the angle between each bisector and the splitting ray is a/2 or b/2.",
            concepts: ["geo.angles", "alg.like-terms"],
          },
          {
            criterion: "conclusion",
            guide:
              "Concludes that the angle between the bisectors is (a + b)/2 = 180°/2 = 90°, a right angle, whatever a and b are.",
          },
        ],
        solution: [
          "Call the splitting ray $OR$. The angles $a$ and $b$ lie side by side on one side of a straight line, so $a + b = 180^\\circ$.",
          "The bisector of $a$ makes the angle $\\frac{a}{2}$ with $OR$, and the bisector of $b$ makes $\\frac{b}{2}$ with it, on the other side.",
          "So the angle between the two bisectors is $\\frac{a}{2} + \\frac{b}{2} = \\frac{a + b}{2} = \\frac{180^\\circ}{2} = 90^\\circ$.",
          "The bisectors are at right angles, whatever the sizes of $a$ and $b$.",
        ].join("\n"),
        anchors: [
          {
            label: "complete",
            answer: [
              "a and b are on a straight line, so a + b = 180°.",
              "The angle between the bisectors is half of a plus half of b, as the ray between them separates the two halves.",
              "That is (a + b)/2 = 90°, so the bisectors are at right angles.",
            ].join("\n"),
            scores: { strategy: 2, justified: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "a special case only",
            answer: [
              "Take a = 120° and b = 60°. The bisectors make 60° and 30° with the ray.",
              "60° + 30° = 90°, so the bisectors are at right angles.",
            ].join("\n"),
            scores: { strategy: 1, justified: 1, conclusion: 0 },
            failsAt: 1,
            failure: "quantifier-slip",
          },
          {
            label: "the straight line not used",
            answer: [
              "The angle between the bisectors is a/2 + b/2 = (a + b)/2.",
              "So the bisectors are at right angles.",
            ].join("\n"),
            scores: { strategy: 2, justified: 0, conclusion: 1 },
            failsAt: 2,
            failure: "unjustified-step",
          },
          {
            label: "halves added wrongly",
            answer: [
              "a + b = 180° because they lie on a straight line.",
              "The bisectors cut each angle in half, so the angle between them is (a + b)/4 = 45°.",
              "So the bisectors are not at right angles.",
            ].join("\n"),
            scores: { strategy: 1, justified: 0, conclusion: 0 },
            failsAt: 2,
            failure: "unjustified-step",
          },
        ],
        hints: [
          "What do a and b add up to, and why?",
          "The angle between the bisectors is made of one half of a and one half of b.",
        ],
      },
    ),
  }),

  // Triangles and polygons.
  written({
    id: "po-third",
    concept: "geo.polygons",
    mode: "fluency",
    difficulty: -1,
    seconds: 25,
    slot: "po-triangle",
    prompt: "Two angles of a triangle are $48^\\circ$ and $71^\\circ$. What is the third, in degrees?",
    question: { kind: "number" },
    key: { kind: "number", value: 61 },
    wrong: ["241", "119", "71"],
    explanation: "The angles of a triangle add up to 180°, so the third is 180° − 48° − 71° = 61°.",
    hints: ["What do a triangle's angles add up to?", "Take both known angles away."],
    check: "180 - 48 - 71",
  }),
  written({
    id: "po-isosceles",
    concept: "geo.polygons",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 35,
    slot: "po-triangle",
    prompt:
      "A triangle has two equal sides, and the two angles opposite them are equal. The angle between the equal sides is $40^\\circ$. What is each of the other two angles, in degrees?",
    question: { kind: "number" },
    key: { kind: "number", value: 70 },
    wrong: ["140", "40", "50"],
    explanation: "The other two angles are equal and add up to 180° − 40° = 140°, so each is 70°.",
    hints: ["What do the two equal angles add up to?", "Split that between them."],
    check: "(180 - 40) / 2",
  }),
  written({
    id: "po-exterior",
    concept: "geo.polygons",
    mode: "fluency",
    difficulty: 0,
    seconds: 35,
    slot: "po-triangle",
    prompt:
      "Two angles of a triangle are $35^\\circ$ and $80^\\circ$. One side is carried on past the third corner. What is the exterior angle there, in degrees?",
    question: { kind: "number" },
    key: { kind: "number", value: 115 },
    wrong: ["65", "145", "100"],
    explanation:
      "The exterior angle equals the two angles at the other corners added together: 35° + 80° = 115°. The triangle's own angle there is 65°, and 65° + 115° = 180°.",
    hints: [
      "The exterior angle and the triangle's angle at that corner make a straight line.",
      "Or add the angles at the other two corners.",
    ],
    check: "35 + 80",
  }),
  written({
    id: "po-hexagon",
    concept: "geo.polygons",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 30,
    slot: "po-polygon",
    prompt: "What do the angles of a hexagon, a polygon with six sides, add up to, in degrees?",
    question: { kind: "number" },
    key: { kind: "number", value: 720 },
    wrong: ["1080", "360", "120"],
    explanation:
      "A polygon with n sides cuts into n − 2 triangles from one corner, so a hexagon's angles add up to 4 × 180° = 720°.",
    hints: ["How many triangles do the diagonals from one corner make?", "Each triangle's angles add up to 180°."],
    check: "(6 - 2) * 180",
  }),
  written({
    id: "po-decagon",
    concept: "geo.polygons",
    mode: "fluency",
    difficulty: 0,
    seconds: 30,
    slot: "po-polygon",
    prompt: "What is each exterior angle of a regular polygon with ten sides, in degrees?",
    question: { kind: "number" },
    key: { kind: "number", value: 36 },
    wrong: ["144", "18", "160"],
    explanation:
      "The exterior angles of a polygon make one full turn, 360°, and a regular one's are equal: 360° ÷ 10 = 36°.",
    hints: ["What do all the exterior angles add up to?", "They are all equal."],
    check: "360 / 10",
  }),
  written({
    id: "po-sides",
    concept: "geo.polygons",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 60,
    slot: "po-polygon",
    prompt: "Each interior angle of a regular polygon is $160^\\circ$. How many sides has it?",
    question: { kind: "number" },
    key: { kind: "number", value: 18 },
    explanation:
      "Each exterior angle is 180° − 160° = 20°, and the exterior angles make 360°, so there are 360 ÷ 20 = 18 sides.",
    hints: ["What is each exterior angle?", "How many of those make a full turn?"],
    check: "360 / (180 - 160)",
  }),
  written({
    id: "po-pentagon",
    concept: "geo.polygons",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 60,
    slot: "po-polygon",
    prompt:
      "Four angles of a pentagon are $100^\\circ$, $110^\\circ$, $95^\\circ$ and $120^\\circ$. What is the fifth, in degrees?",
    question: { kind: "number" },
    key: { kind: "number", value: 115 },
    explanation:
      "A pentagon's angles add up to (5 − 2) × 180° = 540°. The four known ones make 425°, so the fifth is 115°.",
    hints: ["What do a pentagon's angles add up to?", "Take away the four you know."],
    check: "540 - (100 + 110 + 95 + 120)",
  }),
  written({
    id: "po-exterior-sum-proof",
    concept: "geo.polygons",
    mode: "reasoning",
    difficulty: 1,
    slot: "an-prove",
    ...proof(
      "A convex polygon has $n$ sides. At each corner, one side is carried on past the corner, making an exterior angle. Prove that the $n$ exterior angles add up to $360^\\circ$.",
      {
        rubric: [
          {
            criterion: "strategy",
            guide:
              "Adds up the interior and exterior angles at all n corners together, and takes away the sum of the interior angles, (n − 2) × 180°.",
            concepts: ["geo.polygons"],
          },
          {
            criterion: "justified",
            guide:
              "Says why each interior angle and its exterior angle add up to 180° (they lie on a straight line), and uses the angle sum of a polygon, (n − 2) × 180°, from the n − 2 triangles.",
            concepts: ["geo.angles", "geo.polygons"],
          },
          {
            criterion: "conclusion",
            guide:
              "Works out 180n − (n − 2) × 180 = 360 correctly and concludes that the exterior angles add up to 360° for every n.",
            concepts: ["alg.expand"],
          },
        ],
        solution: [
          "At each corner, the interior angle and the exterior angle lie on a straight line, so together they make $180^\\circ$.",
          "Over all $n$ corners, the interior and exterior angles together make $180n$ degrees.",
          "The interior angles add up to $(n - 2) \\times 180^\\circ$, as the diagonals from one corner cut the polygon into $n - 2$ triangles.",
          "So the exterior angles add up to $180n - (n - 2) \\times 180 = 180n - 180n + 360 = 360$ degrees.",
        ].join("\n"),
        anchors: [
          {
            label: "complete",
            answer: [
              "At every corner the interior and exterior angles are on a straight line, so they add to 180°.",
              "So all the angles, inside and out, add to 180n degrees.",
              "The interior ones add to 180(n − 2) degrees, by cutting into n − 2 triangles.",
              "Exterior sum = 180n − 180(n − 2) = 360 degrees.",
            ].join("\n"),
            scores: { strategy: 2, justified: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "a square only",
            answer: [
              "In a square each interior angle is 90°, so each exterior angle is 90°.",
              "4 × 90° = 360°, so the exterior angles add up to 360°.",
            ].join("\n"),
            scores: { strategy: 0, justified: 1, conclusion: 0 },
            failsAt: 2,
            failure: "quantifier-slip",
          },
          {
            label: "the angle sum assumed wrongly",
            answer: [
              "Each interior and exterior angle add up to 180°, as they are on a straight line, so all of them add up to 180n degrees.",
              "The interior angles add up to 180n − 180 degrees.",
              "So the exterior angles add up to 180 degrees.",
            ].join("\n"),
            scores: { strategy: 2, justified: 0, conclusion: 0 },
            failsAt: 2,
            failure: "unjustified-step",
          },
          {
            label: "walking round, without the algebra",
            answer: [
              "Walk round the polygon. At each corner you turn through the exterior angle.",
              "After going all the way round you face the way you started, having turned once, so the turns add up to 360°.",
            ].join("\n"),
            scores: { strategy: 1, justified: 1, conclusion: 1 },
            failsAt: 2,
            failure: "unjustified-step",
          },
        ],
        hints: [
          "What do an interior angle and its exterior angle add up to?",
          "Add that up over all n corners, then take away what the interior angles add up to.",
        ],
      },
    ),
  }),
];

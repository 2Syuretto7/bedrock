import "server-only";
import { proof } from "@/content/make";
import { written } from "@/engine/learn/items";

/** The questions written for Congruence and similarity, each served as written. */
export const questions = [
  // Congruent triangles.
  written({
    id: "cg-sas",
    concept: "geo.congruence",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 30,
    slot: "cg-conditions",
    prompt:
      "In triangles $ABC$ and $DEF$, $AB = DE$, $AC = DF$ and $\\angle A = \\angle D$. Which condition shows that they are congruent? Answer SSS, SAS, ASA, RHS or none.",
    question: { kind: "word" },
    key: { kind: "word", expected: "SAS" },
    wrong: ["ASA", "SSS", "none"],
    explanation:
      "Two pairs of sides are equal, and the angle at A lies between AB and AC, as the angle at D lies between DE and DF: two sides and the angle between them, SAS.",
    hints: ["Which sides meet at the corner A?", "Is the equal angle between the two equal sides?"],
    check: "'SAS'",
  }),
  written({
    id: "cg-ssa",
    concept: "geo.congruence",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 35,
    slot: "cg-conditions",
    prompt:
      "In triangles $ABC$ and $DEF$, $AB = DE$, $BC = EF$ and $\\angle A = \\angle D$. Which condition shows that they are congruent? Answer SSS, SAS, ASA, RHS or none.",
    question: { kind: "word" },
    key: { kind: "word", expected: "none" },
    wrong: ["SAS", "ASA", "RHS"],
    explanation:
      "The sides AB and BC meet at B, not at A, so the equal angle is not between the equal sides. Two sides and an angle not between them can make two different triangles, so none of the conditions applies.",
    hints: ["Which corner do AB and BC meet at?", "Is the equal angle between the two equal sides?"],
    check: "'none'",
  }),
  written({
    id: "cg-match-side",
    concept: "geo.congruence",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 25,
    slot: "cg-conditions",
    prompt:
      "$\\triangle ABC \\cong \\triangle DEF$, with $AB = 7$ cm, $BC = 9$ cm and $CA = 5$ cm. How long is $EF$, in centimetres?",
    question: { kind: "number" },
    key: { kind: "number", value: 9 },
    wrong: ["7", "5", "21"],
    explanation: "The corners match in order, A to D, B to E and C to F, so EF matches BC, which is 9 cm.",
    hints: ["Which corners of ABC do E and F match?"],
    check: "9",
  }),
  written({
    id: "cg-match-angle",
    concept: "geo.congruence",
    mode: "fluency",
    difficulty: 0,
    seconds: 35,
    slot: "cg-conditions",
    prompt:
      "$\\triangle PQR \\cong \\triangle XZY$, with $\\angle P = 50^\\circ$ and $\\angle Q = 60^\\circ$. What is $\\angle Y$, in degrees?",
    question: { kind: "number" },
    key: { kind: "number", value: 70 },
    wrong: ["60", "50", "130"],
    explanation: "The corners match in order: P to X, Q to Z and R to Y. So ∠Y = ∠R, which is 180° − 50° − 60° = 70°.",
    hints: ["Which corner of PQR does Y match? Read the two names letter by letter.", "Then use the angle sum."],
    check: "180 - 50 - 60",
  }),
  written({
    id: "cg-isosceles",
    concept: "geo.congruence",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 30,
    slot: "cg-use",
    prompt:
      "The two equal sides of an isosceles triangle meet at an angle of $40^\\circ$. What is each of its other two angles, in degrees?",
    question: { kind: "number" },
    key: { kind: "number", value: 70 },
    wrong: ["140", "40", "50"],
    explanation:
      "The angles opposite the equal sides are equal, and all three add up to 180°, so each is (180° − 40°) ÷ 2 = 70°.",
    hints: ["Which two angles are equal?", "The three angles add up to 180°."],
    check: "(180 - 40) / 2",
  }),
  written({
    id: "cg-base-angles",
    concept: "geo.congruence",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 75,
    slot: "cg-use",
    prompt:
      "In triangle $ABC$, $AB = AC$, $\\angle B = (3x + 10)^\\circ$ and $\\angle C = (5x - 20)^\\circ$. What is $\\angle A$, in degrees?",
    question: { kind: "number" },
    key: { kind: "number", value: 70 },
    explanation:
      "AB = AC, so the angles opposite them, ∠C and ∠B, are equal: 3x + 10 = 5x − 20, so x = 15 and each is 55°. Then ∠A = 180° − 55° − 55° = 70°.",
    hints: ["Which angles are opposite the equal sides?", "Set them equal and solve for x."],
    check: "180 - 2 * (3 * 15 + 10)",
  }),
  written({
    id: "cg-parallelogram-side",
    concept: "geo.congruence",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 60,
    slot: "cg-use",
    prompt: "In parallelogram $ABCD$, $AB = 3x + 1$ cm and $CD = 2x + 6$ cm. How long is $AB$, in centimetres?",
    question: { kind: "number" },
    key: { kind: "number", value: 16 },
    explanation:
      "Opposite sides of a parallelogram are equal, as the diagonal cuts it into congruent triangles: 3x + 1 = 2x + 6, so x = 5 and AB = 16 cm.",
    hints: ["Which sides of a parallelogram are equal?", "Set them equal and solve for x."],
    check: "3 * 5 + 1",
  }),
  written({
    id: "cg-parallelogram-angle",
    concept: "geo.congruence",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 75,
    slot: "cg-use",
    prompt:
      "In parallelogram $ABCD$, $\\angle A = (2x + 30)^\\circ$ and $\\angle C = (4x - 10)^\\circ$. What is $\\angle B$, in degrees?",
    question: { kind: "number" },
    key: { kind: "number", value: 110 },
    explanation:
      "Opposite angles of a parallelogram are equal: 2x + 30 = 4x − 10, so x = 20 and ∠A = 70°. The angles A and B are co-interior between the parallel sides AD and BC, so they add up to 180°: ∠B = 110°.",
    hints: ["Which angles of a parallelogram are equal?", "How are two angles next to each other related?"],
    check: "180 - (2 * 20 + 30)",
  }),
  written({
    id: "cg-diagonals-proof",
    concept: "geo.congruence",
    mode: "reasoning",
    difficulty: 1,
    slot: "sm-prove",
    ...proof(
      "$ABCD$ is a parallelogram whose diagonals $AC$ and $BD$ cross at $M$. Prove that $M$ is the midpoint of each diagonal.",
      {
        rubric: [
          {
            criterion: "strategy",
            guide:
              "Chooses a pair of triangles that will give AM = CM and BM = DM when shown congruent, such as ABM and CDM, or ADM and CBM.",
            concepts: ["geo.congruence"],
          },
          {
            criterion: "justified",
            guide:
              "Gives each equal part with its reason: AB = CD, as opposite sides of a parallelogram are equal; ∠MAB = ∠MCD and ∠MBA = ∠MDC, as alternate angles between the parallel sides AB and DC (or vertically opposite angles at M for one of the pairs); then congruence by ASA (or AAS). Equal parts asserted without reasons, or SSA, score 0.",
            concepts: ["geo.congruence", "geo.angles"],
          },
          {
            criterion: "conclusion",
            guide:
              "Reads off the matching sides AM = CM and BM = DM from the congruence, and concludes that M is the midpoint of both diagonals.",
          },
        ],
        solution: [
          "Take the triangles $ABM$ and $CDM$.",
          "$AB = CD$, as opposite sides of a parallelogram are equal.",
          "$AB$ is parallel to $DC$, and the diagonal $AC$ crosses both, so $\\angle MAB = \\angle MCD$ as alternate angles; in the same way $BD$ gives $\\angle MBA = \\angle MDC$.",
          "So $\\triangle ABM \\cong \\triangle CDM$ by ASA, with $A$ matching $C$, $B$ matching $D$ and $M$ matching $M$.",
          "Matching sides are equal: $AM = CM$ and $BM = DM$, so $M$ is the midpoint of $AC$ and of $BD$.",
        ].join("\n"),
        anchors: [
          {
            label: "complete",
            answer: [
              "Look at triangles ABM and CDM.",
              "AB = CD because opposite sides of a parallelogram are equal.",
              "AB ∥ DC, so angle MAB = angle MCD and angle MBA = angle MDC (alternate angles).",
              "So the triangles are congruent (ASA), and AM = CM, BM = DM. M is the midpoint of both diagonals.",
            ].join("\n"),
            scores: { strategy: 2, justified: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "two parts only",
            answer: [
              "In triangles ABM and CDM, AB = CD (opposite sides of a parallelogram) and angle AMB = angle CMD (vertically opposite).",
              "Both triangles lie along the diagonal AC, so they are congruent, and AM = CM and BM = DM.",
            ].join("\n"),
            scores: { strategy: 2, justified: 0, conclusion: 1 },
            failsAt: 2,
            failure: "unjustified-step",
          },
          {
            label: "assumed what was to be proved",
            answer: [
              "The diagonals cut each other in half, so AM = CM and BM = DM.",
              "With AB = CD, triangles ABM and CDM are congruent by SSS.",
              "So M is the midpoint of both.",
            ].join("\n"),
            scores: { strategy: 1, justified: 0, conclusion: 0 },
            failsAt: 1,
            failure: "circular-step",
          },
          {
            label: "reasons left out",
            answer: [
              "In triangles ABM and CDM, AB = CD, angle MAB = angle MCD and angle MBA = angle MDC.",
              "So they are congruent by ASA, which gives AM = CM and BM = DM.",
            ].join("\n"),
            scores: { strategy: 2, justified: 1, conclusion: 2 },
            failsAt: null,
          },
        ],
        hints: [
          "Which two triangles have AM and CM as matching sides?",
          "Which angles are equal because AB is parallel to DC?",
        ],
      },
    ),
  }),

  // Similar shapes.
  written({
    id: "sm-side",
    concept: "geo.similarity",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 35,
    slot: "sm-ratio",
    prompt:
      "Triangles $ABC$ and $DEF$ are similar, with $A$, $B$ and $C$ matching $D$, $E$ and $F$. $AB = 4$ cm, $BC = 6$ cm and $DE = 10$ cm. How long is $EF$, in centimetres?",
    question: { kind: "number" },
    key: { kind: "number", value: 15 },
    wrong: ["12", "2.4", "60"],
    explanation: "The scale factor from ABC to DEF is DE ÷ AB = 10 ÷ 4 = 2.5, so EF = 2.5 × BC = 2.5 × 6 = 15 cm.",
    hints: ["Find the scale factor from a pair of matching sides you know.", "Which side of ABC matches EF?"],
    check: "6 * 10 / 4",
  }),
  written({
    id: "sm-angle",
    concept: "geo.similarity",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 30,
    slot: "sm-ratio",
    prompt:
      "Triangles $PQR$ and $XYZ$ are similar, with $P$, $Q$ and $R$ matching $X$, $Y$ and $Z$. $\\angle P = 40^\\circ$ and $\\angle Y = 75^\\circ$. What is $\\angle R$, in degrees?",
    question: { kind: "number" },
    key: { kind: "number", value: 65 },
    wrong: ["75", "40", "115"],
    explanation:
      "Matching angles of similar triangles are equal, so ∠Q = ∠Y = 75°. The angles of PQR add up to 180°, so ∠R = 180° − 40° − 75° = 65°.",
    hints: ["Which angle of PQR matches ∠Y?", "Then use the angle sum."],
    check: "180 - 40 - 75",
  }),
  written({
    id: "sm-shadow",
    concept: "geo.similarity",
    mode: "fluency",
    difficulty: 0,
    seconds: 35,
    slot: "sm-ratio",
    prompt:
      "A post 2 m tall casts a shadow 3 m long on level ground, and at the same moment a tower casts a shadow 45 m long. How tall is the tower, in metres?",
    question: { kind: "number" },
    key: { kind: "number", value: 30 },
    wrong: ["67.5", "44", "90"],
    explanation:
      "The sun's rays are parallel, so the two right-angled triangles have equal angles and are similar, with scale factor 45 ÷ 3 = 15. The tower is 15 × 2 = 30 m tall.",
    hints: ["Why are the two triangles similar?", "Find the scale factor from the shadows."],
    check: "2 * 45 / 3",
  }),
  written({
    id: "sm-area",
    concept: "geo.similarity",
    mode: "fluency",
    difficulty: 0,
    seconds: 30,
    slot: "sm-scale",
    prompt:
      "A shape with an area of 7 square centimetres is enlarged by a scale factor of 3. What is the area of the enlargement, in square centimetres?",
    question: { kind: "number" },
    key: { kind: "number", value: 63 },
    wrong: ["21", "189", "10"],
    explanation: "Every length is 3 times as long, so the area is 3² = 9 times as large: 9 × 7 = 63 cm².",
    hints: ["An area is a length times a length.", "By what does scaling every length by 3 multiply an area?"],
    check: "7 * 3 ** 2",
  }),
  written({
    id: "sm-volume",
    concept: "geo.similarity",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 40,
    slot: "sm-scale",
    prompt:
      "Two similar cylinders are 4 cm and 12 cm tall. The smaller holds 50 cubic centimetres. How much does the larger hold, in cubic centimetres?",
    question: { kind: "number" },
    key: { kind: "number", value: 1350 },
    wrong: ["150", "450", "600"],
    explanation: "The scale factor is 12 ÷ 4 = 3, and volumes grow by its cube, 27: 27 × 50 = 1350 cm³.",
    hints: ["What is the scale factor?", "A volume is three lengths multiplied."],
    check: "50 * (12 / 4) ** 3",
  }),
  written({
    id: "sm-intercept",
    concept: "geo.similarity",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 75,
    slot: "sm-ratio",
    prompt:
      "In triangle $ABC$, $P$ is on $AB$ and $Q$ is on $AC$, with $PQ$ parallel to $BC$. $AP = 3$ cm, $PB = 5$ cm and $PQ = 6$ cm. How long is $BC$, in centimetres?",
    question: { kind: "number" },
    key: { kind: "number", value: 16 },
    explanation:
      "PQ ∥ BC, so ∠APQ = ∠ABC as corresponding angles, and the angle at A is shared: triangles APQ and ABC are similar by AA. AB = 3 + 5 = 8, so the scale factor is 8 ÷ 3, and BC = 6 × 8/3 = 16 cm.",
    hints: ["Why are triangles APQ and ABC similar?", "The side matching AP is AB, not PB."],
    check: "6 * (3 + 5) / 3",
  }),
  written({
    id: "sm-area-ratio",
    concept: "geo.similarity",
    mode: "reasoning",
    difficulty: 1,
    seconds: 90,
    slot: "sm-scale",
    prompt:
      "Two similar triangles have areas of 18 and 50 square centimetres. A side of the smaller is 6 cm long. How long is the matching side of the larger, in centimetres?",
    question: { kind: "number" },
    key: { kind: "number", value: 10 },
    explanation:
      "Areas grow by the square of the scale factor: k² = 50 ÷ 18 = 25/9, so k = 5/3, and the matching side is 6 × 5/3 = 10 cm.",
    hints: ["What is k², from the areas?", "Take its square root to find k."],
    check: "6 * (50 / 18) ** 0.5",
  }),
  written({
    id: "sm-map",
    concept: "geo.similarity",
    mode: "reasoning",
    difficulty: 1,
    seconds: 90,
    slot: "sm-scale",
    prompt:
      "A map is drawn at a scale of 1 to 25 000. A lake covers 12 square centimetres of the map. What is its real area, in square kilometres?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.75 },
    explanation:
      "Every length is 25 000 times as long in real life, so every area is 25 000² = 625 000 000 times as large: 12 cm² of map is 7 500 000 000 cm². A kilometre is 100 000 cm, so a square kilometre is 10 000 000 000 cm², and the lake covers 0.75 km².",
    hints: [
      "By what does scaling every length by 25 000 multiply an area?",
      "How many square centimetres make a square kilometre?",
    ],
    check: "12 * 25000 ** 2 / 100000 ** 2",
  }),
  written({
    id: "sm-midpoints-proof",
    concept: "geo.similarity",
    mode: "reasoning",
    difficulty: 1,
    slot: "sm-prove",
    ...proof(
      "In triangle $ABC$, $M$ is the midpoint of $AB$ and $N$ is the midpoint of $AC$. Prove that $MN$ is parallel to $BC$ and half as long.",
      {
        rubric: [
          {
            criterion: "strategy",
            guide:
              "Compares the triangles AMN and ABC, and aims to show them similar with scale factor 1/2, from which both claims follow.",
            concepts: ["geo.similarity"],
          },
          {
            criterion: "justified",
            guide:
              "Shows the similarity with its reason: AM/AB = AN/AC = 1/2 as M and N are midpoints, and the angle at A lies between these sides in both triangles, so they are similar by two sides in one ratio with the angle between them equal. Then MN = BC/2 as matching sides, and ∠AMN = ∠ABC as matching angles, which are corresponding angles where AB crosses MN and BC, so MN ∥ BC. Using the intercept theorem backwards, without proof, scores 1 at most.",
            concepts: ["geo.similarity", "geo.angles"],
          },
          {
            criterion: "conclusion",
            guide: "Concludes both parts, parallel and half as long, for every triangle, not only a drawn example.",
          },
        ],
        solution: [
          "As $M$ and $N$ are midpoints, $\\frac{AM}{AB} = \\frac{AN}{AC} = \\frac{1}{2}$.",
          "The angle at $A$ lies between $AM$ and $AN$ in triangle $AMN$, and between $AB$ and $AC$ in triangle $ABC$, so the two triangles have two pairs of sides in one ratio with the angle between them equal, and are similar with scale factor $\\frac{1}{2}$.",
          "Matching sides are in that ratio, so $MN = \\frac{1}{2}BC$.",
          "Matching angles are equal, so $\\angle AMN = \\angle ABC$. These are corresponding angles where $AB$ crosses $MN$ and $BC$, and equal corresponding angles mean the lines are parallel: $MN \\parallel BC$.",
        ].join("\n"),
        anchors: [
          {
            label: "complete",
            answer: [
              "AM = AB/2 and AN = AC/2, and angle A is shared, so triangle AMN is similar to triangle ABC (SAS similarity) with scale factor 1/2.",
              "So MN = BC/2.",
              "Also angle AMN = angle ABC. They are corresponding angles on the line AB, so MN is parallel to BC.",
            ].join("\n"),
            scores: { strategy: 2, justified: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "measured on a drawing",
            answer: [
              "I drew a triangle with BC = 8 cm and measured MN = 4 cm, and MN looked parallel to BC.",
              "So MN is parallel to BC and half as long.",
            ].join("\n"),
            scores: { strategy: 0, justified: 0, conclusion: 0 },
            failsAt: 2,
            failure: "quantifier-slip",
          },
          {
            label: "parallel assumed",
            answer: [
              "MN is parallel to BC, so triangles AMN and ABC are similar by AA.",
              "AM is half of AB, so MN is half of BC.",
            ].join("\n"),
            scores: { strategy: 1, justified: 0, conclusion: 1 },
            failsAt: 1,
            failure: "circular-step",
          },
        ],
        hints: [
          "Compare the triangle AMN with the triangle ABC: what do they share, and in what ratio are their sides?",
          "Once they are similar, what does a pair of matching angles tell you about the lines MN and BC?",
        ],
      },
    ),
  }),
];

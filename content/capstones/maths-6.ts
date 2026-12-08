import type { CapstoneSpec } from "./types";

/**
 * Mini-capstone for Geometry and trigonometry: four proofs that
 * gather the module's ideas, written unaided and graded against a rubric.
 */
export const maths6: CapstoneSpec = {
  id: "maths-6",
  kind: "mini",
  title: "Shapes, triangles and circles, proved",
  module: "maths-6",
  closes: [
    "geo.angles",
    "geo.polygons",
    "geo.area",
    "geo.circles",
    "geo.pythagoras",
    "geo.distance",
    "geo.trig-ratios",
    "geo.inverse-trig",
    "geo.radians",
    "geo.unit-circle",
  ],
  minutes: 100,
  dek: "Why only three regular polygons tile a floor, a right angle found from coordinates and the circle through three points, a triangle's area from two sides and the angle between them, and an obtuse angle known only by its sine.",
  brief: [
    "This mini-capstone closes the Geometry and trigonometry module. It asks you to do at length, and unaided, what the module's lessons taught one piece at a time: reason with the angles of polygons, find lengths, right angles and circles from coordinates with Pythagoras' theorem, prove an area formula with sine and use it both ways, and work with an angle beyond 90° on the unit circle and in radians.",
    "There are four parts:",
    [
      "1. **Tiling with regular polygons.** The interior angle of a regular polygon, and a proof that only three of them fit round a point.",
      "2. **A triangle on a grid.** A right angle found from coordinates, the triangle's area, and the circle through its three corners.",
      "3. **Area from two sides and an angle.** The formula ½ab sin C proved, then used to find an area and an angle.",
      "4. **An obtuse angle.** Its cosine and tangent from its sine, the angle itself in degrees and radians, and an arc it cuts.",
    ].join("\n"),
    "Set aside about an hour and forty minutes. It need not be one sitting: your answers save as you write, so you can leave and come back. You may use a calculator for the final decimals, but every step before them must be exact and given a reason.",
    "**How it is graded.** When you submit, each part is graded against the rubric shown with it. Every criterion scores 0, 1 or 2. To pass, every criterion must score at least 1, no line of reasoning may fail, and the total must reach 75 per cent. Grading takes a few minutes and runs on its own, so you can leave the page while it happens.",
    "**If it does not pass yet.** You see what fell short, part by part, and you can revise and submit again, up to two times. Criteria that scored low send their ideas back into review either way, so Learn helps you make them solid.",
    "**Help.** The tutor gives hints only. It can point you to the idea that matters or suggest an approach, and it never writes any part for you.",
  ].join("\n\n"),
  parts: [
    {
      id: "tiling",
      title: "Tiling with regular polygons",
      prompt:
        "Prove that each interior angle of a regular polygon with $n$ sides is $180^\\circ - \\frac{360^\\circ}{n}$. Copies of one regular polygon tile a floor when whole copies fit round each point where corners meet, with no gap and no overlap. Prove that this happens for equilateral triangles, squares and regular hexagons, and for no other regular polygon.",
      answer: {
        kind: "written",
        genre: "proof",
        rubric: [
          {
            criterion: "justified",
            guide:
              "Proves the interior angle: the angles add up to (n − 2) × 180°, from the n − 2 triangles cut by the diagonals from one corner, shared equally among n corners. Or: the exterior angles of a convex polygon add up to 360°, and in a regular polygon they are equal, so each is 360°/n, and each interior angle makes a straight line, 180°, with its exterior angle. Quoting the formula without a reason scores 0.",
            concepts: ["geo.polygons", "geo.angles"],
          },
          {
            criterion: "strategy",
            guide:
              "Writes the condition for tiling as an equation: k copies of the interior angle fill the full turn round a point, k(180 − 360/n) = 360 for a whole number k, and rearranges it to k = 2n/(n − 2), or (n − 2)(k − 2) = 4.",
            concepts: ["geo.angles", "geo.polygons"],
          },
          {
            criterion: "cases",
            guide:
              "Finds every n for which k is a whole number, not only the three that work: k = 2 + 4/(n − 2), so n − 2 divides 4 and n is 3, 4 or 6, giving k = 6, 4 and 3; or argues that the interior angle is at least 60° and less than 180°, so k is 3, 4, 5 or 6, and checks each, ruling out k = 5 (an interior angle of 72° belongs to no polygon, as 360/n = 108 gives no whole n). Checking a few polygons by hand, such as the pentagon and the octagon, scores 0.",
            concepts: ["geo.polygons"],
          },
          {
            criterion: "conclusion",
            guide:
              "States that six equilateral triangles, four squares or three regular hexagons fit round a point, and that no other regular polygon tiles a floor on its own.",
          },
        ],
      },
      solution: [
        "The diagonals from one corner cut a regular polygon with $n$ sides into $n - 2$ triangles, whose angles make up the polygon's, so its angles add up to $(n - 2) \\times 180^\\circ$.",
        "Its $n$ angles are equal, so each is $\\frac{(n - 2) \\times 180^\\circ}{n} = 180^\\circ - \\frac{360^\\circ}{n}$.",
        "Copies tile round a point when a whole number $k$ of interior angles make $360^\\circ$: $k\\left(180 - \\frac{360}{n}\\right) = 360$.",
        "Dividing by 180, $k \\cdot \\frac{n - 2}{n} = 2$, so $k = \\frac{2n}{n - 2} = 2 + \\frac{4}{n - 2}$.",
        "So $k$ is a whole number exactly when $n - 2$ divides 4, that is, when $n - 2$ is 1, 2 or 4: $n = 3$, 4 or 6, with $k = 6$, 4 or 3.",
        "So six equilateral triangles, four squares or three regular hexagons fit round a point, and no other regular polygon tiles a floor on its own.",
      ].join("\n"),
      alternatives: [
        "For the interior angle: the exterior angles of a convex polygon add up to $360^\\circ$, as proved from the angle sum, so in a regular polygon each is $\\frac{360^\\circ}{n}$, and each interior angle, on a straight line with it, is $180^\\circ - \\frac{360^\\circ}{n}$.",
        "For the cases: each interior angle is at least $60^\\circ$ and less than $180^\\circ$, so $k$ is 3, 4, 5 or 6. Then $180 - \\frac{360}{n} = \\frac{360}{k}$ gives $n = 6$, 4, a fraction ($\\frac{10}{3}$) and 3 in turn, so $k = 5$ is impossible.",
      ],
      anchors: [
        {
          label: "complete",
          answer: [
            "The exterior angles of a convex polygon add up to 360°, as each makes 180° with its interior angle and the interior angles add up to (n − 2) × 180°. In a regular one they are equal, so each is 360°/n.",
            "Each interior angle makes 180° with its exterior angle, so it is 180° − 360°/n.",
            "To tile, k angles fill 360° at a point: k(180 − 360/n) = 360, so k(n − 2)/n = 2 and k = 2n/(n − 2) = 2 + 4/(n − 2).",
            "k is whole only when n − 2 divides 4: n − 2 = 1, 2 or 4, so n = 3, 4 or 6, with k = 6, 4 and 3.",
            "So only triangles, squares and hexagons tile, six, four and three to a point.",
          ].join("\n"),
          scores: { justified: 2, strategy: 2, cases: 2, conclusion: 2 },
          failsAt: null,
        },
        {
          label: "cases by the number at a point",
          answer: [
            "The angles add up to (n − 2) × 180°, from n − 2 triangles, so each is (n − 2)180/n = 180 − 360/n.",
            "Each angle is at least 60° and under 180°, so between 3 and 6 copies meet at a point.",
            "3 copies: each 120°, so 360/n = 60 and n = 6. 4 copies: 90°, n = 4. 6 copies: 60°, n = 3.",
            "5 copies need 72° each, so 360/n = 108, and n is not whole.",
            "So only hexagons, squares and triangles tile.",
          ].join("\n"),
          scores: { justified: 2, strategy: 1, cases: 2, conclusion: 2 },
          failsAt: null,
        },
        {
          label: "some polygons checked by hand",
          answer: [
            "Each interior angle is 180° − 360°/n.",
            "Triangles have 60°, and 6 × 60° = 360°. Squares have 90°, and 4 × 90° = 360°. Hexagons have 120°, and 3 × 120° = 360°.",
            "A pentagon has 108°, and 360 ÷ 108 is not whole. An octagon has 135°, and 360 ÷ 135 is not whole.",
            "So only triangles, squares and hexagons tile.",
          ].join("\n"),
          scores: { justified: 0, strategy: 1, cases: 0, conclusion: 1 },
          failsAt: 4,
          failure: "missing-case",
        },
        {
          label: "the angle sum taken as n × 180°",
          answer: [
            "A polygon with n sides has angles adding up to n × 180°, so each angle of a regular one is 180°.",
            "Then k × 180 = 360 gives k = 2 for every polygon, so every regular polygon tiles.",
          ].join("\n"),
          scores: { justified: 0, strategy: 1, cases: 0, conclusion: 0 },
          failsAt: 1,
          failure: "unjustified-step",
        },
      ],
    },
    {
      id: "grid",
      title: "A triangle on a grid",
      prompt:
        "The points $A(1, 2)$, $B(4, 6)$ and $C(12, 0)$ are the corners of a triangle. Prove that it has a right angle, and say at which corner. Find its area. The point $M(6.5, 1)$ is halfway along $AC$. Prove that $M$ is the same distance from $A$, $B$ and $C$, and so find the area of the circle through all three corners, as a multiple of $\\pi$.",
      answer: {
        kind: "written",
        genre: "proof",
        rubric: [
          {
            criterion: "strategy",
            guide:
              "Finds the squares of the three sides with the distance formula and compares them through the converse of Pythagoras' theorem; uses the two sides that meet at the right angle as base and height for the area; and finds MA, MB and MC with the distance formula, so that the circle with centre M and radius MA passes through all three corners.",
            concepts: ["geo.distance", "geo.pythagoras", "geo.circles"],
          },
          {
            criterion: "justified",
            guide:
              "Works the squares out correctly: AB² = 3² + 4² = 25, BC² = 8² + (−6)² = 100 and AC² = 11² + (−2)² = 125, so AB² + BC² = AC²; and MA² = 5.5² + 1² = 31.25, MB² = (−2.5)² + 5² = 31.25 and MC² = 5.5² + (−1)² = 31.25. Names the converse of Pythagoras' theorem for the right angle, rather than measuring it or saying it looks right.",
            concepts: ["geo.distance", "geo.pythagoras"],
          },
          {
            criterion: "definitions",
            guide:
              "Uses the right meanings: the area as ½ × base × perpendicular height, with AB and BC as base and height because they meet at a right angle; and the circle as the points at one distance, its radius, from its centre, so that its area is π × (radius)² = π × 31.25. Taking AC as a radius, or the diameter as the radius, scores 0.",
            concepts: ["geo.area", "geo.circles"],
          },
          {
            criterion: "conclusion",
            guide:
              "States that the right angle is at B, opposite the longest side AC; that the area is ½ × 5 × 10 = 25; that M is √31.25 from each corner; and that the circle through A, B and C has area 31.25π, or 125π/4.",
          },
        ],
      },
      solution: [
        "$AB^2 = (4 - 1)^2 + (6 - 2)^2 = 9 + 16 = 25$, $BC^2 = (12 - 4)^2 + (0 - 6)^2 = 64 + 36 = 100$ and $AC^2 = (12 - 1)^2 + (0 - 2)^2 = 121 + 4 = 125$.",
        "$AB^2 + BC^2 = 125 = AC^2$, so by the converse of Pythagoras' theorem the triangle has a right angle opposite $AC$, at $B$.",
        "$AB = 5$ and $BC = 10$, and they meet at the right angle, so one is a base and the other its perpendicular height: the area is $\\frac{1}{2} \\times 5 \\times 10 = 25$.",
        "$MA^2 = (6.5 - 1)^2 + (1 - 2)^2 = 30.25 + 1 = 31.25$, $MB^2 = (6.5 - 4)^2 + (1 - 6)^2 = 6.25 + 25 = 31.25$ and $MC^2 = (12 - 6.5)^2 + (0 - 1)^2 = 30.25 + 1 = 31.25$.",
        "So $M$ is $\\sqrt{31.25}$ from all three corners, and the circle with centre $M$ and radius $\\sqrt{31.25}$ passes through $A$, $B$ and $C$.",
        "Its area is $\\pi \\times (\\sqrt{31.25})^2 = 31.25\\pi = \\frac{125\\pi}{4}$.",
      ].join("\n"),
      anchors: [
        {
          label: "complete",
          answer: [
            "AB² = 3² + 4² = 25, BC² = 8² + 6² = 100, AC² = 11² + 2² = 125.",
            "25 + 100 = 125, so by the converse of Pythagoras there is a right angle at B, opposite AC.",
            "AB and BC are perpendicular, so the area is ½ × 5 × 10 = 25.",
            "MA² = 5.5² + 1² = 31.25, MB² = 2.5² + 5² = 31.25, MC² = 5.5² + 1² = 31.25, so M is √31.25 from each corner.",
            "The circle centred at M with radius √31.25 goes through all three, and its area is π × 31.25 = 31.25π.",
          ].join("\n"),
          scores: { strategy: 2, justified: 2, definitions: 2, conclusion: 2 },
          failsAt: null,
        },
        {
          label: "the radius not squared back",
          answer: [
            "AB² = 25, BC² = 100 and AC² = 125, and 25 + 100 = 125, so by the converse of Pythagoras the right angle is at B.",
            "Area = ½ × AB × BC = ½ × 5 × 10 = 25.",
            "MA, MB and MC all come to √31.25, so M is the centre of a circle through A, B and C.",
            "Its area is π × √31.25 ≈ 5.59π.",
          ].join("\n"),
          scores: { strategy: 2, justified: 2, definitions: 0, conclusion: 1 },
          failsAt: 4,
          failure: "unjustified-step",
        },
        {
          label: "the right angle from a sketch",
          answer: [
            "From the drawing the angle at B looks like a right angle.",
            "So the area is ½ × 5 × 10 = 25, taking AB = 5 and BC = 10.",
            "M is in the middle, so it is the centre of the circle, and the area is 31.25π.",
          ].join("\n"),
          scores: { strategy: 1, justified: 0, definitions: 1, conclusion: 1 },
          failsAt: 1,
          failure: "unjustified-step",
        },
      ],
    },
    {
      id: "sine-area",
      title: "Area from two sides and an angle",
      prompt:
        "A triangle has sides $a$ and $b$ with an acute angle $C$ between them. Prove that its area is $\\frac{1}{2}ab\\sin C$. Use it to find the exact area of a triangle with sides 8 cm and 10 cm and an angle of $30^\\circ$ between them, and to show that an equilateral triangle with sides $s$ has area $\\frac{\\sqrt{3}}{4}s^2$. Then a triangle has sides of 6 cm and 9 cm, with an acute angle between them, and an area of 20 square centimetres: find that angle to 1 decimal place.",
      answer: {
        kind: "written",
        genre: "proof",
        rubric: [
          {
            criterion: "strategy",
            guide:
              "Takes a as the base and drops the perpendicular height h from the corner opposite it, so that the area is ½ah, and finds h from the right-angled triangle that has the side b as its hypotenuse and the angle C in it.",
            concepts: ["geo.area", "geo.trig-ratios"],
          },
          {
            criterion: "justified",
            guide:
              "Says why h = b sin C: in that right-angled triangle, h is opposite the angle C and b is the hypotenuse, so sin C = h/b; and uses the exact values sin 30° = 1/2 and sin 60° = √3/2, from half an equilateral triangle, with every angle of an equilateral triangle 60°.",
            concepts: ["geo.trig-ratios"],
          },
          {
            criterion: "definitions",
            guide:
              "Uses the inverse correctly for the last angle: ½ × 6 × 9 × sin C = 20 gives sin C = 20/27, and C = sin⁻¹(20/27) ≈ 47.8°, the acute angle with that sine. Treating sin⁻¹ as 1/sin, or dividing the area by 27 the wrong way round, scores 0.",
            concepts: ["geo.inverse-trig"],
          },
          {
            criterion: "conclusion",
            guide:
              "States that the area is ½ab sin C for every such triangle; that the first triangle has area ½ × 8 × 10 × ½ = 20 square centimetres; that the equilateral triangle has area ½s² × √3/2 = (√3/4)s²; and that the angle is about 47.8°.",
          },
        ],
      },
      solution: [
        "Take the side $a$ as the base, and drop the perpendicular from the corner opposite it, of height $h$. The area is $\\frac{1}{2}ah$.",
        "Call the foot of the perpendicular $H$. As $C$ is acute, $H$ lies on the line of the side $a$, on the same side of $C$ as the rest of that side (on it, or beyond its far end), so the triangle with corners $H$, $C$ and the top corner has a right angle at $H$, the hypotenuse $b$ and the angle $C$, with $h$ opposite $C$. So $\\sin C = \\frac{h}{b}$ and $h = b\\sin C$.",
        "So the area is $\\frac{1}{2}a \\times b\\sin C = \\frac{1}{2}ab\\sin C$.",
        "With sides 8 and 10 and $C = 30^\\circ$: $\\frac{1}{2} \\times 8 \\times 10 \\times \\sin 30^\\circ = 40 \\times \\frac{1}{2} = 20$ square centimetres.",
        "An equilateral triangle has every angle $60^\\circ$, so its area is $\\frac{1}{2} s \\cdot s \\sin 60^\\circ = \\frac{1}{2}s^2 \\times \\frac{\\sqrt{3}}{2} = \\frac{\\sqrt{3}}{4}s^2$.",
        "For the last triangle, $\\frac{1}{2} \\times 6 \\times 9 \\times \\sin C = 20$, so $27\\sin C = 20$, $\\sin C = \\frac{20}{27}$ and, as $C$ is acute, $C = \\sin^{-1}\\left(\\frac{20}{27}\\right) \\approx 47.8^\\circ$.",
      ].join("\n"),
      alternatives: [
        "The perpendicular may be dropped onto the side $b$ instead: its height is $a\\sin C$, and the area is $\\frac{1}{2}b \\times a\\sin C$, the same.",
      ],
      anchors: [
        {
          label: "complete",
          answer: [
            "Base a, height h from the opposite corner, so area = ½ah.",
            "The height makes a right-angled triangle with hypotenuse b and angle C, and h is opposite C: sin C = h/b, so h = b sin C.",
            "Area = ½ab sin C.",
            "½ × 8 × 10 × sin 30° = 40 × ½ = 20 cm².",
            "Equilateral: all angles 60°, so area = ½ × s × s × √3/2 = (√3/4)s².",
            "27 sin C = 20, so sin C = 20/27 and C = sin⁻¹(20/27) ≈ 47.8°.",
          ].join("\n"),
          scores: { strategy: 2, justified: 2, definitions: 2, conclusion: 2 },
          failsAt: null,
        },
        {
          label: "the height assumed",
          answer: [
            "The height is b sin C, so the area is ½ab sin C.",
            "½ × 8 × 10 × ½ = 20 cm², and the equilateral triangle has ½ × s² × √3/2 = (√3/4)s².",
            "sin C = 20/27, so C ≈ 47.8°.",
          ].join("\n"),
          scores: { strategy: 1, justified: 0, definitions: 2, conclusion: 2 },
          failsAt: 1,
          failure: "unjustified-step",
        },
        {
          label: "the slanted side used as the height",
          answer: [
            "The area of a triangle is ½ × base × height, and the height is b.",
            "So the area is ½ab, and multiplying by sin C allows for the slant, giving ½ab sin C.",
            "½ × 8 × 10 × ½ = 20.",
            "sin C = 20/27, so C = 1/sin(20/27) ≈ 1.48.",
          ].join("\n"),
          scores: { strategy: 0, justified: 0, definitions: 0, conclusion: 1 },
          failsAt: 1,
          failure: "unjustified-step",
        },
      ],
    },
    {
      id: "obtuse",
      title: "An obtuse angle",
      prompt:
        "An angle $\\theta$ has $\\sin\\theta = \\frac{3}{5}$, and $\\theta$ is between $90^\\circ$ and $180^\\circ$. Find $\\cos\\theta$ and $\\tan\\theta$ exactly, proving each from the unit circle, with the reason for each sign. Find $\\theta$ in degrees to 1 decimal place, and in radians to 2 decimal places, saying why the inverse sine alone does not give it. Then find, to 1 decimal place, the length of the arc that an angle of $\\theta$ at the centre cuts from a circle of radius 10 cm.",
      answer: {
        kind: "written",
        genre: "proof",
        rubric: [
          {
            criterion: "justified",
            guide:
              "Gets cos²θ = 1 − 9/25 = 16/25 from sin²θ + cos²θ = 1, which holds because the point (cos θ, sin θ) is 1 from the origin; takes the negative root, cos θ = −4/5, because between 90° and 180° the point is left of the y-axis; and gets tan θ = sin θ ÷ cos θ = −3/4. Taking cos θ = 4/5 scores 0.",
            concepts: ["geo.unit-circle"],
          },
          {
            criterion: "cases",
            guide:
              "Explains that sin⁻¹(3/5) ≈ 36.87° is the acute angle with this sine, and that the other angle up to 180° with the same sine is 180° − 36.87° = 143.13°, the reflection in the y-axis, which is the one between 90° and 180°. Giving 36.9° as θ scores 0.",
            concepts: ["geo.inverse-trig", "geo.unit-circle"],
          },
          {
            criterion: "strategy",
            guide:
              "Changes to radians by multiplying by π/180, getting about 2.50, and finds the arc as rθ with θ in radians, 10 × 2.498 ≈ 25.0 cm, or as θ/360 of the circumference with θ in degrees. Multiplying the radius by the angle in degrees scores 0.",
            concepts: ["geo.radians", "geo.circles"],
          },
          {
            criterion: "conclusion",
            guide: "States cos θ = −4/5, tan θ = −3/4, θ ≈ 143.1° ≈ 2.50 radians, and an arc of about 25.0 cm.",
          },
        ],
      },
      solution: [
        "The point $(\\cos\\theta, \\sin\\theta)$ lies on the unit circle, 1 from the origin, so $\\sin^2\\theta + \\cos^2\\theta = 1$ and $\\cos^2\\theta = 1 - \\frac{9}{25} = \\frac{16}{25}$, so $\\cos\\theta = \\pm\\frac{4}{5}$.",
        "Between $90^\\circ$ and $180^\\circ$ the point is left of the $y$-axis, so its $x$-coordinate is negative: $\\cos\\theta = -\\frac{4}{5}$.",
        "So $\\tan\\theta = \\frac{\\sin\\theta}{\\cos\\theta} = \\frac{3/5}{-4/5} = -\\frac{3}{4}$.",
        "$\\sin^{-1}\\left(\\frac{3}{5}\\right) \\approx 36.87^\\circ$ is the acute angle with this sine. Reflecting its point in the $y$-axis keeps the height, so $180^\\circ - 36.87^\\circ = 143.13^\\circ$ has the same sine, and it is the one between $90^\\circ$ and $180^\\circ$: $\\theta \\approx 143.1^\\circ$.",
        "In radians, $\\theta \\approx 143.13 \\times \\frac{\\pi}{180} \\approx 2.50$.",
        "The arc is $r\\theta$ with $\\theta$ in radians: $10 \\times 2.498 \\approx 25.0$ cm.",
      ].join("\n"),
      alternatives: ["For the arc in degrees: $\\frac{143.13}{360} \\times 2\\pi \\times 10 \\approx 25.0$ cm."],
      anchors: [
        {
          label: "complete",
          answer: [
            "(cos θ, sin θ) is on the unit circle, so sin²θ + cos²θ = 1 and cos²θ = 1 − 9/25 = 16/25.",
            "θ is in the second quarter, left of the y-axis, so cos θ is negative: cos θ = −4/5.",
            "tan θ = (3/5) ÷ (−4/5) = −3/4.",
            "sin⁻¹(3/5) ≈ 36.87° is acute; the angle with the same height on the other side is 180° − 36.87° = 143.13°, so θ ≈ 143.1°.",
            "In radians, 143.13 × π/180 ≈ 2.50.",
            "Arc = rθ = 10 × 2.498 ≈ 25.0 cm.",
          ].join("\n"),
          scores: { justified: 2, cases: 2, strategy: 2, conclusion: 2 },
          failsAt: null,
        },
        {
          label: "the sign of the cosine missed",
          answer: [
            "sin²θ + cos²θ = 1, so cos θ = √(16/25) = 4/5.",
            "tan θ = (3/5) ÷ (4/5) = 3/4.",
            "θ = 180° − 36.87° = 143.1°, which is 2.50 radians.",
            "Arc = 10 × 2.50 = 25.0 cm.",
          ].join("\n"),
          scores: { justified: 0, cases: 1, strategy: 2, conclusion: 1 },
          failsAt: 1,
          failure: "missing-case",
        },
        {
          label: "the calculator's angle taken",
          answer: [
            "cos²θ = 16/25 and θ is in the second quarter, so cos θ = −4/5 and tan θ = −3/4.",
            "θ = sin⁻¹(3/5) = 36.9°, which is 0.64 radians.",
            "Arc = 10 × 0.64 = 6.4 cm.",
          ].join("\n"),
          scores: { justified: 2, cases: 0, strategy: 1, conclusion: 0 },
          failsAt: 2,
          failure: "missing-case",
        },
        {
          label: "the arc worked in degrees",
          answer: [
            "cos θ = −4/5, since cos²θ = 16/25 and the point is left of the y-axis; tan θ = −3/4.",
            "θ = 180° − sin⁻¹(3/5) = 143.1°, as the sine is the same on both sides of the y-axis; that is 2.50 radians.",
            "Arc = 10 × 143.1 = 1431 cm.",
          ].join("\n"),
          scores: { justified: 2, cases: 2, strategy: 0, conclusion: 1 },
          failsAt: 3,
          failure: "equivocation",
        },
      ],
    },
  ],
};

import type { CapstoneSpec } from "./types";

/**
 * Mini-capstone for Geometry and trigonometry: six proofs that
 * gather the module's ideas, written unaided and graded against a rubric.
 */
export const maths6: CapstoneSpec = {
  id: "maths-6",
  kind: "mini",
  title: "Shapes, solids, triangles and waves, proved",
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
    "geo.volume",
    "geo.congruence",
    "geo.similarity",
    "geo.radians",
    "geo.unit-circle",
    "geo.trig-graphs",
    "geo.triangle-area",
    "geo.sine-rule",
    "geo.cosine-rule",
    "geo.addition-formulas",
    "geo.double-angle",
    "geo.trig-equations",
  ],
  minutes: 150,
  dek: "Why only three regular polygons tile a floor, a right angle found from coordinates and the circle through three points, a cone cut in two, any triangle solved with the sine and cosine rules, an obtuse angle known only by its sine, and two waves made one.",
  brief: [
    "This mini-capstone closes the Geometry and trigonometry module. It asks you to do at length, and unaided, what the module's lessons taught one piece at a time: reason with the angles of polygons, find lengths, right angles and circles from coordinates with Pythagoras' theorem, prove triangles congruent and similar and use similarity on a solid's volume, solve any triangle with the sine and cosine rules, work with an angle beyond 90° on the unit circle and in radians, and turn two waves into one with the identities.",
    "There are six parts:",
    [
      "1. **Tiling with regular polygons.** The interior angle of a regular polygon, and a proof that only three of them fit round a point.",
      "2. **A triangle on a grid.** A right angle found from coordinates, the triangle's area, and the circle through its three corners.",
      "3. **A cone cut in two.** Equal slant lengths proved by congruence, a smaller cone proved similar, and the volume left below the cut.",
      "4. **Any triangle.** A side, an area and an angle with the cosine rule, ½ab sin C and the sine rule, and a case where two triangles fit.",
      "5. **An obtuse angle.** Its cosine and tangent from its sine, the angle itself in degrees and radians, and an arc it cuts.",
      "6. **One wave.** A sine and a cosine combined into one wave with an addition formula, its graph read, an equation solved for every solution, and a double angle.",
    ].join("\n"),
    "Set aside about two and a half hours. Your answers save as you write, so you can leave and come back. You may use a calculator for the final decimals, but every step before them must be exact and given a reason.",
    "**How it is graded.** Each part is graded against the rubric shown with it, each criterion 0, 1 or 2. To pass, every criterion needs at least 1, no step may fail, and the total must reach 75 per cent. Grading takes a few minutes, and you can leave the page meanwhile.",
    "**If it does not pass yet.** You see what fell short, and can submit twice more. After three tries it opens again three days later. The ideas behind a low mark come back in your reviews.",
    "**Help.** The tutor gives hints only, never answers.",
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
      id: "cone",
      title: "A cone cut in two",
      prompt:
        "A solid cone has a circular base with centre $O$ and radius 6 cm, and its apex $V$ is 8 cm directly above $O$, so that $VO$ is at right angles to the base. Let $P$ and $Q$ be any two points on the rim of the base. Prove that $VP = VQ$, and find this length. The cone is then cut by a plane parallel to its base, 4 cm above the base, into a small cone on top and a piece below it. Prove that the small cone is similar to the whole cone with scale factor $\\frac{1}{2}$, and find the volume of the piece below the cut as a multiple of $\\pi$.",
      answer: {
        kind: "written",
        genre: "proof",
        rubric: [
          {
            criterion: "strategy",
            guide:
              "Proves VP = VQ by showing the triangles VOP and VOQ congruent; proves the similarity from the triangle through V, O and P and the smaller triangle the cut makes inside it; and finds the piece below as the whole cone's volume less the small cone's.",
            concepts: ["geo.congruence", "geo.similarity", "geo.volume"],
          },
          {
            criterion: "justified",
            guide:
              "Gives each reason: VOP and VOQ are congruent by SAS, as VO is shared, OP = OQ = 6 (radii) and both angles at O are right angles, so VP = VQ = √(8² + 6²) = 10 cm by Pythagoras. The cut meets VO at O′ and VP at P′, with O′P′ parallel to OP, so the angles VO′P′ and VOP are equal (corresponding angles) and the angle at V is shared: the triangles are similar by AA, in the ratio VO′ ÷ VO = 4 ÷ 8 = ½.",
            concepts: ["geo.congruence", "geo.similarity", "geo.pythagoras", "geo.angles"],
          },
          {
            criterion: "definitions",
            guide:
              "Uses the right formula and the right power: a cone's volume is ⅓πr²h, so the whole cone is ⅓π × 36 × 8 = 96π; and volumes scale by the cube of the scale factor, so the small cone is 96π × (½)³ = 12π (or ⅓π × 3² × 4 = 12π). Scaling the volume by ½, or by ¼, scores 0.",
            concepts: ["geo.volume", "geo.similarity"],
          },
          {
            criterion: "conclusion",
            guide:
              "States that VP = VQ = 10 cm for any two points of the rim, that the small cone is similar to the whole with scale factor ½, and that the piece below the cut has volume 96π − 12π = 84π cm³.",
          },
        ],
      },
      solution: [
        "The triangles $VOP$ and $VOQ$ share the side $VO$, have $OP = OQ = 6$ as radii, and have right angles at $O$, as $VO$ is at right angles to the base. So they are congruent by SAS, and $VP = VQ$.",
        "By Pythagoras in $VOP$, $VP = \\sqrt{8^2 + 6^2} = \\sqrt{100} = 10$ cm.",
        "The cut is 4 cm above the base, so it meets $VO$ at $O'$ with $VO' = 4$, and meets $VP$ at $P'$. As the cut is parallel to the base, $O'P'$ is parallel to $OP$, so the angles $VO'P'$ and $VOP$ are equal corresponding angles, both right angles, and the angle at $V$ is shared.",
        "So the triangles $VO'P'$ and $VOP$ are similar by AA, with scale factor $\\frac{VO'}{VO} = \\frac{4}{8} = \\frac{1}{2}$: the small cone has height 4 cm and radius $O'P' = 3$ cm, and is the whole cone scaled by $\\frac{1}{2}$.",
        "The whole cone has volume $\\frac{1}{3}\\pi \\times 6^2 \\times 8 = 96\\pi$. Volumes scale by the cube of the scale factor, so the small cone has $96\\pi \\times \\left(\\frac{1}{2}\\right)^3 = 12\\pi$.",
        "The piece below the cut has volume $96\\pi - 12\\pi = 84\\pi$ cm³.",
      ].join("\n"),
      alternatives: [
        "The small cone's volume may be worked out directly as $\\frac{1}{3}\\pi \\times 3^2 \\times 4 = 12\\pi$, once its radius is shown to be 3 cm from the similar triangles.",
      ],
      anchors: [
        {
          label: "complete",
          answer: [
            "VOP and VOQ: VO is common, OP = OQ = 6 (radii), and the angles at O are both 90°. So they are congruent by SAS and VP = VQ.",
            "VP = √(8² + 6²) = 10 cm.",
            "The cut meets VO at O′ (VO′ = 4) and VP at P′. O′P′ ∥ OP, so angle VO′P′ = angle VOP (corresponding), and angle V is shared, so VO′P′ ~ VOP by AA, scale factor 4/8 = ½.",
            "Whole cone: ⅓π × 36 × 8 = 96π. Small cone: 96π × (½)³ = 12π.",
            "Piece below: 96π − 12π = 84π cm³.",
          ].join("\n"),
          scores: { strategy: 2, justified: 2, definitions: 2, conclusion: 2 },
          failsAt: null,
        },
        {
          label: "the volume scaled by the scale factor",
          answer: [
            "VOP ≅ VOQ by SAS (VO common, OP = OQ, right angles at O), so VP = VQ = √(64 + 36) = 10 cm.",
            "The cut is parallel to the base, so the small triangle VO′P′ has the same angles as VOP: similar by AA, scale factor ½.",
            "Whole cone = ⅓π × 36 × 8 = 96π, so the small cone is ½ × 96π = 48π.",
            "Piece below = 96π − 48π = 48π cm³.",
          ].join("\n"),
          scores: { strategy: 2, justified: 2, definitions: 0, conclusion: 1 },
          failsAt: 3,
          failure: "unjustified-step",
        },
        {
          label: "the equal lengths assumed",
          answer: [
            "VP and VQ are both slant heights of the cone, so they are equal, and each is √(8² + 6²) = 10 cm.",
            "The small cone is half the height, so it is similar with scale factor ½.",
            "Volumes: 96π for the whole and 12π for the small cone, so 84π cm³ below the cut.",
          ].join("\n"),
          scores: { strategy: 1, justified: 0, definitions: 2, conclusion: 1 },
          failsAt: 1,
          failure: "circular-step",
        },
        {
          label: "reasons given briefly",
          answer: [
            "SAS: VO shared, OP = OQ = 6, right angles at O. So VP = VQ = 10 cm by Pythagoras.",
            "The cut is parallel to the base, so the small triangle through V has the same angles (corresponding angles, angle V shared): similar, factor 4/8 = ½.",
            "Volume of the whole: ⅓π6²8 = 96π. Small one: 96π/8 = 12π. Below the cut: 84π cm³.",
          ].join("\n"),
          scores: { strategy: 2, justified: 1, definitions: 2, conclusion: 2 },
          failsAt: null,
        },
      ],
    },
    {
      id: "any-triangle",
      title: "Any triangle",
      prompt:
        "In triangle $ABC$, $AB = 7$ cm, $AC = 5$ cm and the angle at $A$ is $120^\\circ$. Find $BC$ exactly, and the triangle's area exactly. Find the angle at $B$ to 1 decimal place, and explain why it has only one possible value. Then a triangle $PQR$ has $PQ = 10$ cm, $QR = 7$ cm and an angle of $40^\\circ$ at $P$. Prove that two different triangles have these measurements, and find the angle at $R$ in each, to 1 decimal place.",
      answer: {
        kind: "written",
        genre: "proof",
        rubric: [
          {
            criterion: "strategy",
            guide:
              "Chooses the right tool each time: the cosine rule for BC, from two sides and the angle between them; ½ab sin C for the area; and the sine rule for the angles B and R, from a side and the angle opposite it.",
            concepts: ["geo.cosine-rule", "geo.triangle-area", "geo.sine-rule"],
          },
          {
            criterion: "justified",
            guide:
              "Uses the exact values cos 120° = −½ and sin 120° = √3/2, with the sign of the cosine from the unit circle, and works them correctly: BC² = 49 + 25 − 2 × 7 × 5 × (−½) = 109, the area ½ × 7 × 5 × √3/2 = 35√3/4, sin B = 5 sin 120° ÷ √109 and sin R = 10 sin 40° ÷ 7.",
            concepts: ["geo.unit-circle", "geo.cosine-rule", "geo.triangle-area"],
          },
          {
            criterion: "cases",
            guide:
              "Settles the ambiguous case both times: in ABC the angle A is obtuse, so B must be acute (a triangle has at most one angle of 90° or more), and only 24.5° fits; in PQR, sin R = 0.918... gives R = 66.7° or 113.3°, and both fit, as 40° + 113.3° is under 180°, so there are two triangles.",
            concepts: ["geo.sine-rule", "geo.polygons"],
          },
          {
            criterion: "conclusion",
            guide:
              "States BC = √109 ≈ 10.44 cm, the area 35√3/4 ≈ 15.16 cm², B ≈ 24.5°, and R ≈ 66.7° in one triangle PQR and 113.3° in the other.",
          },
        ],
      },
      solution: [
        "Two sides and the angle between them call for the cosine rule: $BC^2 = 7^2 + 5^2 - 2 \\times 7 \\times 5\\cos 120^\\circ$. On the unit circle $120^\\circ$ lies in the second quarter, where cosine is negative, and $\\cos 120^\\circ = -\\cos 60^\\circ = -\\frac{1}{2}$. So $BC^2 = 74 + 35 = 109$ and $BC = \\sqrt{109} \\approx 10.44$ cm.",
        "The area is $\\frac{1}{2} \\times 7 \\times 5 \\times \\sin 120^\\circ = \\frac{35}{2} \\times \\frac{\\sqrt{3}}{2} = \\frac{35\\sqrt{3}}{4} \\approx 15.16$ cm², as $\\sin 120^\\circ = \\sin 60^\\circ$.",
        "By the sine rule, $\\sin B = \\frac{AC\\sin A}{BC} = \\frac{5 \\times \\frac{\\sqrt{3}}{2}}{\\sqrt{109}} \\approx 0.4148$, so $B \\approx 24.5^\\circ$ or $155.5^\\circ$. A triangle's angles add up to $180^\\circ$, and $A$ is already $120^\\circ$, so $B$ is under $60^\\circ$: only $24.5^\\circ$ fits.",
        "In $PQR$ the side opposite $P$ is $QR = 7$ and the side opposite $R$ is $PQ = 10$, so $\\sin R = \\frac{10\\sin 40^\\circ}{7} \\approx 0.9183$, which is less than 1. So $R \\approx 66.7^\\circ$ or $R \\approx 180^\\circ - 66.7^\\circ = 113.3^\\circ$.",
        "Both leave room for the $40^\\circ$ at $P$: $40^\\circ + 66.7^\\circ$ and $40^\\circ + 113.3^\\circ$ are both under $180^\\circ$, so each gives a positive third angle and a triangle. So two different triangles fit, with $R \\approx 66.7^\\circ$ in one and $113.3^\\circ$ in the other.",
      ].join("\n"),
      anchors: [
        {
          label: "complete",
          answer: [
            "Cosine rule: BC² = 49 + 25 − 70 cos 120°, and cos 120° = −½ (second quarter, cosine negative), so BC² = 109 and BC = √109 ≈ 10.44 cm.",
            "Area = ½ × 7 × 5 × sin 120° = 35/2 × √3/2 = 35√3/4 ≈ 15.16 cm².",
            "Sine rule: sin B = 5 sin 120°/√109 ≈ 0.4148, so B ≈ 24.5°. It can't be 155.5°, as A = 120° leaves less than 60° for B and C.",
            "PQR: sin R = 10 sin 40°/7 ≈ 0.918, so R ≈ 66.7° or 113.3°.",
            "40° + 113.3° < 180°, so both give a triangle: two triangles, with R ≈ 66.7° and R ≈ 113.3°.",
          ].join("\n"),
          scores: { strategy: 2, justified: 2, cases: 2, conclusion: 2 },
          failsAt: null,
        },
        {
          label: "the second triangle missed",
          answer: [
            "BC² = 49 + 25 − 70 × (−½) = 109, so BC = √109.",
            "Area = ½ × 7 × 5 × √3/2 = 35√3/4.",
            "sin B = 5 × (√3/2)/√109, so B = 24.5°.",
            "sin R = 10 sin 40°/7 = 0.918, so R = 66.7°, and there is one triangle.",
          ].join("\n"),
          scores: { strategy: 2, justified: 2, cases: 0, conclusion: 1 },
          failsAt: 4,
          failure: "missing-case",
        },
        {
          label: "the sign of cos 120° dropped",
          answer: [
            "BC² = 7² + 5² − 2 × 7 × 5 × ½ = 39, so BC = √39 ≈ 6.24 cm.",
            "Area = ½ × 7 × 5 × sin 120° = 35√3/4.",
            "sin B = 5 sin 120°/√39 ≈ 0.693, so B ≈ 43.9°, the only value as A is obtuse.",
            "sin R = 10 sin 40°/7 ≈ 0.918: R ≈ 66.7° or 113.3°, and both fit as 40° + 113.3° < 180°.",
          ].join("\n"),
          scores: { strategy: 2, justified: 0, cases: 2, conclusion: 1 },
          failsAt: 1,
          failure: "unjustified-step",
        },
        {
          label: "reasons given briefly",
          answer: [
            "BC² = 49 + 25 + 35 = 109, BC = √109.",
            "Area = 35√3/4.",
            "sin B = 5 sin 120°/√109, B = 24.5° (A is obtuse, so B is acute).",
            "sin R = 10 sin 40°/7, R = 66.7° or 113.3°; both leave room for 40°, so two triangles.",
          ].join("\n"),
          scores: { strategy: 2, justified: 1, cases: 2, conclusion: 2 },
          failsAt: null,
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
    {
      id: "waves",
      title: "One wave",
      prompt:
        "Let $f(x) = \\sqrt{3}\\sin x - \\cos x$. Prove, with an addition formula, that $f(x) = 2\\sin(x - 30^\\circ)$ for every angle $x$. Give the amplitude and the period of $f$, its greatest value, and the first angle $x \\ge 0^\\circ$ at which it is reached. Find every solution of $f(x) = 1$ with $0^\\circ \\le x < 360^\\circ$, and say why there are no others. Finally, use a double-angle formula to prove that $f(x)^2 = 2 - 2\\cos(2x - 60^\\circ)$ for every $x$.",
      answer: {
        kind: "written",
        genre: "proof",
        rubric: [
          {
            criterion: "strategy",
            guide:
              "Expands 2 sin(x − 30°) with the formula for the sine of a difference; reads the amplitude, period and greatest value from the one-wave form; solves f(x) = 1 by putting u = x − 30° and finding every u in its range; and writes f(x)² as 4 sin²(x − 30°) to use cos 2θ = 1 − 2 sin²θ.",
            concepts: ["geo.addition-formulas", "geo.trig-graphs", "geo.trig-equations", "geo.double-angle"],
          },
          {
            criterion: "justified",
            guide:
              "Uses the exact values cos 30° = √3/2 and sin 30° = ½ in the expansion; says the amplitude is 2 and the period 360°, as sin runs from −1 to 1 and repeats every 360°, so the greatest value 2 is first reached where x − 30° = 90°, at x = 120°; and gives the range of u, from −30° up to 330°.",
            concepts: ["geo.addition-formulas", "geo.trig-graphs", "geo.trig-ratios"],
          },
          {
            criterion: "cases",
            guide:
              "Finds both solutions, x = 60° and x = 180°, from u = 30° and u = 150°, and says why there are no others: in the range of u, one whole turn, sin u = ½ only at 30° and 180° − 30°, the two points of the unit circle at height ½, and 30° − 360° and 150° + 360° lie outside it.",
            concepts: ["geo.trig-equations", "geo.unit-circle"],
          },
          {
            criterion: "conclusion",
            guide:
              "States f(x) = 2 sin(x − 30°) for every x; amplitude 2, period 360°, greatest value 2, first at x = 120°; the solutions 60° and 180° and no others; and f(x)² = 4 sin²(x − 30°) = 2(1 − cos(2x − 60°)) = 2 − 2 cos(2x − 60°).",
          },
        ],
      },
      solution: [
        "By the sine of a difference, $2\\sin(x - 30^\\circ) = 2(\\sin x\\cos 30^\\circ - \\cos x\\sin 30^\\circ) = 2\\left(\\frac{\\sqrt{3}}{2}\\sin x - \\frac{1}{2}\\cos x\\right) = \\sqrt{3}\\sin x - \\cos x = f(x)$, for every $x$.",
        "So $f$ is a sine wave with amplitude 2 and period $360^\\circ$: it runs from $-2$ to 2. Its greatest value, 2, is first reached for $x \\ge 0^\\circ$ where $x - 30^\\circ = 90^\\circ$, at $x = 120^\\circ$.",
        "$f(x) = 1$ means $\\sin(x - 30^\\circ) = \\frac{1}{2}$. Let $u = x - 30^\\circ$; as $x$ runs from $0^\\circ$ up to $360^\\circ$, $u$ runs from $-30^\\circ$ up to $330^\\circ$, one whole turn.",
        "In one turn the line at height $\\frac{1}{2}$ meets the unit circle at two points, $u = 30^\\circ$ and $u = 180^\\circ - 30^\\circ = 150^\\circ$, both in the range; the others, $30^\\circ - 360^\\circ$ and $150^\\circ + 360^\\circ$ and so on, are outside it. So $x = 60^\\circ$ or $x = 180^\\circ$, and there are no others.",
        "Finally, $f(x)^2 = 4\\sin^2(x - 30^\\circ)$. As $\\cos 2\\theta = 1 - 2\\sin^2\\theta$, $2\\sin^2\\theta = 1 - \\cos 2\\theta$; with $\\theta = x - 30^\\circ$, $f(x)^2 = 2(1 - \\cos(2x - 60^\\circ)) = 2 - 2\\cos(2x - 60^\\circ)$.",
      ].join("\n"),
      anchors: [
        {
          label: "complete",
          answer: [
            "2 sin(x − 30°) = 2(sin x cos 30° − cos x sin 30°) = 2(√3/2 sin x − ½ cos x) = √3 sin x − cos x.",
            "Amplitude 2, period 360°, greatest value 2, first where x − 30° = 90°, so x = 120°.",
            "f(x) = 1: sin(x − 30°) = ½. With u = x − 30° from −30° to 330°, sin u = ½ only at u = 30° and 150° (the two points at height ½ on the circle; the rest are a turn away, out of range).",
            "So x = 60° or 180°, and no others.",
            "f² = 4 sin²(x − 30°) = 2(1 − cos(2x − 60°)) = 2 − 2cos(2x − 60°), since cos 2θ = 1 − 2 sin²θ.",
          ].join("\n"),
          scores: { strategy: 2, justified: 2, cases: 2, conclusion: 2 },
          failsAt: null,
        },
        {
          label: "only the calculator's solution",
          answer: [
            "2 sin(x − 30°) = 2 sin x cos 30° − 2 cos x sin 30° = √3 sin x − cos x.",
            "Amplitude 2, period 360°, greatest 2 at x = 120°.",
            "sin(x − 30°) = ½, so x − 30° = sin⁻¹(½) = 30°, and x = 60°.",
            "f² = 4 sin²(x − 30°) = 2 − 2cos(2x − 60°).",
          ].join("\n"),
          scores: { strategy: 2, justified: 2, cases: 0, conclusion: 1 },
          failsAt: 3,
          failure: "missing-case",
        },
        {
          label: "the wave shifted the wrong way",
          answer: [
            "√3 sin x − cos x = 2 sin(x + 30°), as the cosine part shifts the wave by 30°.",
            "So the greatest value 2 is at x + 30° = 90°, x = 60°.",
            "f(x) = 1 gives x + 30° = 30° or 150°, so x = 0° or 120°.",
          ].join("\n"),
          scores: { strategy: 1, justified: 0, cases: 1, conclusion: 0 },
          failsAt: 1,
          failure: "unjustified-step",
        },
        {
          label: "reasons given briefly",
          answer: [
            "Expanding: 2 sin(x − 30°) = √3 sin x − cos x, using cos 30° = √3/2 and sin 30° = ½.",
            "Amplitude 2, period 360°, greatest 2 at x = 120°.",
            "sin(x − 30°) = ½: x − 30° = 30° or 150° in its range of −30° to 330°, so x = 60° or 180°.",
            "f² = 4 sin²(x − 30°) = 2 − 2cos(2x − 60°) by cos 2θ = 1 − 2 sin²θ.",
          ].join("\n"),
          scores: { strategy: 2, justified: 2, cases: 1, conclusion: 2 },
          failsAt: null,
        },
      ],
    },
  ],
};

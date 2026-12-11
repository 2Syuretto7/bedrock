import {
  Answer,
  Check,
  Definition,
  Example,
  Gap,
  Interactive,
  Next,
  Principle,
  Proof,
  Theorem,
} from "@/components/lesson/blocks";
import { NextLesson } from "@/components/lesson/next-lesson";
import { Tex } from "@/components/maths/tex";
import { Slot } from "@/components/lesson/slot";
import { SquaresOnSides } from "@/components/viz/lazy";

/** Geometry and trigonometry, lesson 4: Pythagoras' theorem, its converse, and the distance between two points. */
export default function Body() {
  return (
    <>
      <p>
        One fact about right-angled triangles connects lengths to areas, and it is used more than almost any other in
        mathematics: the squares on the two shorter sides add up to the square on the longest. With it, two sides of a
        right-angled triangle give the third, and two points on a grid give the distance between them.
      </p>

      <h2 className="text-h4">The theorem</h2>
      <Definition term="Hypotenuse">
        <p>
          In a right-angled triangle, the side opposite the right angle is the hypotenuse. It is always the longest
          side. The two sides that meet at the right angle are the legs.
        </p>
      </Definition>
      <Theorem name="Pythagoras’ theorem">
        <p>
          In a right-angled triangle with legs <Tex>{"a"}</Tex> and <Tex>{"b"}</Tex> and hypotenuse <Tex>{"c"}</Tex>,{" "}
          <Tex>{"a^2 + b^2 = c^2"}</Tex>.
        </p>
      </Theorem>
      <Proof>
        <p>
          Fit four congruent copies of the triangle into a square of side <Tex>{"a + b"}</Tex>, one in each corner, so
          that each side of the big square is a leg <Tex>{"a"}</Tex> of one triangle followed by a leg <Tex>{"b"}</Tex>{" "}
          of the next. Their hypotenuses enclose a shape in the middle with four sides of length <Tex>{"c"}</Tex>. Each
          of its corners is a right angle: there, the two acute angles of a triangle sit side by side on a straight
          line, and they add up to <Tex>{"90^\\circ"}</Tex>, as the triangle&rsquo;s three angles make{" "}
          <Tex>{"180^\\circ"}</Tex> and one is <Tex>{"90^\\circ"}</Tex>, so the angle left between them is{" "}
          <Tex>{"90^\\circ"}</Tex>. So the middle is a square, of area <Tex>{"c^2"}</Tex>. The big square&rsquo;s area
          is the four triangles and the middle: <Tex>{"(a + b)^2 = 4 \\times \\tfrac{1}{2}ab + c^2"}</Tex>. Expanding,{" "}
          <Tex>{"a^2 + 2ab + b^2 = 2ab + c^2"}</Tex>, and taking <Tex>{"2ab"}</Tex> from both sides leaves{" "}
          <Tex>{"a^2 + b^2 = c^2"}</Tex>.
        </p>
      </Proof>
      <Interactive name="Squares on the sides">
        <p className="text-body text-ink-secondary">
          Choose the two legs, then move the four triangles from one arrangement to the other: they cover the same area
          both times, so the tilted square and the two smaller squares must have the same area.
        </p>
        <SquaresOnSides />
      </Interactive>
      <Example name="Finding a side">
        <p>
          The legs are 5 cm and 12 cm: <Tex>{"c^2 = 25 + 144 = 169"}</Tex>, so the hypotenuse is{" "}
          <Tex>{"c = \\sqrt{169} = 13"}</Tex> cm. Now the hypotenuse is 10 cm and one leg 6 cm:{" "}
          <Tex>{"b^2 = 100 - 36 = 64"}</Tex>, so the other leg is 8 cm. When the square is not a perfect square, the
          side is a surd: legs of 2 cm and 6 cm give <Tex>{"c = \\sqrt{40} = 2\\sqrt{10}"}</Tex>, about 6.32 cm.
        </p>
      </Example>
      <Gap>
        <p>
          To find a leg, subtract: <Tex>{"b^2 = c^2 - a^2"}</Tex>. Adding the squares only ever gives the hypotenuse, so
          a leg worked out that way comes out longer than the hypotenuse, which no leg can be. And take the square root
          at the end: <Tex>{"c^2"}</Tex> is an area, not a length.
        </p>
      </Gap>
      <Slot id="ph-side" />
      <Theorem name="The converse">
        <p>
          If the sides of a triangle satisfy <Tex>{"a^2 + b^2 = c^2"}</Tex>, the triangle has a right angle, opposite
          the side <Tex>{"c"}</Tex>. So squaring the sides tests for a right angle without measuring one.
        </p>
      </Theorem>
      <Proof>
        <p>
          Draw a second triangle with a right angle between two legs <Tex>{"a"}</Tex> and <Tex>{"b"}</Tex>. By
          Pythagoras&rsquo; theorem its hypotenuse is <Tex>{"\\sqrt{a^2 + b^2}"}</Tex>, which is <Tex>{"c"}</Tex>. So
          the two triangles have the same three sides and are congruent by SSS, and their matching angles are equal: the
          angle opposite <Tex>{"c"}</Tex> in the first is the right angle of the second.
        </p>
      </Proof>
      <Slot id="ph-converse" />
      <Check>
        <p>A square has a diagonal of 10 cm. How long is each side, and what is its area?</p>
        <Answer>
          <p>
            The diagonal is the hypotenuse of a right-angled triangle whose legs are two sides, <Tex>{"s"}</Tex> each:{" "}
            <Tex>{"s^2 + s^2 = 100"}</Tex>, so <Tex>{"s^2 = 50"}</Tex>. That is already the area, 50 square centimetres,
            and each side is <Tex>{"\\sqrt{50} = 5\\sqrt{2}"}</Tex>, about 7.07 cm.
          </p>
        </Answer>
      </Check>

      <h2 className="text-h4">Distance between two points</h2>
      <Principle name="The distance formula">
        <p>
          From <Tex>{"(x_1, y_1)"}</Tex> to <Tex>{"(x_2, y_2)"}</Tex>, go across <Tex>{"x_2 - x_1"}</Tex> and up{" "}
          <Tex>{"y_2 - y_1"}</Tex>. These are the legs of a right-angled triangle whose hypotenuse joins the points, so
          the distance between them is <Tex>{"d = \\sqrt{(x_2 - x_1)^2 + (y_2 - y_1)^2}"}</Tex>. A difference that comes
          out negative does no harm: its square is the same.
        </p>
      </Principle>
      <Example name="Two points">
        <p>
          From <Tex>{"(1, 2)"}</Tex> to <Tex>{"(7, 10)"}</Tex> is 6 across and 8 up, so the distance is{" "}
          <Tex>{"\\sqrt{36 + 64} = \\sqrt{100} = 10"}</Tex>. From <Tex>{"(3, -1)"}</Tex> to <Tex>{"(-1, 2)"}</Tex> is{" "}
          <Tex>{"-4"}</Tex> across and 3 up, and <Tex>{"\\sqrt{16 + 9} = 5"}</Tex>.
        </p>
      </Example>
      <Slot id="di-points" />
      <Check>
        <p>
          Which point is further from the origin, <Tex>{"(5, 5)"}</Tex> or <Tex>{"(7, 1)"}</Tex>?
        </p>
        <Answer>
          <p>
            Neither. The squares of their distances are <Tex>{"25 + 25 = 50"}</Tex> and <Tex>{"49 + 1 = 50"}</Tex>, so
            both are <Tex>{"\\sqrt{50}"}</Tex> from the origin: they lie on one circle round it.
          </p>
        </Answer>
      </Check>

      <h2 className="text-h4">Prove it</h2>
      <Slot id="ph-prove" />

      <Next>
        <NextLesson id="geo-trig">
          The ratios of the sides of a right-angled triangle, which turn an angle into a length and a length back into
          an angle.
        </NextLesson>
        <p>
          <strong className="font-medium">Distance in many dimensions.</strong> Two lists of a thousand numbers are two
          points in a space of a thousand dimensions, and the distance between them adds the squares of all thousand
          differences, as here with two. A model&rsquo;s error is often measured this way, as the squared distance
          between what it predicts and what is true.
        </p>
      </Next>
    </>
  );
}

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
import { Tex } from "@/components/maths/tex";
import { Slot } from "@/components/lesson/slot";
import { RightTriangle } from "@/components/viz/lazy";

/** Geometry and trigonometry, lesson 4: the trigonometric ratios, their exact values, and finding an angle. */
export default function Body() {
  return (
    <>
      <p>
        Pythagoras&rsquo; theorem connects the three sides of a right-angled triangle, but says nothing about its
        angles. Trigonometry does: once one other angle is known, the triangle&rsquo;s shape is fixed, and the ratios of
        its sides are fixed with it. Those ratios turn an angle and one side into the other sides, and two sides back
        into an angle.
      </p>

      <h2 className="text-h4">Ratios of the sides</h2>
      <Definition term="Opposite, adjacent and hypotenuse">
        <p>
          Pick one of the two acute angles of a right-angled triangle, and call it <Tex>{"\\theta"}</Tex>, the Greek
          letter theta. The hypotenuse is opposite the right angle, as always. The side across the triangle from{" "}
          <Tex>{"\\theta"}</Tex> is the opposite side, and the remaining side, which runs from <Tex>{"\\theta"}</Tex> to
          the right angle, is the adjacent side.
        </p>
      </Definition>
      <Definition term="Sine, cosine and tangent">
        <p>
          <Tex>{"\\sin\\theta = \\dfrac{\\text{opposite}}{\\text{hypotenuse}}"}</Tex>,{" "}
          <Tex>{"\\cos\\theta = \\dfrac{\\text{adjacent}}{\\text{hypotenuse}}"}</Tex> and{" "}
          <Tex>{"\\tan\\theta = \\dfrac{\\text{opposite}}{\\text{adjacent}}"}</Tex>. Some remember them as SOH CAH TOA.
        </p>
      </Definition>
      <Principle name="Why the angle alone decides them">
        <p>
          Two right-angled triangles that share an angle <Tex>{"\\theta"}</Tex> share all three angles, as the third is{" "}
          <Tex>{"180^\\circ - 90^\\circ - \\theta"}</Tex> in both. Triangles with the same three angles are scaled
          copies of one another, a fact of geometry taken here without its proof: every side is multiplied by the same
          number, which cancels when one side is divided by another. Each angle has one sine, one cosine and one
          tangent, whatever the size of the triangle.
        </p>
      </Principle>
      <Interactive name="A right-angled triangle">
        <p className="text-body text-ink-secondary">
          Change the hypotenuse to scale the triangle, and the three ratios stay put; change the angle, and they move.
        </p>
        <RightTriangle />
      </Interactive>
      <Example name="Finding a side">
        <p>
          The hypotenuse is 12 cm and <Tex>{"\\theta = 25^\\circ"}</Tex>; the side wanted is opposite{" "}
          <Tex>{"\\theta"}</Tex>. Opposite and hypotenuse mean sine:{" "}
          <Tex>{"\\text{opp} = 12\\sin 25^\\circ \\approx 5.07"}</Tex> cm. When the unknown is the bottom of the
          fraction, rearrange: if the opposite side is 7 cm and <Tex>{"\\theta = 55^\\circ"}</Tex>, the hypotenuse is{" "}
          <Tex>{"7 \\div \\sin 55^\\circ \\approx 8.55"}</Tex> cm.
        </p>
      </Example>
      <Gap>
        <p>
          A calculator must be set to degrees; in radians, the next lesson&rsquo;s other measure of angle,{" "}
          <Tex>{"\\sin 35"}</Tex> is a different number altogether. And choose the ratio by the two sides involved, the
          one you know and the one you want, not by habit.
        </p>
      </Gap>
      <Slot id="tg-sides" />
      <Theorem name="Exact values">
        <p>
          <Tex>{"\\sin 30^\\circ = \\tfrac{1}{2}"}</Tex>, <Tex>{"\\cos 30^\\circ = \\tfrac{\\sqrt{3}}{2}"}</Tex>,{" "}
          <Tex>{"\\tan 30^\\circ = \\tfrac{1}{\\sqrt{3}}"}</Tex>;{" "}
          <Tex>{"\\sin 45^\\circ = \\cos 45^\\circ = \\tfrac{\\sqrt{2}}{2}"}</Tex>, <Tex>{"\\tan 45^\\circ = 1"}</Tex>;{" "}
          <Tex>{"\\sin 60^\\circ = \\tfrac{\\sqrt{3}}{2}"}</Tex>, <Tex>{"\\cos 60^\\circ = \\tfrac{1}{2}"}</Tex>,{" "}
          <Tex>{"\\tan 60^\\circ = \\sqrt{3}"}</Tex>.
        </p>
      </Theorem>
      <Proof>
        <p>
          Cut a square of side 1 along a diagonal. Each half is a right-angled triangle with two{" "}
          <Tex>{"45^\\circ"}</Tex> angles, legs of 1, and by Pythagoras a hypotenuse of <Tex>{"\\sqrt{2}"}</Tex>. So{" "}
          <Tex>{"\\sin 45^\\circ = \\cos 45^\\circ = \\tfrac{1}{\\sqrt{2}} = \\tfrac{\\sqrt{2}}{2}"}</Tex> and{" "}
          <Tex>{"\\tan 45^\\circ = 1"}</Tex>. Now take an equilateral triangle of side 2, whose angles are all{" "}
          <Tex>{"60^\\circ"}</Tex>, and drop the height <Tex>{"h"}</Tex> from its top corner. It cuts the base into two
          parts, each <Tex>{"\\sqrt{4 - h^2}"}</Tex> by Pythagoras, so they are equal, 1 each. Each half has angles of{" "}
          <Tex>{"60^\\circ"}</Tex>, <Tex>{"30^\\circ"}</Tex> and <Tex>{"90^\\circ"}</Tex>, a hypotenuse of 2, a base of
          1, and a height of <Tex>{"\\sqrt{4 - 1} = \\sqrt{3}"}</Tex>. Reading the ratios off it, from the{" "}
          <Tex>{"30^\\circ"}</Tex> corner and then the <Tex>{"60^\\circ"}</Tex> one, gives the rest.
        </p>
      </Proof>
      <Slot id="tg-exact" />
      <Check>
        <p>
          Why can the sine or the cosine of an angle in a right-angled triangle never be more than 1, when its tangent
          can be as large as you like?
        </p>
        <Answer>
          <p>
            Sine and cosine divide a leg by the hypotenuse, and the hypotenuse is the longest side, so the fraction is
            less than 1. Tangent divides one leg by the other, and as the angle nears <Tex>{"90^\\circ"}</Tex> the
            opposite side grows while the adjacent one shrinks towards nothing.
          </p>
        </Answer>
      </Check>

      <h2 className="text-h4">Finding an angle</h2>
      <Definition term="Inverse sine, cosine and tangent">
        <p>
          The inverse functions run the ratios backwards. If <Tex>{"\\sin\\theta = 0.6"}</Tex> for an acute angle{" "}
          <Tex>{"\\theta"}</Tex>, then <Tex>{"\\theta = \\sin^{-1}(0.6) \\approx 36.87^\\circ"}</Tex>; likewise{" "}
          <Tex>{"\\cos^{-1}"}</Tex> and <Tex>{"\\tan^{-1}"}</Tex>. On a calculator they are often marked asin, acos and
          atan.
        </p>
      </Definition>
      <Example name="An angle from two sides">
        <p>
          A right-angled triangle has 5 cm opposite <Tex>{"\\theta"}</Tex> and 7 cm adjacent to it. Opposite and
          adjacent mean tangent: <Tex>{"\\tan\\theta = \\tfrac{5}{7}"}</Tex>, so{" "}
          <Tex>{"\\theta = \\tan^{-1}\\left(\\tfrac{5}{7}\\right) \\approx 35.5^\\circ"}</Tex>, and the other acute
          angle is <Tex>{"90^\\circ - 35.5^\\circ = 54.5^\\circ"}</Tex>.
        </p>
      </Example>
      <Gap>
        <p>
          <Tex>{"\\sin^{-1}x"}</Tex> is the angle whose sine is <Tex>{"x"}</Tex>, not <Tex>{"\\tfrac{1}{\\sin x}"}</Tex>
          : the <Tex>{"-1"}</Tex> marks an inverse function, as <Tex>{"f^{-1}"}</Tex> does, not a power.
        </p>
      </Gap>
      <Slot id="it-angle" />
      <Check>
        <p>
          A wheelchair ramp may rise at most 1 cm for every 12 cm it runs along the ground. What is the steepest angle
          it may make with the ground?
        </p>
        <Answer>
          <p>
            The rise is opposite the angle and the run adjacent to it, so the steepest angle is{" "}
            <Tex>{"\\tan^{-1}\\left(\\tfrac{1}{12}\\right) \\approx 4.8^\\circ"}</Tex>, which feels far gentler than it
            sounds.
          </p>
        </Answer>
      </Check>

      <h2 className="text-h4">Prove it</h2>
      <Slot id="tg-prove" />

      <Next>
        <p>
          <strong className="font-medium">Radians and the unit circle.</strong> Next in maths, sine and cosine for any
          angle at all, from a point going round a circle, and radians, the measure of angle that mathematics uses.
        </p>
        <p>
          <strong className="font-medium">Saving data as JSON.</strong> Next in Python, saving lists and dictionaries to
          a file in a form any language can read back, and keeping a log a line at a time.
        </p>
        <p>
          <strong className="font-medium">Waves and rotations.</strong> Sine and cosine describe every wave and every
          turn: sound, light, the seasons. A transformer, the kind of model behind today&rsquo;s language models, marks
          the position of each word with sines and cosines of different frequencies.
        </p>
      </Next>
    </>
  );
}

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
import { TriangleRules } from "@/components/viz/lazy";

/** Geometry and trigonometry, lesson 7: the area of any triangle, the sine rule and the cosine rule. */
export default function Body() {
  return (
    <>
      <p>
        Sine, cosine and tangent began as ratios in a right-angled triangle, but most triangles have no right angle: a
        field between three hedges, the triangle a surveyor sights between two landmarks and a far hill, the arm and
        cable of a crane. Three facts handle every one of them. Each rests on the sines and cosines of the unit circle,
        which is why they hold for obtuse angles as well as acute ones.
      </p>
      <Definition term="Naming a triangle">
        <p>
          Call the corners <Tex>{"A"}</Tex>, <Tex>{"B"}</Tex> and <Tex>{"C"}</Tex>, and the angles at them by the same
          letters. Each side takes the small letter of the corner across from it: <Tex>{"a"}</Tex> is the side{" "}
          <Tex>{"BC"}</Tex>, opposite the angle <Tex>{"A"}</Tex>; <Tex>{"b"}</Tex> is <Tex>{"CA"}</Tex>; and{" "}
          <Tex>{"c"}</Tex> is <Tex>{"AB"}</Tex>.
        </p>
      </Definition>

      <h2 className="text-h4">The area of any triangle</h2>
      <Theorem name="Two sides and the angle between them">
        <p>
          The area of a triangle is <Tex>{"\\tfrac{1}{2}ab\\sin C"}</Tex>: half the product of two sides, times the sine
          of the angle between them.
        </p>
      </Theorem>
      <Proof>
        <p>
          Take <Tex>{"a"}</Tex> as the base, and drop the height <Tex>{"h"}</Tex> from <Tex>{"A"}</Tex> to the line
          through <Tex>{"B"}</Tex> and <Tex>{"C"}</Tex>, meeting it at a right angle at <Tex>{"H"}</Tex>. If{" "}
          <Tex>{"C"}</Tex> is acute, the right-angled triangle <Tex>{"AHC"}</Tex> has the hypotenuse <Tex>{"b"}</Tex>{" "}
          and the angle <Tex>{"C"}</Tex>, so <Tex>{"h = b\\sin C"}</Tex>. If <Tex>{"C"}</Tex> is obtuse,{" "}
          <Tex>{"H"}</Tex> lies beyond <Tex>{"C"}</Tex>, outside the triangle, and the angle at <Tex>{"C"}</Tex> in{" "}
          <Tex>{"AHC"}</Tex> is <Tex>{"180^\\circ - C"}</Tex>, so <Tex>{"h = b\\sin(180^\\circ - C) = b\\sin C"}</Tex>{" "}
          by the symmetry of the unit circle. If <Tex>{"C"}</Tex> is a right angle,{" "}
          <Tex>{"h = b = b\\sin 90^\\circ"}</Tex>. In every case the area is half the base times the height,{" "}
          <Tex>{"\\tfrac{1}{2}a \\cdot b\\sin C"}</Tex>.
        </p>
      </Proof>
      <Example name="A plot of land">
        <p>
          Two fences meet at <Tex>{"115^\\circ"}</Tex> and run 40 m and 25 m from the corner. The plot closed off by a
          straight third side has an area of{" "}
          <Tex>{"\\tfrac{1}{2} \\times 40 \\times 25 \\times \\sin 115^\\circ \\approx 453.2"}</Tex> m².
        </p>
      </Example>
      <Gap>
        <p>
          The angle must be the one between the two sides used. With any other angle of the triangle, the product is not
          half a base times its height, and the area comes out wrong.
        </p>
      </Gap>
      <Slot id="ta-area" />
      <Check>
        <p>
          Two triangles each have sides of 5 cm and 12 cm. In one the angle between them is <Tex>{"40^\\circ"}</Tex>,
          and in the other <Tex>{"140^\\circ"}</Tex>, so the second is far flatter. Which has the larger area?
        </p>
        <Answer>
          <p>
            Neither: <Tex>{"\\sin 140^\\circ = \\sin 40^\\circ"}</Tex>, so the areas are equal. With the 12 cm side as
            the base, both heights are <Tex>{"5\\sin 40^\\circ"}</Tex>; the obtuse triangle&rsquo;s height just falls
            outside it.
          </p>
        </Answer>
      </Check>

      <h2 className="text-h4">The sine rule</h2>
      <Theorem name="The sine rule">
        <p>
          In any triangle, <Tex>{"\\dfrac{a}{\\sin A} = \\dfrac{b}{\\sin B} = \\dfrac{c}{\\sin C}"}</Tex>: each side
          divided by the sine of the angle opposite it gives the same number.
        </p>
      </Theorem>
      <Proof>
        <p>
          Work out the area three times, each time from a different pair of sides and the angle between them:{" "}
          <Tex>{"\\tfrac{1}{2}bc\\sin A = \\tfrac{1}{2}ca\\sin B = \\tfrac{1}{2}ab\\sin C"}</Tex>. Divide all three by{" "}
          <Tex>{"\\tfrac{1}{2}abc"}</Tex>, which is not zero:{" "}
          <Tex>{"\\tfrac{\\sin A}{a} = \\tfrac{\\sin B}{b} = \\tfrac{\\sin C}{c}"}</Tex>. Every angle of a triangle lies
          between <Tex>{"0^\\circ"}</Tex> and <Tex>{"180^\\circ"}</Tex>, so none of these sines is zero, and turning
          each fraction upside down gives the rule.
        </p>
      </Proof>
      <Principle name="When it applies">
        <p>
          The rule links two sides with the angles opposite them, so it needs one whole pair to start: a side and the
          angle across from it. Two angles and any side give that, since the third angle is <Tex>{"180^\\circ"}</Tex>{" "}
          less the other two.
        </p>
      </Principle>
      <Example name="Two angles and a side">
        <p>
          In a triangle <Tex>{"A = 40^\\circ"}</Tex>, <Tex>{"B = 75^\\circ"}</Tex> and <Tex>{"a = 10"}</Tex> cm. Then{" "}
          <Tex>{"C = 65^\\circ"}</Tex>, and{" "}
          <Tex>{"b = \\dfrac{10\\sin 75^\\circ}{\\sin 40^\\circ} \\approx 15.03"}</Tex> cm and{" "}
          <Tex>{"c = \\dfrac{10\\sin 65^\\circ}{\\sin 40^\\circ} \\approx 14.10"}</Tex> cm.
        </p>
      </Example>
      <Slot id="sr-sides" />
      <Principle name="The ambiguous case">
        <p>
          Turned round, the rule finds an angle: <Tex>{"\\sin B = \\dfrac{b\\sin A}{a}"}</Tex>. But a sine between 0 and
          1 belongs to two angles below <Tex>{"180^\\circ"}</Tex>: the acute one a calculator gives, and{" "}
          <Tex>{"180^\\circ"}</Tex> less it. The obtuse one makes a triangle too when it leaves room for{" "}
          <Tex>{"A"}</Tex>, that is when <Tex>{"A + (180^\\circ - B) < 180^\\circ"}</Tex>. This is SSA, two sides and an
          angle not between them, which Congruence and similarity found does not fix a triangle; the sine rule says
          exactly when it allows one and when it allows two.
        </p>
      </Principle>
      <Example name="Two triangles from the same facts">
        <p>
          With <Tex>{"A = 30^\\circ"}</Tex>, <Tex>{"a = 6"}</Tex> cm and <Tex>{"b = 10"}</Tex> cm,{" "}
          <Tex>{"\\sin B = \\tfrac{10 \\times 0.5}{6} = \\tfrac{5}{6}"}</Tex>, so <Tex>{"B \\approx 56.4^\\circ"}</Tex>{" "}
          or <Tex>{"B \\approx 123.6^\\circ"}</Tex>. Both leave room for the <Tex>{"30^\\circ"}</Tex>, so two triangles
          fit, with <Tex>{"C \\approx 93.6^\\circ"}</Tex> in one and <Tex>{"C \\approx 26.4^\\circ"}</Tex> in the other.
          Had <Tex>{"a"}</Tex> been 12 cm, longer than <Tex>{"b"}</Tex>, the obtuse choice would leave no room, and only
          one triangle would fit.
        </p>
      </Example>
      <Gap>
        <p>
          A calculator&rsquo;s <Tex>{"\\sin^{-1}"}</Tex> gives only the acute angle. When the side opposite the angle
          you know is the shorter of the two sides given, try the obtuse angle as well. When it is the longer, the angle
          you want sits opposite the shorter side, so it is the smaller angle, and only the acute one fits.
        </p>
      </Gap>
      <Slot id="sr-ambiguous" />
      <Check>
        <p>Why can the sine rule not start on a triangle whose three sides are known but none of its angles?</p>
        <Answer>
          <p>
            Each of its fractions holds a side and the angle opposite it. With no angle known, every fraction has an
            unknown in it, so no equation has only one unknown to solve for. The cosine rule, next, starts from three
            sides.
          </p>
        </Answer>
      </Check>

      <h2 className="text-h4">The cosine rule</h2>
      <Theorem name="The cosine rule">
        <p>
          In any triangle, <Tex>{"c^2 = a^2 + b^2 - 2ab\\cos C"}</Tex>, and likewise for each side and the angle
          opposite it.
        </p>
      </Theorem>
      <Proof>
        <p>
          Put <Tex>{"C"}</Tex> at the origin of a grid and <Tex>{"B"}</Tex> on the positive <Tex>{"x"}</Tex>-axis, at{" "}
          <Tex>{"(a, 0)"}</Tex>. The corner <Tex>{"A"}</Tex> is a distance <Tex>{"b"}</Tex> from the origin, turned
          through the angle <Tex>{"C"}</Tex> from the <Tex>{"x"}</Tex>-axis, so it is the unit circle&rsquo;s point
          scaled by <Tex>{"b"}</Tex>: <Tex>{"(b\\cos C, b\\sin C)"}</Tex>, whether <Tex>{"C"}</Tex> is acute or obtuse.
          The side <Tex>{"c"}</Tex> is the distance from <Tex>{"A"}</Tex> to <Tex>{"B"}</Tex>, so{" "}
          <Tex>
            {
              "c^2 = (b\\cos C - a)^2 + (b\\sin C)^2 = a^2 - 2ab\\cos C + b^2(\\cos^2 C + \\sin^2 C) = a^2 + b^2 - 2ab\\cos C"
            }
          </Tex>
          , since <Tex>{"\\cos^2 C + \\sin^2 C = 1"}</Tex>.
        </p>
      </Proof>
      <Principle name="Pythagoras, corrected">
        <p>
          When <Tex>{"C = 90^\\circ"}</Tex>, <Tex>{"\\cos C = 0"}</Tex> and the rule is Pythagoras&rsquo; theorem. When{" "}
          <Tex>{"C"}</Tex> is acute, <Tex>{"\\cos C"}</Tex> is positive and <Tex>{"c^2"}</Tex> falls short of{" "}
          <Tex>{"a^2 + b^2"}</Tex>; when it is obtuse, <Tex>{"\\cos C"}</Tex> is negative and <Tex>{"c^2"}</Tex> is
          more. The term <Tex>{"-2ab\\cos C"}</Tex> is the correction for the angle.
        </p>
      </Principle>
      <Interactive name="Any triangle">
        <p className="text-body text-ink-secondary">
          Set two sides and the angle between them. The third side, the area and the other two angles follow, and the
          three fractions of the sine rule stay equal however the triangle changes.
        </p>
        <TriangleRules />
      </Interactive>
      <Example name="The third side">
        <p>
          Two sides of 8 cm and 11 cm meet at <Tex>{"40^\\circ"}</Tex>. The third side has{" "}
          <Tex>{"c^2 = 64 + 121 - 176\\cos 40^\\circ \\approx 50.18"}</Tex>, so <Tex>{"c \\approx 7.08"}</Tex> cm.
        </p>
      </Example>
      <Slot id="cr-side" />
      <Principle name="An angle from three sides">
        <p>
          Rearranged, the rule gives an angle: <Tex>{"\\cos C = \\dfrac{a^2 + b^2 - c^2}{2ab}"}</Tex>. Unlike the sine,
          the cosine tells an acute angle from an obtuse one, negative for obtuse, so there is no ambiguous case. With
          three sides known, find the largest angle, opposite the longest side, by the cosine rule first; the other two
          are then acute, and the sine rule finds them safely.
        </p>
      </Principle>
      <Example name="The largest angle">
        <p>
          A triangle has sides of 5, 7 and 10. Its largest angle is opposite the 10:{" "}
          <Tex>{"\\cos C = \\dfrac{25 + 49 - 100}{70} = -\\dfrac{26}{70}"}</Tex>, so{" "}
          <Tex>{"C \\approx 111.8^\\circ"}</Tex>, an obtuse angle.
        </p>
      </Example>
      <Principle name="Which rule">
        <p>
          A side and the angle opposite it known: the sine rule. Two sides and the angle between them, or all three
          sides: the cosine rule. Two sides and the angle between them also give the area at once.
        </p>
      </Principle>
      <Slot id="cr-angle" />
      <Check>
        <p>
          A triangle has sides of 4, 6 and 8. Without finding any angle, say whether its largest angle is acute, right
          or obtuse.
        </p>
        <Answer>
          <p>
            Obtuse: <Tex>{"8^2 = 64"}</Tex> is more than <Tex>{"4^2 + 6^2 = 52"}</Tex>, so the cosine of the angle
            opposite the 8 is negative.
          </p>
        </Answer>
      </Check>

      <h2 className="text-h4">Prove it</h2>
      <Slot id="tr-prove" />

      <Next>
        <NextLesson id="geo-identities">
          The cosine rule, used on two points of the unit circle, proves the formulas for the sine and cosine of two
          angles added together, and with them the double angles and the equations they solve.
        </NextLesson>
        <p>
          <strong className="font-medium">Surveying and navigation.</strong> Measure one baseline carefully and the
          angles from its ends to a far point, and the sine rule gives the distances to it. Chains of such triangles
          mapped whole countries before satellites, and a phone still finds itself from distances to satellites in much
          the same way.
        </p>
      </Next>
    </>
  );
}

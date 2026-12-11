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
import { TrigGraphs, UnitCircle } from "@/components/viz/lazy";

/** Geometry and trigonometry, lesson 6: radians, sine and cosine of any angle from the unit circle, and their graphs. */
export default function Body() {
  return (
    <>
      <p>
        Degrees split a full turn into 360 parts, a number chosen for convenience. Mathematics measures angles another
        way, by the length of arc they cut from a circle, and with that measure the formulas of geometry and, later, of
        calculus come out simplest. The same circle, with a radius of 1, then gives sine and cosine a meaning for every
        angle, not only those inside a right-angled triangle, and plotted against the angle they make the waves that
        describe everything that repeats.
      </p>

      <h2 className="text-h4">Radians</h2>
      <Definition term="Radian">
        <p>
          One radian is the angle at the centre of a circle that cuts off an arc as long as the radius. On a circle of
          radius 1, an angle of <Tex>{"\\theta"}</Tex> radians cuts an arc of length <Tex>{"\\theta"}</Tex>. A full turn
          cuts the whole circumference, <Tex>{"2\\pi"}</Tex>, so a full turn is <Tex>{"2\\pi"}</Tex> radians:{" "}
          <Tex>{"360^\\circ = 2\\pi"}</Tex> and <Tex>{"180^\\circ = \\pi"}</Tex>.
        </p>
      </Definition>
      <Principle name="Changing between degrees and radians">
        <p>
          Since <Tex>{"180^\\circ = \\pi"}</Tex>, multiply an angle in degrees by <Tex>{"\\tfrac{\\pi}{180}"}</Tex> to
          get radians, and an angle in radians by <Tex>{"\\tfrac{180}{\\pi}"}</Tex> to get degrees. The angles met most
          often are <Tex>{"30^\\circ = \\tfrac{\\pi}{6}"}</Tex>, <Tex>{"45^\\circ = \\tfrac{\\pi}{4}"}</Tex>,{" "}
          <Tex>{"60^\\circ = \\tfrac{\\pi}{3}"}</Tex> and <Tex>{"90^\\circ = \\tfrac{\\pi}{2}"}</Tex>. One radian is
          about <Tex>{"57.3^\\circ"}</Tex>. An angle with no degree sign is in radians.
        </p>
      </Principle>
      <Principle name="Arcs and sectors in radians">
        <p>
          A sector with an angle of <Tex>{"\\theta"}</Tex> radians is <Tex>{"\\tfrac{\\theta}{2\\pi}"}</Tex> of the
          circle, so its arc is <Tex>{"\\tfrac{\\theta}{2\\pi} \\times 2\\pi r = r\\theta"}</Tex> and its area{" "}
          <Tex>{"\\tfrac{\\theta}{2\\pi} \\times \\pi r^2 = \\tfrac{1}{2}r^2\\theta"}</Tex>. The 360 has gone: that is
          the point of radians.
        </p>
      </Principle>
      <Gap>
        <p>
          A calculator in degrees mode reads <Tex>{"\\sin 2"}</Tex> as the sine of 2 degrees, and in radians mode as the
          sine of 2 radians, about <Tex>{"114.6^\\circ"}</Tex>: different numbers. Check the mode before trusting an
          answer, and set it to match the question.
        </p>
      </Gap>
      <Slot id="rn-convert" />
      <Check>
        <p>
          A bicycle wheel of radius 35 cm turns through 4 radians as the bicycle rolls along without slipping. How far
          does the bicycle move?
        </p>
        <Answer>
          <p>
            The rim rolls along the ground, so the bicycle moves the length of arc that touches it:{" "}
            <Tex>{"35 \\times 4 = 140"}</Tex> cm. In degrees the same sum would need{" "}
            <Tex>{"\\tfrac{4 \\times 180/\\pi}{360}"}</Tex> of the circumference.
          </p>
        </Answer>
      </Check>

      <h2 className="text-h4">The unit circle</h2>
      <Definition term="Sine and cosine of any angle">
        <p>
          The unit circle has radius 1 and its centre at the origin. Start at the point <Tex>{"(1, 0)"}</Tex> and turn
          anticlockwise round the circle through an angle <Tex>{"\\theta"}</Tex>, to a point <Tex>{"P"}</Tex>; a
          negative angle turns clockwise. Then <Tex>{"\\cos\\theta"}</Tex> is the <Tex>{"x"}</Tex>-coordinate of{" "}
          <Tex>{"P"}</Tex> and <Tex>{"\\sin\\theta"}</Tex> is its <Tex>{"y"}</Tex>-coordinate, and{" "}
          <Tex>{"\\tan\\theta = \\tfrac{\\sin\\theta}{\\cos\\theta}"}</Tex> wherever <Tex>{"\\cos\\theta \\neq 0"}</Tex>
          . For an acute angle this is the old meaning: the right-angled triangle under <Tex>{"P"}</Tex> has a
          hypotenuse of 1, so its opposite side is <Tex>{"\\sin\\theta"}</Tex> and its adjacent side{" "}
          <Tex>{"\\cos\\theta"}</Tex>.
        </p>
      </Definition>
      <Interactive name="The unit circle">
        <p className="text-body text-ink-secondary">
          Turn the point round the circle, and read cos θ and sin θ as its coordinates: watch their signs change from
          one quarter to the next, and the arc give the angle in radians.
        </p>
        <UnitCircle />
      </Interactive>
      <Principle name="Signs and symmetry">
        <p>
          In the first quarter, both are positive; in the second, <Tex>{"x"}</Tex> is negative, so cosine is; in the
          third, both are; in the fourth, sine is. Reflecting <Tex>{"P"}</Tex> in the <Tex>{"y"}</Tex>-axis gives{" "}
          <Tex>{"\\sin(180^\\circ - \\theta) = \\sin\\theta"}</Tex> and{" "}
          <Tex>{"\\cos(180^\\circ - \\theta) = -\\cos\\theta"}</Tex>; reflecting it in the <Tex>{"x"}</Tex>-axis gives{" "}
          <Tex>{"\\sin(-\\theta) = -\\sin\\theta"}</Tex> and <Tex>{"\\cos(-\\theta) = \\cos\\theta"}</Tex>. A whole turn
          more, <Tex>{"360^\\circ"}</Tex> or <Tex>{"2\\pi"}</Tex>, lands on the same point.
        </p>
      </Principle>
      <Example name="Values beyond 90°">
        <p>
          <Tex>{"150^\\circ"}</Tex> is <Tex>{"30^\\circ"}</Tex> short of a half turn, in the second quarter, so{" "}
          <Tex>{"\\sin 150^\\circ = \\sin 30^\\circ = \\tfrac{1}{2}"}</Tex> and{" "}
          <Tex>{"\\cos 150^\\circ = -\\cos 30^\\circ = -\\tfrac{\\sqrt{3}}{2}"}</Tex>. In radians,{" "}
          <Tex>{"\\tfrac{5\\pi}{4}"}</Tex> is <Tex>{"\\tfrac{\\pi}{4}"}</Tex> past a half turn, in the third quarter,
          where both are negative:{" "}
          <Tex>{"\\sin\\tfrac{5\\pi}{4} = \\cos\\tfrac{5\\pi}{4} = -\\tfrac{\\sqrt{2}}{2}"}</Tex>.
        </p>
      </Example>
      <Slot id="uc-values" />
      <Theorem name="The Pythagorean identity">
        <p>
          For every angle <Tex>{"\\theta"}</Tex>, <Tex>{"\\sin^2\\theta + \\cos^2\\theta = 1"}</Tex>, where{" "}
          <Tex>{"\\sin^2\\theta"}</Tex> means <Tex>{"(\\sin\\theta)^2"}</Tex>.
        </p>
      </Theorem>
      <Proof>
        <p>
          The point <Tex>{"P = (\\cos\\theta, \\sin\\theta)"}</Tex> lies on the unit circle, so its distance from the
          origin is 1. By the distance formula, that distance is{" "}
          <Tex>{"\\sqrt{(\\cos\\theta - 0)^2 + (\\sin\\theta - 0)^2}"}</Tex>. Setting it equal to 1 and squaring both
          sides gives <Tex>{"\\cos^2\\theta + \\sin^2\\theta = 1"}</Tex>, whichever quarter <Tex>{"P"}</Tex> is in.
        </p>
      </Proof>
      <Example name="One value from another">
        <p>
          Suppose <Tex>{"\\cos\\theta = \\tfrac{5}{13}"}</Tex> and <Tex>{"\\theta"}</Tex> is in the fourth quarter. Then{" "}
          <Tex>{"\\sin^2\\theta = 1 - \\tfrac{25}{169} = \\tfrac{144}{169}"}</Tex>, so{" "}
          <Tex>{"\\sin\\theta = \\pm\\tfrac{12}{13}"}</Tex>, and in the fourth quarter sine is negative:{" "}
          <Tex>{"\\sin\\theta = -\\tfrac{12}{13}"}</Tex>. The identity gives the size; the quarter gives the sign.
        </p>
      </Example>
      <Slot id="uc-identity" />
      <Check>
        <p>
          For which angles from <Tex>{"0^\\circ"}</Tex> up to <Tex>{"360^\\circ"}</Tex> are the sine and the cosine
          equal?
        </p>
        <Answer>
          <p>
            Where <Tex>{"P"}</Tex> is as far across as it is up: on the line <Tex>{"y = x"}</Tex>, which meets the
            circle twice, at <Tex>{"45^\\circ"}</Tex>, where both are <Tex>{"\\tfrac{\\sqrt{2}}{2}"}</Tex>, and at{" "}
            <Tex>{"225^\\circ"}</Tex>, where both are <Tex>{"-\\tfrac{\\sqrt{2}}{2}"}</Tex>.
          </p>
        </Answer>
      </Check>

      <h2 className="text-h4">The graphs</h2>
      <Definition term="Periodic">
        <p>
          A function <Tex>{"f"}</Tex> is periodic when some <Tex>{"p > 0"}</Tex> has <Tex>{"f(x + p) = f(x)"}</Tex> for
          every <Tex>{"x"}</Tex>; the smallest such <Tex>{"p"}</Tex> is its period. A whole turn brings the point back
          to where it was, so sine and cosine are periodic with period <Tex>{"2\\pi"}</Tex>, or{" "}
          <Tex>{"360^\\circ"}</Tex>. Tangent repeats every half turn, <Tex>{"\\pi"}</Tex>, as the point opposite{" "}
          <Tex>{"P"}</Tex> has both coordinates of the opposite sign and so the same ratio.
        </p>
      </Definition>
      <Principle name="Three waves">
        <p>
          As <Tex>{"P"}</Tex> goes round, its height <Tex>{"\\sin x"}</Tex> rises from 0 to 1 at{" "}
          <Tex>{"\\tfrac{\\pi}{2}"}</Tex>, falls through 0 at <Tex>{"\\pi"}</Tex> to <Tex>{"-1"}</Tex> at{" "}
          <Tex>{"\\tfrac{3\\pi}{2}"}</Tex>, and is back at 0 at <Tex>{"2\\pi"}</Tex>: one wave, repeated for ever in
          both directions. Cosine draws the same wave started at its top, the sine graph moved{" "}
          <Tex>{"\\tfrac{\\pi}{2}"}</Tex> to the left. Tangent is 0 wherever sine is, and has no value wherever{" "}
          <Tex>{"\\cos x = 0"}</Tex>, at <Tex>{"\\tfrac{\\pi}{2}"}</Tex>, <Tex>{"\\tfrac{3\\pi}{2}"}</Tex> and every
          half turn on; near each, its graph runs off upwards on one side and downwards on the other.
        </p>
      </Principle>
      <Principle name="Amplitude, period and phase">
        <p>
          <Tex>{"y = a\\sin\\big(b(x - c)\\big) + d"}</Tex>, with <Tex>{"a"}</Tex> and <Tex>{"b"}</Tex> positive, is the
          sine wave moved and stretched as any graph is. It swings <Tex>{"a"}</Tex> above and below its middle line{" "}
          <Tex>{"y = d"}</Tex>, so <Tex>{"a"}</Tex> is its amplitude, its highest value is <Tex>{"d + a"}</Tex> and its
          lowest <Tex>{"d - a"}</Tex>. It repeats when <Tex>{"b(x - c)"}</Tex> has gone round once, so its period is{" "}
          <Tex>{"\\tfrac{2\\pi}{b}"}</Tex>. And it is moved <Tex>{"c"}</Tex> to the right, its phase shift. A minus sign
          in front of <Tex>{"a"}</Tex> turns the wave upside down.
        </p>
      </Principle>
      <Interactive name="Waves">
        <p className="text-body text-ink-secondary">
          Pick a function, then change its amplitude, how fast it repeats, how far it is moved across and how far up:
          the readout follows the period and the highest and lowest values.
        </p>
        <TrigGraphs />
      </Interactive>
      <Example name="Reading a wave">
        <p>
          <Tex>{"y = 3\\sin 2x + 1"}</Tex> swings 3 either side of the line <Tex>{"y = 1"}</Tex>, so it runs from{" "}
          <Tex>{"-2"}</Tex> up to 4, and it repeats every <Tex>{"\\tfrac{2\\pi}{2} = \\pi"}</Tex>, twice as often as{" "}
          <Tex>{"\\sin x"}</Tex>. Its first highest point is where <Tex>{"2x = \\tfrac{\\pi}{2}"}</Tex>, at{" "}
          <Tex>{"x = \\tfrac{\\pi}{4}"}</Tex>.
        </p>
      </Example>
      <Gap>
        <p>
          The 2 in <Tex>{"\\sin 2x"}</Tex> squashes the wave across, so it halves the period rather than doubling it.
          And <Tex>{"\\sin\\left(x - \\tfrac{\\pi}{3}\\right)"}</Tex> is the wave moved <Tex>{"\\tfrac{\\pi}{3}"}</Tex>{" "}
          to the right, not the left: it reaches each value <Tex>{"\\tfrac{\\pi}{3}"}</Tex> later.
        </p>
      </Gap>
      <Slot id="gr-waves" />
      <Check>
        <p>
          The depth of water in a harbour is <Tex>{"h = 3 + 2\\sin\\left(\\tfrac{\\pi t}{6}\\right)"}</Tex> metres,{" "}
          <Tex>{"t"}</Tex> hours after midnight. How deep is it at high tide and at low tide, and how long is it from
          one high tide to the next?
        </p>
        <Answer>
          <p>
            Sine runs from <Tex>{"-1"}</Tex> to 1, so the depth runs from <Tex>{"3 - 2 = 1"}</Tex> m to{" "}
            <Tex>{"3 + 2 = 5"}</Tex> m. The wave repeats when <Tex>{"\\tfrac{\\pi t}{6}"}</Tex> grows by{" "}
            <Tex>{"2\\pi"}</Tex>, that is, when <Tex>{"t"}</Tex> grows by 12: high tides are 12 hours apart.
          </p>
        </Answer>
      </Check>

      <h2 className="text-h4">Prove it</h2>
      <Slot id="rn-prove" />

      <Next>
        <NextLesson id="geo-triangles">
          Any triangle at all, not only a right-angled one: the sine rule and the cosine rule, which use the sine and
          cosine of angles beyond <Tex>{"90^\\circ"}</Tex> met here, and the area of a triangle from two sides and an
          angle.
        </NextLesson>
        <p>
          <strong className="font-medium">Calculus in radians.</strong> The slope of <Tex>{"\\sin x"}</Tex> at each
          point is <Tex>{"\\cos x"}</Tex>, but only when <Tex>{"x"}</Tex> is in radians, which is why calculus and every
          program&rsquo;s maths library measure angles that way.
        </p>
        <p>
          <strong className="font-medium">Waves everywhere.</strong> Sound, light, alternating current and the seasons
          are sine waves or sums of them, and a transformer, the kind of model behind today&rsquo;s language models,
          marks the position of each word with sines and cosines of many different periods.
        </p>
      </Next>
    </>
  );
}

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
import { TrigSolutions } from "@/components/viz/lazy";

/** Geometry and trigonometry, lesson 8: the addition formulas, double angles and one wave, and trigonometric equations. */
export default function Body() {
  return (
    <>
      <p>
        An identity is an equation that holds for every value of its letters, as{" "}
        <Tex>{"\\sin^2\\theta + \\cos^2\\theta = 1"}</Tex> does. This lesson proves the most useful ones: what the sine
        and cosine of two angles added together are, which calculus needs to differentiate sine at all. Then it turns
        from equations that always hold to equations that hold only for some angles, and finds every one of them.
      </p>

      <h2 className="text-h4">Adding angles</h2>
      <Theorem name="The cosine of a difference">
        <p>
          For all angles <Tex>{"a"}</Tex> and <Tex>{"b"}</Tex>,{" "}
          <Tex>{"\\cos(a - b) = \\cos a\\cos b + \\sin a\\sin b"}</Tex>.
        </p>
      </Theorem>
      <Proof>
        <p>
          Mark the points <Tex>{"P = (\\cos a, \\sin a)"}</Tex> and <Tex>{"Q = (\\cos b, \\sin b)"}</Tex> on the unit
          circle, with centre <Tex>{"O"}</Tex>. The turn from <Tex>{"OQ"}</Tex> to <Tex>{"OP"}</Tex> is{" "}
          <Tex>{"a - b"}</Tex>, so the angle <Tex>{"POQ"}</Tex> is <Tex>{"a - b"}</Tex>, or its opposite, or a whole
          turn less it, and all of these have the same cosine. The cosine rule in the triangle <Tex>{"OPQ"}</Tex>, whose
          sides <Tex>{"OP"}</Tex> and <Tex>{"OQ"}</Tex> are 1, gives <Tex>{"PQ^2 = 1 + 1 - 2\\cos(a - b)"}</Tex>. The
          distance between the two points gives{" "}
          <Tex>
            {
              "PQ^2 = (\\cos a - \\cos b)^2 + (\\sin a - \\sin b)^2 = (\\cos^2 a + \\sin^2 a) + (\\cos^2 b + \\sin^2 b) - 2(\\cos a\\cos b + \\sin a\\sin b)"
            }
          </Tex>
          , which is <Tex>{"2 - 2(\\cos a\\cos b + \\sin a\\sin b)"}</Tex>. Setting the two equal proves the identity.
          When <Tex>{"P"}</Tex> and <Tex>{"Q"}</Tex> are the same point, or at the two ends of a diameter, there is no
          triangle, but then <Tex>{"PQ^2"}</Tex> is 0 or 4 and <Tex>{"\\cos(a - b)"}</Tex> is 1 or <Tex>{"-1"}</Tex>, so{" "}
          <Tex>{"PQ^2 = 2 - 2\\cos(a - b)"}</Tex> still holds and the same steps go through.
        </p>
      </Proof>
      <Principle name="The other three">
        <p>
          Put <Tex>{"-b"}</Tex> for <Tex>{"b"}</Tex>, with <Tex>{"\\cos(-b) = \\cos b"}</Tex> and{" "}
          <Tex>{"\\sin(-b) = -\\sin b"}</Tex>: <Tex>{"\\cos(a + b) = \\cos a\\cos b - \\sin a\\sin b"}</Tex>. Put{" "}
          <Tex>{"a = 90^\\circ"}</Tex> in the theorem: <Tex>{"\\cos(90^\\circ - b) = \\sin b"}</Tex> for every angle,
          and so <Tex>{"\\sin(90^\\circ - b) = \\cos b"}</Tex> too. Then{" "}
          <Tex>{"\\sin(a + b) = \\cos\\big((90^\\circ - a) - b\\big)"}</Tex>, which the theorem expands to{" "}
          <Tex>{"\\sin a\\cos b + \\cos a\\sin b"}</Tex>; and with <Tex>{"-b"}</Tex> again,{" "}
          <Tex>{"\\sin(a - b) = \\sin a\\cos b - \\cos a\\sin b"}</Tex>.
        </p>
      </Principle>
      <Principle name="Tangent">
        <p>
          Dividing <Tex>{"\\sin(a + b)"}</Tex> by <Tex>{"\\cos(a + b)"}</Tex>, and the top and bottom both by{" "}
          <Tex>{"\\cos a\\cos b"}</Tex>, gives{" "}
          <Tex>{"\\tan(a + b) = \\dfrac{\\tan a + \\tan b}{1 - \\tan a\\tan b}"}</Tex>, wherever each tangent is
          defined.
        </p>
      </Principle>
      <Example name="An exact value">
        <p>
          <Tex>{"75^\\circ = 45^\\circ + 30^\\circ"}</Tex>, so{" "}
          <Tex>
            {
              "\\sin 75^\\circ = \\tfrac{\\sqrt{2}}{2} \\cdot \\tfrac{\\sqrt{3}}{2} + \\tfrac{\\sqrt{2}}{2} \\cdot \\tfrac{1}{2} = \\tfrac{\\sqrt{6} + \\sqrt{2}}{4}"
            }
          </Tex>
          , about 0.9659, exactly what a calculator gives.
        </p>
      </Example>
      <Gap>
        <p>
          Sine does not add: <Tex>{"\\sin(a + b)"}</Tex> is not <Tex>{"\\sin a + \\sin b"}</Tex>. And watch the signs:
          the cosine of a sum has a minus, the cosine of a difference a plus.
        </p>
      </Gap>
      <Slot id="ad-expand" />
      <Check>
        <p>
          Test the claim <Tex>{"\\sin(a + b) = \\sin a + \\sin b"}</Tex> with <Tex>{"a = b = 90^\\circ"}</Tex>. What
          does the addition formula give instead?
        </p>
        <Answer>
          <p>
            <Tex>{"\\sin 180^\\circ = 0"}</Tex>, but <Tex>{"\\sin 90^\\circ + \\sin 90^\\circ = 2"}</Tex>, so the claim
            fails. The formula gives <Tex>{"1 \\cdot 0 + 0 \\cdot 1 = 0"}</Tex>, as it should.
          </p>
        </Answer>
      </Check>

      <h2 className="text-h4">Double angles and one wave</h2>
      <Principle name="Double angles">
        <p>
          Put <Tex>{"b = a = x"}</Tex> in the addition formulas: <Tex>{"\\sin 2x = 2\\sin x\\cos x"}</Tex>, and{" "}
          <Tex>{"\\cos 2x = \\cos^2 x - \\sin^2 x"}</Tex>, which <Tex>{"\\sin^2 x + \\cos^2 x = 1"}</Tex> turns into{" "}
          <Tex>{"2\\cos^2 x - 1"}</Tex> or <Tex>{"1 - 2\\sin^2 x"}</Tex>. Likewise{" "}
          <Tex>{"\\tan 2x = \\dfrac{2\\tan x}{1 - \\tan^2 x}"}</Tex>.
        </p>
      </Principle>
      <Example name="The same area two ways">
        <p>
          A triangle with two sides of 1 and the angle <Tex>{"2x"}</Tex> between them, for an acute <Tex>{"x"}</Tex>,
          has the area <Tex>{"\\tfrac{1}{2}\\sin 2x"}</Tex>. Its height from that corner cuts it into two right-angled
          triangles, each with hypotenuse 1 and the angle <Tex>{"x"}</Tex>, so legs <Tex>{"\\cos x"}</Tex> and{" "}
          <Tex>{"\\sin x"}</Tex>, and area <Tex>{"\\tfrac{1}{2}\\sin x\\cos x"}</Tex>. The two halves make the whole:{" "}
          <Tex>{"\\tfrac{1}{2}\\sin 2x = \\sin x\\cos x"}</Tex>, the double-angle formula again.
        </p>
      </Example>
      <Slot id="da-double" />
      <Theorem name="One wave">
        <p>
          For any numbers <Tex>{"a"}</Tex> and <Tex>{"b"}</Tex>, not both 0,{" "}
          <Tex>{"a\\sin x + b\\cos x = R\\sin(x + \\alpha)"}</Tex>, where <Tex>{"R = \\sqrt{a^2 + b^2}"}</Tex> and{" "}
          <Tex>{"\\alpha"}</Tex> is the angle with <Tex>{"\\cos\\alpha = \\tfrac{a}{R}"}</Tex> and{" "}
          <Tex>{"\\sin\\alpha = \\tfrac{b}{R}"}</Tex>.
        </p>
      </Theorem>
      <Proof>
        <p>
          The point <Tex>{"(a, b)"}</Tex> is a distance <Tex>{"R"}</Tex> from the origin, so{" "}
          <Tex>{"\\left(\\tfrac{a}{R}, \\tfrac{b}{R}\\right)"}</Tex> lies on the unit circle, at some angle{" "}
          <Tex>{"\\alpha"}</Tex>: its coordinates are <Tex>{"\\cos\\alpha"}</Tex> and <Tex>{"\\sin\\alpha"}</Tex>. Then{" "}
          <Tex>{"R\\sin(x + \\alpha) = R\\sin x\\cos\\alpha + R\\cos x\\sin\\alpha = a\\sin x + b\\cos x"}</Tex>.
        </p>
      </Proof>
      <Example name="Reading the wave">
        <p>
          <Tex>{"\\sin x + \\sqrt{3}\\cos x"}</Tex> has <Tex>{"R = \\sqrt{1 + 3} = 2"}</Tex>, and{" "}
          <Tex>{"\\cos\\alpha = \\tfrac{1}{2}"}</Tex>, <Tex>{"\\sin\\alpha = \\tfrac{\\sqrt{3}}{2}"}</Tex>, so{" "}
          <Tex>{"\\alpha = 60^\\circ"}</Tex>: it is <Tex>{"2\\sin(x + 60^\\circ)"}</Tex>, a wave of amplitude 2, highest
          where <Tex>{"x + 60^\\circ = 90^\\circ"}</Tex>, at <Tex>{"x = 30^\\circ"}</Tex>.
        </p>
      </Example>
      <Slot id="da-wave" />
      <Check>
        <p>
          What are the largest and smallest values that <Tex>{"\\sin x\\cos x"}</Tex> takes?
        </p>
        <Answer>
          <p>
            <Tex>{"\\sin x\\cos x = \\tfrac{1}{2}\\sin 2x"}</Tex>, and <Tex>{"\\sin 2x"}</Tex> runs from{" "}
            <Tex>{"-1"}</Tex> to 1, so the values run from <Tex>{"-\\tfrac{1}{2}"}</Tex> to <Tex>{"\\tfrac{1}{2}"}</Tex>
            .
          </p>
        </Answer>
      </Check>

      <h2 className="text-h4">Solving equations</h2>
      <Definition term="Trigonometric equation">
        <p>
          An equation in the sine, cosine or tangent of an unknown angle, such as <Tex>{"\\sin x = 0.4"}</Tex>, true for
          some angles and not others. Solving it means finding every solution in the range asked for, not only the one a
          calculator gives.
        </p>
      </Definition>
      <Principle name="Every solution from one">
        <p>
          A calculator&rsquo;s inverse gives one angle <Tex>{"\\alpha"}</Tex>. The symmetries of the unit circle give
          the rest. For <Tex>{"\\sin x = k"}</Tex>: <Tex>{"\\alpha"}</Tex> and <Tex>{"180^\\circ - \\alpha"}</Tex>, the
          pair the sine rule&rsquo;s ambiguous case met. For <Tex>{"\\cos x = k"}</Tex>: <Tex>{"\\alpha"}</Tex> and{" "}
          <Tex>{"-\\alpha"}</Tex>. For <Tex>{"\\tan x = k"}</Tex>: <Tex>{"\\alpha"}</Tex> and{" "}
          <Tex>{"\\alpha + 180^\\circ"}</Tex>. To each, add or take away whole turns of <Tex>{"360^\\circ"}</Tex> until
          the range asked for is covered.
        </p>
      </Principle>
      <Interactive name="Every solution">
        <p className="text-body text-ink-secondary">
          Choose an equation and move the line <Tex>{"y = k"}</Tex>. Every place it meets the curve between{" "}
          <Tex>{"0^\\circ"}</Tex> and <Tex>{"360^\\circ"}</Tex> is a solution, and only one of them is the angle a
          calculator gives.
        </p>
        <TrigSolutions />
      </Interactive>
      <Example name="A multiple of the angle">
        <p>
          Solve <Tex>{"\\sin 2x = 0.5"}</Tex> for <Tex>{"0^\\circ \\le x < 360^\\circ"}</Tex>. Let <Tex>{"u = 2x"}</Tex>
          ; then <Tex>{"u"}</Tex> runs from <Tex>{"0^\\circ"}</Tex> up to <Tex>{"720^\\circ"}</Tex>, two whole turns.{" "}
          <Tex>{"\\sin u = 0.5"}</Tex> gives <Tex>{"u = 30^\\circ"}</Tex> and <Tex>{"150^\\circ"}</Tex>, and a turn
          later <Tex>{"390^\\circ"}</Tex> and <Tex>{"510^\\circ"}</Tex>. So{" "}
          <Tex>{"x = 15^\\circ, 75^\\circ, 195^\\circ"}</Tex> and <Tex>{"255^\\circ"}</Tex>: four solutions, as the wave{" "}
          <Tex>{"\\sin 2x"}</Tex> runs twice as fast.
        </p>
      </Example>
      <Example name="A quadratic in disguise">
        <p>
          <Tex>{"2\\cos^2 x - 3\\cos x + 1 = 0"}</Tex> is a quadratic in <Tex>{"c = \\cos x"}</Tex>:{" "}
          <Tex>{"(2c - 1)(c - 1) = 0"}</Tex>, so <Tex>{"\\cos x = \\tfrac{1}{2}"}</Tex> or <Tex>{"\\cos x = 1"}</Tex>.
          From <Tex>{"0^\\circ"}</Tex> up to <Tex>{"360^\\circ"}</Tex> that is <Tex>{"x = 60^\\circ"}</Tex> or{" "}
          <Tex>{"300^\\circ"}</Tex>, and <Tex>{"x = 0^\\circ"}</Tex>.
        </p>
      </Example>
      <Gap>
        <p>
          Never divide both sides by <Tex>{"\\sin x"}</Tex> or <Tex>{"\\cos x"}</Tex>: it throws away the solutions
          where that is 0. Bring everything to one side and factorise instead. And mind the range: a calculator in
          radians, or a range in radians, changes every answer.
        </p>
      </Gap>
      <Slot id="eq-solve" />
      <Check>
        <p>
          How many solutions does <Tex>{"\\tan x = 5"}</Tex> have from <Tex>{"0^\\circ"}</Tex> up to{" "}
          <Tex>{"720^\\circ"}</Tex>?
        </p>
        <Answer>
          <p>
            Four. Tangent repeats every <Tex>{"180^\\circ"}</Tex> and takes each value once in each repeat, and{" "}
            <Tex>{"720^\\circ"}</Tex> holds four of them.
          </p>
        </Answer>
      </Check>

      <h2 className="text-h4">Prove it</h2>
      <Slot id="id-prove" />

      <Next>
        <NextLesson id="py-state">
          Back to Python: stopping a program at a line, in your head or in a debugger, and saying exactly what every
          name holds there.
        </NextLesson>
        <p>
          <strong className="font-medium">Sequences and series.</strong> The maths module after that: lists of numbers
          made by a rule, and what they add up to.
        </p>
        <p>
          <strong className="font-medium">Calculus.</strong> Differentiating <Tex>{"\\sin x"}</Tex> means comparing{" "}
          <Tex>{"\\sin(x + h)"}</Tex> with <Tex>{"\\sin x"}</Tex> for a tiny <Tex>{"h"}</Tex>, and the addition formula
          is what opens it up. The double angles and the one-wave form come back wherever waves are added, from sound to
          alternating current.
        </p>
      </Next>
    </>
  );
}

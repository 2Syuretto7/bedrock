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
import { TryIt } from "@/components/lesson/code-question";
import { NextLesson } from "@/components/lesson/next-lesson";
import { Slot } from "@/components/lesson/slot";
import { Tex } from "@/components/maths/tex";
import { AreaSoFar } from "@/components/viz/lazy";

/** Single-variable calculus, lesson 12: the fundamental theorem of calculus and antiderivatives. */
export default function Body() {
  return (
    <>
      <p>
        The previous lesson worked integrals out as limits of sums, and numerically by the midpoint, trapezium and
        Simpson&rsquo;s rules. A computer can add up a million strips in a moment, but there is a better way, and it
        ties the two halves of calculus together: an integral can be found by undoing a derivative.
      </p>

      <h2 className="text-h4">The area so far</h2>
      <Definition term="The area function">
        <p>
          For <Tex>{"f"}</Tex> continuous on an interval holding <Tex>{"a"}</Tex>, the <em>area so far</em> is{" "}
          <Tex>{"A(x) = \\int_a^x f(t) \\, dt"}</Tex>: the signed area under <Tex>{"f"}</Tex> from <Tex>{"a"}</Tex> up
          to <Tex>{"x"}</Tex>, a new function of <Tex>{"x"}</Tex>. The letter inside, <Tex>{"t"}</Tex>, only names the
          point running along the strips; <Tex>{"x"}</Tex> is where they stop. For <Tex>{"x < a"}</Tex> the integral
          runs backwards and changes sign, and <Tex>{"A(a) = 0"}</Tex>.
        </p>
      </Definition>
      <Interactive name="The area so far and its slope">
        <p className="text-body text-ink-secondary">
          Slide the end along. On the left is the area under <Tex>{"f"}</Tex> so far; on the right, that area drawn as a
          curve, <Tex>{"A"}</Tex>. Watch the slope of <Tex>{"A"}</Tex> at the end: it is always the height of{" "}
          <Tex>{"f"}</Tex> there, and where <Tex>{"f"}</Tex> dips below the axis, <Tex>{"A"}</Tex> falls.
        </p>
        <AreaSoFar />
      </Interactive>
      <Theorem name="The fundamental theorem of calculus">
        <p>
          Let <Tex>{"f"}</Tex> be continuous on <Tex>{"[a, b]"}</Tex>. First, the area so far,{" "}
          <Tex>{"A(x) = \\int_a^x f(t) \\, dt"}</Tex>, is differentiable, with <Tex>{"A'(x) = f(x)"}</Tex>. Second, if{" "}
          <Tex>{"F' = f"}</Tex> on <Tex>{"[a, b]"}</Tex>, then <Tex>{"\\int_a^b f(x) \\, dx = F(b) - F(a)"}</Tex>.
        </p>
      </Theorem>
      <Proof>
        <p>
          For <Tex>{"h > 0"}</Tex>, joining intervals gives <Tex>{"A(x + h) - A(x) = \\int_x^{x+h} f(t) \\, dt"}</Tex>.
          By the extreme value theorem <Tex>{"f"}</Tex> has a least value <Tex>{"m_h"}</Tex> and a greatest value{" "}
          <Tex>{"M_h"}</Tex> on <Tex>{"[x, x + h]"}</Tex>, and by the bounds every integral obeys, that area lies
          between <Tex>{"h \\, m_h"}</Tex> and <Tex>{"h \\, M_h"}</Tex>. So{" "}
          <Tex>{"\\frac{A(x + h) - A(x)}{h}"}</Tex> lies between <Tex>{"m_h"}</Tex> and <Tex>{"M_h"}</Tex>. Both are
          values of <Tex>{"f"}</Tex> at points within <Tex>{"h"}</Tex> of <Tex>{"x"}</Tex>, and <Tex>{"f"}</Tex> is
          continuous, so both tend to <Tex>{"f(x)"}</Tex> as <Tex>{"h \\to 0"}</Tex>, and by the squeeze theorem so
          does the quotient. A negative <Tex>{"h"}</Tex> works the same way, on <Tex>{"[x + h, x]"}</Tex>. That proves
          the first part.
        </p>
        <p>
          For the second, <Tex>{"A - F"}</Tex> has derivative <Tex>{"f - f = 0"}</Tex> all along{" "}
          <Tex>{"[a, b]"}</Tex>, so by the mean value theorem it is a constant, <Tex>{"C"}</Tex>. Then, as{" "}
          <Tex>{"A(a) = 0"}</Tex>,{" "}
          <Tex>{"\\int_a^b f(x) \\, dx = A(b) - A(a) = (F(b) + C) - (F(a) + C) = F(b) - F(a)"}</Tex>.
        </p>
      </Proof>
      <Example name="A cubic's area">
        <p>
          <Tex>{"\\frac{x^4}{4}"}</Tex> has derivative <Tex>{"x^3"}</Tex>, so{" "}
          <Tex>{"\\int_0^2 x^3 \\, dx = \\frac{2^4}{4} - \\frac{0^4}{4} = 4"}</Tex>, written{" "}
          <Tex>{"\\left[\\frac{x^4}{4}\\right]_0^2"}</Tex>. No strips at all: the limit of every Riemann sum is found by
          one subtraction.
        </p>
      </Example>
      <Check>
        <p>
          No formula built from powers, exponentials and logarithms gives <Tex>{"\\int_0^x e^{-t^2} \\, dt"}</Tex>, the
          integral behind the normal distribution. What is its derivative all the same?
        </p>
        <Answer>
          <p>
            <Tex>{"e^{-x^2}"}</Tex>, by the first part of the theorem: the area so far grows at the rate of the
            curve&rsquo;s height, whether or not the area has a formula.
          </p>
        </Answer>
      </Check>
      <TryIt id="ftc-try-rate">
        <p>
          Run it. It works out the area under <Tex>{"\\cos"}</Tex> from 0 to <Tex>{"x"}</Tex> by the midpoint rule,
          with no antiderivative anywhere, and then how fast that area grows, from two ends close together. The rate
          matches <Tex>{"\\cos x"}</Tex> to every digit shown, and is negative where the curve is below the axis.
        </p>
      </TryIt>
      <Slot id="ftc-theorem" />

      <h2 className="text-h4">Antiderivatives</h2>
      <Definition term="Antiderivative">
        <p>
          A function <Tex>{"F"}</Tex> with <Tex>{"F' = f"}</Tex> on an interval is an <em>antiderivative</em> of{" "}
          <Tex>{"f"}</Tex> there. Any two differ by a constant, since their difference has derivative 0, and the
          constant cancels in <Tex>{"F(b) - F(a)"}</Tex>, so any antiderivative will do for an integral. Written without
          ends, <Tex>{"\\int f(x) \\, dx = F(x) + C"}</Tex> stands for all of them at once.
        </p>
      </Definition>
      <Principle name="The table, read backwards">
        <p>
          Each derivative you know gives an antiderivative: <Tex>{"x^n"}</Tex> has <Tex>{"\\frac{x^{n+1}}{n+1}"}</Tex>{" "}
          for every <Tex>{"n \\ne -1"}</Tex>, fractional and negative powers included; <Tex>{"\\frac{1}{x}"}</Tex> has{" "}
          <Tex>{"\\ln x"}</Tex> for <Tex>{"x > 0"}</Tex>; <Tex>{"e^x"}</Tex> has <Tex>{"e^x"}</Tex>;{" "}
          <Tex>{"\\sin x"}</Tex> has <Tex>{"-\\cos x"}</Tex>; and <Tex>{"\\cos x"}</Tex> has <Tex>{"\\sin x"}</Tex>.
          Sums and constant multiples follow from the rules for derivatives, and so does <Tex>{"e^{kx}"}</Tex>, with{" "}
          <Tex>{"\\frac{1}{k} e^{kx}"}</Tex>.
        </p>
      </Principle>
      <Example name="A root and a reciprocal">
        <p>
          In <Tex>{"\\int_1^9 \\left(\\sqrt{x} + \\frac{2}{x}\\right) dx"}</Tex>, <Tex>{"\\sqrt{x} = x^{1/2}"}</Tex> has
          antiderivative <Tex>{"\\frac{2}{3} x^{3/2}"}</Tex>, and <Tex>{"\\frac{2}{x}"}</Tex> has{" "}
          <Tex>{"2 \\ln x"}</Tex>. So the integral is{" "}
          <Tex>{"\\frac{2}{3}(27 - 1) + 2(\\ln 9 - \\ln 1) = \\frac{52}{3} + 2 \\ln 9 \\approx 21.73"}</Tex>.
        </p>
      </Example>
      <Gap>
        <p>
          Check an antiderivative by differentiating it; most slips are a sign or a missing division. The power rule
          backwards fails at <Tex>{"n = -1"}</Tex>, where it would divide by 0, which is exactly where the logarithm
          steps in. There is no product rule backwards: the integral of a product is not the product of the integrals.
          And the theorem needs <Tex>{"f"}</Tex> continuous on the whole of <Tex>{"[a, b]"}</Tex>.
        </p>
      </Gap>
      <Check>
        <p>
          What goes wrong here?{" "}
          <Tex>{"\\int_{-1}^{1} \\frac{1}{x^2} \\, dx = \\left[-\\frac{1}{x}\\right]_{-1}^{1} = -1 - 1 = -2"}</Tex>
        </p>
        <Answer>
          <p>
            <Tex>{"\\frac{1}{x^2}"}</Tex> is not continuous on <Tex>{"[-1, 1]"}</Tex>: it is not even defined at 0, and
            grows without bound near it, so the theorem does not apply. The answer cannot be right in any case, as a
            positive function cannot have a negative integral. The next lesson makes sense of such integrals as limits,
            and finds that this one is infinite.
          </p>
        </Answer>
      </Check>
      <Slot id="ftc-table" />

      <h2 className="text-h4">The total of a rate</h2>
      <Principle name="The total of a rate is the change">
        <p>
          Read the second part with <Tex>{"F"}</Tex> as the thing that changes:{" "}
          <Tex>{"\\int_a^b F'(t) \\, dt = F(b) - F(a)"}</Tex>. Adding up a rate of change gives the total change.
          Integrate a velocity and you get the displacement; integrate a flow and you get the amount that flowed. To
          know where something ends up, add the change to where it started:{" "}
          <Tex>{"F(b) = F(a) + \\int_a^b F'(t) \\, dt"}</Tex>. Area below the axis counts against the total, so the
          distance travelled, backwards and forwards alike, is the integral of the speed, <Tex>{"|v|"}</Tex>, not of{" "}
          <Tex>{"v"}</Tex>.
        </p>
      </Principle>
      <Example name="Gradient descent, added up">
        <p>
          A step of gradient descent changes <Tex>{"x"}</Tex> by <Tex>{"-\\eta f'(x_k)"}</Tex>, so by linear
          approximation it changes the loss by about <Tex>{"f'(x_k) \\cdot (-\\eta f'(x_k)) = -\\eta f'(x_k)^2"}</Tex>.
          Over many steps the loss falls by about <Tex>{"\\eta \\sum_k f'(x_k)^2"}</Tex>, a sum of small changes of
          just the kind an integral is the limit of. With ever smaller steps, one for each <Tex>{"\\eta"}</Tex> of
          time, <Tex>{"x"}</Tex> follows the path <Tex>{"x'(t) = -f'(x(t))"}</Tex>; by the chain rule the loss then
          falls at the rate <Tex>{"f'(x(t))^2"}</Tex>, and over a time <Tex>{"T"}</Tex> it falls by exactly{" "}
          <Tex>{"\\int_0^T f'(x(t))^2 \\, dt"}</Tex>. This is how the theory of optimisation measures what training
          achieves.
        </p>
      </Example>
      <Slot id="ftc-change" />

      <h2 className="text-h4">Prove it</h2>
      <Slot id="ftc-prove" />

      <Next>
        <NextLesson id="calc-techniques">
          Techniques of integration and improper integrals: substitution runs the chain rule backwards, integration by
          parts runs the product rule backwards, and an integral over an infinite range is a limit, which may or may
          not exist.
        </NextLesson>
        <p>
          <strong className="font-medium">Probability.</strong> A continuous random variable has a density, and the
          chance of a value up to <Tex>{"x"}</Tex> is the density&rsquo;s area so far; by this theorem, its derivative
          is the density.
        </p>
        <p>
          <strong className="font-medium">Differential equations.</strong> Knowing how fast something changes and
          where it starts settles where it goes, as with velocity and position here; a differential equation asks the
          same when the rate depends on the state itself, as the path of gradient descent does.
        </p>
      </Next>
    </>
  );
}

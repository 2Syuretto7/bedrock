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
import { TryIt } from "@/components/lesson/code-question";
import { Slot } from "@/components/lesson/slot";
import { Tex } from "@/components/maths/tex";
import { RiemannSums } from "@/components/viz/lazy";

/** Single-variable calculus, lesson 5: the definite integral and the fundamental theorem. */
export default function Body() {
  return (
    <>
      <p>
        The derivative asks how fast something changes. The integral asks the opposite question: given how fast it
        changes, how much has it changed in all? Geometrically, it is the area under a curve. It turns up wherever many
        small pieces add up: distance from speed, a probability from a density, an average loss over all the data a
        model might see.
      </p>

      <h2 className="text-h4">Area as a limit of sums</h2>
      <Definition term="Riemann sum">
        <p>
          Split <Tex>{"[a, b]"}</Tex> into <Tex>{"n"}</Tex> strips of width <Tex>{"\\Delta x = (b - a)/n"}</Tex>, pick a
          point <Tex>{"x_k"}</Tex> in each, and add up rectangles: <Tex>{"\\sum_{k=1}^{n} f(x_k) \\, \\Delta x"}</Tex>.
          Taking each <Tex>{"x_k"}</Tex> at the left edge of its strip gives the <em>left sum</em>, at the right edge
          the <em>right sum</em>, and at the middle the <em>midpoint sum</em>.
        </p>
      </Definition>
      <Definition term="The definite integral">
        <p>
          <Tex>{"\\int_a^b f(x) \\, dx"}</Tex> is the limit of the Riemann sums as the strips narrow,{" "}
          <Tex>{"n \\to \\infty"}</Tex>. For a continuous <Tex>{"f"}</Tex> the limit exists and is the same whichever
          points are chosen. It is the area between the curve and the <Tex>{"x"}</Tex>-axis, with area below the axis
          counted as negative.
        </p>
      </Definition>
      <Example name="Under a straight line">
        <p>
          For <Tex>{"\\int_0^1 x \\, dx"}</Tex>, the left sum with <Tex>{"n"}</Tex> strips is{" "}
          <Tex>
            {
              "\\sum_{k=0}^{n-1} \\frac{k}{n} \\cdot \\frac{1}{n} = \\frac{1}{n^2} \\cdot \\frac{(n - 1)n}{2} = \\frac{n - 1}{2n}"
            }
          </Tex>
          , which tends to <Tex>{"\\frac{1}{2}"}</Tex>: the area of the triangle under the line, as it should be.
        </p>
      </Example>
      <Interactive name="Rectangles under a curve">
        <p className="text-body text-ink-secondary">
          Choose a curve, where each rectangle takes its height, and how many rectangles there are. Double the
          rectangles and watch the error: on a curve that ends higher or lower than it starts, the left and right sums
          roughly halve it, and the midpoint sum roughly quarters it.
        </p>
        <RiemannSums />
      </Interactive>
      <Principle name="How fast the sums close in">
        <p>
          On a smooth curve, the left and right sums are off by about <Tex>{"\\frac{(b - a)(f(b) - f(a))}{2n}"}</Tex>, a
          constant times <Tex>{"\\frac{1}{n}"}</Tex>, and the midpoint sum by about a constant times{" "}
          <Tex>{"\\frac{1}{n^2}"}</Tex>, because on each strip the midpoint&rsquo;s overshoot on one side nearly cancels
          its shortfall on the other. A thousand midpoint strips already give about six correct digits; a thousand left
          ones give about three. When <Tex>{"f(b) = f(a)"}</Tex>, as for <Tex>{"\\sin x"}</Tex> on{" "}
          <Tex>{"[0, \\pi]"}</Tex>, the <Tex>{"\\frac{1}{n}"}</Tex> term vanishes, and the left and right sums close in
          as fast as the midpoint one.
        </p>
      </Principle>
      <Check>
        <p>Without adding anything up: is the left sum for a decreasing function above or below its integral?</p>
        <Answer>
          <p>
            Above. Each rectangle takes the height at the left edge of its strip, which for a decreasing function is the
            highest point on the strip, so every rectangle covers its strip&rsquo;s area and more.
          </p>
        </Answer>
      </Check>
      <Slot id="in-sums" />

      <Principle name="Rules for integrals">
        <p>
          Integrals split over sums and let constants out:{" "}
          <Tex>{"\\int_a^b (\\alpha f + \\beta g) = \\alpha \\int_a^b f + \\beta \\int_a^b g"}</Tex>. Intervals join:{" "}
          <Tex>{"\\int_a^b f + \\int_b^c f = \\int_a^c f"}</Tex>. Swapping the ends changes the sign,{" "}
          <Tex>{"\\int_b^a f = -\\int_a^b f"}</Tex>, as every strip is then crossed from right to left. Each holds for
          every Riemann sum, so it holds in the limit.
        </p>
      </Principle>
      <Principle name="Bounds from the extremes">
        <p>
          If <Tex>{"m \\le f(x) \\le M"}</Tex> on <Tex>{"[a, b]"}</Tex>, then{" "}
          <Tex>{"m(b - a) \\le \\int_a^b f(x) \\, dx \\le M(b - a)"}</Tex>: the region fits between two rectangles. The
          closed interval method finds the best <Tex>{"m"}</Tex> and <Tex>{"M"}</Tex>, the least and greatest values of{" "}
          <Tex>{"f"}</Tex>. So <Tex>{"\\int_0^1 e^{-x^2} \\, dx"}</Tex>, which has no formula in the functions you know,
          lies between <Tex>{"e^{-1} \\approx 0.37"}</Tex> and 1; it is about 0.747.
        </p>
      </Principle>
      <Slot id="in-rules" />

      <h2 className="text-h4">The fundamental theorem</h2>
      <p>
        A computer can add up a million rectangles in a moment, but there is a better way, and it ties the two halves of
        calculus together.
      </p>
      <Theorem name="The fundamental theorem of calculus">
        <p>
          Let <Tex>{"f"}</Tex> be continuous on <Tex>{"[a, b]"}</Tex>. First, the area so far,{" "}
          <Tex>{"A(x) = \\int_a^x f(t) \\, dt"}</Tex>, has derivative <Tex>{"A'(x) = f(x)"}</Tex>. Second, if{" "}
          <Tex>{"F' = f"}</Tex> on <Tex>{"[a, b]"}</Tex>, then <Tex>{"\\int_a^b f(x) \\, dx = F(b) - F(a)"}</Tex>.
        </p>
      </Theorem>
      <Proof>
        <p>
          For <Tex>{"h > 0"}</Tex>, <Tex>{"A(x + h) - A(x) = \\int_x^{x+h} f(t) \\, dt"}</Tex>, which by the bounds lies
          between <Tex>{"h \\, m_h"}</Tex> and <Tex>{"h \\, M_h"}</Tex>, where <Tex>{"m_h"}</Tex> and <Tex>{"M_h"}</Tex>{" "}
          are the least and greatest values of <Tex>{"f"}</Tex> on <Tex>{"[x, x + h]"}</Tex>. So{" "}
          <Tex>{"\\frac{A(x + h) - A(x)}{h}"}</Tex> lies between <Tex>{"m_h"}</Tex> and <Tex>{"M_h"}</Tex>, and as{" "}
          <Tex>{"f"}</Tex> is continuous both tend to <Tex>{"f(x)"}</Tex> as <Tex>{"h \\to 0"}</Tex>; negative{" "}
          <Tex>{"h"}</Tex> works the same way. That proves the first part. For the second, <Tex>{"A - F"}</Tex> has
          derivative <Tex>{"f - f = 0"}</Tex>, so it is a constant, by a fact analysis proves: a function whose
          derivative is 0 all along an interval is constant on it. Then{" "}
          <Tex>{"\\int_a^b f = A(b) - A(a) = F(b) - F(a)"}</Tex>, since <Tex>{"A(a) = 0"}</Tex> and the constant
          cancels.
        </p>
      </Proof>
      <Example name="A cubic's area">
        <p>
          <Tex>{"\\frac{x^4}{4}"}</Tex> has derivative <Tex>{"x^3"}</Tex>, so{" "}
          <Tex>{"\\int_0^2 x^3 \\, dx = \\frac{2^4}{4} - \\frac{0^4}{4} = 4"}</Tex>, written{" "}
          <Tex>{"\\left[\\frac{x^4}{4}\\right]_0^2"}</Tex>. No rectangles at all: the limit of every sum is found by one
          subtraction.
        </p>
      </Example>
      <Slot id="ftc-theorem" />

      <Principle name="Antiderivatives">
        <p>
          A function <Tex>{"F"}</Tex> with <Tex>{"F' = f"}</Tex> is an <em>antiderivative</em> of <Tex>{"f"}</Tex>, and
          any two differ by a constant, which cancels in <Tex>{"F(b) - F(a)"}</Tex>. Reading the table of derivatives
          backwards: <Tex>{"x^n"}</Tex> has antiderivative <Tex>{"\\frac{x^{n+1}}{n+1}"}</Tex> for{" "}
          <Tex>{"n \\ne -1"}</Tex>; <Tex>{"\\frac{1}{x}"}</Tex> has <Tex>{"\\ln x"}</Tex> for <Tex>{"x > 0"}</Tex>;{" "}
          <Tex>{"e^x"}</Tex> has <Tex>{"e^x"}</Tex>; <Tex>{"\\sin x"}</Tex> has <Tex>{"-\\cos x"}</Tex>; and{" "}
          <Tex>{"\\cos x"}</Tex> has <Tex>{"\\sin x"}</Tex>. Sums and constant multiples follow from the rules.
        </p>
      </Principle>
      <Gap>
        <p>
          Check an antiderivative by differentiating it; most slips are a sign or a missing division. The power rule
          backwards fails at <Tex>{"n = -1"}</Tex>, where it would divide by 0, which is exactly where the logarithm
          steps in. And there is no product rule backwards: the integral of a product is not the product of the
          integrals.
        </p>
      </Gap>
      <TryIt id="in-try-pi">
        <p>
          Run it. The integral of <Tex>{"\\frac{4}{1 + x^2}"}</Tex> from 0 to 1 is exactly <Tex>{"\\pi"}</Tex>. Each
          tenfold increase in the rectangles cuts the left sum&rsquo;s error about tenfold and the midpoint sum&rsquo;s
          about a hundredfold.
        </p>
      </TryIt>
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
      <Slot id="ftc-table" />

      <Principle name="The total of a rate is the change">
        <p>
          Read backwards, the theorem says <Tex>{"\\int_a^b F'(t) \\, dt = F(b) - F(a)"}</Tex>: adding up a rate of
          change gives the total change. Integrate a velocity and you get the displacement; integrate a flow and you get
          the amount that flowed. Area below the axis counts against the total, so the distance travelled, backwards and
          forwards alike, is the integral of the speed, <Tex>{"|v|"}</Tex>, not of <Tex>{"v"}</Tex>.
        </p>
      </Principle>
      <Example name="Gradient descent, added up">
        <p>
          A step of gradient descent changes <Tex>{"x"}</Tex> by <Tex>{"-\\eta f'(x_k)"}</Tex>, so by linear
          approximation it changes the loss by about <Tex>{"f'(x_k) \\cdot (-\\eta f'(x_k)) = -\\eta f'(x_k)^2"}</Tex>.
          Over many steps the loss falls by about <Tex>{"\\eta \\sum_k f'(x_k)^2"}</Tex>, a sum of small changes of just
          the kind an integral is the limit of. With ever smaller steps the sum becomes an integral, and this is how the
          theory of optimisation measures what training achieves.
        </p>
      </Example>
      <Slot id="ftc-change" />

      <h2 className="text-h4">Prove it</h2>
      <Slot id="in-prove" />

      <Next>
        <NextLesson id="sys-bits">
          Computer systems begins: integers as the hardware holds them, in a fixed number of bits, worked on a bit at a
          time.
        </NextLesson>
        <p>
          <strong className="font-medium">Probability.</strong> A continuous random variable has a density, and the
          chance it lands in an interval is the area under the density there; means and variances are integrals too.
        </p>
        <p>
          <strong className="font-medium">Integrals in many dimensions.</strong> Multivariable calculus integrates over
          areas and volumes, and the change of variables there underlies the flows and diffusion models that generate
          images.
        </p>
        <p>
          <strong className="font-medium">The mini-capstone.</strong> Single-variable calculus ends in four written
          proofs that use the whole module: limits and continuity, derivatives, optimisation and integrals.
        </p>
      </Next>
    </>
  );
}

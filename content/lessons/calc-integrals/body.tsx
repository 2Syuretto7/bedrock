import { Answer, Check, Definition, Example, Gap, Interactive, Next, Principle } from "@/components/lesson/blocks";
import { TryIt } from "@/components/lesson/code-question";
import { NextLesson } from "@/components/lesson/next-lesson";
import { Slot } from "@/components/lesson/slot";
import { Tex } from "@/components/maths/tex";
import { RiemannSums } from "@/components/viz/lazy";

/** Single-variable calculus, lesson 11: the definite integral, its rules, and working it out numerically. */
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
          rectangles and watch the error shrink: the sums close in on the area under the curve, from above or below.
        </p>
        <RiemannSums />
      </Interactive>
      <Example name="Signed area">
        <p>
          <Tex>{"\\int_0^{2} (x - 1) \\, dx"}</Tex> is 0: the line is below the axis from 0 to 1, a triangle of area{" "}
          <Tex>{"\\frac{1}{2}"}</Tex> counted as negative, and above it from 1 to 2, a triangle of area{" "}
          <Tex>{"\\frac{1}{2}"}</Tex>. The integral adds the two with their signs; the total area between the line and
          the axis, both counted as positive, is 1.
        </p>
      </Example>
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

      <h2 className="text-h4">Rules for integrals</h2>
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
      <Principle name="The average value">
        <p>
          The average of <Tex>{"f"}</Tex> on <Tex>{"[a, b]"}</Tex> is{" "}
          <Tex>{"\\frac{1}{b - a} \\int_a^b f(x) \\, dx"}</Tex>: the height of the rectangle on <Tex>{"[a, b]"}</Tex> with
          the same area. It is the limit of the averages of <Tex>{"f"}</Tex> at <Tex>{"n"}</Tex> evenly spread points.
          For a continuous <Tex>{"f"}</Tex>, the bounds above and the intermediate value theorem show that{" "}
          <Tex>{"f"}</Tex> takes its average value somewhere in <Tex>{"[a, b]"}</Tex>: the mean value theorem for
          integrals, which the proof at the end of this lesson asks for.
        </p>
      </Principle>
      <Example name="Symmetry">
        <p>
          On an interval centred on 0, an odd function, with <Tex>{"f(-x) = -f(x)"}</Tex>, has as much area below the
          axis as above it, so <Tex>{"\\int_{-a}^{a} x^3 \\, dx = 0"}</Tex>. An even function, with{" "}
          <Tex>{"f(-x) = f(x)"}</Tex>, has the same area on each side:{" "}
          <Tex>{"\\int_{-a}^{a} f = 2 \\int_0^{a} f"}</Tex>.
        </p>
      </Example>
      <Slot id="in-rules" />

      <h2 className="text-h4">Working integrals out numerically</h2>
      <p>
        Most integrals that turn up in practice have no formula, and a program works them out from values of the
        function. Splitting <Tex>{"[a, b]"}</Tex> into <Tex>{"n"}</Tex> strips of width <Tex>{"h = (b - a)/n"}</Tex>,
        with <Tex>{"x_k = a + kh"}</Tex> and <Tex>{"f_k = f(x_k)"}</Tex>, there are three classic rules.
      </p>
      <Definition term="Midpoint, trapezium and Simpson's rules">
        <p>
          The <em>midpoint rule</em> is the midpoint sum, <Tex>{"h \\sum f\\left(x_k + \\tfrac{h}{2}\\right)"}</Tex>. The{" "}
          <em>trapezium rule</em> joins neighbouring points by straight lines:{" "}
          <Tex>{"T = h\\left(\\tfrac{1}{2} f_0 + f_1 + \\cdots + f_{n-1} + \\tfrac{1}{2} f_n\\right)"}</Tex>, the average of
          the left and right sums. <em>Simpson&rsquo;s rule</em>, for an even <Tex>{"n"}</Tex>, fits a parabola through
          each three points in turn:{" "}
          <Tex>{"S = \\frac{h}{3}\\left(f_0 + 4f_1 + 2f_2 + 4f_3 + \\cdots + 4f_{n-1} + f_n\\right)"}</Tex>.
        </p>
      </Definition>
      <Principle name="How fast each closes in">
        <p>
          On a smooth curve the left and right sums are out by about a constant times <Tex>{"h"}</Tex>. The midpoint
          and trapezium rules are out by about <Tex>{"\\frac{(b - a) h^2}{24} f''"}</Tex> and{" "}
          <Tex>{"-\\frac{(b - a) h^2}{12} f''"}</Tex>, with <Tex>{"f''"}</Tex> taken somewhere in the interval: halve{" "}
          <Tex>{"h"}</Tex> and the error falls to a quarter. They are exact for straight lines. Simpson&rsquo;s rule is
          out by about a constant times <Tex>{"h^4 f^{(4)}"}</Tex>, so halving <Tex>{"h"}</Tex> divides its error by 16,
          and, surprisingly, it is exact for cubics as well as for parabolas. The midpoint and trapezium errors have
          opposite signs and the first is half the size, so <Tex>{"\\frac{2M + T}{3}"}</Tex> cancels them: it is
          Simpson&rsquo;s rule.
        </p>
      </Principle>
      <Example name="Three rules on one integral">
        <p>
          For <Tex>{"\\int_0^1 x^2 \\, dx = \\frac{1}{3}"}</Tex> with two strips, <Tex>{"h = \\frac{1}{2}"}</Tex>: the
          midpoint rule gives <Tex>{"\\frac{1}{2}\\left(\\frac{1}{16} + \\frac{9}{16}\\right) = \\frac{5}{16}"}</Tex>,
          short by <Tex>{"\\frac{1}{48}"}</Tex>; the trapezium rule{" "}
          <Tex>{"\\frac{1}{2}\\left(0 + \\frac{1}{4} + \\frac{1}{2}\\right) = \\frac{3}{8}"}</Tex>, over by{" "}
          <Tex>{"\\frac{1}{24}"}</Tex>, twice as much the other way; and Simpson&rsquo;s rule{" "}
          <Tex>{"\\frac{1}{6}\\left(0 + 1 + 1\\right) = \\frac{1}{3}"}</Tex>, exactly.
        </p>
      </Example>
      <TryIt id="in-try-pi">
        <p>
          Run it. The integral of <Tex>{"\\frac{4}{1 + x^2}"}</Tex> from 0 to 1 is exactly <Tex>{"\\pi"}</Tex>. Each
          tenfold increase in the rectangles cuts the left sum&rsquo;s error about tenfold and the midpoint sum&rsquo;s
          about a hundredfold.
        </p>
      </TryIt>
      <Gap>
        <p>
          A convex function lies below its chords, so the trapezium rule overestimates its integral and the midpoint
          rule, whose rectangles match tangent lines in area, underestimates it. Which way an estimate is out is worth
          knowing before trusting its digits.
        </p>
      </Gap>
      <Check>
        <p>
          Use Simpson&rsquo;s rule with two strips to find <Tex>{"\\int_{-1}^{1} (x^3 + 3x^2) \\, dx"}</Tex>. Is the
          answer exact?
        </p>
        <Answer>
          <p>
            With <Tex>{"h = 1"}</Tex> and values 2, 0 and 4 at <Tex>{"-1"}</Tex>, 0 and 1, it gives{" "}
            <Tex>{"\\frac{1}{3}(2 + 4 \\times 0 + 4) = 2"}</Tex>. It is exact, as Simpson&rsquo;s rule is for every
            cubic: the <Tex>{"x^3"}</Tex> part is odd and adds 0, and <Tex>{"\\int_{-1}^{1} 3x^2 \\, dx = 2"}</Tex>.
          </p>
        </Answer>
      </Check>
      <Slot id="ni-rules" />

      <h2 className="text-h4">Prove it</h2>
      <Slot id="in-prove" />

      <Next>
        <NextLesson id="calc-ftc">
          The fundamental theorem of calculus: the area so far has the curve&rsquo;s height for its derivative, so
          integrals are worked out by undoing derivatives, and the total of a rate of change is the change.
        </NextLesson>
        <p>
          <strong className="font-medium">Probability.</strong> A continuous random variable has a density, and the
          chance it lands in an interval is the integral of the density over it.
        </p>
        <p>
          <strong className="font-medium">Numerical methods.</strong> The same idea, fitting a simple shape through a
          few values and integrating it exactly, gives the methods that solve differential equations step by step.
        </p>
      </Next>
    </>
  );
}

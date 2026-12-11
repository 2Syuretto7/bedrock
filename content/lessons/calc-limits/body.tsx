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
  Table,
  Theorem,
} from "@/components/lesson/blocks";
import { NextLesson } from "@/components/lesson/next-lesson";
import { Code } from "@/components/lesson/code-block";
import { Slot } from "@/components/lesson/slot";
import { Tex } from "@/components/maths/tex";
import { EpsilonDelta } from "@/components/viz/lazy";

/** Single-variable calculus, lesson 1: limits of functions, and continuity. */
export default function Body() {
  return (
    <>
      <p>
        A car&rsquo;s speed at one instant is a strange thing: speed is distance over time, and in one instant it covers
        no distance in no time, and <Tex>{"\\tfrac{0}{0}"}</Tex> is no number. Calculus answers by looking at what the
        average speed over shorter and shorter times closes in on. That closing in is a limit, and this lesson makes it
        exact, for a function&rsquo;s values as its input closes in on a point, as Sequences and series did for a
        sequence&rsquo;s terms as <Tex>{"n"}</Tex> grows.
      </p>

      <h2 className="text-h4">Limits of functions</h2>
      <Definition term="Limit of a function">
        <p>
          <Tex>{"\\lim_{x \\to a} f(x) = L"}</Tex>, said &ldquo;<Tex>{"f(x)"}</Tex> tends to <Tex>{"L"}</Tex> as{" "}
          <Tex>{"x"}</Tex> tends to <Tex>{"a"}</Tex>&rdquo;, means that <Tex>{"f(x)"}</Tex> is as close to{" "}
          <Tex>{"L"}</Tex> as you like for every <Tex>{"x"}</Tex> close enough to <Tex>{"a"}</Tex>, other than{" "}
          <Tex>{"a"}</Tex> itself. Exactly: for every <Tex>{"\\varepsilon > 0"}</Tex> there is a{" "}
          <Tex>{"\\delta > 0"}</Tex> such that <Tex>{"0 < |x - a| < \\delta"}</Tex> implies{" "}
          <Tex>{"|f(x) - L| < \\varepsilon"}</Tex>. The value <Tex>{"f(a)"}</Tex>, if there is one, plays no part.
        </p>
        <p>
          The order of the quantifiers is the one For all and there exists warned about: <Tex>{"\\varepsilon"}</Tex>{" "}
          comes first and <Tex>{"\\delta"}</Tex> is chosen after it, so <Tex>{"\\delta"}</Tex> may depend on{" "}
          <Tex>{"\\varepsilon"}</Tex>. One <Tex>{"\\delta"}</Tex> for every <Tex>{"\\varepsilon"}</Tex> at once would be
          a far stronger claim, and almost never true.
        </p>
      </Definition>
      <Example name="A hole">
        <p>
          <Tex>{"f(x) = \\dfrac{x^2 - 1}{x - 1}"}</Tex> has no value at 1, where it is <Tex>{"\\tfrac{0}{0}"}</Tex>.
          Everywhere else <Tex>{"x^2 - 1 = (x - 1)(x + 1)"}</Tex>, and the <Tex>{"x - 1"}</Tex> cancels, so{" "}
          <Tex>{"f(x) = x + 1"}</Tex>. At 0.9, 0.99 and 0.999 it is 1.9, 1.99 and 1.999; at 1.1 and 1.01 it is 2.1 and
          2.01. So <Tex>{"\\lim_{x \\to 1} f(x) = 2"}</Tex>, though <Tex>{"f(1)"}</Tex> does not exist: the graph is the
          line <Tex>{"y = x + 1"}</Tex> with one point missing.
        </p>
      </Example>
      <Example name="ε and δ for a line">
        <p>
          <Tex>{"\\lim_{x \\to 4} (3x - 5) = 7"}</Tex>. Given <Tex>{"\\varepsilon > 0"}</Tex>, the gap is{" "}
          <Tex>{"|(3x - 5) - 7| = 3|x - 4|"}</Tex>, which is below <Tex>{"\\varepsilon"}</Tex> whenever{" "}
          <Tex>{"|x - 4| < \\tfrac{\\varepsilon}{3}"}</Tex>. So <Tex>{"\\delta = \\tfrac{\\varepsilon}{3}"}</Tex> works
          for every <Tex>{"\\varepsilon"}</Tex>. A proof of a limit is a recipe of this kind: a <Tex>{"\\delta"}</Tex>{" "}
          for each <Tex>{"\\varepsilon"}</Tex>, and a reason it works.
        </p>
      </Example>
      <Interactive name="An ε band and a δ window">
        <p className="text-body text-ink-secondary">
          Choose a limit and an <Tex>{"\\varepsilon"}</Tex>. The shaded band holds the values within{" "}
          <Tex>{"\\varepsilon"}</Tex> of the limit, and the dashed lines mark the widest window round <Tex>{"a"}</Tex>{" "}
          inside which the graph stays in the band. Shrink <Tex>{"\\varepsilon"}</Tex> and watch <Tex>{"\\delta"}</Tex>{" "}
          follow, then try the last one, which has no limit.
        </p>
        <EpsilonDelta />
      </Interactive>
      <Slot id="lm-limits" />

      <Principle name="The limit laws">
        <p>
          If <Tex>{"f(x) \\to L"}</Tex> and <Tex>{"g(x) \\to M"}</Tex> as <Tex>{"x \\to a"}</Tex>, then{" "}
          <Tex>{"f(x) + g(x) \\to L + M"}</Tex>, <Tex>{"f(x) \\, g(x) \\to LM"}</Tex>, and{" "}
          <Tex>{"\\tfrac{f(x)}{g(x)} \\to \\tfrac{L}{M}"}</Tex> provided <Tex>{"M \\ne 0"}</Tex>. So a
          polynomial&rsquo;s limit at <Tex>{"a"}</Tex> is its value there. When the laws give{" "}
          <Tex>{"\\tfrac{0}{0}"}</Tex>, the question is still open: a polynomial that is 0 at <Tex>{"a"}</Tex> has the
          factor <Tex>{"x - a"}</Tex>, by the factor theorem, so factorise, cancel the factor that vanishes at{" "}
          <Tex>{"a"}</Tex>, and try again.
        </p>
      </Principle>
      <Definition term="One-sided limits">
        <p>
          <Tex>{"\\lim_{x \\to a^+} f(x)"}</Tex> lets <Tex>{"x"}</Tex> close in from above <Tex>{"a"}</Tex> only, and{" "}
          <Tex>{"\\lim_{x \\to a^-} f(x)"}</Tex> from below. The limit exists exactly when both one-sided limits exist
          and are equal. <Tex>{"\\tfrac{|x|}{x}"}</Tex> is 1 for every positive <Tex>{"x"}</Tex> and −1 for every
          negative one, so its one-sided limits at 0 are 1 and −1, and it has no limit there.
        </p>
      </Definition>
      <Principle name="Limits at infinity">
        <p>
          <Tex>{"\\lim_{x \\to \\infty} f(x) = L"}</Tex> means <Tex>{"f(x)"}</Tex> is within any{" "}
          <Tex>{"\\varepsilon"}</Tex> of <Tex>{"L"}</Tex> for every <Tex>{"x"}</Tex> beyond some point, as for a
          sequence. For a fraction of polynomials, divide top and bottom by the highest power of <Tex>{"x"}</Tex> below:{" "}
          <Tex>{"\\dfrac{4x^3 + x}{2x^3 - 7} = \\dfrac{4 + 1/x^2}{2 - 7/x^3} \\to 2"}</Tex>.
        </p>
      </Principle>
      <Theorem name="sin x / x">
        <p>
          With <Tex>{"x"}</Tex> in radians, <Tex>{"\\lim_{x \\to 0} \\dfrac{\\sin x}{x} = 1"}</Tex>.
        </p>
      </Theorem>
      <Proof>
        <p>
          For <Tex>{"0 < x < \\tfrac{\\pi}{2}"}</Tex>, the unit circle shows three areas in order: the triangle under
          the chord, <Tex>{"\\tfrac{1}{2}\\sin x"}</Tex>; the sector, <Tex>{"\\tfrac{x}{2}"}</Tex>; and the triangle out
          to the tangent line, <Tex>{"\\tfrac{1}{2}\\tan x"}</Tex>. So <Tex>{"\\sin x < x < \\tan x"}</Tex>. Dividing by{" "}
          <Tex>{"\\sin x > 0"}</Tex> and turning each side over, <Tex>{"\\cos x < \\tfrac{\\sin x}{x} < 1"}</Tex>. Both{" "}
          <Tex>{"\\sin x"}</Tex> and <Tex>{"x"}</Tex> change sign with <Tex>{"x"}</Tex>, so the same holds for{" "}
          <Tex>{"-\\tfrac{\\pi}{2} < x < 0"}</Tex>. As <Tex>{"x \\to 0"}</Tex>, <Tex>{"\\cos x \\to 1"}</Tex>, and{" "}
          <Tex>{"\\tfrac{\\sin x}{x}"}</Tex>, caught between <Tex>{"\\cos x"}</Tex> and 1, is squeezed to 1 too.
        </p>
      </Proof>
      <Gap>
        <p>
          A computer can mislead you about a limit. Putting smaller and smaller <Tex>{"x"}</Tex> into{" "}
          <Tex>{"\\tfrac{1 - \\cos x}{x^2}"}</Tex> gives values near 0.5, until rounding takes over: in Python,{" "}
          <Code>math.cos(1e-8)</Code> is exactly <Code>1.0</Code>, and the fraction comes out as <Code>0.0</Code>. A
          table of values suggests a limit; algebra or the definition proves one.
        </p>
      </Gap>
      <Table
        label="The values of (1 − cos x) / x² as Python works them out"
        columns={["x", "(1 − cos x) / x²"]}
        rows={[
          ["0.1", "0.49958…"],
          ["0.001", "0.49999…"],
          ["0.00001", "0.50000…"],
          ["0.00000001", "0.0"],
        ]}
      />
      <Slot id="lm-laws" />
      <Check>
        <p>
          What is <Tex>{"\\lim_{x \\to 0} \\dfrac{\\sqrt{1 + x} - 1}{x}"}</Tex>? The laws give{" "}
          <Tex>{"\\tfrac{0}{0}"}</Tex>, and there is nothing to factorise.
        </p>
        <Answer>
          <p>
            Multiply top and bottom by <Tex>{"\\sqrt{1 + x} + 1"}</Tex>: the top becomes <Tex>{"(1 + x) - 1 = x"}</Tex>,
            which cancels, leaving <Tex>{"\\dfrac{1}{\\sqrt{1 + x} + 1} \\to \\dfrac{1}{2}"}</Tex>.
          </p>
        </Answer>
      </Check>

      <h2 className="text-h4">Continuity</h2>
      <Definition term="Continuous">
        <p>
          <Tex>{"f"}</Tex> is continuous at <Tex>{"a"}</Tex> if <Tex>{"f(a)"}</Tex> is defined and{" "}
          <Tex>{"\\lim_{x \\to a} f(x) = f(a)"}</Tex>: the value is what the nearby values close in on. It is continuous
          on an interval if it is continuous at every point of it. A graph you can draw without lifting the pen is the
          picture.
        </p>
      </Definition>
      <Example name="Three ways to fail">
        <p>
          A hole: <Tex>{"\\tfrac{x^2 - 1}{x - 1}"}</Tex> at 1, where the limit exists but there is no value; give{" "}
          <Tex>{"f(1)"}</Tex> the value 2 and the hole is filled, so it is called removable. A jump:{" "}
          <Tex>{"\\lfloor x \\rfloor"}</Tex>, the floor of <Tex>{"x"}</Tex>, at every whole number, where the one-sided
          limits differ. A blow-up: <Tex>{"\\tfrac{1}{x}"}</Tex> at 0, where the values grow without bound.
        </p>
      </Example>
      <Principle name="Building continuous functions">
        <p>
          Polynomials, <Tex>{"e^x"}</Tex>, <Tex>{"\\sin x"}</Tex> and <Tex>{"\\cos x"}</Tex> are continuous everywhere,
          and <Tex>{"\\sqrt{x}"}</Tex> and <Tex>{"\\ln x"}</Tex> wherever they are defined. By the limit laws, sums and
          products of continuous functions are continuous, and so is a quotient wherever its bottom is not 0. A
          composition <Tex>{"f(g(x))"}</Tex> of continuous functions is continuous too.
        </p>
      </Principle>
      <Slot id="ct-continuity" />
      <Theorem name="Intermediate value theorem">
        <p>
          If <Tex>{"f"}</Tex> is continuous on <Tex>{"[a, b]"}</Tex> and <Tex>{"y"}</Tex> lies between{" "}
          <Tex>{"f(a)"}</Tex> and <Tex>{"f(b)"}</Tex>, then <Tex>{"f(c) = y"}</Tex> for some <Tex>{"c"}</Tex> in{" "}
          <Tex>{"[a, b]"}</Tex>.
        </p>
      </Theorem>
      <Proof>
        <p>
          Take <Tex>{"f(a) \\le y \\le f(b)"}</Tex>; the other order is the same with the sides swapped. Halve{" "}
          <Tex>{"[a, b]"}</Tex> at its midpoint <Tex>{"m"}</Tex>, and keep <Tex>{"[a, m]"}</Tex> if{" "}
          <Tex>{"f(m) \\ge y"}</Tex>, otherwise <Tex>{"[m, b]"}</Tex>, so that the kept interval still has{" "}
          <Tex>{"f \\le y"}</Tex> at its left end and <Tex>{"f \\ge y"}</Tex> at its right. Repeating gives intervals,
          each inside the one before, half as long each time. The real numbers have no gaps, so they close in on a
          single point <Tex>{"c"}</Tex>, which both sequences of ends tend to. By continuity <Tex>{"f"}</Tex> at the
          left ends tends to <Tex>{"f(c)"}</Tex>, and those values are all <Tex>{"\\le y"}</Tex>, so{" "}
          <Tex>{"f(c) \\le y"}</Tex>; the right ends give <Tex>{"f(c) \\ge y"}</Tex>. So <Tex>{"f(c) = y"}</Tex>.
        </p>
      </Proof>
      <Principle name="Bisection">
        <p>
          The proof is a method. To solve <Tex>{"f(x) = 0"}</Tex> for a continuous <Tex>{"f"}</Tex>, start from two
          points where <Tex>{"f"}</Tex> has opposite signs, so a root lies between them. Look at the midpoint, and keep
          whichever half still has opposite signs at its ends. Each step halves the interval the root is pinned to: from
          a length of 1, ten steps pin it within <Tex>{"\\tfrac{1}{1024}"}</Tex>, and fifty within{" "}
          <Tex>{"10^{-15}"}</Tex>, close to the finest difference floating point can tell near 1. It is binary search on
          the real line.
        </p>
      </Principle>
      <Gap>
        <p>
          The theorem needs continuity on the whole interval. <Tex>{"\\tfrac{1}{x}"}</Tex> is −1 at −1 and 1 at 1, yet
          it is never 0; it blows up on either side of 0, where it has no value, and passes from negative to positive
          without ever meeting 0.
        </p>
      </Gap>
      <Slot id="ct-ivt" />
      <Check>
        <p>
          A walker climbs a hill from 6 am to 6 pm one day, and comes down by the same path from 6 am to 6 pm the next.
          Must there be a time of day at which the walker is at the same spot on both days?
        </p>
        <Answer>
          <p>
            Yes. Let <Tex>{"d(t)"}</Tex> be the walker&rsquo;s distance along the path from the foot at time{" "}
            <Tex>{"t"}</Tex> on the first day, minus the same distance at time <Tex>{"t"}</Tex> on the second. It is
            continuous, negative at 6 am (the foot against the top) and positive at 6 pm (the top against the foot), so
            by the intermediate value theorem it is 0 at some time between: the same distance along the same path, so
            the same spot. Heights alone would not do, since a path that dips can pass the same height in two places.
          </p>
        </Answer>
      </Check>

      <h2 className="text-h4">Prove it</h2>
      <Slot id="lm-prove" />

      <Next>
        <NextLesson id="calc-derivatives">
          The slope of a curve at a point, as the limit of the slopes of lines through two points of it that close in on
          each other.
        </NextLesson>
        <p>
          <strong className="font-medium">Integrals.</strong> Later in this module, the area under a curve as the limit
          of sums of thinner and thinner rectangles, and why continuity makes that limit exist.
        </p>
      </Next>
    </>
  );
}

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
import { Slot } from "@/components/lesson/slot";
import { Tex } from "@/components/maths/tex";
import { CurveShape } from "@/components/viz/lazy";

/** Single-variable calculus, lesson 7: maxima and minima, the way a graph bends, and optimisation. */
export default function Body() {
  return (
    <>
      <p>
        Training a model means making one number small: its loss, which measures how wrong its predictions are. So the
        central question of machine learning is a calculus question: where is a function smallest? This lesson answers
        it exactly, among the points where the derivative is 0 and the ends of an interval; the lesson Gradient descent
        answers it again, step by step, for functions too tangled to solve.
      </p>

      <h2 className="text-h4">Where the slope is zero</h2>
      <Definition term="Maxima and minima">
        <p>
          <Tex>{"f"}</Tex> has a <em>local maximum</em> at <Tex>{"c"}</Tex> if <Tex>{"f(c) \\ge f(x)"}</Tex> for every{" "}
          <Tex>{"x"}</Tex> in some open interval around <Tex>{"c"}</Tex>, and a <em>local minimum</em> if{" "}
          <Tex>{"f(c) \\le f(x)"}</Tex> there. It is a <em>global</em> maximum or minimum if the inequality holds for
          every <Tex>{"x"}</Tex> where <Tex>{"f"}</Tex> is defined. Together they are the <em>extrema</em> of{" "}
          <Tex>{"f"}</Tex>.
        </p>
      </Definition>
      <Theorem name="Turning points are flat">
        <p>
          If <Tex>{"f"}</Tex> has a local maximum or minimum at <Tex>{"c"}</Tex>, inside an open interval where it is
          defined, and <Tex>{"f'(c)"}</Tex> exists, then <Tex>{"f'(c) = 0"}</Tex>.
        </p>
      </Theorem>
      <Proof>
        <p>
          Take a local maximum. For small <Tex>{"h > 0"}</Tex>, <Tex>{"f(c + h) \\le f(c)"}</Tex>, so the difference
          quotient <Tex>{"\\frac{f(c + h) - f(c)}{h}"}</Tex> is at most 0, and so is its limit as <Tex>{"h"}</Tex> falls
          to 0, which is <Tex>{"f'(c)"}</Tex>. For small <Tex>{"h < 0"}</Tex> the top is still at most 0 but the bottom
          is negative, so the quotient is at least 0, and <Tex>{"f'(c) \\ge 0"}</Tex>. Both together give{" "}
          <Tex>{"f'(c) = 0"}</Tex>. A local minimum of <Tex>{"f"}</Tex> is a local maximum of <Tex>{"-f"}</Tex>, whose
          derivative is <Tex>{"-f'"}</Tex>.
        </p>
      </Proof>
      <p>
        A point where <Tex>{"f'(c) = 0"}</Tex>, or where <Tex>{"f'(c)"}</Tex> does not exist, is a{" "}
        <em>critical point</em>. Every local extremum inside an interval is one.
      </p>
      <Gap>
        <p>
          The theorem does not run backwards. A critical point is a candidate, not an answer: a curve can flatten out
          and keep climbing, so that a zero slope marks no extremum at all. And an extremum can sit where there is no
          derivative, as the minimum of <Tex>{"|x|"}</Tex> sits on its corner.
        </p>
      </Gap>
      <Slot id="ex-critical" />

      <Principle name="Telling them apart">
        <p>
          Where <Tex>{"f' > 0"}</Tex> on an interval, <Tex>{"f"}</Tex> is increasing on it, and where{" "}
          <Tex>{"f' < 0"}</Tex>, decreasing, as the previous lesson proved. So if <Tex>{"f'"}</Tex> changes from
          positive to negative at a critical point, it is a local maximum; from negative to positive, a local minimum;
          if it keeps its sign, neither. That is the <em>first derivative test</em>. The <em>second derivative test</em>{" "}
          is quicker when it works: at a point with <Tex>{"f'(c) = 0"}</Tex>, if <Tex>{"f''(c) > 0"}</Tex> the curve
          bends upwards and <Tex>{"c"}</Tex> is a local minimum, and if <Tex>{"f''(c) < 0"}</Tex> it bends downwards and{" "}
          <Tex>{"c"}</Tex> is a local maximum. If <Tex>{"f''(c) = 0"}</Tex>, the test says nothing.
        </p>
      </Principle>
      <Example name="A cubic's turning points">
        <p>
          For <Tex>{"f(x) = x^3 - 3x"}</Tex>, <Tex>{"f'(x) = 3x^2 - 3 = 3(x - 1)(x + 1)"}</Tex>, which is 0 at{" "}
          <Tex>{"x = \\pm 1"}</Tex>. With <Tex>{"f''(x) = 6x"}</Tex>, <Tex>{"f''(-1) = -6"}</Tex>, so <Tex>{"-1"}</Tex>{" "}
          is a local maximum, with <Tex>{"f(-1) = 2"}</Tex>, and <Tex>{"f''(1) = 6"}</Tex>, so 1 is a local minimum,
          with <Tex>{"f(1) = -2"}</Tex>. Neither is global: the cubic rises without end to the right and falls without
          end to the left.
        </p>
      </Example>
      <Check>
        <p>
          <Tex>{"g(x) = x^4"}</Tex> has <Tex>{"g'(0) = 0"}</Tex> and <Tex>{"g''(0) = 0"}</Tex>. Is 0 a maximum, a
          minimum or neither, and what does the second derivative test say about it?
        </p>
        <Answer>
          <p>
            A minimum, and a global one, since <Tex>{"x^4 \\ge 0 = g(0)"}</Tex> everywhere. The second derivative test
            says nothing, because <Tex>{"g''(0) = 0"}</Tex>; the first derivative test, with <Tex>{"g'(x) = 4x^3"}</Tex>{" "}
            going from negative to positive, settles it.
          </p>
        </Answer>
      </Check>
      <Slot id="ex-test" />

      <Principle name="The closed interval method">
        <p>
          A function continuous on a closed interval <Tex>{"[a, b]"}</Tex> has a greatest and a least value there, by
          the extreme value theorem. Each is either at a critical point inside the interval or at an end. So list the
          critical points in <Tex>{"(a, b)"}</Tex>, work out <Tex>{"f"}</Tex> at each and at <Tex>{"a"}</Tex> and{" "}
          <Tex>{"b"}</Tex>, and take the largest and the smallest.
        </p>
      </Principle>
      <Example name="Best on an interval">
        <p>
          On <Tex>{"[0, 3]"}</Tex>, the cubic <Tex>{"x^3 - 3x"}</Tex> has one critical point inside, at 1, as{" "}
          <Tex>{"-1"}</Tex> lies outside. The candidates are <Tex>{"f(0) = 0"}</Tex>, <Tex>{"f(1) = -2"}</Tex> and{" "}
          <Tex>{"f(3) = 18"}</Tex>: the greatest value, 18, is at an end, and the least, <Tex>{"-2"}</Tex>, at the
          critical point.
        </p>
      </Example>
      <Example name="A wave on an interval">
        <p>
          On <Tex>{"[0, 2\\pi]"}</Tex>, <Tex>{"f(x) = \\sin x + \\cos x"}</Tex> has{" "}
          <Tex>{"f'(x) = \\cos x - \\sin x"}</Tex>, which is 0 where <Tex>{"\\tan x = 1"}</Tex>. That equation has two
          solutions in the interval, <Tex>{"\\tfrac{\\pi}{4}"}</Tex> and <Tex>{"\\tfrac{5\\pi}{4}"}</Tex>, not only the
          one a calculator gives, and missing the second would miss the least value. The candidates are{" "}
          <Tex>{"f(0) = f(2\\pi) = 1"}</Tex>, <Tex>{"f\\left(\\tfrac{\\pi}{4}\\right) = \\sqrt{2}"}</Tex> and{" "}
          <Tex>{"f\\left(\\tfrac{5\\pi}{4}\\right) = -\\sqrt{2}"}</Tex>: the greatest and least values are{" "}
          <Tex>{"\\pm\\sqrt{2}"}</Tex>, the amplitude of the one wave{" "}
          <Tex>{"\\sqrt{2}\\sin\\left(x + \\tfrac{\\pi}{4}\\right)"}</Tex>.
        </p>
      </Example>
      <Gap>
        <p>
          On an open or unbounded interval there may be no greatest or least value at all, so look at what happens near
          the ends as well. <Tex>{"f(x) = xe^{-x}"}</Tex> on <Tex>{"[0, \\infty)"}</Tex> has{" "}
          <Tex>{"f'(x) = (1 - x)e^{-x}"}</Tex>, rising to 1 and falling after it, with <Tex>{"f(0) = 0"}</Tex> and{" "}
          <Tex>{"f(x) \\to 0"}</Tex> as <Tex>{"x \\to \\infty"}</Tex> by L&rsquo;Hôpital&rsquo;s rule. So its greatest
          value is <Tex>{"f(1) = \\frac{1}{e}"}</Tex>, and it has no least value on <Tex>{"(0, \\infty)"}</Tex>: it
          comes ever closer to 0 and never reaches it.
        </p>
      </Gap>
      <Slot id="ex-interval" />

      <h2 className="text-h4">The way a graph bends</h2>
      <Definition term="Convex and concave">
        <p>
          <Tex>{"f"}</Tex> is <em>convex</em> on an interval if every chord lies on or above the graph: for{" "}
          <Tex>{"x"}</Tex> and <Tex>{"y"}</Tex> in the interval and <Tex>{"0 \\le t \\le 1"}</Tex>,{" "}
          <Tex>{"f(tx + (1 - t)y) \\le t f(x) + (1 - t) f(y)"}</Tex>. Convex is also called <em>concave up</em>: the
          graph bends upwards, like a bowl. <Tex>{"f"}</Tex> is <em>concave</em>, or concave down, if <Tex>{"-f"}</Tex>{" "}
          is convex. A point where the graph changes from one to the other is a <em>point of inflection</em>.
        </p>
      </Definition>
      <Theorem name="Convexity from the second derivative">
        <p>
          If <Tex>{"f''(x) \\ge 0"}</Tex> for every <Tex>{"x"}</Tex> in an open interval, then on it the graph lies on
          or above each of its tangents, <Tex>{"f(x) \\ge f(a) + f'(a)(x - a)"}</Tex>, and <Tex>{"f"}</Tex> is convex.
        </p>
      </Theorem>
      <Proof>
        <p>
          Fix <Tex>{"a"}</Tex> and let <Tex>{"g(x) = f(x) - f(a) - f'(a)(x - a)"}</Tex>, the height of the graph above
          the tangent at <Tex>{"a"}</Tex>. Then <Tex>{"g'(x) = f'(x) - f'(a)"}</Tex>, and <Tex>{"f'"}</Tex> is
          increasing, since its own derivative <Tex>{"f''"}</Tex> is never negative. So <Tex>{"g' \\le 0"}</Tex> left of{" "}
          <Tex>{"a"}</Tex> and <Tex>{"g' \\ge 0"}</Tex> right of it: <Tex>{"g"}</Tex> falls to <Tex>{"a"}</Tex>, rises
          after it, and is least there, where <Tex>{"g(a) = 0"}</Tex>. So <Tex>{"g \\ge 0"}</Tex>. For the chords, take{" "}
          <Tex>{"a = tx + (1 - t)y"}</Tex>: the tangent there lies under both <Tex>{"f(x)"}</Tex> and{" "}
          <Tex>{"f(y)"}</Tex>, and the weighted sum of the two inequalities, <Tex>{"t"}</Tex> times the first and{" "}
          <Tex>{"1 - t"}</Tex> times the second, cancels the tangent&rsquo;s slope and leaves the definition.
        </p>
      </Proof>
      <Example name="A cubic's bend">
        <p>
          <Tex>{"f(x) = x^3 - 3x"}</Tex> has <Tex>{"f''(x) = 6x"}</Tex>: negative left of 0, so the graph bends down
          there and holds its maximum, and positive right of 0, where it bends up and holds its minimum. It changes sign
          at 0, a point of inflection, where the tangent crosses the curve.
        </p>
      </Example>
      <Interactive name="The shape of a graph">
        <p className="text-body text-ink-secondary">
          Choose a curve and slide the point along it. The readings give the sign of <Tex>{"f'"}</Tex>, rising or
          falling, and of <Tex>{"f''"}</Tex>, which way the curve bends; dots mark the critical points and rings the
          points of inflection. On <Tex>{"x^3"}</Tex>, watch the slope reach 0 and the curve keep climbing.
        </p>
        <CurveShape />
      </Interactive>
      <Gap>
        <p>
          <Tex>{"f''(c) = 0"}</Tex> does not make <Tex>{"c"}</Tex> a point of inflection: <Tex>{"x^4"}</Tex> has{" "}
          <Tex>{"f''(0) = 0"}</Tex> but bends upwards on both sides. The sign of <Tex>{"f''"}</Tex> has to change.
        </p>
      </Gap>
      <Principle name="One valley">
        <p>
          A convex function has no false bottoms. If <Tex>{"f''(x) > 0"}</Tex> everywhere, it has at most one critical
          point, and that point is its global minimum; the proof at the end of this lesson asks you to show why. The
          squared error of a line through the origin, <Tex>{"E(a) = \\sum (y_i - a x_i)^2"}</Tex> as a function of its
          slope <Tex>{"a"}</Tex>, has <Tex>{"E''(a) = 2 \\sum x_i^2 > 0"}</Tex> unless every <Tex>{"x_i"}</Tex> is 0,
          which is why least squares has one best answer. Not every sum of squares is convex: <Tex>{"(x^2 - 1)^2"}</Tex>{" "}
          has two valleys, and the loss of a neural network has a great many.
        </p>
      </Principle>
      <Check>
        <p>
          Where is <Tex>{"f(x) = xe^x"}</Tex> concave up, and where is its point of inflection?
        </p>
        <Answer>
          <p>
            <Tex>{"f'(x) = (x + 1)e^x"}</Tex> and <Tex>{"f''(x) = (x + 2)e^x"}</Tex>. As <Tex>{"e^x > 0"}</Tex>,{" "}
            <Tex>{"f''"}</Tex> has the sign of <Tex>{"x + 2"}</Tex>: concave up for <Tex>{"x > -2"}</Tex>, concave down
            for <Tex>{"x < -2"}</Tex>, and the point of inflection is at <Tex>{"x = -2"}</Tex>.
          </p>
        </Answer>
      </Check>
      <Slot id="cv-convex" />

      <h2 className="text-h4">Optimisation</h2>
      <Principle name="Model, then optimise">
        <p>
          A worded problem becomes a calculus problem in three steps. Name one quantity that you are free to choose.
          Write the thing to make best as a function of it alone, using the problem&rsquo;s other conditions to remove
          every other unknown, and say which values the quantity may take. Then find the critical points, compare them
          with the ends, and answer the question that was asked, which may be the best value or where it happens.
        </p>
      </Principle>
      <Example name="The largest product">
        <p>
          Two numbers add up to 10. How large can their product be? Write it as one function:{" "}
          <Tex>{"P(x) = x(10 - x) = 10x - x^2"}</Tex>. Then <Tex>{"P'(x) = 10 - 2x"}</Tex> is 0 at <Tex>{"x = 5"}</Tex>,
          and <Tex>{"P''(x) = -2 < 0"}</Tex> everywhere, so <Tex>{"P"}</Tex> is concave and 5 gives the global maximum,
          25.
        </p>
      </Example>
      <Example name="The nearest point">
        <p>
          Which point of the parabola <Tex>{"y = x^2"}</Tex> is nearest to <Tex>{"(0, 2)"}</Tex>? Minimise the squared
          distance, which is least exactly where the distance is:{" "}
          <Tex>{"D(x) = x^2 + (x^2 - 2)^2 = x^4 - 3x^2 + 4"}</Tex>. Then <Tex>{"D'(x) = 4x^3 - 6x = 2x(2x^2 - 3)"}</Tex>
          , which is 0 at 0 and at <Tex>{"\\pm\\sqrt{3/2}"}</Tex>. As <Tex>{"D(0) = 4"}</Tex> and{" "}
          <Tex>{"D(\\pm\\sqrt{3/2}) = \\frac{7}{4}"}</Tex>, the nearest points are{" "}
          <Tex>{"\\left(\\pm\\sqrt{3/2}, \\frac{3}{2}\\right)"}</Tex>, at distance <Tex>{"\\frac{\\sqrt{7}}{2}"}</Tex>;
          the vertex, which looks nearest, is not.
        </p>
      </Example>
      <Gap>
        <p>
          A critical point is only a candidate. The best value may sit at an end of the allowed range, a length may not
          be negative, and a number of items must be whole. Check the answer against the problem before giving it.
        </p>
      </Gap>
      <Check>
        <p>Of all rectangles whose diagonal is 10, which has the largest area, and what is it?</p>
        <Answer>
          <p>
            With sides <Tex>{"x"}</Tex> and <Tex>{"\\sqrt{100 - x^2}"}</Tex>, maximise the square of the area,{" "}
            <Tex>{"x^2(100 - x^2)"}</Tex>, a quadratic in <Tex>{"x^2"}</Tex> largest at <Tex>{"x^2 = 50"}</Tex>. Both
            sides are then <Tex>{"\\sqrt{50}"}</Tex>: the square, with area 50.
          </p>
        </Answer>
      </Check>
      <Slot id="op-optimise" />

      <h2 className="text-h4">Prove it</h2>
      <Slot id="ex-prove" />

      <Next>
        <NextLesson id="calc-approximation">
          The tangent line as the best straight-line estimate of a function near a point, how fast its error shrinks,
          and Newton&rsquo;s method, which follows tangents to the roots of an equation.
        </NextLesson>
        <p>
          <strong className="font-medium">Gradient descent.</strong> When <Tex>{"f'(x) = 0"}</Tex> cannot be solved,
          walk downhill instead, a step at a time; the lesson Gradient descent shows how, and convexity is what lets it
          find the one valley.
        </p>
        <p>
          <strong className="font-medium">Optimisation.</strong> A later module carries all of this to functions of many
          variables: gradients, constraints, and convex problems, whose every local minimum is global.
        </p>
      </Next>
    </>
  );
}

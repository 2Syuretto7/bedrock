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
import { DescentSteps } from "@/components/viz/lazy";

/** Single-variable calculus, lesson 4: maxima and minima, and gradient descent. */
export default function Body() {
  return (
    <>
      <p>
        Training a model means making one number small: its loss, which measures how wrong its predictions are. So the
        central question of machine learning is a calculus question: where is a function smallest? This lesson answers
        it twice: once exactly, among the points where the derivative is 0 and the ends of the interval, and once step
        by step, by walking downhill.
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
          Where <Tex>{"f' > 0"}</Tex> on an interval, <Tex>{"f"}</Tex> is increasing on it; where <Tex>{"f' < 0"}</Tex>,
          decreasing. So if <Tex>{"f'"}</Tex> changes from positive to negative at a critical point, it is a local
          maximum; from negative to positive, a local minimum; if it keeps its sign, neither. That is the{" "}
          <em>first derivative test</em>. The <em>second derivative test</em> is quicker when it works: at a point with{" "}
          <Tex>{"f'(c) = 0"}</Tex>, if <Tex>{"f''(c) > 0"}</Tex> the curve bends upwards and <Tex>{"c"}</Tex> is a local
          minimum, and if <Tex>{"f''(c) < 0"}</Tex> it bends downwards and <Tex>{"c"}</Tex> is a local maximum. If{" "}
          <Tex>{"f''(c) = 0"}</Tex>, the test says nothing.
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
          A function continuous on a closed interval <Tex>{"[a, b]"}</Tex> has a greatest and a least value there, the{" "}
          <em>extreme value theorem</em>, which analysis proves. Each is either at a critical point inside the interval
          or at an end. So list the critical points in <Tex>{"(a, b)"}</Tex>, work out <Tex>{"f"}</Tex> at each and at{" "}
          <Tex>{"a"}</Tex> and <Tex>{"b"}</Tex>, and take the largest and the smallest.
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
      <Slot id="ex-interval" />

      <Principle name="Convex functions">
        <p>
          If <Tex>{"f''(x) \\ge 0"}</Tex> for every <Tex>{"x"}</Tex>, <Tex>{"f"}</Tex> is <em>convex</em>: it bends
          upwards everywhere, and any point where <Tex>{"f'(x) = 0"}</Tex> is a global minimum; if{" "}
          <Tex>{"f''(x) > 0"}</Tex> everywhere, there is at most one such point. The squared error of a line through the
          origin, <Tex>{"E(a) = \\sum (y_i - a x_i)^2"}</Tex> as a function of its slope <Tex>{"a"}</Tex>, has{" "}
          <Tex>{"E''(a) = 2 \\sum x_i^2 > 0"}</Tex> unless every <Tex>{"x_i"}</Tex> is 0, which is why least squares has
          one best answer. Not every sum of squares is convex: <Tex>{"(x^2 - 1)^2"}</Tex> has two valleys. The loss of a
          neural network is not convex, and has many.
        </p>
      </Principle>
      <Example name="The largest product">
        <p>
          Two numbers add up to 10. How large can their product be? Write it as one function:{" "}
          <Tex>{"P(x) = x(10 - x) = 10x - x^2"}</Tex>. Then <Tex>{"P'(x) = 10 - 2x"}</Tex> is 0 at <Tex>{"x = 5"}</Tex>,
          and <Tex>{"P''(x) = -2 < 0"}</Tex> everywhere, so <Tex>{"-P"}</Tex> is convex and 5 gives the global maximum,
          25. Every such problem goes this way: name one quantity, write the thing to make best as a function of it, and
          find its critical points and ends.
        </p>
      </Example>
      <Slot id="ex-optimise" />

      <h2 className="text-h4">Gradient descent</h2>
      <p>
        Solving <Tex>{"f'(x) = 0"}</Tex> works when the equation can be solved. A model with a billion parameters has a
        billion such equations, tangled together, and nobody can solve them. Gradient descent does not try. It starts
        somewhere and walks downhill.
      </p>
      <Definition term="Gradient descent">
        <p>
          Choose a start <Tex>{"x_0"}</Tex> and a <em>learning rate</em> <Tex>{"\\eta > 0"}</Tex>, and repeat{" "}
          <Tex>{"x_{n+1} = x_n - \\eta f'(x_n)"}</Tex>. Where the slope is positive the step goes left, where it is
          negative it goes right, and the steeper the slope, the longer the step. Where <Tex>{"f'(x) = 0"}</Tex> it
          stops.
        </p>
      </Definition>
      <Principle name="Why each step goes downhill">
        <p>
          By linear approximation,{" "}
          <Tex>{"f(x - \\eta f'(x)) \\approx f(x) - \\eta f'(x) \\cdot f'(x) = f(x) - \\eta f'(x)^2"}</Tex>, which is
          less than <Tex>{"f(x)"}</Tex> whenever <Tex>{"f'(x) \\ne 0"}</Tex>. The approximation holds for short steps,
          so from any point where the slope is not 0, a small enough step goes downhill. One learning rate that lowers{" "}
          <Tex>{"f"}</Tex> at every step needs a bound on how fast the slope can change: if <Tex>{"|f''| \\le M"}</Tex>{" "}
          along the way, any <Tex>{"\\eta < \\frac{2}{M}"}</Tex> will do.
        </p>
      </Principle>
      <Example name="Down a parabola">
        <p>
          On <Tex>{"f(x) = (x - 3)^2"}</Tex>, with <Tex>{"f'(x) = 2(x - 3)"}</Tex> and <Tex>{"\\eta = 0.1"}</Tex>, from{" "}
          <Tex>{"x_0 = 0"}</Tex>: <Tex>{"x_1 = 0 - 0.1 \\times (-6) = 0.6"}</Tex>, then{" "}
          <Tex>{"x_2 = 0.6 - 0.1 \\times (-4.8) = 1.08"}</Tex>. The distance to the minimum goes 3, 2.4, 1.92: each step
          multiplies it by 0.8.
        </p>
      </Example>
      <Slot id="gd-step" />

      <Principle name="The learning rate">
        <p>
          On <Tex>{"f(x) = ax^2"}</Tex> with <Tex>{"a > 0"}</Tex>, <Tex>{"f'(x) = 2ax"}</Tex>, so a step gives{" "}
          <Tex>{"x_{n+1} = (1 - 2a\\eta) x_n"}</Tex> and <Tex>{"x_n = (1 - 2a\\eta)^n x_0"}</Tex>, a geometric sequence.
          It closes in on the minimum exactly when <Tex>{"|1 - 2a\\eta| < 1"}</Tex>, that is when{" "}
          <Tex>{"0 < \\eta < 1/a"}</Tex>. Below <Tex>{"1/(2a)"}</Tex> the steps creep in from one side; at{" "}
          <Tex>{"1/(2a)"}</Tex> one step lands on the minimum; above it they jump from side to side, closing in until{" "}
          <Tex>{"1/a"}</Tex>, and beyond that they run away. A steeper bowl, a larger <Tex>{"a"}</Tex>, needs a smaller
          rate. Near any minimum <Tex>{"c"}</Tex> with <Tex>{"f''(c) > 0"}</Tex>, <Tex>{"f"}</Tex> looks like such a
          bowl with <Tex>{"a = f''(c)/2"}</Tex>, so the same rule holds there: <Tex>{"\\eta < 2/f''(c)"}</Tex>.
        </p>
      </Principle>
      <Interactive name="Gradient descent on a curve">
        <p className="text-body text-ink-secondary">
          Pick a curve, a start and a learning rate, then step. The filled dot walks downhill and leaves a trail of
          hollow ones. On the bowl, try each rate in turn; on the curve with two valleys, try each start.
        </p>
        <DescentSteps />
      </Interactive>
      <Slot id="gd-rate" />

      <Gap>
        <p>
          Gradient descent finds a point where the slope is 0, not the lowest point. Started in the wrong valley it
          settles in a local minimum, started exactly on a maximum it never moves, and on a flat-bottomed minimum such
          as <Tex>{"x^4"}</Tex> its steps shrink with the slope and it crawls. Machine learning lives with all three,
          and much of the Optimisation module is about the remedies: random starts, momentum, and rates that change as
          training goes on.
        </p>
      </Gap>
      <TryIt id="gd-try-fit">
        <p>
          Run it. It fits a line through the origin, <Tex>{"y = wx"}</Tex>, to four points by gradient descent on the
          mean squared error. Watch <Tex>{"w"}</Tex> close in on 1.99, where the loss&rsquo;s derivative is 0, and the
          loss fall with it.
        </p>
      </TryIt>
      <Check>
        <p>
          What happens to gradient descent on <Tex>{"y = x^2"}</Tex> with a learning rate of exactly 1, from any start
          other than 0?
        </p>
        <Answer>
          <p>
            Each step multiplies <Tex>{"x"}</Tex> by <Tex>{"1 - 2 \\times 1 = -1"}</Tex>, so it swaps sides for ever:{" "}
            <Tex>{"x_0, -x_0, x_0, \\ldots"}</Tex>. It neither closes in nor runs away. This is the boundary case{" "}
            <Tex>{"\\eta = 1/a"}</Tex>.
          </p>
        </Answer>
      </Check>
      <Slot id="gd-local" />

      <h2 className="text-h4">Prove it</h2>
      <Slot id="gd-prove" />

      <Next>
        <NextLesson id="calc-integrals">
          The area under a curve, as the limit of sums of thin rectangles, and the fundamental theorem of calculus,
          which ties it back to derivatives.
        </NextLesson>
        <p>
          <strong className="font-medium">Gradients.</strong> With many inputs the slope becomes a vector of partial
          derivatives, the gradient, and gradient descent steps against it, moving every parameter of a network at once.
        </p>
        <p>
          <strong className="font-medium">Optimisation.</strong> A later module proves when gradient descent converges
          and how fast, and adds momentum, Adam and constraints.
        </p>
      </Next>
    </>
  );
}

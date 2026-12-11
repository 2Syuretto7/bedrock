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
import { DescentSteps } from "@/components/viz/lazy";

/** Single-variable calculus, lesson 10: gradient descent, its learning rate, and when it converges. */
export default function Body() {
  return (
    <>
      <p>
        Solving <Tex>{"f'(x) = 0"}</Tex> works when the equation can be solved. A model with a billion parameters has a
        billion such equations, tangled together, and nobody can solve them. Gradient descent does not try. It starts
        somewhere and walks downhill, using nothing but the slope where it stands. This lesson is about that walk: why
        it goes down, how long its steps may be, and where it stops.
      </p>

      <h2 className="text-h4">Walking downhill</h2>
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
          so from any point where the slope is not 0, a small enough step goes downhill.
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
      <Example name="Fitting a line">
        <p>
          A model predicts <Tex>{"y = wx"}</Tex>, and its loss on data <Tex>{"(x_i, y_i)"}</Tex> is the mean squared
          error <Tex>{"L(w) = \\frac{1}{n} \\sum (w x_i - y_i)^2"}</Tex>. By the chain rule{" "}
          <Tex>{"L'(w) = \\frac{1}{n} \\sum 2 x_i (w x_i - y_i)"}</Tex>, and each step moves <Tex>{"w"}</Tex> against
          it. Here the equation <Tex>{"L'(w) = 0"}</Tex> could be solved; for a network it cannot, and the same steps
          still work.
        </p>
      </Example>
      <TryIt id="gd-try-fit">
        <p>
          Run it. It fits a line through the origin, <Tex>{"y = wx"}</Tex>, to four points by gradient descent on the
          mean squared error. Watch <Tex>{"w"}</Tex> close in on 1.99, where the loss&rsquo;s derivative is 0, and the
          loss fall with it.
        </p>
      </TryIt>
      <Slot id="gd-step" />

      <h2 className="text-h4">How long a step may be</h2>
      <Principle name="The learning rate">
        <p>
          On <Tex>{"f(x) = ax^2"}</Tex> with <Tex>{"a > 0"}</Tex>, <Tex>{"f'(x) = 2ax"}</Tex>, so a step gives{" "}
          <Tex>{"x_{n+1} = (1 - 2a\\eta) x_n"}</Tex> and <Tex>{"x_n = (1 - 2a\\eta)^n x_0"}</Tex>, a geometric sequence.
          It closes in on the minimum exactly when <Tex>{"|1 - 2a\\eta| < 1"}</Tex>, that is when{" "}
          <Tex>{"0 < \\eta < 1/a"}</Tex>. Below <Tex>{"1/(2a)"}</Tex> the steps creep in from one side; at{" "}
          <Tex>{"1/(2a)"}</Tex> one step lands on the minimum; above it they jump from side to side, closing in until{" "}
          <Tex>{"1/a"}</Tex>, and beyond that they run away. A steeper bowl, a larger <Tex>{"a"}</Tex>, needs a smaller
          rate. Near any minimum <Tex>{"c"}</Tex> with <Tex>{"f''(c) > 0"}</Tex>, the Taylor polynomial of degree 2 says{" "}
          <Tex>{"f"}</Tex> looks like such a bowl with <Tex>{"a = f''(c)/2"}</Tex>, so the same rule holds there:{" "}
          <Tex>{"\\eta < 2/f''(c)"}</Tex>.
        </p>
      </Principle>
      <Theorem name="A rate that always goes downhill">
        <p>
          If <Tex>{"|f''(x)| \\le M"}</Tex> for every <Tex>{"x"}</Tex> and <Tex>{"0 < \\eta < \\frac{2}{M}"}</Tex>, then
          each step of gradient descent lowers <Tex>{"f"}</Tex> unless <Tex>{"f'(x) = 0"}</Tex>: with{" "}
          <Tex>{"g = f'(x)"}</Tex>,{" "}
          <Tex>{"f(x - \\eta g) \\le f(x) - \\eta g^2 \\left(1 - \\frac{M\\eta}{2}\\right)"}</Tex>.
        </p>
      </Theorem>
      <Proof>
        <p>
          By Taylor&rsquo;s theorem with <Tex>{"n = 1"}</Tex>, about <Tex>{"x"}</Tex> and with step{" "}
          <Tex>{"-\\eta g"}</Tex>,{" "}
          <Tex>{"f(x - \\eta g) = f(x) - \\eta g \\cdot g + \\frac{f''(c)}{2} \\eta^2 g^2"}</Tex> for some{" "}
          <Tex>{"c"}</Tex>. As <Tex>{"f''(c) \\le M"}</Tex>, the last term is at most{" "}
          <Tex>{"\\frac{M}{2} \\eta^2 g^2"}</Tex>, which gives the inequality. When <Tex>{"g \\ne 0"}</Tex> and{" "}
          <Tex>{"\\eta < \\frac{2}{M}"}</Tex>, the amount taken off, <Tex>{"\\eta g^2 (1 - \\frac{M\\eta}{2})"}</Tex>,
          is positive.
        </p>
      </Proof>
      <Interactive name="Gradient descent on a curve">
        <p className="text-body text-ink-secondary">
          Pick a curve, a start and a learning rate, then step. The filled dot walks downhill and leaves a trail of
          hollow ones. On the bowl, try each rate in turn; on the curve with two valleys, try each start.
        </p>
        <DescentSteps />
      </Interactive>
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
      <Slot id="gd-rate" />

      <Gap>
        <p>
          Gradient descent finds a point where the slope is 0, not the lowest point. Started in the wrong valley it
          settles in a local minimum, started exactly on a maximum it never moves, and on a flat-bottomed minimum such
          as <Tex>{"x^4"}</Tex> its steps shrink with the slope and it crawls. Machine learning lives with all three,
          and much of the Optimisation module is about the remedies: random starts, momentum, and rates that change as
          training goes on. On a convex function the first two cannot happen: its only critical point is the global
          minimum.
        </p>
      </Gap>
      <Slot id="gd-local" />

      <h2 className="text-h4">Prove it</h2>
      <Slot id="gd-prove" />

      <Next>
        <NextLesson id="calc-integrals">
          The other half of calculus: the area under a curve, as the limit of sums of thin rectangles, its rules, and
          how a computer works it out when no formula will.
        </NextLesson>
        <p>
          <strong className="font-medium">Gradients.</strong> With many inputs the slope becomes a vector of partial
          derivatives, the gradient, and gradient descent steps against it, moving every parameter of a network at once.
        </p>
        <p>
          <strong className="font-medium">Optimisation.</strong> A later module proves how fast gradient descent
          converges on convex functions, and adds momentum, Adam and constraints.
        </p>
      </Next>
    </>
  );
}

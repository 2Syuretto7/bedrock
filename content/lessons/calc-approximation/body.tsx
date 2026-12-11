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
import { Code } from "@/components/lesson/code-block";
import { Tex } from "@/components/maths/tex";
import { NewtonSteps } from "@/components/viz/lazy";

/** Single-variable calculus, lesson 8: linear approximation, its error, and Newton's method. */
export default function Body() {
  return (
    <>
      <p>
        A tangent line is the simplest function that agrees with a curve at a point, in value and in slope. Near the
        point it is also a good estimate of the curve, and this lesson puts that to work twice: to estimate values and
        to see what limits a derivative worked out in floating point, and to solve equations by following tangents down
        to the axis.
      </p>

      <h2 className="text-h4">The tangent as an estimate</h2>
      <Principle name="Linear approximation">
        <p>
          Near <Tex>{"a"}</Tex>, a function with a derivative is close to its tangent:{" "}
          <Tex>{"f(a + h) \\approx f(a) + f'(a) \\, h"}</Tex>. The error, divided by <Tex>{"h"}</Tex>, closes in on 0 as{" "}
          <Tex>{"h"}</Tex> does, which is exactly what having a derivative means. No other straight line through{" "}
          <Tex>{"(a, f(a))"}</Tex> does as well: a line of any other slope <Tex>{"m"}</Tex> is out by about{" "}
          <Tex>{"(f'(a) - m) h"}</Tex>, which shrinks only as fast as <Tex>{"h"}</Tex>.
        </p>
      </Principle>
      <Theorem name="The tangent's error">
        <p>
          If <Tex>{"|f''(x)| \\le M"}</Tex> for every <Tex>{"x"}</Tex> between <Tex>{"a"}</Tex> and <Tex>{"a + h"}</Tex>
          , then <Tex>{"|f(a + h) - f(a) - f'(a) h| \\le M h^2"}</Tex>.
        </p>
      </Theorem>
      <Proof>
        <p>
          By the mean value theorem, <Tex>{"f(a + h) - f(a) = f'(c) \\, h"}</Tex> for some <Tex>{"c"}</Tex> between{" "}
          <Tex>{"a"}</Tex> and <Tex>{"a + h"}</Tex>, so the error is <Tex>{"(f'(c) - f'(a)) \\, h"}</Tex>. By the mean
          value theorem again, now for <Tex>{"f'"}</Tex>, <Tex>{"f'(c) - f'(a) = f''(d)(c - a)"}</Tex> for some{" "}
          <Tex>{"d"}</Tex> between them, and <Tex>{"|c - a| \\le |h|"}</Tex>. So the error is at most{" "}
          <Tex>{"M |h| \\cdot |h| = M h^2"}</Tex>.
        </p>
      </Proof>
      <p>
        So halving the step at least quarters the bound. The lesson on Taylor polynomials sharpens it to{" "}
        <Tex>{"\\frac{1}{2} M h^2"}</Tex>, and shows the error is in fact close to{" "}
        <Tex>{"\\frac{1}{2} f''(a) \\, h^2"}</Tex>.
      </p>
      <Example name="A square root by hand">
        <p>
          For <Tex>{"f(x) = \\sqrt{x}"}</Tex> at 4, <Tex>{"f(4) = 2"}</Tex> and{" "}
          <Tex>{"f'(4) = \\frac{1}{2\\sqrt{4}} = \\frac{1}{4}"}</Tex>, so{" "}
          <Tex>{"\\sqrt{4.1} \\approx 2 + \\frac{0.1}{4} = 2.025"}</Tex>. The true value is 2.02485…, and the error,
          about 0.00015, is close to <Tex>{"\\frac{1}{2} |f''(4)| (0.1)^2 \\approx 0.00016"}</Tex>, with{" "}
          <Tex>{"f''(4) = -\\frac{1}{32}"}</Tex>.
        </p>
      </Example>
      <Gap>
        <p>
          Which way the estimate is out depends on how the graph bends. <Tex>{"\\sqrt{x}"}</Tex> is concave, so its
          graph lies below its tangents and every tangent estimate of a square root is too large; for a convex function
          such as <Tex>{"e^x"}</Tex> every tangent estimate is too small.
        </p>
      </Gap>
      <Slot id="la-estimate" />

      <Example name="Derivatives in floating point">
        <p>
          A program can estimate <Tex>{"f'(a)"}</Tex> by <Tex>{"\\frac{f(a + h) - f(a)}{h}"}</Tex> with a small{" "}
          <Tex>{"h"}</Tex>, and two errors pull against each other. The tangent&rsquo;s error is about{" "}
          <Tex>{"\\frac{1}{2} |f''(a)| \\, h"}</Tex>, which wants <Tex>{"h"}</Tex> small. But <Tex>{"f(a + h)"}</Tex>{" "}
          and <Tex>{"f(a)"}</Tex> each carry a rounding error of about <Tex>{"2^{-52} |f(a)|"}</Tex>, and dividing their
          difference by <Tex>{"h"}</Tex> magnifies it to about <Tex>{"2^{-52} |f(a)| / h"}</Tex>, which wants{" "}
          <Tex>{"h"}</Tex> large. The total is least near <Tex>{"h = \\sqrt{2^{-52}} \\approx 10^{-8}"}</Tex>, about
          where the table of slopes in Rules for derivatives was most accurate. This is why machine learning works its
          derivatives out exactly, by the chain rule, rather than by nudging each input.
        </p>
      </Example>
      <Slot id="la-float" />

      <h2 className="text-h4">Newton&rsquo;s method</h2>
      <Definition term="Newton's method">
        <p>
          To solve <Tex>{"f(x) = 0"}</Tex>, start from a guess <Tex>{"x_0"}</Tex>, replace <Tex>{"f"}</Tex> by its
          tangent there, and solve the tangent instead: it meets the axis at{" "}
          <Tex>{"x_1 = x_0 - \\frac{f(x_0)}{f'(x_0)}"}</Tex>. Repeat:{" "}
          <Tex>{"x_{n+1} = x_n - \\frac{f(x_n)}{f'(x_n)}"}</Tex>.
        </p>
      </Definition>
      <Interactive name="Newton's method, step by step">
        <p className="text-body text-ink-secondary">
          Choose a function and a first guess, then step. The dashed tangent at each guess meets the axis at the next
          one, and the table shows how far each guess is from the root. Watch the distance once it is small, and try the
          last function from 0.
        </p>
        <NewtonSteps />
      </Interactive>
      <Principle name="How fast it closes in">
        <p>
          Near a root <Tex>{"r"}</Tex> where <Tex>{"f'(r) \\ne 0"}</Tex> and <Tex>{"f''"}</Tex> exists, the error after
          a step is about <Tex>{"\\left|\\frac{f''(r)}{2f'(r)}\\right|"}</Tex> times the square of the error before it.
          When that factor is about 1, each step roughly squares the error: if <Tex>{"x_n"}</Tex> is{" "}
          <Tex>{"10^{-3}"}</Tex> from the root, <Tex>{"x_{n+1}"}</Tex> is about <Tex>{"10^{-6}"}</Tex> from it, and{" "}
          <Tex>{"x_{n+2}"}</Tex> about <Tex>{"10^{-12}"}</Tex>. The number of correct digits roughly doubles at each
          step; a factor of 10, or of a tenth, moves the count by about one digit a step. Bisection gains one binary
          digit per step, so it needs about 50 steps for the sixteen digits a float holds; Newton&rsquo;s method from a
          good start needs five or six.
        </p>
      </Principle>
      <Gap>
        <p>
          Newton&rsquo;s method can fail. Where <Tex>{"f'(x_n) = 0"}</Tex> the tangent is flat and never meets the axis.
          From a poor start the tangent can throw the next guess far away, or into a cycle, as{" "}
          <Tex>{"x^3 - 2x + 2"}</Tex> does from 0. At a root where <Tex>{"f'"}</Tex> is 0 too, a double root, the
          squaring is lost and each step only cuts the error by a fixed fraction. Bisection is slow but sure; a careful
          root finder starts with bisection and switches to Newton&rsquo;s steps once it is close.
        </p>
      </Gap>
      <TryIt id="cr-try-newton">
        <p>
          Run it. It takes Newton&rsquo;s steps for <Tex>{"x^2 - 2"}</Tex> with 60 digits instead of a float&rsquo;s 16,
          and prints each guess under the true <Tex>{"\\sqrt{2}"}</Tex>. Count the digits that agree at each step.
        </p>
      </TryIt>
      <Check>
        <p>
          Write Newton&rsquo;s step for <Tex>{"f(x) = x^2 - a"}</Tex> as simply as you can, as the average of two
          numbers.
        </p>
        <Answer>
          <p>
            <Tex>{"x - \\frac{x^2 - a}{2x} = \\frac{x^2 + a}{2x} = \\frac{1}{2}\\left(x + \\frac{a}{x}\\right)"}</Tex>:
            average the guess with <Tex>{"a"}</Tex> divided by the guess. If <Tex>{"x"}</Tex> is too large,{" "}
            <Code>a / x</Code> is too small, and their average is closer. It is the Babylonian method for square roots,
            three thousand years older than Newton.
          </p>
        </Answer>
      </Check>
      <p>
        Newton&rsquo;s method also finds minima: a minimum of a smooth function is a root of its derivative, so steps{" "}
        <Tex>{"x - \\frac{f'(x)}{f''(x)}"}</Tex> head for a critical point, using the curvature to choose the length of
        each step.
      </p>
      <Slot id="la-newton" />

      <h2 className="text-h4">Prove it</h2>
      <Slot id="la-prove" />

      <Next>
        <NextLesson id="calc-taylor">
          Better than a tangent: polynomials that match a function&rsquo;s value and its first several derivatives at a
          point, and Taylor&rsquo;s theorem, which bounds exactly how far they can be out.
        </NextLesson>
        <p>
          <strong className="font-medium">Gradient descent.</strong> Newton&rsquo;s step for a minimum needs{" "}
          <Tex>{"f''"}</Tex>, which a model with a billion parameters cannot afford; gradient descent keeps only the
          slope and takes a step of set length down it.
        </p>
        <p>
          <strong className="font-medium">Numerical methods.</strong> Root finders, ordinary differential equation
          solvers and optimisers are all built from tangent lines and their errors, and so is the analysis of how fast
          they converge.
        </p>
      </Next>
    </>
  );
}

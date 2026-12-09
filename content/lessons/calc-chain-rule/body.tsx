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
import { Code } from "@/components/lesson/code-block";
import { TryIt } from "@/components/lesson/code-question";
import { Slot } from "@/components/lesson/slot";
import { Tex } from "@/components/maths/tex";
import { NewtonSteps } from "@/components/viz/lazy";

/** Single-variable calculus, lesson 3: the chain rule, linear approximation and Newton's method. */
export default function Body() {
  return (
    <>
      <p>
        Most functions worth differentiating are built by feeding one function into another: <Tex>{"\\sin(x^2)"}</Tex>,{" "}
        <Tex>{"e^{-x^2}"}</Tex>, <Tex>{"(3x + 1)^{10}"}</Tex>, or a neural network, which is hundreds of simple
        functions applied one after another. The chain rule says how fast such a chain changes, and training a network
        is the chain rule applied to every one of its weights.
      </p>

      <h2 className="text-h4">Functions of functions</h2>
      <p>
        If <Tex>{"u = g(x)"}</Tex> changes 3 times as fast as <Tex>{"x"}</Tex> near some point, and{" "}
        <Tex>{"y = f(u)"}</Tex> changes 5 times as fast as <Tex>{"u"}</Tex> near the matching point, then a small nudge
        to <Tex>{"x"}</Tex> is tripled in <Tex>{"u"}</Tex> and then multiplied by five in <Tex>{"y"}</Tex>:{" "}
        <Tex>{"y"}</Tex> changes 15 times as fast as <Tex>{"x"}</Tex>. Rates along a chain multiply.
      </p>
      <Theorem name="The chain rule">
        <p>
          If <Tex>{"g"}</Tex> has a derivative at <Tex>{"x"}</Tex> and <Tex>{"f"}</Tex> has one at <Tex>{"g(x)"}</Tex>,
          then <Tex>{"(f \\circ g)'(x) = f'(g(x)) \\, g'(x)"}</Tex>. With <Tex>{"u = g(x)"}</Tex> and{" "}
          <Tex>{"y = f(u)"}</Tex>, it reads <Tex>{"\\frac{dy}{dx} = \\frac{dy}{du} \\cdot \\frac{du}{dx}"}</Tex>.
        </p>
      </Theorem>
      <Proof>
        <p>
          Write <Tex>{"u = g(x)"}</Tex>, and let <Tex>{"\\varphi(k) = \\frac{f(u + k) - f(u)}{k}"}</Tex> for{" "}
          <Tex>{"k \\ne 0"}</Tex> and <Tex>{"\\varphi(0) = f'(u)"}</Tex>. Then <Tex>{"\\varphi(k) \\to f'(u)"}</Tex> as{" "}
          <Tex>{"k \\to 0"}</Tex>, and <Tex>{"f(u + k) - f(u) = \\varphi(k) \\, k"}</Tex> for every <Tex>{"k"}</Tex>,
          zero included. Put <Tex>{"k = g(x + h) - g(x)"}</Tex>: then{" "}
          <Tex>{"\\frac{f(g(x + h)) - f(g(x))}{h} = \\varphi(k) \\cdot \\frac{g(x + h) - g(x)}{h}"}</Tex>. As{" "}
          <Tex>{"h \\to 0"}</Tex>, <Tex>{"k \\to 0"}</Tex> because <Tex>{"g"}</Tex> is continuous, so the first factor
          closes in on <Tex>{"f'(g(x))"}</Tex> and the second on <Tex>{"g'(x)"}</Tex>. Defining{" "}
          <Tex>{"\\varphi(0)"}</Tex> is what lets the proof through when <Tex>{"g(x + h) = g(x)"}</Tex>, where the
          quotient for <Tex>{"f"}</Tex> would divide by 0.
        </p>
      </Proof>
      <Example name="Three chains">
        <p>
          <Tex>{"\\frac{d}{dx} \\sin(x^2) = \\cos(x^2) \\cdot 2x"}</Tex>: the outer derivative, <Tex>{"\\cos"}</Tex>,
          taken at the inner value <Tex>{"x^2"}</Tex>, times the inner derivative. Likewise{" "}
          <Tex>{"\\frac{d}{dx} (3x + 1)^{10} = 10 (3x + 1)^9 \\cdot 3"}</Tex>, and{" "}
          <Tex>{"\\frac{d}{dx} e^{kx} = k e^{kx}"}</Tex> for any constant <Tex>{"k"}</Tex>, which is why exponential
          growth at rate <Tex>{"k"}</Tex> is written <Tex>{"e^{kt}"}</Tex>. A longer chain multiplies more factors:{" "}
          <Tex>{"\\frac{d}{dx} e^{\\sin(x^2)} = e^{\\sin(x^2)} \\cos(x^2) \\cdot 2x"}</Tex>.
        </p>
      </Example>
      <Gap>
        <p>
          The usual slip is to stop at the outer derivative: <Tex>{"\\frac{d}{dx} \\sin(2x)"}</Tex> is{" "}
          <Tex>{"2\\cos(2x)"}</Tex>, not <Tex>{"\\cos(2x)"}</Tex>. The other is to take the outer derivative at{" "}
          <Tex>{"x"}</Tex> instead of at the inner value: the derivative of <Tex>{"(x^2 + 1)^3"}</Tex> is{" "}
          <Tex>{"3(x^2 + 1)^2 \\cdot 2x"}</Tex>, never <Tex>{"3x^2 \\cdot 2x"}</Tex>.
        </p>
      </Gap>
      <Slot id="cr-chain" />

      <Example name="The derivative of ln x">
        <p>
          For <Tex>{"x > 0"}</Tex>, <Tex>{"e^{\\ln x} = x"}</Tex>. Take as given that <Tex>{"\\ln x"}</Tex> has a
          derivative, as the inverse of <Tex>{"e^x"}</Tex>, whose slope is never 0. Both sides are functions of{" "}
          <Tex>{"x"}</Tex>, so they have the same derivative. By the chain rule the left side&rsquo;s is{" "}
          <Tex>{"e^{\\ln x} \\cdot (\\ln x)'"}</Tex>, which is <Tex>{"x \\cdot (\\ln x)'"}</Tex>, and the right
          side&rsquo;s is 1. So <Tex>{"(\\ln x)' = \\frac{1}{x}"}</Tex>. The same trick, writing a power as a power of{" "}
          <Tex>{"e"}</Tex>, gives the derivatives of <Tex>{"2^x"}</Tex> and of <Tex>{"x^r"}</Tex> for any real{" "}
          <Tex>{"r"}</Tex>: the proof at the end of this lesson asks for both.
        </p>
      </Example>
      <Check>
        <p>
          A sine that takes degrees is <Tex>{"s(x) = \\sin\\left(\\frac{\\pi x}{180}\\right)"}</Tex>: its{" "}
          <Tex>{"x"}</Tex> is an angle in degrees, and <Tex>{"\\frac{\\pi x}{180}"}</Tex> is the same angle in radians.
          What is <Tex>{"s'(x)"}</Tex>, and what factor would every derivative of sine and cosine carry if angles were
          measured in degrees?
        </p>
        <Answer>
          <p>
            By the chain rule, <Tex>{"s'(x) = \\frac{\\pi}{180} \\cos\\left(\\frac{\\pi x}{180}\\right)"}</Tex>. In
            degrees every derivative of sine or cosine carries the factor <Tex>{"\\frac{\\pi}{180}"}</Tex>; in radians
            the factor is 1, so the rules stay clean, which is why calculus measures angles in radians.
          </p>
        </Answer>
      </Check>
      <Slot id="cr-inverse" />

      <h2 className="text-h4">The tangent as an estimate</h2>
      <Principle name="Linear approximation">
        <p>
          Near <Tex>{"a"}</Tex>, a function with a derivative is close to its tangent:{" "}
          <Tex>{"f(a + h) \\approx f(a) + f'(a) \\, h"}</Tex>. The error, divided by <Tex>{"h"}</Tex>, closes in on 0 as{" "}
          <Tex>{"h"}</Tex> does, which is exactly what having a derivative means; when <Tex>{"f'"}</Tex> has a
          derivative of its own, <Tex>{"f''"}</Tex>, the error is about <Tex>{"\\frac{1}{2} f''(a) \\, h^2"}</Tex>, so
          halving <Tex>{"h"}</Tex> quarters it.
        </p>
      </Principle>
      <Example name="A square root by hand">
        <p>
          For <Tex>{"f(x) = \\sqrt{x}"}</Tex> at 4, <Tex>{"f(4) = 2"}</Tex> and{" "}
          <Tex>{"f'(4) = \\frac{1}{2\\sqrt{4}} = \\frac{1}{4}"}</Tex>, so{" "}
          <Tex>{"\\sqrt{4.1} \\approx 2 + \\frac{0.1}{4} = 2.025"}</Tex>. The true value is 2.02485…, and the error,
          about 0.00015, is close to <Tex>{"\\frac{1}{2} |f''(4)| (0.1)^2 \\approx 0.00016"}</Tex>, with{" "}
          <Tex>{"f''(4) = -\\frac{1}{32}"}</Tex>.
        </p>
      </Example>
      <Slot id="la-estimate" />

      <Example name="Derivatives in floating point">
        <p>
          A program can estimate <Tex>{"f'(a)"}</Tex> by <Tex>{"\\frac{f(a + h) - f(a)}{h}"}</Tex> with a small{" "}
          <Tex>{"h"}</Tex>, and two errors pull against each other. The tangent&rsquo;s error is about{" "}
          <Tex>{"\\frac{1}{2} |f''(a)| \\, h"}</Tex>, which wants <Tex>{"h"}</Tex> small. But <Tex>{"f(a + h)"}</Tex>{" "}
          and <Tex>{"f(a)"}</Tex> each carry a rounding error of about <Tex>{"2^{-52} |f(a)|"}</Tex>, and dividing their
          difference by <Tex>{"h"}</Tex> magnifies it to about <Tex>{"2^{-52} |f(a)| / h"}</Tex>, which wants{" "}
          <Tex>{"h"}</Tex> large. The total is least near <Tex>{"h = \\sqrt{2^{-52}} \\approx 10^{-8}"}</Tex>, about
          where the last lesson&rsquo;s table of slopes was most accurate. This is why machine learning works its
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
          <Tex>{"x^3 - 2x + 2"}</Tex> does from 0. Bisection is slow but sure; a careful root finder starts with
          bisection and switches to Newton&rsquo;s steps once it is close.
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
      <Slot id="la-newton" />

      <h2 className="text-h4">Prove it</h2>
      <Slot id="cr-prove" />

      <Next>
        <NextLesson id="calc-extrema">
          Where a function is largest or smallest, away from the ends of its domain, its derivative is 0, and gradient
          descent, which follows the slope downhill, finds those places when no formula can.
        </NextLesson>
        <p>
          <strong className="font-medium">Backpropagation.</strong> A network&rsquo;s loss is a long chain of functions
          of its weights; the chain rule, applied from the loss backwards, gives the derivative for every weight at
          once.
        </p>
        <p>
          <strong className="font-medium">Integrals.</strong> The chain rule run backwards is substitution, one of the
          main ways of finding areas under curves.
        </p>
      </Next>
    </>
  );
}

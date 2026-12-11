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
import { TaylorPlot } from "@/components/viz/lazy";

/** Single-variable calculus, lesson 9: Taylor polynomials and Taylor's theorem. */
export default function Body() {
  return (
    <>
      <p>
        The tangent matches a function at a point in two ways, its value and its slope, and its error shrinks like the
        square of the step. Match the second derivative as well and the error shrinks like the cube; match more, and
        more. This is how a computer works out <Tex>{"e^x"}</Tex> and <Tex>{"\\sin x"}</Tex>: with a polynomial, a sum
        of products it can do in hardware, chosen to agree with the function to the last digit a float holds.
      </p>

      <h2 className="text-h4">Matching derivatives</h2>
      <Definition term="Taylor polynomial">
        <p>
          If <Tex>{"f"}</Tex> has <Tex>{"n"}</Tex> derivatives at <Tex>{"a"}</Tex>, its Taylor polynomial of degree{" "}
          <Tex>{"n"}</Tex> about <Tex>{"a"}</Tex> is{" "}
          <Tex>
            {
              "T_n(x) = \\sum_{k=0}^{n} \\frac{f^{(k)}(a)}{k!} (x - a)^k = f(a) + f'(a)(x - a) + \\frac{f''(a)}{2}(x - a)^2 + \\cdots"
            }
          </Tex>
          , where <Tex>{"f^{(k)}"}</Tex> is the <Tex>{"k"}</Tex>th derivative and <Tex>{"f^{(0)} = f"}</Tex>. About{" "}
          <Tex>{"a = 0"}</Tex> it is also called a Maclaurin polynomial.
        </p>
      </Definition>
      <Principle name="Why the factorials">
        <p>
          Differentiating <Tex>{"(x - a)^k"}</Tex> <Tex>{"k"}</Tex> times leaves the constant <Tex>{"k!"}</Tex>, and
          differentiating it any other number of times leaves something that is 0 at <Tex>{"a"}</Tex>. So the{" "}
          <Tex>{"k"}</Tex>th derivative of <Tex>{"T_n"}</Tex> at <Tex>{"a"}</Tex> is{" "}
          <Tex>{"\\frac{f^{(k)}(a)}{k!} \\cdot k! = f^{(k)}(a)"}</Tex>, for every <Tex>{"k \\le n"}</Tex>:{" "}
          <Tex>{"T_n"}</Tex> is the one polynomial of degree <Tex>{"n"}</Tex> whose value and first <Tex>{"n"}</Tex>{" "}
          derivatives at <Tex>{"a"}</Tex> are the function&rsquo;s. Read backwards, the coefficient of{" "}
          <Tex>{"(x - a)^k"}</Tex> times <Tex>{"k!"}</Tex> is <Tex>{"f^{(k)}(a)"}</Tex>.
        </p>
      </Principle>
      <Example name="Four to know">
        <p>
          Every derivative of <Tex>{"e^x"}</Tex> is <Tex>{"e^x"}</Tex>, which is 1 at 0:{" "}
          <Tex>{"e^x \\approx 1 + x + \\frac{x^2}{2!} + \\frac{x^3}{3!} + \\cdots + \\frac{x^n}{n!}"}</Tex>. The
          derivatives of <Tex>{"\\sin"}</Tex> run <Tex>{"\\cos, -\\sin, -\\cos, \\sin"}</Tex> and round again, which at
          0 are <Tex>{"1, 0, -1, 0"}</Tex>, so only odd powers appear, with alternating signs:{" "}
          <Tex>{"\\sin x \\approx x - \\frac{x^3}{3!} + \\frac{x^5}{5!}"}</Tex>, and in the same way{" "}
          <Tex>{"\\cos x \\approx 1 - \\frac{x^2}{2!} + \\frac{x^4}{4!}"}</Tex>. For <Tex>{"\\ln(1 + x)"}</Tex> the{" "}
          <Tex>{"k"}</Tex>th derivative is <Tex>{"(-1)^{k+1} \\frac{(k-1)!}{(1 + x)^k}"}</Tex>, so the coefficient is{" "}
          <Tex>{"\\frac{(-1)^{k+1}}{k}"}</Tex>: <Tex>{"\\ln(1 + x) \\approx x - \\frac{x^2}{2} + \\frac{x^3}{3}"}</Tex>.
        </p>
      </Example>
      <Interactive name="Taylor polynomials closing in">
        <p className="text-body text-ink-secondary">
          Choose a function, a degree and a point. The dashed polynomial hugs the solid curve near 0 and peels away
          further out; the readout gives both values and the error at the point. Raise the degree for{" "}
          <Tex>{"\\ln(1 + x)"}</Tex> at 1.5, and see the error grow.
        </p>
        <TaylorPlot />
      </Interactive>
      <Gap>
        <p>
          A Taylor polynomial is local. Near <Tex>{"a"}</Tex> each extra degree helps; far from it, it may not. For{" "}
          <Tex>{"\\ln(1 + x)"}</Tex> and <Tex>{"\\frac{1}{1 - x}"}</Tex>, more terms make things worse once{" "}
          <Tex>{"|x| > 1"}</Tex>, however many are taken: the polynomials are built from what the function does at 0,
          and cannot see the trouble at <Tex>{"-1"}</Tex> or 1.
        </p>
      </Gap>
      <Check>
        <p>
          Find the Taylor polynomial of degree 4 about 0 of <Tex>{"\\cosh x = \\frac{e^x + e^{-x}}{2}"}</Tex>.
        </p>
        <Answer>
          <p>
            Average the polynomials of <Tex>{"e^x"}</Tex> and <Tex>{"e^{-x}"}</Tex>: the odd powers cancel and the even
            ones stay, giving <Tex>{"1 + \\frac{x^2}{2} + \\frac{x^4}{24}"}</Tex>. It is the polynomial of{" "}
            <Tex>{"\\cos x"}</Tex> with every sign made positive.
          </p>
        </Answer>
      </Check>
      <Slot id="tp-taylor" />

      <h2 className="text-h4">How far out it can be</h2>
      <Theorem name="Taylor's theorem">
        <p>
          If <Tex>{"f"}</Tex> has <Tex>{"n + 1"}</Tex> derivatives at every point between <Tex>{"a"}</Tex> and{" "}
          <Tex>{"x"}</Tex>, and <Tex>{"f^{(n)}"}</Tex> is continuous at the ends, then{" "}
          <Tex>{"f(x) = T_n(x) + \\frac{f^{(n+1)}(c)}{(n + 1)!} (x - a)^{n+1}"}</Tex> for some <Tex>{"c"}</Tex> between{" "}
          <Tex>{"a"}</Tex> and <Tex>{"x"}</Tex>. The last term is the <em>remainder</em>.
        </p>
      </Theorem>
      <Proof>
        <p>
          Fix <Tex>{"x \\ne a"}</Tex>, and for <Tex>{"t"}</Tex> between them let{" "}
          <Tex>
            {"g(t) = f(x) - \\sum_{k=0}^{n} \\frac{f^{(k)}(t)}{k!} (x - t)^k - K \\frac{(x - t)^{n+1}}{(n + 1)!}"}
          </Tex>
          , with the constant <Tex>{"K"}</Tex> chosen to make <Tex>{"g(a) = 0"}</Tex>. Also <Tex>{"g(x) = 0"}</Tex>, as
          every term but <Tex>{"f(x) - f(x)"}</Tex> has a factor <Tex>{"x - x"}</Tex>. By Rolle&rsquo;s theorem{" "}
          <Tex>{"g'(c) = 0"}</Tex> for some <Tex>{"c"}</Tex> between <Tex>{"a"}</Tex> and <Tex>{"x"}</Tex>. By the
          product rule, the derivative of the <Tex>{"k"}</Tex>th term of the sum is{" "}
          <Tex>{"\\frac{f^{(k+1)}(t)}{k!} (x - t)^k - \\frac{f^{(k)}(t)}{(k - 1)!} (x - t)^{k-1}"}</Tex>, and the sum of
          these telescopes to <Tex>{"\\frac{f^{(n+1)}(t)}{n!} (x - t)^n"}</Tex>. So{" "}
          <Tex>{"g'(t) = \\frac{(x - t)^n}{n!} \\left(K - f^{(n+1)}(t)\\right)"}</Tex>, and as <Tex>{"c \\ne x"}</Tex>,{" "}
          <Tex>{"g'(c) = 0"}</Tex> gives <Tex>{"K = f^{(n+1)}(c)"}</Tex>. Then <Tex>{"g(a) = 0"}</Tex> is the theorem.
        </p>
      </Proof>
      <Principle name="Bounding the error">
        <p>
          The point <Tex>{"c"}</Tex> is not known, so bound the derivative over the whole stretch: if{" "}
          <Tex>{"|f^{(n+1)}| \\le M"}</Tex> between <Tex>{"a"}</Tex> and <Tex>{"x"}</Tex>, then{" "}
          <Tex>{"|f(x) - T_n(x)| \\le \\frac{M |x - a|^{n+1}}{(n + 1)!}"}</Tex>. For <Tex>{"n = 0"}</Tex> this is the
          mean value theorem; for <Tex>{"n = 1"}</Tex> it improves the tangent&rsquo;s bound to{" "}
          <Tex>{"\\frac{1}{2} M h^2"}</Tex>. The factorial grows faster than any power, which is why a few terms go a
          long way.
        </p>
      </Principle>
      <Example name="e to six decimals">
        <p>
          For <Tex>{"e = e^1"}</Tex>, every derivative of <Tex>{"e^x"}</Tex> is <Tex>{"e^c < 3"}</Tex> for{" "}
          <Tex>{"c"}</Tex> between 0 and 1, so <Tex>{"|e - T_n(1)| < \\frac{3}{(n + 1)!}"}</Tex>. That is below{" "}
          <Tex>{"10^{-6}"}</Tex> once <Tex>{"(n + 1)! > 3 \\times 10^6"}</Tex>, and <Tex>{"10! = 3628800"}</Tex>, so{" "}
          <Tex>{"n = 9"}</Tex> will do: <Tex>{"1 + 1 + \\frac{1}{2} + \\cdots + \\frac{1}{9!} = 2.7182815\\ldots"}</Tex>
          , against <Tex>{"e = 2.7182818\\ldots"}</Tex>.
        </p>
      </Example>
      <Example name="A cosine by hand">
        <p>
          <Tex>{"\\cos 0.2 \\approx 1 - \\frac{0.2^2}{2} = 0.98"}</Tex>. As the <Tex>{"x^3"}</Tex> coefficient of{" "}
          <Tex>{"\\cos"}</Tex> is 0, this is also <Tex>{"T_3"}</Tex>, so the remainder involves the fourth derivative,{" "}
          <Tex>{"\\cos"}</Tex> again, at most 1 in size: the error is at most{" "}
          <Tex>{"\\frac{0.2^4}{4!} \\approx 0.0000667"}</Tex>. The true value is 0.9800666, out by 0.0000666.
        </p>
      </Example>
      <Gap>
        <p>
          The remainder&rsquo;s formula is exact, but only once <Tex>{"c"}</Tex> is known, and it never is. Bound the
          derivative over the whole stretch from <Tex>{"a"}</Tex> to <Tex>{"x"}</Tex>, not just at <Tex>{"a"}</Tex>. And
          the sign of the remainder says which way the estimate is out, which a bound on its size does not.
        </p>
      </Gap>
      <Slot id="tr-remainder" />

      <h2 className="text-h4">Prove it</h2>
      <Slot id="tp-prove" />

      <Next>
        <NextLesson id="calc-gradient-descent">
          When the equation <Tex>{"f'(x) = 0"}</Tex> cannot be solved, walk downhill a step at a time. The second-order
          Taylor polynomial is what says how long a step can safely be.
        </NextLesson>
        <p>
          <strong className="font-medium">Power series.</strong> Let the degree run to infinity and the polynomial
          becomes a series; the lesson on series asks when it adds up, and to what.
        </p>
        <p>
          <strong className="font-medium">Optimisation.</strong> With many variables, the second-order Taylor polynomial
          holds a matrix of second derivatives, the Hessian, whose shape decides whether a critical point is a minimum.
        </p>
      </Next>
    </>
  );
}

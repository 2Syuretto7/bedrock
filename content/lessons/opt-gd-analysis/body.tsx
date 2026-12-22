import {
  Answer,
  Check,
  Definition,
  Example,
  Gap,
  Interactive,
  Next,
  Picture,
  Principle,
  Proof,
  Theorem,
} from "@/components/lesson/blocks";
import { NextLesson } from "@/components/lesson/next-lesson";
import { Slot } from "@/components/lesson/slot";
import { Tex, TexBlock } from "@/components/maths/tex";
import { RateCurves } from "@/components/viz/lazy";

/** Optimisation, lesson 2: smoothness and strong convexity, and sublinear and linear convergence. */
export default function Body() {
  return (
    <>
      <p>
        On a quadratic, the Hessian&apos;s eigenvalues say exactly how fast gradient descent closes in. Most losses are
        not quadratic, and their curvature changes from place to place. Two bounds are enough: one on how sharply the
        function may bend, and one on how sharply it must. They turn &quot;it converges&quot; into a number of steps.
      </p>

      <h2 className="text-h4">Two bounds on curvature</h2>
      <Definition term="Smooth and strongly convex">
        <p>
          A differentiable <Tex>{"f"}</Tex> is{" "}
          <em>
            <Tex>{"L"}</Tex>-smooth
          </em>{" "}
          if its gradient changes at most <Tex>{"L"}</Tex> times as fast as the point:{" "}
          <Tex>{"\\|\\nabla f(x) - \\nabla f(y)\\| \\le L\\|x - y\\|"}</Tex> for all <Tex>{"x, y"}</Tex>. It is{" "}
          <em>
            <Tex>{"\\mu"}</Tex>-strongly convex
          </em>
          , with <Tex>{"\\mu > 0"}</Tex>, if for all <Tex>{"x, y"}</Tex>
        </p>
        <TexBlock>
          {
            "\\begin{aligned} f(y) \\ge f(x) &+ \\nabla f(x)^{\\mathsf T}(y - x) \\\\ &+ \\frac{\\mu}{2}\\|y - x\\|^2. \\end{aligned}"
          }
        </TexBlock>
        <p>
          For a convex <Tex>{"f"}</Tex> with continuous second derivatives, the two together say that every eigenvalue
          of every Hessian lies between <Tex>{"\\mu"}</Tex> and <Tex>{"L"}</Tex>.
        </p>
      </Definition>
      <Theorem name="The quadratic upper bound">
        <p>
          If <Tex>{"f"}</Tex> is <Tex>{"L"}</Tex>-smooth, then for all <Tex>{"x, y"}</Tex>,
        </p>
        <TexBlock>
          {
            "\\begin{aligned} f(y) \\le f(x) &+ \\nabla f(x)^{\\mathsf T}(y - x) \\\\ &+ \\frac{L}{2}\\|y - x\\|^2. \\end{aligned}"
          }
        </TexBlock>
      </Theorem>
      <Proof>
        <p>
          Let <Tex>{"h = y - x"}</Tex> and <Tex>{"\\varphi(t) = f(x + th)"}</Tex>, so{" "}
          <Tex>{"\\varphi'(t) = \\nabla f(x + th)^{\\mathsf T}h"}</Tex>. Then{" "}
          <Tex>
            {
              "f(y) - f(x) - \\nabla f(x)^{\\mathsf T}h = \\int_0^1 (\\nabla f(x + th) - \\nabla f(x))^{\\mathsf T}h\\,dt"
            }
          </Tex>
          . By Cauchy–Schwarz and smoothness the integrand is at most <Tex>{"Lt\\|h\\| \\cdot \\|h\\|"}</Tex>, and{" "}
          <Tex>{"\\int_0^1 Lt\\|h\\|^2\\,dt = \\frac{L}{2}\\|h\\|^2"}</Tex>.
        </p>
      </Proof>
      <Picture>
        <p>
          At any point, an <Tex>{"L"}</Tex>-smooth function lies under a bowl of curvature <Tex>{"L"}</Tex> that touches
          it there, and a <Tex>{"\\mu"}</Tex>-strongly convex one lies over a bowl of curvature <Tex>{"\\mu"}</Tex>. The
          graph is held between the two.
        </p>
      </Picture>
      <Principle name="What one step is sure to gain">
        <p>
          Put <Tex>{"y = x - \\eta\\nabla f(x)"}</Tex> with <Tex>{"\\eta \\le 1/L"}</Tex> into the bound:
        </p>
        <TexBlock>
          {
            "\\begin{aligned} f(x - \\eta\\nabla f(x)) &\\le f(x) \\\\ &\\quad - \\frac{\\eta}{2}\\|\\nabla f(x)\\|^2. \\end{aligned}"
          }
        </TexBlock>
        <p>
          The rate <Tex>{"\\eta = 1/L"}</Tex> steps to the bottom of the upper bowl, and gains at least{" "}
          <Tex>{"\\|\\nabla f(x)\\|^2/(2L)"}</Tex>.
        </p>
      </Principle>
      <Example name="Three functions">
        <p>
          <Tex>{"\\frac12 x^{\\mathsf T}Hx"}</Tex> has <Tex>{"\\mu = \\lambda_{\\min}"}</Tex> and{" "}
          <Tex>{"L = \\lambda_{\\max}"}</Tex>. The logistic loss <Tex>{"\\log(1 + e^{-x})"}</Tex> has second derivative
          between 0 and <Tex>{"\\frac14"}</Tex>: it is <Tex>{"\\frac14"}</Tex>-smooth and convex, but not strongly
          convex, as it flattens out. Adding a penalty <Tex>{"\\frac{\\lambda}{2}x^2"}</Tex> adds{" "}
          <Tex>{"\\lambda"}</Tex> to both bounds. And <Tex>{"x^4"}</Tex> is neither: its second derivative{" "}
          <Tex>{"12x^2"}</Tex> is 0 at 0 and has no upper bound.
        </p>
      </Example>
      <Check>
        <p>
          Is <Tex>{"f(x) = 2x^2 + \\cos 2x"}</Tex> smooth, and is it strongly convex?
        </p>
        <Answer>
          <p>
            <Tex>{"f''(x) = 4 - 4\\cos 2x"}</Tex>, which runs from 0 to 8. So <Tex>{"f"}</Tex> is 8-smooth and convex,
            but it is not strongly convex: at <Tex>{"x = 0"}</Tex> it has no curvature at all.
          </p>
        </Answer>
      </Check>
      <Slot id="gda-smooth" />

      <h2 className="text-h4">On a convex function</h2>
      <Theorem name="Sublinear convergence">
        <p>
          Let <Tex>{"f"}</Tex> be convex and <Tex>{"L"}</Tex>-smooth, with a minimiser <Tex>{"x^*"}</Tex> and{" "}
          <Tex>{"f^* = f(x^*)"}</Tex>. Gradient descent with <Tex>{"\\eta = 1/L"}</Tex> from <Tex>{"x_0"}</Tex> has, for
          every <Tex>{"k \\ge 1"}</Tex>,
        </p>
        <TexBlock>{"f(x_k) - f^* \\le \\frac{L\\|x_0 - x^*\\|^2}{2k}."}</TexBlock>
      </Theorem>
      <Proof>
        <p>
          Write <Tex>{"x"}</Tex> for one step&apos;s start, <Tex>{"g = \\nabla f(x)"}</Tex> and{" "}
          <Tex>{"x^+ = x - \\eta g"}</Tex>. The step gains at least <Tex>{"\\frac{\\eta}{2}\\|g\\|^2"}</Tex>, and
          convexity gives <Tex>{"f(x) \\le f^* + g^{\\mathsf T}(x - x^*)"}</Tex>. So{" "}
          <Tex>{"f(x^+) - f^* \\le g^{\\mathsf T}(x - x^*) - \\frac{\\eta}{2}\\|g\\|^2"}</Tex>. Expanding{" "}
          <Tex>{"\\|x^+ - x^*\\|^2 = \\|x - x^*\\|^2 - 2\\eta g^{\\mathsf T}(x - x^*) + \\eta^2\\|g\\|^2"}</Tex> shows
          that the right side is <Tex>{"\\frac{1}{2\\eta}\\left(\\|x - x^*\\|^2 - \\|x^+ - x^*\\|^2\\right)"}</Tex>. Add
          this over the first <Tex>{"k"}</Tex> steps: the right sides telescope to at most{" "}
          <Tex>{"\\frac{1}{2\\eta}\\|x_0 - x^*\\|^2"}</Tex>. The values never rise, so <Tex>{"f(x_k) - f^*"}</Tex> is at
          most each term on the left, and <Tex>{"k"}</Tex> times it is at most their sum. With{" "}
          <Tex>{"\\eta = 1/L"}</Tex> this is the claim.
        </p>
      </Proof>
      <Definition term="Rates of convergence">
        <p>
          An error bounded by <Tex>{"C/k"}</Tex> or <Tex>{"C/k^2"}</Tex> converges <em>sublinearly</em>. One bounded by{" "}
          <Tex>{"C\\rho^k"}</Tex> with <Tex>{"\\rho < 1"}</Tex> converges <em>linearly</em>: on a log scale it falls
          along a straight line, by the same factor every step. To bring a <Tex>{"C/k"}</Tex> bound down to{" "}
          <Tex>{"\\varepsilon"}</Tex> takes <Tex>{"k = C/\\varepsilon"}</Tex> steps, and to bring{" "}
          <Tex>{"C\\rho^k"}</Tex> down takes <Tex>{"k = \\ln(C/\\varepsilon)/\\ln(1/\\rho)"}</Tex>.
        </p>
      </Definition>
      <p>
        So on a function that is only convex, ten times the accuracy costs ten times the steps. The bound does not
        mention the dimension: a million variables cost no more steps than two, for the same <Tex>{"L"}</Tex> and the
        same distance.
      </p>
      <Principle name="Without convexity">
        <p>
          For any <Tex>{"L"}</Tex>-smooth <Tex>{"f"}</Tex> bounded below by <Tex>{"f^*"}</Tex>, the gains add up to at
          most <Tex>{"f(x_0) - f^*"}</Tex>, so the smallest gradient so far satisfies{" "}
          <Tex>{"\\min_{j < k}\\|\\nabla f(x_j)\\|^2 \\le 2L(f(x_0) - f^*)/k"}</Tex>. Descent finds a point that is
          nearly flat. It does not say a point that is nearly best.
        </p>
      </Principle>
      <Check>
        <p>
          A convex 4-smooth function is minimised from a distance of 3. What does the theorem promise after 60 steps at{" "}
          <Tex>{"\\eta = \\frac14"}</Tex>?
        </p>
        <Answer>
          <p>
            <Tex>{"f(x_{60}) - f^* \\le \\frac{4 \\times 9}{2 \\times 60} = 0.3"}</Tex>.
          </p>
        </Answer>
      </Check>
      <Slot id="gda-rates" />

      <h2 className="text-h4">On a strongly convex function</h2>
      <Theorem name="A small gradient means a small error">
        <p>
          If <Tex>{"f"}</Tex> is <Tex>{"\\mu"}</Tex>-strongly convex with least value <Tex>{"f^*"}</Tex>, then{" "}
          <Tex>{"\\|\\nabla f(x)\\|^2 \\ge 2\\mu\\,(f(x) - f^*)"}</Tex> for every <Tex>{"x"}</Tex>.
        </p>
      </Theorem>
      <Proof>
        <p>
          Strong convexity bounds <Tex>{"f(y)"}</Tex> below by a quadratic in <Tex>{"y"}</Tex>. That quadratic is least
          at <Tex>{"y = x - \\frac{1}{\\mu}\\nabla f(x)"}</Tex>, where it is{" "}
          <Tex>{"f(x) - \\frac{1}{2\\mu}\\|\\nabla f(x)\\|^2"}</Tex>. So every value of <Tex>{"f"}</Tex>, and{" "}
          <Tex>{"f^*"}</Tex> among them, is at least that.
        </p>
      </Proof>
      <Theorem name="Linear convergence">
        <p>
          Let <Tex>{"f"}</Tex> be <Tex>{"L"}</Tex>-smooth and <Tex>{"\\mu"}</Tex>-strongly convex, and{" "}
          <Tex>{"\\kappa = L/\\mu"}</Tex>. Gradient descent with <Tex>{"\\eta = 1/L"}</Tex> has
        </p>
        <TexBlock>
          {
            "\\begin{aligned} &f(x_k) - f^* \\\\ &\\quad \\le \\left(1 - \\frac{1}{\\kappa}\\right)^k (f(x_0) - f^*). \\end{aligned}"
          }
        </TexBlock>
      </Theorem>
      <Proof>
        <p>
          One step gains at least <Tex>{"\\frac{1}{2L}\\|\\nabla f(x)\\|^2"}</Tex>, which by the last theorem is at
          least <Tex>{"\\frac{\\mu}{L}(f(x) - f^*)"}</Tex>. So{" "}
          <Tex>{"f(x^+) - f^* \\le (1 - \\frac{\\mu}{L})(f(x) - f^*)"}</Tex>, and <Tex>{"k"}</Tex> steps multiply the
          error by at most the <Tex>{"k"}</Tex>th power.
        </p>
      </Proof>
      <Principle name="Counting steps">
        <p>
          Since <Tex>{"1 - u \\le e^{-u}"}</Tex>, the error is at most <Tex>{"e^{-k/\\kappa}(f(x_0) - f^*)"}</Tex>, so
        </p>
        <TexBlock>{"k = \\kappa \\ln\\frac{f(x_0) - f^*}{\\varepsilon}"}</TexBlock>
        <p>
          steps, rounded up, are enough. Each further decimal digit costs about <Tex>{"2.3\\kappa"}</Tex> steps, however
          many digits you already have. <Tex>{"\\kappa"}</Tex> is the condition number of the quadratic case: the ratio
          of the sharpest curvature to the gentlest.
        </p>
      </Principle>
      <Interactive name="Error on a log scale">
        <p className="text-body text-ink-secondary">
          Each function is descended from the same start at <Tex>{"\\eta = 1/L"}</Tex>. The height is the logarithm of
          the error, so linear convergence is a straight line, steeper for a smaller <Tex>{"\\kappa"}</Tex>. Compare the
          last function, convex but flat at its minimum, whose curve keeps bending.
        </p>
        <RateCurves />
      </Interactive>
      <Example name="A penalty buys speed">
        <p>
          A loss with <Tex>{"L = 100"}</Tex> and no strong convexity is promised only a <Tex>{"C/k"}</Tex> rate. Add{" "}
          <Tex>{"\\frac{\\lambda}{2}\\|w\\|^2"}</Tex> with <Tex>{"\\lambda = 1"}</Tex>: now <Tex>{"\\mu \\ge 1"}</Tex>{" "}
          and <Tex>{"L = 101"}</Tex>, so <Tex>{"\\kappa \\le 101"}</Tex>, and a millionfold smaller error takes at most{" "}
          <Tex>{"101 \\ln 10^6 \\approx 1396"}</Tex> steps. The price is a minimiser that has moved.
        </p>
      </Example>
      <Gap>
        <p>
          &quot;Linear&quot; is not slow here: it means the number of correct digits grows linearly with the steps,
          which makes the error fall exponentially. And these are upper bounds over every function with the same
          constants, so a run often does better.
        </p>
      </Gap>
      <Check>
        <p>
          <Tex>{"\\kappa = 50"}</Tex>. About how many steps does the bound ask for to cut the error by a factor of{" "}
          <Tex>{"e^{4}"}</Tex>?
        </p>
        <Answer>
          <p>
            <Tex>{"50 \\times 4 = 200"}</Tex> steps.
          </p>
        </Answer>
      </Check>
      <Slot id="gda-linear" />

      <h2 className="text-h4">Prove it</h2>
      <Slot id="gda-prove" />

      <Next>
        <NextLesson id="opt-momentum">
          Remember where the last step was going. Momentum averages the zigzags away and cuts the number of steps from
          about <Tex>{"\\kappa"}</Tex> to about <Tex>{"\\sqrt{\\kappa}"}</Tex>, and Nesterov&apos;s version does so with
          a proof on every smooth convex function.
        </NextLesson>
        <p>
          <strong className="font-medium">Preconditioning.</strong> If <Tex>{"\\kappa"}</Tex> sets the price, change it:
          rescaling the variables, normalising a layer&apos;s inputs and Adam&apos;s step sizes all try to make the bowl
          rounder.
        </p>
        <p>
          <strong className="font-medium">Networks.</strong> A network&apos;s loss has no global <Tex>{"L"}</Tex> and no{" "}
          <Tex>{"\\mu"}</Tex>, but near where training sits both can be measured, and the largest curvature still caps
          the learning rate.
        </p>
      </Next>
    </>
  );
}

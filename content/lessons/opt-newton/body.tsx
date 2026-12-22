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
import { Tex, TexBlock } from "@/components/maths/tex";
import { NewtonRace } from "@/components/viz/lazy";

/** Optimisation, lesson 6: Newton's method, backtracking line search, BFGS and L-BFGS. */
export default function Body() {
  return (
    <>
      <p>
        Gradient descent knows the slope and must guess how far to go. The Hessian knows how the slope will change on
        the way, so it can say where the slope runs out. Use it, and the number of steps collapses. The question becomes
        what a step costs.
      </p>

      <h2 className="text-h4">Jump to the bottom of the model</h2>
      <Definition term="Newton's method">
        <p>
          Near <Tex>{"x"}</Tex>, replace <Tex>{"f"}</Tex> by its second-order Taylor model{" "}
          <Tex>{"f(x) + \\nabla f(x)^{\\mathsf T}p + \\frac12p^{\\mathsf T}H(x)p"}</Tex>. If <Tex>{"H(x)"}</Tex> is
          positive definite, the model has one minimiser, where its gradient <Tex>{"\\nabla f(x) + H(x)p"}</Tex> is 0.
          Newton&rsquo;s method goes there:
        </p>
        <TexBlock>
          {"\\begin{gathered} x \\leftarrow x + p, \\\\[4pt] \\text{where } H(x)\\,p = -\\nabla f(x). \\end{gathered}"}
        </TexBlock>
      </Definition>
      <p>
        On a quadratic the model is the function, so one step reaches the minimum, whatever <Tex>{"\\kappa"}</Tex> is.
        In one variable the step is <Tex>{"-f'(x)/f''(x)"}</Tex>: Newton&rsquo;s method for solving{" "}
        <Tex>{"f'(x) = 0"}</Tex>.
      </p>
      <Theorem name="Quadratic convergence">
        <p>
          Suppose that near a minimiser <Tex>{"x^*"}</Tex> every eigenvalue of <Tex>{"H"}</Tex> is at least{" "}
          <Tex>{"\\mu > 0"}</Tex>, and <Tex>{"\\|H(x) - H(y)\\| \\le M\\|x - y\\|"}</Tex>. Then for <Tex>{"x"}</Tex>{" "}
          near <Tex>{"x^*"}</Tex> the next point <Tex>{"x^+"}</Tex> satisfies
        </p>
        <TexBlock>{"\\|x^+ - x^*\\| \\le \\frac{M}{2\\mu}\\|x - x^*\\|^2."}</TexBlock>
      </Theorem>
      <Proof>
        <p>
          Let <Tex>{"e = x - x^*"}</Tex>. Since <Tex>{"\\nabla f(x^*) = 0"}</Tex>,{" "}
          <Tex>{"\\nabla f(x) = \\int_0^1 H(x^* + te)\\,e\\,dt"}</Tex>. So{" "}
          <Tex>{"x^+ - x^* = e - H(x)^{-1}\\nabla f(x) = H(x)^{-1}\\int_0^1(H(x) - H(x^* + te))\\,e\\,dt"}</Tex>. The
          two points are <Tex>{"(1 - t)\\|e\\|"}</Tex> apart, so the integral has length at most{" "}
          <Tex>{"\\int_0^1M(1 - t)\\|e\\|^2\\,dt = \\frac M2\\|e\\|^2"}</Tex>, and <Tex>{"H(x)^{-1}"}</Tex> stretches it
          by at most <Tex>{"\\frac1\\mu"}</Tex>.
        </p>
      </Proof>
      <Principle name="Digits double">
        <p>
          Once <Tex>{"\\frac{M}{2\\mu}\\|x - x^*\\|"}</Tex> is well below 1, each step squares it: errors near{" "}
          <Tex>{"10^{-2}"}</Tex>, <Tex>{"10^{-4}"}</Tex>, <Tex>{"10^{-8}"}</Tex>, <Tex>{"10^{-16}"}</Tex>. That is
          called <em>quadratic</em> convergence. A linear rate adds the same number of digits each step; this one
          doubles them.
        </p>
      </Principle>
      <Gap>
        <p>
          Both conditions matter. If <Tex>{"H(x)"}</Tex> has a negative eigenvalue, the model has no bottom, and the
          step may head for a saddle or a maximum. Even on a convex function a full step from far away can overshoot. A
          common repair solves <Tex>{"(H + \\delta I)p = -\\nabla f"}</Tex> with <Tex>{"\\delta > 0"}</Tex> large enough
          to make the matrix positive definite: the larger <Tex>{"\\delta"}</Tex> is, the more the step looks like a
          short step of descent.
        </p>
      </Gap>
      <Example name="The bill">
        <p>
          With <Tex>{"n"}</Tex> variables the Hessian has <Tex>{"\\frac{n(n + 1)}{2}"}</Tex> different entries, and
          solving for the step takes about <Tex>{"\\frac{n^3}{3}"}</Tex> multiplications. For <Tex>{"n = 100"}</Tex>{" "}
          that is nothing. For a network with <Tex>{"10^9"}</Tex> weights, the matrix alone would need about{" "}
          <Tex>{"5 \\times 10^{17}"}</Tex> numbers.
        </p>
      </Example>
      <Check>
        <p>
          Take one Newton step on <Tex>{"f(x) = x^4"}</Tex> from <Tex>{"x = 3"}</Tex>. Will the digits double from here
          on?
        </p>
        <Answer>
          <p>
            <Tex>{"f'/f'' = \\frac{4x^3}{12x^2} = \\frac x3"}</Tex>, so the step goes to 2, and every step multiplies
            the error by <Tex>{"\\frac23"}</Tex>. That is only linear: <Tex>{"f''(0) = 0"}</Tex>, so there is no{" "}
            <Tex>{"\\mu > 0"}</Tex> near the minimum.
          </p>
        </Answer>
      </Check>
      <Slot id="nw-newton" />

      <h2 className="text-h4">How far along?</h2>
      <p>
        Given a direction <Tex>{"p"}</Tex>, choose a length <Tex>{"t"}</Tex> and move to <Tex>{"x + tp"}</Tex>. The
        direction must point downhill: <Tex>{"\\nabla f(x)^{\\mathsf T}p < 0"}</Tex>. Newton&rsquo;s does when{" "}
        <Tex>{"H"}</Tex> is positive definite, as then <Tex>{"\\nabla f^{\\mathsf T}p = -p^{\\mathsf T}Hp"}</Tex>.
      </p>
      <Definition term="The Armijo condition and backtracking">
        <p>
          For a fixed <Tex>{"0 < c < 1"}</Tex>, often <Tex>{"10^{-4}"}</Tex>, accept <Tex>{"t"}</Tex> if
        </p>
        <TexBlock>{"f(x + tp) \\le f(x) + c\\,t\\,\\nabla f(x)^{\\mathsf T}p."}</TexBlock>
        <p>
          The slope promises a fall of <Tex>{"t|\\nabla f^{\\mathsf T}p|"}</Tex>, and this asks for a share{" "}
          <Tex>{"c"}</Tex> of it. <em>Backtracking</em> starts at <Tex>{"t = 1"}</Tex> and halves <Tex>{"t"}</Tex>, or
          multiplies it by another fixed <Tex>{"\\rho < 1"}</Tex>, until the condition holds.
        </p>
      </Definition>
      <Example name="Falling is not enough">
        <p>
          On <Tex>{"f(x) = x^2"}</Tex> the points <Tex>{"1 + 2^{-k}"}</Tex> give smaller and smaller values, and close
          in on 1, where nothing special happens. The steps shrink faster than the slope excuses, and the condition
          forbids that.
        </p>
      </Example>
      <Theorem name="Backtracking finds a step without knowing L">
        <p>
          Let <Tex>{"f"}</Tex> be <Tex>{"L"}</Tex>-smooth and <Tex>{"p = -\\nabla f(x) \\ne 0"}</Tex>. The condition
          holds for every <Tex>{"0 < t \\le \\frac{2(1 - c)}{L}"}</Tex>. So backtracking stops, with <Tex>{"t"}</Tex> at
          least the smaller of 1 and <Tex>{"\\frac{2\\rho(1 - c)}{L}"}</Tex>.
        </p>
      </Theorem>
      <Proof>
        <p>
          Write <Tex>{"g = \\nabla f(x)"}</Tex>. The quadratic upper bound gives{" "}
          <Tex>{"f(x - tg) \\le f(x) - t\\|g\\|^2 + \\frac{Lt^2}{2}\\|g\\|^2"}</Tex>. That is at most{" "}
          <Tex>{"f(x) - ct\\|g\\|^2"}</Tex> exactly when <Tex>{"1 - \\frac{Lt}{2} \\ge c"}</Tex>, or{" "}
          <Tex>{"t \\le \\frac{2(1 - c)}{L}"}</Tex>. If the first try is refused, the last refused <Tex>{"t"}</Tex> was
          above this limit, and the accepted one is <Tex>{"\\rho"}</Tex> times it.
        </p>
      </Proof>
      <p>
        So a line search measures the curvature where it stands and needs no learning rate. Newton&rsquo;s method with
        backtracking is safe far away, and near the minimum it accepts <Tex>{"t = 1"}</Tex> and converges quadratically,
        as long as <Tex>{"c < \\frac12"}</Tex>.
      </p>
      <Check>
        <p>
          Backtracking halves <Tex>{"t"}</Tex> from 1, and the condition holds exactly when <Tex>{"t \\le 0.07"}</Tex>.
          Which <Tex>{"t"}</Tex> is accepted, and after how many tries?
        </p>
        <Answer>
          <p>1, 0.5, 0.25 and 0.125 are refused and 0.0625 is accepted, on the fifth try.</p>
        </Answer>
      </Check>
      <Slot id="nw-line" />

      <h2 className="text-h4">Curvature for free</h2>
      <p>
        Every step of any method measures some curvature. Let <Tex>{"s = x^+ - x"}</Tex> be the step and{" "}
        <Tex>{"y = \\nabla f(x^+) - \\nabla f(x)"}</Tex> the change in the gradient. On a quadratic{" "}
        <Tex>{"y = Hs"}</Tex>. So keep a matrix that agrees with what has been seen, and correct it a little after each
        step.
      </p>
      <Definition term="BFGS">
        <p>
          Keep a symmetric <Tex>{"C"}</Tex> in place of <Tex>{"H^{-1}"}</Tex>, starting with <Tex>{"C = I"}</Tex>. Step
          along <Tex>{"p = -C\\nabla f(x)"}</Tex> with a line search, then update
        </p>
        <TexBlock>
          {
            "\\begin{aligned} C &\\leftarrow (I - r\\,s\\,y^{\\mathsf T})\\,C\\,(I - r\\,y\\,s^{\\mathsf T}) \\\\ &\\qquad + r\\,s\\,s^{\\mathsf T}, \\quad\\text{with } r = \\frac{1}{y^{\\mathsf T}s}. \\end{aligned}"
          }
        </TexBlock>
        <p>It is named after Broyden, Fletcher, Goldfarb and Shanno.</p>
      </Definition>
      <Theorem name="It agrees with the last step">
        <p>
          After the update, <Tex>{"Cy = s"}</Tex>: the <em>secant condition</em>, which the true inverse Hessian of a
          quadratic satisfies.
        </p>
      </Theorem>
      <Proof>
        <p>
          <Tex>{"(I - r\\,y\\,s^{\\mathsf T})y = y - y\\,(r\\,s^{\\mathsf T}y) = y - y = 0"}</Tex>, so the first term
          sends <Tex>{"y"}</Tex> to 0. The second gives <Tex>{"r\\,s\\,(s^{\\mathsf T}y) = s"}</Tex>.
        </p>
      </Proof>
      <p>
        If <Tex>{"y^{\\mathsf T}s > 0"}</Tex>, which always holds on a strictly convex function, a positive definite{" "}
        <Tex>{"C"}</Tex> stays positive definite, so the next <Tex>{"p"}</Tex> points downhill too. You will prove that
        below. An update costs about <Tex>{"n^2"}</Tex> operations where Newton&rsquo;s solve costs <Tex>{"n^3"}</Tex>,
        needs no second derivatives, and still closes in faster than any linear rate.
      </p>
      <Definition term="L-BFGS">
        <p>
          Do not store <Tex>{"C"}</Tex>. Keep only the last <Tex>{"m"}</Tex> pairs <Tex>{"(s, y)"}</Tex>, with{" "}
          <Tex>{"m"}</Tex> often 5 to 20, and apply their updates to <Tex>{"\\nabla f"}</Tex> directly whenever a
          direction is needed. That takes <Tex>{"2mn"}</Tex> numbers in place of about <Tex>{"n^2/2"}</Tex>.
        </p>
      </Definition>
      <Interactive name="Three methods, one line search">
        <p className="text-body text-ink-secondary">
          All three backtrack from <Tex>{"t = 1"}</Tex>. The height is the error <Tex>{"f - f^*"}</Tex> on a log scale.
          Compare how the curves bend: descent&rsquo;s is straight, and the other two turn downwards.
        </p>
        <NewtonRace />
      </Interactive>
      <Gap>
        <p>
          <Tex>{"y"}</Tex> is a difference of two gradients. With mini-batches both are noisy, and if they come from
          different batches the difference is mostly noise, so the matrix learns nonsense. BFGS belongs to problems
          whose full gradient is cheap: small models, classical statistics, fitting a curve.
        </p>
      </Gap>
      <Check>
        <p>
          In one variable, what is <Tex>{"C"}</Tex> after an update, and what does the next step do?
        </p>
        <Answer>
          <p>
            <Tex>{"Cy = s"}</Tex> gives <Tex>{"C = \\frac sy"}</Tex>, one over the slope of <Tex>{"f'"}</Tex> between
            the last two points. The step is <Tex>{"-\\frac sy f'(x)"}</Tex>: the secant method for{" "}
            <Tex>{"f' = 0"}</Tex>.
          </p>
        </Answer>
      </Check>
      <Slot id="nw-quasi" />

      <h2 className="text-h4">Prove it</h2>
      <Slot id="nw-prove" />

      <Next>
        <NextLesson id="opt-duality">
          Everything so far could go anywhere. Now fence the point in: with constraints, the best point may have a
          gradient that is not 0, and a price on each constraint says why it stops there.
        </NextLesson>
        <p>
          <strong className="font-medium">Statistics software.</strong> Logistic regression is usually fitted by
          Newton&rsquo;s method or L-BFGS, since the loss is convex and the data fit in memory.
        </p>
        <p>
          <strong className="font-medium">Curvature for networks.</strong> Methods such as Shampoo and K-FAC keep small
          matrices for each layer, between Adam&rsquo;s one number a weight and Newton&rsquo;s whole Hessian.
        </p>
      </Next>
    </>
  );
}

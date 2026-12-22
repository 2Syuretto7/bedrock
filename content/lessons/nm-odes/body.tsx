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
  Table,
  Theorem,
} from "@/components/lesson/blocks";
import { Code } from "@/components/lesson/code-block";
import { TryIt } from "@/components/lesson/code-question";
import { Slot } from "@/components/lesson/slot";
import { Tex, TexBlock } from "@/components/maths/tex";
import { StepSolver } from "@/components/viz/lazy";

/** Numerical methods and floating point, lesson 8: Euler, Runge–Kutta, adaptive steps and stiffness. */
export default function Body() {
  return (
    <>
      <p>
        A <em>differential equation</em> gives the slope of an unknown curve at every point, <Tex>{"y' = f(t, y)"}</Tex>
        , and one point to start from, <Tex>{"y(0) = y_0"}</Tex>. Motion, heat and chemistry are written this way, and
        so are training and image generation. Few of them can be solved with a formula. All of them can be followed step
        by step.
      </p>

      <h2 className="text-h4">Follow the slope</h2>
      <Definition term="Euler's method">
        <p>
          Choose a step <Tex>{"h"}</Tex>. From each point go along the tangent for a time <Tex>{"h"}</Tex>, then ask for
          the slope again:
        </p>
        <TexBlock>
          {"\\begin{aligned} y_{k+1} &= y_k + h\\,f(t_k, y_k), \\\\ t_{k+1} &= t_k + h. \\end{aligned}"}
        </TexBlock>
      </Definition>
      <Example name="Growth">
        <p>
          For <Tex>{"y' = y"}</Tex> with <Tex>{"y(0) = 1"}</Tex>, one step of 1 gives 2. Two steps of 0.5 give 1.5 and
          then <Tex>{"1.5 + 0.5 \\times 1.5 = 2.25"}</Tex>. Four steps give 2.441. The truth is{" "}
          <Tex>{"e \\approx 2.718"}</Tex>.
        </p>
      </Example>
      <p>
        One step leaves out the rest of the Taylor series. If <Tex>{"|y''| \\le M"}</Tex>, that is at most{" "}
        <Tex>{"\\frac12Mh^2"}</Tex>, the <em>local error</em>. To cover a time <Tex>{"T"}</Tex> takes <Tex>{"T/h"}</Tex>{" "}
        steps, so you would expect an error at the end like <Tex>{"h"}</Tex>. But each error also moves you to a
        different curve, and the curves may spread apart. The next result allows for that.
      </p>
      <Theorem name="The error of Euler's method">
        <p>
          Suppose <Tex>{"|f(t, y) - f(t, z)| \\le L|y - z|"}</Tex> for all <Tex>{"t, y, z"}</Tex>, with{" "}
          <Tex>{"L > 0"}</Tex>, and <Tex>{"|y''| \\le M"}</Tex> from 0 to <Tex>{"T"}</Tex>. Then at every step up to the
          time <Tex>{"T"}</Tex>
        </p>
        <TexBlock>{"|y(t_k) - y_k| \\le \\frac{hM}{2L}\\left(e^{LT} - 1\\right)."}</TexBlock>
      </Theorem>
      <Proof>
        <p>
          Let <Tex>{"e_k = |y(t_k) - y_k|"}</Tex>, so <Tex>{"e_0 = 0"}</Tex>. By Taylor&apos;s theorem,{" "}
          <Tex>{"y(t_{k+1}) = y(t_k) + hf(t_k, y(t_k)) + R"}</Tex> with <Tex>{"|R| \\le \\frac12Mh^2"}</Tex>. Subtract
          the step of the method:
        </p>
        <TexBlock>
          {
            "\\begin{aligned} e_{k+1} &\\le e_k + hL\\,e_k + \\tfrac12Mh^2 \\\\ &= (1 + hL)\\,e_k + \\tfrac12Mh^2. \\end{aligned}"
          }
        </TexBlock>
        <p>
          Apply this <Tex>{"k"}</Tex> times and add the geometric series:
        </p>
        <TexBlock>{"e_k \\le \\tfrac12Mh^2\\,\\frac{(1 + hL)^k - 1}{hL}."}</TexBlock>
        <p>
          Since <Tex>{"1 + hL \\le e^{hL}"}</Tex> and <Tex>{"kh \\le T"}</Tex>, the power is at most{" "}
          <Tex>{"e^{LT}"}</Tex>.
        </p>
      </Proof>
      <p>
        So the error is proportional to <Tex>{"h"}</Tex>. Half the step gives half the error for twice the work, which
        is a poor bargain. And with millions of tiny steps, the rounding of a long sum adds up as well. Keep the total
        with Kahan&apos;s correction then.
      </p>
      <Principle name="Gradient descent is Euler's method">
        <p>
          A point that slides down a loss follows the <em>gradient flow</em>{" "}
          <Tex>{"\\mathbf x' = -\\nabla L(\\mathbf x)"}</Tex>. One Euler step along it is{" "}
          <Tex>{"\\mathbf x - h\\nabla L(\\mathbf x)"}</Tex>: gradient descent, with <Tex>{"h"}</Tex> as the learning
          rate.
        </p>
      </Principle>
      <Check>
        <p>
          What does Euler&apos;s method with <Tex>{"n"}</Tex> equal steps give for <Tex>{"y' = y"}</Tex>,{" "}
          <Tex>{"y(0) = 1"}</Tex> at <Tex>{"t = 1"}</Tex>? What does the theorem then say about a famous limit?
        </p>
        <Answer>
          <p>
            Each step multiplies by <Tex>{"1 + \\frac1n"}</Tex>, so it gives{" "}
            <Tex>{"\\left(1 + \\frac1n\\right)^n"}</Tex>. The error goes to 0 with <Tex>{"h = \\frac1n"}</Tex>, so this
            tends to <Tex>{"e"}</Tex>. The theorem says how fast as well: the error is about halved each time{" "}
            <Tex>{"n"}</Tex> is doubled.
          </p>
        </Answer>
      </Check>
      <Slot id="od-euler" />

      <h2 className="text-h4">Look ahead before you step</h2>
      <p>
        Euler uses the slope at the start for the whole step. The slope half-way along would be a far better average.
        You cannot know it yet, but Euler can guess it.
      </p>
      <Definition term="The midpoint method and Heun's method">
        <TexBlock>
          {
            "\\begin{aligned} k_1 &= f(t, y) \\\\ k_2 &= f\\bigl(t + \\tfrac h2,\\ y + \\tfrac h2k_1\\bigr) \\\\ y &\\leftarrow y + h\\,k_2 \\end{aligned}"
          }
        </TexBlock>
        <p>
          This is the <em>midpoint method</em>. <em>Heun&apos;s method</em> goes all the way to the end with{" "}
          <Tex>{"k_1"}</Tex>, asks for the slope <Tex>{"k_2 = f(t + h, y + hk_1)"}</Tex> there, and steps with the
          average <Tex>{"\\frac12(k_1 + k_2)"}</Tex>.
        </p>
      </Definition>
      <Definition term="Order">
        <p>
          A method has <em>order</em> <Tex>{"p"}</Tex> if its error at a fixed time is at most a constant times{" "}
          <Tex>{"h^p"}</Tex> on smooth equations. Halve the step, and the error falls by a factor of about{" "}
          <Tex>{"2^p"}</Tex>. A single step is then out by about <Tex>{"h^{p+1}"}</Tex>.
        </p>
      </Definition>
      <p>
        Euler has order 1, and both of these have order 2. The method that everybody uses first has order 4. It asks for
        four slopes: one at the start, two half-way, and one at the end.
      </p>
      <Definition term="The classical Runge–Kutta method">
        <TexBlock>
          {
            "\\begin{aligned} k_1 &= f(t, y) \\\\ k_2 &= f\\bigl(t + \\tfrac h2,\\ y + \\tfrac h2k_1\\bigr) \\\\ k_3 &= f\\bigl(t + \\tfrac h2,\\ y + \\tfrac h2k_2\\bigr) \\\\ k_4 &= f(t + h,\\ y + hk_3) \\\\ y &\\leftarrow y + \\tfrac h6(k_1 + 2k_2 + 2k_3 + k_4) \\end{aligned}"
          }
        </TexBlock>
      </Definition>
      <p>
        The weights are old friends. If the slope depends on <Tex>{"t"}</Tex> alone, then solving the equation is
        integrating <Tex>{"f"}</Tex>. Euler is the left sum, the midpoint method is the midpoint rule, and this is
        Simpson&apos;s rule.
      </p>
      <Example name="The same work, spent three ways">
        <p>
          For <Tex>{"y' = y"}</Tex> up to <Tex>{"t = 1"}</Tex>, allow each method the same number of slopes. The table
          gives the error at the end.
        </p>
        <Table
          label="Errors for the same number of slopes"
          columns={["Slopes", "Euler", "Midpoint", "Runge–Kutta 4"]}
          rows={[
            ["8", "0.15", "0.023", "0.00094"],
            ["16", "0.080", "0.0064", "0.000072"],
            ["32", "0.041", "0.0017", "0.0000050"],
          ]}
        />
      </Example>
      <p>
        Nothing changes when <Tex>{"\\mathbf y"}</Tex> is a vector: the slopes are vectors too. That covers equations
        with a second derivative. For <Tex>{"x'' = -x"}</Tex> let <Tex>{"v = x'"}</Tex> be a second unknown, and step
        the pair <Tex>{"(x, v)' = (v, -x)"}</Tex>.
      </p>
      <TryIt id="od-try-order">
        <p>
          The last number in each row is the error before over the error now. What does it settle at for each method,
          and which order does that make it? Then change <Tex>{"f"}</Tex> and its exact solution, and see that the
          orders stay.
        </p>
      </TryIt>
      <Check>
        <p>
          Runge–Kutta 4 asks for four slopes a step and Euler for one. With 10 steps to <Tex>{"t = 1"}</Tex> on{" "}
          <Tex>{"y' = y"}</Tex>, their errors are about 0.000002 and 0.12. How many steps would Euler need to match?
        </p>
        <Answer>
          <p>
            Its error is proportional to <Tex>{"h"}</Tex>, so it needs <Tex>{"0.12/0.000002 = 60{,}000"}</Tex> times as
            many: about 600,000 steps, against 40 slopes.
          </p>
        </Answer>
      </Check>
      <Slot id="od-rk" />

      <h2 className="text-h4">Let the error choose the step</h2>
      <p>
        A comet drifts for years and swings round the sun in weeks. A step short enough for the sun is wasted on the
        drift. So measure the error as you go.
      </p>
      <Principle name="Two answers from the same slopes">
        <p>
          Take each step with a method of order <Tex>{"p"}</Tex> and one of order <Tex>{"p + 1"}</Tex> that share their
          slopes. The better one is almost the truth beside the other, so the size of their difference,{" "}
          <Tex>{"\\text{err}"}</Tex>, estimates the error of the step.
        </p>
      </Principle>
      <p>
        If <Tex>{"\\text{err}"}</Tex> is within your tolerance, accept the step. If not, throw it away and try again
        from the same point. Either way you now know how long the next one should be. The error of one step goes like{" "}
        <Tex>{"h^{p+1}"}</Tex>, so to bring it to the tolerance take
      </p>
      <TexBlock>{"h_{\\text{new}} = 0.9\\,h\\left(\\frac{\\text{tol}}{\\text{err}}\\right)^{1/(p+1)}."}</TexBlock>
      <p>
        The 0.9 leaves a margin, since a rejected step is work thrown away. Programs also keep the factor between about
        0.2 and 5, so that one lucky estimate near 0 does not send the step to infinity.
      </p>
      <Example name="Euler and Heun">
        <p>
          Both use <Tex>{"k_1"}</Tex>, and Heun adds <Tex>{"k_2"}</Tex>. Their difference is{" "}
          <Tex>{"\\text{err} = \\frac h2|k_2 - k_1|"}</Tex>, and <Tex>{"p = 1"}</Tex>. Say <Tex>{"h = 0.1"}</Tex>,{" "}
          <Tex>{"\\text{err} = 0.004"}</Tex> and the tolerance is 0.001. The step is rejected, and the next try is{" "}
          <Tex>{"0.9 \\times 0.1 \\times \\sqrt{1/4} = 0.045"}</Tex>.
        </p>
      </Example>
      <p>
        The usual pair in practice has orders 4 and 5 and is due to Dormand and Prince. It is what you get from{" "}
        <Code>solve_ivp</Code> in SciPy unless you ask for something else.
      </p>
      <Gap>
        <p>
          The tolerance is for one step, not for the answer at the end. Where the curves of the equation spread apart,
          small errors grow on the way. Run again with a tolerance ten times smaller, and trust only the digits that
          stay.
        </p>
      </Gap>
      <Check>
        <p>
          A solver takes long steps for a while, then dozens of tiny ones, then long ones again. You did not change
          anything. What do you know about the solution, without having seen it?
        </p>
        <Answer>
          <p>
            It bends sharply in the middle. The step follows the local error, which goes with the higher derivatives of
            the solution. The steps alone draw a map of where things happen.
          </p>
        </Answer>
      </Check>
      <Slot id="od-adaptive" />

      <h2 className="text-h4">When a longer step explodes</h2>
      <p>
        Take <Tex>{"y' = -50y"}</Tex>. The solution <Tex>{"e^{-50t}"}</Tex> is gone by <Tex>{"t = 0.2"}</Tex>, and from
        then on it is as flat as a curve can be. Yet an Euler step of 0.05 multiplies <Tex>{"y"}</Tex> by{" "}
        <Tex>{"1 - 50 \\times 0.05 = -1.5"}</Tex>. The computed values swing from side to side and grow without limit.
      </p>
      <Theorem name="The stability limit of Euler's method">
        <p>
          On <Tex>{"y' = \\lambda y"}</Tex> with <Tex>{"\\lambda < 0"}</Tex>, Euler&apos;s method tends to 0, as the
          solution does, exactly when
        </p>
        <TexBlock>{"h < \\frac{2}{|\\lambda|}."}</TexBlock>
      </Theorem>
      <Proof>
        <p>
          A step multiplies by <Tex>{"1 + h\\lambda"}</Tex>. Its powers go to 0 exactly when{" "}
          <Tex>{"|1 + h\\lambda| < 1"}</Tex>, that is <Tex>{"-2 < h\\lambda < 0"}</Tex>.
        </p>
      </Proof>
      <p>
        It is the question you asked of Jacobi: by what factor does a step multiply the error, and is its size below 1?
      </p>
      <Definition term="Stiff">
        <p>
          An equation is <em>stiff</em> when some part of its solution dies out very fast, and that part limits the step
          long after it has gone. Then stability sets the step, and not accuracy.
        </p>
      </Definition>
      <p>
        This is an unstable method on a kind problem. The curves of the equation run together, so an error in the start
        hardly matters later: the problem is very well conditioned. Runge–Kutta 4 does not help much either. Its limit
        is about <Tex>{"2.8/|\\lambda|"}</Tex>. The cure is to use the slope at the end of the step.
      </p>
      <Definition term="Implicit Euler">
        <TexBlock>{"y_{k+1} = y_k + h\\,f(t_{k+1}, y_{k+1})"}</TexBlock>
        <p>
          The new value is on both sides, so each step is an equation to solve. On <Tex>{"y' = \\lambda y"}</Tex> a step
          multiplies by <Tex>{"\\frac{1}{1 - h\\lambda}"}</Tex>, which lies between 0 and 1 for{" "}
          <Tex>{"\\lambda < 0"}</Tex> and every <Tex>{"h > 0"}</Tex>.
        </p>
      </Definition>
      <p>
        No step is too long for it. It is still only of order 1, and it is dearer: in general each step needs
        Newton&apos;s method, and for a system each Newton step needs a linear solve. In large ones that is a job for
        conjugate gradients with a preconditioner.
      </p>
      <Picture>
        <p>
          A marble rolls along the floor of a steep gutter. Euler looks at the wall beside the marble and jumps straight
          across to the opposite wall, higher up. Implicit Euler asks where the marble could land and be content, and so
          lands on the floor.
        </p>
      </Picture>
      <Principle name="The largest learning rate">
        <p>
          On <Tex>{"\\mathbf x' = -H\\mathbf x"}</Tex> each eigenvector of <Tex>{"H"}</Tex> goes its own way, with{" "}
          <Tex>{"\\lambda = -\\lambda_i"}</Tex>. Euler needs <Tex>{"h < 2/\\lambda_{\\max}"}</Tex>. That is the limit
          you met for gradient descent on a smooth loss. A badly conditioned loss is a stiff equation: the steep
          direction sets the step, and the flat one has to wait.
        </p>
      </Principle>
      <Interactive name="Three ways to step">
        <p className="text-body text-ink-secondary">
          The value is pulled towards <Tex>{"\\cos t"}</Tex>, harder for a larger λ. First compare the errors with a
          weak pull. Then make the pull strong, and find for each method the longest step that works.
        </p>
        <StepSolver />
      </Interactive>
      <Check>
        <p>
          Take one step of implicit Euler on the gradient flow of <Tex>{"L"}</Tex> from <Tex>{"\\mathbf x"}</Tex>. Which
          function does the new point make smallest?
        </p>
        <Answer>
          <p>
            The new point satisfies <Tex>{"\\mathbf y = \\mathbf x - h\\nabla L(\\mathbf y)"}</Tex>, so{" "}
            <Tex>{"\\nabla L(\\mathbf y) + \\frac1h(\\mathbf y - \\mathbf x) = \\mathbf 0"}</Tex>. For a convex{" "}
            <Tex>{"L"}</Tex> that is the minimum of{" "}
            <Tex>{"L(\\mathbf y) + \\frac{1}{2h}\\|\\mathbf y - \\mathbf x\\|^2"}</Tex>. It is the proximal step.
          </p>
        </Answer>
      </Check>
      <Slot id="od-stiff" />

      <h2 className="text-h4">Prove it</h2>
      <Slot id="od-prove" />

      <Next>
        <p>
          <strong className="font-medium">Diffusion models.</strong> A trained diffusion model gives the slope of a
          curve that runs from noise to an image. Generating is solving that equation, and every slope costs a run of a
          large network. Better solvers cut a thousand steps to a few dozen.
        </p>
        <p>
          <strong className="font-medium">Residual networks.</strong> A layer that computes{" "}
          <Tex>{"\\mathbf x + f(\\mathbf x)"}</Tex> is one Euler step. Neural differential equations take this at its
          word and let a solver choose the number of layers.
        </p>
        <p>
          <strong className="font-medium">The edge of stability.</strong> In full-batch training the sharpest curvature
          often climbs until it hovers near 2 over the learning rate, which is the limit of this lesson.
        </p>
      </Next>
    </>
  );
}

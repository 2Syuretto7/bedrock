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
import { DualityLift } from "@/components/viz/lazy";

/** Optimisation, lesson 7: the KKT conditions, the dual problem, and what multipliers mean. */
export default function Body() {
  return (
    <>
      <p>
        With an equality to obey, the best point has its gradient in line with the constraint&rsquo;s. Most real limits
        are inequalities: spend at most this much, stay under that weight. A fence like that can stop you or stand idle,
        and the conditions for a minimum must say which.
      </p>

      <h2 className="text-h4">A fence can push but not pull</h2>
      <p>Write every problem in one form:</p>
      <TexBlock>
        {
          "\\begin{aligned} \\text{minimise } &f(x) \\\\ \\text{subject to } &g_i(x) \\le 0 \\text{ for each } i \\\\ \\text{and } &h_j(x) = 0 \\text{ for each } j. \\end{aligned}"
        }
      </TexBlock>
      <Definition term="The Lagrangian">
        <p>
          Give each inequality a multiplier <Tex>{"\\lambda_i \\ge 0"}</Tex>, the price of breaking it, and each
          equality a multiplier <Tex>{"\\nu_j"}</Tex> of either sign:
        </p>
        <TexBlock>
          {
            "\\begin{aligned} L(x, \\lambda, \\nu) = f(x) &+ \\sum_i\\lambda_ig_i(x) \\\\ &+ \\sum_j\\nu_jh_j(x). \\end{aligned}"
          }
        </TexBlock>
      </Definition>
      <Definition term="The KKT conditions">
        <p>
          Karush, Kuhn and Tucker&rsquo;s conditions on a point <Tex>{"x"}</Tex> and its multipliers are
        </p>
        <ul className="flex list-disc flex-col gap-2 pl-6">
          <li>
            <em>stationarity</em>:{" "}
            <Tex>{"\\nabla f(x) + \\sum_i\\lambda_i\\nabla g_i(x) + \\sum_j\\nu_j\\nabla h_j(x) = 0"}</Tex>;
          </li>
          <li>
            <em>feasibility</em>: <Tex>{"g_i(x) \\le 0"}</Tex> and <Tex>{"h_j(x) = 0"}</Tex>;
          </li>
          <li>
            <em>signs</em>: <Tex>{"\\lambda_i \\ge 0"}</Tex>;
          </li>
          <li>
            <em>complementary slackness</em>: <Tex>{"\\lambda_ig_i(x) = 0"}</Tex> for each <Tex>{"i"}</Tex>.
          </li>
        </ul>
      </Definition>
      <Picture>
        <p>
          A ball rolls down <Tex>{"f"}</Tex> inside a fenced field. Where it rests, the pull of the slope,{" "}
          <Tex>{"-\\nabla f"}</Tex>, is balanced by the fences it leans on, each pushing inwards with force{" "}
          <Tex>{"\\lambda_i\\nabla g_i"}</Tex>. A fence cannot pull, so <Tex>{"\\lambda_i \\ge 0"}</Tex>, and one the
          ball does not touch exerts no force, so <Tex>{"\\lambda_i = 0"}</Tex>.
        </p>
      </Picture>
      <Theorem name="For convex problems, KKT is enough">
        <p>
          Let <Tex>{"f"}</Tex> and every <Tex>{"g_i"}</Tex> be convex and differentiable, and every <Tex>{"h_j"}</Tex>{" "}
          affine. If <Tex>{"x^*"}</Tex>, <Tex>{"\\lambda"}</Tex> and <Tex>{"\\nu"}</Tex> satisfy the KKT conditions,
          then <Tex>{"x^*"}</Tex> is a global minimiser.
        </p>
      </Theorem>
      <Proof>
        <p>
          For a feasible <Tex>{"x"}</Tex>, each <Tex>{"\\lambda_ig_i(x) \\le 0"}</Tex> and each{" "}
          <Tex>{"h_j(x) = 0"}</Tex>, so <Tex>{"f(x) \\ge L(x, \\lambda, \\nu)"}</Tex>. As a function of <Tex>{"x"}</Tex>
          , <Tex>{"L"}</Tex> is convex, and by stationarity its gradient at <Tex>{"x^*"}</Tex> is 0, so{" "}
          <Tex>{"L(x, \\lambda, \\nu) \\ge L(x^*, \\lambda, \\nu)"}</Tex>. By slackness and feasibility{" "}
          <Tex>{"L(x^*, \\lambda, \\nu) = f(x^*)"}</Tex>. So <Tex>{"f(x) \\ge f(x^*)"}</Tex>.
        </p>
      </Proof>
      <Example name="The nearest point of a half-plane">
        <p>
          Minimise <Tex>{"(x - 3)^2 + (y - 1)^2"}</Tex> subject to <Tex>{"x + y - 2 \\le 0"}</Tex>. If the fence stood
          idle the answer would be <Tex>{"(3, 1)"}</Tex>, which breaks it. So it is active:{" "}
          <Tex>{"2(x - 3) + \\lambda = 0"}</Tex>, <Tex>{"2(y - 1) + \\lambda = 0"}</Tex> and <Tex>{"x + y = 2"}</Tex>{" "}
          give <Tex>{"\\lambda = 2"}</Tex> and the point <Tex>{"(2, 0)"}</Tex>. As <Tex>{"\\lambda \\ge 0"}</Tex> and
          the problem is convex, that is the minimum.
        </p>
      </Example>
      <Gap>
        <p>
          Is every minimiser a KKT point? Not quite: minimise <Tex>{"x"}</Tex> subject to <Tex>{"x^2 \\le 0"}</Tex>.
          Only <Tex>{"x = 0"}</Tex> is feasible, and there <Tex>{"1 + \\lambda \\cdot 0 = 0"}</Tex> has no solution. A
          convex problem is safe if some feasible point has <Tex>{"g_i(x) < 0"}</Tex> for every <Tex>{"i"}</Tex>, with
          room to spare. That is <em>Slater&rsquo;s condition</em>, and under it every minimiser has multipliers. We use
          that without its proof.
        </p>
      </Gap>
      <Check>
        <p>
          Minimise <Tex>{"(x - 1)^2"}</Tex> subject to <Tex>{"x \\le 4"}</Tex>. What are <Tex>{"x^*"}</Tex> and{" "}
          <Tex>{"\\lambda"}</Tex>?
        </p>
        <Answer>
          <p>
            <Tex>{"x = 1"}</Tex> is feasible, and the constraint has slack 3 there. So <Tex>{"x^* = 1"}</Tex> and{" "}
            <Tex>{"\\lambda = 0"}</Tex>: the fence might as well not exist.
          </p>
        </Answer>
      </Check>
      <Slot id="du-kkt" />

      <h2 className="text-h4">The problem of the best prices</h2>
      <Definition term="The dual">
        <p>
          For fixed prices, let <Tex>{"x"}</Tex> go anywhere and pay for what it breaks. The least it can manage is the{" "}
          <em>dual function</em>
        </p>
        <TexBlock>{"q(\\lambda, \\nu) = \\inf_xL(x, \\lambda, \\nu)."}</TexBlock>
        <p>
          The <em>dual problem</em> is to maximise <Tex>{"q"}</Tex> subject to <Tex>{"\\lambda \\ge 0"}</Tex>. Its
          optimal value is <Tex>{"d^*"}</Tex>, and the original, <em>primal</em>, problem&rsquo;s is <Tex>{"p^*"}</Tex>.
        </p>
      </Definition>
      <Theorem name="Weak duality">
        <p>
          For any <Tex>{"\\lambda \\ge 0"}</Tex> and any <Tex>{"\\nu"}</Tex>, <Tex>{"q(\\lambda, \\nu) \\le p^*"}</Tex>.
          So <Tex>{"d^* \\le p^*"}</Tex>, whether or not the problem is convex.
        </p>
      </Theorem>
      <Proof>
        <p>
          Let <Tex>{"x"}</Tex> be feasible. Then <Tex>{"q(\\lambda, \\nu) \\le L(x, \\lambda, \\nu) \\le f(x)"}</Tex>,
          the second step because <Tex>{"\\lambda_ig_i(x) \\le 0"}</Tex> and <Tex>{"h_j(x) = 0"}</Tex>. This holds for
          every feasible <Tex>{"x"}</Tex>, so <Tex>{"q(\\lambda, \\nu)"}</Tex> is at most the least of the{" "}
          <Tex>{"f(x)"}</Tex>.
        </p>
      </Proof>
      <Principle name="Strong duality">
        <p>
          If the problem is convex and meets Slater&rsquo;s condition, then <Tex>{"d^* = p^*"}</Tex>, and the best
          prices are the KKT multipliers. Without convexity there may be a <em>duality gap</em>,{" "}
          <Tex>{"p^* - d^* > 0"}</Tex>. The dual is always a concave problem, even when the primal is not convex: for
          each fixed <Tex>{"x"}</Tex>, <Tex>{"L"}</Tex> is affine in the prices, and the least of many affine functions
          is concave.
        </p>
      </Principle>
      <Example name="A dual worked out">
        <p>
          Minimise <Tex>{"x^2"}</Tex> subject to <Tex>{"1 - x \\le 0"}</Tex>. Here{" "}
          <Tex>{"L = x^2 + \\lambda(1 - x)"}</Tex> is least at <Tex>{"x = \\frac\\lambda2"}</Tex>, so{" "}
          <Tex>{"q(\\lambda) = \\lambda - \\frac{\\lambda^2}{4}"}</Tex>. That is largest at <Tex>{"\\lambda = 2"}</Tex>,
          where it is 1, and indeed <Tex>{"p^* = 1"}</Tex>, at <Tex>{"x = 1"}</Tex>.
        </p>
      </Example>
      <Interactive name="Raise the price">
        <p className="text-body text-ink-secondary">
          The solid curve is <Tex>{"f"}</Tex>, allowed only where <Tex>{"x \\le 1"}</Tex>, and the dashed one is{" "}
          <Tex>{"L"}</Tex> at the price <Tex>{"\\lambda"}</Tex>. Its lowest point is <Tex>{"q(\\lambda)"}</Tex>. Slide{" "}
          <Tex>{"\\lambda"}</Tex> to lift that point as high as it will go, for each of the three functions.
        </p>
        <DualityLift />
      </Interactive>
      <Principle name="A certificate">
        <p>
          A feasible <Tex>{"x"}</Tex> and any <Tex>{"\\lambda \\ge 0"}</Tex> together prove how good <Tex>{"x"}</Tex>{" "}
          is: <Tex>{"f(x) - p^* \\le f(x) - q(\\lambda)"}</Tex>. A solver stops when that difference is small enough,
          without knowing <Tex>{"p^*"}</Tex>.
        </p>
      </Principle>
      <Check>
        <p>
          Someone claims that a feasible point with <Tex>{"f(x) = 12"}</Tex> is optimal. You find prices with{" "}
          <Tex>{"q(\\lambda) = 12"}</Tex>. Is the claim proved?
        </p>
        <Answer>
          <p>
            Yes. <Tex>{"p^* \\ge q(\\lambda) = 12"}</Tex> by weak duality, and <Tex>{"p^* \\le 12"}</Tex> as the point
            is feasible.
          </p>
        </Answer>
      </Check>
      <Slot id="du-dual" />

      <h2 className="text-h4">What the prices say</h2>
      <Principle name="Shadow prices">
        <p>
          Loosen one constraint from <Tex>{"g_i(x) \\le 0"}</Tex> to <Tex>{"g_i(x) \\le u"}</Tex>. For a small{" "}
          <Tex>{"u"}</Tex> the optimal value changes by about <Tex>{"-\\lambda_i^*u"}</Tex>. So{" "}
          <Tex>{"\\lambda_i^*"}</Tex> is what a little more room is worth, and room behind an idle fence is worth
          nothing.
        </p>
      </Principle>
      <Example name="Support vectors">
        <p>
          Separate two classes, <Tex>{"y_i = \\pm1"}</Tex>, by the widest margin: minimise{" "}
          <Tex>{"\\frac12\\|w\\|^2"}</Tex> subject to <Tex>{"y_i(w^{\\mathsf T}x_i + b) \\ge 1"}</Tex>. Stationarity
          gives <Tex>{"w = \\sum_i\\lambda_iy_ix_i"}</Tex> and <Tex>{"\\sum_i\\lambda_iy_i = 0"}</Tex>. By slackness{" "}
          <Tex>{"\\lambda_i > 0"}</Tex> only for points exactly on the margin, the <em>support vectors</em>: remove any
          other point, and the answer does not move. The dual is
        </p>
        <TexBlock>
          {
            "\\begin{gathered} \\text{maximise } \\sum_i\\lambda_i - \\frac12\\sum_{i,j}\\lambda_i\\lambda_jy_iy_j\\,x_i^{\\mathsf T}x_j \\\\[4pt] \\text{subject to } \\lambda \\ge 0,\\ \\sum_i\\lambda_iy_i = 0, \\end{gathered}"
          }
        </TexBlock>
        <p>which meets the data only through dot products.</p>
      </Example>
      <Principle name="A constraint or a penalty">
        <p>
          Let <Tex>{"f"}</Tex> be convex, and let <Tex>{"x^*"}</Tex> minimise it subject to{" "}
          <Tex>{"\\|x\\|^2 \\le c"}</Tex>, with multiplier <Tex>{"\\lambda"}</Tex>. By stationarity <Tex>{"x^*"}</Tex>{" "}
          also minimises <Tex>{"f(x) + \\lambda\\|x\\|^2"}</Tex> with no constraint at all. A budget and a price are two
          ways to ask for the same thing.
        </p>
      </Principle>
      <Check>
        <p>
          A plan has <Tex>{"p^* = 50"}</Tex>, and the multiplier of its budget constraint is 3. Roughly what does{" "}
          <Tex>{"p^*"}</Tex> become if the budget grows by 0.2?
        </p>
        <Answer>
          <p>
            About <Tex>{"50 - 3 \\times 0.2 = 49.4"}</Tex>.
          </p>
        </Answer>
      </Check>
      <Slot id="du-prices" />

      <h2 className="text-h4">Prove it</h2>
      <Slot id="du-prove" />

      <Next>
        <NextLesson id="opt-regularisation">
          Put the price to work. A penalty on the size of the weights shrinks them, one on their absolute values sets
          many of them exactly to 0, and a new kind of step handles the corner that an absolute value brings.
        </NextLesson>
        <p>
          <strong className="font-medium">Reinforcement learning.</strong> Limits on safety or cost are often enforced
          by a multiplier that is raised while the limit is broken and lowered while it is met: descent on the policy,
          ascent on the price.
        </p>
        <p>
          <strong className="font-medium">Kernels.</strong> Since the dual of the widest margin needs only dot products,
          replace them by another similarity and the same solver draws curved boundaries.
        </p>
      </Next>
    </>
  );
}

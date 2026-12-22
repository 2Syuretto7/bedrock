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
import { ShrinkagePaths } from "@/components/viz/lazy";

/** Optimisation, lesson 8: ridge and lasso, soft thresholding and proximal gradient descent. */
export default function Body() {
  return (
    <>
      <p>
        A model with room to spare will fit the noise. The cure is to charge for size: minimise the loss plus a penalty
        on the weights. Which penalty you pick decides more than how much the weights shrink. It decides whether any of
        them vanish.
      </p>

      <h2 className="text-h4">Two ways to charge for size</h2>
      <Definition term="Ridge and lasso">
        <p>
          For least squares and a price <Tex>{"\\lambda \\ge 0"}</Tex>, <em>ridge</em> uses an L2 penalty and the{" "}
          <em>lasso</em> an L1 penalty, with <Tex>{"\\|w\\|_1 = |w_1| + \\dots + |w_n|"}</Tex>:
        </p>
        <TexBlock>
          {
            "\\begin{aligned} \\text{ridge: } &\\tfrac12\\|Aw - b\\|^2 + \\tfrac\\lambda2\\|w\\|^2 \\\\ \\text{lasso: } &\\tfrac12\\|Aw - b\\|^2 + \\lambda\\|w\\|_1 \\end{aligned}"
          }
        </TexBlock>
      </Definition>
      <Theorem name="What ridge does">
        <p>
          For <Tex>{"\\lambda > 0"}</Tex> the ridge problem has exactly one minimiser,{" "}
          <Tex>{"w = (A^{\\mathsf T}A + \\lambda I)^{-1}A^{\\mathsf T}b"}</Tex>. Along a singular direction of{" "}
          <Tex>{"A"}</Tex> with singular value <Tex>{"\\sigma > 0"}</Tex>, it is the least-squares answer multiplied by{" "}
          <Tex>{"\\dfrac{\\sigma^2}{\\sigma^2 + \\lambda}"}</Tex>.
        </p>
      </Theorem>
      <Proof>
        <p>
          The gradient is <Tex>{"A^{\\mathsf T}(Aw - b) + \\lambda w"}</Tex>, and it is 0 when{" "}
          <Tex>{"(A^{\\mathsf T}A + \\lambda I)w = A^{\\mathsf T}b"}</Tex>. The matrix is positive definite, as{" "}
          <Tex>{"x^{\\mathsf T}(A^{\\mathsf T}A + \\lambda I)x = \\|Ax\\|^2 + \\lambda\\|x\\|^2 > 0"}</Tex> for{" "}
          <Tex>{"x \\ne 0"}</Tex>, so the function is strictly convex and the solution is its one minimiser. In the
          basis of right singular vectors the equations separate into <Tex>{"(\\sigma^2 + \\lambda)c = \\sigma d"}</Tex>
          , with <Tex>{"d"}</Tex> the matching coordinate of <Tex>{"b"}</Tex>. So{" "}
          <Tex>{"c = \\frac{\\sigma d}{\\sigma^2 + \\lambda}"}</Tex>, against <Tex>{"\\frac d\\sigma"}</Tex> when{" "}
          <Tex>{"\\lambda = 0"}</Tex>.
        </p>
      </Proof>
      <p>
        Directions the data say much about, with a large <Tex>{"\\sigma"}</Tex>, are hardly touched, and those they say
        little about are held near 0. The factor is never 0, so ridge shrinks every weight and removes none.
      </p>
      <Definition term="Subgradients">
        <p>
          <Tex>{"|w|"}</Tex> has no slope at 0. A vector <Tex>{"s"}</Tex> is a <em>subgradient</em> of a convex{" "}
          <Tex>{"h"}</Tex> at <Tex>{"x"}</Tex> if <Tex>{"h(y) \\ge h(x) + s^{\\mathsf T}(y - x)"}</Tex> for every{" "}
          <Tex>{"y"}</Tex>: a line through the point that stays under the graph. At <Tex>{"w = 0"}</Tex> the
          subgradients of <Tex>{"|w|"}</Tex> are all the numbers from <Tex>{"-1"}</Tex> to 1. A point minimises{" "}
          <Tex>{"h"}</Tex> exactly when 0 is one of its subgradients there.
        </p>
      </Definition>
      <Principle name="Why the lasso gives exact zeros">
        <p>
          At <Tex>{"w_i = 0"}</Tex>, L2&rsquo;s pull is 0, so the least tug from the data moves the weight. L1 pulls
          with full strength <Tex>{"\\lambda"}</Tex> right up to 0, so the weight stays at 0 until the data tug harder
          than <Tex>{"\\lambda"}</Tex>. In particular the whole lasso answer is 0 exactly when every entry of{" "}
          <Tex>{"A^{\\mathsf T}b"}</Tex> has size at most <Tex>{"\\lambda"}</Tex>.
        </p>
      </Principle>
      <Example name="Columns at right angles">
        <p>
          If the columns of <Tex>{"A"}</Tex> are orthonormal, let <Tex>{"z = A^{\\mathsf T}b"}</Tex>, the least-squares
          answer. Ridge gives <Tex>{"\\frac{z_i}{1 + \\lambda}"}</Tex>. The lasso moves each <Tex>{"z_i"}</Tex> towards
          0 by <Tex>{"\\lambda"}</Tex>, and stops at 0. With <Tex>{"z = (5, 1)"}</Tex> and <Tex>{"\\lambda = 1.5"}</Tex>
          , ridge gives <Tex>{"(2, 0.4)"}</Tex> and the lasso <Tex>{"(3.5, 0)"}</Tex>.
        </p>
      </Example>
      <Interactive name="Shrink, or cut">
        <p className="text-body text-ink-secondary">
          Four weights, with orthonormal columns. Raise <Tex>{"\\lambda"}</Tex> and compare: ridge squeezes them all in
          proportion, and the lasso takes the same amount off each until it is gone.
        </p>
        <ShrinkagePaths />
      </Interactive>
      <Principle name="A penalty is a prior">
        <p>
          Suppose <Tex>{"b = Aw + \\text{noise}"}</Tex>, with normal noise of variance <Tex>{"s^2"}</Tex>, and a normal
          prior of variance <Tex>{"\\tau^2"}</Tex> on each weight. The most probable <Tex>{"w"}</Tex> given the data is
          ridge&rsquo;s, with <Tex>{"\\lambda = s^2/\\tau^2"}</Tex>. A Laplace prior, whose density is in proportion to{" "}
          <Tex>{"e^{-|w|/c}"}</Tex>, gives the lasso.
        </p>
      </Principle>
      <Check>
        <p>
          Ridge runs with <Tex>{"\\lambda = 1"}</Tex> on data with singular values 10 and 0.1. By what factors does it
          shrink the two directions?
        </p>
        <Answer>
          <p>
            <Tex>{"\\frac{100}{101} \\approx 0.99"}</Tex> and <Tex>{"\\frac{0.01}{1.01} \\approx 0.0099"}</Tex>.
          </p>
        </Answer>
      </Check>
      <Slot id="rz-penalty" />

      <h2 className="text-h4">A step for the corner</h2>
      <p>
        Descent needs a gradient, and L1 has none where it matters most. So split the job: take a gradient step on the
        smooth part, then deal with the penalty exactly.
      </p>
      <Definition term="The proximal operator">
        <p>
          For a convex <Tex>{"h"}</Tex>, <Tex>{"\\operatorname{prox}_h(v)"}</Tex> is the point that best trades staying
          near <Tex>{"v"}</Tex> against a small <Tex>{"h"}</Tex>:
        </p>
        <TexBlock>
          {
            "\\begin{aligned} &\\operatorname{prox}_h(v) \\\\ &\\quad = \\arg\\min_x\\left(\\tfrac12\\|x - v\\|^2 + h(x)\\right). \\end{aligned}"
          }
        </TexBlock>
      </Definition>
      <Theorem name="Soft thresholding">
        <p>
          For <Tex>{"h(x) = t|x|"}</Tex> in one variable, with <Tex>{"t > 0"}</Tex>,{" "}
          <Tex>{"\\operatorname{prox}_h(v)"}</Tex> is <Tex>{"v - t"}</Tex> if <Tex>{"v > t"}</Tex>, <Tex>{"v + t"}</Tex>{" "}
          if <Tex>{"v < -t"}</Tex>, and 0 otherwise.
        </p>
      </Theorem>
      <Proof>
        <p>
          The function <Tex>{"\\frac12(x - v)^2 + t|x|"}</Tex> is strictly convex, so a point where 0 is a subgradient
          is its one minimiser. For <Tex>{"x > 0"}</Tex> its slope is <Tex>{"x - v + t"}</Tex>, which is 0 at{" "}
          <Tex>{"x = v - t"}</Tex>, and that is positive when <Tex>{"v > t"}</Tex>. For <Tex>{"x < 0"}</Tex> the slope{" "}
          <Tex>{"x - v - t"}</Tex> is 0 at <Tex>{"x = v + t"}</Tex>, which is negative when <Tex>{"v < -t"}</Tex>. At{" "}
          <Tex>{"x = 0"}</Tex> the subgradients run from <Tex>{"-v - t"}</Tex> to <Tex>{"-v + t"}</Tex>, and hold 0 when{" "}
          <Tex>{"|v| \\le t"}</Tex>.
        </p>
      </Proof>
      <p>
        For <Tex>{"t\\|x\\|_1"}</Tex> do this to each coordinate, since the problem separates. Other penalties have a
        prox of their own. That of <Tex>{"\\frac t2\\|x\\|^2"}</Tex> is <Tex>{"\\frac{v}{1 + t}"}</Tex>. If{" "}
        <Tex>{"h"}</Tex> is 0 on a convex set and infinite outside it, the prox is the nearest point of the set, the{" "}
        <em>projection</em>.
      </p>
      <Definition term="Proximal gradient descent">
        <p>
          To minimise <Tex>{"f + h"}</Tex>, with <Tex>{"f"}</Tex> smooth and <Tex>{"h"}</Tex> convex, repeat
        </p>
        <TexBlock>{"x \\leftarrow \\operatorname{prox}_{\\eta h}\\left(x - \\eta\\nabla f(x)\\right)."}</TexBlock>
        <p>
          For the lasso this is ISTA: a step of descent on the squares, then soft thresholding by{" "}
          <Tex>{"\\eta\\lambda"}</Tex>.
        </p>
      </Definition>
      <Principle name="Nothing is lost">
        <p>
          If <Tex>{"f"}</Tex> is convex too, the points this step leaves alone are exactly the minimisers of{" "}
          <Tex>{"f + h"}</Tex>. You will prove one direction below. With <Tex>{"\\eta = 1/L"}</Tex> the error falls as
          fast as plain descent&rsquo;s on a smooth function, like <Tex>{"1/k"}</Tex>, and with Nesterov&rsquo;s
          look-ahead, which makes it FISTA, like <Tex>{"1/k^2"}</Tex>. With <Tex>{"h"}</Tex> from a convex set, it is{" "}
          <em>projected gradient descent</em>.
        </p>
      </Principle>
      <Example name="One step of ISTA">
        <p>
          Take <Tex>{"f(w) = (w - 3)^2"}</Tex>, <Tex>{"\\lambda = 1"}</Tex> and <Tex>{"\\eta = 0.1"}</Tex>, from{" "}
          <Tex>{"w = 1"}</Tex>. The gradient is <Tex>{"-4"}</Tex>, so descent goes to 1.4, and thresholding by 0.1 gives
          1.3.
        </p>
      </Example>
      <Gap>
        <p>
          Adding <Tex>{"\\lambda\\operatorname{sign}(w)"}</Tex> to the gradient looks simpler, and it does not give
          zeros. Near 0 each step overshoots to the other side and back, and the weights end up small and never 0.
        </p>
      </Gap>
      <Check>
        <p>
          What is <Tex>{"\\operatorname{prox}_h(0.7)"}</Tex> for <Tex>{"h(x) = t|x|"}</Tex> when <Tex>{"t = 0.2"}</Tex>,
          and when <Tex>{"t = 0.9"}</Tex>?
        </p>
        <Answer>
          <p>
            0.5, and then 0, as <Tex>{"0.7"}</Tex> is within the threshold.
          </p>
        </Answer>
      </Check>
      <Slot id="rz-prox" />

      <h2 className="text-h4">Prove it</h2>
      <Slot id="rz-prove" />

      <Next>
        <NextLesson id="opt-nonconvex">
          Leave convexity behind. A network&rsquo;s loss has saddles, symmetries and valleys of equal height, and
          descent still finds good places in it. See what kind of ground it is.
        </NextLesson>
        <p>
          <strong className="font-medium">Finding the features that matter.</strong> With thousands of measurements and
          few examples, as in genetics, the lasso picks a short list of features as it fits.
        </p>
        <p>
          <strong className="font-medium">Looking inside networks.</strong> Sparse autoencoders use an L1 penalty, or a
          hard limit on how many entries may be active, to rewrite a network&rsquo;s activations as a few features at a
          time.
        </p>
      </Next>
    </>
  );
}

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
import { ConvexChord } from "@/components/viz/lazy";

/** Optimisation, lesson 1: optimisation problems, convex sets and functions, and tests for convexity. */
export default function Body() {
  return (
    <>
      <p>
        Fitting a line, estimating a rate by maximum likelihood and training a network are one kind of problem: choose
        the point that makes a function smallest. Some of these problems can be solved with a guarantee, and others only
        searched. What separates them is not size, nor whether the function curves, but <em>convexity</em>: a convex
        problem has no false bottoms.
      </p>

      <h2 className="text-h4">Optimisation problems</h2>
      <Definition term="Optimisation problem">
        <p>
          An <em>optimisation problem</em> asks for
        </p>
        <TexBlock>{"\\min_{x} f(x) \\quad \\text{subject to} \\quad x \\in C."}</TexBlock>
        <p>
          <Tex>{"f"}</Tex> is the <em>objective</em>, <Tex>{"x"}</Tex> the <em>variables</em>, and <Tex>{"C"}</Tex> the{" "}
          <em>feasible set</em>, usually given by <em>constraints</em> <Tex>{"g_i(x) \\le 0"}</Tex> and{" "}
          <Tex>{"h_j(x) = 0"}</Tex>. The <em>optimal value</em> <Tex>{"p^*"}</Tex> is the greatest lower bound of{" "}
          <Tex>{"f"}</Tex> on <Tex>{"C"}</Tex>, and a <em>minimiser</em> <Tex>{"x^*"}</Tex> is a feasible point with{" "}
          <Tex>{"f(x^*) = p^*"}</Tex>.
        </p>
      </Definition>
      <p>
        The value and the point are different answers: <Tex>{"(x - 3)^2 + 5"}</Tex> has optimal value 5 and minimiser 3.
      </p>
      <Principle name="The same problem in another form">
        <p>
          Maximising <Tex>{"f"}</Tex> is minimising <Tex>{"-f"}</Tex>. If <Tex>{"\\varphi"}</Tex> is increasing,{" "}
          <Tex>{"f"}</Tex> and <Tex>{"\\varphi(f)"}</Tex> have the same minimisers, which is why the log-likelihood does
          for the likelihood. A constraint <Tex>{"g(x) \\ge c"}</Tex> is <Tex>{"c - g(x) \\le 0"}</Tex>.
        </p>
      </Principle>
      <Example name="Training as a problem">
        <p>
          Given data <Tex>{"(a_i, y_i)"}</Tex>, choose weights <Tex>{"w"}</Tex> to minimise{" "}
          <Tex>{"\\frac1n\\sum_i \\ell(w; a_i, y_i)"}</Tex>. The weights are the variables; the data are fixed numbers
          inside the objective. A constraint such as <Tex>{"\\|w\\| \\le r"}</Tex> limits how large the weights may
          grow.
        </p>
      </Example>
      <Gap>
        <p>
          A minimiser need not exist. On <Tex>{"\\mathbb{R}"}</Tex>, <Tex>{"e^{-x}"}</Tex> gets as near 0 as you like
          and never reaches it: its optimal value is 0, with no minimiser. <Tex>{"f(x) = x"}</Tex> has no lower bound at
          all, and a problem whose constraints contradict each other has no feasible point. A continuous{" "}
          <Tex>{"f"}</Tex> on a closed and bounded set always has a minimiser, by the extreme value theorem, and so does
          a continuous <Tex>{"f"}</Tex> on <Tex>{"\\mathbb{R}^n"}</Tex> that grows without bound in every direction.
        </p>
      </Gap>
      <Check>
        <p>
          Minimise <Tex>{"x + y"}</Tex> subject to <Tex>{"x^2 + y^2 \\le 2"}</Tex>. Name the objective, the feasible
          set, the minimiser and the optimal value.
        </p>
        <Answer>
          <p>
            The objective is <Tex>{"x + y"}</Tex> and the feasible set the disc of radius <Tex>{"\\sqrt 2"}</Tex>. The
            best point is on its edge, as far as possible against <Tex>{"(1, 1)"}</Tex>: <Tex>{"x^* = (-1, -1)"}</Tex>,
            with optimal value <Tex>{"-2"}</Tex>.
          </p>
        </Answer>
      </Check>
      <Slot id="cx-problems" />

      <h2 className="text-h4">Convex sets</h2>
      <Definition term="Convex set">
        <p>
          A set <Tex>{"C"}</Tex> is <em>convex</em> if the whole segment between any two of its points lies in it: for{" "}
          <Tex>{"x, y \\in C"}</Tex> and <Tex>{"0 \\le t \\le 1"}</Tex>, <Tex>{"tx + (1 - t)y \\in C"}</Tex>. A{" "}
          <em>convex combination</em> of points <Tex>{"x_1, \\dots, x_k"}</Tex> is <Tex>{"\\sum_i t_i x_i"}</Tex> with
          every <Tex>{"t_i \\ge 0"}</Tex> and <Tex>{"\\sum_i t_i = 1"}</Tex>; all of them together make the points&apos;{" "}
          <em>convex hull</em>.
        </p>
      </Definition>
      <Example name="Convex and not">
        <p>
          A half-space <Tex>{"\\{x : a^{\\mathsf T}x \\le b\\}"}</Tex> is convex: if{" "}
          <Tex>{"a^{\\mathsf T}x \\le b"}</Tex> and <Tex>{"a^{\\mathsf T}y \\le b"}</Tex> then{" "}
          <Tex>{"a^{\\mathsf T}(tx + (1-t)y) \\le tb + (1-t)b = b"}</Tex>. So is a ball{" "}
          <Tex>{"\\{x : \\|x - c\\| \\le r\\}"}</Tex>, by the triangle inequality. A circle without its inside is not:
          the midpoint of two opposite points is the centre. Nor are the whole numbers, or two separate intervals.
        </p>
      </Example>
      <Theorem name="Intersections">
        <p>An intersection of convex sets is convex, however many there are.</p>
      </Theorem>
      <Proof>
        <p>
          Take <Tex>{"x"}</Tex> and <Tex>{"y"}</Tex> in the intersection and <Tex>{"0 \\le t \\le 1"}</Tex>. Each set
          holds both points and is convex, so each holds <Tex>{"tx + (1 - t)y"}</Tex>. A point in every set is in the
          intersection.
        </p>
      </Proof>
      <p>
        So <Tex>{"\\{x : Ax \\le b\\}"}</Tex>, one half-space for each row of <Tex>{"A"}</Tex>, is convex: every set cut
        out by linear inequalities is. A union of convex sets usually is not.
      </p>
      <Check>
        <p>
          Is the set of points on or above the parabola <Tex>{"y = x^2"}</Tex> convex? And the set of points on or below
          it?
        </p>
        <Answer>
          <p>
            Above: yes. A chord of the parabola lies above it, and lifting its ends only lifts the chord. Below: no.{" "}
            <Tex>{"(-1, 1)"}</Tex> and <Tex>{"(1, 1)"}</Tex> are both on the curve, and their midpoint{" "}
            <Tex>{"(0, 1)"}</Tex> is above it.
          </p>
        </Answer>
      </Check>
      <Slot id="cx-sets" />

      <h2 className="text-h4">Convex functions</h2>
      <Definition term="Convex function">
        <p>
          <Tex>{"f"}</Tex>, defined on a convex set, is <em>convex</em> if every chord lies on or above the graph: for
          all <Tex>{"x, y"}</Tex> and <Tex>{"0 \\le t \\le 1"}</Tex>,
        </p>
        <TexBlock>
          {"\\begin{aligned} f(tx + (1 - t)y) &\\le t f(x) \\\\ &\\quad + (1 - t) f(y). \\end{aligned}"}
        </TexBlock>
        <p>
          It is <em>strictly convex</em> if the inequality is strict whenever <Tex>{"x \\ne y"}</Tex> and{" "}
          <Tex>{"0 < t < 1"}</Tex>, and <em>concave</em> if <Tex>{"-f"}</Tex> is convex.
        </p>
      </Definition>
      <Theorem name="Local is global">
        <p>Every local minimum of a convex function is a global minimum.</p>
      </Theorem>
      <Proof>
        <p>
          Suppose <Tex>{"x"}</Tex> is a local minimum and some <Tex>{"y"}</Tex> has <Tex>{"f(y) < f(x)"}</Tex>. For{" "}
          <Tex>{"0 < t \\le 1"}</Tex>, convexity gives <Tex>{"f(x + t(y - x)) \\le (1 - t)f(x) + t f(y) < f(x)"}</Tex>.
          As <Tex>{"t \\to 0"}</Tex> these points come as near <Tex>{"x"}</Tex> as you like, all with smaller values, so{" "}
          <Tex>{"x"}</Tex> is not a local minimum. That contradiction means no such <Tex>{"y"}</Tex> exists.
        </p>
      </Proof>
      <Interactive name="Chords of a function">
        <p className="text-body text-ink-secondary">
          Pick a function and move the two ends of the chord, then slide <Tex>{"t"}</Tex> along it. On a convex function
          the chord never dips below the graph; on the others, find a chord that does.
        </p>
        <ConvexChord />
      </Interactive>
      <Principle name="Sublevel sets">
        <p>
          If <Tex>{"f"}</Tex> is convex, each <em>sublevel set</em> <Tex>{"\\{x : f(x) \\le c\\}"}</Tex> is convex: a
          chord between two points of height at most <Tex>{"c"}</Tex> stays at or below <Tex>{"c"}</Tex>, and the graph
          is under the chord. So a problem is called <em>convex</em> when its objective is convex, each{" "}
          <Tex>{"g_i"}</Tex> in <Tex>{"g_i(x) \\le 0"}</Tex> is convex and each <Tex>{"h_j"}</Tex> is affine. Its
          feasible set is then convex, and the theorem holds on it: every local minimum is global.
        </p>
      </Principle>
      <Theorem name="Jensen's inequality">
        <p>
          If <Tex>{"f"}</Tex> is convex and <Tex>{"X"}</Tex> is a random variable with finitely many values,{" "}
          <Tex>{"f(E[X]) \\le E[f(X)]"}</Tex>.
        </p>
      </Theorem>
      <Proof>
        <p>
          By induction on the number <Tex>{"k"}</Tex> of values <Tex>{"x_1, \\dots, x_k"}</Tex>, with chances{" "}
          <Tex>{"p_i > 0"}</Tex>. For <Tex>{"k = 1"}</Tex> both sides are <Tex>{"f(x_1)"}</Tex>. For{" "}
          <Tex>{"k \\ge 2"}</Tex> write <Tex>{"E[X] = p_1 x_1 + (1 - p_1)\\bar x"}</Tex>, where{" "}
          <Tex>{"\\bar x = \\sum_{i \\ge 2} \\frac{p_i}{1 - p_1}x_i"}</Tex>. Convexity gives{" "}
          <Tex>{"f(E[X]) \\le p_1 f(x_1) + (1 - p_1) f(\\bar x)"}</Tex>, and{" "}
          <Tex>{"f(\\bar x) \\le \\sum_{i \\ge 2}\\frac{p_i}{1 - p_1} f(x_i)"}</Tex> by the case of <Tex>{"k - 1"}</Tex>{" "}
          values.
        </p>
      </Proof>
      <p>
        With <Tex>{"f(x) = x^2"}</Tex> it says <Tex>{"E[X]^2 \\le E[X^2]"}</Tex>: a variance is never negative. For a
        concave function such as <Tex>{"\\log"}</Tex> the inequality turns round.
      </p>
      <Gap>
        <p>
          Convex does not mean bowl-shaped. <Tex>{"|x|"}</Tex> is convex with a corner, a straight line is convex, and{" "}
          <Tex>{"e^{-x}"}</Tex> is convex with no minimum. The theorem says a local minimum would be global, not that
          there is one. A strictly convex function has at most one minimiser.
        </p>
      </Gap>
      <Check>
        <p>
          A convex function has <Tex>{"f(1) = 3"}</Tex> and <Tex>{"f(3) = 3"}</Tex>. What can you say about{" "}
          <Tex>{"f(2)"}</Tex>, and about <Tex>{"f(4)"}</Tex>?
        </p>
        <Answer>
          <p>
            <Tex>{"f(2) \\le 3"}</Tex>, as 2 is between them. And <Tex>{"f(4) \\ge 3"}</Tex>: if <Tex>{"f(4)"}</Tex>{" "}
            were less than 3, the chord from 1 to 4 would pass below 3 at <Tex>{"x = 3"}</Tex>, and the graph lies under
            its chords.
          </p>
        </Answer>
      </Check>
      <Slot id="cx-functions" />

      <h2 className="text-h4">Testing for convexity</h2>
      <p>Checking every chord is hopeless. Derivatives do it in one line.</p>
      <Theorem name="First-order test">
        <p>
          Let <Tex>{"f"}</Tex> be differentiable on an open convex set. Then <Tex>{"f"}</Tex> is convex exactly when its
          graph lies on or above every tangent plane:
        </p>
        <TexBlock>
          {
            "\\begin{gathered} f(y) \\ge f(x) + \\nabla f(x)^{\\mathsf T}(y - x) \\\\[4pt] \\text{for all } x, y. \\end{gathered}"
          }
        </TexBlock>
      </Theorem>
      <Proof>
        <p>
          If <Tex>{"f"}</Tex> is convex, then for <Tex>{"0 < t \\le 1"}</Tex>,{" "}
          <Tex>{"f(x + t(y - x)) \\le f(x) + t\\,(f(y) - f(x))"}</Tex>, so{" "}
          <Tex>{"f(y) - f(x) \\ge \\frac{f(x + t(y - x)) - f(x)}{t}"}</Tex>. As <Tex>{"t \\to 0"}</Tex> the right side
          tends to the directional derivative <Tex>{"\\nabla f(x)^{\\mathsf T}(y - x)"}</Tex>. Conversely, let{" "}
          <Tex>{"z = tx + (1 - t)y"}</Tex>. The inequality at <Tex>{"z"}</Tex> gives{" "}
          <Tex>{"f(x) \\ge f(z) + \\nabla f(z)^{\\mathsf T}(x - z)"}</Tex> and{" "}
          <Tex>{"f(y) \\ge f(z) + \\nabla f(z)^{\\mathsf T}(y - z)"}</Tex>. Add <Tex>{"t"}</Tex> times the first to{" "}
          <Tex>{"1 - t"}</Tex> times the second: the gradient terms make{" "}
          <Tex>{"\\nabla f(z)^{\\mathsf T}(tx + (1 - t)y - z) = 0"}</Tex>, leaving{" "}
          <Tex>{"tf(x) + (1 - t)f(y) \\ge f(z)"}</Tex>.
        </p>
      </Proof>
      <p>
        So where <Tex>{"\\nabla f(x) = 0"}</Tex>, <Tex>{"f(y) \\ge f(x)"}</Tex> for every <Tex>{"y"}</Tex>: a critical
        point of a convex function is a global minimum. That is what makes gradient descent trustworthy on one.
      </p>
      <Theorem name="Second-order test">
        <p>
          Let <Tex>{"f"}</Tex> have continuous second partial derivatives on an open convex set. Then <Tex>{"f"}</Tex>{" "}
          is convex exactly when its Hessian is positive semidefinite at every point.
        </p>
      </Theorem>
      <Proof>
        <p>
          By Taylor&apos;s theorem along the segment,{" "}
          <Tex>{"f(y) = f(x) + \\nabla f(x)^{\\mathsf T}(y - x) + \\frac12 (y - x)^{\\mathsf T}H(z)(y - x)"}</Tex> for
          some <Tex>{"z"}</Tex> between <Tex>{"x"}</Tex> and <Tex>{"y"}</Tex>. If every Hessian is positive semidefinite
          the last term is at least 0, which is the first-order test. If instead <Tex>{"v^{\\mathsf T}H(x)v < 0"}</Tex>{" "}
          for some <Tex>{"x"}</Tex> and <Tex>{"v"}</Tex>, then by continuity it stays negative near <Tex>{"x"}</Tex>,
          and with <Tex>{"y = x + sv"}</Tex> for a small <Tex>{"s"}</Tex> the graph falls below the tangent plane at{" "}
          <Tex>{"x"}</Tex>, so <Tex>{"f"}</Tex> is not convex.
        </p>
      </Proof>
      <Principle name="Operations that keep convexity">
        <p>
          If <Tex>{"f"}</Tex> and <Tex>{"g"}</Tex> are convex, so are <Tex>{"af + bg"}</Tex> for{" "}
          <Tex>{"a, b \\ge 0"}</Tex>, the larger of the two <Tex>{"\\max(f, g)"}</Tex>, and <Tex>{"f(Ax + b)"}</Tex>, a
          convex function of an affine one. If also <Tex>{"\\varphi"}</Tex> is convex and increasing,{" "}
          <Tex>{"\\varphi(f)"}</Tex> is convex. Products, differences and minimums need not be.
        </p>
      </Principle>
      <Example name="The convex losses">
        <p>
          Least squares <Tex>{"\\|Ax - b\\|^2"}</Tex> has Hessian <Tex>{"2A^{\\mathsf T}A"}</Tex>, and{" "}
          <Tex>{"v^{\\mathsf T}A^{\\mathsf T}Av = \\|Av\\|^2 \\ge 0"}</Tex>. The logistic loss{" "}
          <Tex>{"\\log(1 + e^{-z})"}</Tex> has second derivative <Tex>{"\\sigma(z)(1 - \\sigma(z)) > 0"}</Tex>, where{" "}
          <Tex>{"\\sigma(z) = \\frac{1}{1 + e^{-z}}"}</Tex>; with <Tex>{"z = y\\,a^{\\mathsf T}w"}</Tex>, linear in{" "}
          <Tex>{"w"}</Tex>, and a sum over the data, logistic regression is convex. A norm is convex by the triangle
          inequality.
        </p>
      </Example>
      <Gap>
        <p>
          A positive definite Hessian at one point says the function curves up there. Convexity needs it everywhere:{" "}
          <Tex>{"x^4 - 2x^2"}</Tex> has second derivative 8 at each of its minima and <Tex>{"-4"}</Tex> at 0 between
          them.
        </p>
      </Gap>
      <Check>
        <p>
          Is <Tex>{"f(x, y) = x^2 + xy + y^2"}</Tex> convex? Is <Tex>{"xy"}</Tex>?
        </p>
        <Answer>
          <p>
            The first has <Tex>{"H = \\begin{pmatrix} 2 & 1 \\\\ 1 & 2 \\end{pmatrix}"}</Tex>, with eigenvalues 1 and 3,
            so yes. The second has <Tex>{"H = \\begin{pmatrix} 0 & 1 \\\\ 1 & 0 \\end{pmatrix}"}</Tex>, with eigenvalues{" "}
            <Tex>{"\\pm 1"}</Tex>, so no: a product of two linear functions is a saddle.
          </p>
        </Answer>
      </Check>
      <Slot id="cx-tests" />

      <h2 className="text-h4">Prove it</h2>
      <Slot id="cx-prove" />

      <Next>
        <NextLesson id="opt-gd-analysis">
          Convexity says gradient descent ends in the right place. Two more numbers, how sharply a function may bend and
          how sharply it must, say how many steps that takes.
        </NextLesson>
        <p>
          <strong className="font-medium">Convex models.</strong> Linear regression, logistic regression and support
          vector machines are convex problems: two people who train one on the same data get the same model.
        </p>
        <p>
          <strong className="font-medium">Networks are not.</strong> Swapping two hidden units gives a different set of
          weights with the same loss, and half-way between the two is usually worse, so a network&apos;s loss is not
          convex. The last lesson of this module looks at what survives.
        </p>
      </Next>
    </>
  );
}

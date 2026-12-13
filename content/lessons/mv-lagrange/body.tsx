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
import { LagrangeCircle } from "@/components/viz/lazy";

/** Multivariable and matrix calculus, lesson 9: Lagrange multipliers, problems they solve, and what the multiplier means. */
export default function Body() {
  return (
    <>
      <p>
        Many problems ask for the best point among those that meet a condition: the most of one thing for a fixed budget
        of another, the nearest point of a plane, the direction along which data varies most among vectors of length 1.
        Setting the gradient to 0 does not work, since the best point on the condition is rarely a critical point of the
        function. The condition the gradient must meet instead is the subject of this lesson.
      </p>

      <h2 className="text-h4">Lagrange multipliers</h2>
      <Definition term="Constrained optimisation">
        <p>
          To maximise or minimise <Tex>{"f(x)"}</Tex> <em>subject to</em> the <em>constraint</em>{" "}
          <Tex>{"g(x) = c"}</Tex> is to find the largest or smallest value of <Tex>{"f"}</Tex> on the set{" "}
          <Tex>{"\\{x : g(x) = c\\}"}</Tex>, a curve in the plane or a surface in space. A{" "}
          <em>constrained local maximum</em> is a point of the set where <Tex>{"f"}</Tex> is at least as large as at
          every nearby point of the set.
        </p>
      </Definition>
      <Theorem name="Lagrange's condition">
        <p>
          Let <Tex>{"f"}</Tex> and <Tex>{"g"}</Tex> have continuous partial derivatives, and let <Tex>{"a"}</Tex> be a
          constrained local maximum or minimum of <Tex>{"f"}</Tex> on <Tex>{"g = c"}</Tex> with{" "}
          <Tex>{"\\nabla g(a) \\ne 0"}</Tex>. Then there is a number <Tex>{"\\lambda"}</Tex>, the{" "}
          <em>Lagrange multiplier</em>, with
        </p>
        <TexBlock>{"\\nabla f(a) = \\lambda\\, \\nabla g(a)."}</TexBlock>
      </Theorem>
      <Proof>
        <p>
          In the plane, with <Tex>{"a = (a_1, a_2)"}</Tex>: one partial derivative of <Tex>{"g"}</Tex> is not 0 at{" "}
          <Tex>{"a"}</Tex>; say <Tex>{"g_y(a) \\ne 0"}</Tex>, the other case being the same with <Tex>{"x"}</Tex> and{" "}
          <Tex>{"y"}</Tex> swapped. By the implicit function theorem, near <Tex>{"a"}</Tex> the constraint is the graph{" "}
          <Tex>{"y = h(x)"}</Tex> of a differentiable <Tex>{"h"}</Tex>, with <Tex>{"h'(a_1) = -g_x(a)/g_y(a)"}</Tex>.
          Then <Tex>{"\\varphi(x) = f(x, h(x))"}</Tex> has a local maximum or minimum at <Tex>{"a_1"}</Tex>, so by the
          chain rule <Tex>{"0 = \\varphi'(a_1) = f_x(a) + f_y(a) h'(a_1)"}</Tex>. Put{" "}
          <Tex>{"\\lambda = f_y(a)/g_y(a)"}</Tex>. Then <Tex>{"f_y(a) = \\lambda g_y(a)"}</Tex>, and{" "}
          <Tex>{"f_x(a) = -f_y(a)h'(a_1) = f_y(a) g_x(a)/g_y(a) = \\lambda g_x(a)"}</Tex>. So{" "}
          <Tex>{"\\nabla f(a) = \\lambda \\nabla g(a)"}</Tex>. In more variables the same argument runs with the
          implicit function theorem for a level surface, one variable written in terms of the others.
        </p>
      </Proof>
      <p>
        In pictures: <Tex>{"\\nabla g"}</Tex> is at right angles to the constraint, and <Tex>{"f"}</Tex> changes along
        the constraint at the rate of the part of <Tex>{"\\nabla f"}</Tex> along it. At a best point that part is 0, so{" "}
        <Tex>{"\\nabla f"}</Tex> is at right angles to the constraint too, and the level curve of <Tex>{"f"}</Tex>{" "}
        touches the constraint there.
      </p>
      <Principle name="The method">
        <p>
          Solve the equations <Tex>{"\\nabla f = \\lambda \\nabla g"}</Tex> and <Tex>{"g = c"}</Tex> together: in{" "}
          <Tex>{"n"}</Tex> variables, <Tex>{"n + 1"}</Tex> equations in the <Tex>{"n + 1"}</Tex> unknowns{" "}
          <Tex>{"x_1, \\dots, x_n, \\lambda"}</Tex>. Equivalently, find the critical points of the <em>Lagrangian</em>{" "}
          <Tex>{"\\mathcal{L}(x, \\lambda) = f(x) - \\lambda(g(x) - c)"}</Tex>. Then compare <Tex>{"f"}</Tex> at every
          solution, and at any point where <Tex>{"\\nabla g = 0"}</Tex>. With several constraints{" "}
          <Tex>{"g_i = c_i"}</Tex>, the condition is <Tex>{"\\nabla f = \\sum_i \\lambda_i \\nabla g_i"}</Tex>, one
          multiplier each.
        </p>
      </Principle>
      <Example name="The most for a budget">
        <p>
          Maximise <Tex>{"f = xy"}</Tex> subject to <Tex>{"x + y = 10"}</Tex>. <Tex>{"\\nabla f = (y, x)"}</Tex> and{" "}
          <Tex>{"\\nabla g = (1, 1)"}</Tex>, so <Tex>{"y = \\lambda"}</Tex> and <Tex>{"x = \\lambda"}</Tex>; the
          constraint gives <Tex>{"2\\lambda = 10"}</Tex>. The one candidate is <Tex>{"(5, 5)"}</Tex>, with{" "}
          <Tex>{"\\lambda = 5"}</Tex> and <Tex>{"f = 25"}</Tex>. Along the line <Tex>{"f"}</Tex> is{" "}
          <Tex>{"x(10 - x)"}</Tex>, a parabola opening downwards, so 25 is the maximum.
        </p>
      </Example>
      <Interactive name="Gradients round a circle">
        <p className="text-body text-ink-secondary">
          Move a point round the circle <Tex>{"x^2 + y^2 = 1"}</Tex> and compare <Tex>{"\\nabla f"}</Tex> with the
          constraint&apos;s gradient. At the rings, the largest and smallest values of <Tex>{"f"}</Tex> on the circle,
          the two arrows line up and the rate along the circle is 0.
        </p>
        <LagrangeCircle />
      </Interactive>
      <Gap>
        <p>
          The method finds candidates, not answers. A solution of the equations may be a maximum, a minimum or neither,
          and a best point where <Tex>{"\\nabla g = 0"}</Tex> is missed altogether. On a closed and bounded constraint
          set, such as a circle or a sphere, the largest and smallest values exist, so comparing <Tex>{"f"}</Tex> at the
          candidates finds them.
        </p>
      </Gap>
      <Check>
        <p>
          Find the largest value of <Tex>{"x - y"}</Tex> on the circle <Tex>{"x^2 + y^2 = 8"}</Tex>.
        </p>
        <Answer>
          <p>
            <Tex>{"(1, -1) = \\lambda(2x, 2y)"}</Tex> gives <Tex>{"y = -x"}</Tex>, so <Tex>{"2x^2 = 8"}</Tex> and{" "}
            <Tex>{"x = \\pm 2"}</Tex>. At <Tex>{"(2, -2)"}</Tex>, <Tex>{"x - y = 4"}</Tex>; at <Tex>{"(-2, 2)"}</Tex>,
            it is <Tex>{"-4"}</Tex>. The largest is 4.
          </p>
        </Answer>
      </Check>
      <Slot id="lm-lagrange" />

      <h2 className="text-h4">Three problems solved</h2>
      <Example name="The nearest point of a hyperplane">
        <p>
          Minimise <Tex>{"\\|x - p\\|^2"}</Tex> subject to <Tex>{"a^{\\mathsf T}x = b"}</Tex>, with{" "}
          <Tex>{"a \\ne 0"}</Tex>. The gradients are <Tex>{"2(x - p)"}</Tex> and <Tex>{"a"}</Tex>, so{" "}
          <Tex>{"x = p + \\tfrac{\\lambda}{2} a"}</Tex>: the nearest point is reached from <Tex>{"p"}</Tex> by moving
          along the normal <Tex>{"a"}</Tex>. The constraint fixes how far:
        </p>
        <TexBlock>
          {
            "x = p + \\frac{b - a^{\\mathsf T}p}{\\|a\\|^2}\\, a, \\qquad \\text{at distance } \\frac{|b - a^{\\mathsf T}p|}{\\|a\\|}."
          }
        </TexBlock>
        <p>It is the projection of Linear algebra II, found without any picture.</p>
      </Example>
      <Definition term="Entropy">
        <p>
          The <em>entropy</em> of a probability vector <Tex>{"p = (p_1, \\dots, p_n)"}</Tex>, with every{" "}
          <Tex>{"p_i > 0"}</Tex> and <Tex>{"\\sum_i p_i = 1"}</Tex>, is <Tex>{"H(p) = -\\sum_i p_i \\ln p_i"}</Tex>. It
          is 0 when one <Tex>{"p_i"}</Tex> is 1 and grows as the weight spreads out; it measures how uncertain an
          outcome drawn with these chances is.
        </p>
      </Definition>
      <Example name="The distribution of greatest entropy">
        <p>
          Maximise <Tex>{"H(p)"}</Tex> subject to <Tex>{"\\sum_i p_i = 1"}</Tex>. Then{" "}
          <Tex>{"\\partial H/\\partial p_i = -\\ln p_i - 1"}</Tex> must equal <Tex>{"\\lambda"}</Tex> for every{" "}
          <Tex>{"i"}</Tex>, so every <Tex>{"p_i"}</Tex> is the same, <Tex>{"1/n"}</Tex>, and <Tex>{"H = \\ln n"}</Tex>.
          Add a second constraint, a fixed average <Tex>{"\\sum_i p_i x_i = \\mu"}</Tex> of values <Tex>{"x_i"}</Tex>,
          and the condition becomes <Tex>{"-\\ln p_i - 1 = \\lambda + \\beta x_i"}</Tex>, so <Tex>{"p_i"}</Tex> is
          proportional to <Tex>{"e^{-\\beta x_i}"}</Tex>. That exponential form will return as the softmax at the output
          of every classifier.
        </p>
      </Example>
      <Example name="The direction of greatest variance">
        <p>
          The variance of data along a unit vector <Tex>{"u"}</Tex> is <Tex>{"u^{\\mathsf T}\\Sigma u"}</Tex>, for the
          covariance matrix <Tex>{"\\Sigma"}</Tex>. Maximise it subject to <Tex>{"u^{\\mathsf T}u = 1"}</Tex>: the
          gradients are <Tex>{"2\\Sigma u"}</Tex> and <Tex>{"2u"}</Tex>, so <Tex>{"\\Sigma u = \\lambda u"}</Tex>, and{" "}
          <Tex>{"u"}</Tex> is an eigenvector. There the variance is{" "}
          <Tex>{"u^{\\mathsf T}\\Sigma u = \\lambda u^{\\mathsf T}u = \\lambda"}</Tex>, so the best is the eigenvector
          of the largest eigenvalue: the first principal component, now found by calculus.
        </p>
      </Example>
      <Gap>
        <p>
          A constraint can also be met by descent: step against the gradient, then project back onto the constraint.
          Replacing the constraint by a penalty <Tex>{"\\mu(g(x) - c)^2"}</Tex> added to <Tex>{"f"}</Tex> is simpler but
          costly: a large <Tex>{"\\mu"}</Tex> gives the Hessian an eigenvalue near <Tex>{"2\\mu\\|\\nabla g\\|^2"}</Tex>
          , a large condition number, and slow descent.
        </p>
      </Gap>
      <Check>
        <p>
          Which point of the line <Tex>{"3x + 4y = 25"}</Tex> is nearest the origin?
        </p>
        <Answer>
          <p>
            <Tex>{"x = \\frac{25}{\\|a\\|^2} a = \\frac{25}{25}(3, 4) = (3, 4)"}</Tex>, at distance{" "}
            <Tex>{"25/5 = 5"}</Tex>.
          </p>
        </Answer>
      </Check>
      <Slot id="lm-examples" />

      <h2 className="text-h4">What the multiplier measures</h2>
      <Theorem name="The multiplier is a rate">
        <p>
          Let <Tex>{"x^*(c)"}</Tex> be a best point of <Tex>{"f"}</Tex> subject to <Tex>{"g = c"}</Tex>, with multiplier{" "}
          <Tex>{"\\lambda(c)"}</Tex>, and suppose <Tex>{"x^*"}</Tex> is differentiable in <Tex>{"c"}</Tex>. Then the
          best value <Tex>{"V(c) = f(x^*(c))"}</Tex> has
        </p>
        <TexBlock>{"V'(c) = \\lambda(c)."}</TexBlock>
      </Theorem>
      <Proof>
        <p>
          By the chain rule,{" "}
          <Tex>
            {"V'(c) = \\nabla f(x^*) \\cdot \\tfrac{dx^*}{dc} = \\lambda\\, \\nabla g(x^*) \\cdot \\tfrac{dx^*}{dc}"}
          </Tex>
          . Differentiating <Tex>{"g(x^*(c)) = c"}</Tex> in <Tex>{"c"}</Tex> gives{" "}
          <Tex>{"\\nabla g(x^*) \\cdot \\tfrac{dx^*}{dc} = 1"}</Tex>. So <Tex>{"V'(c) = \\lambda"}</Tex>.
        </p>
      </Proof>
      <Example name="The budget again">
        <p>
          For the best <Tex>{"xy"}</Tex> with <Tex>{"x + y = c"}</Tex>, <Tex>{"x = y = c/2"}</Tex>, so{" "}
          <Tex>{"V(c) = c^2/4"}</Tex> and <Tex>{"V'(c) = c/2"}</Tex>, which is the multiplier{" "}
          <Tex>{"\\lambda = c/2"}</Tex>. At <Tex>{"c = 10"}</Tex>, <Tex>{"\\lambda = 5"}</Tex>: one more unit of budget
          buys about 5 more units of <Tex>{"xy"}</Tex>, and indeed <Tex>{"V(11) - V(10) = 5.25"}</Tex>.
        </p>
      </Example>
      <Principle name="Reading a multiplier">
        <p>
          <Tex>{"\\lambda"}</Tex> is the price of the constraint, in units of <Tex>{"f"}</Tex> per unit of{" "}
          <Tex>{"c"}</Tex>: economists call it a shadow price. Its size says how much the constraint costs, and{" "}
          <Tex>{"V(c + \\Delta c) \\approx V(c) + \\lambda \\Delta c"}</Tex> for a small change. In the variance problem
          the multiplier is the variance itself, the eigenvalue.
        </p>
      </Principle>
      <Gap>
        <p>
          The sign of <Tex>{"\\lambda"}</Tex> depends on how the constraint is written: <Tex>{"g = c"}</Tex> and{" "}
          <Tex>{"-g = -c"}</Tex> give multipliers of opposite signs. The rate <Tex>{"V'(c)"}</Tex> is always with
          respect to the <Tex>{"c"}</Tex> in the constraint as written.
        </p>
      </Gap>
      <Check>
        <p>
          At the best point, <Tex>{"\\lambda = 4"}</Tex> and the best value is 50. About what is the best value if{" "}
          <Tex>{"c"}</Tex> falls by 0.5?
        </p>
        <Answer>
          <p>
            <Tex>{"V \\approx 50 + 4 \\times (-0.5) = 48"}</Tex>.
          </p>
        </Answer>
      </Check>
      <Slot id="lm-meaning" />

      <h2 className="text-h4">Prove it</h2>
      <Slot id="lm-prove" />

      <Next>
        <NextLesson id="mv-integrals">
          Multiple integrals: adding up a function over a region of the plane or of space, one variable at a time;
          changing variables with the Jacobian determinant, polar coordinates above all; and the Gaussian integral,{" "}
          <Tex>{"\\sqrt{\\pi}"}</Tex>, which the distribution of greatest entropy with a given variance needs.
        </NextLesson>
        <p>
          <strong className="font-medium">Inequality constraints.</strong> A constraint <Tex>{"g(x) \\le c"}</Tex>{" "}
          either holds with room to spare, and then <Tex>{"\\nabla f = 0"}</Tex>, or holds with equality, and then{" "}
          <Tex>{"\\nabla f = \\lambda \\nabla g"}</Tex> with <Tex>{"\\lambda \\ge 0"}</Tex>. These are the
          Karush-Kuhn-Tucker conditions, behind support vector machines and much of the Optimisation module.
        </p>
      </Next>
    </>
  );
}

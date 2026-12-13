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
import { CriticalPoints } from "@/components/viz/lazy";

/** Multivariable and matrix calculus, lesson 4: the Hessian, the second-order Taylor expansion and critical points. */
export default function Body() {
  return (
    <>
      <p>
        A tangent plane says how a surface tilts at a point, and nothing about how it bends. At the bottom of a bowl,
        the top of a hill and the middle of a saddle the tangent plane is the same flat plane, and only the second
        derivatives tell them apart. In many variables there are several of those, and they make a matrix.
      </p>

      <h2 className="text-h4">The Hessian</h2>
      <Definition term="The Hessian">
        <p>
          For <Tex>{"f : \\mathbb{R}^n \\to \\mathbb{R}"}</Tex>, the <em>Hessian</em> at <Tex>{"a"}</Tex> is the{" "}
          <Tex>{"n \\times n"}</Tex> matrix of second partial derivatives,
        </p>
        <TexBlock>
          {
            "H_{ij} = \\frac{\\partial^2 f}{\\partial x_i\\, \\partial x_j}(a), \\qquad H = \\begin{pmatrix} f_{xx} & f_{xy} \\\\ f_{yx} & f_{yy} \\end{pmatrix} \\text{ in two variables.}"
          }
        </TexBlock>
        <p>
          Row <Tex>{"i"}</Tex> is the gradient of <Tex>{"\\partial f / \\partial x_i"}</Tex>, so the Hessian is the
          Jacobian of the gradient: how the gradient changes as the point moves.
        </p>
      </Definition>
      <Theorem name="Symmetry of second derivatives">
        <p>
          If <Tex>{"f_{xy}"}</Tex> and <Tex>{"f_{yx}"}</Tex> exist near <Tex>{"(a, b)"}</Tex> and are continuous at it,
          then <Tex>{"f_{xy}(a, b) = f_{yx}(a, b)"}</Tex>. So the Hessian of a function with continuous second partial
          derivatives is symmetric.
        </p>
      </Theorem>
      <Proof>
        <p>
          Let <Tex>{"\\Delta(h) = f(a + h, b + h) - f(a + h, b) - f(a, b + h) + f(a, b)"}</Tex>. With{" "}
          <Tex>{"g(x) = f(x, b + h) - f(x, b)"}</Tex>, <Tex>{"\\Delta(h) = g(a + h) - g(a)"}</Tex>, which by the mean
          value theorem is <Tex>{"h\\,g'(\\xi) = h\\,(f_x(\\xi, b + h) - f_x(\\xi, b))"}</Tex> for some{" "}
          <Tex>{"\\xi"}</Tex> between <Tex>{"a"}</Tex> and <Tex>{"a + h"}</Tex>. The mean value theorem again, in{" "}
          <Tex>{"y"}</Tex>, makes this <Tex>{"h^2 f_{xy}(\\xi, \\eta)"}</Tex>. Taking the differences in the other
          order, <Tex>{"\\Delta(h) = h^2 f_{yx}(\\xi', \\eta')"}</Tex> in the same way. So{" "}
          <Tex>{"f_{xy}(\\xi, \\eta) = f_{yx}(\\xi', \\eta')"}</Tex>, and as <Tex>{"h \\to 0"}</Tex> both points close
          in on <Tex>{"(a, b)"}</Tex>, where continuity makes the two sides <Tex>{"f_{xy}(a, b)"}</Tex> and{" "}
          <Tex>{"f_{yx}(a, b)"}</Tex>.
        </p>
      </Proof>
      <Example name="Both orders">
        <p>
          For <Tex>{"f = x^3y^2"}</Tex>, <Tex>{"f_x = 3x^2y^2"}</Tex> and <Tex>{"f_{xy} = 6x^2y"}</Tex>; and{" "}
          <Tex>{"f_y = 2x^3y"}</Tex> and <Tex>{"f_{yx} = 6x^2y"}</Tex>. The Hessian is
        </p>
        <TexBlock>{"H = \\begin{pmatrix} 6xy^2 & 6x^2y \\\\ 6x^2y & 2x^3 \\end{pmatrix}."}</TexBlock>
      </Example>
      <Gap>
        <p>
          Symmetry needs continuity. The function <Tex>{"\\frac{xy(x^2 - y^2)}{x^2 + y^2}"}</Tex>, with 0 at the origin,
          has <Tex>{"f_{xy}(0, 0) = -1"}</Tex> and <Tex>{"f_{yx}(0, 0) = 1"}</Tex>. Every function in this
          course&rsquo;s questions is smooth enough, so you may differentiate in whichever order is easier.
        </p>
      </Gap>
      <Check>
        <p>
          Write down the Hessian of <Tex>{"f = x^2y + y^3"}</Tex> at <Tex>{"(1, 1)"}</Tex>.
        </p>
        <Answer>
          <p>
            <Tex>{"f_{xx} = 2y = 2"}</Tex>, <Tex>{"f_{xy} = 2x = 2"}</Tex> and <Tex>{"f_{yy} = 6y = 6"}</Tex>, so{" "}
            <Tex>{"H = \\begin{pmatrix} 2 & 2 \\\\ 2 & 6 \\end{pmatrix}"}</Tex>.
          </p>
        </Answer>
      </Check>
      <Slot id="hs-hessian" />

      <h2 className="text-h4">The second-order Taylor expansion</h2>
      <Theorem name="Taylor to second order">
        <p>
          If <Tex>{"f"}</Tex> has continuous second partial derivatives near <Tex>{"a"}</Tex>, then
        </p>
        <TexBlock>
          {"f(a + h) = f(a) + \\nabla f(a) \\cdot h + \\tfrac{1}{2}\\, h^{\\mathsf T} H(a)\\, h + E(h),"}
        </TexBlock>
        <p>
          where <Tex>{"E(h) / |h|^2 \\to 0"}</Tex> as <Tex>{"h \\to 0"}</Tex>.
        </p>
      </Theorem>
      <Proof>
        <p>
          Let <Tex>{"\\varphi(t) = f(a + th)"}</Tex>. By the chain rule{" "}
          <Tex>{"\\varphi'(t) = \\nabla f(a + th) \\cdot h = \\sum_i f_{x_i}(a + th)\\, h_i"}</Tex>, and again, each{" "}
          <Tex>{"f_{x_i}"}</Tex> along the same line,{" "}
          <Tex>{"\\varphi''(t) = \\sum_{i,j} f_{x_i x_j}(a + th)\\, h_i h_j = h^{\\mathsf T} H(a + th)\\, h"}</Tex>.
          Taylor&rsquo;s theorem in one variable, with its remainder, gives{" "}
          <Tex>{"\\varphi(1) = \\varphi(0) + \\varphi'(0) + \\tfrac{1}{2}\\varphi''(\\tau)"}</Tex> for some{" "}
          <Tex>{"\\tau"}</Tex> in <Tex>{"(0, 1)"}</Tex>. So{" "}
          <Tex>{"E(h) = \\tfrac{1}{2} h^{\\mathsf T}(H(a + \\tau h) - H(a))\\, h"}</Tex>, at most{" "}
          <Tex>{"\\tfrac{1}{2}\\|H(a + \\tau h) - H(a)\\|\\, |h|^2"}</Tex>, and the first factor tends to 0 because the
          second partial derivatives are continuous.
        </p>
      </Proof>
      <Principle name="Writing the quadratic out">
        <p>
          In two variables, with <Tex>{"h = (p, q)"}</Tex>,
        </p>
        <TexBlock>
          {
            "\\tfrac{1}{2}\\, h^{\\mathsf T} H h = \\tfrac{1}{2}\\left(f_{xx}\\, p^2 + 2 f_{xy}\\, pq + f_{yy}\\, q^2\\right)."
          }
        </TexBlock>
        <p>
          The cross term appears twice in <Tex>{"h^{\\mathsf T} H h"}</Tex>, once from each off-diagonal entry, so after
          the half it carries <Tex>{"f_{xy}"}</Tex> alone.
        </p>
      </Principle>
      <Example name="A better estimate">
        <p>
          For <Tex>{"f = e^x \\cos y"}</Tex> at <Tex>{"(0, 0)"}</Tex>: <Tex>{"f = 1"}</Tex>,{" "}
          <Tex>{"\\nabla f = (1, 0)"}</Tex> and <Tex>{"H = \\begin{pmatrix} 1 & 0 \\\\ 0 & -1 \\end{pmatrix}"}</Tex>, so{" "}
          <Tex>{"f \\approx 1 + x + \\tfrac{1}{2}(x^2 - y^2)"}</Tex>. At <Tex>{"(0.1, 0.2)"}</Tex> this gives 1.085,
          against the true 1.0831; the tangent plane alone gives 1.1.
        </p>
      </Example>
      <Gap>
        <p>
          Two slips are common: dropping the <Tex>{"\\tfrac{1}{2}"}</Tex>, and giving the cross term <Tex>{"pq"}</Tex> a
          coefficient of <Tex>{"\\tfrac{1}{2} f_{xy}"}</Tex> instead of <Tex>{"f_{xy}"}</Tex>.
        </p>
      </Gap>
      <Check>
        <p>
          Write the second-order Taylor polynomial of <Tex>{"f = \\cos(x + y)"}</Tex> at <Tex>{"(0, 0)"}</Tex>.
        </p>
        <Answer>
          <p>
            <Tex>{"f = 1"}</Tex> and <Tex>{"\\nabla f = 0"}</Tex> there, and every second partial derivative is{" "}
            <Tex>{"-\\cos(x + y) = -1"}</Tex>, so it is{" "}
            <Tex>{"1 - \\tfrac{1}{2}(x^2 + 2xy + y^2) = 1 - \\tfrac{1}{2}(x + y)^2"}</Tex>.
          </p>
        </Answer>
      </Check>
      <Slot id="hs-taylor" />

      <h2 className="text-h4">Critical points</h2>
      <Definition term="Critical point">
        <p>
          <Tex>{"a"}</Tex> is a <em>critical point</em> of <Tex>{"f"}</Tex> if <Tex>{"\\nabla f(a) = 0"}</Tex>. A local
          minimum or maximum of a differentiable function inside its domain is always one: along each axis it is an
          extremum of a function of one variable, so each partial derivative is 0.
        </p>
      </Definition>
      <Theorem name="The second derivative test">
        <p>
          Let <Tex>{"a"}</Tex> be a critical point of <Tex>{"f"}</Tex>, with continuous second partial derivatives near
          it. If <Tex>{"H(a)"}</Tex> is positive definite, <Tex>{"a"}</Tex> is a strict local minimum; if negative
          definite, a strict local maximum; if it has a positive and a negative eigenvalue, a saddle point, neither.
        </p>
      </Theorem>
      <Proof>
        <p>
          With <Tex>{"\\nabla f(a) = 0"}</Tex>, Taylor gives{" "}
          <Tex>{"f(a + h) - f(a) = \\tfrac{1}{2} h^{\\mathsf T} H h + E(h)"}</Tex>. If <Tex>{"H"}</Tex> is positive
          definite with smallest eigenvalue <Tex>{"\\lambda > 0"}</Tex>, then{" "}
          <Tex>{"h^{\\mathsf T} H h \\ge \\lambda |h|^2"}</Tex> by the spectral theorem, and for small{" "}
          <Tex>{"h \\neq 0"}</Tex>, <Tex>{"|E(h)| < \\tfrac{1}{4}\\lambda |h|^2"}</Tex>, so{" "}
          <Tex>{"f(a + h) - f(a) > \\tfrac{1}{4}\\lambda |h|^2 > 0"}</Tex>. For negative definite, apply this to{" "}
          <Tex>{"-f"}</Tex>. If <Tex>{"Hu = \\mu u"}</Tex> with <Tex>{"\\mu > 0"}</Tex> and <Tex>{"Hv = \\nu v"}</Tex>{" "}
          with <Tex>{"\\nu < 0"}</Tex>, the same argument along the lines <Tex>{"a + tu"}</Tex> and{" "}
          <Tex>{"a + tv"}</Tex> shows <Tex>{"f"}</Tex> rising along one and falling along the other.
        </p>
      </Proof>
      <Principle name="In two variables">
        <p>
          <Tex>{"\\det H"}</Tex> is the product of the eigenvalues, and <Tex>{"f_{xx}"}</Tex> has the sign of both when
          they agree. So at a critical point:
        </p>
        <ul className="flex list-disc flex-col gap-1 pl-6 text-body text-ink">
          <li>
            <Tex>{"\\det H > 0"}</Tex> and <Tex>{"f_{xx} > 0"}</Tex>: a minimum.
          </li>
          <li>
            <Tex>{"\\det H > 0"}</Tex> and <Tex>{"f_{xx} < 0"}</Tex>: a maximum.
          </li>
          <li>
            <Tex>{"\\det H < 0"}</Tex>: a saddle.
          </li>
          <li>
            <Tex>{"\\det H = 0"}</Tex>: the test says nothing.
          </li>
        </ul>
      </Principle>
      <Example name="Four critical points">
        <p>
          <Tex>{"f = x^3 - 3x + y^3 - 3y"}</Tex> has <Tex>{"\\nabla f = (3x^2 - 3, 3y^2 - 3)"}</Tex>, which is 0 at{" "}
          <Tex>{"(\\pm 1, \\pm 1)"}</Tex>. Its Hessian is{" "}
          <Tex>{"\\begin{pmatrix} 6x & 0 \\\\ 0 & 6y \\end{pmatrix}"}</Tex>: at <Tex>{"(1, 1)"}</Tex> both entries are
          positive, a minimum; at <Tex>{"(-1, -1)"}</Tex> both negative, a maximum; at <Tex>{"(1, -1)"}</Tex> and{" "}
          <Tex>{"(-1, 1)"}</Tex> one of each, two saddles.
        </p>
      </Example>
      <Interactive name="Critical points and the Hessian">
        <p className="text-body text-ink-secondary">
          Pick a function and one of its critical points. About it are drawn the level curves of the second-order Taylor
          polynomial: ellipses where the Hessian is definite, crossing lines and hyperbolas at a saddle.
        </p>
        <CriticalPoints />
      </Interactive>
      <Gap>
        <p>
          When <Tex>{"\\det H = 0"}</Tex>, look further. <Tex>{"x^2 + y^4"}</Tex> and <Tex>{"x^2 + y^3"}</Tex> have the
          same Hessian at the origin, but the first has a minimum there and the second does not.
        </p>
      </Gap>
      <Check>
        <p>
          Classify the critical point of <Tex>{"f = x^2 - 4xy + y^2"}</Tex> at the origin.
        </p>
        <Answer>
          <p>
            <Tex>{"H = \\begin{pmatrix} 2 & -4 \\\\ -4 & 2 \\end{pmatrix}"}</Tex>, with{" "}
            <Tex>{"\\det H = 4 - 16 = -12 < 0"}</Tex>: a saddle. Along <Tex>{"y = x"}</Tex>, <Tex>{"f = -2x^2"}</Tex>{" "}
            falls; along <Tex>{"y = -x"}</Tex>, <Tex>{"f = 6x^2"}</Tex> rises.
          </p>
        </Answer>
      </Check>
      <Slot id="hs-critical" />

      <h2 className="text-h4">Prove it</h2>
      <Slot id="hs-prove" />

      <Next>
        <NextLesson id="mv-matrix-calculus">
          Matrix calculus: derivatives with respect to vectors and matrices, worked by hand for the forms that fill
          machine learning, such as <Tex>{"x^{\\mathsf T}Ax"}</Tex> and <Tex>{"\\|Ax - b\\|^2"}</Tex>.
        </NextLesson>
        <p>
          <strong className="font-medium">Descent and its speed.</strong> Gradient descent sees only the gradient, but
          how fast it goes is set by the Hessian: a bowl whose eigenvalues differ widely is a narrow valley, where steps
          zigzag from wall to wall.
        </p>
        <p>
          <strong className="font-medium">Newton&rsquo;s method in many variables.</strong> Minimising the quadratic
          model instead of following the slope gives the step <Tex>{"-H^{-1}\\nabla f"}</Tex>, the method second-order
          optimisers build on.
        </p>
      </Next>
    </>
  );
}

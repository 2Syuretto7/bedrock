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
import { JacobianZoom } from "@/components/viz/lazy";

/** Multivariable and matrix calculus, lesson 2: the total derivative, linearisation and the Jacobian. */
export default function Body() {
  return (
    <>
      <p>
        The last lesson found a rate of change for every direction, each from the gradient. That suggests a single
        object behind them all. In one variable, <Tex>{"f'(a)"}</Tex> is the slope of the line that hugs the graph near{" "}
        <Tex>{"a"}</Tex>; in many variables the derivative is the linear map that hugs <Tex>{"f"}</Tex> near{" "}
        <Tex>{"a"}</Tex>, and a matrix writes it down.
      </p>

      <h2 className="text-h4">The total derivative</h2>
      <Definition term="Differentiable">
        <p>
          <Tex>{"f : \\mathbb{R}^n \\to \\mathbb{R}"}</Tex> is <em>differentiable</em> at <Tex>{"a"}</Tex> if there is a
          linear map <Tex>{"L"}</Tex> with
        </p>
        <TexBlock>{"\\lim_{h \\to 0} \\frac{f(a + h) - f(a) - L(h)}{|h|} = 0."}</TexBlock>
        <p>
          Then <Tex>{"L"}</Tex> is the <em>total derivative</em>, written <Tex>{"Df(a)"}</Tex>: the change{" "}
          <Tex>{"f(a + h) - f(a)"}</Tex> is <Tex>{"L(h)"}</Tex> plus a remainder that shrinks faster than{" "}
          <Tex>{"h"}</Tex> itself. Here <Tex>{"h"}</Tex> may close in on 0 from any direction, along any path.
        </p>
      </Definition>
      <Theorem name="The derivative is the gradient">
        <p>
          If <Tex>{"f"}</Tex> is differentiable at <Tex>{"a"}</Tex>, every partial derivative exists there and{" "}
          <Tex>{"Df(a)h = \\nabla f(a) \\cdot h"}</Tex>.
        </p>
      </Theorem>
      <Proof>
        <p>
          A linear map to <Tex>{"\\mathbb{R}"}</Tex> is <Tex>{"L(h) = g \\cdot h"}</Tex> for some vector{" "}
          <Tex>{"g"}</Tex>. Let <Tex>{"h = te_i"}</Tex>, the step <Tex>{"t"}</Tex> along axis <Tex>{"i"}</Tex>, with{" "}
          <Tex>{"t \\to 0"}</Tex>. Then <Tex>{"|h| = |t|"}</Tex> and <Tex>{"L(h) = tg_i"}</Tex>, so the definition says{" "}
          <Tex>{"\\frac{f(a + te_i) - f(a)}{t} - g_i \\to 0"}</Tex>. The quotient is the one that defines{" "}
          <Tex>{"\\frac{\\partial f}{\\partial x_i}(a)"}</Tex>, so that partial derivative exists and equals{" "}
          <Tex>{"g_i"}</Tex>. So <Tex>{"g = \\nabla f(a)"}</Tex>.
        </p>
      </Proof>
      <Example name="Partial derivatives are not enough">
        <p>
          Let <Tex>{"f(x, y) = \\frac{xy}{x^2 + y^2}"}</Tex> away from the origin, and <Tex>{"f(0, 0) = 0"}</Tex>. On
          both axes <Tex>{"f"}</Tex> is 0, so both partial derivatives at the origin are 0. But on the line{" "}
          <Tex>{"y = x"}</Tex>, <Tex>{"f = \\frac{x^2}{2x^2} = \\frac{1}{2}"}</Tex> right up to the origin:{" "}
          <Tex>{"f"}</Tex> is not even continuous there, so no linear map can match it. The partial derivatives see only
          the two axes.
        </p>
      </Example>
      <Principle name="Continuous partial derivatives are enough">
        <p>
          If every partial derivative exists near <Tex>{"a"}</Tex> and is continuous at <Tex>{"a"}</Tex>, then{" "}
          <Tex>{"f"}</Tex> is differentiable there. The proof is last lesson&rsquo;s: go from <Tex>{"a"}</Tex> to{" "}
          <Tex>{"a + h"}</Tex> one axis at a time and use the mean value theorem on each move. Polynomials,
          exponentials, sines and their sums, products and quotients all qualify wherever they are defined.
        </p>
      </Principle>
      <Gap>
        <p>
          &ldquo;The partial derivatives exist&rdquo; is weaker than &ldquo;differentiable&rdquo;. Differentiable means
          one linear map works for every direction of approach at once.
        </p>
      </Gap>
      <Check>
        <p>
          For <Tex>{"f(x, y) = x^2 + 3y"}</Tex>, what does <Tex>{"Df(1, 1)"}</Tex> do to <Tex>{"h = (2, -1)"}</Tex>?
        </p>
        <Answer>
          <p>
            <Tex>{"\\nabla f(1, 1) = (2, 3)"}</Tex>, so <Tex>{"Df(1, 1)h = 4 - 3 = 1"}</Tex>.
          </p>
        </Answer>
      </Check>
      <Slot id="dl-total" />

      <h2 className="text-h4">Tangent planes and linear approximation</h2>
      <Definition term="The linearisation">
        <p>
          The <em>linearisation</em> of <Tex>{"f"}</Tex> at <Tex>{"a"}</Tex> is
        </p>
        <TexBlock>{"L(x) = f(a) + \\nabla f(a) \\cdot (x - a)."}</TexBlock>
        <p>
          For two variables its graph is the <em>tangent plane</em>{" "}
          <Tex>{"z = f(a) + f_x(a)(x - a_1) + f_y(a)(y - a_2)"}</Tex>, which touches the surface at{" "}
          <Tex>{"(a, f(a))"}</Tex>. Near <Tex>{"a"}</Tex>, <Tex>{"f(a + h) \\approx f(a) + \\nabla f(a) \\cdot h"}</Tex>
          .
        </p>
      </Definition>
      <Example name="An estimate">
        <p>
          For <Tex>{"f = x^2y"}</Tex> at <Tex>{"(1, 2)"}</Tex>, <Tex>{"f = 2"}</Tex> and{" "}
          <Tex>{"\\nabla f = (2xy, x^2) = (4, 1)"}</Tex>. So{" "}
          <Tex>{"f(1.1, 1.9) \\approx 2 + 4(0.1) + 1(-0.1) = 2.3"}</Tex>, against the true{" "}
          <Tex>{"1.21 \\times 1.9 = 2.299"}</Tex>.
        </p>
      </Example>
      <Principle name="How good the estimate is">
        <p>
          Differentiable means the error is small compared with <Tex>{"|h|"}</Tex>. For smooth functions it is in fact
          of the size <Tex>{"|h|^2"}</Tex>: for <Tex>{"f = x^2 + y^2"}</Tex> the error is exactly{" "}
          <Tex>{"h_1^2 + h_2^2"}</Tex>, so a step ten times smaller makes an error a hundred times smaller. The Hessian,
          in a later lesson, measures this second-order part.
        </p>
      </Principle>
      <Gap>
        <p>
          A linear estimate is only as good as the step is small. Far from <Tex>{"a"}</Tex>, the tangent plane and the
          surface part ways.
        </p>
      </Gap>
      <Check>
        <p>
          Write down the tangent plane to <Tex>{"z = x^2 + y^2"}</Tex> at <Tex>{"(2, 1)"}</Tex>.
        </p>
        <Answer>
          <p>
            <Tex>{"f(2, 1) = 5"}</Tex> and <Tex>{"\\nabla f = (4, 2)"}</Tex>, so{" "}
            <Tex>{"z = 5 + 4(x - 2) + 2(y - 1) = 4x + 2y - 5"}</Tex>.
          </p>
        </Answer>
      </Check>
      <Slot id="dl-linearisation" />

      <h2 className="text-h4">The Jacobian matrix</h2>
      <Definition term="The Jacobian">
        <p>
          A map <Tex>{"f : \\mathbb{R}^n \\to \\mathbb{R}^m"}</Tex> has <Tex>{"m"}</Tex> components{" "}
          <Tex>{"f_1, \\dots, f_m"}</Tex>, each a function of <Tex>{"n"}</Tex> variables. Its <em>Jacobian</em> at{" "}
          <Tex>{"a"}</Tex> is the <Tex>{"m \\times n"}</Tex> matrix of their partial derivatives:
        </p>
        <TexBlock>{"J_{ij} = \\frac{\\partial f_i}{\\partial x_j}(a)."}</TexBlock>
        <p>
          Row <Tex>{"i"}</Tex> is the gradient of <Tex>{"f_i"}</Tex>, and column <Tex>{"j"}</Tex> is how every output
          moves as <Tex>{"x_j"}</Tex> does. <Tex>{"f"}</Tex> is differentiable at <Tex>{"a"}</Tex> when each component
          is, and then <Tex>{"Df(a)h = Jh"}</Tex> and <Tex>{"f(a + h) \\approx f(a) + Jh"}</Tex>.
        </p>
      </Definition>
      <Example name="Polar coordinates">
        <p>
          The map <Tex>{"(r, \\theta) \\mapsto (r\\cos\\theta, r\\sin\\theta)"}</Tex> has
        </p>
        <TexBlock>
          {
            "J = \\begin{pmatrix} \\cos\\theta & -r\\sin\\theta \\\\ \\sin\\theta & r\\cos\\theta \\end{pmatrix}, \\qquad \\det J = r\\cos^2\\theta + r\\sin^2\\theta = r."
          }
        </TexBlock>
        <p>
          A small change in <Tex>{"\\theta"}</Tex> moves the point further when it is far from the origin, which is the
          factor <Tex>{"r"}</Tex> in the second column.
        </p>
      </Example>
      <Principle name="The determinant scales areas">
        <p>
          A linear map scales every area by <Tex>{"|\\det A|"}</Tex>. Near <Tex>{"a"}</Tex>, <Tex>{"f"}</Tex> is nearly
          the linear map <Tex>{"J"}</Tex>, so a small region of area <Tex>{"A"}</Tex> about <Tex>{"a"}</Tex> is sent to
          one of area about <Tex>{"|\\det J|\\,A"}</Tex>. The lesson on multiple integrals rests on this.
        </p>
      </Principle>
      <Interactive name="The Jacobian up close">
        <p className="text-body text-ink-secondary">
          Pick a map and a point, and see a small square&rsquo;s image under the map beside its image under the
          Jacobian. Shrink the square and watch the gap between the two shrink faster still.
        </p>
        <JacobianZoom />
      </Interactive>
      <Gap>
        <p>
          The Jacobian has a row for each output and a column for each input: <Tex>{"m \\times n"}</Tex>, so that{" "}
          <Tex>{"Jh"}</Tex> takes a step <Tex>{"h"}</Tex> in <Tex>{"\\mathbb{R}^n"}</Tex> to a change in{" "}
          <Tex>{"\\mathbb{R}^m"}</Tex>. For one output it is a single row, the gradient laid on its side.
        </p>
      </Gap>
      <Check>
        <p>
          What is the Jacobian of the linear map <Tex>{"f(x, y) = (3x + y, x - 2y)"}</Tex>, at any point?
        </p>
        <Answer>
          <p>
            <Tex>{"\\begin{pmatrix} 3 & 1 \\\\ 1 & -2 \\end{pmatrix}"}</Tex>, the matrix of the map itself: a linear map
            is its own best linear approximation.
          </p>
        </Answer>
      </Check>
      <Slot id="dl-jacobian" />

      <h2 className="text-h4">Prove it</h2>
      <Slot id="dl-prove" />

      <Next>
        <NextLesson id="mv-chain-rule">
          The chain rule: the Jacobian of a composition is the product of the Jacobians, worked through sums, products
          and maps of vectors, and run on a level curve to find its slope.
        </NextLesson>
        <p>
          <strong className="font-medium">Layers of a network.</strong> A layer is a map from one list of numbers to
          another, so its derivative is a Jacobian. Backpropagation multiplies them together, never forming the large
          ones in full.
        </p>
        <p>
          <strong className="font-medium">Densities.</strong> When a map moves probability around, the density at each
          point is divided by <Tex>{"|\\det J|"}</Tex>. Normalising flows, a family of generative models, are built on
          maps whose Jacobian determinant is cheap to work out.
        </p>
      </Next>
    </>
  );
}

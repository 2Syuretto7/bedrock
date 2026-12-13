import { Answer, Check, Example, Gap, Interactive, Next, Principle, Proof, Theorem } from "@/components/lesson/blocks";
import { NextLesson } from "@/components/lesson/next-lesson";
import { Slot } from "@/components/lesson/slot";
import { Tex, TexBlock } from "@/components/maths/tex";
import { ChainPath } from "@/components/viz/lazy";

/** Multivariable and matrix calculus, lesson 3: the chain rule, worked, and implicit differentiation. */
export default function Body() {
  return (
    <>
      <p>
        A neural network, a physics simulation and a change of coordinates are all compositions: one map feeds the next.
        In one variable, the derivative of <Tex>{"f(g(x))"}</Tex> is <Tex>{"f'(g(x))\\,g'(x)"}</Tex>, a product of two
        slopes. The last lesson made the derivative a linear map, written as a Jacobian, and the chain rule survives the
        move intact: the derivative of a composition is the product of the Jacobians.
      </p>

      <h2 className="text-h4">Composition multiplies Jacobians</h2>
      <Theorem name="The chain rule">
        <p>
          Let <Tex>{"g : \\mathbb{R}^n \\to \\mathbb{R}^m"}</Tex> be differentiable at <Tex>{"a"}</Tex>, and{" "}
          <Tex>{"f : \\mathbb{R}^m \\to \\mathbb{R}^p"}</Tex> differentiable at <Tex>{"g(a)"}</Tex>. Then{" "}
          <Tex>{"f \\circ g"}</Tex> is differentiable at <Tex>{"a"}</Tex>, and
        </p>
        <TexBlock>{"J_{f \\circ g}(a) = J_f(g(a))\\, J_g(a),"}</TexBlock>
        <p>
          a <Tex>{"p \\times m"}</Tex> matrix times an <Tex>{"m \\times n"}</Tex> one.
        </p>
      </Theorem>
      <Proof>
        <p>
          Let <Tex>{"b = g(a)"}</Tex>, <Tex>{"A = J_g(a)"}</Tex> and <Tex>{"B = J_f(b)"}</Tex>. By the definition of the
          derivative, <Tex>{"g(a + h) = b + Ah + r(h)"}</Tex> and <Tex>{"f(b + k) = f(b) + Bk + s(k)"}</Tex>, where{" "}
          <Tex>{"r(h)/|h| \\to 0"}</Tex> and <Tex>{"s(k)/|k| \\to 0"}</Tex>. Put <Tex>{"k = Ah + r(h)"}</Tex>, the step
          that <Tex>{"g"}</Tex> takes:
        </p>
        <TexBlock>{"f(g(a + h)) - f(g(a)) = BAh + Br(h) + s(k)."}</TexBlock>
        <p>
          The first term is linear in <Tex>{"h"}</Tex>. The second, divided by <Tex>{"|h|"}</Tex>, is <Tex>{"B"}</Tex>{" "}
          applied to <Tex>{"r(h)/|h|"}</Tex>, which tends to 0. For the third, <Tex>{"|k| \\le C|h|"}</Tex> for small{" "}
          <Tex>{"h"}</Tex>, for a constant <Tex>{"C"}</Tex>, so <Tex>{"|s(k)|/|h| \\le C\\,|s(k)|/|k|"}</Tex>, which
          tends to 0 as <Tex>{"k"}</Tex> does (and <Tex>{"s(k) = 0"}</Tex> when <Tex>{"k = 0"}</Tex>). So{" "}
          <Tex>{"BA"}</Tex> is the linear map the definition asks for.
        </p>
      </Proof>
      <Principle name="Along a path">
        <p>
          The case met most is a function <Tex>{"f(x, y)"}</Tex> along a path <Tex>{"\\gamma(t) = (x(t), y(t))"}</Tex>.
          The Jacobian of <Tex>{"f"}</Tex> is the row <Tex>{"(f_x, f_y)"}</Tex> and that of <Tex>{"\\gamma"}</Tex> the
          column <Tex>{"(x', y')"}</Tex>, so
        </p>
        <TexBlock>
          {"\\frac{d}{dt} f(\\gamma(t)) = f_x\\, x' + f_y\\, y' = \\nabla f(\\gamma(t)) \\cdot \\gamma'(t)."}
        </TexBlock>
        <p>
          Each variable contributes its own term: how fast <Tex>{"f"}</Tex> changes with it, times how fast it moves.
        </p>
      </Principle>
      <Example name="Around the circle">
        <p>
          Let <Tex>{"f = x^2y"}</Tex> and <Tex>{"\\gamma(t) = (\\cos t, \\sin t)"}</Tex>. Then{" "}
          <Tex>{"\\frac{d}{dt} f(\\gamma(t)) = 2xy\\,(-\\sin t) + x^2 \\cos t"}</Tex>. At <Tex>{"t = 0"}</Tex> the point
          is <Tex>{"(1, 0)"}</Tex>, so the rate is <Tex>{"0 + 1 = 1"}</Tex>. Directly,{" "}
          <Tex>{"f(\\gamma(t)) = \\cos^2 t \\sin t"}</Tex>, whose derivative at 0 is also 1.
        </p>
      </Example>
      <Interactive name="The chain rule along a path">
        <p className="text-body text-ink-secondary">
          Move a point along a path across a function&rsquo;s level curves. The rate at which <Tex>{"f"}</Tex> changes
          is the gradient dotted with the velocity, and it is the slope of the graph of <Tex>{"f"}</Tex> along the path,
          drawn beside it.
        </p>
        <ChainPath />
      </Interactive>
      <Gap>
        <p>
          Evaluate <Tex>{"J_f"}</Tex> at <Tex>{"g(a)"}</Tex>, not at <Tex>{"a"}</Tex>: the outer map is differentiated
          where the inner one lands. And the order matters, <Tex>{"J_f J_g"}</Tex>, not <Tex>{"J_g J_f"}</Tex>; often
          only one order has matching sizes.
        </p>
      </Gap>
      <Check>
        <p>
          <Tex>{"f(x, y) = xy"}</Tex> with <Tex>{"x = t^2"}</Tex> and <Tex>{"y = t^3"}</Tex>. Find{" "}
          <Tex>{"\\frac{d}{dt} f"}</Tex> at <Tex>{"t = 1"}</Tex> by the chain rule.
        </p>
        <Answer>
          <p>
            <Tex>{"f_x x' + f_y y' = y \\cdot 2t + x \\cdot 3t^2 = 2 + 3 = 5"}</Tex>. Directly, <Tex>{"f = t^5"}</Tex>,
            whose derivative at 1 is 5.
          </p>
        </Answer>
      </Check>
      <Slot id="cr-chain" />

      <h2 className="text-h4">Working the chain rule</h2>
      <Principle name="Change of variables">
        <p>
          When <Tex>{"z = f(x, y)"}</Tex> and <Tex>{"x"}</Tex> and <Tex>{"y"}</Tex> are themselves functions of{" "}
          <Tex>{"s"}</Tex> and <Tex>{"t"}</Tex>, the chain rule multiplies the row <Tex>{"(f_x, f_y)"}</Tex> by the
          Jacobian of <Tex>{"(s, t) \\mapsto (x, y)"}</Tex>:
        </p>
        <TexBlock>
          {
            "\\frac{\\partial z}{\\partial s} = f_x\\, x_s + f_y\\, y_s, \\qquad \\frac{\\partial z}{\\partial t} = f_x\\, x_t + f_y\\, y_t."
          }
        </TexBlock>
      </Principle>
      <Example name="Polar coordinates">
        <p>
          With <Tex>{"x = r\\cos\\theta"}</Tex> and <Tex>{"y = r\\sin\\theta"}</Tex>,
        </p>
        <TexBlock>
          {
            "\\frac{\\partial f}{\\partial r} = f_x \\cos\\theta + f_y \\sin\\theta, \\qquad \\frac{\\partial f}{\\partial \\theta} = -f_x\\, r\\sin\\theta + f_y\\, r\\cos\\theta."
          }
        </TexBlock>
        <p>
          For <Tex>{"f = x^2 + y^2"}</Tex>,{" "}
          <Tex>{"\\frac{\\partial f}{\\partial r} = 2r\\cos^2\\theta + 2r\\sin^2\\theta = 2r"}</Tex> and{" "}
          <Tex>{"\\frac{\\partial f}{\\partial \\theta} = 0"}</Tex>, as they must be for <Tex>{"f = r^2"}</Tex>.
        </p>
      </Example>
      <Principle name="Affine inputs">
        <p>
          If <Tex>{"h(x) = f(Ax + b)"}</Tex>, the inner map <Tex>{"x \\mapsto Ax + b"}</Tex> has Jacobian{" "}
          <Tex>{"A"}</Tex>, so the Jacobian of <Tex>{"h"}</Tex> is the row{" "}
          <Tex>{"\\nabla f(Ax + b)^{\\mathsf T} A"}</Tex>. Turned back into a column,
        </p>
        <TexBlock>{"\\nabla h(x) = A^{\\mathsf T}\\, \\nabla f(Ax + b)."}</TexBlock>
        <p>
          Every layer of a neural network starts with an affine map, and this transpose is how its gradient travels back
          through it.
        </p>
      </Principle>
      <Principle name="Sums and products">
        <p>
          Derivatives of sums add: <Tex>{"D(f + g) = Df + Dg"}</Tex>. Products obey the product rule in each variable,
          so <Tex>{"\\nabla(fg) = f\\nabla g + g\\nabla f"}</Tex>. For two paths <Tex>{"u(t)"}</Tex> and{" "}
          <Tex>{"v(t)"}</Tex>, the dot product <Tex>{"(p, q) \\mapsto p \\cdot q"}</Tex> has gradient{" "}
          <Tex>{"(q, p)"}</Tex>, so the chain rule gives
        </p>
        <TexBlock>{"\\frac{d}{dt}\\,(u \\cdot v) = u' \\cdot v + u \\cdot v'."}</TexBlock>
        <p>
          With <Tex>{"u = v = \\gamma"}</Tex>, <Tex>{"\\frac{d}{dt}|\\gamma|^2 = 2\\gamma \\cdot \\gamma'"}</Tex>: a
          path that keeps its distance from the origin moves at right angles to its position.
        </p>
      </Principle>
      <Gap>
        <p>
          When <Tex>{"s"}</Tex> changes, both <Tex>{"x"}</Tex> and <Tex>{"y"}</Tex> may move, and each brings a term.
          Missing one of them is the commonest slip; write the sum out in full before putting numbers in.
        </p>
      </Gap>
      <Check>
        <p>
          <Tex>{"f(u, v) = u^2 + v"}</Tex>, with <Tex>{"u = x + y"}</Tex> and <Tex>{"v = xy"}</Tex>. Find{" "}
          <Tex>{"\\frac{\\partial f}{\\partial x}"}</Tex> at <Tex>{"(x, y) = (1, 2)"}</Tex>.
        </p>
        <Answer>
          <p>
            There <Tex>{"u = 3"}</Tex>, so <Tex>{"f_u u_x + f_v v_x = 2u \\cdot 1 + 1 \\cdot y = 6 + 2 = 8"}</Tex>.
          </p>
        </Answer>
      </Check>
      <Slot id="cr-practice" />

      <h2 className="text-h4">Implicit differentiation</h2>
      <p>
        A level curve <Tex>{"F(x, y) = c"}</Tex>, such as a circle, is rarely the graph of one formula{" "}
        <Tex>{"y = y(x)"}</Tex> you can write down. The chain rule finds its slope anyway.
      </p>
      <Theorem name="The slope of a level curve">
        <p>
          Let <Tex>{"F"}</Tex> be differentiable, and suppose that near <Tex>{"(a, b)"}</Tex> the level curve{" "}
          <Tex>{"F(x, y) = c"}</Tex> is the graph of a differentiable function <Tex>{"y(x)"}</Tex>. If{" "}
          <Tex>{"F_y(a, b) \\neq 0"}</Tex>, then
        </p>
        <TexBlock>{"y'(a) = -\\frac{F_x(a, b)}{F_y(a, b)}."}</TexBlock>
      </Theorem>
      <Proof>
        <p>
          <Tex>{"F(x, y(x)) = c"}</Tex> for every <Tex>{"x"}</Tex> near <Tex>{"a"}</Tex>, so its derivative is 0. The
          path <Tex>{"x \\mapsto (x, y(x))"}</Tex> has velocity <Tex>{"(1, y')"}</Tex>, so by the chain rule{" "}
          <Tex>{"F_x \\cdot 1 + F_y \\cdot y' = 0"}</Tex>. At <Tex>{"x = a"}</Tex>, <Tex>{"F_y \\neq 0"}</Tex>, so we
          may divide by it.
        </p>
      </Proof>
      <Principle name="When the curve is a graph">
        <p>
          The <em>implicit function theorem</em> supplies the supposition: if <Tex>{"F"}</Tex> has continuous partial
          derivatives and <Tex>{"F_y(a, b) \\neq 0"}</Tex>, then near <Tex>{"(a, b)"}</Tex> the level curve is the graph
          of a differentiable <Tex>{"y(x)"}</Tex>. Where <Tex>{"F_y = 0"}</Tex> it may fail: the circle{" "}
          <Tex>{"x^2 + y^2 = 1"}</Tex> turns vertical at <Tex>{"(1, 0)"}</Tex>, and no function of <Tex>{"x"}</Tex>{" "}
          traces it there.
        </p>
      </Principle>
      <Example name="A circle">
        <p>
          On <Tex>{"x^2 + y^2 = 25"}</Tex> at <Tex>{"(3, 4)"}</Tex>, <Tex>{"y' = -\\frac{2x}{2y} = -\\frac{3}{4}"}</Tex>
          . The tangent is at right angles to the radius <Tex>{"(3, 4)"}</Tex>, whose slope is{" "}
          <Tex>{"\\frac{4}{3}"}</Tex>, as it should be: the tangent&rsquo;s direction <Tex>{"(1, y')"}</Tex> is at right
          angles to <Tex>{"\\nabla F"}</Tex>, which is what <Tex>{"F_x + F_y y' = 0"}</Tex> says.
        </p>
      </Example>
      <Principle name="Level surfaces">
        <p>
          The same argument works in three variables. Where <Tex>{"F(x, y, z) = c"}</Tex> defines <Tex>{"z"}</Tex> as a
          function of <Tex>{"x"}</Tex> and <Tex>{"y"}</Tex>, holding <Tex>{"y"}</Tex> still and differentiating in{" "}
          <Tex>{"x"}</Tex> gives <Tex>{"F_x + F_z z_x = 0"}</Tex>, so
        </p>
        <TexBlock>
          {
            "\\frac{\\partial z}{\\partial x} = -\\frac{F_x}{F_z}, \\qquad \\frac{\\partial z}{\\partial y} = -\\frac{F_y}{F_z},"
          }
        </TexBlock>
        <p>
          wherever <Tex>{"F_z \\neq 0"}</Tex>.
        </p>
      </Principle>
      <Gap>
        <p>
          Mind the minus sign. Along the curve <Tex>{"F"}</Tex> does not change, so the change <Tex>{"F_x\\,dx"}</Tex>{" "}
          must be cancelled by <Tex>{"F_y\\,dy"}</Tex>: if raising <Tex>{"x"}</Tex> raises <Tex>{"F"}</Tex>,{" "}
          <Tex>{"y"}</Tex> must move the way that lowers it.
        </p>
      </Gap>
      <Check>
        <p>
          Find the slope of the curve <Tex>{"x^3 + y^3 = 9"}</Tex> at <Tex>{"(1, 2)"}</Tex>.
        </p>
        <Answer>
          <p>
            <Tex>{"F_x = 3x^2 = 3"}</Tex> and <Tex>{"F_y = 3y^2 = 12"}</Tex>, so{" "}
            <Tex>{"y' = -\\frac{3}{12} = -\\frac{1}{4}"}</Tex>.
          </p>
        </Answer>
      </Check>
      <Slot id="cr-implicit" />

      <h2 className="text-h4">Prove it</h2>
      <Slot id="cr-prove" />

      <Next>
        <NextLesson id="mv-hessian">
          The Hessian: the matrix of second partial derivatives, the second-order Taylor expansion it gives, and how it
          tells a minimum from a maximum or a saddle.
        </NextLesson>
        <p>
          <strong className="font-medium">Backpropagation.</strong> A network&rsquo;s loss is a long composition, and
          its gradient is a long product of Jacobians. Backpropagation is the chain rule with the product worked out
          from the loss end, one layer at a time.
        </p>
        <p>
          <strong className="font-medium">Changes of variables in integrals.</strong> Polar coordinates come back when
          integrating: there the determinant of the change of variables&rsquo; Jacobian, <Tex>{"r"}</Tex>, measures how
          each small cell is stretched.
        </p>
      </Next>
    </>
  );
}

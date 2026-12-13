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
import { GradientCompass } from "@/components/viz/lazy";

/** Multivariable and matrix calculus, lesson 1: functions of several variables, partial derivatives and the gradient. */
export default function Body() {
  return (
    <>
      <p>
        A model&rsquo;s loss is one number, and it depends on every weight in the model at once: millions of inputs, one
        output. Single-variable calculus asked how <Tex>{"f(x)"}</Tex> changes as <Tex>{"x"}</Tex> moves. With many
        inputs there are many ways to move, and this lesson finds the rate of change along each of them from a handful
        of ordinary derivatives.
      </p>

      <h2 className="text-h4">Functions of several variables</h2>
      <Definition term="A function of several variables">
        <p>
          A function <Tex>{"f : \\mathbb{R}^n \\to \\mathbb{R}"}</Tex> gives a number{" "}
          <Tex>{"f(x) = f(x_1, \\dots, x_n)"}</Tex> for each point <Tex>{"x"}</Tex> of its domain. With two inputs its{" "}
          <em>graph</em> is the surface <Tex>{"z = f(x, y)"}</Tex> in <Tex>{"\\mathbb{R}^3"}</Tex>: above each point of
          the plane, at the height <Tex>{"f"}</Tex> gives it.
        </p>
      </Definition>
      <Definition term="Level sets">
        <p>
          The <em>level set</em> of <Tex>{"f"}</Tex> at height <Tex>{"c"}</Tex> is every point where{" "}
          <Tex>{"f(x) = c"}</Tex>. For two inputs it is usually a curve in the plane, a contour on a map; for three, a
          surface in space. A point has one value, so two different level sets never meet.
        </p>
      </Definition>
      <Example name="Three maps">
        <p>
          The level sets of <Tex>{"x^2 + y^2"}</Tex> are circles about the origin, <Tex>{"x^2 + y^2 = c"}</Tex> having
          radius <Tex>{"\\sqrt{c}"}</Tex>, and the graph is a bowl. Those of <Tex>{"x + 2y"}</Tex> are parallel lines,
          and the graph is a tilted plane. Those of <Tex>{"xy"}</Tex> are hyperbolas, with the two axes as the level set{" "}
          <Tex>{"xy = 0"}</Tex>, and the graph is a saddle: rising along <Tex>{"y = x"}</Tex>, falling along{" "}
          <Tex>{"y = -x"}</Tex>.
        </p>
      </Example>
      <Gap>
        <p>
          A level curve lives in the plane of the inputs, not on the surface. Where the level curves of a map crowd
          together, the surface is steep; where they spread out, it is gentle.
        </p>
      </Gap>
      <Check>
        <p>
          Where are the points of the level set <Tex>{"x^2 + y^2 - 6x = 0"}</Tex>?
        </p>
        <Answer>
          <p>
            Completing the square gives <Tex>{"(x - 3)^2 + y^2 = 9"}</Tex>: the circle of radius 3 about{" "}
            <Tex>{"(3, 0)"}</Tex>, which passes through the origin.
          </p>
        </Answer>
      </Check>
      <Slot id="pd-functions" />

      <h2 className="text-h4">Partial derivatives</h2>
      <Definition term="Partial derivative">
        <p>
          The partial derivative of <Tex>{"f(x, y)"}</Tex> with respect to <Tex>{"x"}</Tex> at <Tex>{"(a, b)"}</Tex> is
          the derivative of the slice <Tex>{"x \\mapsto f(x, b)"}</Tex>, with <Tex>{"y"}</Tex> held at <Tex>{"b"}</Tex>:
        </p>
        <TexBlock>
          {"\\frac{\\partial f}{\\partial x}(a, b) = \\lim_{h \\to 0} \\frac{f(a + h, b) - f(a, b)}{h}."}
        </TexBlock>
        <p>
          It is also written <Tex>{"f_x"}</Tex>. The partial derivative with respect to <Tex>{"y"}</Tex> holds{" "}
          <Tex>{"x"}</Tex> still instead, and with more variables, every variable but one is held still.
        </p>
      </Definition>
      <Principle name="Every other variable is a constant">
        <p>
          So the rules of single-variable calculus work unchanged: treat the other variables as numbers. For{" "}
          <Tex>{"f(x, y) = x^2y + \\sin y"}</Tex>,
        </p>
        <TexBlock>{"f_x = 2xy, \\qquad f_y = x^2 + \\cos y."}</TexBlock>
        <p>
          In <Tex>{"f_x"}</Tex>, the <Tex>{"y"}</Tex> in <Tex>{"x^2y"}</Tex> is a constant factor that stays, and{" "}
          <Tex>{"\\sin y"}</Tex> is a constant term that goes.
        </p>
      </Principle>
      <Example name="With the chain rule">
        <p>
          For <Tex>{"f(x, y) = e^{xy}"}</Tex>, the inside <Tex>{"xy"}</Tex> has derivative <Tex>{"y"}</Tex> in{" "}
          <Tex>{"x"}</Tex>, so <Tex>{"f_x = ye^{xy}"}</Tex>, and likewise <Tex>{"f_y = xe^{xy}"}</Tex>. At{" "}
          <Tex>{"(0, 3)"}</Tex>, <Tex>{"f_x = 3"}</Tex>: moving east, the surface climbs at slope 3.
        </p>
      </Example>
      <Gap>
        <p>
          Held still means constant, not zero. The <Tex>{"x"}</Tex>-derivative of <Tex>{"x^2y"}</Tex> is{" "}
          <Tex>{"2xy"}</Tex>; dropping the <Tex>{"y"}</Tex> to get <Tex>{"2x"}</Tex> treats it as 1, and dropping the
          term altogether treats it as 0.
        </p>
      </Gap>
      <Check>
        <p>
          Find both partial derivatives of <Tex>{"f(x, y) = \\frac{x}{y}"}</Tex>.
        </p>
        <Answer>
          <p>
            <Tex>{"f_x = \\frac{1}{y}"}</Tex>, and with <Tex>{"x"}</Tex> a constant,{" "}
            <Tex>{"f_y = -\\frac{x}{y^2}"}</Tex>.
          </p>
        </Answer>
      </Check>
      <Slot id="pd-partials" />

      <h2 className="text-h4">The gradient</h2>
      <Definition term="The gradient">
        <p>
          The gradient of <Tex>{"f : \\mathbb{R}^n \\to \\mathbb{R}"}</Tex> at a point is the vector of its partial
          derivatives there:
        </p>
        <TexBlock>
          {"\\nabla f = \\left(\\frac{\\partial f}{\\partial x_1}, \\dots, \\frac{\\partial f}{\\partial x_n}\\right)."}
        </TexBlock>
        <p>
          It lives in the space of the inputs, <Tex>{"\\mathbb{R}^n"}</Tex>, not on the graph: an arrow drawn on the map
          at the point.
        </p>
      </Definition>
      <Example name="The bowl">
        <p>
          For <Tex>{"f = x^2 + y^2"}</Tex>, <Tex>{"\\nabla f = (2x, 2y)"}</Tex>. At <Tex>{"(3, 4)"}</Tex> it is{" "}
          <Tex>{"(6, 8)"}</Tex>, pointing straight out from the origin, across the level circle through the point at a
          right angle, and of length 10.
        </p>
      </Example>
      <Principle name="The gradient is perpendicular to the level set">
        <p>
          Walk along a level curve and <Tex>{"f"}</Tex> stays the same, so its rate of change in the direction of the
          walk is 0. The next section shows that this rate is <Tex>{"\\nabla f \\cdot u"}</Tex>, so the gradient has dot
          product 0 with the curve&rsquo;s direction: it crosses every level curve at a right angle, pointing to higher
          values. The chain rule, two lessons on, makes the step from the walk to its direction exact.
        </p>
      </Principle>
      <Check>
        <p>
          The level curve of <Tex>{"f = x^2 + y^2"}</Tex> through <Tex>{"(3, 4)"}</Tex> is a circle. What is the slope
          of its tangent line there, from the gradient?
        </p>
        <Answer>
          <p>
            The tangent is perpendicular to <Tex>{"\\nabla f = (6, 8)"}</Tex>, so it runs along <Tex>{"(8, -6)"}</Tex>,
            with slope <Tex>{"-\\tfrac{3}{4}"}</Tex>: the radius has slope <Tex>{"\\tfrac{4}{3}"}</Tex>, and a tangent
            to a circle is perpendicular to the radius.
          </p>
        </Answer>
      </Check>
      <Slot id="pd-gradient" />

      <h2 className="text-h4">Directional derivatives</h2>
      <Definition term="Directional derivative">
        <p>
          For a unit vector <Tex>{"u"}</Tex>, the rate of change of <Tex>{"f"}</Tex> at <Tex>{"a"}</Tex> in the
          direction <Tex>{"u"}</Tex> is
        </p>
        <TexBlock>{"D_u f(a) = \\lim_{h \\to 0} \\frac{f(a + hu) - f(a)}{h}."}</TexBlock>
        <p>
          The partial derivatives are the cases <Tex>{"u = (1, 0)"}</Tex> and <Tex>{"u = (0, 1)"}</Tex>.
        </p>
      </Definition>
      <Theorem name="The directional derivative from the gradient">
        <p>
          If the partial derivatives of <Tex>{"f(x, y)"}</Tex> are continuous near <Tex>{"a"}</Tex>, then for every unit
          vector <Tex>{"u = (u_1, u_2)"}</Tex>,
        </p>
        <TexBlock>{"D_u f(a) = \\nabla f(a) \\cdot u = f_x(a)\\,u_1 + f_y(a)\\,u_2."}</TexBlock>
      </Theorem>
      <Proof>
        <p>
          Write <Tex>{"a = (a_1, a_2)"}</Tex> and go from <Tex>{"a"}</Tex> to <Tex>{"a + hu"}</Tex> in two moves, first
          in <Tex>{"y"}</Tex> and then in <Tex>{"x"}</Tex>:
        </p>
        <TexBlock>
          {
            "f(a + hu) - f(a) = \\big[f(a_1 + hu_1, a_2 + hu_2) - f(a_1, a_2 + hu_2)\\big] + \\big[f(a_1, a_2 + hu_2) - f(a_1, a_2)\\big]."
          }
        </TexBlock>
        <p>
          Each bracket changes one variable only, so the mean value theorem gives a point on each segment where the
          slope matches: the first bracket is <Tex>{"hu_1\\,f_x(c_1, a_2 + hu_2)"}</Tex> and the second{" "}
          <Tex>{"hu_2\\,f_y(a_1, c_2)"}</Tex>, with <Tex>{"c_1"}</Tex> between <Tex>{"a_1"}</Tex> and{" "}
          <Tex>{"a_1 + hu_1"}</Tex>, and <Tex>{"c_2"}</Tex> between <Tex>{"a_2"}</Tex> and <Tex>{"a_2 + hu_2"}</Tex>.
          Divide by <Tex>{"h"}</Tex> and let <Tex>{"h \\to 0"}</Tex>: both points close in on <Tex>{"a"}</Tex>, and the
          partial derivatives are continuous, so the quotient tends to <Tex>{"u_1 f_x(a) + u_2 f_y(a)"}</Tex>.
        </p>
      </Proof>
      <Theorem name="Steepest ascent">
        <p>
          If <Tex>{"\\nabla f(a) \\neq 0"}</Tex>, then <Tex>{"D_u f(a)"}</Tex> is largest when <Tex>{"u"}</Tex> points
          along <Tex>{"\\nabla f(a)"}</Tex>, where it equals <Tex>{"|\\nabla f(a)|"}</Tex>; smallest, at{" "}
          <Tex>{"-|\\nabla f(a)|"}</Tex>, when <Tex>{"u"}</Tex> points the opposite way; and 0 when <Tex>{"u"}</Tex> is
          perpendicular to it.
        </p>
      </Theorem>
      <Proof>
        <p>
          With <Tex>{"\\theta"}</Tex> the angle between them,{" "}
          <Tex>{"\\nabla f \\cdot u = |\\nabla f|\\,|u|\\cos\\theta = |\\nabla f|\\cos\\theta"}</Tex>, since{" "}
          <Tex>{"u"}</Tex> is a unit vector. The cosine is 1 at <Tex>{"\\theta = 0"}</Tex>, <Tex>{"-1"}</Tex> at{" "}
          <Tex>{"\\theta = \\pi"}</Tex> and 0 at a right angle.
        </p>
      </Proof>
      <Example name="Climbing x²y">
        <p>
          For <Tex>{"f = x^2y"}</Tex> at <Tex>{"(1, 2)"}</Tex>, <Tex>{"\\nabla f = (2xy, x^2) = (4, 1)"}</Tex>. In the
          direction <Tex>{"u = (\\tfrac{3}{5}, \\tfrac{4}{5})"}</Tex>,{" "}
          <Tex>{"D_u f = \\tfrac{12}{5} + \\tfrac{4}{5} = \\tfrac{16}{5}"}</Tex>. No direction does better than{" "}
          <Tex>{"|\\nabla f| = \\sqrt{17} \\approx 4.12"}</Tex>, along <Tex>{"(4, 1)"}</Tex> itself.
        </p>
      </Example>
      <Interactive name="Gradient and level curves">
        <p className="text-body text-ink-secondary">
          Pick a function, a point and a direction. The level curve through the point is drawn solid: turn the direction
          until the rate is largest, and see that it then points along the gradient, at right angles to that curve.
        </p>
        <GradientCompass />
      </Interactive>
      <Gap>
        <p>
          The formula needs a unit vector. To find the rate towards <Tex>{"v = (3, 4)"}</Tex>, use{" "}
          <Tex>{"u = v / |v| = (\\tfrac{3}{5}, \\tfrac{4}{5})"}</Tex>; dotting with <Tex>{"v"}</Tex> itself gives five
          times the rate.
        </p>
      </Gap>
      <Check>
        <p>
          For <Tex>{"f = 3x - 4y"}</Tex>, which way does <Tex>{"f"}</Tex> rise fastest, and how fast?
        </p>
        <Answer>
          <p>
            <Tex>{"\\nabla f = (3, -4)"}</Tex> everywhere, so the steepest direction is{" "}
            <Tex>{"(\\tfrac{3}{5}, -\\tfrac{4}{5})"}</Tex> and the rate is <Tex>{"|\\nabla f| = 5"}</Tex>.
          </p>
        </Answer>
      </Check>
      <Slot id="pd-directional" />

      <h2 className="text-h4">Prove it</h2>
      <Slot id="pd-prove" />

      <Next>
        <NextLesson id="mv-differentiability">
          The derivative as a linear map: the tangent plane, the best linear approximation near a point, and the
          Jacobian matrix of a function with many outputs as well as many inputs.
        </NextLesson>
        <p>
          <strong className="font-medium">Gradient descent.</strong> Stepping against the gradient is the steepest way
          down, so gradient descent in many variables takes <Tex>{"x - \\eta\\nabla f(x)"}</Tex>, as the one-variable
          rule took <Tex>{"x - \\eta f'(x)"}</Tex>. Its lesson in this module asks how large <Tex>{"\\eta"}</Tex> may
          be.
        </p>
        <p>
          <strong className="font-medium">Training.</strong> A network&rsquo;s gradient has one entry for every weight.
          Backpropagation, later in this module, finds them all for little more than the cost of working out the loss
          once.
        </p>
      </Next>
    </>
  );
}

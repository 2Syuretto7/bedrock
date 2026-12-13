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
import { PolarCells } from "@/components/viz/lazy";

/** Multivariable and matrix calculus, lesson 10: double integrals, change of variables and the Gaussian integral. */
export default function Body() {
  return (
    <>
      <p>
        A probability spread over two quantities, the mass of a plate, the expected loss over all inputs: each adds up a
        function over a region of the plane or of space. The integral of one variable did this over an interval, as a
        limit of sums of thin strips. In several variables the strips become small squares or boxes, and the work is
        done one variable at a time.
      </p>

      <h2 className="text-h4">Double integrals</h2>
      <Definition term="Double integral">
        <p>
          For <Tex>{"f"}</Tex> on a rectangle <Tex>{"R = [a, b] \\times [c, d]"}</Tex>, cut <Tex>{"R"}</Tex> into small
          rectangles of area <Tex>{"\\Delta A"}</Tex>, take <Tex>{"f"}</Tex> at a point of each, and add up{" "}
          <Tex>{"f \\, \\Delta A"}</Tex>. The <em>double integral</em> <Tex>{"\\iint_R f \\, dA"}</Tex> is the limit of
          these sums as the rectangles shrink, when it exists, as it does for continuous <Tex>{"f"}</Tex>. For a region{" "}
          <Tex>{"D"}</Tex> that is not a rectangle, integrate over a rectangle holding it the function that is{" "}
          <Tex>{"f"}</Tex> on <Tex>{"D"}</Tex> and 0 outside. A <em>triple integral</em> over a solid uses small boxes
          of volume <Tex>{"\\Delta V"}</Tex>.
        </p>
      </Definition>
      <Principle name="One variable at a time">
        <p>
          For continuous <Tex>{"f"}</Tex> on a rectangle, the double integral is an <em>iterated integral</em>, in
          either order (Fubini&apos;s theorem):
        </p>
        <TexBlock>
          {
            "\\iint_R f\\, dA = \\int_a^b \\left( \\int_c^d f(x, y)\\, dy \\right) dx = \\int_c^d \\left( \\int_a^b f(x, y)\\, dx \\right) dy."
          }
        </TexBlock>
        <p>
          The inner integral holds <Tex>{"x"}</Tex> still, as a partial derivative does. Over the region between two
          curves, <Tex>{"D = \\{a \\le x \\le b,\\ g_1(x) \\le y \\le g_2(x)\\}"}</Tex>, the inner limits depend on{" "}
          <Tex>{"x"}</Tex>: <Tex>{"\\int_a^b \\int_{g_1(x)}^{g_2(x)} f(x, y)\\, dy\\, dx"}</Tex>. A triple integral is
          three single integrals in turn.
        </p>
      </Principle>
      <Example name="Over a triangle">
        <p>
          Integrate <Tex>{"f = x + y"}</Tex> over the triangle <Tex>{"0 \\le y \\le x \\le 1"}</Tex>. For each{" "}
          <Tex>{"x"}</Tex>, <Tex>{"y"}</Tex> runs from 0 to <Tex>{"x"}</Tex>:
        </p>
        <TexBlock>
          {
            "\\int_0^1 \\int_0^x (x + y)\\, dy\\, dx = \\int_0^1 \\left( x^2 + \\tfrac{x^2}{2} \\right) dx = \\int_0^1 \\tfrac32 x^2\\, dx = \\tfrac12."
          }
        </TexBlock>
      </Example>
      <Theorem name="A product splits">
        <p>
          If <Tex>{"g"}</Tex> and <Tex>{"h"}</Tex> are continuous, then
        </p>
        <TexBlock>
          {
            "\\iint_{[a, b] \\times [c, d]} g(x)\\,h(y)\\, dA = \\left(\\int_a^b g(x)\\, dx\\right)\\left(\\int_c^d h(y)\\, dy\\right)."
          }
        </TexBlock>
      </Theorem>
      <Proof>
        <p>
          Integrate in <Tex>{"y"}</Tex> first. With <Tex>{"x"}</Tex> held still, <Tex>{"g(x)"}</Tex> is a constant, so{" "}
          <Tex>{"\\int_c^d g(x)h(y)\\, dy = g(x) H"}</Tex>, where <Tex>{"H = \\int_c^d h(y)\\, dy"}</Tex>. Then{" "}
          <Tex>{"\\int_a^b g(x) H\\, dx = H \\int_a^b g(x)\\, dx"}</Tex>, as <Tex>{"H"}</Tex> is a constant too.
        </p>
      </Proof>
      <Gap>
        <p>
          Swapping the order of an integral over a region that is not a rectangle changes the limits, not just their
          places. Over <Tex>{"0 \\le y \\le x \\le 1"}</Tex>, integrating in <Tex>{"x"}</Tex> first runs{" "}
          <Tex>{"x"}</Tex> from <Tex>{"y"}</Tex> to 1: draw the region and read the limits off it.
        </p>
      </Gap>
      <Check>
        <p>
          Work out <Tex>{"\\int_0^2 \\int_0^3 xy^2\\, dy\\, dx"}</Tex>.
        </p>
        <Answer>
          <p>
            The integrand is a product: <Tex>{"\\int_0^2 x\\, dx \\cdot \\int_0^3 y^2\\, dy = 2 \\cdot 9 = 18"}</Tex>.
          </p>
        </Answer>
      </Check>
      <Slot id="mi-double" />

      <h2 className="text-h4">Change of variables</h2>
      <p>
        A map <Tex>{"T(u, v) = (x, y)"}</Tex> takes a small rectangle of sides <Tex>{"du"}</Tex> and <Tex>{"dv"}</Tex>{" "}
        to a small curved patch. Near a point, <Tex>{"T"}</Tex> is its linearisation, so the patch is nearly the
        parallelogram spanned by <Tex>{"\\tfrac{\\partial T}{\\partial u} du"}</Tex> and{" "}
        <Tex>{"\\tfrac{\\partial T}{\\partial v} dv"}</Tex>, the columns of the Jacobian times the sides. Its area is{" "}
        <Tex>{"|\\det J_T|\\, du\\, dv"}</Tex>.
      </p>
      <Principle name="Change of variables">
        <p>
          If <Tex>{"T"}</Tex> maps a region <Tex>{"S"}</Tex> one to one onto <Tex>{"D"}</Tex>, with continuous partial
          derivatives, then
        </p>
        <TexBlock>{"\\iint_D f(x, y)\\, dx\\, dy = \\iint_S f(T(u, v))\\, |\\det J_T(u, v)|\\, du\\, dv."}</TexBlock>
        <p>
          The factor <Tex>{"|\\det J_T|"}</Tex> is how much <Tex>{"T"}</Tex> stretches area near each point. In one
          variable it is substitution&apos;s <Tex>{"dx = g'(u)\\, du"}</Tex>; for a linear map <Tex>{"T(u) = Au"}</Tex>{" "}
          it is the constant <Tex>{"|\\det A|"}</Tex>.
        </p>
      </Principle>
      <Theorem name="Polar coordinates">
        <p>
          For <Tex>{"x = r\\cos\\theta"}</Tex>, <Tex>{"y = r\\sin\\theta"}</Tex>, <Tex>{"|\\det J| = r"}</Tex>, so{" "}
          <Tex>{"dA = r\\, dr\\, d\\theta"}</Tex>.
        </p>
      </Theorem>
      <Proof>
        <p>
          The Jacobian of <Tex>{"(r, \\theta) \\mapsto (r\\cos\\theta, r\\sin\\theta)"}</Tex> has columns{" "}
          <Tex>{"(\\cos\\theta, \\sin\\theta)"}</Tex> and <Tex>{"(-r\\sin\\theta, r\\cos\\theta)"}</Tex>, so its
          determinant is <Tex>{"r\\cos^2\\theta + r\\sin^2\\theta = r"}</Tex>, which is positive for{" "}
          <Tex>{"r > 0"}</Tex>.
        </p>
      </Proof>
      <Example name="A disc">
        <p>
          The disc of radius <Tex>{"R"}</Tex> is <Tex>{"0 \\le r \\le R"}</Tex>,{" "}
          <Tex>{"0 \\le \\theta \\le 2\\pi"}</Tex>. Its area is{" "}
          <Tex>{"\\int_0^{2\\pi}\\int_0^R r\\, dr\\, d\\theta = 2\\pi \\cdot \\tfrac{R^2}{2} = \\pi R^2"}</Tex>, and{" "}
          <Tex>
            {"\\iint (x^2 + y^2)\\, dA = \\int_0^{2\\pi}\\int_0^R r^3\\, dr\\, d\\theta = \\tfrac{\\pi R^4}{2}"}
          </Tex>
          .
        </p>
      </Example>
      <Interactive name="Polar cells">
        <p className="text-body text-ink-secondary">
          Cut a disc into polar cells and compare a cell&apos;s area with <Tex>{"\\Delta r\\, \\Delta\\theta"}</Tex> and
          with <Tex>{"r\\, \\Delta r\\, \\Delta\\theta"}</Tex>. Then watch the sum of{" "}
          <Tex>{"e^{-r^2} r\\, \\Delta r\\, \\Delta\\theta"}</Tex> close in on the exact integral as the cells shrink,
          and the exact integral close in on <Tex>{"\\pi"}</Tex> as the disc grows.
        </p>
        <PolarCells />
      </Interactive>
      <Gap>
        <p>
          The factor is the absolute value of the determinant, and it is easily forgotten: without the <Tex>{"r"}</Tex>,
          the area of the unit disc would come out as <Tex>{"2\\pi"}</Tex>. A map that folds the region over itself is
          not one to one, and the formula then counts some points twice.
        </p>
      </Gap>
      <Check>
        <p>
          What is <Tex>{"|\\det J|"}</Tex> for the map <Tex>{"(u, v) \\mapsto (2u + v,\\ u - v)"}</Tex>, and what is the
          area of the image of the unit square?
        </p>
        <Answer>
          <p>
            <Tex>{"J"}</Tex> has rows <Tex>{"(2, 1)"}</Tex> and <Tex>{"(1, -1)"}</Tex>, so{" "}
            <Tex>{"\\det J = -2 - 1 = -3"}</Tex> and <Tex>{"|\\det J| = 3"}</Tex>. The image has area 3.
          </p>
        </Answer>
      </Check>
      <Slot id="mi-change" />

      <h2 className="text-h4">The Gaussian integral</h2>
      <p>
        The function <Tex>{"e^{-x^2}"}</Tex> has no antiderivative made of the functions met so far, so the fundamental
        theorem cannot find <Tex>{"\\int e^{-x^2}\\, dx"}</Tex>. Over the whole line, though, a trick in two dimensions
        does.
      </p>
      <Theorem name="The Gaussian integral">
        <TexBlock>{"\\int_{-\\infty}^{\\infty} e^{-x^2}\\, dx = \\sqrt{\\pi}."}</TexBlock>
      </Theorem>
      <Proof>
        <p>
          The integral converges, by comparison with <Tex>{"e^{-|x|}"}</Tex> for <Tex>{"|x| \\ge 1"}</Tex>; call it{" "}
          <Tex>{"I"}</Tex>, and let <Tex>{"I_R = \\int_{-R}^{R} e^{-x^2} dx"}</Tex>. By the product theorem,{" "}
          <Tex>{"I_R^2 = \\iint_{[-R, R]^2} e^{-(x^2 + y^2)}\\, dA"}</Tex>. The square holds the disc of radius{" "}
          <Tex>{"R"}</Tex> and lies in the disc of radius <Tex>{"R\\sqrt2"}</Tex>, and the integrand is positive, so{" "}
          <Tex>{"I_R^2"}</Tex> lies between the integrals over these discs. In polar coordinates the integral over the
          disc of radius <Tex>{"\\rho"}</Tex> is{" "}
          <Tex>
            {
              "\\int_0^{2\\pi}\\int_0^\\rho e^{-r^2} r\\, dr\\, d\\theta = 2\\pi \\left[-\\tfrac12 e^{-r^2}\\right]_0^\\rho = \\pi(1 - e^{-\\rho^2})"
            }
          </Tex>
          . Both bounds tend to <Tex>{"\\pi"}</Tex> as <Tex>{"R \\to \\infty"}</Tex>, so <Tex>{"I^2 = \\pi"}</Tex>, and
          as <Tex>{"I > 0"}</Tex>, <Tex>{"I = \\sqrt{\\pi}"}</Tex>.
        </p>
      </Proof>
      <Principle name="Every Gaussian">
        <p>
          Substituting <Tex>{"x = \\sigma\\sqrt2\\, u"}</Tex>, so <Tex>{"dx = \\sigma\\sqrt2\\, du"}</Tex>, gives
        </p>
        <TexBlock>{"\\int_{-\\infty}^{\\infty} e^{-x^2/2\\sigma^2}\\, dx = \\sigma\\sqrt{2\\pi},"}</TexBlock>
        <p>
          so <Tex>{"\\frac{1}{\\sigma\\sqrt{2\\pi}} e^{-(x - \\mu)^2/2\\sigma^2}"}</Tex> has integral 1: it is the
          density of the normal distribution, which is also the distribution of greatest entropy with a given variance,
          found by multipliers as in the last lesson. In <Tex>{"n"}</Tex> dimensions the integrand{" "}
          <Tex>{"e^{-\\|x\\|^2}"}</Tex> is a product of <Tex>{"n"}</Tex> one-variable ones, so its integral is{" "}
          <Tex>{"\\pi^{n/2}"}</Tex>.
        </p>
      </Principle>
      <Example name="A Gaussian moment">
        <p>
          By parts, with <Tex>{"u = x"}</Tex> and <Tex>{"dv = x e^{-x^2}\\, dx"}</Tex>,{" "}
          <Tex>{"\\int x^2 e^{-x^2} dx = \\left[-\\tfrac{x}{2} e^{-x^2}\\right] + \\tfrac12 \\int e^{-x^2} dx"}</Tex>.
          Over the whole line the bracket vanishes, so{" "}
          <Tex>{"\\int_{-\\infty}^{\\infty} x^2 e^{-x^2} dx = \\tfrac{\\sqrt\\pi}{2}"}</Tex>.
        </p>
      </Example>
      <Gap>
        <p>
          Only the integral over the whole line is <Tex>{"\\sqrt\\pi"}</Tex>. Over a finite interval, such as{" "}
          <Tex>{"[0, 1]"}</Tex>, there is no such closed form, and the value comes from tables or numerical integration.
        </p>
      </Gap>
      <Check>
        <p>
          What is <Tex>{"\\int_0^\\infty e^{-x^2}\\, dx"}</Tex>?
        </p>
        <Answer>
          <p>
            <Tex>{"e^{-x^2}"}</Tex> is even, so the half line carries half the whole:{" "}
            <Tex>{"\\tfrac{\\sqrt\\pi}{2} \\approx 0.886"}</Tex>.
          </p>
        </Answer>
      </Check>
      <Slot id="mi-gaussian" />

      <h2 className="text-h4">Prove it</h2>
      <Slot id="mi-prove" />

      <Next>
        <NextLesson id="design-abstraction">
          Software design and code review begins: hiding each decision that may change behind an interface, and counting
          how tightly modules are tied to one another.
        </NextLesson>
        <p>
          <strong className="font-medium">Probability.</strong> Probabilities of continuous quantities are integrals of
          densities, expectations are integrals of the quantity times its density, and the normal distribution, with its
          constant <Tex>{"1/\\sigma\\sqrt{2\\pi}"}</Tex>, is everywhere. Two quantities at once need double integrals,
          and changing variables is how the density of a transformed quantity is found.
        </p>
        <p>
          <strong className="font-medium">Machine learning.</strong> A model&apos;s expected loss is an integral over
          all inputs; sampling approximates it, which is what training on batches does. Normalising flows, models that
          generate data by transforming noise, track the density with the Jacobian determinant of each step.
        </p>
        <p>
          <strong className="font-medium">The mini-capstone.</strong> Multivariable and matrix calculus ends in written
          work across the module: gradients and Jacobians, the chain rule and the Hessian, matrix calculus and
          backpropagation, automatic differentiation, descent and conditioning, Lagrange multipliers and multiple
          integrals.
        </p>
      </Next>
    </>
  );
}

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
import { Tex, TexBlock } from "@/components/maths/tex";
import { Slot } from "@/components/lesson/slot";
import { ParabolaExplorer, PolynomialRoots } from "@/components/viz/lazy";

/** Functions and graphs, lesson 4: the vertex of a parabola, polynomials, and the factor theorem. */
export default function Body() {
  return (
    <>
      <p>
        The last lesson found where a quadratic is 0. This one draws the whole curve: where it turns, how high or low it
        goes, and the line it is symmetrical about. Then it goes past squares, to polynomials with cubes and higher
        powers, whose graphs bend more than once, and to the theorem that turns each of their roots into a factor.
      </p>

      <h2 className="text-h4">The vertex</h2>
      <Interactive name="Shape a parabola">
        <p className="text-body text-ink-secondary">
          Change b and c. The parabola keeps its shape and slides about; watch where it meets the x-axis, where its
          lowest point goes, and the two ways of writing it beside the graph.
        </p>
        <ParabolaExplorer />
      </Interactive>
      <Definition term="Vertex">
        <p>
          The vertex of a parabola <Tex>{"y = ax^2 + bx + c"}</Tex> is the point where it turns: its lowest point when{" "}
          <Tex>{"a > 0"}</Tex>, and its highest when <Tex>{"a < 0"}</Tex>. The parabola is symmetrical about the
          vertical line through its vertex, the line of symmetry.
        </p>
      </Definition>
      <Principle name="Vertex form">
        <p>
          Completing the square writes a quadratic in vertex form, <Tex>{"a(x - h)^2 + k"}</Tex>. With{" "}
          <Tex>{"a = 1"}</Tex>, halve <Tex>{"b"}</Tex> as before: <Tex>{"x^2 - 6x + 11 = (x - 3)^2 + 2"}</Tex>, since{" "}
          <Tex>{"(x - 3)^2 = x^2 - 6x + 9"}</Tex>. With another <Tex>{"a"}</Tex>, take it out of the terms with{" "}
          <Tex>{"x"}</Tex> first, then complete the square inside the bracket.
        </p>
      </Principle>
      <Slot id="vx-complete" />
      <Theorem name="The least value">
        <p>
          For any numbers <Tex>{"h"}</Tex> and <Tex>{"k"}</Tex>, the least value of <Tex>{"(x - h)^2 + k"}</Tex> is{" "}
          <Tex>{"k"}</Tex>, and it is reached at <Tex>{"x = h"}</Tex> and nowhere else.
        </p>
      </Theorem>
      <Proof>
        <p>
          A square is never negative, so <Tex>{"(x - h)^2 \\geq 0"}</Tex> and the whole is at least <Tex>{"k"}</Tex>. It
          equals <Tex>{"k"}</Tex> exactly when <Tex>{"(x - h)^2 = 0"}</Tex>, which by the product theorem, with both
          factors <Tex>{"x - h"}</Tex>, means <Tex>{"x = h"}</Tex>.
        </p>
      </Proof>
      <p>
        So <Tex>{"y = (x - h)^2 + k"}</Tex> has its vertex at <Tex>{"(h, k)"}</Tex>, and the parabola{" "}
        <Tex>{"y = (x - 3)^2 + 2"}</Tex> has its lowest point at <Tex>{"(3, 2)"}</Tex>: its range is every number from 2
        up, and it never meets the x-axis. Multiplying by a negative <Tex>{"a"}</Tex> turns the square over, so{" "}
        <Tex>{"k - (x - h)^2"}</Tex> has its greatest value, <Tex>{"k"}</Tex>, at <Tex>{"x = h"}</Tex>.
      </p>
      <Slot id="vx-vertex" />
      <Example name="How high the ball goes">
        <p>
          The ball thrown at 20 metres a second is <Tex>{"20t - 5t^2"}</Tex> metres high. Take <Tex>{"-5"}</Tex> out and
          complete the square inside:{" "}
          <Tex>{"20t - 5t^2 = -5(t^2 - 4t) = -5\\big((t - 2)^2 - 4\\big) = 20 - 5(t - 2)^2"}</Tex>. The square is never
          negative, so the height is never more than 20 metres, and it is exactly 20 at <Tex>{"t = 2"}</Tex>, halfway
          between the times it is on the ground, 0 and 4.
        </p>
      </Example>
      <Picture>
        <p>
          The line of symmetry is <Tex>{"x = -\\tfrac{b}{2a}"}</Tex>, and when there are two roots it lies halfway
          between them, as the parabola is a mirror image of itself. The roots of <Tex>{"x^2 - x - 6"}</Tex>, 3 and{" "}
          <Tex>{"-2"}</Tex>, are each 2.5 from <Tex>{"x = 0.5"}</Tex>.
        </p>
      </Picture>
      <Slot id="vx-symmetry" />

      <h2 className="text-h4">Polynomials</h2>
      <Definition term="Polynomial, degree and leading term">
        <p>
          A polynomial is a sum of terms <Tex>{"a_k x^k"}</Tex>, each a number times a whole-number power of{" "}
          <Tex>{"x"}</Tex>. Its degree is the highest power with a coefficient that is not 0, and that term is its
          leading term. So <Tex>{"3x^4 - x + 2"}</Tex> has degree 4 and leading term <Tex>{"3x^4"}</Tex>; a line{" "}
          <Tex>{"mx + c"}</Tex> with <Tex>{"m \\neq 0"}</Tex> has degree 1, a quadratic degree 2, and a cubic degree 3.
        </p>
      </Definition>
      <p>
        Multiplying two polynomials multiplies their leading terms, so the degrees add:{" "}
        <Tex>{"(x^2 + 1)(2x^3 - x)"}</Tex> has leading term <Tex>{"2x^5"}</Tex> and degree 5.
      </p>
      <Slot id="pl-degree" />
      <Principle name="The ends of the graph">
        <p>
          Far from 0, the leading term outweighs all the others together: at <Tex>{"x = 100"}</Tex>, <Tex>{"x^3"}</Tex>{" "}
          is a million while <Tex>{"-4x"}</Tex> is only <Tex>{"-400"}</Tex>. So at its two ends a graph goes the way its
          leading term does. An even degree goes the same way at both ends, up when the leading coefficient is positive;
          an odd degree goes opposite ways, falling to the left and rising to the right when the leading coefficient is
          positive.
        </p>
      </Principle>
      <Interactive name="Build a polynomial from its roots">
        <p className="text-body text-ink-secondary">
          Choose the roots and the sign in front, and watch the polynomial expand, its graph pass through the roots, and
          its ends follow the leading term. Then move Try x and see when x minus that number is a factor.
        </p>
        <PolynomialRoots />
      </Interactive>
      <Example name="A cubic from its factors">
        <p>
          <Tex>{"x^3 - 4x = x(x^2 - 4) = x(x - 2)(x + 2)"}</Tex>, so its roots are <Tex>{"-2"}</Tex>, 0 and 2. Its
          degree is 3 and its leading coefficient is 1, so its graph falls to the left and rises to the right, crossing
          the x-axis at each root, up through <Tex>{"-2"}</Tex>, down through 0, and up through 2.
        </p>
      </Example>
      <Slot id="pl-ends" />
      <Gap>
        <p>
          The degree is the highest power present, not the first one written, nor the number of terms:{" "}
          <Tex>{"5 + 2x - x^4"}</Tex> has degree 4 and leading coefficient <Tex>{"-1"}</Tex>, so its graph falls at both
          ends. And a root repeated in the factors is one root on the graph: <Tex>{"(x - 1)^2(x + 2)"}</Tex> has two
          roots, 1 and <Tex>{"-2"}</Tex>, touching the axis at 1 rather than crossing it.
        </p>
      </Gap>
      <Slot id="pl-roots" />

      <h2 className="text-h4">The factor theorem</h2>
      <Theorem name="The factor theorem">
        <p>
          For a polynomial <Tex>{"p"}</Tex> and a number <Tex>{"a"}</Tex>, <Tex>{"p(a) = 0"}</Tex> exactly when{" "}
          <Tex>{"x - a"}</Tex> is a factor of <Tex>{"p"}</Tex>: when <Tex>{"p(x) = (x - a)\\,q(x)"}</Tex> for some
          polynomial <Tex>{"q"}</Tex>.
        </p>
      </Theorem>
      <Proof>
        <p>
          First, for every whole number <Tex>{"k \\geq 1"}</Tex>, <Tex>{"x^k - a^k"}</Tex> has the factor{" "}
          <Tex>{"x - a"}</Tex>, since expanding
        </p>
        <TexBlock>{"(x - a)(x^{k-1} + x^{k-2}a + \\cdots + x a^{k-2} + a^{k-1})"}</TexBlock>
        <p>
          gives <Tex>{"x^k"}</Tex> and <Tex>{"-a^k"}</Tex> while every other term appears once with each sign and
          cancels. Now write <Tex>{"p(x) = c_n x^n + \\cdots + c_1 x + c_0"}</Tex>. Then
        </p>
        <TexBlock>{"p(x) - p(a) = c_n(x^n - a^n) + \\cdots + c_1(x - a),"}</TexBlock>
        <p>
          the <Tex>{"c_0"}</Tex> terms cancelling, and each bracket has the factor <Tex>{"x - a"}</Tex>, so{" "}
          <Tex>{"p(x) - p(a) = (x - a)\\,q(x)"}</Tex> for a polynomial <Tex>{"q"}</Tex>. If <Tex>{"p(a) = 0"}</Tex>,
          that says <Tex>{"p(x) = (x - a)\\,q(x)"}</Tex>. Conversely, if <Tex>{"p(x) = (x - a)\\,q(x)"}</Tex>, then{" "}
          <Tex>{"p(a) = 0 \\times q(a) = 0"}</Tex>.
        </p>
      </Proof>
      <Slot id="ft-test" />
      <Example name="Factorising a cubic">
        <p>
          For <Tex>{"p(x) = x^3 - 6x^2 + 11x - 6"}</Tex>, try small numbers: <Tex>{"p(1) = 1 - 6 + 11 - 6 = 0"}</Tex>,
          so <Tex>{"x - 1"}</Tex> is a factor and <Tex>{"p(x) = (x - 1)(x^2 + sx + t)"}</Tex>. Expanding the right gives{" "}
          <Tex>{"x^3 + (s - 1)x^2 + (t - s)x - t"}</Tex>, and matching the numbers gives <Tex>{"t = 6"}</Tex> and{" "}
          <Tex>{"s = -5"}</Tex>, with <Tex>{"t - s = 11"}</Tex> as a check. So{" "}
          <Tex>{"p(x) = (x - 1)(x^2 - 5x + 6) = (x - 1)(x - 2)(x - 3)"}</Tex>, with roots 1, 2 and 3.
        </p>
      </Example>
      <Principle name="Which numbers to try">
        <p>
          When the coefficients are whole numbers and the leading one is 1, a whole-number root <Tex>{"a"}</Tex> must
          divide the constant term: <Tex>{"p(a) = 0"}</Tex> makes <Tex>{"c_0"}</Tex> equal to <Tex>{"-a"}</Tex> times a
          whole number. So for <Tex>{"x^3 - 6x^2 + 11x - 6"}</Tex> the only whole numbers worth trying are the divisors
          of 6, with either sign.
        </p>
      </Principle>
      <Slot id="ft-factorise" />
      <Principle name="At most n roots">
        <p>
          A polynomial of degree <Tex>{"n"}</Tex> has at most <Tex>{"n"}</Tex> roots. Each root <Tex>{"a"}</Tex> takes
          out a factor <Tex>{"x - a"}</Tex> and leaves a polynomial of degree one less, whose roots are the remaining
          ones, by the product theorem; after <Tex>{"n"}</Tex> roots the degree has fallen to 0, and a non-zero number
          has no roots at all. So a quadratic has at most two roots and a cubic at most three, and a cubic, whose ends
          go opposite ways, crosses the x-axis at least once.
        </p>
      </Principle>
      <Slot id="ft-parameter" />
      <Check>
        <p>
          Find every root of <Tex>{"x^3 + x^2 - 10x + 8"}</Tex>.
        </p>
        <Answer>
          <p>
            The whole-number roots must divide 8. Trying 1: <Tex>{"1 + 1 - 10 + 8 = 0"}</Tex>, so <Tex>{"x - 1"}</Tex>{" "}
            is a factor. Matching numbers as above,{" "}
            <Tex>{"x^3 + x^2 - 10x + 8 = (x - 1)(x^2 + 2x - 8) = (x - 1)(x - 2)(x + 4)"}</Tex>. So the roots are 1, 2
            and <Tex>{"-4"}</Tex>, and a cubic has no more than three.
          </p>
        </Answer>
      </Check>

      <Next>
        <NextLesson id="fn-composition">Doing one function after another, and undoing one.</NextLesson>
        <p>
          <strong className="font-medium">Least squares.</strong> Fit a line to data by choosing it to make the sum of
          squared errors smallest. With one setting to choose, that sum is a parabola in it, and the best setting is its
          vertex, found by completing the square.
        </p>
        <p>
          <strong className="font-medium">Limits and derivatives.</strong> In calculus, a polynomial&rsquo;s limit at a
          point is its value there, a fraction that gives 0 over 0 at <Tex>{"a"}</Tex> is simplified by the factor{" "}
          <Tex>{"x - a"}</Tex> the factor theorem promises, and a polynomial is differentiated term by term.
        </p>
      </Next>
    </>
  );
}

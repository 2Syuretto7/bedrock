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
import { Tex, TexBlock } from "@/components/maths/tex";
import { Slot } from "@/components/lesson/slot";
import { ParabolaExplorer } from "@/components/viz/lazy";

/** Functions and graphs, lesson 3: quadratics, their roots and their vertex. */
export default function Body() {
  return (
    <>
      <p>
        Throw a ball straight up at 20 metres a second and, after <Tex>{"t"}</Tex> seconds, it is about{" "}
        <Tex>{"20t - 5t^2"}</Tex> metres high. That rule has a square in it, so its graph is not a straight line but a
        curve that rises, turns and falls: a parabola. Two questions matter about it, and this lesson answers both: when
        is the ball at ground level, and how high does it go?
      </p>

      <h2 className="text-h4">Roots</h2>
      <Definition term="Quadratic and root">
        <p>
          A quadratic is a function <Tex>{"f(x) = ax^2 + bx + c"}</Tex> with <Tex>{"a \\neq 0"}</Tex>; this lesson keeps
          to <Tex>{"a = 1"}</Tex>. A root of <Tex>{"f"}</Tex> is an input with <Tex>{"f(x) = 0"}</Tex>. On the graph,
          the roots are where the curve meets the x-axis.
        </p>
      </Definition>
      <Theorem name="A product is 0 only when a factor is">
        <p>
          For any numbers <Tex>{"p"}</Tex> and <Tex>{"q"}</Tex>, if <Tex>{"pq = 0"}</Tex> then <Tex>{"p = 0"}</Tex> or{" "}
          <Tex>{"q = 0"}</Tex>.
        </p>
      </Theorem>
      <Proof>
        <p>
          If <Tex>{"p = 0"}</Tex> there is nothing to show. Otherwise <Tex>{"p \\neq 0"}</Tex>, so both sides of{" "}
          <Tex>{"pq = 0"}</Tex> may be divided by <Tex>{"p"}</Tex>, which leaves <Tex>{"q = 0 \\div p = 0"}</Tex>.
          Either way, one of the two is 0.
        </p>
      </Proof>
      <Principle name="Factorising x² + bx + c">
        <p>
          Expanding <Tex>{"(x + p)(x + q)"}</Tex> gives <Tex>{"x^2 + (p + q)x + pq"}</Tex>. So to factorise{" "}
          <Tex>{"x^2 + bx + c"}</Tex>, look for two numbers that multiply to <Tex>{"c"}</Tex> and add to{" "}
          <Tex>{"b"}</Tex>. For <Tex>{"x^2 + 5x + 6"}</Tex> they are 2 and 3, so it is <Tex>{"(x + 2)(x + 3)"}</Tex>.
          Check by expanding.
        </p>
      </Principle>
      <Example name="Signs">
        <p>
          For <Tex>{"x^2 - x - 6"}</Tex>, the pair must multiply to <Tex>{"-6"}</Tex>, so one is negative, and add to{" "}
          <Tex>{"-1"}</Tex>: they are <Tex>{"-3"}</Tex> and 2. So <Tex>{"x^2 - x - 6 = (x - 3)(x + 2)"}</Tex>.
        </p>
      </Example>
      <Slot id="rt-factorise" />
      <Principle name="Roots from factors">
        <p>
          Once the quadratic is a product, the theorem finds its roots. <Tex>{"(x - 3)(x + 2) = 0"}</Tex> holds exactly
          when <Tex>{"x - 3 = 0"}</Tex> or <Tex>{"x + 2 = 0"}</Tex>, so the roots are 3 and <Tex>{"-2"}</Tex>, and the
          graph of <Tex>{"y = x^2 - x - 6"}</Tex> crosses the x-axis at <Tex>{"x = 3"}</Tex> and <Tex>{"x = -2"}</Tex>.
        </p>
      </Principle>
      <Principle name="Factors from roots">
        <p>
          It works the other way too. If <Tex>{"r"}</Tex> is a root of <Tex>{"x^2 + bx + c"}</Tex>, then{" "}
          <Tex>{"c = -r^2 - br"}</Tex>, and
        </p>
        <TexBlock>{"x^2 + bx + c = (x^2 - r^2) + b(x - r) = (x - r)(x + r + b)."}</TexBlock>
        <p>
          So a quadratic with roots <Tex>{"r"}</Tex> and <Tex>{"s"}</Tex> is <Tex>{"(x - r)(x - s)"}</Tex>, and
          expanding that shows its roots add to <Tex>{"-b"}</Tex> and multiply to <Tex>{"c"}</Tex>.
        </p>
      </Principle>
      <Slot id="rt-solve" />
      <Gap>
        <p>
          The theorem is about 0 alone. <Tex>{"x(x + 1) = 6"}</Tex> does not mean <Tex>{"x = 6"}</Tex> or{" "}
          <Tex>{"x + 1 = 6"}</Tex>: neither works. First move everything to one side, <Tex>{"x^2 + x - 6 = 0"}</Tex>,
          then factorise, <Tex>{"(x + 3)(x - 2) = 0"}</Tex>, and only then read off <Tex>{"x = -3"}</Tex> or{" "}
          <Tex>{"x = 2"}</Tex>.
        </p>
      </Gap>
      <Slot id="rt-zero" />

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
          The vertex of the parabola <Tex>{"y = x^2 + bx + c"}</Tex> is its lowest point, where it turns. The parabola
          is symmetrical about the vertical line through its vertex, the line of symmetry.
        </p>
      </Definition>
      <Principle name="Completing the square">
        <p>
          Halve <Tex>{"b"}</Tex> and use the square of a bracket: since <Tex>{"(x + \\tfrac{b}{2})^2"}</Tex> expands to{" "}
          <Tex>{"x^2 + bx + \\tfrac{b^2}{4}"}</Tex>, take away the extra <Tex>{"\\tfrac{b^2}{4}"}</Tex>:
        </p>
        <TexBlock>{"x^2 + bx + c = \\left(x + \\tfrac{b}{2}\\right)^2 + c - \\tfrac{b^2}{4}."}</TexBlock>
      </Principle>
      <Example name="Completing a square">
        <p>
          For <Tex>{"x^2 - 6x + 11"}</Tex>, half of <Tex>{"-6"}</Tex> is <Tex>{"-3"}</Tex>, and{" "}
          <Tex>{"(x - 3)^2 = x^2 - 6x + 9"}</Tex>. So <Tex>{"x^2 - 6x + 11 = (x - 3)^2 + 2"}</Tex>.
        </p>
      </Example>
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
        So <Tex>{"y = (x - h)^2 + k"}</Tex> has its vertex at <Tex>{"(h, k)"}</Tex>, and the parabola above has its
        lowest point at <Tex>{"(3, 2)"}</Tex>: its range is every number from 2 up, and it never meets the x-axis.
      </p>
      <Slot id="vx-vertex" />
      <Picture>
        <p>
          The line of symmetry is <Tex>{"x = -\\tfrac{b}{2}"}</Tex>, and when there are two roots it lies halfway
          between them, as the parabola is a mirror image of itself. The roots of <Tex>{"x^2 - x - 6"}</Tex>, 3 and{" "}
          <Tex>{"-2"}</Tex>, are each 2.5 from <Tex>{"x = 0.5"}</Tex>.
        </p>
      </Picture>
      <Slot id="vx-symmetry" />
      <Check>
        <p>
          The ball from the start is <Tex>{"20t - 5t^2"}</Tex> metres high after <Tex>{"t"}</Tex> seconds. When is it
          back at ground level, and how high is it at the top?
        </p>
        <Answer>
          <p>
            Factorise: <Tex>{"20t - 5t^2 = 5t(4 - t)"}</Tex>, which is 0 when <Tex>{"t = 0"}</Tex> or{" "}
            <Tex>{"t = 4"}</Tex>, so it lands after 4 seconds. For the top, complete the square inside a bracket:{" "}
            <Tex>{"20t - 5t^2 = -5(t^2 - 4t) = -5\\big((t - 2)^2 - 4\\big) = 20 - 5(t - 2)^2"}</Tex>. The square is
            never negative, so the height is never more than 20 metres, and it is exactly 20 at <Tex>{"t = 2"}</Tex>,
            halfway between the roots. With a minus sign on its square, this parabola opens downwards, and its vertex is
            its highest point.
          </p>
        </Answer>
      </Check>

      <Next>
        <p>
          <strong className="font-medium">Defaults and keywords.</strong> Next in Python, arguments that may be left
          out, and arguments passed by name.
        </p>
        <p>
          <strong className="font-medium">Composite and inverse functions.</strong> Next in maths, doing one function
          after another, and undoing one.
        </p>
        <p>
          <strong className="font-medium">Least squares.</strong> Fit a line to data by choosing it to make the sum of
          squared errors smallest. With one setting to choose, that sum is a parabola in it, and the best setting is its
          vertex, found by completing the square.
        </p>
      </Next>
    </>
  );
}

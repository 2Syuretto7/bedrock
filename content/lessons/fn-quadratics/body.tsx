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
import { DiscriminantExplorer } from "@/components/viz/lazy";

/** Functions and graphs, lesson 3: quadratic equations, by factorising, by the formula, and the discriminant. */
export default function Body() {
  return (
    <>
      <p>
        Throw a ball straight up at 20 metres a second and, after <Tex>{"t"}</Tex> seconds, it is about{" "}
        <Tex>{"20t - 5t^2"}</Tex> metres high. That rule has a square in it, so its graph is not a straight line but a
        curve that rises, turns and falls: a parabola. When is the ball back on the ground? When is it 10 metres up?
        Each question is an equation with a square in it, and this lesson solves every such equation: by factorising
        when the numbers are kind, and by a formula when they are not.
      </p>

      <h2 className="text-h4">Roots</h2>
      <Definition term="Quadratic and root">
        <p>
          A quadratic is a function <Tex>{"f(x) = ax^2 + bx + c"}</Tex> with <Tex>{"a \\neq 0"}</Tex>. A root of{" "}
          <Tex>{"f"}</Tex> is an input with <Tex>{"f(x) = 0"}</Tex>, and solving the equation{" "}
          <Tex>{"ax^2 + bx + c = 0"}</Tex> means finding every root. On the graph, the roots are where the curve meets
          the x-axis.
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

      <h2 className="text-h4">The quadratic formula</h2>
      <p>
        The ball is 10 metres up when <Tex>{"20t - 5t^2 = 10"}</Tex>, that is, when <Tex>{"t^2 - 4t + 2 = 0"}</Tex>. No
        two whole numbers multiply to 2 and add to <Tex>{"-4"}</Tex>, so factorising fails. Completing the square never
        does.
      </p>
      <Principle name="Completing the square">
        <p>
          Halve <Tex>{"b"}</Tex> and use the square of a bracket: since <Tex>{"(x + \\tfrac{b}{2})^2"}</Tex> expands to{" "}
          <Tex>{"x^2 + bx + \\tfrac{b^2}{4}"}</Tex>, take away the extra <Tex>{"\\tfrac{b^2}{4}"}</Tex>:
        </p>
        <TexBlock>{"x^2 + bx + c = \\left(x + \\tfrac{b}{2}\\right)^2 + c - \\tfrac{b^2}{4}."}</TexBlock>
        <p>
          Then <Tex>{"x"}</Tex> appears only once, inside the square, and an equation can be undone step by step. A
          square equal to a positive number <Tex>{"k"}</Tex> has two square roots to come from, <Tex>{"\\sqrt{k}"}</Tex>{" "}
          and <Tex>{"-\\sqrt{k}"}</Tex>, written together as <Tex>{"\\pm\\sqrt{k}"}</Tex>.
        </p>
      </Principle>
      <Example name="The ball at 10 metres">
        <p>
          Half of <Tex>{"-4"}</Tex> is <Tex>{"-2"}</Tex>, and <Tex>{"(t - 2)^2 = t^2 - 4t + 4"}</Tex>, so{" "}
          <Tex>{"t^2 - 4t + 2 = (t - 2)^2 - 2"}</Tex>. That is 0 when <Tex>{"(t - 2)^2 = 2"}</Tex>, so{" "}
          <Tex>{"t - 2 = \\pm\\sqrt{2}"}</Tex> and <Tex>{"t = 2 \\pm \\sqrt{2}"}</Tex>: about 0.59 seconds on the way up
          and 3.41 on the way down.
        </p>
      </Example>
      <Slot id="qf-complete" />
      <Theorem name="The quadratic formula">
        <p>
          For numbers <Tex>{"a \\neq 0"}</Tex>, <Tex>{"b"}</Tex> and <Tex>{"c"}</Tex> with{" "}
          <Tex>{"b^2 - 4ac \\geq 0"}</Tex>, the solutions of <Tex>{"ax^2 + bx + c = 0"}</Tex> are exactly
        </p>
        <TexBlock>{"x = \\frac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}."}</TexBlock>
      </Theorem>
      <Proof>
        <p>
          Since <Tex>{"a \\neq 0"}</Tex>, divide through by <Tex>{"a"}</Tex>: the equation holds exactly when{" "}
          <Tex>{"x^2 + \\tfrac{b}{a}x + \\tfrac{c}{a} = 0"}</Tex>. Complete the square with half of{" "}
          <Tex>{"\\tfrac{b}{a}"}</Tex>, which is <Tex>{"\\tfrac{b}{2a}"}</Tex>:
        </p>
        <TexBlock>
          {
            "\\left(x + \\frac{b}{2a}\\right)^2 - \\frac{b^2}{4a^2} + \\frac{c}{a} = 0, \\quad\\text{that is,}\\quad \\left(x + \\frac{b}{2a}\\right)^2 = \\frac{b^2 - 4ac}{4a^2}."
          }
        </TexBlock>
        <p>
          The right-hand side is at least 0, and its square roots are <Tex>{"\\pm\\frac{\\sqrt{b^2 - 4ac}}{2a}"}</Tex>{" "}
          (if <Tex>{"a"}</Tex> is negative the plus and the minus swap, which changes nothing). So the equation holds
          exactly when <Tex>{"x + \\frac{b}{2a} = \\pm\\frac{\\sqrt{b^2 - 4ac}}{2a}"}</Tex>, and taking{" "}
          <Tex>{"\\frac{b}{2a}"}</Tex> from both sides gives the formula.
        </p>
      </Proof>
      <Example name="With a not 1">
        <p>
          For <Tex>{"2x^2 + 3x - 5 = 0"}</Tex>, <Tex>{"a = 2"}</Tex>, <Tex>{"b = 3"}</Tex> and <Tex>{"c = -5"}</Tex>.
          Then <Tex>{"b^2 - 4ac = 9 + 40 = 49"}</Tex>, so <Tex>{"x = \\frac{-3 \\pm 7}{4}"}</Tex>: <Tex>{"x = 1"}</Tex>{" "}
          or <Tex>{"x = -\\tfrac{5}{2}"}</Tex>. Both check: <Tex>{"2 + 3 - 5 = 0"}</Tex>, and{" "}
          <Tex>{"2 \\times \\tfrac{25}{4} - \\tfrac{15}{2} - 5 = 0"}</Tex>.
        </p>
      </Example>
      <Slot id="qf-formula" />
      <Gap>
        <p>
          Two slips cost the most. The whole top, <Tex>{"-b \\pm \\sqrt{b^2 - 4ac}"}</Tex>, is divided by{" "}
          <Tex>{"2a"}</Tex>, not the square root alone. And <Tex>{"b"}</Tex> keeps its sign: for{" "}
          <Tex>{"x^2 - 5x + 1"}</Tex>, <Tex>{"b = -5"}</Tex>, so <Tex>{"-b = 5"}</Tex> and <Tex>{"b^2 = 25"}</Tex>,
          never <Tex>{"-25"}</Tex>.
        </p>
      </Gap>
      <Slot id="qf-signs" />
      <Picture>
        <p>
          The <Tex>{"\\pm"}</Tex> puts the two roots the same distance either side of <Tex>{"-\\tfrac{b}{2a}"}</Tex>, so
          they add to <Tex>{"-\\tfrac{b}{a}"}</Tex>, whatever the square root is. For <Tex>{"t^2 - 4t + 2"}</Tex>, the
          times <Tex>{"2 - \\sqrt{2}"}</Tex> and <Tex>{"2 + \\sqrt{2}"}</Tex> sit either side of 2 and add to 4.
        </p>
      </Picture>

      <h2 className="text-h4">How many roots</h2>
      <Definition term="Discriminant">
        <p>
          The discriminant of <Tex>{"ax^2 + bx + c"}</Tex> is <Tex>{"b^2 - 4ac"}</Tex>, the number under the square root
          in the formula.
        </p>
      </Definition>
      <Theorem name="The discriminant counts the roots">
        <p>
          A quadratic <Tex>{"ax^2 + bx + c"}</Tex> has two different roots when <Tex>{"b^2 - 4ac > 0"}</Tex>, exactly
          one when <Tex>{"b^2 - 4ac = 0"}</Tex>, and none when <Tex>{"b^2 - 4ac < 0"}</Tex>.
        </p>
      </Theorem>
      <Proof>
        <p>
          The proof of the formula showed that <Tex>{"x"}</Tex> is a root exactly when{" "}
          <Tex>{"\\left(x + \\frac{b}{2a}\\right)^2 = \\frac{b^2 - 4ac}{4a^2}"}</Tex>, and <Tex>{"4a^2 > 0"}</Tex>, so
          the right-hand side has the sign of the discriminant. If it is positive, it has two different square roots, a
          positive one and its negative, and each gives one root. If it is 0, the square must be 0, which happens only
          at <Tex>{"x = -\\frac{b}{2a}"}</Tex>. If it is negative, no square equals it, since a square is never
          negative, so there are no roots.
        </p>
      </Proof>
      <Interactive name="Count the roots">
        <p className="text-body text-ink-secondary">
          Choose a and move b and c. Watch the discriminant beside the graph: as it falls through 0, the two roots close
          in on each other, meet, and leave the x-axis.
        </p>
        <DiscriminantExplorer />
      </Interactive>
      <Slot id="dc-count" />
      <Example name="A root that touches">
        <p>
          For <Tex>{"x^2 + kx + 9"}</Tex> to have exactly one root, its discriminant <Tex>{"k^2 - 36"}</Tex> must be 0,
          so <Tex>{"k = 6"}</Tex> or <Tex>{"k = -6"}</Tex>. Then <Tex>{"x^2 + 6x + 9 = (x + 3)^2"}</Tex>, whose graph
          touches the x-axis at <Tex>{"x = -3"}</Tex> and turns back.
        </p>
      </Example>
      <Slot id="dc-parameter" />
      <Check>
        <p>
          The ball from the start is <Tex>{"20t - 5t^2"}</Tex> metres high after <Tex>{"t"}</Tex> seconds. Does it ever
          reach 25 metres?
        </p>
        <Answer>
          <p>
            It would need <Tex>{"20t - 5t^2 = 25"}</Tex>, that is, <Tex>{"5t^2 - 20t + 25 = 0"}</Tex>, or{" "}
            <Tex>{"t^2 - 4t + 5 = 0"}</Tex> after dividing by 5. Its discriminant is <Tex>{"16 - 20 = -4"}</Tex>, below
            0, so there is no such time: the ball never reaches 25 metres. How high it does go is the subject of the
            next lesson.
          </p>
        </Answer>
      </Check>

      <Next>
        <NextLesson id="fn-polynomials">
          The graph of a quadratic drawn whole, with its lowest or highest point, and then polynomials of any degree,
          whose roots the factor theorem turns into factors.
        </NextLesson>
        <p>
          <strong className="font-medium">Turning points.</strong> In calculus, the points where a cubic&rsquo;s graph
          turns are the roots of a quadratic, its derivative, so the formula finds them and the discriminant says
          whether there are any.
        </p>
        <p>
          <strong className="font-medium">Sums of series.</strong> Asking how many terms of an arithmetic series it
          takes to reach a total gives a quadratic equation in the number of terms, solved by the methods of this
          lesson.
        </p>
      </Next>
    </>
  );
}

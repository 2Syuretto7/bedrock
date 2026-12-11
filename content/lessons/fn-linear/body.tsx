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
import { LineExplorer, PerpendicularTurn } from "@/components/viz/lazy";

/** Functions and graphs, lesson 2: the gradient, the equation of a straight line, and parallel and perpendicular lines. */
export default function Body() {
  return (
    <>
      <p>
        The taxi&rsquo;s fare, <Tex>{"f(x) = 12x + 50"}</Tex>, goes up by ₹12 for every kilometre, whether it is the
        first kilometre or the fortieth. Plot it and the points fall on a straight line. A steady rate of change and a
        straight graph are the same thing, and one number, the gradient, measures both.
      </p>

      <h2 className="text-h4">How steep a line is</h2>
      <Definition term="Gradient">
        <p>
          The gradient of the line through two points <Tex>{"(x_1, y_1)"}</Tex> and <Tex>{"(x_2, y_2)"}</Tex>, with{" "}
          <Tex>{"x_1 \\neq x_2"}</Tex>, is the rise divided by the run:
        </p>
        <TexBlock>{"m = \\frac{y_2 - y_1}{x_2 - x_1}."}</TexBlock>
        <p>
          It is how far the line goes up for each 1 it goes across. A line that slopes up from left to right has a
          positive gradient, one that slopes down a negative gradient, and a flat line a gradient of 0.
        </p>
      </Definition>
      <Example name="From two points">
        <p>
          Through <Tex>{"(1, 3)"}</Tex> and <Tex>{"(4, 9)"}</Tex>: the run is <Tex>{"4 - 1 = 3"}</Tex> and the rise is{" "}
          <Tex>{"9 - 3 = 6"}</Tex>, so <Tex>{"m = 6 \\div 3 = 2"}</Tex>. Through <Tex>{"(0, 5)"}</Tex> and{" "}
          <Tex>{"(2, -1)"}</Tex>: <Tex>{"m = (-1 - 5) \\div (2 - 0) = -3"}</Tex>, so the line falls 3 for every 1
          across.
        </p>
      </Example>
      <Slot id="gd-two" />
      <Gap>
        <p>
          Take the points in the same order on top and below. Either order works, since{" "}
          <Tex>{"\\frac{9 - 3}{4 - 1}"}</Tex> and <Tex>{"\\frac{3 - 9}{1 - 4}"}</Tex> are both 2, but mixing them, as in{" "}
          <Tex>{"\\frac{9 - 3}{1 - 4}"}</Tex>, flips the sign. And the run goes below: run over rise is a different
          number altogether.
        </p>
      </Gap>
      <Slot id="gd-order" />
      <Interactive name="Draw a line through two points">
        <p className="text-body text-ink-secondary">
          Move the two points. The dashed step is the run across and then the rise up, and the gradient and the
          line&rsquo;s equation are worked out beside the graph. Try making the run 0, or the rise 0.
        </p>
        <LineExplorer />
      </Interactive>
      <Theorem name="A line is equally steep everywhere">
        <p>
          For any numbers <Tex>{"m"}</Tex> and <Tex>{"c"}</Tex>, the gradient between any two different points on the
          graph of <Tex>{"y = mx + c"}</Tex> is <Tex>{"m"}</Tex>.
        </p>
      </Theorem>
      <Proof>
        <p>
          Take two points on the graph with inputs <Tex>{"a \\neq b"}</Tex>. Their outputs are <Tex>{"ma + c"}</Tex> and{" "}
          <Tex>{"mb + c"}</Tex>, so the rise over the run is
        </p>
        <TexBlock>{"\\frac{(mb + c) - (ma + c)}{b - a} = \\frac{m(b - a)}{b - a} = m,"}</TexBlock>
        <p>
          dividing by <Tex>{"b - a"}</Tex>, which is not 0. Which two points were taken made no difference.
        </p>
      </Proof>
      <Picture>
        <p>
          A gradient is a rate. Litres a minute, rupees a kilometre, metres a second: whenever one quantity changes
          steadily with another, its graph is a straight line and the rate is the gradient. Two quantities in direct
          proportion are the special case whose line passes through <Tex>{"(0, 0)"}</Tex>.
        </p>
      </Picture>
      <Slot id="gd-rate" />

      <h2 className="text-h4">The equation of a line</h2>
      <Principle name="y = mx + c">
        <p>
          The graph of <Tex>{"y = mx + c"}</Tex> is the straight line with gradient <Tex>{"m"}</Tex> that crosses the
          y-axis at <Tex>{"(0, c)"}</Tex>, since putting <Tex>{"x = 0"}</Tex> leaves <Tex>{"y = c"}</Tex>. The number{" "}
          <Tex>{"c"}</Tex> is the y-intercept. So <Tex>{"y = 3 - 2x"}</Tex> has gradient <Tex>{"-2"}</Tex> and
          y-intercept 3: read the number multiplying <Tex>{"x"}</Tex>, wherever it stands.
        </p>
      </Principle>
      <Slot id="ln-read" />
      <Example name="Rearranging first">
        <p>
          The line <Tex>{"4x + 2y = 12"}</Tex> is not yet in that form. Make <Tex>{"y"}</Tex> the subject:{" "}
          <Tex>{"2y = 12 - 4x"}</Tex>, so <Tex>{"y = 6 - 2x"}</Tex>. Its gradient is <Tex>{"-2"}</Tex> and it crosses
          the y-axis at 6.
        </p>
      </Example>
      <Slot id="ln-rearrange" />
      <Principle name="Finding the equation">
        <p>
          Given the gradient <Tex>{"m"}</Tex> and one point <Tex>{"(x_1, y_1)"}</Tex>, the point must satisfy{" "}
          <Tex>{"y_1 = mx_1 + c"}</Tex>, so <Tex>{"c = y_1 - mx_1"}</Tex>. Given two points, find the gradient first,
          then <Tex>{"c"}</Tex> from either point, and check with the other.
        </p>
      </Principle>
      <Example name="Through two points">
        <p>
          Through <Tex>{"(2, 5)"}</Tex> and <Tex>{"(6, 13)"}</Tex>: <Tex>{"m = 8 \\div 4 = 2"}</Tex>, and{" "}
          <Tex>{"5 = 2 \\times 2 + c"}</Tex> gives <Tex>{"c = 1"}</Tex>. So the line is <Tex>{"y = 2x + 1"}</Tex>, and
          the other point agrees: <Tex>{"2 \\times 6 + 1 = 13"}</Tex>.
        </p>
      </Example>
      <Slot id="ln-find" />
      <Check>
        <p>
          A plumber charges a fixed call-out fee and then the same amount for every hour. A two-hour job costs ₹900 and
          a five-hour job ₹1,800. What is the hourly rate, and the call-out fee?
        </p>
        <Answer>
          <p>
            The rate is the gradient: <Tex>{"(1800 - 900) \\div (5 - 2) = 300"}</Tex> rupees an hour. Then{" "}
            <Tex>{"900 = 300 \\times 2 + c"}</Tex>, so the call-out fee is <Tex>{"c = 300"}</Tex> rupees.
          </p>
        </Answer>
      </Check>

      <h2 className="text-h4">Parallel and perpendicular lines</h2>
      <Principle name="Parallel lines">
        <p>
          Lines are parallel when they are equally steep, so two lines <Tex>{"y = mx + c"}</Tex> and{" "}
          <Tex>{"y = nx + d"}</Tex> are parallel exactly when <Tex>{"m = n"}</Tex>. Two different parallel lines never
          meet: where they met, <Tex>{"mx + c = mx + d"}</Tex> would make <Tex>{"c = d"}</Tex>. Two lines with different
          gradients cross at exactly one point, found by setting the two rules equal.
        </p>
      </Principle>
      <Slot id="ln-parallel" />
      <p>
        Lines that cross at a right angle are <em>perpendicular</em>. Their gradients are tied together too, though not
        by being equal. To see how, turn a line a quarter turn and watch what happens to its step.
      </p>
      <Interactive name="Turn a line a quarter turn">
        <p className="text-body text-ink-secondary">
          Set the step of a line through the origin, its run across and its rise up. The second line is the first turned
          a quarter turn about the origin: watch its step, its gradient, and what the two gradients multiply to.
        </p>
        <PerpendicularTurn />
      </Interactive>
      <Theorem name="Perpendicular gradients">
        <p>
          Two lines with gradients <Tex>{"m"}</Tex> and <Tex>{"n"}</Tex>, neither of them 0, are perpendicular exactly
          when <Tex>{"mn = -1"}</Tex>, that is, when <Tex>{"n = -\\tfrac{1}{m}"}</Tex>.
        </p>
      </Theorem>
      <Proof>
        <p>
          A line with gradient <Tex>{"m"}</Tex> runs along the step 1 across and <Tex>{"m"}</Tex> up. A quarter turn
          anticlockwise turns any step across into the same step up, and any step up into the same step to the left. So
          it turns the step 1 across and <Tex>{"m"}</Tex> up into <Tex>{"m"}</Tex> to the left and 1 up, that is,{" "}
          <Tex>{"-m"}</Tex> across and 1 up, whose gradient is <Tex>{"1 \\div (-m) = -\\tfrac{1}{m}"}</Tex>.
        </p>
        <p>
          A line is perpendicular to the first exactly when it runs the way the turned line runs, that is, when it is
          parallel to the turned line, and parallel lines share a gradient. So the lines perpendicular to the first are
          exactly those with gradient <Tex>{"-\\tfrac{1}{m}"}</Tex>, and <Tex>{"n = -\\tfrac{1}{m}"}</Tex> says the same
          as <Tex>{"mn = -1"}</Tex>, multiplying both sides by <Tex>{"m"}</Tex>, which is not 0.
        </p>
      </Proof>
      <p>
        A flat line, gradient 0, is the one exception: the lines perpendicular to it are vertical, and a vertical line
        has no gradient at all.
      </p>
      <Slot id="pp-gradient" />
      <Example name="A perpendicular through a point">
        <p>
          The line through <Tex>{"(2, 1)"}</Tex> perpendicular to <Tex>{"y = 3x - 4"}</Tex> has gradient{" "}
          <Tex>{"-\\tfrac{1}{3}"}</Tex>. Then <Tex>{"1 = -\\tfrac{1}{3} \\times 2 + c"}</Tex> gives{" "}
          <Tex>{"c = \\tfrac{5}{3}"}</Tex>, so the line is <Tex>{"y = -\\tfrac{1}{3}x + \\tfrac{5}{3}"}</Tex>, or{" "}
          <Tex>{"x + 3y = 5"}</Tex> with the fractions cleared.
        </p>
      </Example>
      <Gap>
        <p>
          Turn the gradient upside down and change its sign: both, not one. The perpendicular to a line of gradient{" "}
          <Tex>{"\\tfrac{2}{3}"}</Tex> has gradient <Tex>{"-\\tfrac{3}{2}"}</Tex>, not <Tex>{"\\tfrac{3}{2}"}</Tex>,
          which is only upside down, and not <Tex>{"-\\tfrac{2}{3}"}</Tex>, which only changes sign. The check is quick:
          the two gradients must multiply to <Tex>{"-1"}</Tex>.
        </p>
      </Gap>
      <Slot id="pp-through" />
      <Picture>
        <p>
          Gradients find right angles without a drawing. Three points <Tex>{"A"}</Tex>, <Tex>{"B"}</Tex> and{" "}
          <Tex>{"C"}</Tex> make a right angle at <Tex>{"B"}</Tex> exactly when the gradients of <Tex>{"AB"}</Tex> and{" "}
          <Tex>{"BC"}</Tex> multiply to <Tex>{"-1"}</Tex> (or one side is flat and the other vertical), so the corners
          of any shape on a grid can be checked by arithmetic.
        </p>
      </Picture>
      <Slot id="pp-shape" />
      <Check>
        <p>
          Is the triangle with corners <Tex>{"(0, 0)"}</Tex>, <Tex>{"(2, 1)"}</Tex> and <Tex>{"(1, 3)"}</Tex>{" "}
          right-angled? If it is, at which corner?
        </p>
        <Answer>
          <p>
            The sides have gradients <Tex>{"\\tfrac{1}{2}"}</Tex> from <Tex>{"(0, 0)"}</Tex> to <Tex>{"(2, 1)"}</Tex>,{" "}
            <Tex>{"\\tfrac{3 - 1}{1 - 2} = -2"}</Tex> from <Tex>{"(2, 1)"}</Tex> to <Tex>{"(1, 3)"}</Tex>, and 3 from{" "}
            <Tex>{"(0, 0)"}</Tex> to <Tex>{"(1, 3)"}</Tex>. The first two multiply to <Tex>{"-1"}</Tex>, so there is a
            right angle at <Tex>{"(2, 1)"}</Tex>, where those two sides meet; no other pair multiplies to{" "}
            <Tex>{"-1"}</Tex>.
          </p>
        </Answer>
      </Check>

      <Next>
        <NextLesson id="fn-quadratics">
          Equations with a square in them, solved by factorising, by completing the square, and by the formula that
          completing the square gives, with the discriminant to say how many solutions there are.
        </NextLesson>
        <p>
          <strong className="font-medium">Gradient descent.</strong> A model learns by measuring how steeply its error
          changes as each setting changes, and stepping downhill. That steepness is the gradient, made precise for
          curves in calculus.
        </p>
        <p>
          <strong className="font-medium">Orthogonal vectors.</strong> In linear algebra, two directions are at right
          angles when their dot product is 0. For the directions of two lines, 1 across and <Tex>{"m"}</Tex> up and 1
          across and <Tex>{"n"}</Tex> up, that dot product is <Tex>{"1 + mn"}</Tex>, which is 0 exactly when{" "}
          <Tex>{"mn = -1"}</Tex>: the rule of this lesson, in a form that works in any number of dimensions.
        </p>
      </Next>
    </>
  );
}

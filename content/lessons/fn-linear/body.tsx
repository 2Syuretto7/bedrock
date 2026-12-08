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
import { LineExplorer } from "@/components/viz/lazy";

/** Functions and graphs, lesson 2: the gradient, and the equation of a straight line. */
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
      <Principle name="Parallel lines">
        <p>
          Lines are parallel when they are equally steep, so two lines <Tex>{"y = mx + c"}</Tex> and{" "}
          <Tex>{"y = nx + d"}</Tex> are parallel exactly when <Tex>{"m = n"}</Tex>. Two lines with different gradients
          cross at exactly one point, found by setting the two rules equal.
        </p>
      </Principle>
      <Slot id="ln-parallel" />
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

      <Next>
        <p>
          <strong className="font-medium">Where names live.</strong> Next in Python, which names a function can see, and
          functions built out of other functions.
        </p>
        <p>
          <strong className="font-medium">Quadratic graphs.</strong> Next in maths, the curves of{" "}
          <Tex>{"y = x^2 + bx + c"}</Tex>, whose steepness changes as you go, with the points where they cross the
          x-axis and their lowest point.
        </p>
        <p>
          <strong className="font-medium">Gradient descent.</strong> A model learns by measuring how steeply its error
          changes as each setting changes, and stepping downhill. That steepness is the gradient, made precise for
          curves in calculus.
        </p>
      </Next>
    </>
  );
}

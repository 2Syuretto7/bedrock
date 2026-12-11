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
import { FunctionPlot } from "@/components/viz/lazy";

/** Functions and graphs, lesson 1: functions, notation, graphs, domain and range. */
export default function Body() {
  return (
    <>
      <p>
        A taxi charges ₹50 to start and ₹12 a kilometre. Tell it the distance and it tells you the fare, and the same
        distance always gives the same fare. A rule like that, turning one number into another, is a function, the
        single most used idea in mathematics, and the reason a Python def is called a function.
      </p>

      <h2 className="text-h4">A rule with one output</h2>
      <Definition term="Function">
        <p>
          A rule that gives exactly one output for each input it allows. It is written <Tex>{"f(x) = 12x + 50"}</Tex>:{" "}
          <Tex>{"f"}</Tex> names the function, <Tex>{"x"}</Tex> stands for the input, and <Tex>{"f(x)"}</Tex>, read
          &ldquo;f of x&rdquo;, is the output. To evaluate the function at a number, put the number in place of{" "}
          <Tex>{"x"}</Tex> everywhere.
        </p>
      </Definition>
      <Example name="Evaluating">
        <p>
          With <Tex>{"f(x) = x^2 - 3x"}</Tex>,
        </p>
        <TexBlock>{"f(5) = 5^2 - 3 \\times 5 = 10, \\qquad f(-2) = (-2)^2 - 3 \\times (-2) = 4 + 6 = 10."}</TexBlock>
        <p>
          Two inputs may give the same output, as 5 and −2 do here. What a function never does is give two outputs for
          one input.
        </p>
      </Example>
      <Slot id="fu-evaluate" />
      <Gap>
        <p>
          <Tex>{"f(x)"}</Tex> is not f times x. And <Tex>{"f(a + 1)"}</Tex> means the whole of <Tex>{"a + 1"}</Tex> goes
          in place of <Tex>{"x"}</Tex>, in a bracket: with <Tex>{"f(x) = 12x + 50"}</Tex>,{" "}
          <Tex>{"f(a + 1) = 12(a + 1) + 50 = 12a + 62"}</Tex>, which is not <Tex>{"f(a) + 1"}</Tex>. A negative input
          goes in a bracket too, so that its square comes out positive.
        </p>
      </Gap>
      <Slot id="fu-notation" />
      <Principle name="Working backwards">
        <p>
          To find which input gives a certain output, set <Tex>{"f(x)"}</Tex> equal to it and solve. Which distance
          costs ₹230? Solve <Tex>{"12x + 50 = 230"}</Tex>: <Tex>{"12x = 180"}</Tex>, so <Tex>{"x = 15"}</Tex>{" "}
          kilometres.
        </p>
      </Principle>
      <Slot id="fu-solve" />
      <Check>
        <p>
          A phone plan costs <Tex>{"c(m) = 199 + 2m"}</Tex> rupees for <Tex>{"m"}</Tex> minutes of calls beyond the
          plan. What does <Tex>{"c(0)"}</Tex> mean, and how many minutes make the bill ₹299?
        </p>
        <Answer>
          <p>
            <Tex>{"c(0) = 199"}</Tex>, the cost with no extra minutes at all. A bill of ₹299 means{" "}
            <Tex>{"199 + 2m = 299"}</Tex>, so <Tex>{"m = 50"}</Tex> minutes.
          </p>
        </Answer>
      </Check>

      <h2 className="text-h4">The graph of a function</h2>
      <Definition term="Graph">
        <p>
          The graph of <Tex>{"f"}</Tex> is every point <Tex>{"(x, f(x))"}</Tex> for an input <Tex>{"x"}</Tex>, drawn
          with inputs across and outputs up, so it is the curve <Tex>{"y = f(x)"}</Tex>. A point <Tex>{"(a, b)"}</Tex>{" "}
          lies on it exactly when <Tex>{"f(a) = b"}</Tex>.
        </p>
      </Definition>
      <Interactive name="Plot a function">
        <p className="text-body text-ink-secondary">
          Choose a function and move the input. The marked point is the input with its output above it, worked out
          beside the graph, and the dashed line shows that a function has at most one point above each input.
        </p>
        <FunctionPlot />
      </Interactive>
      <Slot id="gr-points" />
      <Picture>
        <p>
          Read a graph like a map. Walk along the x-axis to the input, go straight up or down to the curve, then across
          to the y-axis to read the output. Where the curve crosses the y-axis, the input is 0, so the y-coordinate
          there is <Tex>{"f(0)"}</Tex>; where it crosses the x-axis, the output is 0.
        </p>
      </Picture>
      <Slot id="gr-read" />
      <Definition term="Domain and range">
        <p>
          The domain of a function is the set of inputs it allows; the range is the set of outputs it actually gives.{" "}
          <Tex>{"f(x) = 6 \\div x"}</Tex> leaves 0 out of its domain, since <Tex>{"6 \\div 0"}</Tex> has no value. A
          rule written with no domain stated allows every number it can.
        </p>
      </Definition>
      <Theorem name="The range of a square">
        <p>
          The range of <Tex>{"f(x) = x^2"}</Tex>, over all numbers, is every number <Tex>{"y \\geq 0"}</Tex>.
        </p>
      </Theorem>
      <Proof>
        <p>
          Two things must be shown. No output is negative: a positive number times itself is positive, a negative number
          times itself is positive, as two negatives multiply to a positive, and <Tex>{"0^2 = 0"}</Tex>. And every{" "}
          <Tex>{"y \\geq 0"}</Tex> is an output: it is <Tex>{"f(\\sqrt{y})"}</Tex>, since{" "}
          <Tex>{"(\\sqrt{y})^2 = y"}</Tex>. So the outputs are exactly the numbers from 0 up.
        </p>
      </Proof>
      <p>
        In interval notation the range of <Tex>{"x^2"}</Tex> is <Tex>{"[0, \\infty)"}</Tex>, and the domain of{" "}
        <Tex>{"6 \\div x"}</Tex> is <Tex>{"(-\\infty, 0) \\cup (0, \\infty)"}</Tex>: every number but 0.
      </p>
      <Slot id="gr-domain" />
      <Check>
        <p>
          Which of these curves could be the graph of a function: a straight line sloping upwards, a circle, the
          vertical line <Tex>{"x = 2"}</Tex>?
        </p>
        <Answer>
          <p>
            Only the sloping line. A vertical line through the middle of the circle meets it twice, so one input would
            have two outputs. The line <Tex>{"x = 2"}</Tex> gives the input 2 every output at once, and no other input
            any.
          </p>
        </Answer>
      </Check>

      <Next>
        <NextLesson id="fn-linear">
          Functions whose graphs are straight lines, and the gradient, one number that says how steep each one is.
        </NextLesson>
        <p>
          <strong className="font-medium">Functions everywhere.</strong> A machine-learning model is a function, from an
          input such as an image to an output such as a label, and training it means choosing the function well.
        </p>
      </Next>
    </>
  );
}

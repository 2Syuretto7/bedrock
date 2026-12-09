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
import { Code } from "@/components/lesson/code-block";
import { Tex, TexBlock } from "@/components/maths/tex";
import { Slot } from "@/components/lesson/slot";
import { FlipLine } from "@/components/viz/lazy";

/** Algebra, lesson 4: rearranging formulas, and solving linear inequalities. */
export default function Body() {
  return (
    <>
      <p>
        The formula <Tex>{"F = 1.8C + 32"}</Tex> turns a temperature in degrees Celsius into degrees Fahrenheit. A
        weather report from New York gives 86 degrees Fahrenheit, and you want Celsius. You could solve{" "}
        <Tex>{"86 = 1.8C + 32"}</Tex> as an equation, and again for the next temperature, and the next. Or you could
        solve it once with the letters left in, and get a formula that turns any Fahrenheit reading into Celsius.
      </p>

      <h2 className="text-h4">Changing the subject</h2>
      <Definition term="Subject">
        <p>
          The <em>subject</em> of a formula is the letter alone on one side, as <Tex>{"F"}</Tex> is in{" "}
          <Tex>{"F = 1.8C + 32"}</Tex>. To <em>change the subject</em>, or rearrange the formula, is to rewrite it with
          a different letter alone on one side.
        </p>
      </Definition>
      <Principle name="Rearrange as you solve">
        <p>
          Rearranging uses exactly the moves for solving an equation: do the same to both sides, undoing what was done
          to the new subject, the last thing first. The other letters are numbers whose values you happen not to know
          yet, and they ride along unchanged.
        </p>
      </Principle>
      <TexBlock>
        {
          "\\begin{aligned} F &= 1.8C + 32 && \\\\ F - 32 &= 1.8C && \\text{take 32 from both sides} \\\\ \\frac{F - 32}{1.8} &= C && \\text{divide both sides by 1.8} \\end{aligned}"
        }
      </TexBlock>
      <p>
        So <Tex>{"C = \\frac{F - 32}{1.8}"}</Tex>, and 86 degrees Fahrenheit is <Tex>{"\\frac{54}{1.8} = 30"}</Tex>{" "}
        degrees Celsius. Check a rearrangement with a value you know: water boils at 100 degrees Celsius, which is 212
        Fahrenheit, and <Tex>{"\\frac{212 - 32}{1.8} = 100"}</Tex>.
      </p>
      <Example name="Two more">
        <p>
          The area of a triangle is <Tex>{"A = \\frac{1}{2}bh"}</Tex>. Multiply both sides by 2, then divide by{" "}
          <Tex>{"b"}</Tex>: <Tex>{"h = \\frac{2A}{b}"}</Tex>. And for a straight line <Tex>{"y = mx + c"}</Tex>, take{" "}
          <Tex>{"c"}</Tex> from both sides and divide by <Tex>{"m"}</Tex>: <Tex>{"x = \\frac{y - c}{m}"}</Tex>.
        </p>
      </Example>
      <Slot id="rf-simple" />
      <p>
        When the new subject appears in two terms, gather both on one side and factorise, so that it appears once. Then
        divide.
      </p>
      <TexBlock>{"s = 3t + kt \\;\\Rightarrow\\; s = t(3 + k) \\;\\Rightarrow\\; t = \\frac{s}{3 + k}."}</TexBlock>
      <Gap>
        <p>
          Dividing by a letter, or by an expression like <Tex>{"3 + k"}</Tex>, is only allowed when it is not 0. The
          rearranged formula <Tex>{"t = \\frac{s}{3 + k}"}</Tex> holds for every <Tex>{"k"}</Tex> except{" "}
          <Tex>{"k = -3"}</Tex>, where the original says <Tex>{"s = 0"}</Tex> and tells you nothing about{" "}
          <Tex>{"t"}</Tex>.
        </p>
      </Gap>
      <Check>
        <p>
          Make <Tex>{"l"}</Tex> the subject of <Tex>{"P = 2(l + w)"}</Tex>, the perimeter of a rectangle.
        </p>
        <Answer>
          <p>
            <Tex>{"l = \\frac{P}{2} - w"}</Tex>, which can also be written <Tex>{"\\frac{P - 2w}{2}"}</Tex>. Divide both
            sides by 2, then take <Tex>{"w"}</Tex> from both. Check: a rectangle 5 by 3 has <Tex>{"P = 16"}</Tex>, and{" "}
            <Tex>{"8 - 3 = 5"}</Tex>.
          </p>
        </Answer>
      </Check>
      <Slot id="rf-twice" />
      <p>
        Once rearranged, a formula is used like any other: put in the numbers you know. Python is good at this when
        there are many values to put in, and a <Code>for</Code> loop over a <Code>range</Code> makes a conversion table
        in two lines.
      </p>
      <Slot id="rf-use" />

      <h2 className="text-h4">Inequalities</h2>
      <Definition term="Inequality">
        <p>
          An <em>inequality</em> compares two expressions with <Tex>{"<"}</Tex> (less than), <Tex>{">"}</Tex> (greater
          than), <Tex>{"\\leq"}</Tex> (less than or equal to) or <Tex>{"\\geq"}</Tex> (greater than or equal to). Its
          solutions are usually a whole stretch of the number line: <Tex>{"x < 6"}</Tex> is solved by 5, by 5.9, by{" "}
          <Tex>{"-100"}</Tex> and by every other number below 6, but not by 6 itself.
        </p>
      </Definition>
      <p>
        Solving one is almost the same as solving an equation. Adding or taking away the same number on both sides keeps
        an inequality true, and so does multiplying or dividing both sides by the same positive number. Multiplying by a
        negative number is different. <Tex>{"2 < 5"}</Tex> is true, but multiply both sides by <Tex>{"-1"}</Tex> and you
        get <Tex>{"-2"}</Tex> and <Tex>{"-5"}</Tex>, and now <Tex>{"-2 > -5"}</Tex>. The order has turned round.
      </p>
      <Theorem name="Multiplying by a negative number">
        <p>
          If <Tex>{"a < b"}</Tex> and <Tex>{"k < 0"}</Tex>, then <Tex>{"ka > kb"}</Tex>.
        </p>
      </Theorem>
      <Proof>
        <p>
          Since <Tex>{"a < b"}</Tex>, the difference <Tex>{"b - a"}</Tex> is positive. A negative number times a
          positive one is negative, so <Tex>{"k(b - a) < 0"}</Tex>, that is <Tex>{"kb - ka < 0"}</Tex>. Adding{" "}
          <Tex>{"ka"}</Tex> to both sides, which keeps the order, gives <Tex>{"kb < ka"}</Tex>, or{" "}
          <Tex>{"ka > kb"}</Tex>. Dividing by a negative number is multiplying by its reciprocal, which is also
          negative, so it turns the order round too.
        </p>
      </Proof>
      <Principle name="Solving an inequality">
        <p>
          Use the moves for an equation. Each time you multiply or divide both sides by a negative number, turn the sign
          round: <Tex>{"<"}</Tex> becomes <Tex>{">"}</Tex>, and <Tex>{"\\leq"}</Tex> becomes <Tex>{"\\geq"}</Tex>.
        </p>
      </Principle>
      <Interactive name="Turn it round">
        <p className="text-body text-ink-secondary">
          Choose two numbers and a move to make to both. Watch which moves keep the order and which turn it round.
        </p>
        <FlipLine />
      </Interactive>
      <Example name="Two inequalities">
        <p>
          <Tex>{"3x - 5 < 13"}</Tex>: add 5, <Tex>{"3x < 18"}</Tex>; divide by 3, <Tex>{"x < 6"}</Tex>. The largest
          integer that works is 5.
        </p>
        <p>
          <Tex>{"5 - 3x \\leq 11"}</Tex>: take 5, <Tex>{"-3x \\leq 6"}</Tex>; divide by <Tex>{"-3"}</Tex> and turn the
          sign, <Tex>{"x \\geq -2"}</Tex>. Check with <Tex>{"x = 0"}</Tex>, which should work: <Tex>{"5 \\leq 11"}</Tex>
          , true. And <Tex>{"x = -3"}</Tex>, which should not: <Tex>{"14 \\leq 11"}</Tex>, false.
        </p>
      </Example>
      <Slot id="in-solve" />
      <Check>
        <p>
          Solve <Tex>{"4 - 3x \\geq 10"}</Tex>.
        </p>
        <Answer>
          <p>
            <Tex>{"x \\leq -2"}</Tex>. Take 4 from both sides: <Tex>{"-3x \\geq 6"}</Tex>. Divide by <Tex>{"-3"}</Tex>,
            turning the sign round: <Tex>{"x \\leq -2"}</Tex>. Check <Tex>{"x = -2"}</Tex>: <Tex>{"4 + 6 = 10"}</Tex>,
            which is at least 10.
          </p>
        </Answer>
      </Check>
      <Slot id="in-flip" />
      <p>
        Two inequalities at once, such as <Tex>{"-3 < 2x + 1 \\leq 9"}</Tex>, are solved together by doing the same to
        all three parts: take 1, <Tex>{"-4 < 2x \\leq 8"}</Tex>; divide by 2, <Tex>{"-2 < x \\leq 4"}</Tex>. The
        integers in it are <Tex>{"-1, 0, 1, 2, 3"}</Tex> and 4: six of them, since <Tex>{"-2"}</Tex> is left out and 4
        is let in.
      </p>
      <Gap>
        <p>
          Never multiply both sides by something whose sign you do not know, such as <Tex>{"x"}</Tex> itself. If{" "}
          <Tex>{"x"}</Tex> might be positive or negative, you do not know whether to turn the sign round, and the two
          cases have to be taken separately.
        </p>
      </Gap>
      <Slot id="in-double" />
      <p>
        In Python, a <Code>for</Code> loop with an <Code>if</Code> can count the integers in a range that satisfy an
        inequality, and <Code>break</Code> can stop at the first one. Solving it by algebra first tells you what the
        loop should find.
      </p>
      <Slot id="in-python" />

      <Next>
        <NextLesson id="alg-simultaneous">
          Rearranging one equation to make a letter its subject is the first step of solving two equations together by
          substitution.
        </NextLesson>
        <p>
          <strong className="font-medium">Optimisation, later on.</strong> Inequalities describe limits, such as a
          budget or a capacity. Much of optimisation, including how a model is trained within constraints, is finding
          the best point that satisfies a set of inequalities.
        </p>
      </Next>
    </>
  );
}

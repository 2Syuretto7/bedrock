import { Answer, Check, Definition, Example, Gap, Interactive, Next, Principle } from "@/components/lesson/blocks";
import { NextLesson } from "@/components/lesson/next-lesson";
import { Code } from "@/components/lesson/code-block";
import { Tex, TexBlock } from "@/components/maths/tex";
import { Slot } from "@/components/lesson/slot";
import { FractionCancel } from "@/components/viz/lazy";

/** Algebra, lesson 4: rearranging formulas, and algebraic fractions. */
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

      <h2 className="text-h4">Algebraic fractions</h2>
      <Definition term="Algebraic fraction">
        <p>
          An <em>algebraic fraction</em> is a fraction with letters in it, such as <Tex>{"\\frac{3}{x}"}</Tex> or{" "}
          <Tex>{"\\frac{x + 2}{x^2 - 9}"}</Tex>. It is a division, so it has no value where its bottom is 0:{" "}
          <Tex>{"\\frac{x + 2}{x^2 - 9}"}</Tex> has no value at <Tex>{"x = 3"}</Tex> or at <Tex>{"x = -3"}</Tex>.
        </p>
      </Definition>
      <p>
        The letters stand for numbers, so every rule for fractions of numbers holds. The one that simplifies is the rule
        for equivalent fractions: dividing the top and the bottom by the same number, not 0, leaves the value alone.
      </p>
      <Principle name="Cancel factors, never terms">
        <p>
          To simplify an algebraic fraction, factorise its top and its bottom, then divide both by a factor they share.
          Only a factor can be cancelled: something that multiplies the whole of the top and the whole of the bottom.
        </p>
      </Principle>
      <TexBlock>{"\\frac{x^2 - 9}{2x + 6} = \\frac{(x - 3)(x + 3)}{2(x + 3)} = \\frac{x - 3}{2}."}</TexBlock>
      <p>
        The two fractions agree at every <Tex>{"x"}</Tex> except <Tex>{"x = -3"}</Tex>, where the first has no value and
        the second is <Tex>{"-3"}</Tex>. Cancelling never changes a value the fraction has; it only gives a value where
        the fraction had none. So the simplified form carries a condition with it: <Tex>{"x \\neq -3"}</Tex>.
      </p>
      <Gap>
        <p>
          In <Tex>{"\\frac{x + 6}{6}"}</Tex> the 6 on top is added to <Tex>{"x"}</Tex>: a term, not a factor. Crossing
          out the two 6s gives <Tex>{"x + 1"}</Tex>, which is wrong. At <Tex>{"x = 6"}</Tex> the fraction is 2, not 7.
        </p>
      </Gap>
      <Interactive name="Cancel or not">
        <p className="text-body text-ink-secondary">
          Choose a fraction and the simpler form written for it. The two are worked out exactly at every whole number
          from −6 to 6, so you can see where they agree, where they differ, and where the fraction has no value.
        </p>
        <FractionCancel />
      </Interactive>
      <Slot id="af-simplify" />
      <p>
        Adding and subtracting work as they do for numbers: write both fractions over a common denominator, then add the
        tops. The simplest common denominator multiplies together the different factors of the bottoms.
      </p>
      <TexBlock>
        {
          "\\frac{2}{x} + \\frac{3}{x + 1} = \\frac{2(x + 1)}{x(x + 1)} + \\frac{3x}{x(x + 1)} = \\frac{5x + 2}{x(x + 1)}."
        }
      </TexBlock>
      <p>
        To multiply, multiply the tops and the bottoms, cancelling first where you can. To divide, multiply by the
        reciprocal:{" "}
        <Tex>{"\\frac{3}{x} \\div \\frac{6}{x^2} = \\frac{3}{x} \\times \\frac{x^2}{6} = \\frac{x}{2}"}</Tex>, for{" "}
        <Tex>{"x \\neq 0"}</Tex>.
      </p>
      <Check>
        <p>
          Write <Tex>{"\\frac{4}{x - 2} - \\frac{1}{x}"}</Tex> as one fraction.
        </p>
        <Answer>
          <p>
            <Tex>{"\\frac{3x + 2}{x(x - 2)}"}</Tex>. Over the common denominator <Tex>{"x(x - 2)"}</Tex>, the tops are{" "}
            <Tex>{"4x"}</Tex> and <Tex>{"x - 2"}</Tex>, and <Tex>{"4x - (x - 2) = 3x + 2"}</Tex>. The bracket matters:
            the whole of the second top is taken away. Check at <Tex>{"x = 4"}</Tex>:{" "}
            <Tex>{"2 - \\frac{1}{4} = \\frac{7}{4}"}</Tex>, and <Tex>{"\\frac{14}{8} = \\frac{7}{4}"}</Tex>.
          </p>
        </Answer>
      </Check>
      <Slot id="af-combine" />

      <h2 className="text-h4">Equations with algebraic fractions</h2>
      <Principle name="Clear the fractions, then check">
        <p>
          Multiply both sides by a common denominator to clear the fractions, then solve what is left. That
          multiplication is only fair where the denominator is not 0, so check every answer against the values the
          equation leaves out.
        </p>
      </Principle>
      <Example name="One solution">
        <p>
          <Tex>{"\\frac{5}{x + 1} = \\frac{3}{x - 1}"}</Tex>, with <Tex>{"x \\neq -1"}</Tex> and{" "}
          <Tex>{"x \\neq 1"}</Tex>. Multiply both sides by <Tex>{"(x + 1)(x - 1)"}</Tex>:{" "}
          <Tex>{"5(x - 1) = 3(x + 1)"}</Tex>, so <Tex>{"5x - 5 = 3x + 3"}</Tex> and <Tex>{"x = 4"}</Tex>. Four is
          allowed, and both sides are then 1.
        </p>
      </Example>
      <Example name="No solution">
        <p>
          <Tex>{"\\frac{x}{x - 3} = \\frac{3}{x - 3} + 2"}</Tex>. Multiply both sides by <Tex>{"x - 3"}</Tex>:{" "}
          <Tex>{"x = 3 + 2(x - 3) = 2x - 3"}</Tex>, so <Tex>{"x = 3"}</Tex>. But at <Tex>{"x = 3"}</Tex> both fractions
          have no value, so 3 is not a solution, and the equation has none. Clearing the fractions let in an answer the
          equation never had; the check sends it out again.
        </p>
      </Example>
      <Slot id="af-solve" />
      <p>
        Rearranging and fractions meet in formulas such as the one for two resistors side by side,{" "}
        <Tex>{"\\frac{1}{R} = \\frac{1}{a} + \\frac{1}{b}"}</Tex>. Add the right-hand side as one fraction,{" "}
        <Tex>{"\\frac{b + a}{ab}"}</Tex>, then turn both sides upside down, which keeps two equal numbers equal when
        neither is 0.
      </p>
      <Slot id="af-formula" />

      <Next>
        <NextLesson id="alg-inequalities">
          Inequalities are solved with the same moves as equations, with one change: multiplying or dividing by a
          negative number turns the sign round. Their solutions are whole stretches of the number line.
        </NextLesson>
        <p>
          <strong className="font-medium">Simultaneous equations, soon after.</strong> Making a letter the subject of
          one equation is the first step of solving two equations together by substitution.
        </p>
        <p>
          <strong className="font-medium">Rates of change, later on.</strong> The slope of a curve is first worked out
          as an algebraic fraction, such as <Tex>{"\\frac{(x + h)^2 - x^2}{h}"}</Tex>, which simplifies to{" "}
          <Tex>{"2x + h"}</Tex> by cancelling the factor <Tex>{"h"}</Tex>. Calculus begins there.
        </p>
      </Next>
    </>
  );
}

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
import { BalanceSolver } from "@/components/viz/lazy";

/** Algebra, lesson 3: solving linear equations, and forming them from problems. */
export default function Body() {
  return (
    <>
      <p>
        &ldquo;I think of a number, multiply it by 4 and take away 7. I get 21.&rdquo; You can find the number by
        undoing: add the 7 back to get 28, then divide by 4 to get 7. Now try this one: &ldquo;seven times my number,
        plus 3, is the same as three times my number, plus 23.&rdquo; Undoing has nowhere to start, because the number
        is on both sides. This lesson gives a method that works for both, and for every equation of this kind.
      </p>

      <h2 className="text-h4">Equations and solutions</h2>
      <Definition term="Equation">
        <p>
          An <em>equation</em> says that two expressions are equal, such as <Tex>{"7x + 3 = 3x + 23"}</Tex>. A{" "}
          <em>solution</em> is a value of the unknown that makes it true, and to <em>solve</em> the equation is to find
          every solution. It is <em>linear</em> when the unknown appears only as itself, multiplied by numbers: no{" "}
          <Tex>{"x^2"}</Tex>, and no <Tex>{"x"}</Tex> on the bottom of a fraction.
        </p>
      </Definition>
      <p>
        Think of an equation as a balance with the two sides in its pans. A solution is a value that makes the pans
        level. Whatever you do to one pan, do to the other, and a level balance stays level.
      </p>
      <Principle name="Do the same to both sides">
        <p>
          Adding the same number to both sides, taking the same number from both, or multiplying or dividing both by the
          same number other than 0, never changes the solutions. Each move can be undone by the opposite move, so no
          solution is gained or lost. Multiplying by 0 is the exception: it turns every equation into{" "}
          <Tex>{"0 = 0"}</Tex>, which is true for every number, and the information is gone.
        </p>
      </Principle>
      <p>The aim is to end with the unknown alone on one side. Undo what was done to it, the last thing first:</p>
      <TexBlock>
        {
          "\\begin{aligned} 4x - 7 &= 21 && \\\\ 4x &= 28 && \\text{add 7 to both sides} \\\\ x &= 7 && \\text{divide both sides by 4} \\end{aligned}"
        }
      </TexBlock>
      <Slot id="eq-undo" />

      <h2 className="text-h4">The unknown on both sides</h2>
      <p>
        When the unknown is on both sides, first take the smaller multiple of it away from both sides, so it is left on
        one side only. Then carry on as before.
      </p>
      <TexBlock>
        {
          "\\begin{aligned} 7x + 3 &= 3x + 23 && \\\\ 4x + 3 &= 23 && \\text{take } 3x \\text{ from both sides} \\\\ 4x &= 20 && \\text{take 3 from both sides} \\\\ x &= 5 && \\text{divide both sides by 4} \\end{aligned}"
        }
      </TexBlock>
      <p>
        Check by putting the answer back into the original equation: <Tex>{"7 \\times 5 + 3 = 38"}</Tex> and{" "}
        <Tex>{"3 \\times 5 + 23 = 38"}</Tex>. Both sides agree, so 5 is right. A check like this takes seconds and
        catches nearly every slip.
      </p>
      <Interactive name="The balance">
        <p className="text-body text-ink-secondary">
          Try values of x and watch the balance tip until it levels at the solution. Then step through the working:
          every move does the same to both sides.
        </p>
        <BalanceSolver />
      </Interactive>
      <Slot id="eq-both" />

      <h2 className="text-h4">Brackets and fractions</h2>
      <p>With brackets, expand them first. Then collect like terms and solve as before.</p>
      <TexBlock>{"3(x - 4) = 2(x + 1) \\;\\Rightarrow\\; 3x - 12 = 2x + 2 \\;\\Rightarrow\\; x = 14."}</TexBlock>
      <Slot id="eq-brackets" />
      <p>
        With fractions, multiply both sides by a common multiple of the denominators, the lowest one for the smallest
        numbers. Every fraction then becomes a whole number of x&rsquo;s.
      </p>
      <TexBlock>
        {
          "\\frac{x}{3} + \\frac{x}{4} = 14 \\;\\Rightarrow\\; 4x + 3x = 168 \\;\\Rightarrow\\; 7x = 168 \\;\\Rightarrow\\; x = 24."
        }
      </TexBlock>
      <p>
        Here both sides were multiplied by 12, the lowest common multiple of 3 and 4. And a solution need not be a whole
        number: <Tex>{"2x + 1 = 4"}</Tex> gives <Tex>{"x = \\frac{3}{2}"}</Tex>, which is just as good an answer.
      </p>
      <Check>
        <p>
          Solve <Tex>{"5(x - 2) = 3x + 4"}</Tex>.
        </p>
        <Answer>
          <p>
            <Tex>{"x = 7"}</Tex>. Expanding gives <Tex>{"5x - 10 = 3x + 4"}</Tex>. Take <Tex>{"3x"}</Tex> from both
            sides, <Tex>{"2x - 10 = 4"}</Tex>, so <Tex>{"2x = 14"}</Tex>. Check: <Tex>{"5 \\times 5 = 25"}</Tex> and{" "}
            <Tex>{"21 + 4 = 25"}</Tex>.
          </p>
        </Answer>
      </Check>
      <Slot id="eq-fractions" />

      <h2 className="text-h4">One solution, none, or every number</h2>
      <p>
        Every linear equation can be brought to the form <Tex>{"ax + b = c"}</Tex>, and then this settles it.
      </p>
      <Theorem name="Exactly one solution">
        <p>
          If <Tex>{"a \\neq 0"}</Tex>, the equation <Tex>{"ax + b = c"}</Tex> has exactly one solution,{" "}
          <Tex>{"x = \\frac{c - b}{a}"}</Tex>.
        </p>
      </Theorem>
      <Proof>
        <p>
          Two things need showing: that this value is a solution, and that no other value is. First, putting it in,{" "}
          <Tex>{"a \\cdot \\frac{c - b}{a} + b = (c - b) + b = c"}</Tex>, so it is a solution. Second, suppose{" "}
          <Tex>{"x"}</Tex> is any solution. Taking <Tex>{"b"}</Tex> from both sides gives <Tex>{"ax = c - b"}</Tex>, and
          since <Tex>{"a \\neq 0"}</Tex> we may divide both sides by it, so <Tex>{"x = \\frac{c - b}{a}"}</Tex>. Every
          solution is this one value.
        </p>
      </Proof>
      <Gap>
        <p>
          When the unknown cancels, the theorem does not apply. <Tex>{"2(x + 3) = 2x + 5"}</Tex> becomes{" "}
          <Tex>{"2x + 6 = 2x + 5"}</Tex>, then <Tex>{"6 = 5"}</Tex>: false whatever x is, so there is no solution. But{" "}
          <Tex>{"2(x + 3) = 2x + 6"}</Tex> becomes <Tex>{"6 = 6"}</Tex>: true whatever x is, so every number is a
          solution. Such an equation is an identity, and the two sides were the same expression all along.
        </p>
      </Gap>
      <Slot id="eq-special" />

      <h2 className="text-h4">Searching with a loop</h2>
      <p>
        A computer can look for a solution by trying values one after another. A <em>while</em> loop that keeps going
        until the two sides agree finds a whole-number solution in a moment.
      </p>
      <Example name="A search, and its limits">
        <p>
          <Code>x = 0</Code>, then <Code>while 2 * x + 1 != 15:</Code> adds 1 to <Code>x</Code> until the sides agree,
          and stops at 7. It is slow for large answers, never reaches a negative one, and loops for ever when the answer
          is not a whole number, as with <Tex>{"2x + 1 = 4"}</Tex>. Algebra has none of these problems: it finds the
          exact solution, whatever it is, in a few steps.
        </p>
      </Example>
      <Slot id="eq-python" />

      <h2 className="text-h4">From words to an equation</h2>
      <p>
        Most equations worth solving arrive as a problem in words. Forming the equation is the real work, and it goes
        the same way every time.
      </p>
      <Principle name="Forming an equation">
        <p>
          Name the unknown with a letter and say exactly what it stands for, units and all. Write every other amount in
          the problem in terms of that letter. Write down the fact the problem states as an equation. Solve it. Then
          answer the question that was asked, which may not be the value of the letter, and check the answer against the
          words, not just the equation.
        </p>
      </Principle>
      <Example name="Ages">
        <p>
          Asha is 4 years older than her brother, and in 3 years their ages will add up to 30. Let <Tex>{"b"}</Tex> be
          her brother&rsquo;s age now, in years. Asha is <Tex>{"b + 4"}</Tex>. In 3 years they will be{" "}
          <Tex>{"b + 3"}</Tex> and <Tex>{"b + 7"}</Tex>, so <Tex>{"2b + 10 = 30"}</Tex> and <Tex>{"b = 10"}</Tex>. The
          question asked for Asha&rsquo;s age, so the answer is 14. Check: in 3 years they are 13 and 17, which add to
          30.
        </p>
      </Example>
      <Slot id="fe-numbers" />
      <Check>
        <p>A shirt costs ₹150 more than a cap, and together they cost ₹770. What does the cap cost?</p>
        <Answer>
          <p>
            ₹310. Let the cap cost <Tex>{"c"}</Tex> rupees, so the shirt costs <Tex>{"c + 150"}</Tex> and{" "}
            <Tex>{"2c + 150 = 770"}</Tex>, giving <Tex>{"c = 310"}</Tex>. Check: the shirt is ₹460, and{" "}
            <Tex>{"310 + 460 = 770"}</Tex>.
          </p>
        </Answer>
      </Check>
      <p>
        Lengths work the same way. If a rectangle is <Tex>{"w"}</Tex> cm wide and 5 cm longer than it is wide, its
        perimeter is <Tex>{"2w + 2(w + 5) = 4w + 10"}</Tex>, and a given perimeter becomes an equation in{" "}
        <Tex>{"w"}</Tex>. So do percentages: a price <Tex>{"p"}</Tex> after a 10% rise is <Tex>{"1.1p"}</Tex>, so a new
        price of ₹220 means <Tex>{"1.1p = 220"}</Tex> and <Tex>{"p = 200"}</Tex>.
      </p>
      <Slot id="fe-shapes" />
      <p>
        A <em>for</em> loop over a range can search for the answer to a word problem too, as long as you know it is a
        whole number in that range. Forming the equation tells you more: whether there is an answer at all, and exactly
        what it is.
      </p>
      <Slot id="fe-python" />

      <Next>
        <NextLesson id="alg-formulas">
          A formula is an equation with several letters, and the same moves rearrange it to give any one of them. An
          inequality is an equation&rsquo;s cousin, with one twist when you multiply by a negative number.
        </NextLesson>
        <p>
          <strong className="font-medium">Simultaneous equations.</strong> Problems with two unknowns need two
          equations, solved together. The method builds directly on this one: turn the pair into a single linear
          equation, and solve that.
        </p>
      </Next>
    </>
  );
}

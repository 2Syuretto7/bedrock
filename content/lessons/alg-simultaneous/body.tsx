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
import { PairFinder } from "@/components/viz/lazy";

/** Algebra, lesson 5: simultaneous linear equations, by substitution and by elimination. */
export default function Body() {
  return (
    <>
      <p>
        Two cups of chai and a samosa cost ₹50. One cup of chai and two samosas cost ₹55. What does each cost? Call the
        price of a chai <Tex>{"c"}</Tex> and of a samosa <Tex>{"s"}</Tex>, in rupees. The first fact says{" "}
        <Tex>{"2c + s = 50"}</Tex>, and on its own it has many solutions: a ₹10 chai and a ₹30 samosa, or ₹20 and ₹10,
        and so on. The second fact rules almost all of them out. Only one pair of prices fits both, and this lesson is
        about finding it.
      </p>

      <h2 className="text-h4">A pair of equations</h2>
      <Definition term="Simultaneous equations">
        <p>
          Equations are <em>simultaneous</em> when they must all hold at once, for the same values of the unknowns. A
          solution of a pair in <Tex>{"x"}</Tex> and <Tex>{"y"}</Tex> is a pair of numbers, written{" "}
          <Tex>{"(x, y)"}</Tex>, that makes both equations true.
        </p>
      </Definition>
      <p>
        Checking a pair is quick: put both numbers into both equations. <Tex>{"(15, 20)"}</Tex> solves the chai problem,
        since <Tex>{"2 \\times 15 + 20 = 50"}</Tex> and <Tex>{"15 + 2 \\times 20 = 55"}</Tex>. Both methods below work
        the same way at heart: they combine the two equations into one equation with one unknown, which you already know
        how to solve.
      </p>
      <Slot id="si-check" />

      <h2 className="text-h4">Substitution</h2>
      <p>
        When one equation already says what one letter is in terms of the other, put that into the other equation. The
        letter disappears, and one unknown is left.
      </p>
      <TexBlock>
        {
          "\\begin{aligned} y &= 2x - 1, \\quad 3x + y = 19 && \\\\ 3x + (2x - 1) &= 19 && \\text{put } 2x - 1 \\text{ in place of } y \\\\ 5x &= 20, \\text{ so } x = 4 && \\\\ y &= 2 \\times 4 - 1 = 7 && \\text{back into the first equation} \\end{aligned}"
        }
      </TexBlock>
      <p>
        So the solution is <Tex>{"(4, 7)"}</Tex>. Check it in the equation you did not use last:{" "}
        <Tex>{"3 \\times 4 + 7 = 19"}</Tex>. When neither equation has a letter on its own, rearrange one of them to
        make a letter its subject first, as in the last lesson, and choose the letter that needs the least work.
      </p>
      <Check>
        <p>
          Does <Tex>{"(3, -1)"}</Tex> solve both <Tex>{"2x + y = 5"}</Tex> and <Tex>{"x - 3y = 6"}</Tex>?
        </p>
        <Answer>
          <p>
            Yes. <Tex>{"2 \\times 3 + (-1) = 5"}</Tex>, and <Tex>{"3 - 3 \\times (-1) = 3 + 3 = 6"}</Tex>. Both are
            true, so the pair solves both equations.
          </p>
        </Answer>
      </Check>
      <Slot id="si-sub" />

      <h2 className="text-h4">Elimination</h2>
      <Principle name="Adding equal things to equal things">
        <p>
          If two equations are both true, then adding their left sides gives the same as adding their right sides, and
          the same goes for taking one from the other. Choose to add or take away so that one letter cancels: that
          eliminates it.
        </p>
      </Principle>
      <Example name="Taking one equation from the other">
        <p>
          <Tex>{"3x + 2y = 16"}</Tex> and <Tex>{"x + 2y = 8"}</Tex> both contain <Tex>{"2y"}</Tex>. Taking the second
          from the first gives <Tex>{"2x = 8"}</Tex>, so <Tex>{"x = 4"}</Tex>, and then <Tex>{"4 + 2y = 8"}</Tex> gives{" "}
          <Tex>{"y = 2"}</Tex>.
        </p>
      </Example>
      <Slot id="si-elim" />
      <p>
        When no letter has matching numbers in front of it, multiply one equation, or both, to make them match. A whole
        equation can be multiplied by any number but 0 without changing its solutions.
      </p>
      <TexBlock>
        {
          "\\begin{aligned} 2x + 3y &= 13, \\quad 4x - y = 5 && \\\\ 12x - 3y &= 15 && \\text{the second, times 3} \\\\ 14x &= 28 && \\text{added to the first: } y \\text{ cancels} \\\\ x &= 2, \\; y = 3 && \\end{aligned}"
        }
      </TexBlock>
      <p>
        The chai problem goes the same way. Double <Tex>{"c + 2s = 55"}</Tex> to get <Tex>{"2c + 4s = 110"}</Tex>, take{" "}
        <Tex>{"2c + s = 50"}</Tex> from it, and <Tex>{"3s = 60"}</Tex>: a samosa costs ₹20, and a chai{" "}
        <Tex>{"\\frac{50 - 20}{2} = 15"}</Tex> rupees.
      </p>
      <Check>
        <p>
          Solve <Tex>{"x + y = 10"}</Tex> and <Tex>{"x - y = 4"}</Tex> together.
        </p>
        <Answer>
          <p>
            <Tex>{"(7, 3)"}</Tex>. Adding the equations, <Tex>{"2x = 14"}</Tex>, so <Tex>{"x = 7"}</Tex>, and then{" "}
            <Tex>{"y = 10 - 7 = 3"}</Tex>. Check: <Tex>{"7 - 3 = 4"}</Tex>.
          </p>
        </Answer>
      </Check>
      <Slot id="si-scale" />

      <h2 className="text-h4">One solution, none, or infinitely many</h2>
      <p>
        Each equation in a pair has a whole line of solutions on its own. The grid below shows them for whole numbers,
        and a pair&rsquo;s solution is where the two lines meet.
      </p>
      <Interactive name="Where the pairs meet">
        <p className="text-body text-ink-secondary">
          Move x and y to try a pair in both equations, and choose a different pair of equations to see how they can
          meet once, never, or everywhere.
        </p>
        <PairFinder />
      </Interactive>
      <p>Most pairs have exactly one solution. Two kinds do not, and both can be spotted before you start.</p>
      <Theorem name="A pair with no solution">
        <p>
          Suppose the left side of one equation is <Tex>{"k"}</Tex> times the left side of the other, but its right side
          is not <Tex>{"k"}</Tex> times the other&rsquo;s right side. Then the pair has no solution.
        </p>
      </Theorem>
      <Proof>
        <p>
          Write the equations as <Tex>{"L = r"}</Tex> and <Tex>{"kL = R"}</Tex>, where <Tex>{"L"}</Tex> is an expression
          in <Tex>{"x"}</Tex> and <Tex>{"y"}</Tex>, and <Tex>{"R \\neq kr"}</Tex>. Suppose some pair{" "}
          <Tex>{"(x, y)"}</Tex> solved both. Then <Tex>{"L = r"}</Tex> there, so <Tex>{"kL = kr"}</Tex>. But the second
          equation says <Tex>{"kL = R"}</Tex>, so <Tex>{"R = kr"}</Tex>, which is false. So no pair solves both.
        </p>
      </Proof>
      <Gap>
        <p>
          If the right side is <Tex>{"k"}</Tex> times the other&rsquo;s too, as with <Tex>{"x + 2y = 8"}</Tex> and{" "}
          <Tex>{"2x + 4y = 16"}</Tex>, the second equation is the first one doubled. It adds no new fact, so every pair
          that solves the first solves both: infinitely many solutions. Elimination shows both cases at once, because
          both letters cancel together, leaving something like <Tex>{"0 = 3"}</Tex>, false, or <Tex>{"0 = 0"}</Tex>,
          always true.
        </p>
      </Gap>
      <Slot id="si-special" />

      <h2 className="text-h4">Searching for a pair</h2>
      <p>
        Two nested <Code>for</Code> loops can try every pair of whole numbers in a range and print those that satisfy
        both equations. It finds whole-number solutions only, and with a range of n values it makes{" "}
        <Tex>{"n \\times n"}</Tex> tries, so it slows down fast as the range grows. Elimination finds the one solution,
        whole or not, in three or four steps.
      </p>
      <Slot id="si-python" />

      <h2 className="text-h4">Two facts, two equations</h2>
      <p>
        Problems with two unknowns give two facts. Name both unknowns, write each fact as an equation, solve the pair,
        and answer the question asked. If a problem gives only one fact about two unknowns, it has many answers, and no
        method will find just one.
      </p>
      <Slot id="si-form" />

      <Next>
        <NextLesson id="py-def">
          Back to Python, and your own functions: a piece of code named with <Code>def</Code>, written once and run
          wherever you call it.
        </NextLesson>
        <p>
          <strong className="font-medium">Functions and graphs.</strong> Each linear equation in <Tex>{"x"}</Tex> and{" "}
          <Tex>{"y"}</Tex> is a straight line, and the solution of a pair is the point where the two lines cross. A pair
          with no solution is two parallel lines; infinitely many is the same line twice.
        </p>
        <p>
          <strong className="font-medium">Linear algebra.</strong> A model can have thousands of equations in thousands
          of unknowns. Gaussian elimination, the workhorse for solving them, is the elimination you did here, organised
          so that a computer can do it, and matrices are the notation that keeps it tidy.
        </p>
      </Next>
    </>
  );
}

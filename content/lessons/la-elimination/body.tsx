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
import { TryIt } from "@/components/lesson/code-question";
import { Slot } from "@/components/lesson/slot";
import { Tex, TexBlock } from "@/components/maths/tex";
import { EliminationSteps } from "@/components/viz/lazy";

/** Linear algebra I, lesson 3: systems of equations and elimination. */
export default function Body() {
  return (
    <>
      <p>
        A pair of equations in two unknowns can be solved by eliminating one unknown. Real problems bring hundreds or
        millions of equations: the currents in a circuit, the prices in an economy, the weights that fit a model to its
        data. This lesson writes any such system as one matrix equation and solves it by the same idea, made into a
        method a computer can follow.
      </p>

      <h2 className="text-h4">Systems of equations</h2>
      <Definition term="Linear system">
        <p>
          A system of <Tex>{"m"}</Tex> linear equations in <Tex>{"n"}</Tex> unknowns is one matrix equation,{" "}
          <Tex>{"Ax = b"}</Tex>, where <Tex>{"A"}</Tex> is the <Tex>{"m \\times n"}</Tex> matrix of coefficients,{" "}
          <Tex>{"x"}</Tex> the vector of unknowns and <Tex>{"b"}</Tex> the right-hand sides:
        </p>
        <TexBlock>
          {
            "\\begin{aligned} x + 2y &= 5 \\\\ 3x - y &= 1 \\end{aligned} \\quad \\text{is} \\quad \\begin{pmatrix} 1 & 2 \\\\ 3 & -1 \\end{pmatrix} \\begin{pmatrix} x \\\\ y \\end{pmatrix} = \\begin{pmatrix} 5 \\\\ 1 \\end{pmatrix}."
          }
        </TexBlock>
        <p>
          A <em>solution</em> is a vector <Tex>{"x"}</Tex> that makes every equation true at once.
        </p>
      </Definition>
      <Principle name="Two pictures">
        <p>
          In the <em>row picture</em>, each equation is a line in the plane, or a plane in space when there are three
          unknowns, and the solutions are the points on all of them. Above, the lines <Tex>{"x + 2y = 5"}</Tex> and{" "}
          <Tex>{"3x - y = 1"}</Tex> cross at <Tex>{"(1, 2)"}</Tex>. In the <em>column picture</em>, the system asks for
          the combination of the columns that makes <Tex>{"b"}</Tex>:{" "}
          <Tex>{"1 \\cdot (1, 3) + 2 \\cdot (2, -1) = (5, 1)"}</Tex>. The two pictures describe the same numbers; the
          column picture says a solution exists exactly when <Tex>{"b"}</Tex> is a combination of the columns.
        </p>
      </Principle>
      <Check>
        <p>
          What does the single equation <Tex>{"x + y + z = 1"}</Tex> describe in space, and how many solutions has it?
        </p>
        <Answer>
          <p>
            A plane, the one through <Tex>{"(1, 0, 0)"}</Tex>, <Tex>{"(0, 1, 0)"}</Tex> and <Tex>{"(0, 0, 1)"}</Tex>.
            Every point on it is a solution, so there are infinitely many: one equation cannot pin down three unknowns.
          </p>
        </Answer>
      </Check>
      <Slot id="sys-pictures" />

      <Theorem name="One, none or infinitely many">
        <p>
          A linear system has exactly one solution, no solution, or infinitely many. It never has exactly two, or any
          other finite number above one.
        </p>
      </Theorem>
      <Proof>
        <p>
          Suppose <Tex>{"Ax = b"}</Tex> and <Tex>{"Ay = b"}</Tex> with <Tex>{"x \\ne y"}</Tex>. For every number{" "}
          <Tex>{"t"}</Tex>, linearity gives <Tex>{"A(x + t(y - x)) = Ax + t(Ay - Ax) = b + t(b - b) = b"}</Tex>, so
          every point on the line through <Tex>{"x"}</Tex> and <Tex>{"y"}</Tex> is a solution too. Different values of{" "}
          <Tex>{"t"}</Tex> give different points, as <Tex>{"y - x \\ne 0"}</Tex>, so there are infinitely many. So a
          system with more than one solution has infinitely many.
        </p>
      </Proof>
      <Example name="The three cases with two lines">
        <p>
          <Tex>{"x + y = 2"}</Tex> and <Tex>{"x - y = 0"}</Tex> cross at one point, <Tex>{"(1, 1)"}</Tex>.{" "}
          <Tex>{"x + y = 2"}</Tex> and <Tex>{"x + y = 3"}</Tex> are parallel and never meet: no solution.{" "}
          <Tex>{"x + y = 2"}</Tex> and <Tex>{"2x + 2y = 4"}</Tex> are the same line, so every point on it is a solution.
        </p>
      </Example>
      <Slot id="sys-count" />

      <h2 className="text-h4">Elimination</h2>
      <Principle name="Row operations">
        <p>
          Three changes to a system never change its solutions: swapping two equations, multiplying an equation by a
          number other than 0, and adding a multiple of one equation to another. Each can be undone by another of the
          same kind, so no solution is lost and none is gained. Working on the <em>augmented matrix</em>{" "}
          <Tex>{"[A \\mid b]"}</Tex>, which is <Tex>{"A"}</Tex> with <Tex>{"b"}</Tex> as an extra column, each operation
          acts on rows.
        </p>
      </Principle>
      <Definition term="Forward elimination">
        <p>
          Take the first column. Its entry in the top row is the <em>pivot</em>; from each row below, subtract the
          multiple of the top row that makes its entry in that column 0, the multiple being the entry divided by the
          pivot. Then do the same in the next column, from the second row down, and so on. What is left is{" "}
          <em>upper triangular</em>: 0 everywhere below the pivots.
        </p>
      </Definition>
      <Example name="Three equations">
        <p>
          For <Tex>{"x + y + z = 6"}</Tex>, <Tex>{"2x + y - z = 1"}</Tex> and <Tex>{"x - y + 2z = 5"}</Tex>, take row 2
          minus 2 times row 1 and row 3 minus row 1, then row 3 minus 2 times the new row 2:
        </p>
        <TexBlock>
          {
            "\\left[\\begin{array}{ccc|c} 1 & 1 & 1 & 6 \\\\ 2 & 1 & -1 & 1 \\\\ 1 & -1 & 2 & 5 \\end{array}\\right] \\to \\left[\\begin{array}{ccc|c} 1 & 1 & 1 & 6 \\\\ 0 & -1 & -3 & -11 \\\\ 0 & -2 & 1 & -1 \\end{array}\\right] \\to \\left[\\begin{array}{ccc|c} 1 & 1 & 1 & 6 \\\\ 0 & -1 & -3 & -11 \\\\ 0 & 0 & 7 & 21 \\end{array}\\right]"
          }
        </TexBlock>
        <p>
          The last row says <Tex>{"7z = 21"}</Tex>, so <Tex>{"z = 3"}</Tex>. Then <Tex>{"-y - 9 = -11"}</Tex> gives{" "}
          <Tex>{"y = 2"}</Tex>, and <Tex>{"x + 2 + 3 = 6"}</Tex> gives <Tex>{"x = 1"}</Tex>. Working from the last
          equation up like this is <em>back substitution</em>.
        </p>
      </Example>
      <Interactive name="Elimination, a step at a time">
        <p className="text-body text-ink-secondary">
          Step through elimination on four systems: the one above, one whose first pivot place holds 0, one with no
          solution and one with infinitely many. The marked entry is the pivot each step works below.
        </p>
        <EliminationSteps />
      </Interactive>
      <Slot id="el-steps" />

      <Principle name="Reading the result">
        <p>
          When forward elimination ends, the matrix says which case the system is in. A row{" "}
          <Tex>{"(0 \\; 0 \\; \\cdots \\; 0 \\mid c)"}</Tex> with <Tex>{"c \\ne 0"}</Tex> says <Tex>{"0 = c"}</Tex>: no
          solution. Otherwise, if some column has no pivot, its unknown is <em>free</em>: choose it to be any number{" "}
          <Tex>{"t"}</Tex>, and back substitution gives the rest in terms of <Tex>{"t"}</Tex>, infinitely many
          solutions. If every column has a pivot, there is exactly one.
        </p>
      </Principle>
      <Gap>
        <p>
          A 0 in the pivot place does not end elimination: swap in a row below with a non-zero entry in that column, and
          carry on. Only when every entry from there down is 0 does the column have no pivot. On a computer, a pivot
          that is merely tiny is dangerous too, since dividing by it magnifies rounding errors, so programs swap the
          largest entry into the pivot place, which is called <em>partial pivoting</em>.
        </p>
      </Gap>
      <Principle name="What elimination costs">
        <p>
          Clearing the first column of an <Tex>{"n \\times n"}</Tex> system changes about <Tex>{"n^2"}</Tex> entries,
          the next about <Tex>{"(n - 1)^2"}</Tex>, and so on, about <Tex>{"\\frac{n^3}{3}"}</Tex> multiplications in
          all: <Tex>{"O(n^3)"}</Tex>. Back substitution takes only about <Tex>{"\\frac{n^2}{2}"}</Tex>. A thousand
          equations take some 300 million multiplications, under a second on a laptop.
        </p>
      </Principle>
      <TryIt id="el-try-exact">
        <p>
          Run it. The same elimination runs twice on 12 equations whose solution is all 1s, once in floating point and
          once with exact fractions. The floats come out several per cent wrong: this system is so sensitive that the
          tiny rounding of each step is magnified. Fractions are exact but slow, which is why numerical methods study
          how to keep floating point honest.
        </p>
      </TryIt>
      <Check>
        <p>
          After elimination, the last row of <Tex>{"[A \\mid b]"}</Tex> is all 0s, and the rows above have pivots in the
          first two of three columns. How many solutions are there?
        </p>
        <Answer>
          <p>
            Infinitely many. The zero row says <Tex>{"0 = 0"}</Tex>, which is no restriction at all, and the third
            unknown has no pivot, so it is free: each value of it gives one solution.
          </p>
        </Answer>
      </Check>
      <Slot id="el-read" />

      <h2 className="text-h4">Prove it</h2>
      <Slot id="el-prove" />

      <Next>
        <NextLesson id="la-elimination-matrices">
          Each step of elimination is itself a multiplication: by the identity with one entry changed, or with two rows
          exchanged. Written that way, the whole of elimination becomes one matrix that turns <Tex>{"A"}</Tex> into{" "}
          <Tex>{"U"}</Tex>.
        </NextLesson>
        <p>
          <strong className="font-medium">Least squares.</strong> When there are more equations than unknowns, as when
          fitting a line to a hundred points, there is usually no exact solution, and the best one solves a smaller
          system built from the transpose.
        </p>
        <p>
          <strong className="font-medium">Numerical methods and floating point.</strong> Why some systems magnify
          rounding errors so much, how to measure it with a condition number, and how partial pivoting keeps elimination
          stable.
        </p>
      </Next>
    </>
  );
}

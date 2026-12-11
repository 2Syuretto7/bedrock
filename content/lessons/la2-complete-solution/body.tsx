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
import { Slot } from "@/components/lesson/slot";
import { Tex, TexBlock } from "@/components/maths/tex";
import { CompleteSolution } from "@/components/viz/lazy";

/** Linear algebra II, lesson 4: the reduced row echelon form and the complete solution to Ax = b. */
export default function Body() {
  return (
    <>
      <p>
        The four fundamental subspaces came from elimination to an echelon form, with back substitution to finish.
        Carry elimination two steps further and back substitution disappears: the matrix itself shows the pivot
        columns, the free variables and every special solution. Then one more column, the right-hand side{" "}
        <Tex>{"b"}</Tex>, says whether <Tex>{"Ax = b"}</Tex> can be solved and what all its solutions are.
      </p>

      <h2 className="text-h4">Reduced row echelon form</h2>
      <Definition term="Reduced row echelon form">
        <p>
          A matrix is in <em>reduced row echelon form</em> when it is in echelon form, every pivot is 1, and each
          pivot is the only nonzero entry in its column. Gauss–Jordan elimination, which found inverses, gets there
          from any <Tex>{"A"}</Tex>, square or not: eliminate below the pivots as usual, divide each pivot row by its pivot, then subtract
          multiples of each pivot row from the rows above it. The result is written <Tex>{"R"}</Tex>, or{" "}
          <Tex>{"\\operatorname{rref}(A)"}</Tex>.
        </p>
      </Definition>
      <Principle name="Reading the special solutions">
        <p>
          Each nonzero row of <Tex>{"R"}</Tex> reads: its pivot variable plus its entries in the free columns times
          the free variables equals 0. So the special solution for a free column <Tex>{"j"}</Tex> has a 1 in place{" "}
          <Tex>{"j"}</Tex>, a 0 at every other free variable, and at each pivot variable minus that pivot row&rsquo;s
          entry in column <Tex>{"j"}</Tex>. When the pivot columns come first,
        </p>
        <TexBlock>
          {
            "R = \\begin{pmatrix} I & F \\\\ 0 & 0 \\end{pmatrix}, \\qquad \\text{and the special solutions are the columns of } \\begin{pmatrix} -F \\\\ I \\end{pmatrix}."
          }
        </TexBlock>
      </Principle>
      <Example name="Gauss–Jordan on a 3 by 4 matrix">
        <p>
          Subtract 2 and 3 times row 1 from rows 2 and 3, then row 2 from row 3. Divide row 2 by its pivot, 2, and
          subtract twice the new row 2 from row 1:
        </p>
        <TexBlock>
          {
            "A = \\begin{pmatrix} 1 & 2 & 2 & 2 \\\\ 2 & 4 & 6 & 8 \\\\ 3 & 6 & 8 & 10 \\end{pmatrix} \\;\\to\\; R = \\begin{pmatrix} 1 & 2 & 0 & -2 \\\\ 0 & 0 & 1 & 2 \\\\ 0 & 0 & 0 & 0 \\end{pmatrix}"
          }
        </TexBlock>
        <p>
          The pivots are in columns 1 and 3, so <Tex>{"x_2"}</Tex> and <Tex>{"x_4"}</Tex> are free. Row 1 says{" "}
          <Tex>{"x_1 = -2x_2 + 2x_4"}</Tex> and row 2 says <Tex>{"x_3 = -2x_4"}</Tex>, so the special solutions are{" "}
          <Tex>{"(-2, 1, 0, 0)"}</Tex> and <Tex>{"(2, 0, -2, 1)"}</Tex>.
        </p>
      </Example>
      <Theorem name="The reduced form is unique">
        <p>
          Every matrix has exactly one reduced row echelon form, whichever row operations reach it.
        </p>
      </Theorem>
      <Proof>
        <p>
          Row operations never change the solutions of <Tex>{"Ax = 0"}</Tex>, so a combination of columns of{" "}
          <Tex>{"A"}</Tex> is 0 exactly when the same combination of columns of <Tex>{"R"}</Tex> is. So a column of{" "}
          <Tex>{"R"}</Tex> is a combination of the columns before it exactly when that column of <Tex>{"A"}</Tex> is:
          the pivot columns are the columns of <Tex>{"A"}</Tex> that are not combinations of earlier ones, fixed by{" "}
          <Tex>{"A"}</Tex> alone. The <Tex>{"k"}</Tex>th pivot column of <Tex>{"R"}</Tex> is the <Tex>{"k"}</Tex>th
          unit vector. A free column of <Tex>{"A"}</Tex> is one combination of the pivot columns before it, with
          weights that independence makes unique, and the same weights give that column of <Tex>{"R"}</Tex>, so its
          entries are those weights. Every column of <Tex>{"R"}</Tex> is fixed by <Tex>{"A"}</Tex>. ∎
        </p>
      </Proof>
      <Gap>
        <p>
          The entries of <Tex>{"F"}</Tex> enter the special solutions with their signs changed. A row{" "}
          <Tex>{"x_1 + 2x_2 - 2x_4 = 0"}</Tex> gives <Tex>{"x_1 = -2x_2 + 2x_4"}</Tex>, so the 2 in{" "}
          <Tex>{"R"}</Tex> becomes a <Tex>{"-2"}</Tex> in a special solution and the <Tex>{"-2"}</Tex> becomes a 2.
        </p>
      </Gap>
      <Check>
        <p>
          Reduce <Tex>{"\\begin{pmatrix} 2 & 4 & 2 \\\\ 1 & 3 & 2 \\end{pmatrix}"}</Tex> to its reduced row echelon
          form, and read off its special solution.
        </p>
        <Answer>
          <p>
            Subtracting half of row 1 from row 2 leaves <Tex>{"(0, 1, 1)"}</Tex>. Halving row 1 gives{" "}
            <Tex>{"(1, 2, 1)"}</Tex>, and subtracting twice row 2 from it gives <Tex>{"(1, 0, -1)"}</Tex>. So{" "}
            <Tex>{"R"}</Tex> has rows <Tex>{"(1, 0, -1)"}</Tex> and <Tex>{"(0, 1, 1)"}</Tex>, the free variable is{" "}
            <Tex>{"x_3"}</Tex>, and the special solution is <Tex>{"(1, -1, 1)"}</Tex>.
          </p>
        </Answer>
      </Check>
      <Slot id="cs-rref" />

      <h2 className="text-h4">The complete solution</h2>
      <Principle name="When there is a solution">
        <p>
          Reduce the augmented matrix <Tex>{"[\\,A \\mid b\\,]"}</Tex> to <Tex>{"[\\,R \\mid d\\,]"}</Tex>. Each zero row
          of <Tex>{"R"}</Tex> says <Tex>{"0 = d_i"}</Tex>, so there is a solution exactly when every such{" "}
          <Tex>{"d_i"}</Tex> is 0. Each zero row came from a combination of the rows of <Tex>{"A"}</Tex> that gives
          the zero row, a vector <Tex>{"y"}</Tex> of the left null space, and the condition says{" "}
          <Tex>{"y^\\mathsf{T}b = 0"}</Tex>. That is <Tex>{"b"}</Tex> in the column space, put as equations.
        </p>
      </Principle>
      <Definition term="Particular solution">
        <p>
          When there is a solution, set every free variable to 0. Each nonzero row of <Tex>{"[\\,R \\mid d\\,]"}</Tex>{" "}
          then says its pivot variable equals its <Tex>{"d_i"}</Tex>. That vector, <Tex>{"x_p"}</Tex>, is a{" "}
          <em>particular solution</em> of <Tex>{"Ax = b"}</Tex>.
        </p>
      </Definition>
      <Theorem name="The complete solution">
        <p>
          If <Tex>{"Ax_p = b"}</Tex>, the solutions of <Tex>{"Ax = b"}</Tex> are exactly the vectors{" "}
          <Tex>{"x = x_p + x_n"}</Tex> with <Tex>{"x_n"}</Tex> in the null space of <Tex>{"A"}</Tex>.
        </p>
      </Theorem>
      <Proof>
        <p>
          If <Tex>{"x_n"}</Tex> is in <Tex>{"N(A)"}</Tex>, then <Tex>{"A(x_p + x_n) = b + 0 = b"}</Tex>. If{" "}
          <Tex>{"Ax = b"}</Tex>, then <Tex>{"A(x - x_p) = b - b = 0"}</Tex>, so <Tex>{"x - x_p"}</Tex> is in{" "}
          <Tex>{"N(A)"}</Tex> and <Tex>{"x"}</Tex> is <Tex>{"x_p"}</Tex> plus it. ∎
        </p>
      </Proof>
      <Example name="The complete solution of a 3 by 4 system">
        <p>
          With the matrix above and <Tex>{"b = (1, 5, 6)"}</Tex>, the same steps on <Tex>{"[\\,A \\mid b\\,]"}</Tex>{" "}
          end with
        </p>
        <TexBlock>
          {
            "[\\,R \\mid d\\,] = \\left(\\begin{array}{cccc|c} 1 & 2 & 0 & -2 & -2 \\\\ 0 & 0 & 1 & 2 & \\tfrac{3}{2} \\\\ 0 & 0 & 0 & 0 & 0 \\end{array}\\right)"
          }
        </TexBlock>
        <p>
          The zero row ends in 0, so there is a solution; here the condition was <Tex>{"b_3 = b_1 + b_2"}</Tex>. With{" "}
          <Tex>{"x_2 = x_4 = 0"}</Tex>, <Tex>{"x_p = (-2, 0, \\tfrac{3}{2}, 0)"}</Tex>, and every solution is
        </p>
        <TexBlock>{"x = (-2, 0, \\tfrac{3}{2}, 0) + x_2(-2, 1, 0, 0) + x_4(2, 0, -2, 1)."}</TexBlock>
      </Example>
      <Principle name="Four cases by rank">
        <p>
          For an <Tex>{"m \\times n"}</Tex> matrix of rank <Tex>{"r"}</Tex>, the zero rows number{" "}
          <Tex>{"m - r"}</Tex> and the free variables <Tex>{"n - r"}</Tex>, so:
        </p>
        <ul className="flex list-disc flex-col gap-1 pl-6 text-body text-ink">
          <li>
            <Tex>{"r = m = n"}</Tex>: square and invertible, exactly one solution for every <Tex>{"b"}</Tex>.
          </li>
          <li>
            <Tex>{"r = m < n"}</Tex>: no zero rows, so a solution for every <Tex>{"b"}</Tex>, and infinitely many.
          </li>
          <li>
            <Tex>{"r = n < m"}</Tex>: no free variables, so no solution or exactly one.
          </li>
          <li>
            <Tex>{"r < m"}</Tex> and <Tex>{"r < n"}</Tex>: no solution or infinitely many.
          </li>
        </ul>
      </Principle>
      <Interactive name="Complete solution">
        <p className="text-body text-ink-secondary">
          Step Gauss–Jordan through an augmented matrix to its reduced form. When there is a solution, move the free
          variables and watch <Tex>{"x"}</Tex> travel along the shifted null space while <Tex>{"Ax"}</Tex> stays
          equal to <Tex>{"b"}</Tex>.
        </p>
        <CompleteSolution />
      </Interactive>
      <Gap>
        <p>
          When <Tex>{"b \\ne 0"}</Tex> the solutions are not a subspace: they never include 0, and the sum of two
          solutions solves <Tex>{"Ax = 2b"}</Tex>. They are the null space moved by <Tex>{"x_p"}</Tex>, a line or plane
          that misses the origin.
        </p>
      </Gap>
      <Check>
        <p>
          A <Tex>{"2 \\times 2"}</Tex> matrix <Tex>{"A"}</Tex> has rank 1. Which of the four cases is it in, and what
          can the solutions of <Tex>{"Ax = b"}</Tex> look like?
        </p>
        <Answer>
          <p>
            <Tex>{"r = 1"}</Tex> is below both <Tex>{"m = 2"}</Tex> and <Tex>{"n = 2"}</Tex>, the last case. For{" "}
            <Tex>{"b"}</Tex> off the line that is the column space there is no solution; for <Tex>{"b"}</Tex> on it
            the solutions are a whole line in the plane, parallel to the null space.
          </p>
        </Answer>
      </Check>
      <Slot id="cs-complete" />

      <h2 className="text-h4">Prove it</h2>
      <Slot id="cs-prove" />

      <Next>
        <NextLesson id="la2-change-of-basis">
          Linear maps between any two vector spaces, the matrix of one in bases of your choosing, and how that matrix
          changes when the bases do.
        </NextLesson>
        <p>
          <strong className="font-medium">No solution at all.</strong> When <Tex>{"b"}</Tex> is outside the column
          space there is nothing to solve, yet data almost always lands there. Least squares finds the{" "}
          <Tex>{"x"}</Tex> that comes closest, and the four subspaces at right angles are what make it work.
        </p>
        <p>
          <strong className="font-medium">Solvers in practice.</strong> Numerical libraries never form the reduced
          form: a pivot that should be 0 comes out as a tiny rounding error and changes the rank. They factor the
          matrix instead and decide the rank with a tolerance, which the singular value decomposition makes exact.
        </p>
      </Next>
    </>
  );
}

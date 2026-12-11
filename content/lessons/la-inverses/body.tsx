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
import { GaussJordanSteps } from "@/components/viz/lazy";

/** Linear algebra I, lesson 7: the inverse, Gauss–Jordan elimination, and singular matrices. */
export default function Body() {
  return (
    <>
      <p>
        A function can be undone when no two inputs share an output. A matrix is a function of vectors, and the same
        question decides whether it can be undone: does it keep different vectors apart, or does it squash some of them
        together? The last lesson undid single steps of elimination. This one undoes whole matrices, finds the matrix
        that does it by elimination, and says exactly when there is none.
      </p>

      <h2 className="text-h4">The inverse</h2>
      <Definition term="Inverse">
        <p>
          A square matrix <Tex>{"A"}</Tex> is <em>invertible</em> when there is a matrix <Tex>{"A^{-1}"}</Tex> with{" "}
          <Tex>{"A^{-1}A = I"}</Tex> and <Tex>{"AA^{-1} = I"}</Tex>: doing <Tex>{"A"}</Tex> and then{" "}
          <Tex>{"A^{-1}"}</Tex>, or the other way round, changes nothing. Then <Tex>{"Ax = b"}</Tex> has exactly one
          solution for every <Tex>{"b"}</Tex>, namely <Tex>{"x = A^{-1}b"}</Tex>.
        </p>
      </Definition>
      <Theorem name="An inverse is unique">
        <p>
          If <Tex>{"BA = I"}</Tex> and <Tex>{"AC = I"}</Tex>, then <Tex>{"B = C"}</Tex>. So a matrix has at most one
          inverse, and the notation <Tex>{"A^{-1}"}</Tex> names it.
        </p>
      </Theorem>
      <Proof>
        <p>
          By the associative law, <Tex>{"B = BI = B(AC) = (BA)C = IC = C"}</Tex>. ∎
        </p>
      </Proof>
      <Principle name="The inverse of a 2 by 2 matrix">
        <p>
          When <Tex>{"ad - bc \\ne 0"}</Tex>,
        </p>
        <TexBlock>
          {
            "\\begin{pmatrix} a & b \\\\ c & d \\end{pmatrix}^{-1} = \\frac{1}{ad - bc} \\begin{pmatrix} d & -b \\\\ -c & a \\end{pmatrix}:"
          }
        </TexBlock>
        <p>
          swap the two entries on the diagonal, change the signs of the other two, and divide by <Tex>{"ad - bc"}</Tex>.
          Multiplying out checks it: either product is <Tex>{"\\frac{1}{ad - bc}"}</Tex> times a matrix with{" "}
          <Tex>{"ad - bc"}</Tex> on the diagonal and 0 elsewhere. The number <Tex>{"ad - bc"}</Tex> has a version for
          every size, the subject of the lesson on determinants.
        </p>
      </Principle>
      <Example name="Undoing a matrix">
        <p>
          For <Tex>{"A = \\begin{pmatrix} 2 & 1 \\\\ 5 & 3 \\end{pmatrix}"}</Tex>, <Tex>{"ad - bc = 6 - 5 = 1"}</Tex>,
          so <Tex>{"A^{-1} = \\begin{pmatrix} 3 & -1 \\\\ -5 & 2 \\end{pmatrix}"}</Tex>, and the one solution of{" "}
          <Tex>{"Ax = (4, 9)"}</Tex> is <Tex>{"A^{-1}(4, 9) = (12 - 9, -20 + 18) = (3, -2)"}</Tex>.
        </p>
      </Example>
      <Theorem name="The inverse of a product">
        <p>
          If <Tex>{"A"}</Tex> and <Tex>{"B"}</Tex> are invertible and the same size, so is <Tex>{"AB"}</Tex>, and{" "}
          <Tex>{"(AB)^{-1} = B^{-1}A^{-1}"}</Tex>.
        </p>
      </Theorem>
      <Proof>
        <p>
          By the associative law, <Tex>{"(AB)(B^{-1}A^{-1}) = A(BB^{-1})A^{-1} = AIA^{-1} = AA^{-1} = I"}</Tex>, and in
          the same way <Tex>{"(B^{-1}A^{-1})(AB) = B^{-1}(A^{-1}A)B = B^{-1}B = I"}</Tex>. So{" "}
          <Tex>{"B^{-1}A^{-1}"}</Tex> is the inverse of <Tex>{"AB"}</Tex>. The order reverses as it does for socks and
          shoes: what goes on last comes off first. ∎
        </p>
      </Proof>
      <p>
        So the product <Tex>{"E = E_{32}E_{31}E_{21}"}</Tex> that elimination builds is invertible, with{" "}
        <Tex>{"E^{-1} = E_{21}^{-1}E_{31}^{-1}E_{32}^{-1}"}</Tex>, and the same holds for any product of elementary and
        permutation matrices.
      </p>
      <Check>
        <p>
          <Tex>{"A"}</Tex> is invertible and <Tex>{"A^2 = A"}</Tex>. What is <Tex>{"A"}</Tex>?
        </p>
        <Answer>
          <p>
            The identity. Multiply both sides of <Tex>{"AA = A"}</Tex> on the left by <Tex>{"A^{-1}"}</Tex>:{" "}
            <Tex>{"A^{-1}AA = A^{-1}A"}</Tex>, so <Tex>{"IA = I"}</Tex> and <Tex>{"A = I"}</Tex>.
          </p>
        </Answer>
      </Check>
      <Slot id="inv-two" />

      <h2 className="text-h4">Finding the inverse by elimination</h2>
      <Definition term="Gauss–Jordan elimination">
        <p>
          Write <Tex>{"[A \\mid I]"}</Tex> and use row operations on the whole of it to turn the left half into{" "}
          <Tex>{"I"}</Tex>: down each column, exchange rows if the pivot place holds 0, divide the pivot row by its
          pivot, and clear the rest of the column, above the pivot as well as below. If every column has a pivot, the
          left half ends as <Tex>{"I"}</Tex> and the right half is <Tex>{"A^{-1}"}</Tex>.
        </p>
      </Definition>
      <Theorem name="Why the right half is the inverse">
        <p>
          If row operations turn <Tex>{"[A \\mid I]"}</Tex> into <Tex>{"[I \\mid B]"}</Tex>, then{" "}
          <Tex>{"B = A^{-1}"}</Tex>.
        </p>
      </Theorem>
      <Proof>
        <p>
          Each operation is a multiplication on the left by an elementary matrix, a permutation matrix, or a diagonal
          matrix that divides one row by a non-zero number, and each of those is invertible. Let <Tex>{"E"}</Tex> be
          their product. It acts on both halves, so <Tex>{"EA = I"}</Tex> and <Tex>{"EI = B"}</Tex>, which says{" "}
          <Tex>{"B = E"}</Tex> and <Tex>{"BA = I"}</Tex>. As a product of invertible matrices, <Tex>{"B"}</Tex> is
          invertible, so <Tex>{"A = B^{-1}(BA) = B^{-1}"}</Tex>, and then <Tex>{"AB = B^{-1}B = I"}</Tex> too. ∎
        </p>
      </Proof>
      <Example name="Gauss–Jordan on a 2 by 2 matrix">
        <p>
          Take row 2 minus <Tex>{"\\frac{5}{2}"}</Tex> times row 1, then row 1 minus 2 times row 2, then divide each row
          by its pivot:
        </p>
        <TexBlock>
          {
            "\\left[\\begin{array}{cc|cc} 2 & 1 & 1 & 0 \\\\ 5 & 3 & 0 & 1 \\end{array}\\right] \\to \\left[\\begin{array}{cc|cc} 2 & 1 & 1 & 0 \\\\ 0 & \\frac{1}{2} & -\\frac{5}{2} & 1 \\end{array}\\right] \\to \\left[\\begin{array}{cc|cc} 2 & 0 & 6 & -2 \\\\ 0 & \\frac{1}{2} & -\\frac{5}{2} & 1 \\end{array}\\right] \\to \\left[\\begin{array}{cc|cc} 1 & 0 & 3 & -1 \\\\ 0 & 1 & -5 & 2 \\end{array}\\right]"
          }
        </TexBlock>
        <p>The right half is the inverse found above from the 2 by 2 formula.</p>
      </Example>
      <Principle name="Each column of the inverse solves a system">
        <p>
          Column <Tex>{"j"}</Tex> of <Tex>{"AA^{-1} = I"}</Tex> says that column <Tex>{"j"}</Tex> of{" "}
          <Tex>{"A^{-1}"}</Tex> solves <Tex>{"Ax = e_j"}</Tex>, where <Tex>{"e_j"}</Tex> is column <Tex>{"j"}</Tex> of{" "}
          <Tex>{"I"}</Tex>. Gauss–Jordan solves all <Tex>{"n"}</Tex> of these systems at once, sharing the work on the
          left half.
        </p>
      </Principle>
      <Interactive name="Gauss–Jordan, a step at a time">
        <p className="text-body text-ink-secondary">
          Step through Gauss–Jordan on four matrices: a 2 by 2, a 3 by 3, one whose first pivot place holds 0, and a
          singular one, where a column runs out of pivots and the method stops.
        </p>
        <GaussJordanSteps />
      </Interactive>
      <Gap>
        <p>
          The inverse is for thinking with, not for computing <Tex>{"A^{-1}b"}</Tex>. Finding <Tex>{"A^{-1}"}</Tex>{" "}
          takes about <Tex>{"n^3"}</Tex> multiplications, three times as many as elimination on <Tex>{"Ax = b"}</Tex>,
          and the result is usually less accurate in floating point. Numerical libraries solve; they invert only when
          the inverse itself is wanted.
        </p>
      </Gap>
      <Example name="A geometric series of matrices">
        <p>
          When the powers of a square matrix <Tex>{"A"}</Tex> shrink to the zero matrix, <Tex>{"I - A"}</Tex> is
          invertible and <Tex>{"(I - A)^{-1} = I + A + A^2 + A^3 + \\dots"}</Tex>: the geometric series{" "}
          <Tex>{"\\frac{1}{1 - r} = 1 + r + r^2 + \\dots"}</Tex> with a matrix for <Tex>{"r"}</Tex>. Multiplying the
          partial sum <Tex>{"I + A + \\dots + A^N"}</Tex> by <Tex>{"I - A"}</Tex> leaves <Tex>{"I - A^{N+1}"}</Tex>,
          which tends to <Tex>{"I"}</Tex>. For <Tex>{"A = \\begin{pmatrix} 0 & 2 \\\\ 0 & 0 \\end{pmatrix}"}</Tex>,{" "}
          <Tex>{"A^2"}</Tex> is already zero, so{" "}
          <Tex>{"(I - A)^{-1} = I + A = \\begin{pmatrix} 1 & 2 \\\\ 0 & 1 \\end{pmatrix}"}</Tex>. Iterative methods for
          large systems work in just this way, a few terms at a time.
        </p>
      </Example>
      <Check>
        <p>
          Only the second column of the inverse of a 3 by 3 matrix <Tex>{"A"}</Tex> is wanted. Which system gives it,
          without finding the rest?
        </p>
        <Answer>
          <p>
            <Tex>{"Ax = (0, 1, 0)"}</Tex>. Column 2 of <Tex>{"AA^{-1} = I"}</Tex> is <Tex>{"A"}</Tex> times column 2 of{" "}
            <Tex>{"A^{-1}"}</Tex>, and it equals column 2 of <Tex>{"I"}</Tex>. One elimination finds it, a third of the
            work of the whole inverse.
          </p>
        </Answer>
      </Check>
      <Slot id="inv-gj" />

      <h2 className="text-h4">Singular matrices</h2>
      <Theorem name="A matrix that sends a vector to 0">
        <p>
          If <Tex>{"Ax = 0"}</Tex> for some vector <Tex>{"x \\ne 0"}</Tex>, then <Tex>{"A"}</Tex> has no inverse.
        </p>
      </Theorem>
      <Proof>
        <p>
          Suppose <Tex>{"A"}</Tex> had an inverse. Then <Tex>{"x = Ix = (A^{-1}A)x = A^{-1}(Ax) = A^{-1}0 = 0"}</Tex>,
          which contradicts <Tex>{"x \\ne 0"}</Tex>. So <Tex>{"A"}</Tex> has no inverse: it sends <Tex>{"x"}</Tex> and{" "}
          <Tex>{"0"}</Tex> to the same place, and no matrix can send that place back to both. ∎
        </p>
      </Proof>
      <Theorem name="Invertible exactly when every column has a pivot">
        <p>
          A square matrix is invertible if and only if elimination, with exchanges allowed, finds a pivot in every
          column.
        </p>
      </Theorem>
      <Proof>
        <p>
          If every column has a pivot, Gauss–Jordan turns the left half into <Tex>{"I"}</Tex>, and by the theorem above
          the right half is the inverse. If some column has no pivot, its unknown is free in <Tex>{"Ax = 0"}</Tex>: set
          it to 1, the other free unknowns to 0, and back substitution gives a solution with that entry 1, so{" "}
          <Tex>{"x \\ne 0"}</Tex>. By the last theorem, <Tex>{"A"}</Tex> has no inverse. ∎
        </p>
      </Proof>
      <Principle name="Singular matrices">
        <p>
          A square matrix with no inverse is <em>singular</em>. For a square <Tex>{"A"}</Tex>, these all say the same
          thing: elimination leaves a column without a pivot; some <Tex>{"x \\ne 0"}</Tex> has <Tex>{"Ax = 0"}</Tex>;
          some column is a combination of the others, so the columns lie in a line, a plane or some other flat space
          smaller than the whole; and <Tex>{"A"}</Tex> has no inverse. For instance{" "}
          <Tex>{"\\begin{pmatrix} 1 & 2 \\\\ 2 & 4 \\end{pmatrix}"}</Tex> has <Tex>{"ad - bc = 0"}</Tex>, its second
          column is twice its first, it sends <Tex>{"(2, -1)"}</Tex> to <Tex>{"(0, 0)"}</Tex>, and elimination leaves
          its second row all 0s.
        </p>
      </Principle>
      <Check>
        <p>
          The three columns of a 3 by 3 matrix all lie in one plane through the origin. Can the matrix have an inverse?
        </p>
        <Answer>
          <p>
            No. Every <Tex>{"Ax"}</Tex> is a combination of the columns, so it lies in that plane. A vector{" "}
            <Tex>{"b"}</Tex> off the plane is then never <Tex>{"Ax"}</Tex>, yet an inverse would make{" "}
            <Tex>{"x = A^{-1}b"}</Tex> a solution.
          </p>
        </Answer>
      </Check>
      <Slot id="inv-singular" />

      <h2 className="text-h4">Prove it</h2>
      <Slot id="inv-prove" />

      <Next>
        <NextLesson id="la-lu">
          Elimination done once and kept: undo its steps in order and the multipliers make a lower triangular matrix{" "}
          <Tex>{"L"}</Tex> with <Tex>{"A = LU"}</Tex>, so each new right-hand side is solved in about <Tex>{"n^2"}</Tex>{" "}
          steps rather than <Tex>{"n^3"}</Tex>.
        </NextLesson>
        <p>
          <strong className="font-medium">Determinants.</strong> The number <Tex>{"ad - bc"}</Tex> that the 2 by 2
          inverse divides by has a version for every size. It measures how the matrix scales areas and volumes, and it
          is 0 exactly when the matrix is singular.
        </p>
        <p>
          <strong className="font-medium">Eigenvalues.</strong> Linear algebra II asks for which numbers{" "}
          <Tex>{"\\lambda"}</Tex> the matrix <Tex>{"A - \\lambda I"}</Tex> is singular. Those numbers say how a matrix
          stretches space, and they underlie principal component analysis.
        </p>
      </Next>
    </>
  );
}

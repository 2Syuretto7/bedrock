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
import { DeterminantArea } from "@/components/viz/lazy";

/** Linear algebra I, lesson 4: inverses and determinants. */
export default function Body() {
  return (
    <>
      <p>
        A function can be undone when no two inputs share an output. A matrix is a function of vectors, and the same
        question decides whether it can be undone: does it keep different vectors apart, or does it squash some of them
        together? This lesson finds the matrix that undoes another, and the single number that says whether one exists.
      </p>

      <h2 className="text-h4">The inverse</h2>
      <Definition term="Inverse">
        <p>
          A square matrix <Tex>{"A"}</Tex> is <em>invertible</em> when there is a matrix <Tex>{"A^{-1}"}</Tex> with{" "}
          <Tex>{"A^{-1}A = I"}</Tex> and <Tex>{"AA^{-1} = I"}</Tex>: doing <Tex>{"A"}</Tex> and then{" "}
          <Tex>{"A^{-1}"}</Tex>, or the other way round, changes nothing. A matrix has at most one inverse. Then{" "}
          <Tex>{"Ax = b"}</Tex> has exactly one solution for every <Tex>{"b"}</Tex>, namely <Tex>{"x = A^{-1}b"}</Tex>.
        </p>
      </Definition>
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
          Multiplying out checks it: the product is <Tex>{"\\frac{1}{ad - bc}"}</Tex> times a matrix with{" "}
          <Tex>{"ad - bc"}</Tex> on the diagonal and 0 elsewhere.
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
          <Tex>{"B^{-1}A^{-1}"}</Tex> is an inverse of <Tex>{"AB"}</Tex>. The order reverses as it does for socks and
          shoes: what goes on last comes off first.
        </p>
      </Proof>
      <Slot id="inv-two" />

      <Definition term="Inverse by elimination">
        <p>
          For a larger matrix, write <Tex>{"[A \\mid I]"}</Tex> and use row operations to turn the left half into{" "}
          <Tex>{"I"}</Tex>: eliminate below each pivot as before, then above each pivot, and divide each row by its
          pivot. The right half is then <Tex>{"A^{-1}"}</Tex>. This is <em>Gauss–Jordan</em> elimination: it solves{" "}
          <Tex>{"Ax = b"}</Tex> for each column <Tex>{"b"}</Tex> of <Tex>{"I"}</Tex> at once, and those solutions are
          the columns of <Tex>{"A^{-1}"}</Tex>. If a pivot is missing, there is no inverse.
        </p>
      </Definition>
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
      <Slot id="inv-solve" />

      <h2 className="text-h4">Determinants</h2>
      <Definition term="Determinant of a 2 by 2 matrix">
        <p>
          <Tex>{"\\det \\begin{pmatrix} a & b \\\\ c & d \\end{pmatrix} = ad - bc"}</Tex>, the number the inverse
          divides by. It is the area of the parallelogram whose sides are the two columns, with a minus sign when going
          from the first column to the second turns clockwise. Since the matrix sends the unit square to that
          parallelogram, it multiplies every area by <Tex>{"|\\det A|"}</Tex>.
        </p>
      </Definition>
      <Interactive name="The determinant as an area">
        <p className="text-body text-ink-secondary">
          Set the four entries and watch the unit square become a parallelogram. Make the determinant negative, then 0,
          and see what happens to the shape and to the inverse.
        </p>
        <DeterminantArea />
      </Interactive>
      <Check>
        <p>What is the determinant of the matrix that turns the plane by an angle θ, and why?</p>
        <Answer>
          <p>
            1. Its columns are <Tex>{"(\\cos\\theta, \\sin\\theta)"}</Tex> and{" "}
            <Tex>{"(-\\sin\\theta, \\cos\\theta)"}</Tex>, so the determinant is{" "}
            <Tex>{"\\cos^2\\theta + \\sin^2\\theta = 1"}</Tex>: turning keeps every area and does not flip the plane
            over.
          </p>
        </Answer>
      </Check>
      <Slot id="det-area" />

      <Definition term="Determinant of a 3 by 3 matrix">
        <p>
          Expand along the first row: each entry times the determinant of the 2 by 2 matrix left when its row and column
          are crossed out, with signs <Tex>{"+, -, +"}</Tex>:
        </p>
        <TexBlock>
          {
            "\\det A = a_{11}(a_{22}a_{33} - a_{23}a_{32}) - a_{12}(a_{21}a_{33} - a_{23}a_{31}) + a_{13}(a_{21}a_{32} - a_{22}a_{31})."
          }
        </TexBlock>
        <p>
          It is the volume of the box the three columns span, again with a sign, and the same expansion defines the
          determinant of any size from the size below.
        </p>
      </Definition>
      <Principle name="Determinants from elimination">
        <p>
          Adding a multiple of one row to another leaves the determinant unchanged, swapping two rows changes its sign,
          and the determinant of a triangular matrix is the product of its diagonal. So the determinant is the product
          of the pivots elimination finds, times −1 for each swap: about <Tex>{"\\frac{n^3}{3}"}</Tex> multiplications,
          where expanding takes more than <Tex>{"n!"}</Tex>. And <Tex>{"\\det(AB) = \\det A \\det B"}</Tex>, as doing
          one map after another multiplies the area by one factor and then the other.
        </p>
      </Principle>
      <TryIt id="det-try-cost">
        <p>
          Run it. Both methods agree on every determinant, but expanding takes more than <Tex>{"n!"}</Tex>{" "}
          multiplications, while the pivots take about <Tex>{"\\frac{n^3}{3}"}</Tex>: at 20 by 20 the first would
          outlast the universe and the second takes a moment.
        </p>
      </TryIt>
      <Theorem name="A matrix that sends a vector to 0">
        <p>
          If <Tex>{"Ax = 0"}</Tex> for some vector <Tex>{"x \\ne 0"}</Tex>, then <Tex>{"A"}</Tex> has no inverse.
        </p>
      </Theorem>
      <Proof>
        <p>
          Suppose <Tex>{"A"}</Tex> had an inverse. Then <Tex>{"x = Ix = (A^{-1}A)x = A^{-1}(Ax) = A^{-1}0 = 0"}</Tex>,
          which contradicts <Tex>{"x \\ne 0"}</Tex>. So <Tex>{"A"}</Tex> has no inverse: it sends <Tex>{"x"}</Tex> and{" "}
          <Tex>{"0"}</Tex> to the same place, and no matrix can send that place back to both.
        </p>
      </Proof>
      <Principle name="Singular matrices">
        <p>
          A square matrix with no inverse is <em>singular</em>. For a square <Tex>{"A"}</Tex>, these all say the same
          thing: <Tex>{"\\det A = 0"}</Tex>; elimination, swaps allowed, leaves a column without a pivot; the columns
          lie in a line, a plane or some other flat space smaller than the whole; some <Tex>{"x \\ne 0"}</Tex> has{" "}
          <Tex>{"Ax = 0"}</Tex>; and <Tex>{"A"}</Tex> has no inverse. For instance{" "}
          <Tex>{"\\begin{pmatrix} 1 & 2 \\\\ 2 & 4 \\end{pmatrix}"}</Tex> has determinant 0, its second column is twice
          its first, and it sends <Tex>{"(2, -1)"}</Tex> to <Tex>{"(0, 0)"}</Tex>.
        </p>
      </Principle>
      <Check>
        <p>
          The three columns of a 3 by 3 matrix all lie in one plane through the origin. Can the matrix have an inverse?
        </p>
        <Answer>
          <p>
            No. Every combination of the columns lies in that plane, so the matrix squashes all of space onto it: the
            box its columns span has no volume, the determinant is 0, and points that differ only across the plane land
            in the same place.
          </p>
        </Answer>
      </Check>
      <Slot id="det-singular" />

      <h2 className="text-h4">Prove it</h2>
      <Slot id="inv-prove" />

      <Next>
        <NextLesson id="la-lu">
          Elimination done once and kept: the multipliers it uses make a lower triangular matrix L, and A = LU, so each
          new right-hand side is solved in about <Tex>{"n^2"}</Tex> steps. Then the transpose, which turns rows into
          columns.
        </NextLesson>
        <p>
          <strong className="font-medium">Eigenvalues.</strong> Linear algebra II asks for which numbers{" "}
          <Tex>{"\\lambda"}</Tex> the matrix <Tex>{"A - \\lambda I"}</Tex> is singular, by setting its determinant to 0;
          those numbers say how a matrix stretches space, and underlie principal component analysis.
        </p>
        <p>
          <strong className="font-medium">Change of variables.</strong> In multivariable calculus the determinant of a
          matrix of derivatives says how a change of variables stretches areas and volumes, which is what lets
          generative models turn simple noise into images.
        </p>
      </Next>
    </>
  );
}

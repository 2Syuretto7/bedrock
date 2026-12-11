import { Answer, Check, Example, Gap, Interactive, Next, Principle, Proof, Theorem } from "@/components/lesson/blocks";
import { NextLesson } from "@/components/lesson/next-lesson";
import { Slot } from "@/components/lesson/slot";
import { Tex, TexBlock } from "@/components/maths/tex";
import { LeastSquaresLine } from "@/components/viz/lazy";

/** Linear algebra II, lesson 7: projection matrices and least squares. */
export default function Body() {
  return (
    <>
      <p>
        <Tex>{"Ax = b"}</Tex> has a solution only when <Tex>{"b"}</Tex> lies in the column space, and measured data
        almost never does: three points are rarely on one line, let alone a hundred. The question changes from
        &ldquo;which <Tex>{"x"}</Tex> solves it?&rdquo; to &ldquo;which <Tex>{"x"}</Tex> comes closest?&rdquo;, and the
        right angles between the four subspaces answer it.
      </p>

      <h2 className="text-h4">Projection onto a subspace</h2>
      <Principle name="The error is perpendicular">
        <p>
          The point <Tex>{"p = A\\hat{x}"}</Tex> of the column space nearest to <Tex>{"b"}</Tex> is the one whose error{" "}
          <Tex>{"e = b - A\\hat{x}"}</Tex> is perpendicular to the column space. Perpendicular to every column means{" "}
          <Tex>{"A^\\mathsf{T}e = 0"}</Tex>, so <Tex>{"e"}</Tex> is in the left null space, and
        </p>
        <TexBlock>
          {"A^\\mathsf{T}(b - A\\hat{x}) = 0, \\qquad\\text{that is}\\qquad A^\\mathsf{T}A\\hat{x} = A^\\mathsf{T}b."}
        </TexBlock>
        <p>
          These are the <em>normal equations</em>. <Tex>{"A^\\mathsf{T}A"}</Tex> is square and symmetric, and it is
          invertible exactly when the columns of <Tex>{"A"}</Tex> are independent, since <Tex>{"A^\\mathsf{T}A"}</Tex>{" "}
          and <Tex>{"A"}</Tex> have the same null space.
        </p>
      </Principle>
      <Theorem name="The projection matrix">
        <p>
          If <Tex>{"A"}</Tex> has independent columns, the projection of <Tex>{"b"}</Tex> onto its column space is{" "}
          <Tex>{"p = Pb"}</Tex> with
        </p>
        <TexBlock>{"P = A(A^\\mathsf{T}A)^{-1}A^\\mathsf{T},"}</TexBlock>
        <p>
          and <Tex>{"P"}</Tex> is symmetric, <Tex>{"P^\\mathsf{T} = P"}</Tex>, and idempotent, <Tex>{"P^2 = P"}</Tex>.
        </p>
      </Theorem>
      <Proof>
        <p>
          Solving the normal equations gives <Tex>{"\\hat{x} = (A^\\mathsf{T}A)^{-1}A^\\mathsf{T}b"}</Tex>, so{" "}
          <Tex>{"p = A\\hat{x} = Pb"}</Tex>. Transposing reverses the order of a product, and{" "}
          <Tex>{"A^\\mathsf{T}A"}</Tex> and its inverse are symmetric, so <Tex>{"P^\\mathsf{T} = P"}</Tex>. And{" "}
          <Tex>{"P^2 = A(A^\\mathsf{T}A)^{-1}(A^\\mathsf{T}A)(A^\\mathsf{T}A)^{-1}A^\\mathsf{T} = P"}</Tex>: projecting
          twice changes nothing, because <Tex>{"p"}</Tex> is already in the column space.
        </p>
      </Proof>
      <Example name="Onto a plane in three dimensions">
        <p>
          Project <Tex>{"b = (6, 0, 0)"}</Tex> onto the plane spanned by the columns of{" "}
          <Tex>{"A = \\begin{pmatrix} 1 & 0 \\\\ 1 & 1 \\\\ 1 & 2 \\end{pmatrix}"}</Tex>. The normal equations are
        </p>
        <TexBlock>
          {
            "\\begin{pmatrix} 3 & 3 \\\\ 3 & 5 \\end{pmatrix}\\hat{x} = \\begin{pmatrix} 6 \\\\ 0 \\end{pmatrix}, \\qquad \\hat{x} = (5, -3), \\qquad p = A\\hat{x} = (5, 2, -1)."
          }
        </TexBlock>
        <p>
          The error <Tex>{"e = b - p = (1, -2, 1)"}</Tex> has dot product 0 with both columns, as it must.
        </p>
      </Example>
      <Principle name="What a projection keeps">
        <p>
          <Tex>{"I - P"}</Tex> projects onto the orthogonal complement, the left null space, so{" "}
          <Tex>{"b = Pb + (I - P)b"}</Tex> is the split of <Tex>{"b"}</Tex> into its two perpendicular parts. And the
          trace of <Tex>{"P"}</Tex> is the dimension it projects onto: since{" "}
          <Tex>{"\\operatorname{tr}(XY) = \\operatorname{tr}(YX)"}</Tex>,{" "}
          <Tex>{"\\operatorname{tr} P = \\operatorname{tr}\\big((A^\\mathsf{T}A)^{-1}A^\\mathsf{T}A\\big)"}</Tex>, the
          trace of the <Tex>{"n \\times n"}</Tex> identity, which is the rank <Tex>{"n"}</Tex> of <Tex>{"A"}</Tex>.
        </p>
      </Principle>
      <Gap>
        <p>
          <Tex>{"A(A^\\mathsf{T}A)^{-1}A^\\mathsf{T}"}</Tex> does not simplify to{" "}
          <Tex>{"AA^{-1}(A^\\mathsf{T})^{-1}A^\\mathsf{T} = I"}</Tex>: a tall <Tex>{"A"}</Tex> has no inverse.{" "}
          <Tex>{"P"}</Tex> is the identity only when the column space is the whole space.
        </p>
      </Gap>
      <Check>
        <p>
          Write down the projection matrix onto the line through <Tex>{"a = (1, 2)"}</Tex>, a matrix <Tex>{"A"}</Tex>{" "}
          with a single column.
        </p>
        <Answer>
          <p>
            <Tex>{"A^\\mathsf{T}A = a^\\mathsf{T}a = 5"}</Tex>, so{" "}
            <Tex>{"P = \\frac{aa^\\mathsf{T}}{5} = \\frac{1}{5}\\begin{pmatrix} 1 & 2 \\\\ 2 & 4 \\end{pmatrix}"}</Tex>.
            Its trace is 1, the dimension of the line.
          </p>
        </Answer>
      </Check>
      <Slot id="ls-projection" />

      <h2 className="text-h4">Least squares</h2>
      <Theorem name="Least squares">
        <p>
          If <Tex>{"A^\\mathsf{T}A\\hat{x} = A^\\mathsf{T}b"}</Tex>, then{" "}
          <Tex>{"\\|b - Ax\\| \\ge \\|b - A\\hat{x}\\|"}</Tex> for every <Tex>{"x"}</Tex>: <Tex>{"\\hat{x}"}</Tex> makes
          the sum of squared errors smallest.
        </p>
      </Theorem>
      <Proof>
        <p>
          Write <Tex>{"b - Ax = (b - A\\hat{x}) + A(\\hat{x} - x)"}</Tex>. The first part is the error <Tex>{"e"}</Tex>,
          in the left null space; the second is in the column space; so they are perpendicular, and by Pythagoras{" "}
          <Tex>{"\\|b - Ax\\|^2 = \\|e\\|^2 + \\|A(\\hat{x} - x)\\|^2 \\ge \\|e\\|^2"}</Tex>.
        </p>
      </Proof>
      <Principle name="Fitting a line">
        <p>
          To fit <Tex>{"b = C + Dt"}</Tex> to points <Tex>{"(t_1, b_1), \\dots, (t_m, b_m)"}</Tex>, ask for{" "}
          <Tex>{"C + Dt_i = b_i"}</Tex> for every <Tex>{"i"}</Tex>: an <Tex>{"m \\times 2"}</Tex> system whose matrix
          has a column of 1s and a column of the <Tex>{"t_i"}</Tex>. Its normal equations are
        </p>
        <TexBlock>
          {
            "\\begin{pmatrix} m & \\sum t_i \\\\ \\sum t_i & \\sum t_i^2 \\end{pmatrix}\\begin{pmatrix} C \\\\ D \\end{pmatrix} = \\begin{pmatrix} \\sum b_i \\\\ \\sum t_ib_i \\end{pmatrix}."
          }
        </TexBlock>
      </Principle>
      <Example name="The plane, as a line">
        <p>
          The projection above was a line fit all along. Its matrix has a column of 1s and the column{" "}
          <Tex>{"t = (0, 1, 2)"}</Tex>, and <Tex>{"b = (6, 0, 0)"}</Tex> holds the heights of the points{" "}
          <Tex>{"(0, 6)"}</Tex>, <Tex>{"(1, 0)"}</Tex> and <Tex>{"(2, 0)"}</Tex>. So the best line is{" "}
          <Tex>{"b = 5 - 3t"}</Tex>, its heights at the three points are <Tex>{"p = (5, 2, -1)"}</Tex>, and the errors{" "}
          <Tex>{"(1, -2, 1)"}</Tex> have squares adding to 6, less than for any other line.
        </p>
      </Example>
      <Interactive name="Least squares line">
        <p className="text-body text-ink-secondary">
          Pick a set of points and move the line&rsquo;s intercept and slope yourself, watching the sum of squared
          errors. Then show the least squares line and see that nothing you can reach does better.
        </p>
        <LeastSquaresLine />
      </Interactive>
      <Gap>
        <p>
          Least squares measures errors straight up and down, in <Tex>{"b"}</Tex>, not as distances across to the line.
          And it squares them, so one point far from the rest pulls the line hard towards itself.
        </p>
      </Gap>
      <Check>
        <p>
          Fit a horizontal line, <Tex>{"b = C"}</Tex>, to three points at heights 1, 2 and 6 by least squares.
        </p>
        <Answer>
          <p>
            The matrix is the column <Tex>{"(1, 1, 1)"}</Tex>, so <Tex>{"A^\\mathsf{T}A = 3"}</Tex> and{" "}
            <Tex>{"A^\\mathsf{T}b = 9"}</Tex>, which gives <Tex>{"C = 3"}</Tex>: the mean of the heights.
          </p>
        </Answer>
      </Check>
      <Slot id="ls-fit" />

      <h2 className="text-h4">Prove it</h2>
      <Slot id="ls-prove" />

      <Next>
        <NextLesson id="la2-gram-schmidt">
          Orthonormal bases, in which <Tex>{"A^\\mathsf{T}A"}</Tex> becomes the identity and projection needs no
          inverse, Gram–Schmidt to make one from any basis, and the factorisation <Tex>{"A = QR"}</Tex>.
        </NextLesson>
        <p>
          <strong className="font-medium">Linear regression.</strong> Least squares is linear regression. Each column of{" "}
          <Tex>{"A"}</Tex> is a feature, each row an example, and <Tex>{"\\hat{x}"}</Tex> the weights; a model with more
          features adds columns, not new mathematics.
        </p>
        <p>
          <strong className="font-medium">Weight decay.</strong> Adding a penalty <Tex>{"\\lambda\\|x\\|^2"}</Tex> to
          the squared error changes the normal equations to{" "}
          <Tex>{"(A^\\mathsf{T}A + \\lambda I)\\hat{x} = A^\\mathsf{T}b"}</Tex>, which can always be solved. Training a
          network with weight decay applies the same penalty to every weight.
        </p>
      </Next>
    </>
  );
}

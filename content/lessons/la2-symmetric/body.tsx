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
import { QuadraticForm } from "@/components/viz/lazy";

/** Linear algebra II, lesson 11: the spectral theorem, positive definite matrices and quadratic forms. */
export default function Body() {
  return (
    <>
      <p>
        Diagonalisation can fail: eigenvalues may not be real, and eigenvectors may be too few. For one family of
        matrices it never fails, and it comes out better than promised. Symmetric matrices, the ones equal to their
        transpose, turn up everywhere data and energy do: distances, correlations, curvature. Their eigenvectors are
        perpendicular, so <Tex>{"X"}</Tex> can be an orthogonal matrix.
      </p>

      <h2 className="text-h4">The spectral theorem</h2>
      <Theorem name="The spectral theorem">
        <p>
          A real symmetric matrix <Tex>{"A"}</Tex> has real eigenvalues and an orthonormal basis of eigenvectors. With
          them in the columns of <Tex>{"Q"}</Tex>,
        </p>
        <TexBlock>
          {"A = Q\\Lambda Q^\\mathsf{T} = \\lambda_1q_1q_1^\\mathsf{T} + \\dots + \\lambda_nq_nq_n^\\mathsf{T}."}
        </TexBlock>
      </Theorem>
      <Proof>
        <p>
          Two of its facts are short to prove. Eigenvectors with different eigenvalues are perpendicular: if{" "}
          <Tex>{"Ax = \\lambda_1x"}</Tex> and <Tex>{"Ay = \\lambda_2y"}</Tex>, then{" "}
          <Tex>
            {
              "\\lambda_1x^\\mathsf{T}y = (Ax)^\\mathsf{T}y = x^\\mathsf{T}A^\\mathsf{T}y = x^\\mathsf{T}Ay = \\lambda_2x^\\mathsf{T}y"
            }
          </Tex>
          , so <Tex>{"(\\lambda_1 - \\lambda_2)x^\\mathsf{T}y = 0"}</Tex> and <Tex>{"x^\\mathsf{T}y = 0"}</Tex>. And for{" "}
          <Tex>{"A = \\begin{pmatrix} a & b \\\\ b & c \\end{pmatrix}"}</Tex> the characteristic polynomial has
          discriminant <Tex>{"(a + c)^2 - 4(ac - b^2) = (a - c)^2 + 4b^2 \\ge 0"}</Tex>, so both eigenvalues are real.
          The full theorem for every <Tex>{"n"}</Tex> builds on these, choosing perpendicular eigenvectors within each
          eigenspace by Gram–Schmidt. The sum form is <Tex>{"Q\\Lambda Q^\\mathsf{T}"}</Tex> multiplied out column by
          column.
        </p>
      </Proof>
      <Example name="A sum of projections">
        <p>
          <Tex>{"A = \\begin{pmatrix} 2 & 1 \\\\ 1 & 2 \\end{pmatrix}"}</Tex> has eigenvalues 3 and 1, with unit
          eigenvectors <Tex>{"q_1 = \\tfrac{1}{\\sqrt{2}}(1, 1)"}</Tex> and{" "}
          <Tex>{"q_2 = \\tfrac{1}{\\sqrt{2}}(1, -1)"}</Tex>. Each <Tex>{"q_iq_i^\\mathsf{T}"}</Tex> is the projection
          onto its line, and
        </p>
        <TexBlock>
          {
            "A = 3 \\cdot \\tfrac{1}{2}\\begin{pmatrix} 1 & 1 \\\\ 1 & 1 \\end{pmatrix} + 1 \\cdot \\tfrac{1}{2}\\begin{pmatrix} 1 & -1 \\\\ -1 & 1 \\end{pmatrix}."
          }
        </TexBlock>
      </Example>
      <Gap>
        <p>
          Within one eigenspace, eigenvectors need not come out perpendicular: for a repeated eigenvalue, choose them
          perpendicular, which Gram–Schmidt does. And a matrix that is not symmetric can have real eigenvalues and still
          have eigenvectors at any angle.
        </p>
      </Gap>
      <Check>
        <p>
          Find the eigenvalues of <Tex>{"\\begin{pmatrix} 2 & 6 \\\\ 6 & -3 \\end{pmatrix}"}</Tex> and the angle between
          its eigenvectors.
        </p>
        <Answer>
          <p>
            Trace <Tex>{"-1"}</Tex> and determinant <Tex>{"-42"}</Tex> give{" "}
            <Tex>{"\\lambda^2 + \\lambda - 42 = (\\lambda - 6)(\\lambda + 7)"}</Tex>, so 6 and <Tex>{"-7"}</Tex>, with
            eigenvectors <Tex>{"(3, 2)"}</Tex> and <Tex>{"(2, -3)"}</Tex>. Their dot product is 0: a right angle, as the
            theorem says.
          </p>
        </Answer>
      </Check>
      <Slot id="sy-spectral" />

      <h2 className="text-h4">Positive definite matrices</h2>
      <Definition term="Positive definite">
        <p>
          A symmetric matrix <Tex>{"A"}</Tex> is <em>positive definite</em> when <Tex>{"x^\\mathsf{T}Ax > 0"}</Tex> for
          every <Tex>{"x \\ne 0"}</Tex>, and <em>positive semidefinite</em> when <Tex>{"x^\\mathsf{T}Ax \\ge 0"}</Tex>{" "}
          for every <Tex>{"x"}</Tex>.
        </p>
      </Definition>
      <Theorem name="Five tests">
        <p>
          For a symmetric matrix <Tex>{"A"}</Tex>, each of these says the same thing:
        </p>
        <ul className="flex list-disc flex-col gap-1 pl-6 text-body text-ink">
          <li>
            <Tex>{"x^\\mathsf{T}Ax > 0"}</Tex> for every <Tex>{"x \\ne 0"}</Tex>;
          </li>
          <li>every eigenvalue is positive;</li>
          <li>every pivot is positive, in elimination without row exchanges;</li>
          <li>
            every leading determinant, of the top left <Tex>{"k \\times k"}</Tex> corner, is positive;
          </li>
          <li>
            <Tex>{"A = R^\\mathsf{T}R"}</Tex> for a matrix <Tex>{"R"}</Tex> with independent columns.
          </li>
        </ul>
      </Theorem>
      <Proof>
        <p>
          Write <Tex>{"x = c_1q_1 + \\dots + c_nq_n"}</Tex> in the orthonormal eigenvectors. Then{" "}
          <Tex>{"x^\\mathsf{T}Ax = \\lambda_1c_1^2 + \\dots + \\lambda_nc_n^2"}</Tex>, which is positive for every{" "}
          <Tex>{"x \\ne 0"}</Tex> exactly when every <Tex>{"\\lambda_i > 0"}</Tex>. If <Tex>{"A = R^\\mathsf{T}R"}</Tex>
          , then <Tex>{"x^\\mathsf{T}Ax = \\|Rx\\|^2"}</Tex>, positive since <Tex>{"Rx \\ne 0"}</Tex> when{" "}
          <Tex>{"x \\ne 0"}</Tex>; and positive eigenvalues give <Tex>{"R = \\sqrt{\\Lambda}\\,Q^\\mathsf{T}"}</Tex>.
          Elimination makes each leading determinant the product of the pivots so far, so the last two tests rise and
          fall together, and the pivots appear in <Tex>{"x^\\mathsf{T}Ax"}</Tex> written as a sum of squares.
        </p>
      </Proof>
      <Example name="A matrix from differences">
        <p>
          <Tex>{"A = \\begin{pmatrix} 2 & -1 & 0 \\\\ -1 & 2 & -1 \\\\ 0 & -1 & 2 \\end{pmatrix}"}</Tex> has leading
          determinants 2, 3 and 4, all positive, and pivots <Tex>{"2, \\tfrac{3}{2}, \\tfrac{4}{3}"}</Tex>, their
          ratios. So it is positive definite, although it has negative entries.
        </p>
      </Example>
      <Gap>
        <p>
          Positive entries do not make a matrix positive definite:{" "}
          <Tex>{"\\begin{pmatrix} 1 & 2 \\\\ 2 & 1 \\end{pmatrix}"}</Tex> has eigenvalue <Tex>{"-1"}</Tex>, and{" "}
          <Tex>{"x = (1, -1)"}</Tex> gives <Tex>{"x^\\mathsf{T}Ax = -2"}</Tex>. Negative entries off the diagonal do not
          stop it either.
        </p>
      </Gap>
      <Check>
        <p>
          For which numbers <Tex>{"b"}</Tex> is <Tex>{"\\begin{pmatrix} 1 & b \\\\ b & 4 \\end{pmatrix}"}</Tex> positive
          definite?
        </p>
        <Answer>
          <p>
            The leading determinants are 1 and <Tex>{"4 - b^2"}</Tex>. Both are positive exactly when{" "}
            <Tex>{"-2 < b < 2"}</Tex>.
          </p>
        </Answer>
      </Check>
      <Slot id="sy-definite" />

      <h2 className="text-h4">Quadratic forms</h2>
      <Definition term="Quadratic form">
        <p>
          For a symmetric <Tex>{"A = \\begin{pmatrix} a & b \\\\ b & c \\end{pmatrix}"}</Tex>, the{" "}
          <em>quadratic form</em> is <Tex>{"f(x, y) = x^\\mathsf{T}Ax = ax^2 + 2bxy + cy^2"}</Tex>: every term of degree
          exactly 2.
        </p>
      </Definition>
      <Principle name="Axes along the eigenvectors">
        <p>
          Put <Tex>{"x = Qy"}</Tex>, coordinates along the orthonormal eigenvectors. Then{" "}
          <Tex>{"x^\\mathsf{T}Ax = y^\\mathsf{T}\\Lambda y = \\lambda_1y_1^2 + \\lambda_2y_2^2"}</Tex>: the cross term
          is gone. With both eigenvalues positive, the level curve <Tex>{"f = 1"}</Tex> is an ellipse whose axes lie
          along the eigenvectors, with half-lengths <Tex>{"1/\\sqrt{\\lambda_1}"}</Tex> and{" "}
          <Tex>{"1/\\sqrt{\\lambda_2}"}</Tex>. With eigenvalues of opposite signs it is a hyperbola, and the graph of{" "}
          <Tex>{"f"}</Tex> is a saddle; with one eigenvalue 0 the graph is a valley.
        </p>
      </Principle>
      <Example name="An ellipse on a slant">
        <p>
          <Tex>{"5x^2 + 8xy + 5y^2"}</Tex> has <Tex>{"A = \\begin{pmatrix} 5 & 4 \\\\ 4 & 5 \\end{pmatrix}"}</Tex>, with
          eigenvalues 9 along <Tex>{"(1, 1)"}</Tex> and 1 along <Tex>{"(1, -1)"}</Tex>. So{" "}
          <Tex>{"5x^2 + 8xy + 5y^2 = 1"}</Tex> is an ellipse reaching <Tex>{"\\tfrac{1}{3}"}</Tex> from the centre along{" "}
          <Tex>{"(1, 1)"}</Tex> and 1 along <Tex>{"(1, -1)"}</Tex>.
        </p>
      </Example>
      <Principle name="Bowls and saddles">
        <p>
          <Tex>{"f"}</Tex> has its minimum, 0, at the origin and nowhere else exactly when <Tex>{"A"}</Tex> is positive
          definite: the graph is a bowl. On the unit circle, <Tex>{"f"}</Tex> runs between the smallest and largest
          eigenvalues, reaching each along its eigenvector. Near a point where its slope is zero, a smooth function of
          several variables looks like a quadratic form, so the same test tells a minimum from a saddle there.
        </p>
      </Principle>
      <Interactive name="Quadratic form">
        <p className="text-body text-ink-secondary">
          Move <Tex>{"a"}</Tex>, <Tex>{"b"}</Tex> and <Tex>{"c"}</Tex> and watch the level curves of{" "}
          <Tex>{"ax^2 + 2bxy + cy^2"}</Tex> turn from ellipses to a valley to hyperbolas as the determinant passes
          through 0, with the eigenvectors along the axes.
        </p>
        <QuadraticForm />
      </Interactive>
      <Gap>
        <p>
          The <Tex>{"xy"}</Tex> term has coefficient <Tex>{"2b"}</Tex>, so <Tex>{"b"}</Tex> is half of it:{" "}
          <Tex>{"8xy"}</Tex> puts 4, not 8, off the diagonal.
        </p>
      </Gap>
      <Check>
        <p>
          What does <Tex>{"3x^2 - 2xy + 3y^2 = 1"}</Tex> look like?
        </p>
        <Answer>
          <p>
            <Tex>{"A = \\begin{pmatrix} 3 & -1 \\\\ -1 & 3 \\end{pmatrix}"}</Tex> has eigenvalues 4 along{" "}
            <Tex>{"(1, -1)"}</Tex> and 2 along <Tex>{"(1, 1)"}</Tex>. Both are positive, so it is an ellipse, reaching{" "}
            <Tex>{"\\tfrac{1}{2}"}</Tex> along <Tex>{"(1, -1)"}</Tex> and <Tex>{"\\tfrac{1}{\\sqrt{2}}"}</Tex> along{" "}
            <Tex>{"(1, 1)"}</Tex>.
          </p>
        </Answer>
      </Check>
      <Slot id="sy-forms" />

      <h2 className="text-h4">Prove it</h2>
      <Slot id="sy-prove" />

      <Next>
        <NextLesson id="la2-svd">
          Every matrix, square or not, as a rotation, a stretch and another rotation: the singular value decomposition{" "}
          <Tex>{"A = U\\Sigma V^\\mathsf{T}"}</Tex>, built from the spectral theorem applied to{" "}
          <Tex>{"A^\\mathsf{T}A"}</Tex>.
        </NextLesson>
        <p>
          <strong className="font-medium">Convex losses.</strong> A loss whose matrix of second derivatives is positive
          semidefinite everywhere is convex: one bowl, and every point where the slope is zero is a minimum. Least
          squares is such a loss, with matrix <Tex>{"2A^\\mathsf{T}A"}</Tex>.
        </p>
        <p>
          <strong className="font-medium">Covariance.</strong> A covariance matrix is symmetric and positive
          semidefinite, so its eigenvectors are perpendicular directions in the data, and its eigenvalues, never
          negative, measure how much the data spreads along each.
        </p>
      </Next>
    </>
  );
}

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
import { SvdSteps } from "@/components/viz/lazy";

/** Linear algebra II, lesson 12: the singular value decomposition and its geometry. */
export default function Body() {
  return (
    <>
      <p>
        Eigenvalues need a square matrix, and even then diagonalisation can fail. Yet the matrices of data are rarely
        square: a thousand people by twenty measurements, a million documents by fifty thousand words. One factorisation
        works for every matrix, of every shape, and it is built from the best behaved matrices of all, the symmetric
        ones. It is the singular value decomposition, and much of the rest of this module is built on it.
      </p>

      <h2 className="text-h4">The singular value decomposition</h2>
      <Theorem name="The singular value decomposition">
        <p>
          Every <Tex>{"m \\times n"}</Tex> matrix <Tex>{"A"}</Tex> of rank <Tex>{"r"}</Tex> can be written
        </p>
        <TexBlock>
          {"A = U\\Sigma V^\\mathsf{T} = \\sigma_1u_1v_1^\\mathsf{T} + \\dots + \\sigma_ru_rv_r^\\mathsf{T},"}
        </TexBlock>
        <p>
          with <Tex>{"U"}</Tex> an <Tex>{"m \\times m"}</Tex> orthogonal matrix, <Tex>{"V"}</Tex> an{" "}
          <Tex>{"n \\times n"}</Tex> orthogonal matrix, and <Tex>{"\\Sigma"}</Tex> an <Tex>{"m \\times n"}</Tex> matrix
          that is zero except for <Tex>{"\\sigma_1 \\ge \\sigma_2 \\ge \\dots \\ge \\sigma_r > 0"}</Tex> at the start of
          its diagonal. Column by column, <Tex>{"Av_i = \\sigma_iu_i"}</Tex> for <Tex>{"i \\le r"}</Tex>, and{" "}
          <Tex>{"Av_i = 0"}</Tex> beyond.
        </p>
      </Theorem>
      <Proof>
        <p>
          <Tex>{"A^\\mathsf{T}A"}</Tex> is <Tex>{"n \\times n"}</Tex> and symmetric, and{" "}
          <Tex>{"x^\\mathsf{T}A^\\mathsf{T}Ax = \\|Ax\\|^2 \\ge 0"}</Tex>, so it is positive semidefinite. By the
          spectral theorem it has orthonormal eigenvectors <Tex>{"v_1, \\dots, v_n"}</Tex> with eigenvalues{" "}
          <Tex>{"\\lambda_1 \\ge \\dots \\ge \\lambda_n \\ge 0"}</Tex>. Its null space is that of <Tex>{"A"}</Tex>, so
          it has rank <Tex>{"r"}</Tex>, and exactly <Tex>{"r"}</Tex> of the eigenvalues are positive. For{" "}
          <Tex>{"i \\le r"}</Tex> put <Tex>{"\\sigma_i = \\sqrt{\\lambda_i}"}</Tex> and{" "}
          <Tex>{"u_i = Av_i/\\sigma_i"}</Tex>. These are orthonormal:
        </p>
        <TexBlock>
          {
            "u_i^\\mathsf{T}u_j = \\frac{v_i^\\mathsf{T}A^\\mathsf{T}Av_j}{\\sigma_i\\sigma_j} = \\frac{\\lambda_j\\,v_i^\\mathsf{T}v_j}{\\sigma_i\\sigma_j},"
          }
        </TexBlock>
        <p>
          which is 1 when <Tex>{"i = j"}</Tex> and 0 otherwise. Extend them by Gram–Schmidt to an orthonormal basis{" "}
          <Tex>{"u_1, \\dots, u_m"}</Tex>. For <Tex>{"i > r"}</Tex>, <Tex>{"\\|Av_i\\|^2 = \\lambda_i = 0"}</Tex>. So{" "}
          <Tex>{"AV = U\\Sigma"}</Tex>, and multiplying on the right by <Tex>{"V^\\mathsf{T} = V^{-1}"}</Tex> gives{" "}
          <Tex>{"A = U\\Sigma V^\\mathsf{T}"}</Tex>.
        </p>
      </Proof>
      <Definition term="Singular values and singular vectors">
        <p>
          The <em>singular values</em> of <Tex>{"A"}</Tex> are <Tex>{"\\sigma_1, \\dots, \\sigma_r"}</Tex>, the square
          roots of the positive eigenvalues of <Tex>{"A^\\mathsf{T}A"}</Tex>. The columns <Tex>{"v_i"}</Tex> of{" "}
          <Tex>{"V"}</Tex> are the <em>right singular vectors</em>, eigenvectors of <Tex>{"A^\\mathsf{T}A"}</Tex>; the
          columns <Tex>{"u_i"}</Tex> of <Tex>{"U"}</Tex> are the <em>left singular vectors</em>, eigenvectors of{" "}
          <Tex>{"AA^\\mathsf{T}"}</Tex>, since{" "}
          <Tex>{"AA^\\mathsf{T}u_i = A(A^\\mathsf{T}Av_i)/\\sigma_i = \\sigma_i^2u_i"}</Tex>.
        </p>
      </Definition>
      <Principle name="The four subspaces, in orthonormal bases">
        <p>The SVD hands over an orthonormal basis for each of the four fundamental subspaces at once:</p>
        <ul className="flex list-disc flex-col gap-1 pl-6 text-body text-ink">
          <li>
            <Tex>{"v_1, \\dots, v_r"}</Tex> for the row space, and <Tex>{"v_{r+1}, \\dots, v_n"}</Tex> for the null
            space;
          </li>
          <li>
            <Tex>{"u_1, \\dots, u_r"}</Tex> for the column space, and <Tex>{"u_{r+1}, \\dots, u_m"}</Tex> for the left
            null space.
          </li>
        </ul>
        <p>
          The rank is the number of singular values that are not zero, and <Tex>{"A"}</Tex> carries each{" "}
          <Tex>{"v_i"}</Tex> in the row space to <Tex>{"\\sigma_i"}</Tex> times its partner <Tex>{"u_i"}</Tex>.
        </p>
      </Principle>
      <Example name="A triangular matrix">
        <p>
          For <Tex>{"A = \\begin{pmatrix} 3 & 0 \\\\ 4 & 5 \\end{pmatrix}"}</Tex>,{" "}
          <Tex>{"A^\\mathsf{T}A = \\begin{pmatrix} 25 & 20 \\\\ 20 & 25 \\end{pmatrix}"}</Tex>, with eigenvalues 45 and
          5 along <Tex>{"(1, 1)"}</Tex> and <Tex>{"(1, -1)"}</Tex>. So{" "}
          <Tex>{"\\sigma_1 = \\sqrt{45} = 3\\sqrt{5}"}</Tex> and <Tex>{"\\sigma_2 = \\sqrt{5}"}</Tex>, with{" "}
          <Tex>{"v_1 = \\tfrac{1}{\\sqrt{2}}(1, 1)"}</Tex> and <Tex>{"v_2 = \\tfrac{1}{\\sqrt{2}}(1, -1)"}</Tex>. Then
        </p>
        <TexBlock>
          {
            "u_1 = \\frac{Av_1}{\\sigma_1} = \\frac{(3, 9)}{\\sqrt{2}\\cdot 3\\sqrt{5}} = \\tfrac{1}{\\sqrt{10}}(1, 3), \\qquad u_2 = \\frac{Av_2}{\\sigma_2} = \\tfrac{1}{\\sqrt{10}}(3, -1),"
          }
        </TexBlock>
        <p>perpendicular, as the theorem promised.</p>
      </Example>
      <Gap>
        <p>
          Singular values are not eigenvalues. The triangular matrix above has eigenvalues 3 and 5, on its diagonal, but
          singular values <Tex>{"3\\sqrt{5} \\approx 6.71"}</Tex> and <Tex>{"\\sqrt{5} \\approx 2.24"}</Tex>. They agree
          for a symmetric matrix with no negative eigenvalue; for any symmetric matrix the singular values are the sizes{" "}
          <Tex>{"|\\lambda_i|"}</Tex>. And find each <Tex>{"u_i"}</Tex> as <Tex>{"Av_i/\\sigma_i"}</Tex>: an eigenvector
          of <Tex>{"AA^\\mathsf{T}"}</Tex> found on its own may point the opposite way.
        </p>
      </Gap>
      <Check>
        <p>
          Find the singular values of <Tex>{"\\begin{pmatrix} 2 & 2 \\\\ -1 & 1 \\end{pmatrix}"}</Tex>. Its rows offer a
          shortcut.
        </p>
        <Answer>
          <p>
            The rows are perpendicular, so <Tex>{"AA^\\mathsf{T}"}</Tex> is diagonal, with entries 8 and 2, the
            rows&apos; lengths squared. <Tex>{"AA^\\mathsf{T}"}</Tex> and <Tex>{"A^\\mathsf{T}A"}</Tex> share their
            positive eigenvalues, so the singular values are <Tex>{"2\\sqrt{2}"}</Tex> and <Tex>{"\\sqrt{2}"}</Tex>.
          </p>
        </Answer>
      </Check>
      <Slot id="sv-svd" />

      <h2 className="text-h4">Rotate, stretch, rotate</h2>
      <Principle name="Three simple steps">
        <p>
          Read <Tex>{"Ax = U\\Sigma V^\\mathsf{T}x"}</Tex> from the right. <Tex>{"V^\\mathsf{T}"}</Tex> turns the space,
          a rotation or a reflection, so that each <Tex>{"v_i"}</Tex> lies along an axis. <Tex>{"\\Sigma"}</Tex>{" "}
          stretches along the axes, by <Tex>{"\\sigma_1, \\sigma_2, \\dots"}</Tex>, and drops the axes beyond the rank.{" "}
          <Tex>{"U"}</Tex> turns the result into place. Orthogonal matrices keep lengths and angles, so all the change
          of shape happens in the middle step. The unit circle goes to an ellipse whose half-axes are{" "}
          <Tex>{"\\sigma_1u_1"}</Tex> and <Tex>{"\\sigma_2u_2"}</Tex>; in more dimensions the unit sphere goes to an
          ellipsoid, flattened wherever a singular value is 0.
        </p>
      </Principle>
      <Definition term="The matrix norm">
        <p>
          The <em>norm</em> of <Tex>{"A"}</Tex> is the most it lengthens any vector:{" "}
          <Tex>{"\\|A\\| = \\max_{x \\ne 0} \\|Ax\\|/\\|x\\|"}</Tex>.
        </p>
      </Definition>
      <Theorem name="The norm is the largest singular value">
        <p>
          <Tex>{"\\|A\\| = \\sigma_1"}</Tex>, reached at <Tex>{"x = v_1"}</Tex>. For a square invertible{" "}
          <Tex>{"A"}</Tex>, the least it lengthens a unit vector is <Tex>{"\\sigma_n"}</Tex>, so{" "}
          <Tex>{"\\|A^{-1}\\| = 1/\\sigma_n"}</Tex>.
        </p>
      </Theorem>
      <Proof>
        <p>
          Write <Tex>{"x = c_1v_1 + \\dots + c_nv_n"}</Tex> in the orthonormal right singular vectors, so{" "}
          <Tex>{"\\|x\\|^2 = c_1^2 + \\dots + c_n^2"}</Tex>. Then{" "}
          <Tex>{"Ax = c_1\\sigma_1u_1 + \\dots + c_r\\sigma_ru_r"}</Tex> with the <Tex>{"u_i"}</Tex> orthonormal, and
        </p>
        <TexBlock>
          {
            "\\|Ax\\|^2 = c_1^2\\sigma_1^2 + \\dots + c_r^2\\sigma_r^2 \\le \\sigma_1^2(c_1^2 + \\dots + c_n^2) = \\sigma_1^2\\|x\\|^2,"
          }
        </TexBlock>
        <p>
          with equality at <Tex>{"x = v_1"}</Tex>. When <Tex>{"A"}</Tex> is square and invertible, every{" "}
          <Tex>{"\\sigma_i \\ge \\sigma_n > 0"}</Tex>, so the same sum is at least <Tex>{"\\sigma_n^2\\|x\\|^2"}</Tex>,
          with equality at <Tex>{"v_n"}</Tex>. As <Tex>{"y = Ax"}</Tex> runs over every vector,{" "}
          <Tex>{"\\|A^{-1}y\\|/\\|y\\| = \\|x\\|/\\|Ax\\|"}</Tex> is at most <Tex>{"1/\\sigma_n"}</Tex>.
        </p>
      </Proof>
      <Principle name="What the turns keep">
        <p>
          For a square matrix, <Tex>{"\\det U"}</Tex> and <Tex>{"\\det V"}</Tex> are <Tex>{"\\pm 1"}</Tex>, so{" "}
          <Tex>{"|\\det A| = \\sigma_1\\sigma_2\\cdots\\sigma_n"}</Tex>: the factor by which <Tex>{"A"}</Tex> scales
          areas and volumes. The ellipse that a <Tex>{"2 \\times 2"}</Tex> matrix makes of the unit circle has area{" "}
          <Tex>{"\\pi\\sigma_1\\sigma_2"}</Tex>. The norm is also <Tex>{"\\sqrt{\\lambda_{\\max}}"}</Tex> of{" "}
          <Tex>{"A^\\mathsf{T}A"}</Tex>, the largest value of the quadratic form{" "}
          <Tex>{"x^\\mathsf{T}A^\\mathsf{T}Ax"}</Tex> on the unit sphere, square rooted.
        </p>
      </Principle>
      <Example name="A shear">
        <p>
          <Tex>{"A = \\begin{pmatrix} 1 & 1 \\\\ 0 & 1 \\end{pmatrix}"}</Tex> has{" "}
          <Tex>{"A^\\mathsf{T}A = \\begin{pmatrix} 1 & 1 \\\\ 1 & 2 \\end{pmatrix}"}</Tex>, with trace 3 and determinant
          1, so <Tex>{"\\lambda = \\tfrac{3 \\pm \\sqrt{5}}{2}"}</Tex>. Their square roots are the golden ratio{" "}
          <Tex>{"\\varphi \\approx 1.618"}</Tex> and <Tex>{"1/\\varphi \\approx 0.618"}</Tex>. The shear stretches the
          circle into an ellipse with those half-axes, of area <Tex>{"\\pi"}</Tex>, since its determinant is 1.
        </p>
      </Example>
      <Interactive name="SVD steps">
        <p className="text-body text-ink-secondary">
          Choose a matrix and step through its SVD: the unit circle and the right singular vectors, turned by{" "}
          <Tex>{"V^\\mathsf{T}"}</Tex>, stretched by <Tex>{"\\Sigma"}</Tex>, and turned into place by <Tex>{"U"}</Tex>,
          where the circle becomes the ellipse <Tex>{"A"}</Tex> makes of it.
        </p>
        <SvdSteps />
      </Interactive>
      <Gap>
        <p>
          The axes of the ellipse are not the eigenvectors of <Tex>{"A"}</Tex>, unless <Tex>{"A"}</Tex> is symmetric.
          The shear above has only one eigenvector direction, along the <Tex>{"x"}</Tex>-axis, which it leaves alone,
          yet the ellipse is tilted. Nor is the norm the largest entry: the shear&apos;s entries are at most 1, and its
          norm is about 1.618.
        </p>
      </Gap>
      <Check>
        <p>
          By how much at most does <Tex>{"\\begin{pmatrix} 0 & 2 \\\\ -3 & 0 \\end{pmatrix}"}</Tex> lengthen a vector,
          and which unit vectors does it lengthen most?
        </p>
        <Answer>
          <p>
            It sends <Tex>{"(x, y)"}</Tex> to <Tex>{"(2y, -3x)"}</Tex>, of length squared <Tex>{"9x^2 + 4y^2"}</Tex>. On
            the unit circle that is largest, 9, at <Tex>{"(\\pm 1, 0)"}</Tex>. So the norm is 3, the larger singular
            value, and the smaller is 2.
          </p>
        </Answer>
      </Check>
      <Slot id="sv-geometry" />

      <h2 className="text-h4">Prove it</h2>
      <Slot id="sv-prove" />

      <Next>
        <NextLesson id="la2-low-rank">
          Cut the sum <Tex>{"\\sigma_1u_1v_1^\\mathsf{T} + \\dots + \\sigma_ru_rv_r^\\mathsf{T}"}</Tex> short: keeping
          its largest pieces gives the best approximation of lower rank, and inverting the singular values that are not
          zero gives the pseudoinverse, which solves least squares when <Tex>{"A^\\mathsf{T}A"}</Tex> cannot be
          inverted.
        </NextLesson>
        <p>
          <strong className="font-medium">Stability.</strong> The ratio <Tex>{"\\sigma_1/\\sigma_n"}</Tex>, the
          condition number, bounds how much a small error in <Tex>{"b"}</Tex> can grow, relatively, in the solution of{" "}
          <Tex>{"Ax = b"}</Tex>. Numerical libraries report it, and training a deep network watches the singular values
          of its weight matrices for the same reason.
        </p>
        <p>
          <strong className="font-medium">Data.</strong> A data matrix of people by measurements has an SVD whose first
          right singular vectors are the directions in which the people differ most: the start of principal component
          analysis.
        </p>
      </Next>
    </>
  );
}

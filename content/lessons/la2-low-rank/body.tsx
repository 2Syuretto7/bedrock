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
import { LowRankPicture } from "@/components/viz/lazy";

/** Linear algebra II, lesson 13: the best approximation of lower rank, and the pseudoinverse. */
export default function Body() {
  return (
    <>
      <p>
        A photograph is a matrix of brightnesses; a table of films and the people who rated them is a matrix of ratings.
        In both, most of what matters sits in a few directions, and the SVD finds them: it writes <Tex>{"A"}</Tex> as a
        sum of rank-one pieces, largest first. This lesson keeps the first few pieces, which is the best any matrix of
        that rank can do, and then turns the SVD round to solve least squares when the normal equations break down.
      </p>

      <h2 className="text-h4">The best approximation of rank k</h2>
      <Definition term="The Frobenius norm">
        <p>
          The <em>Frobenius norm</em> <Tex>{"\\|A\\|_F"}</Tex> is the square root of the sum of the squares of all the
          entries of <Tex>{"A"}</Tex>, its length as a long list of numbers. Since that sum is the trace of{" "}
          <Tex>{"A^\\mathsf{T}A"}</Tex>, the sum of its eigenvalues,
        </p>
        <TexBlock>{"\\|A\\|_F^2 = \\sigma_1^2 + \\sigma_2^2 + \\dots + \\sigma_r^2."}</TexBlock>
      </Definition>
      <Definition term="The truncated SVD">
        <p>
          For <Tex>{"k \\le r"}</Tex>, keep the first <Tex>{"k"}</Tex> pieces of the SVD:{" "}
          <Tex>{"A_k = \\sigma_1u_1v_1^\\mathsf{T} + \\dots + \\sigma_ku_kv_k^\\mathsf{T}"}</Tex>, a matrix of rank{" "}
          <Tex>{"k"}</Tex>. What it leaves out,{" "}
          <Tex>{"A - A_k = \\sigma_{k+1}u_{k+1}v_{k+1}^\\mathsf{T} + \\dots"}</Tex>, is itself written as an SVD, so{" "}
          <Tex>{"\\|A - A_k\\| = \\sigma_{k+1}"}</Tex> and{" "}
          <Tex>{"\\|A - A_k\\|_F^2 = \\sigma_{k+1}^2 + \\dots + \\sigma_r^2"}</Tex>.
        </p>
      </Definition>
      <Theorem name="Eckart–Young">
        <p>
          For every matrix <Tex>{"B"}</Tex> of rank at most <Tex>{"k"}</Tex>,
        </p>
        <TexBlock>
          {"\\|A - B\\| \\ge \\|A - A_k\\| = \\sigma_{k+1} \\quad\\text{and}\\quad \\|A - B\\|_F \\ge \\|A - A_k\\|_F."}
        </TexBlock>
        <p>
          No matrix of rank <Tex>{"k"}</Tex> comes closer to <Tex>{"A"}</Tex> than <Tex>{"A_k"}</Tex>, in either norm.
        </p>
      </Theorem>
      <Proof>
        <p>
          Here is the proof for the norm. <Tex>{"B"}</Tex> has rank at most <Tex>{"k"}</Tex>, so its null space has
          dimension at least <Tex>{"n - k"}</Tex>, while <Tex>{"v_1, \\dots, v_{k+1}"}</Tex> span a space of dimension{" "}
          <Tex>{"k + 1"}</Tex>. Together a basis of each holds more than <Tex>{"n"}</Tex> vectors of{" "}
          <Tex>{"\\mathbb{R}^n"}</Tex>, so they are dependent, and the dependence gives a unit vector{" "}
          <Tex>{"x = c_1v_1 + \\dots + c_{k+1}v_{k+1}"}</Tex> with <Tex>{"Bx = 0"}</Tex>. Then
        </p>
        <TexBlock>
          {
            "\\|(A - B)x\\|^2 = \\|Ax\\|^2 = c_1^2\\sigma_1^2 + \\dots + c_{k+1}^2\\sigma_{k+1}^2 \\ge \\sigma_{k+1}^2(c_1^2 + \\dots + c_{k+1}^2) = \\sigma_{k+1}^2,"
          }
        </TexBlock>
        <p>
          so <Tex>{"\\|A - B\\| \\ge \\sigma_{k+1}"}</Tex>. The Frobenius norm needs the same idea applied to each
          singular value in turn, and is taken as given here.
        </p>
      </Proof>
      <Example name="One piece of a triangular matrix">
        <p>
          The previous lesson found the SVD of <Tex>{"A = \\begin{pmatrix} 3 & 0 \\\\ 4 & 5 \\end{pmatrix}"}</Tex>:{" "}
          <Tex>{"\\sigma_1 = 3\\sqrt{5}"}</Tex>, <Tex>{"u_1 = \\tfrac{1}{\\sqrt{10}}(1, 3)"}</Tex>,{" "}
          <Tex>{"v_1 = \\tfrac{1}{\\sqrt{2}}(1, 1)"}</Tex> and <Tex>{"\\sigma_2 = \\sqrt{5}"}</Tex>. Its closest matrix
          of rank one is
        </p>
        <TexBlock>
          {
            "A_1 = \\sigma_1u_1v_1^\\mathsf{T} = \\frac{3\\sqrt{5}}{\\sqrt{20}}\\begin{pmatrix} 1 & 1 \\\\ 3 & 3 \\end{pmatrix} = \\begin{pmatrix} 1.5 & 1.5 \\\\ 4.5 & 4.5 \\end{pmatrix},"
          }
        </TexBlock>
        <p>
          and <Tex>{"A - A_1"}</Tex> has entries <Tex>{"\\pm 1.5"}</Tex> and <Tex>{"\\pm 0.5"}</Tex>, whose squares add
          to 5, which is <Tex>{"\\sigma_2^2"}</Tex>.
        </p>
      </Example>
      <Principle name="Compression">
        <p>
          <Tex>{"A_k"}</Tex> is stored as <Tex>{"k"}</Tex> numbers <Tex>{"\\sigma_i"}</Tex> and <Tex>{"k"}</Tex> pairs
          of vectors, <Tex>{"k(m + n + 1)"}</Tex> numbers in all, instead of <Tex>{"mn"}</Tex>. A{" "}
          <Tex>{"1000 \\times 1000"}</Tex> picture kept to rank 50 needs about a tenth of the numbers. The share of{" "}
          <Tex>{"\\|A\\|_F^2"}</Tex> it keeps is{" "}
          <Tex>{"(\\sigma_1^2 + \\dots + \\sigma_k^2)/(\\sigma_1^2 + \\dots + \\sigma_r^2)"}</Tex>, which is large when
          the singular values fall away fast, as they do in most pictures and most data.
        </p>
      </Principle>
      <Interactive name="Low-rank picture">
        <p className="text-body text-ink-secondary">
          Here is a picture of 64 numbers made of four rank-one layers. Keep more or fewer of its singular values and
          watch it sharpen, with the error beside it: the sum of the squares of the singular values left out.
        </p>
        <LowRankPicture />
      </Interactive>
      <Gap>
        <p>
          The error of <Tex>{"A_k"}</Tex> is <Tex>{"\\sigma_{k+1}"}</Tex>, the first singular value left out, not{" "}
          <Tex>{"\\sigma_k"}</Tex>. And keeping the largest entries of <Tex>{"A"}</Tex>, or its longest columns, is not
          the best approximation of low rank: only the singular vectors know the directions that matter.
        </p>
      </Gap>
      <Check>
        <p>
          A matrix has singular values 10, 4, 2 and 1. How close can a matrix of rank 2 come to it, in the norm and in
          the Frobenius norm?
        </p>
        <Answer>
          <p>
            By Eckart–Young the closest is <Tex>{"A_2"}</Tex>, which misses by <Tex>{"\\sigma_3 = 2"}</Tex> in the norm,
            and by <Tex>{"\\sqrt{2^2 + 1^2} = \\sqrt{5}"}</Tex> in the Frobenius norm.
          </p>
        </Answer>
      </Check>
      <Slot id="lr-best" />

      <h2 className="text-h4">The pseudoinverse</h2>
      <Definition term="The pseudoinverse">
        <p>
          For <Tex>{"A = U\\Sigma V^\\mathsf{T}"}</Tex> of rank <Tex>{"r"}</Tex>, let <Tex>{"\\Sigma^+"}</Tex> be the{" "}
          <Tex>{"n \\times m"}</Tex> matrix with <Tex>{"1/\\sigma_1, \\dots, 1/\\sigma_r"}</Tex> at the start of its
          diagonal and zeros elsewhere. The <em>pseudoinverse</em> of <Tex>{"A"}</Tex> is
        </p>
        <TexBlock>
          {
            "A^+ = V\\Sigma^+U^\\mathsf{T} = \\frac{1}{\\sigma_1}v_1u_1^\\mathsf{T} + \\dots + \\frac{1}{\\sigma_r}v_ru_r^\\mathsf{T}."
          }
        </TexBlock>
        <p>
          It sends each <Tex>{"u_i"}</Tex> in the column space back to <Tex>{"v_i/\\sigma_i"}</Tex>, undoing{" "}
          <Tex>{"A"}</Tex> there, and sends the left null space to 0.
        </p>
      </Definition>
      <Principle name="When it is an inverse you know">
        <p>
          If <Tex>{"A"}</Tex> is square and invertible, <Tex>{"A^+ = A^{-1}"}</Tex>. If its columns are independent,{" "}
          <Tex>{"A^+ = (A^\\mathsf{T}A)^{-1}A^\\mathsf{T}"}</Tex>, the matrix of least squares. If its rows are
          independent, <Tex>{"A^+ = A^\\mathsf{T}(AA^\\mathsf{T})^{-1}"}</Tex>. In every case <Tex>{"AA^+"}</Tex> is the
          projection onto the column space and <Tex>{"A^+A"}</Tex> the projection onto the row space.
        </p>
      </Principle>
      <Theorem name="The shortest least-squares solution">
        <p>
          <Tex>{"x^+ = A^+b"}</Tex> solves the normal equations <Tex>{"A^\\mathsf{T}Ax = A^\\mathsf{T}b"}</Tex>, and of
          all their solutions it is the shortest.
        </p>
      </Theorem>
      <Proof>
        <p>
          Write <Tex>{"x = c_1v_1 + \\dots + c_nv_n"}</Tex>, and let <Tex>{"\\beta_i = u_i^\\mathsf{T}b"}</Tex>, so{" "}
          <Tex>{"b = \\beta_1u_1 + \\dots + \\beta_mu_m"}</Tex>. Then{" "}
          <Tex>{"Ax = c_1\\sigma_1u_1 + \\dots + c_r\\sigma_ru_r"}</Tex> and, the <Tex>{"u_i"}</Tex> being orthonormal,
        </p>
        <TexBlock>{"\\|Ax - b\\|^2 = \\sum_{i \\le r}(c_i\\sigma_i - \\beta_i)^2 + \\sum_{i > r}\\beta_i^2."}</TexBlock>
        <p>
          The error is least exactly when <Tex>{"c_i = \\beta_i/\\sigma_i"}</Tex> for each <Tex>{"i \\le r"}</Tex>; the{" "}
          <Tex>{"c_i"}</Tex> beyond <Tex>{"r"}</Tex>, the part in the null space, are free. Since{" "}
          <Tex>{"\\|x\\|^2 = c_1^2 + \\dots + c_n^2"}</Tex>, the shortest choice sets them to 0, and that{" "}
          <Tex>{"x"}</Tex> is <Tex>{"\\sum_{i \\le r}(u_i^\\mathsf{T}b/\\sigma_i)\\,v_i = A^+b"}</Tex>.
        </p>
      </Proof>
      <Example name="When the normal equations break down">
        <p>
          <Tex>{"A = \\begin{pmatrix} 1 & 1 \\\\ 1 & 1 \\end{pmatrix}"}</Tex> and <Tex>{"b = (1, 3)"}</Tex>. Here{" "}
          <Tex>{"A^\\mathsf{T}A"}</Tex> is singular, and the normal equations reduce to <Tex>{"x + y = 2"}</Tex>: a
          whole line of best fits. The SVD has <Tex>{"\\sigma_1 = 2"}</Tex> and{" "}
          <Tex>{"u_1 = v_1 = \\tfrac{1}{\\sqrt{2}}(1, 1)"}</Tex>, so
        </p>
        <TexBlock>
          {
            "A^+ = \\tfrac{1}{2}v_1u_1^\\mathsf{T} = \\tfrac{1}{4}\\begin{pmatrix} 1 & 1 \\\\ 1 & 1 \\end{pmatrix}, \\qquad x^+ = A^+b = (1, 1),"
          }
        </TexBlock>
        <p>the point of that line nearest the origin.</p>
      </Example>
      <Gap>
        <p>
          The formula <Tex>{"(A^\\mathsf{T}A)^{-1}A^\\mathsf{T}"}</Tex> needs independent columns, and fails exactly
          when the pseudoinverse is needed. Nor is <Tex>{"A^+A"}</Tex> the identity in general: it is a projection, and
          it is <Tex>{"I"}</Tex> only when the columns are independent. And the pseudoinverse of a diagonal matrix
          inverts the entries that are not zero and leaves the zeros as zeros.
        </p>
      </Gap>
      <Check>
        <p>
          Find the pseudoinverse of the <Tex>{"1 \\times 3"}</Tex> matrix{" "}
          <Tex>{"A = \\begin{pmatrix} 1 & 2 & 2 \\end{pmatrix}"}</Tex>, and the shortest solution of{" "}
          <Tex>{"x_1 + 2x_2 + 2x_3 = 9"}</Tex>.
        </p>
        <Answer>
          <p>
            Its one row is independent, so <Tex>{"A^+ = A^\\mathsf{T}(AA^\\mathsf{T})^{-1}"}</Tex>, the column{" "}
            <Tex>{"(1, 2, 2)"}</Tex> divided by 9. The shortest solution is <Tex>{"A^+ \\cdot 9 = (1, 2, 2)"}</Tex>: it
            lies along the row, at right angles to the plane of solutions of <Tex>{"x_1 + 2x_2 + 2x_3 = 0"}</Tex>.
          </p>
        </Answer>
      </Check>
      <Slot id="lr-pseudo" />

      <h2 className="text-h4">Prove it</h2>
      <Slot id="lr-prove" />

      <Next>
        <NextLesson id="la2-pca">
          Centre a table of data, take its SVD, and the right singular vectors are the directions in which the data
          varies most: principal component analysis, the best low-rank picture of a cloud of points.
        </NextLesson>
        <p>
          <strong className="font-medium">Recommendations and compression.</strong> A table of ratings with most entries
          missing is filled in by the matrix of low rank that fits the known ones best, and the weights of a large
          neural network are often stored, or fine-tuned, as low-rank products.
        </p>
        <p>
          <strong className="font-medium">Regression without trouble.</strong> When features repeat one another, the
          columns of a data matrix are dependent and <Tex>{"A^\\mathsf{T}A"}</Tex> is singular. The pseudoinverse still
          returns one sensible answer, the shortest, and numerical libraries compute least squares that way.
        </p>
      </Next>
    </>
  );
}

import {
  Answer,
  Check,
  Definition,
  Example,
  Gap,
  Interactive,
  Next,
  Picture,
  Principle,
  Proof,
  Table,
  Theorem,
} from "@/components/lesson/blocks";
import { TryIt } from "@/components/lesson/code-question";
import { NextLesson } from "@/components/lesson/next-lesson";
import { Slot } from "@/components/lesson/slot";
import { Tex, TexBlock } from "@/components/maths/tex";
import { PivotDigits } from "@/components/viz/lazy";

/** Numerical methods and floating point, lesson 6: partial pivoting, Cholesky, and least squares by QR. */
export default function Body() {
  return (
    <>
      <p>
        You can solve <Tex>{"A\\mathbf x = \\mathbf b"}</Tex> on paper. A machine that follows the same steps can get
        nothing right. This lesson has the three methods that libraries really use, and why each is safe.
      </p>

      <h2 className="text-h4">Choosing the pivot</h2>
      <p>
        Elimination takes from each lower row a multiple <Tex>{"\\ell_{ik} = a_{ik}/a_{kk}"}</Tex> of the pivot row. If
        the pivot <Tex>{"a_{kk}"}</Tex> is 0 you must exchange rows. If it is only tiny, you had better.
      </p>
      <Example name="An easy matrix, solved wrongly">
        <p>Solve this with 3 significant digits. The true answer is close to (1, 1).</p>
        <TexBlock>{"\\begin{aligned} 0.0001\\,x + y &= 1 \\\\ x + y &= 2 \\end{aligned}"}</TexBlock>
        <p>
          The multiplier is 10,000. The second row becomes <Tex>{"(1 - 10000)\\,y = 2 - 10000"}</Tex>, stored as{" "}
          <Tex>{"-10000\\,y = -10000"}</Tex>. So <Tex>{"y = 1"}</Tex>, and the first row gives{" "}
          <Tex>{"x = (1 - 1)/0.0001 = 0"}</Tex>. The 1 and the 2 of the second row were rounded away. The machine solved
          a system without them.
        </p>
        <p>
          Exchange the rows first. The multiplier is 0.0001, the other row is left almost as it was, and out come{" "}
          <Tex>{"y = 1"}</Tex> and <Tex>{"x = 2 - 1 = 1"}</Tex>.
        </p>
      </Example>
      <p>
        The condition number here is below 3, so the question is easy and the method is to blame. Elimination without
        exchanges is unstable.
      </p>
      <Definition term="Partial pivoting">
        <p>
          Before clearing column <Tex>{"k"}</Tex>, look at the entries on the diagonal and below it, and bring up the
          row with the largest one in size. Then every multiplier satisfies <Tex>{"|\\ell_{ik}| \\le 1"}</Tex>.
        </p>
      </Definition>
      <p>
        With the exchanges gathered into a permutation matrix this is <Tex>{"PA = LU"}</Tex>. Its backward error is
        about <Tex>{"u"}</Tex> times the <em>growth</em>, the largest entry met on the way over the largest entry of{" "}
        <Tex>{"A"}</Tex>. You will prove that pivoting keeps the growth below <Tex>{"2^{n-1}"}</Tex>. That bound can be
        reached, but in decades of use the growth has nearly always been small.
      </p>
      <Interactive name="A tiny pivot in a few digits">
        <p className="text-body text-ink-secondary">
          The same two equations, with a pivot you can shrink. See the other row being swamped, then exchange the rows.
          Then keep more digits, and find how small the pivot must be to spoil those.
        </p>
        <PivotDigits />
      </Interactive>
      <Gap>
        <p>
          Do not work out <Tex>{"A^{-1}"}</Tex> to solve a system. It takes three times the work of a factorisation, and
          the answer is usually less accurate. Factor once, then solve with <Tex>{"L"}</Tex> and <Tex>{"U"}</Tex> for
          each right side.
        </p>
      </Gap>
      <Check>
        <p>
          With 3 digits, would it help to multiply the first equation by 100,000, so that its pivot becomes 10, larger
          than the 1 below it?
        </p>
        <Answer>
          <p>
            No. The row becomes <Tex>{"10x + 100000y = 100000"}</Tex>, and the multiplier 0.1 still brings numbers of
            size 10,000 to the second row, where they swamp the 1 and the 2. Pivoting is only as good as the scaling of
            the rows.
          </p>
        </Answer>
      </Check>
      <Slot id="ds-pivot" />

      <h2 className="text-h4">Half the work for positive definite matrices</h2>
      <p>
        Covariance matrices, Gram matrices and the Hessian at a minimum are symmetric and positive definite. For these
        there is a factorisation with one triangle in place of two.
      </p>
      <Theorem name="Cholesky factorisation">
        <p>
          A symmetric positive definite <Tex>{"A"}</Tex> can be written as <Tex>{"A = LL^{\\mathsf T}"}</Tex>, where{" "}
          <Tex>{"L"}</Tex> is lower triangular with a positive diagonal.
        </p>
      </Theorem>
      <Proof>
        <p>
          By induction on the size. For size 1, <Tex>{"L = (\\sqrt a)"}</Tex>. For a larger one, split off the first row
          and column:
        </p>
        <TexBlock>
          {
            "A = \\begin{pmatrix} a & \\mathbf b^{\\mathsf T} \\\\ \\mathbf b & C \\end{pmatrix}, \\quad L = \\begin{pmatrix} \\sqrt a & \\mathbf 0 \\\\ \\mathbf b/\\sqrt a & M \\end{pmatrix}."
          }
        </TexBlock>
        <p>
          Here <Tex>{"a = \\mathbf e_1^{\\mathsf T}A\\mathbf e_1 > 0"}</Tex>, so the root exists. Multiplying out,{" "}
          <Tex>{"LL^{\\mathsf T} = A"}</Tex> needs{" "}
          <Tex>{"MM^{\\mathsf T} = S = C - \\frac1a\\mathbf b\\mathbf b^{\\mathsf T}"}</Tex>. This <Tex>{"S"}</Tex> is
          symmetric. For <Tex>{"\\mathbf y \\ne \\mathbf 0"}</Tex> put{" "}
          <Tex>{"\\mathbf x = (-\\frac1a\\mathbf b^{\\mathsf T}\\mathbf y, \\mathbf y)"}</Tex>. Then{" "}
          <Tex>{"\\mathbf y^{\\mathsf T}S\\mathbf y = \\mathbf x^{\\mathsf T}A\\mathbf x > 0"}</Tex>, so{" "}
          <Tex>{"S"}</Tex> is positive definite and smaller, and has such an <Tex>{"M"}</Tex>.
        </p>
      </Proof>
      <p>
        Compare the entries of <Tex>{"A"}</Tex> and <Tex>{"LL^{\\mathsf T}"}</Tex> and you have the method. Work down
        the columns; for <Tex>{"i > j"}</Tex>,
      </p>
      <TexBlock>
        {
          "\\begin{aligned} \\ell_{jj} &= \\sqrt{a_{jj} - \\sum_{k<j} \\ell_{jk}^2}, \\\\ \\ell_{ij} &= \\frac{1}{\\ell_{jj}}\\Bigl(a_{ij} - \\sum_{k<j} \\ell_{ik}\\ell_{jk}\\Bigr). \\end{aligned}"
        }
      </TexBlock>
      <Example name="Two by two">
        <p>
          For <Tex>{"\\begin{pmatrix} 4 & 2 \\\\ 2 & 5 \\end{pmatrix}"}</Tex>: <Tex>{"\\ell_{11} = 2"}</Tex>,{" "}
          <Tex>{"\\ell_{21} = \\frac22 = 1"}</Tex> and <Tex>{"\\ell_{22} = \\sqrt{5 - 1} = 2"}</Tex>.
        </p>
      </Example>
      <Principle name="Safe without exchanges">
        <p>
          Row <Tex>{"i"}</Tex> gives <Tex>{"\\sum_k \\ell_{ik}^2 = a_{ii}"}</Tex>, so no entry of <Tex>{"L"}</Tex> is
          ever larger than <Tex>{"\\sqrt{a_{ii}}"}</Tex>. Nothing can grow, so Cholesky needs no pivoting. By symmetry
          it does half the work of <Tex>{"LU"}</Tex>: about <Tex>{"\\frac13 n^3"}</Tex> operations against{" "}
          <Tex>{"\\frac23 n^3"}</Tex>.
        </p>
      </Principle>
      <p>
        If <Tex>{"A"}</Tex> is not positive definite, some step asks for the root of a number that is 0 or less, and the
        method stops. That makes it the standard test. The factor is also useful for its own sake:
      </p>
      <Table
        label="What a Cholesky factor gives"
        columns={["You want", "Use"]}
        rows={[
          [
            <span key="a">
              A sample from <Tex>{"\\mathcal N(\\mathbf 0, A)"}</Tex>
            </span>,
            <span key="b">
              <Tex>{"L\\mathbf z"}</Tex>, with <Tex>{"\\mathbf z"}</Tex> independent standard normals
            </span>,
          ],
          [
            <span key="a">
              <Tex>{"\\ln\\det A"}</Tex>, which would overflow as a determinant
            </span>,
            <Tex key="b">{"2\\sum_i \\ln \\ell_{ii}"}</Tex>,
          ],
          [
            <span key="a">
              The solution of <Tex>{"A\\mathbf x = \\mathbf b"}</Tex>
            </span>,
            <span key="b">
              solve <Tex>{"L\\mathbf y = \\mathbf b"}</Tex>, then <Tex>{"L^{\\mathsf T}\\mathbf x = \\mathbf y"}</Tex>
            </span>,
          ],
        ]}
      />
      <Check>
        <p>
          Why does <Tex>{"L\\mathbf z"}</Tex> have covariance <Tex>{"A"}</Tex>? And why do people often add a tiny
          multiple of <Tex>{"I"}</Tex> to a covariance matrix estimated from data before factoring it?
        </p>
        <Answer>
          <p>
            <Tex>
              {
                "\\mathbb E[L\\mathbf z(L\\mathbf z)^{\\mathsf T}] = L\\,\\mathbb E[\\mathbf z\\mathbf z^{\\mathsf T}]\\,L^{\\mathsf T} = LL^{\\mathsf T}"
              }
            </Tex>
            . An estimate can have eigenvalues so near 0 that rounding makes them negative. Adding{" "}
            <Tex>{"\\varepsilon I"}</Tex> lifts every eigenvalue by <Tex>{"\\varepsilon"}</Tex>, and the roots exist
            again.
          </p>
        </Answer>
      </Check>
      <Slot id="ds-cholesky" />

      <h2 className="text-h4">Least squares without the square</h2>
      <p>
        To fit data you minimise <Tex>{"\\|A\\mathbf x - \\mathbf b\\|"}</Tex> for a tall <Tex>{"A"}</Tex>. The normal
        equations <Tex>{"A^{\\mathsf T}A\\mathbf x = A^{\\mathsf T}\\mathbf b"}</Tex> say what the answer is, and since{" "}
        <Tex>{"A^{\\mathsf T}A"}</Tex> is positive definite, Cholesky solves them fast. But{" "}
        <Tex>{"\\kappa(A^{\\mathsf T}A) = \\kappa(A)^2"}</Tex>. Half of your digits may be gone before you start.
      </p>
      <Theorem name="Least squares by QR">
        <p>
          Let <Tex>{"A = QR"}</Tex>, where the columns of <Tex>{"Q"}</Tex> are orthonormal and <Tex>{"R"}</Tex> is upper
          triangular and invertible. The least-squares solution is the solution of{" "}
          <Tex>{"R\\mathbf x = Q^{\\mathsf T}\\mathbf b"}</Tex>, and <Tex>{"\\kappa(R) = \\kappa(A)"}</Tex>.
        </p>
      </Theorem>
      <Proof>
        <p>
          Put <Tex>{"QR"}</Tex> into the normal equations and use <Tex>{"Q^{\\mathsf T}Q = I"}</Tex>:{" "}
          <Tex>{"R^{\\mathsf T}R\\mathbf x = R^{\\mathsf T}Q^{\\mathsf T}\\mathbf b"}</Tex>. Cancel the invertible{" "}
          <Tex>{"R^{\\mathsf T}"}</Tex>. And <Tex>{"\\|A\\mathbf x\\| = \\|QR\\mathbf x\\| = \\|R\\mathbf x\\|"}</Tex>{" "}
          for every <Tex>{"\\mathbf x"}</Tex>, so <Tex>{"A"}</Tex> and <Tex>{"R"}</Tex> stretch alike and have the same
          singular values.
        </p>
      </Proof>
      <TryIt id="ds-try-normal">
        <p>
          The two columns lean together as <Tex>{"e"}</Tex> shrinks, and the true answer is (0.3, 0.7) throughout. Count
          the digits each way gets right. Then ask why the normal equations meet a singular matrix at the end, although
          the columns are not parallel.
        </p>
      </TryIt>
      <p>
        Gram–Schmidt, as you learnt it, suffers from cancellation itself: when the columns nearly agree, the computed{" "}
        <Tex>{"\\mathbf q"}</Tex> are no longer orthogonal. The program above gets round this by taking each{" "}
        <Tex>{"\\mathbf q"}</Tex> out of the target too, as if the target were one more column. Libraries use mirrors.
      </p>
      <Definition term="Householder reflection">
        <p>
          For a vector <Tex>{"\\mathbf x \\ne \\mathbf 0"}</Tex> let{" "}
          <Tex>{"\\mathbf v = \\mathbf x + \\operatorname{sign}(x_1)\\|\\mathbf x\\|\\,\\mathbf e_1"}</Tex>. The
          reflection
        </p>
        <TexBlock>
          {"H = I - \\frac{2\\,\\mathbf v\\mathbf v^{\\mathsf T}}{\\mathbf v^{\\mathsf T}\\mathbf v}"}
        </TexBlock>
        <p>
          is orthogonal and sends <Tex>{"\\mathbf x"}</Tex> to{" "}
          <Tex>{"-\\operatorname{sign}(x_1)\\|\\mathbf x\\|\\,\\mathbf e_1"}</Tex>: every entry but the first is cleared
          at one stroke.
        </p>
      </Definition>
      <p>
        One mirror for each column turns <Tex>{"A"}</Tex> into <Tex>{"R"}</Tex>. A reflection changes no length, so it
        magnifies no error, and the method is backward stable. The sign is chosen so that the first entry of{" "}
        <Tex>{"\\mathbf v"}</Tex> is a sum of two numbers of the same sign and nothing cancels.
      </p>
      <Picture>
        <p>
          Elimination pushes a row until a number becomes 0, and a hard push can bend everything else. A mirror turns
          the whole space at once, stiffly, until the vector lies along an axis. Nothing is stretched.
        </p>
      </Picture>
      <Check>
        <p>When are the normal equations good enough?</p>
        <Answer>
          <p>
            When <Tex>{"\\kappa(A)^2"}</Tex> leaves more digits than you need. In fp64 with{" "}
            <Tex>{"\\kappa(A) = 100"}</Tex> they lose 4 digits of 16, and they take half the time of QR. In fp32 the
            same matrix leaves only about 3.
          </p>
        </Answer>
      </Check>
      <Slot id="ds-qr" />

      <h2 className="text-h4">Prove it</h2>
      <Slot id="ds-prove" />

      <Next>
        <NextLesson id="nm-iterative">
          For a million unknowns even Cholesky is hopeless: the factor alone would fill four thousand gigabytes. The
          next methods never touch the entries of <Tex>{"A"}</Tex>. They only multiply by it, and get closer each time.
        </NextLesson>
        <p>
          <strong className="font-medium">Gaussian processes.</strong> Every prediction of a Gaussian process is a solve
          with a covariance matrix, and its likelihood needs a log-determinant. One Cholesky factor gives both.
        </p>
        <p>
          <strong className="font-medium">Optimisers that look at curvature.</strong> Methods such as Shampoo and K-FAC
          factor small matrices inside a training run, thousands of times, so they live by the speed and the safety of
          these routines.
        </p>
      </Next>
    </>
  );
}

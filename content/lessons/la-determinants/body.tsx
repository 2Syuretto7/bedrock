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

/** Linear algebra I, lesson 10: the determinant, its rules, and cofactors. */
export default function Body() {
  return (
    <>
      <p>
        The 2 by 2 inverse divided by <Tex>{"ad - bc"}</Tex>, and failed exactly when that number was 0. Every square
        matrix has such a number, its determinant. It measures how the matrix scales areas and volumes, it is the
        product of the pivots elimination finds, and it is 0 exactly when the matrix is singular. This lesson defines
        it, works out how it behaves, and finds the formula for the inverse it leads to.
      </p>

      <h2 className="text-h4">Area, volume and the pivots</h2>
      <Definition term="Determinant of a 2 by 2 matrix">
        <p>
          <Tex>{"\\det \\begin{pmatrix} a & b \\\\ c & d \\end{pmatrix} = ad - bc"}</Tex>. It is the area of the
          parallelogram whose sides are the two columns, with a minus sign when going from the first column to the
          second turns clockwise. Since the matrix sends the unit square to that parallelogram, and every small square
          of a grid to a copy of it, it multiplies every area by <Tex>{"|\\det A|"}</Tex>.
        </p>
      </Definition>
      <Definition term="Determinant of a larger matrix">
        <p>
          Expand along the first row: each entry times the determinant of the matrix left when its row and column are
          crossed out, with signs alternating <Tex>{"+, -, +, \\dots"}</Tex> For a 3 by 3 matrix,
        </p>
        <TexBlock>
          {
            "\\det A = a_{11}(a_{22}a_{33} - a_{23}a_{32}) - a_{12}(a_{21}a_{33} - a_{23}a_{31}) + a_{13}(a_{21}a_{32} - a_{22}a_{31}),"
          }
        </TexBlock>
        <p>
          the volume of the box the three columns span, again with a sign, and the same expansion defines the
          determinant of each size from the size below.
        </p>
      </Definition>
      <Interactive name="The determinant as an area">
        <p className="text-body text-ink-secondary">
          Set the four entries and watch the unit square become a parallelogram. Make the determinant negative, then 0,
          and see what happens to the shape and to the inverse.
        </p>
        <DeterminantArea />
      </Interactive>
      <Principle name="Three rules">
        <p>
          Working through the formula shows how a row operation changes the determinant, and these three rules are all
          that is needed from here on:
        </p>
        <ul className="flex list-disc flex-col gap-1 pl-6 text-body text-ink">
          <li>taking a multiple of one row from another leaves it unchanged;</li>
          <li>exchanging two rows changes its sign;</li>
          <li>
            multiplying one row by <Tex>{"c"}</Tex> multiplies it by <Tex>{"c"}</Tex>.
          </li>
        </ul>
        <p>
          With them comes one fact about shapes: the determinant of a triangular matrix is the product of its diagonal,
          so <Tex>{"\\det I = 1"}</Tex>.
        </p>
      </Principle>
      <Theorem name="The determinant is the product of the pivots">
        <p>
          If elimination turns <Tex>{"A"}</Tex> into the upper triangular <Tex>{"U"}</Tex> with <Tex>{"k"}</Tex> row
          exchanges, then <Tex>{"\\det A = (-1)^k u_{11}u_{22}\\cdots u_{nn}"}</Tex>. In particular,{" "}
          <Tex>{"\\det A = 0"}</Tex> exactly when <Tex>{"A"}</Tex> is singular.
        </p>
      </Theorem>
      <Proof>
        <p>
          Elimination uses only the first two operations, so it leaves the determinant unchanged except for a change of
          sign at each exchange: <Tex>{"\\det U = (-1)^k \\det A"}</Tex>, and <Tex>{"\\det U"}</Tex> is the product of
          its diagonal. That product is 0 exactly when a pivot is missing, which is exactly when <Tex>{"A"}</Tex> is
          singular.
        </p>
      </Proof>
      <Example name="The pivots of an LU">
        <p>
          The matrix with rows <Tex>{"(2, 1, 1)"}</Tex>, <Tex>{"(4, 3, 3)"}</Tex> and <Tex>{"(8, 7, 9)"}</Tex> was
          factored as <Tex>{"LU"}</Tex> with no exchanges and pivots 2, 1 and 2, so its determinant is{" "}
          <Tex>{"2 \\cdot 1 \\cdot 2 = 4"}</Tex>: it multiplies every volume by 4.
        </p>
      </Example>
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

      <h2 className="text-h4">The rules for products, transposes and inverses</h2>
      <Theorem name="The determinant of a product">
        <p>
          For square matrices of one size, <Tex>{"\\det(AB) = \\det A \\det B"}</Tex>.
        </p>
      </Theorem>
      <Proof>
        <p>
          For an elementary matrix, a permutation matrix or a matrix that multiplies one row by <Tex>{"c"}</Tex>, call
          it <Tex>{"E"}</Tex>, the rules say <Tex>{"\\det(EM) = \\det E \\det M"}</Tex> for every <Tex>{"M"}</Tex>, with{" "}
          <Tex>{"\\det E"}</Tex> equal to 1, <Tex>{"\\pm 1"}</Tex> or <Tex>{"c"}</Tex>. If <Tex>{"A"}</Tex> is
          invertible, Gauss–Jordan writes it as a product <Tex>{"E_1E_2\\cdots E_k"}</Tex> of such matrices, the
          inverses of its steps, and peeling them off one at a time gives{" "}
          <Tex>{"\\det(AB) = \\det E_1 \\cdots \\det E_k \\det B = \\det A \\det B"}</Tex>. If <Tex>{"A"}</Tex> is
          singular, elimination gives <Tex>{"EA = U"}</Tex> with a row of 0s, so <Tex>{"EAB = UB"}</Tex> has a row of 0s
          too and determinant 0. Then <Tex>{"\\det(AB) = \\pm\\det(EAB) = 0 = \\det A \\det B"}</Tex>.
        </p>
      </Proof>
      <Theorem name="The transpose changes nothing">
        <p>
          <Tex>{"\\det A^\\mathsf{T} = \\det A"}</Tex>.
        </p>
      </Theorem>
      <Proof>
        <p>
          Write <Tex>{"PA = LU"}</Tex>. Then <Tex>{"A^\\mathsf{T}P^\\mathsf{T} = U^\\mathsf{T}L^\\mathsf{T}"}</Tex>. A
          triangular matrix and its transpose have the same diagonal, so <Tex>{"\\det U^\\mathsf{T} = \\det U"}</Tex>{" "}
          and <Tex>{"\\det L^\\mathsf{T} = 1 = \\det L"}</Tex>. And <Tex>{"P^\\mathsf{T} = P^{-1}"}</Tex>, so{" "}
          <Tex>{"\\det P^\\mathsf{T}\\det P = \\det I = 1"}</Tex>, which with <Tex>{"\\det P = \\pm 1"}</Tex> gives{" "}
          <Tex>{"\\det P^\\mathsf{T} = \\det P"}</Tex>. Taking determinants of both factorisations with the product
          rule, <Tex>{"\\det A^\\mathsf{T} \\det P = \\det U = \\det P \\det A"}</Tex>, and dividing by{" "}
          <Tex>{"\\det P"}</Tex> finishes it.
        </p>
      </Proof>
      <Principle name="What follows">
        <p>
          Since the transpose turns rows into columns, the three rules hold for columns as well as rows. Multiplying
          every one of the <Tex>{"n"}</Tex> rows by <Tex>{"c"}</Tex> gives <Tex>{"\\det(cA) = c^n \\det A"}</Tex>. And
          for an invertible <Tex>{"A"}</Tex>, the product rule applied to <Tex>{"AA^{-1} = I"}</Tex> gives{" "}
          <Tex>{"\\det A^{-1} = \\frac{1}{\\det A}"}</Tex>.
        </p>
      </Principle>
      <Gap>
        <p>
          The determinant does not respect sums: <Tex>{"\\det(A + B)"}</Tex> is usually not{" "}
          <Tex>{"\\det A + \\det B"}</Tex>. For the 2 by 2 identity, <Tex>{"\\det(I + I) = 4"}</Tex>, not 2.
        </p>
      </Gap>
      <Check>
        <p>A square matrix has two equal rows. What is its determinant?</p>
        <Answer>
          <p>
            0. Exchanging the two equal rows changes nothing, yet it changes the sign of the determinant, so{" "}
            <Tex>{"\\det A = -\\det A"}</Tex>, and the only such number is 0. Equally, taking one row from the other
            leaves a row of 0s, so a pivot is missing.
          </p>
        </Answer>
      </Check>
      <Slot id="det-rules" />

      <h2 className="text-h4">Cofactors</h2>
      <Definition term="Minor and cofactor">
        <p>
          The <em>minor</em> <Tex>{"M_{ij}"}</Tex> of a square matrix is the determinant of what is left when row{" "}
          <Tex>{"i"}</Tex> and column <Tex>{"j"}</Tex> are crossed out. The <em>cofactor</em> is{" "}
          <Tex>{"C_{ij} = (-1)^{i+j}M_{ij}"}</Tex>: the minor with the sign of a chessboard whose top left square is{" "}
          <Tex>{"+"}</Tex>.
        </p>
      </Definition>
      <Theorem name="Expansion along any row or column">
        <p>
          For any row <Tex>{"i"}</Tex>, <Tex>{"\\det A = \\sum_j a_{ij}C_{ij}"}</Tex>, and for any column{" "}
          <Tex>{"j"}</Tex>, <Tex>{"\\det A = \\sum_i a_{ij}C_{ij}"}</Tex>.
        </p>
      </Theorem>
      <Proof>
        <p>
          Move row <Tex>{"i"}</Tex> to the top by exchanging it with the row above it <Tex>{"i - 1"}</Tex> times. That
          multiplies the determinant by <Tex>{"(-1)^{i-1}"}</Tex> and keeps the other rows in order, so crossing out the
          top row and column <Tex>{"j"}</Tex> of the new matrix leaves the same minor <Tex>{"M_{ij}"}</Tex>. Expanding
          the new matrix along its first row gives <Tex>{"\\sum_j (-1)^{1+j}a_{ij}M_{ij}"}</Tex>, so{" "}
          <Tex>{"\\det A = (-1)^{i-1}\\sum_j (-1)^{1+j}a_{ij}M_{ij} = \\sum_j a_{ij}C_{ij}"}</Tex>. For a column, expand
          the transpose along the same row, as <Tex>{"\\det A^\\mathsf{T} = \\det A"}</Tex>.
        </p>
      </Proof>
      <Theorem name="The cofactor formula for the inverse">
        <p>
          If <Tex>{"\\det A \\ne 0"}</Tex> and <Tex>{"C"}</Tex> is the matrix of cofactors, then{" "}
          <Tex>{"A^{-1} = \\frac{1}{\\det A}C^\\mathsf{T}"}</Tex>.
        </p>
      </Theorem>
      <Proof>
        <p>
          Entry <Tex>{"(i, k)"}</Tex> of <Tex>{"AC^\\mathsf{T}"}</Tex> is <Tex>{"\\sum_j a_{ij}C_{kj}"}</Tex>. When{" "}
          <Tex>{"k = i"}</Tex> this is the expansion of <Tex>{"\\det A"}</Tex> along row <Tex>{"i"}</Tex>. When{" "}
          <Tex>{"k \\ne i"}</Tex> it is the expansion along row <Tex>{"k"}</Tex> of the matrix made by copying row{" "}
          <Tex>{"i"}</Tex> of <Tex>{"A"}</Tex> into row <Tex>{"k"}</Tex>, whose cofactors along that row are the same{" "}
          <Tex>{"C_{kj}"}</Tex>. That matrix has two equal rows, so it is 0. Hence{" "}
          <Tex>{"AC^\\mathsf{T} = (\\det A)I"}</Tex>, and dividing by <Tex>{"\\det A"}</Tex> gives a matrix that undoes{" "}
          <Tex>{"A"}</Tex>, which by uniqueness is <Tex>{"A^{-1}"}</Tex>.
        </p>
      </Proof>
      <Example name="A 3 by 3 inverse by cofactors">
        <p>
          For <Tex>{"A = \\begin{pmatrix} 1 & 2 & 0 \\\\ 2 & 5 & 1 \\\\ 0 & 1 & 3 \\end{pmatrix}"}</Tex>, expanding
          along the first row gives <Tex>{"\\det A = 1 \\cdot 14 - 2 \\cdot 6 + 0 = 2"}</Tex>. The nine cofactors, put
          in place and transposed, give
        </p>
        <TexBlock>
          {"A^{-1} = \\frac{1}{2}\\begin{pmatrix} 14 & -6 & 2 \\\\ -6 & 3 & -1 \\\\ 2 & -1 & 1 \\end{pmatrix},"}
        </TexBlock>
        <p>
          the inverse Gauss–Jordan finds for the same matrix. For a 2 by 2 matrix the cofactors are{" "}
          <Tex>{"d, -c, -b, a"}</Tex>, and the formula is the one the lesson on inverses started with.
        </p>
      </Example>
      <Gap>
        <p>
          Cofactors suit a 2 by 2 or 3 by 3 matrix, a matrix with many 0s, and proofs. For anything larger they are
          hopeless: expanding an <Tex>{"n \\times n"}</Tex> determinant takes more than <Tex>{"n!"}</Tex>{" "}
          multiplications, where the pivots take about <Tex>{"\\frac{n^3}{3}"}</Tex>.
        </p>
      </Gap>
      <TryIt id="det-try-cost">
        <p>
          Run it. Both methods agree on every determinant, but expanding takes more than <Tex>{"n!"}</Tex>{" "}
          multiplications, while the pivots take about <Tex>{"\\frac{n^3}{3}"}</Tex>: at 20 by 20 the first would
          outlast the universe and the second takes a moment.
        </p>
      </TryIt>
      <Check>
        <p>
          Along which row or column is it quickest to expand{" "}
          <Tex>{"\\begin{pmatrix} 3 & 0 & 1 \\\\ 2 & 0 & 5 \\\\ 4 & 7 & 6 \\end{pmatrix}"}</Tex>, and what is its
          determinant?
        </p>
        <Answer>
          <p>
            Column 2, which has only one entry that is not 0: the 7 in row 3, whose sign is{" "}
            <Tex>{"(-1)^{3+2} = -1"}</Tex>. So the determinant is{" "}
            <Tex>{"-7 \\det \\begin{pmatrix} 3 & 1 \\\\ 2 & 5 \\end{pmatrix} = -7 \\cdot 13 = -91"}</Tex>.
          </p>
        </Answer>
      </Check>
      <Slot id="det-cofactors" />

      <h2 className="text-h4">Prove it</h2>
      <Slot id="det-prove" />

      <Next>
        <NextLesson id="cpp-basics">
          C++ from C begins C and C++ for performance: the language the fast parts of machine learning are written in,
          where a matrix is a block of numbers in memory and how you walk it decides how fast the program runs.
        </NextLesson>
        <p>
          <strong className="font-medium">Eigenvalues.</strong> Linear algebra II asks for which numbers{" "}
          <Tex>{"\\lambda"}</Tex> the matrix <Tex>{"A - \\lambda I"}</Tex> is singular, by setting its determinant to 0.
          Those numbers say how a matrix stretches space, and they underlie principal component analysis.
        </p>
        <p>
          <strong className="font-medium">Change of variables.</strong> In multivariable calculus the determinant of a
          matrix of derivatives says how a change of variables stretches areas and volumes, which is what lets
          generative models turn simple noise into images.
        </p>
        <p>
          <strong className="font-medium">The mini-capstone.</strong> Linear algebra I ends in written proofs that use
          the whole module: vectors and the dot product, products of matrices, elimination as matrices, inverses, LU and
          the transpose, and determinants.
        </p>
      </Next>
    </>
  );
}

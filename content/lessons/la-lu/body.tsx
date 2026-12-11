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
import { Code } from "@/components/lesson/code-block";
import { TryIt } from "@/components/lesson/code-question";
import { Slot } from "@/components/lesson/slot";
import { Tex, TexBlock } from "@/components/maths/tex";
import { LuSteps } from "@/components/viz/lazy";

/** Linear algebra I, lesson 5: LU and the transpose. */
export default function Body() {
  return (
    <>
      <p>
        Elimination on <Tex>{"n"}</Tex> equations costs about <Tex>{"\\frac{n^3}{3}"}</Tex> multiplications, and almost
        all of it is spent on <Tex>{"A"}</Tex>, not on <Tex>{"b"}</Tex>. A simulation that solves with the same matrix
        at every time step, or a statistician who fits the same model to many columns of data, should not pay that again
        and again. Recording what elimination did turns <Tex>{"A"}</Tex> into a product of two triangular matrices, and
        each new <Tex>{"b"}</Tex> then costs only about <Tex>{"n^2"}</Tex>.
      </p>

      <h2 className="text-h4">A = LU</h2>
      <Definition term="Triangular matrices">
        <p>
          A square matrix is <em>upper triangular</em> when every entry below its diagonal is 0, and{" "}
          <em>lower triangular</em> when every entry above it is 0. A lower triangular matrix with 1s on its diagonal is{" "}
          <em>unit</em> lower triangular. Elimination turns <Tex>{"A"}</Tex> into an upper triangular <Tex>{"U"}</Tex>;
          the multipliers it uses fill a unit lower triangular <Tex>{"L"}</Tex>.
        </p>
      </Definition>
      <Theorem name="Elimination factors A">
        <p>
          Suppose elimination on a square matrix <Tex>{"A"}</Tex> needs no row swaps. Let <Tex>{"U"}</Tex> be the upper
          triangular matrix it ends with, and <Tex>{"L"}</Tex> the unit lower triangular matrix whose entry{" "}
          <Tex>{"l_{ij}"}</Tex>, for <Tex>{"i > j"}</Tex>, is the multiplier used to clear row <Tex>{"i"}</Tex> in
          column <Tex>{"j"}</Tex>. Then <Tex>{"A = LU"}</Tex>.
        </p>
      </Theorem>
      <Proof>
        <p>
          Row <Tex>{"j"}</Tex> changes only while the columns before <Tex>{"j"}</Tex> are cleared, so by the time it is
          used to clear column <Tex>{"j"}</Tex> below it, it is already row <Tex>{"j"}</Tex> of <Tex>{"U"}</Tex>. Row{" "}
          <Tex>{"i"}</Tex> of <Tex>{"A"}</Tex> therefore becomes row <Tex>{"i"}</Tex> of <Tex>{"U"}</Tex> by subtracting{" "}
          <Tex>{"l_{ij}"}</Tex> times row <Tex>{"j"}</Tex> of <Tex>{"U"}</Tex> for each <Tex>{"j < i"}</Tex>:{" "}
          <Tex>{"u_i = a_i - \\sum_{j < i} l_{ij} u_j"}</Tex>, writing <Tex>{"a_i"}</Tex> and <Tex>{"u_i"}</Tex> for
          rows. Rearranged, <Tex>{"a_i = \\sum_{j < i} l_{ij} u_j + 1 \\cdot u_i = \\sum_{j} l_{ij} u_j"}</Tex>, as{" "}
          <Tex>{"l_{ii} = 1"}</Tex> and <Tex>{"l_{ij} = 0"}</Tex> for <Tex>{"j > i"}</Tex>. That is row <Tex>{"i"}</Tex>{" "}
          of <Tex>{"LU"}</Tex>, so every row of <Tex>{"A"}</Tex> is the same row of <Tex>{"LU"}</Tex>.
        </p>
      </Proof>
      <Example name="A three by three factorisation">
        <p>
          Elimination on <Tex>{"A"}</Tex> below takes 2 and 4 times row 1 from rows 2 and 3, then 3 times the new row 2
          from row 3. Those multipliers are <Tex>{"L"}</Tex>, and what is left is <Tex>{"U"}</Tex>:
        </p>
        <TexBlock>
          {
            "\\begin{pmatrix} 2 & 1 & 1 \\\\ 4 & 3 & 3 \\\\ 8 & 7 & 9 \\end{pmatrix} = \\begin{pmatrix} 1 & 0 & 0 \\\\ 2 & 1 & 0 \\\\ 4 & 3 & 1 \\end{pmatrix} \\begin{pmatrix} 2 & 1 & 1 \\\\ 0 & 1 & 1 \\\\ 0 & 0 & 2 \\end{pmatrix}."
          }
        </TexBlock>
      </Example>
      <Interactive name="L and U, a step at a time">
        <p className="text-body text-ink-secondary">
          Step through elimination on three matrices, and watch each multiplier land in L as U is worked down. The last
          step multiplies L by U and gets A back.
        </p>
        <LuSteps />
      </Interactive>
      <Slot id="lu-factor" />

      <Principle name="Solving with L and U">
        <p>
          <Tex>{"Ax = b"}</Tex> is <Tex>{"L(Ux) = b"}</Tex>. Write <Tex>{"y = Ux"}</Tex>, solve <Tex>{"Ly = b"}</Tex>{" "}
          from the top down, which needs no division as <Tex>{"L"}</Tex> has 1s on its diagonal, then solve{" "}
          <Tex>{"Ux = y"}</Tex> from the bottom up by back substitution. Each takes about <Tex>{"\\frac{n^2}{2}"}</Tex>{" "}
          multiplications. So factor once, at about <Tex>{"\\frac{n^3}{3}"}</Tex>, and every further right-hand side
          costs about <Tex>{"n^2"}</Tex>: for a thousand equations, a million instead of a third of a billion.
        </p>
      </Principle>
      <Principle name="The determinant from LU">
        <p>
          <Tex>{"\\det A = \\det L \\det U"}</Tex>, and a triangular matrix&rsquo;s determinant is the product of its
          diagonal, so <Tex>{"\\det L = 1"}</Tex> and <Tex>{"\\det A"}</Tex> is the product of the pivots on{" "}
          <Tex>{"U"}</Tex>&rsquo;s diagonal. Above, <Tex>{"\\det A = 2 \\cdot 1 \\cdot 2 = 4"}</Tex>.
        </p>
      </Principle>
      <Gap>
        <p>
          When a pivot place holds 0, <Tex>{"A"}</Tex> may have no <Tex>{"LU"}</Tex> at all, as{" "}
          <Tex>{"\\begin{pmatrix} 0 & 1 \\\\ 1 & 0 \\end{pmatrix}"}</Tex> has none. Swap the rows first and it works:{" "}
          <Tex>{"PA = LU"}</Tex>, where <Tex>{"P"}</Tex> is the identity with its rows in the order of the swaps, a{" "}
          <em>permutation matrix</em>. Numerical libraries always factor this way, swapping the largest entry into each
          pivot place.
        </p>
      </Gap>
      <TryIt id="lu-try-reuse">
        <p>
          Run it. L and U are found once; each right-hand side then takes two short loops, one down and one up, with no
          elimination at all.
        </p>
      </TryIt>
      <Check>
        <p>
          <Tex>{"A = LU"}</Tex>, where <Tex>{"L"}</Tex> is unit lower triangular and the diagonal of <Tex>{"U"}</Tex> is
          2, −1 and 3. Is <Tex>{"A"}</Tex> invertible?
        </p>
        <Answer>
          <p>
            Yes. Its determinant is the product of the pivots, <Tex>{"2 \\cdot (-1) \\cdot 3 = -6"}</Tex>, which is not
            0. Equally, every column has a pivot.
          </p>
        </Answer>
      </Check>
      <Slot id="lu-solve" />

      <h2 className="text-h4">The transpose</h2>
      <Definition term="Transpose">
        <p>
          The <em>transpose</em> <Tex>{"A^\\mathsf{T}"}</Tex> of an <Tex>{"m \\times n"}</Tex> matrix is the{" "}
          <Tex>{"n \\times m"}</Tex> matrix whose rows are the columns of <Tex>{"A"}</Tex>:{" "}
          <Tex>{"(A^\\mathsf{T})_{ij} = a_{ji}"}</Tex>. A vector is a column, so its transpose is a row, and the dot
          product is a row times a column: <Tex>{"x \\cdot y = x^\\mathsf{T} y"}</Tex>. In Python, <Code>zip(*a)</Code>{" "}
          gives the columns of a list of rows.
        </p>
      </Definition>
      <Theorem name="The transpose of a product">
        <p>
          Whenever <Tex>{"AB"}</Tex> is defined, <Tex>{"(AB)^\\mathsf{T} = B^\\mathsf{T} A^\\mathsf{T}"}</Tex>.
        </p>
      </Theorem>
      <Proof>
        <p>
          The entry in row <Tex>{"i"}</Tex> and column <Tex>{"j"}</Tex> of <Tex>{"(AB)^\\mathsf{T}"}</Tex> is entry{" "}
          <Tex>{"(j, i)"}</Tex> of <Tex>{"AB"}</Tex>, which is <Tex>{"\\sum_k a_{jk} b_{ki}"}</Tex>. The same entry of{" "}
          <Tex>{"B^\\mathsf{T} A^\\mathsf{T}"}</Tex> is{" "}
          <Tex>{"\\sum_k (B^\\mathsf{T})_{ik} (A^\\mathsf{T})_{kj} = \\sum_k b_{ki} a_{jk}"}</Tex>, the same sum. The
          sizes agree too: if <Tex>{"A"}</Tex> is <Tex>{"m \\times n"}</Tex> and <Tex>{"B"}</Tex> is{" "}
          <Tex>{"n \\times p"}</Tex>, both are <Tex>{"p \\times m"}</Tex>.
        </p>
      </Proof>
      <Principle name="Across a dot product">
        <p>
          A matrix moves across a dot product as its transpose:{" "}
          <Tex>{"(Ax) \\cdot y = (Ax)^\\mathsf{T} y = x^\\mathsf{T} A^\\mathsf{T} y = x \\cdot (A^\\mathsf{T} y)"}</Tex>
          . This is the step that runs a neural network backwards: if a layer sends <Tex>{"x"}</Tex> to{" "}
          <Tex>{"Ax"}</Tex>, the transpose sends how the loss depends on the output back to how it depends on the input.
        </p>
      </Principle>
      <Slot id="tr-rules" />

      <Definition term="Symmetric matrix">
        <p>
          A square matrix is <em>symmetric</em> when <Tex>{"A^\\mathsf{T} = A"}</Tex>: its entries mirror across the
          diagonal, <Tex>{"a_{ij} = a_{ji}"}</Tex>. Distances between cities, correlations between variables and the
          second derivatives of a function of many variables all make symmetric matrices.
        </p>
      </Definition>
      <Principle name="The matrix AᵀA">
        <p>
          For any matrix <Tex>{"A"}</Tex>, <Tex>{"A^\\mathsf{T} A"}</Tex> is square and symmetric, since{" "}
          <Tex>{"(A^\\mathsf{T} A)^\\mathsf{T} = A^\\mathsf{T} (A^\\mathsf{T})^\\mathsf{T} = A^\\mathsf{T} A"}</Tex>.
          Its entry <Tex>{"(i, j)"}</Tex> is column <Tex>{"i"}</Tex> of <Tex>{"A"}</Tex> dotted with column{" "}
          <Tex>{"j"}</Tex>, so its diagonal holds the squared lengths of the columns, none of them negative. And the
          determinant ignores the transpose: <Tex>{"\\det A^\\mathsf{T} = \\det A"}</Tex>, as <Tex>{"ad - bc"}</Tex>{" "}
          already shows for 2 by 2.
        </p>
      </Principle>
      <Example name="A small AᵀA">
        <p>
          For <Tex>{"A = \\begin{pmatrix} 1 & 2 \\\\ 0 & 1 \\\\ 1 & 0 \\end{pmatrix}"}</Tex>, the columns are{" "}
          <Tex>{"(1, 0, 1)"}</Tex> and <Tex>{"(2, 1, 0)"}</Tex>, so{" "}
          <Tex>{"A^\\mathsf{T} A = \\begin{pmatrix} 2 & 2 \\\\ 2 & 5 \\end{pmatrix}"}</Tex>: squared lengths 2 and 5 on
          the diagonal, and their dot product, 2, either side of it.
        </p>
      </Example>
      <Check>
        <p>
          <Tex>{"x = (1, 2)"}</Tex> and <Tex>{"y = (3, -1)"}</Tex>, as columns. What is <Tex>{"x^\\mathsf{T} y"}</Tex>,
          and what shape is <Tex>{"x y^\\mathsf{T}"}</Tex>?
        </p>
        <Answer>
          <p>
            <Tex>{"x^\\mathsf{T} y"}</Tex> is a row times a column, a single number: <Tex>{"3 - 2 = 1"}</Tex>, the dot
            product. <Tex>{"x y^\\mathsf{T}"}</Tex> is a column times a row, a 2 by 2 matrix,{" "}
            <Tex>{"\\begin{pmatrix} 3 & -1 \\\\ 6 & -2 \\end{pmatrix}"}</Tex>, every one of whose rows is a multiple of{" "}
            <Tex>{"y^\\mathsf{T}"}</Tex>.
          </p>
        </Answer>
      </Check>
      <Slot id="tr-symmetric" />

      <h2 className="text-h4">Prove it</h2>
      <Slot id="tr-prove" />

      <Next>
        <p>
          <strong className="font-medium">Least squares.</strong> When <Tex>{"Ax = b"}</Tex> has no solution, as when a
          line must pass near a hundred points, the best <Tex>{"x"}</Tex> solves{" "}
          <Tex>{"A^\\mathsf{T} A x = A^\\mathsf{T} b"}</Tex>, a square symmetric system, found by projection, which
          Linear algebra II builds.
        </p>
        <p>
          <strong className="font-medium">Spaces, rank and eigenvalues.</strong> Linear algebra II asks which vectors a
          matrix can reach and which it sends to 0, and for which directions it only stretches; symmetric matrices turn
          out to have the best behaved answers, which is why principal component analysis works.
        </p>
        <p>
          <strong className="font-medium">The mini-capstone.</strong> Linear algebra I ends in written proofs that use
          the whole module: vectors and the dot product, products of matrices, elimination, and inverses with
          determinants.
        </p>
      </Next>
    </>
  );
}

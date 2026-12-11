import {
  Answer,
  Check,
  Definition,
  Example,
  Interactive,
  Next,
  Principle,
  Proof,
  Theorem,
} from "@/components/lesson/blocks";
import { Code } from "@/components/lesson/code-block";
import { NextLesson } from "@/components/lesson/next-lesson";
import { Slot } from "@/components/lesson/slot";
import { Tex, TexBlock } from "@/components/maths/tex";
import { TransposeView } from "@/components/viz/lazy";

/** Linear algebra I, lesson 9: the transpose and symmetric matrices. */
export default function Body() {
  return (
    <>
      <p>
        Turn a matrix over its diagonal, so that its rows become its columns, and you get its transpose. It looks like
        bookkeeping, but it is the operation that moves a matrix from one side of a dot product to the other, which is
        how a neural network sends its error backwards, and it makes the symmetric matrices that statistics and
        optimisation are built on.
      </p>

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
      <Principle name="The simple rules">
        <p>
          Turning over twice gives the matrix back, <Tex>{"(A^\\mathsf{T})^\\mathsf{T} = A"}</Tex>, and the transpose
          respects sums and multiples: <Tex>{"(A + B)^\\mathsf{T} = A^\\mathsf{T} + B^\\mathsf{T}"}</Tex> and{" "}
          <Tex>{"(cA)^\\mathsf{T} = cA^\\mathsf{T}"}</Tex>, each because the two sides agree entry by entry.
        </p>
      </Principle>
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
          <Tex>{"n \\times p"}</Tex>, both are <Tex>{"p \\times m"}</Tex>. ∎
        </p>
      </Proof>
      <Principle name="Across a dot product">
        <p>
          A matrix moves across a dot product as its transpose:{" "}
          <Tex>{"(Ax) \\cdot y = (Ax)^\\mathsf{T} y = x^\\mathsf{T} A^\\mathsf{T} y = x \\cdot (A^\\mathsf{T} y)"}</Tex>
          . This is the step that runs a neural network backwards: if a layer sends <Tex>{"x"}</Tex> to{" "}
          <Tex>{"Ax"}</Tex>, the transpose sends how the loss depends on the output back to how it depends on the input.
          The transpose of an inverse is the inverse of the transpose,{" "}
          <Tex>{"(A^{-1})^\\mathsf{T} = (A^\\mathsf{T})^{-1}"}</Tex>, which follows from the rule for products in two
          lines.
        </p>
      </Principle>
      <Theorem name="A permutation is undone by its transpose">
        <p>
          For a permutation matrix <Tex>{"P"}</Tex>, <Tex>{"P^{-1} = P^\\mathsf{T}"}</Tex>.
        </p>
      </Theorem>
      <Proof>
        <p>
          Entry <Tex>{"(i, j)"}</Tex> of <Tex>{"P^\\mathsf{T}P"}</Tex> is column <Tex>{"i"}</Tex> of <Tex>{"P"}</Tex>{" "}
          dotted with column <Tex>{"j"}</Tex>. Each column holds a single 1, and since each row holds only one 1, two
          different columns have their 1s in different rows. So the dot product is 1 when <Tex>{"i = j"}</Tex> and 0
          otherwise, and <Tex>{"P^\\mathsf{T}P = I"}</Tex>. The same argument on rows gives{" "}
          <Tex>{"PP^\\mathsf{T} = I"}</Tex>. ∎
        </p>
      </Proof>
      <Principle name="Solving with the transpose">
        <p>
          From <Tex>{"A = LU"}</Tex> comes <Tex>{"A^\\mathsf{T} = U^\\mathsf{T}L^\\mathsf{T}"}</Tex>, where{" "}
          <Tex>{"U^\\mathsf{T}"}</Tex> is lower triangular and <Tex>{"L^\\mathsf{T}"}</Tex> is unit upper triangular. So
          to solve <Tex>{"A^\\mathsf{T}x = b"}</Tex>, solve <Tex>{"U^\\mathsf{T}z = b"}</Tex> from the top down and then{" "}
          <Tex>{"L^\\mathsf{T}x = z"}</Tex> from the bottom up: one factorisation serves both <Tex>{"A"}</Tex> and its
          transpose, as training a network needs.
        </p>
      </Principle>
      <Interactive name="Rows into columns">
        <p className="text-body text-ink-secondary">
          Pick a matrix and an entry of it, and see the same number in the mirrored place of the transpose. Below them
          is <Tex>{"A^\\mathsf{T}A"}</Tex>, which comes out symmetric whatever <Tex>{"A"}</Tex> is.
        </p>
        <TransposeView />
      </Interactive>
      <Check>
        <p>
          <Tex>{"A"}</Tex>, <Tex>{"B"}</Tex> and <Tex>{"C"}</Tex> are square matrices of one size. Write{" "}
          <Tex>{"(ABC)^\\mathsf{T}"}</Tex> in terms of their transposes.
        </p>
        <Answer>
          <p>
            <Tex>{"C^\\mathsf{T}B^\\mathsf{T}A^\\mathsf{T}"}</Tex>. Apply the rule twice:{" "}
            <Tex>{"((AB)C)^\\mathsf{T} = C^\\mathsf{T}(AB)^\\mathsf{T} = C^\\mathsf{T}B^\\mathsf{T}A^\\mathsf{T}"}</Tex>
            . The order reverses, as it does for inverses.
          </p>
        </Answer>
      </Check>
      <Slot id="tr-rules" />

      <h2 className="text-h4">Symmetric matrices</h2>
      <Definition term="Symmetric matrix">
        <p>
          A square matrix is <em>symmetric</em> when <Tex>{"A^\\mathsf{T} = A"}</Tex>: its entries mirror across the
          diagonal, <Tex>{"a_{ij} = a_{ji}"}</Tex>. Distances between cities, correlations between variables and the
          second derivatives of a function of many variables all make symmetric matrices. For a symmetric{" "}
          <Tex>{"S"}</Tex>, the rule above reads <Tex>{"(Sx) \\cdot y = x \\cdot (Sy)"}</Tex>.
        </p>
      </Definition>
      <Principle name="The matrix AᵀA">
        <p>
          For any matrix <Tex>{"A"}</Tex>, <Tex>{"A^\\mathsf{T} A"}</Tex> is square and symmetric, since{" "}
          <Tex>{"(A^\\mathsf{T} A)^\\mathsf{T} = A^\\mathsf{T} (A^\\mathsf{T})^\\mathsf{T} = A^\\mathsf{T} A"}</Tex>,
          and so is <Tex>{"AA^\\mathsf{T}"}</Tex>. Entry <Tex>{"(i, j)"}</Tex> of <Tex>{"A^\\mathsf{T}A"}</Tex> is
          column <Tex>{"i"}</Tex> of <Tex>{"A"}</Tex> dotted with column <Tex>{"j"}</Tex>, so its diagonal holds the
          squared lengths of the columns, none of them negative, and by Cauchy–Schwarz each entry off the diagonal is at
          most the square root of the two diagonal entries in its row and column, in size.
        </p>
      </Principle>
      <Example name="A small AᵀA">
        <p>
          For <Tex>{"A = \\begin{pmatrix} 1 & 2 \\\\ 0 & 1 \\\\ 1 & 0 \\end{pmatrix}"}</Tex>, the columns are{" "}
          <Tex>{"(1, 0, 1)"}</Tex> and <Tex>{"(2, 1, 0)"}</Tex>, so{" "}
          <Tex>{"A^\\mathsf{T} A = \\begin{pmatrix} 2 & 2 \\\\ 2 & 5 \\end{pmatrix}"}</Tex>: squared lengths 2 and 5 on
          the diagonal, and their dot product, 2, either side of it, no more than <Tex>{"\\sqrt{2 \\cdot 5}"}</Tex>.
        </p>
      </Example>
      <Principle name="Never negative">
        <p>
          For every vector <Tex>{"x"}</Tex>,{" "}
          <Tex>{"x \\cdot (A^\\mathsf{T}Ax) = (Ax) \\cdot (Ax) = |Ax|^2 \\ge 0"}</Tex>, with 0 only when{" "}
          <Tex>{"Ax = 0"}</Tex>. That is why least squares, which minimises a sum of squares, always leads to a
          symmetric matrix of this kind.
        </p>
      </Principle>
      <Example name="Row times column, column times row">
        <p>
          For a column <Tex>{"x"}</Tex>, <Tex>{"x^\\mathsf{T}x"}</Tex> is a single number, its squared length, while{" "}
          <Tex>{"xx^\\mathsf{T}"}</Tex> is a symmetric matrix, entry <Tex>{"(i, j)"}</Tex> being <Tex>{"x_i x_j"}</Tex>:
        </p>
        <TexBlock>
          {
            "x = \\begin{pmatrix} 1 \\\\ 2 \\end{pmatrix}: \\quad x^\\mathsf{T}x = 5, \\qquad xx^\\mathsf{T} = \\begin{pmatrix} 1 & 2 \\\\ 2 & 4 \\end{pmatrix}"
          }
        </TexBlock>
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
            <Tex>{"y^\\mathsf{T}"}</Tex>. Unlike <Tex>{"xx^\\mathsf{T}"}</Tex>, it is not symmetric.
          </p>
        </Answer>
      </Check>
      <Slot id="tr-symmetric" />

      <h2 className="text-h4">Prove it</h2>
      <Slot id="tr-prove" />

      <Next>
        <NextLesson id="la-determinants">
          One number for a square matrix: the signed area or volume its columns span, the product of its pivots, and 0
          exactly when the matrix is singular. The transpose leaves it unchanged.
        </NextLesson>
        <p>
          <strong className="font-medium">Least squares.</strong> When <Tex>{"Ax = b"}</Tex> has no solution, as when a
          line must pass near a hundred points, the best <Tex>{"x"}</Tex> solves{" "}
          <Tex>{"A^\\mathsf{T} A x = A^\\mathsf{T} b"}</Tex>, a square symmetric system, found by projection, which
          Linear algebra II builds.
        </p>
        <p>
          <strong className="font-medium">Spaces, rank and eigenvalues.</strong> Linear algebra II asks which vectors a
          matrix can reach and which it sends to 0, and for which directions it only stretches. Symmetric matrices turn
          out to have the best behaved answers, which is why principal component analysis works.
        </p>
      </Next>
    </>
  );
}

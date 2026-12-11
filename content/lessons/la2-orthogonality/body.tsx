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
import { RowNullSplit } from "@/components/viz/lazy";

/** Linear algebra II, lesson 6: orthogonal subspaces and orthogonal complements. */
export default function Body() {
  return (
    <>
      <p>
        The four fundamental subspaces came in pairs: the row space and the null space in <Tex>{"\\mathbb{R}^n"}</Tex>,
        of dimensions <Tex>{"r"}</Tex> and <Tex>{"n - r"}</Tex>, and the column space and the left null space in{" "}
        <Tex>{"\\mathbb{R}^m"}</Tex>, of dimensions <Tex>{"r"}</Tex> and <Tex>{"m - r"}</Tex>. The dimensions add up
        exactly, and that is no accident. Each pair meets at right angles, and between them they fill their space.
      </p>

      <h2 className="text-h4">Orthogonal subspaces</h2>
      <Definition term="Orthogonal subspaces">
        <p>
          Subspaces <Tex>{"V"}</Tex> and <Tex>{"W"}</Tex> of <Tex>{"\\mathbb{R}^n"}</Tex> are <em>orthogonal</em> when{" "}
          <Tex>{"v^\\mathsf{T}w = 0"}</Tex> for every <Tex>{"v"}</Tex> in <Tex>{"V"}</Tex> and every{" "}
          <Tex>{"w"}</Tex> in <Tex>{"W"}</Tex>. Checking a basis of each is enough: the dot product keeps sums and
          multiples, so if every basis vector of one is perpendicular to every basis vector of the other, so is every
          combination.
        </p>
      </Definition>
      <Theorem name="The row space is perpendicular to the null space">
        <p>
          For any matrix <Tex>{"A"}</Tex>, the null space <Tex>{"N(A)"}</Tex> is orthogonal to the row space{" "}
          <Tex>{"C(A^\\mathsf{T})"}</Tex>, and the left null space <Tex>{"N(A^\\mathsf{T})"}</Tex> is orthogonal to the
          column space <Tex>{"C(A)"}</Tex>.
        </p>
      </Theorem>
      <Proof>
        <p>
          <Tex>{"Ax = 0"}</Tex> says, row by row, that each row of <Tex>{"A"}</Tex> has dot product 0 with{" "}
          <Tex>{"x"}</Tex>. So <Tex>{"x"}</Tex> is perpendicular to every row, and so to every combination of rows,
          which is every vector of the row space. The same argument for <Tex>{"A^\\mathsf{T}y = 0"}</Tex>, whose rows
          are the columns of <Tex>{"A"}</Tex>, gives the second pair. ∎
        </p>
      </Proof>
      <Example name="A 2 by 3 matrix">
        <p>
          <Tex>{"A = \\begin{pmatrix} 1 & 1 & 1 \\\\ 1 & 2 & 3 \\end{pmatrix}"}</Tex> has rank 2, so its null space is
          a line in <Tex>{"\\mathbb{R}^3"}</Tex>, through the special solution <Tex>{"(1, -2, 1)"}</Tex>. Its dot
          products with the rows are <Tex>{"1 - 2 + 1 = 0"}</Tex> and <Tex>{"1 - 4 + 3 = 0"}</Tex>: the line stands
          straight up from the plane of the rows.
        </p>
      </Example>
      <Gap>
        <p>
          Orthogonal subspaces meet only at 0, since a vector in both is perpendicular to itself and has length 0. So
          two planes through 0 in <Tex>{"\\mathbb{R}^3"}</Tex> are never orthogonal, although a wall and the floor look
          perpendicular: the line where they meet lies in both.
        </p>
      </Gap>
      <Check>
        <p>
          Does the line through <Tex>{"(1, 1, 1)"}</Tex> meet the plane spanned by <Tex>{"(1, -1, 0)"}</Tex> and{" "}
          <Tex>{"(1, 1, -2)"}</Tex> at right angles?
        </p>
        <Answer>
          <p>
            Yes. <Tex>{"(1, 1, 1)"}</Tex> has dot product <Tex>{"1 - 1 + 0 = 0"}</Tex> with the first spanning vector
            and <Tex>{"1 + 1 - 2 = 0"}</Tex> with the second, and checking a basis of each is enough.
          </p>
        </Answer>
      </Check>
      <Slot id="or-orthogonal" />

      <h2 className="text-h4">Orthogonal complements</h2>
      <Definition term="Orthogonal complement">
        <p>
          The <em>orthogonal complement</em> <Tex>{"V^\\perp"}</Tex> of a subspace <Tex>{"V"}</Tex> of{" "}
          <Tex>{"\\mathbb{R}^n"}</Tex> is every vector perpendicular to all of <Tex>{"V"}</Tex>. It is a subspace, and
          it is the largest subspace orthogonal to <Tex>{"V"}</Tex>: any subspace orthogonal to <Tex>{"V"}</Tex> lies
          inside it.
        </p>
      </Definition>
      <Theorem name="Complements and their dimensions">
        <p>
          <Tex>{"N(A) = C(A^\\mathsf{T})^\\perp"}</Tex> and <Tex>{"N(A^\\mathsf{T}) = C(A)^\\perp"}</Tex>. For every
          subspace <Tex>{"V"}</Tex> of <Tex>{"\\mathbb{R}^n"}</Tex>, <Tex>{"\\dim V + \\dim V^\\perp = n"}</Tex>, and{" "}
          <Tex>{"(V^\\perp)^\\perp = V"}</Tex>.
        </p>
      </Theorem>
      <Proof>
        <p>
          A vector is perpendicular to the whole row space exactly when it is perpendicular to each row, exactly when
          it solves <Tex>{"Ax = 0"}</Tex>; so <Tex>{"N(A)"}</Tex> is <Tex>{"C(A^\\mathsf{T})^\\perp"}</Tex>, and the
          same with <Tex>{"A^\\mathsf{T}"}</Tex> for the other pair. For any <Tex>{"V"}</Tex>, put a basis of it in the
          rows of a matrix <Tex>{"A"}</Tex>: then <Tex>{"V"}</Tex> is the row space, of dimension <Tex>{"r"}</Tex>, and{" "}
          <Tex>{"V^\\perp"}</Tex> is the null space, of dimension <Tex>{"n - r"}</Tex> by rank–nullity. Finally{" "}
          <Tex>{"V"}</Tex> lies inside <Tex>{"(V^\\perp)^\\perp"}</Tex>, and both have dimension{" "}
          <Tex>{"n - (n - r) = r"}</Tex>, so they are equal. ∎
        </p>
      </Proof>
      <Principle name="Splitting a vector">
        <p>
          Every <Tex>{"x"}</Tex> in <Tex>{"\\mathbb{R}^n"}</Tex> is <Tex>{"x_r + x_n"}</Tex>, with{" "}
          <Tex>{"x_r"}</Tex> in the row space and <Tex>{"x_n"}</Tex> in the null space, in exactly one way: a basis of
          each together makes <Tex>{"r + (n - r) = n"}</Tex> vectors, independent because the two spaces share only 0,
          so a basis of <Tex>{"\\mathbb{R}^n"}</Tex>. Then <Tex>{"Ax = Ax_r"}</Tex>, since <Tex>{"Ax_n = 0"}</Tex>: a
          matrix sees only the row space part. On the row space it loses nothing, since two row space vectors with the
          same image differ by a vector in both spaces, which is 0. So <Tex>{"A"}</Tex> maps its row space one to one
          onto its column space.
        </p>
      </Principle>
      <Example name="A split in three dimensions">
        <p>
          <Tex>{"A = \\begin{pmatrix} 1 & 1 & 1 \\end{pmatrix}"}</Tex> has the line through <Tex>{"(1, 1, 1)"}</Tex>{" "}
          as its row space and the plane <Tex>{"x_1 + x_2 + x_3 = 0"}</Tex> as its null space. To split{" "}
          <Tex>{"x = (3, 0, 0)"}</Tex>, project it onto the line:
        </p>
        <TexBlock>
          {
            "x_r = \\frac{(1,1,1) \\cdot (3,0,0)}{(1,1,1) \\cdot (1,1,1)}(1, 1, 1) = (1, 1, 1), \\qquad x_n = x - x_r = (2, -1, -1)."
          }
        </TexBlock>
        <p>
          <Tex>{"x_n"}</Tex> has entries adding to 0, so it is in the null space, and <Tex>{"Ax = Ax_r = 3"}</Tex>.
        </p>
      </Example>
      <Interactive name="Row and null split">
        <p className="text-body text-ink-secondary">
          A matrix of rank 1 has a row space line and a null space line at right angles. Pick a vector and see it split
          into a part on each, and see that the matrix sends the null space part to 0.
        </p>
        <RowNullSplit />
      </Interactive>
      <Gap>
        <p>
          The split uses the complement, not just any second subspace that fills the dimensions. The line through{" "}
          <Tex>{"(1, 0)"}</Tex> and the line through <Tex>{"(1, 1)"}</Tex> also fill the plane, but a part along the
          second is not perpendicular to the first, and the matrix does not ignore it.
        </p>
      </Gap>
      <Check>
        <p>
          <Tex>{"V"}</Tex> is the subspace of <Tex>{"\\mathbb{R}^4"}</Tex> spanned by <Tex>{"(1, 0, 1, 0)"}</Tex> and{" "}
          <Tex>{"(0, 1, 0, 1)"}</Tex>. Find a basis of <Tex>{"V^\\perp"}</Tex>.
        </p>
        <Answer>
          <p>
            <Tex>{"V^\\perp"}</Tex> is the null space of the matrix with these rows, of dimension{" "}
            <Tex>{"4 - 2 = 2"}</Tex>. Its special solutions are <Tex>{"(-1, 0, 1, 0)"}</Tex> and{" "}
            <Tex>{"(0, -1, 0, 1)"}</Tex>, each perpendicular to both rows.
          </p>
        </Answer>
      </Check>
      <Slot id="or-complement" />

      <h2 className="text-h4">Prove it</h2>
      <Slot id="or-prove" />

      <Next>
        <NextLesson id="la2-least-squares">
          Projection onto any subspace with one matrix, <Tex>{"P = A(A^\\mathsf{T}A)^{-1}A^\\mathsf{T}"}</Tex>, and
          least squares: the best answer to <Tex>{"Ax = b"}</Tex> when there is none, found by making the error
          perpendicular to the column space.
        </NextLesson>
        <p>
          <strong className="font-medium">When Ax = b can be solved.</strong> <Tex>{"b"}</Tex> is in the column space
          exactly when it is perpendicular to the whole left null space: a test with one dot product for each{" "}
          <Tex>{"y"}</Tex> in a basis of <Tex>{"N(A^\\mathsf{T})"}</Tex>.
        </p>
        <p>
          <strong className="font-medium">Erasing a direction.</strong> One way to remove a concept from a model&rsquo;s
          representations is to find the direction that encodes it and replace every vector by its part in the
          orthogonal complement, so that no linear read-out can recover it.
        </p>
      </Next>
    </>
  );
}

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
import { FourSubspaces } from "@/components/viz/lazy";

/** Linear algebra II, lesson 3: the four fundamental subspaces. */
export default function Body() {
  return (
    <>
      <p>
        Independence, bases and dimension gave the words to measure a space. Now every matrix gets measured. An{" "}
        <Tex>{"m \\times n"}</Tex> matrix <Tex>{"A"}</Tex> has four subspaces attached to it, two in{" "}
        <Tex>{"\\mathbb{R}^m"}</Tex> and two in <Tex>{"\\mathbb{R}^n"}</Tex>, and together they say exactly which systems{" "}
        <Tex>{"Ax = b"}</Tex> can be solved and how many solutions each has.
      </p>

      <h2 className="text-h4">The column space and the null space</h2>
      <Definition term="Column space">
        <p>
          The <em>column space</em> <Tex>{"C(A)"}</Tex> is the span of the columns of <Tex>{"A"}</Tex>: every{" "}
          <Tex>{"Ax"}</Tex>, a subspace of <Tex>{"\\mathbb{R}^m"}</Tex>. So <Tex>{"Ax = b"}</Tex> has a solution
          exactly when <Tex>{"b"}</Tex> is in <Tex>{"C(A)"}</Tex>.
        </p>
      </Definition>
      <Definition term="Null space">
        <p>
          The <em>null space</em> <Tex>{"N(A)"}</Tex> is every solution of <Tex>{"Ax = 0"}</Tex>, a subspace of{" "}
          <Tex>{"\\mathbb{R}^n"}</Tex>. If <Tex>{"Ax = b"}</Tex> has a solution, it has only one exactly when{" "}
          <Tex>{"N(A) = \\{0\\}"}</Tex>, since two solutions differ by a vector of the null space.
        </p>
      </Definition>
      <Principle name="A basis for each">
        <p>
          Eliminate <Tex>{"A"}</Tex> to an echelon form <Tex>{"U"}</Tex>. The columns of <Tex>{"A"}</Tex> where{" "}
          <Tex>{"U"}</Tex> has pivots are a basis of <Tex>{"C(A)"}</Tex>. Each column without a pivot gives a free
          variable, and a <em>special solution</em> of <Tex>{"Ax = 0"}</Tex>: set that free variable to 1 and the other
          free variables to 0, then solve <Tex>{"Ux = 0"}</Tex> by back substitution. The special solutions are a basis
          of <Tex>{"N(A)"}</Tex>: each has a 1 where the others have a 0, so they are independent, and any solution is
          the combination of them with its own free variables as weights.
        </p>
      </Principle>
      <Example name="A 3 by 4 matrix">
        <p>
          Elimination takes multiples of row 1 from rows 2 and 3, then row 2 from row 3, and finds pivots in columns 1
          and 3:
        </p>
        <TexBlock>
          {
            "A = \\begin{pmatrix} 1 & 2 & 0 & 1 \\\\ 2 & 4 & 1 & 4 \\\\ 3 & 6 & 1 & 5 \\end{pmatrix} \\;\\to\\; U = \\begin{pmatrix} 1 & 2 & 0 & 1 \\\\ 0 & 0 & 1 & 2 \\\\ 0 & 0 & 0 & 0 \\end{pmatrix}"
          }
        </TexBlock>
        <p>
          So <Tex>{"(1, 2, 3)"}</Tex> and <Tex>{"(0, 1, 1)"}</Tex>, columns 1 and 3 of <Tex>{"A"}</Tex>, are a basis
          of <Tex>{"C(A)"}</Tex>. The free variables are <Tex>{"x_2"}</Tex> and <Tex>{"x_4"}</Tex>, and the special
          solutions are <Tex>{"(-2, 1, 0, 0)"}</Tex> and <Tex>{"(-1, 0, -2, 1)"}</Tex>.
        </p>
      </Example>
      <Gap>
        <p>
          Elimination changes the column space: <Tex>{"U"}</Tex> above has every third entry 0, and{" "}
          <Tex>{"A"}</Tex>&rsquo;s columns do not. Take the pivot columns of <Tex>{"A"}</Tex> itself, never of{" "}
          <Tex>{"U"}</Tex>. The null space does not change, since <Tex>{"Ax = 0"}</Tex> and <Tex>{"Ux = 0"}</Tex> have
          the same solutions.
        </p>
      </Gap>
      <Check>
        <p>
          For <Tex>{"A = \\begin{pmatrix} 1 & -1 & 2 \\end{pmatrix}"}</Tex>, a <Tex>{"1 \\times 3"}</Tex> matrix, write
          down a basis of <Tex>{"N(A)"}</Tex>.
        </p>
        <Answer>
          <p>
            The pivot is in column 1, so <Tex>{"x_2"}</Tex> and <Tex>{"x_3"}</Tex> are free. Setting them to 1 and 0
            gives <Tex>{"x_1 = 1"}</Tex>, and to 0 and 1 gives <Tex>{"x_1 = -2"}</Tex>: the basis is{" "}
            <Tex>{"(1, 1, 0)"}</Tex> and <Tex>{"(-2, 0, 1)"}</Tex>, a plane in <Tex>{"\\mathbb{R}^3"}</Tex>.
          </p>
        </Answer>
      </Check>
      <Slot id="fs-spaces" />

      <h2 className="text-h4">Rank</h2>
      <Definition term="Rank">
        <p>
          The <em>rank</em> <Tex>{"r"}</Tex> of a matrix is the number of pivots elimination finds. It is the dimension
          of the column space, since the pivot columns are a basis of it.
        </p>
      </Definition>
      <Theorem name="Row rank equals column rank">
        <p>
          The <em>row space</em> <Tex>{"C(A^\\mathsf{T})"}</Tex>, the span of the rows of <Tex>{"A"}</Tex>, has
          dimension <Tex>{"r"}</Tex> too: as many independent rows as independent columns.
        </p>
      </Theorem>
      <Proof>
        <p>
          A row operation replaces a row by itself minus a multiple of another, or exchanges two rows. Either way each
          new row is a combination of the old ones, and the step can be undone, so the rows span the same space before
          and after: <Tex>{"A"}</Tex> and <Tex>{"U"}</Tex> have the same row space. The nonzero rows of{" "}
          <Tex>{"U"}</Tex> span it, and they are independent: in a combination of them that gives 0, the first
          row&rsquo;s weight is 0, since only that row has an entry in the first pivot column, then the second&rsquo;s
          likewise, and so on. So the row space has a basis of <Tex>{"r"}</Tex> rows.
        </p>
      </Proof>
      <Principle name="Full rank">
        <p>
          Always <Tex>{"r \\le m"}</Tex> and <Tex>{"r \\le n"}</Tex>. Full column rank, <Tex>{"r = n"}</Tex>, means
          independent columns and <Tex>{"N(A) = \\{0\\}"}</Tex>: at most one solution. Full row rank,{" "}
          <Tex>{"r = m"}</Tex>, means <Tex>{"C(A) = \\mathbb{R}^m"}</Tex>: a solution for every <Tex>{"b"}</Tex>. A
          square matrix with both is invertible.
        </p>
      </Principle>
      <Example name="Rank one">
        <p>
          A column times a row, <Tex>{"uv^\\mathsf{T}"}</Tex> with neither 0, has rank 1: every column is a multiple of{" "}
          <Tex>{"u"}</Tex> and every row a multiple of <Tex>{"v^\\mathsf{T}"}</Tex>. Every matrix of rank{" "}
          <Tex>{"r"}</Tex> is a sum of <Tex>{"r"}</Tex> such pieces, which is where the singular value decomposition
          will start.
        </p>
      </Example>
      <Check>
        <p>
          What is the rank of the <Tex>{"3 \\times 3"}</Tex> matrix whose rows are <Tex>{"(1, 1, 1)"}</Tex>,{" "}
          <Tex>{"(1, 2, 3)"}</Tex> and <Tex>{"(2, 3, 4)"}</Tex>?
        </p>
        <Answer>
          <p>
            2: the third row is the sum of the first two, and the first two are independent. So the row space is a plane,
            and so, by the theorem, is the column space.
          </p>
        </Answer>
      </Check>
      <Slot id="fs-rank" />

      <h2 className="text-h4">Rank–nullity and the four subspaces</h2>
      <Theorem name="Rank–nullity">
        <p>
          For an <Tex>{"m \\times n"}</Tex> matrix of rank <Tex>{"r"}</Tex>,{" "}
          <Tex>{"\\dim C(A) + \\dim N(A) = n"}</Tex>: the null space has dimension <Tex>{"n - r"}</Tex>.
        </p>
      </Theorem>
      <Proof>
        <p>
          Each of the <Tex>{"n"}</Tex> columns either has a pivot or gives a free variable. The{" "}
          <Tex>{"r"}</Tex> pivot columns are a basis of <Tex>{"C(A)"}</Tex>, and the <Tex>{"n - r"}</Tex> special
          solutions, one for each free variable, are a basis of <Tex>{"N(A)"}</Tex>.
        </p>
      </Proof>
      <Principle name="The four subspaces">
        <p>
          Apply the same to <Tex>{"A^\\mathsf{T}"}</Tex>, which is <Tex>{"n \\times m"}</Tex> with the same rank. Its
          null space, the <em>left null space</em> <Tex>{"N(A^\\mathsf{T})"}</Tex>, holds the <Tex>{"y"}</Tex> with{" "}
          <Tex>{"A^\\mathsf{T}y = 0"}</Tex>, equally <Tex>{"y^\\mathsf{T}A = 0"}</Tex>: the combinations of the rows
          that give the zero row. So:
        </p>
        <TexBlock>
          {
            "\\begin{aligned} &C(A^\\mathsf{T}) \\subseteq \\mathbb{R}^n: \\dim r, && N(A) \\subseteq \\mathbb{R}^n: \\dim n - r, \\\\ &C(A) \\subseteq \\mathbb{R}^m: \\dim r, && N(A^\\mathsf{T}) \\subseteq \\mathbb{R}^m: \\dim m - r. \\end{aligned}"
          }
        </TexBlock>
      </Principle>
      <Interactive name="Four subspaces">
        <p className="text-body text-ink-secondary">
          Pick a matrix and one of its four subspaces, and read a basis for it from the reduced form, with its
          dimension. The two pairs always add up to the number of columns and the number of rows.
        </p>
        <FourSubspaces />
      </Interactive>
      <Check>
        <p>
          The null space of a <Tex>{"3 \\times 5"}</Tex> matrix is 3-dimensional. What are the dimensions of its other
          three subspaces?
        </p>
        <Answer>
          <p>
            <Tex>{"n - r = 3"}</Tex> with <Tex>{"n = 5"}</Tex> gives <Tex>{"r = 2"}</Tex>. So the column space and the
            row space have dimension 2, and the left null space has dimension <Tex>{"m - r = 1"}</Tex>.
          </p>
        </Answer>
      </Check>
      <Slot id="fs-nullity" />

      <h2 className="text-h4">Prove it</h2>
      <Slot id="fs-prove" />

      <Next>
        <NextLesson id="la2-complete-solution">
          Elimination taken all the way to the reduced row echelon form, which reads off the special solutions at a
          glance, and every solution of <Tex>{"Ax = b"}</Tex> as one particular solution plus the null space.
        </NextLesson>
        <p>
          <strong className="font-medium">Right angles.</strong> The row space and the null space sit at right angles in{" "}
          <Tex>{"\\mathbb{R}^n"}</Tex>, and so do the column space and the left null space in{" "}
          <Tex>{"\\mathbb{R}^m"}</Tex>. That fact is what makes least squares work.
        </p>
        <p>
          <strong className="font-medium">Rank in practice.</strong> A weight matrix of low rank is cheap to store and
          to multiply by, which is why fine-tuning methods add a product of two thin matrices to a model&rsquo;s weights
          rather than changing all of them.
        </p>
      </Next>
    </>
  );
}

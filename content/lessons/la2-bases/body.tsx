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
import { IndependenceCheck } from "@/components/viz/lazy";

/** Linear algebra II, lesson 2: independence, bases and dimension. */
export default function Body() {
  return (
    <>
      <p>
        Vector spaces and subspaces showed that every span is a subspace. This lesson asks the reverse: given a
        subspace, how few vectors span it? The answer is a basis, and the number of vectors in it, the dimension, is
        the first thing to know about any space, from a plane in three dimensions to the space of a network&rsquo;s
        weights.
      </p>

      <h2 className="text-h4">Independence</h2>
      <Definition term="Linear independence">
        <p>
          Vectors <Tex>{"v_1, \\dots, v_k"}</Tex> are <em>independent</em> when the only combination that gives 0 is
          the one with every weight 0:
        </p>
        <TexBlock>{"c_1v_1 + c_2v_2 + \\dots + c_kv_k = 0 \\quad \\text{only when} \\quad c_1 = c_2 = \\dots = c_k = 0."}</TexBlock>
        <p>
          Otherwise they are <em>dependent</em>, and a combination with some weight not 0 that gives 0 is a{" "}
          <em>relation</em> among them.
        </p>
      </Definition>
      <Theorem name="Dependent means one is a combination of the others">
        <p>Vectors are dependent exactly when one of them is a combination of the rest.</p>
      </Theorem>
      <Proof>
        <p>
          If <Tex>{"c_1v_1 + \\dots + c_kv_k = 0"}</Tex> with <Tex>{"c_j \\ne 0"}</Tex>, divide by{" "}
          <Tex>{"c_j"}</Tex> and move the other terms across: <Tex>{"v_j"}</Tex> is minus the sum of{" "}
          <Tex>{"(c_i/c_j)v_i"}</Tex> over <Tex>{"i \\ne j"}</Tex>. Conversely, if <Tex>{"v_j"}</Tex> equals a
          combination of the others, subtracting it gives a relation whose weight on <Tex>{"v_j"}</Tex> is{" "}
          <Tex>{"-1"}</Tex>, not 0.
        </p>
      </Proof>
      <Principle name="Testing with elimination">
        <p>
          Put the vectors in <Tex>{"\\mathbb{R}^m"}</Tex> as the columns of a matrix <Tex>{"A"}</Tex>. A combination
          of the columns is <Tex>{"Ax"}</Tex>, so the columns are independent exactly when <Tex>{"Ax = 0"}</Tex> has
          only <Tex>{"x = 0"}</Tex>: when elimination finds a pivot in every column. A column with no pivot is a
          combination of the pivot columns before it. For <Tex>{"n"}</Tex> vectors in <Tex>{"\\mathbb{R}^n"}</Tex>{" "}
          the matrix is square, and they are independent exactly when it is invertible, when its determinant is not 0.
        </p>
      </Principle>
      <Principle name="Too many vectors">
        <p>
          A matrix with <Tex>{"m"}</Tex> rows has at most <Tex>{"m"}</Tex> pivots, one to a row. So more than{" "}
          <Tex>{"m"}</Tex> vectors in <Tex>{"\\mathbb{R}^m"}</Tex> are always dependent: some column has no pivot.
        </p>
      </Principle>
      <Gap>
        <p>
          No two of <Tex>{"(1, 0, 0)"}</Tex>, <Tex>{"(0, 1, 0)"}</Tex> and <Tex>{"(1, 1, 0)"}</Tex> are parallel, yet
          the three are dependent: the third is the sum of the first two. Independence is about all the vectors at
          once, never only about pairs.
        </p>
      </Gap>
      <Check>
        <p>
          Are <Tex>{"1 + x"}</Tex>, <Tex>{"x + x^2"}</Tex> and <Tex>{"1 - x^2"}</Tex> independent in{" "}
          <Tex>{"\\mathbf{P}_2"}</Tex>?
        </p>
        <Answer>
          <p>
            No: <Tex>{"(1 + x) - (x + x^2) = 1 - x^2"}</Tex>, so the first minus the second minus the third is 0, a
            relation with weights <Tex>{"1, -1, -1"}</Tex>.
          </p>
        </Answer>
      </Check>
      <Slot id="ba-independence" />

      <h2 className="text-h4">Bases and coordinates</h2>
      <Definition term="Basis">
        <p>
          A <em>basis</em> of a space <Tex>{"V"}</Tex> is a list of independent vectors that span{" "}
          <Tex>{"V"}</Tex>. If <Tex>{"v = c_1b_1 + \\dots + c_nb_n"}</Tex>, the weights{" "}
          <Tex>{"(c_1, \\dots, c_n)"}</Tex> are the <em>coordinates</em> of <Tex>{"v"}</Tex> in the basis.
        </p>
      </Definition>
      <Theorem name="Coordinates are unique">
        <p>Each vector of a space has exactly one list of coordinates in a given basis of it.</p>
      </Theorem>
      <Proof>
        <p>
          The basis spans, so there is at least one list. If two lists <Tex>{"c"}</Tex> and <Tex>{"d"}</Tex> give the
          same vector, subtracting the two sums gives <Tex>{"(c_1 - d_1)b_1 + \\dots + (c_n - d_n)b_n = 0"}</Tex>, and
          independence makes every <Tex>{"c_i - d_i"}</Tex> equal 0.
        </p>
      </Proof>
      <Example name="Bases of familiar spaces">
        <p>
          The <em>standard basis</em> of <Tex>{"\\mathbb{R}^n"}</Tex> is the columns of <Tex>{"I"}</Tex>, and a
          vector&rsquo;s coordinates in it are its entries. The columns of any invertible <Tex>{"n \\times n"}</Tex>{" "}
          matrix <Tex>{"M"}</Tex> are another basis: the coordinates <Tex>{"c"}</Tex> of <Tex>{"v"}</Tex> solve{" "}
          <Tex>{"Mc = v"}</Tex>. The polynomials <Tex>{"1, x, x^2"}</Tex> are a basis of{" "}
          <Tex>{"\\mathbf{P}_2"}</Tex>, and the four matrices with a single 1 are a basis of the{" "}
          <Tex>{"2 \\times 2"}</Tex> matrices.
        </p>
      </Example>
      <Check>
        <p>
          In the basis <Tex>{"(1, 2)"}</Tex>, <Tex>{"(0, 1)"}</Tex> of <Tex>{"\\mathbb{R}^2"}</Tex>, what are the
          coordinates of <Tex>{"(3, 4)"}</Tex>?
        </p>
        <Answer>
          <p>
            <Tex>{"c_1(1, 2) + c_2(0, 1) = (3, 4)"}</Tex>: the first entry gives <Tex>{"c_1 = 3"}</Tex>, and then{" "}
            <Tex>{"6 + c_2 = 4"}</Tex> gives <Tex>{"c_2 = -2"}</Tex>. The coordinates are <Tex>{"(3, -2)"}</Tex>.
          </p>
        </Answer>
      </Check>
      <Slot id="ba-basis" />

      <h2 className="text-h4">Dimension</h2>
      <Theorem name="Every basis has the same size">
        <p>
          If <Tex>{"w_1, \\dots, w_n"}</Tex> span a space and <Tex>{"v_1, \\dots, v_m"}</Tex> in it are independent,
          then <Tex>{"m \\le n"}</Tex>. So any two bases of a space have the same number of vectors.
        </p>
      </Theorem>
      <Proof>
        <p>
          Each <Tex>{"v_j"}</Tex> is a combination of the <Tex>{"w_i"}</Tex>: <Tex>{"v_j = \\sum_i a_{ij}w_i"}</Tex>.
          The <Tex>{"n \\times m"}</Tex> matrix <Tex>{"A = (a_{ij})"}</Tex> has at most <Tex>{"n"}</Tex> pivots. If{" "}
          <Tex>{"m > n"}</Tex>, some column has none, so <Tex>{"Ax = 0"}</Tex> for some <Tex>{"x \\ne 0"}</Tex>. Then{" "}
          <Tex>{"\\sum_j x_jv_j = \\sum_i \\big(\\sum_j a_{ij}x_j\\big)w_i = 0"}</Tex>, a relation among the{" "}
          <Tex>{"v_j"}</Tex>, which are independent. So <Tex>{"m \\le n"}</Tex>. Two bases each span and are each
          independent, so each is at most as long as the other.
        </p>
      </Proof>
      <Definition term="Dimension">
        <p>
          The <em>dimension</em> of a space is the number of vectors in any basis of it. So{" "}
          <Tex>{"\\dim \\mathbb{R}^n = n"}</Tex>, <Tex>{"\\dim \\mathbf{P}_n = n + 1"}</Tex>, the{" "}
          <Tex>{"m \\times n"}</Tex> matrices have dimension <Tex>{"mn"}</Tex>, a plane through 0 has dimension 2, and{" "}
          <Tex>{"\\{0\\}"}</Tex> has dimension 0, with the empty list as its basis.
        </p>
      </Definition>
      <Principle name="Counting is enough">
        <p>
          In a space of dimension <Tex>{"n"}</Tex>, any <Tex>{"n"}</Tex> independent vectors span it, and any{" "}
          <Tex>{"n"}</Tex> vectors that span it are independent: either way they are a basis. Independent vectors can
          always be extended to a basis, and a spanning list can always be cut down to one, by dropping each vector that
          is a combination of the ones before it.
        </p>
      </Principle>
      <Interactive name="Pivots and independence">
        <p className="text-body text-ink-secondary">
          Choose vectors in three dimensions. They are the columns of a matrix; its reduced form shows which columns
          have pivots, the dimension of their span, and a relation when they are dependent.
        </p>
        <IndependenceCheck />
      </Interactive>
      <Check>
        <p>
          Find a basis for the <Tex>{"2 \\times 2"}</Tex> matrices whose two columns are equal. How many matrices does it hold?
        </p>
        <Answer>
          <p>
            Such a matrix is <Tex>{"\\begin{pmatrix} a & a \\\\ c & c \\end{pmatrix}"}</Tex>, which is{" "}
            <Tex>{"a"}</Tex> times the matrix with top row of 1s plus <Tex>{"c"}</Tex> times the one with bottom row of
            1s. Those two are independent and span it, so its dimension is 2.
          </p>
        </Answer>
      </Check>
      <Slot id="ba-dimension" />

      <h2 className="text-h4">Prove it</h2>
      <Slot id="ba-prove" />

      <Next>
        <NextLesson id="la2-four-subspaces">
          Every matrix has four subspaces: its column space and null space, and those of its transpose. Their
          dimensions are fixed by one number, the rank.
        </NextLesson>
        <p>
          <strong className="font-medium">Change of basis.</strong> The same vector has different coordinates in
          different bases, and the same linear map has different matrices. Choosing the basis well, often a basis of
          eigenvectors, turns a hard matrix into a diagonal one.
        </p>
        <p>
          <strong className="font-medium">Low dimension in high dimension.</strong> Data with a thousand features often
          lies close to a subspace of dimension ten. Finding a basis for that subspace is what principal component
          analysis, at the end of this module, does.
        </p>
      </Next>
    </>
  );
}

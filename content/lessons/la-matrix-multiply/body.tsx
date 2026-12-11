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
import { MatrixProduct } from "@/components/viz/lazy";

/** Linear algebra I, lesson 4: matrix multiplication, the laws of matrix algebra, and what a product costs. */
export default function Body() {
  return (
    <>
      <p>
        Do one linear map and then another, and the result is linear again, so it is a matrix. That matrix is the
        product of the two, and working out how to find it gives matrix multiplication: the operation a neural network
        spends nearly all its time on, with laws of its own and one familiar law it breaks.
      </p>

      <h2 className="text-h4">Multiplying matrices</h2>
      <Definition term="Matrix product">
        <p>
          For an <Tex>{"m \\times n"}</Tex> matrix <Tex>{"A"}</Tex> and an <Tex>{"n \\times p"}</Tex> matrix{" "}
          <Tex>{"B"}</Tex>, the product <Tex>{"AB"}</Tex> is the <Tex>{"m \\times p"}</Tex> matrix whose entry in row{" "}
          <Tex>{"i"}</Tex> and column <Tex>{"j"}</Tex> is row <Tex>{"i"}</Tex> of <Tex>{"A"}</Tex> dotted with column{" "}
          <Tex>{"j"}</Tex> of <Tex>{"B"}</Tex>: <Tex>{"(AB)_{ij} = \\sum_{k=1}^{n} a_{ik} b_{kj}"}</Tex>. The inner
          sizes must agree, and the outer ones give the size of the answer. Column <Tex>{"j"}</Tex> of <Tex>{"AB"}</Tex>{" "}
          is <Tex>{"A"}</Tex> times column <Tex>{"j"}</Tex> of <Tex>{"B"}</Tex>, and row <Tex>{"i"}</Tex> of{" "}
          <Tex>{"AB"}</Tex> is row <Tex>{"i"}</Tex> of <Tex>{"A"}</Tex> times <Tex>{"B"}</Tex>.
        </p>
      </Definition>
      <Example name="A product of two by two matrices">
        <TexBlock>
          {
            "\\begin{pmatrix} 1 & 2 \\\\ 0 & 3 \\end{pmatrix} \\begin{pmatrix} 4 & -1 \\\\ 2 & 5 \\end{pmatrix} = \\begin{pmatrix} 1 \\cdot 4 + 2 \\cdot 2 & 1 \\cdot (-1) + 2 \\cdot 5 \\\\ 0 \\cdot 4 + 3 \\cdot 2 & 0 \\cdot (-1) + 3 \\cdot 5 \\end{pmatrix} = \\begin{pmatrix} 8 & 9 \\\\ 6 & 15 \\end{pmatrix}."
          }
        </TexBlock>
      </Example>
      <Theorem name="A product is one map after another">
        <p>
          For matrices <Tex>{"A"}</Tex> and <Tex>{"B"}</Tex> whose product is defined and any vector <Tex>{"x"}</Tex>,{" "}
          <Tex>{"(AB)x = A(Bx)"}</Tex>. So <Tex>{"AB"}</Tex> is the map that does <Tex>{"B"}</Tex> first and then{" "}
          <Tex>{"A"}</Tex>, as <Tex>{"f(g(x))"}</Tex> does <Tex>{"g"}</Tex> first.
        </p>
      </Theorem>
      <Proof>
        <p>
          Entry <Tex>{"i"}</Tex> of <Tex>{"(AB)x"}</Tex> is{" "}
          <Tex>{"\\sum_j \\left(\\sum_k a_{ik} b_{kj}\\right) x_j"}</Tex>, and entry <Tex>{"i"}</Tex> of{" "}
          <Tex>{"A(Bx)"}</Tex> is <Tex>{"\\sum_k a_{ik} \\left(\\sum_j b_{kj} x_j\\right)"}</Tex>. Both are the sum of{" "}
          <Tex>{"a_{ik} b_{kj} x_j"}</Tex> over every <Tex>{"k"}</Tex> and <Tex>{"j"}</Tex>, added in a different order,
          so they are equal.
        </p>
      </Proof>
      <Interactive name="Row times column">
        <p className="text-body text-ink-secondary">
          Choose a row of A and a column of B, and see the entry where they meet worked out as a dot product. Then
          compare AB with BA beside it.
        </p>
        <MatrixProduct />
      </Interactive>
      <Check>
        <p>
          <Tex>{"A"}</Tex> is <Tex>{"2 \\times 10"}</Tex> and <Tex>{"B"}</Tex> is <Tex>{"10 \\times 3"}</Tex>. Is{" "}
          <Tex>{"BA"}</Tex> defined?
        </p>
        <Answer>
          <p>
            No. <Tex>{"BA"}</Tex> needs <Tex>{"B"}</Tex>&rsquo;s 3 columns to match <Tex>{"A"}</Tex>&rsquo;s 2 rows.{" "}
            <Tex>{"AB"}</Tex> is defined, with 2 rows and 3 columns.
          </p>
        </Answer>
      </Check>
      <Slot id="mm-product" />

      <h2 className="text-h4">The laws of matrix algebra</h2>
      <Theorem name="The associative law">
        <p>
          For any three matrices whose products are defined, <Tex>{"(AB)C = A(BC)"}</Tex>.
        </p>
      </Theorem>
      <Proof>
        <p>
          For every <Tex>{"x"}</Tex>, the theorem above gives <Tex>{"((AB)C)x = (AB)(Cx) = A(B(Cx))"}</Tex> and{" "}
          <Tex>{"(A(BC))x = A((BC)x) = A(B(Cx))"}</Tex>. Two matrices that do the same to every vector are equal, since
          putting in each unit vector <Tex>{"e_j"}</Tex> shows that each column is the same.
        </p>
      </Proof>
      <Principle name="The other laws">
        <p>
          Products spread over sums, <Tex>{"A(B + C) = AB + AC"}</Tex> and <Tex>{"(A + B)C = AC + BC"}</Tex>, and
          numbers come out, <Tex>{"A(cB) = c(AB)"}</Tex>, entry by entry from the same rules for dot products. The{" "}
          <Tex>{"n \\times n"}</Tex> <em>identity</em> <Tex>{"I"}</Tex>, with 1s down its diagonal and 0s elsewhere,
          leaves every vector as it is, so <Tex>{"AI = A"}</Tex> and <Tex>{"IA = A"}</Tex>. A square matrix has powers,{" "}
          <Tex>{"A^2 = AA"}</Tex> and <Tex>{"A^{k+1} = A^kA"}</Tex>, and by the associative law{" "}
          <Tex>{"A^jA^k = A^{j+k}"}</Tex> however the brackets fall.
        </p>
      </Principle>
      <Gap>
        <p>
          Order matters. Usually <Tex>{"AB \\ne BA"}</Tex>, even when both are defined: stretching across and then
          turning is not the same as turning and then stretching across. So{" "}
          <Tex>{"(A + B)^2 = A^2 + AB + BA + B^2"}</Tex>, and it is <Tex>{"A^2 + 2AB + B^2"}</Tex> only when{" "}
          <Tex>{"AB = BA"}</Tex>. And <Tex>{"AB"}</Tex> can be the zero matrix when neither <Tex>{"A"}</Tex> nor{" "}
          <Tex>{"B"}</Tex> is, so <Tex>{"AB = AC"}</Tex> does not let you cancel <Tex>{"A"}</Tex>.
        </p>
      </Gap>
      <Principle name="Multiplying in blocks">
        <p>
          Cut <Tex>{"A"}</Tex> and <Tex>{"B"}</Tex> into blocks whose sizes fit, and the product is worked out block by
          block with the same rule as for entries, keeping each product of blocks in order:
        </p>
        <TexBlock>
          {
            "\\begin{pmatrix} A_1 & A_2 \\\\ A_3 & A_4 \\end{pmatrix} \\begin{pmatrix} B_1 & B_2 \\\\ B_3 & B_4 \\end{pmatrix} = \\begin{pmatrix} A_1B_1 + A_2B_3 & A_1B_2 + A_2B_4 \\\\ A_3B_1 + A_4B_3 & A_3B_2 + A_4B_4 \\end{pmatrix}."
          }
        </TexBlock>
        <p>Computers multiply large matrices this way, a block at a time, so that each block fits in fast memory.</p>
      </Principle>
      <Example name="Fibonacci by powers">
        <p>
          The recurrence <Tex>{"F_{n+1} = F_n + F_{n-1}"}</Tex> is one matrix applied again and again:{" "}
          <Tex>
            {
              "\\begin{pmatrix} F_{n+1} \\\\ F_n \\end{pmatrix} = \\begin{pmatrix} 1 & 1 \\\\ 1 & 0 \\end{pmatrix} \\begin{pmatrix} F_n \\\\ F_{n-1} \\end{pmatrix}"
            }
          </Tex>
          , so the pair after <Tex>{"n"}</Tex> steps is the <Tex>{"n"}</Tex>th power of that matrix times{" "}
          <Tex>{"(1, 0)"}</Tex>. Since <Tex>{"A^{2k} = A^kA^k"}</Tex>, squaring again and again reaches{" "}
          <Tex>{"A^{64}"}</Tex> in six products rather than sixty-three.
        </p>
      </Example>
      <Check>
        <p>
          <Tex>{"N = \\begin{pmatrix} 0 & 1 \\\\ 0 & 0 \\end{pmatrix}"}</Tex>. What is <Tex>{"N^2"}</Tex>, and what does
          it say about cancelling?
        </p>
        <Answer>
          <p>
            <Tex>{"N^2"}</Tex> is the zero matrix, though <Tex>{"N"}</Tex> is not. So <Tex>{"NN = N0"}</Tex> without{" "}
            <Tex>{"N = 0"}</Tex>: a matrix that is not zero cannot always be cancelled.
          </p>
        </Answer>
      </Check>
      <Slot id="mm-laws" />

      <h2 className="text-h4">What a product costs</h2>
      <Principle name="Counting multiplications">
        <p>
          Each entry of the product of an <Tex>{"m \\times n"}</Tex> and an <Tex>{"n \\times p"}</Tex> matrix is a dot
          product of <Tex>{"n"}</Tex> pairs, and there are <Tex>{"mp"}</Tex> entries, so the usual method takes{" "}
          <Tex>{"mnp"}</Tex> multiplications: <Tex>{"n^3"}</Tex> for two square matrices, which is <Tex>{"O(n^3)"}</Tex>
          , eight times the work when <Tex>{"n"}</Tex> doubles. A matrix times a vector takes only <Tex>{"n^2"}</Tex>.
          Since <Tex>{"(AB)C = A(BC)"}</Tex>, a chain can be multiplied in whichever order is cheaper, and the
          difference can be enormous.
        </p>
      </Principle>
      <Example name="Two orders for one chain">
        <p>
          <Tex>{"A"}</Tex> is <Tex>{"10 \\times 30"}</Tex>, <Tex>{"B"}</Tex> is <Tex>{"30 \\times 5"}</Tex> and{" "}
          <Tex>{"C"}</Tex> is <Tex>{"5 \\times 60"}</Tex>. <Tex>{"(AB)C"}</Tex> costs{" "}
          <Tex>{"10 \\cdot 30 \\cdot 5 + 10 \\cdot 5 \\cdot 60 = 4500"}</Tex>, while <Tex>{"A(BC)"}</Tex> costs{" "}
          <Tex>{"30 \\cdot 5 \\cdot 60 + 10 \\cdot 30 \\cdot 60 = 27000"}</Tex>: the same matrix, six times the work.
        </p>
      </Example>
      <TryIt id="mx-try-order">
        <p>
          Run it. Both orders give the same vector, but one multiplies two 50 by 50 matrices first and the other never
          does.
        </p>
      </TryIt>
      <Slot id="mm-cost" />

      <h2 className="text-h4">Prove it</h2>
      <Slot id="mm-prove" />

      <Next>
        <NextLesson id="la-elimination">
          Turn the question round: given A and b, which x makes Ax = b? Elimination answers it for any system of linear
          equations, and says when there is no answer or a whole line of them.
        </NextLesson>
        <p>
          <strong className="font-medium">Backpropagation.</strong> Training a network multiplies long chains of
          matrices, and running the chain from the end with vectors, never forming the big products, is what makes it
          fast: the cheap order of this lesson, chosen automatically.
        </p>
        <p>
          <strong className="font-medium">C and C++ for performance.</strong> The <Tex>{"n^3"}</Tex> multiplications are
          the same on every computer, but how fast they run depends on how the loops walk through memory, which the
          performance module measures.
        </p>
      </Next>
    </>
  );
}

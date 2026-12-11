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
import { Code } from "@/components/lesson/code-block";
import { TryIt } from "@/components/lesson/code-question";
import { Slot } from "@/components/lesson/slot";
import { Tex, TexBlock } from "@/components/maths/tex";
import { MatrixMap } from "@/components/viz/lazy";

/** Linear algebra I, lesson 2: matrices and their products. */
export default function Body() {
  return (
    <>
      <p>
        A layer of a neural network takes a vector of numbers and gives back another, and almost all of the work in
        between is one operation: a matrix times a vector. This lesson is about that operation, read two ways, and about
        multiplying matrices together, which is what a network does when it runs one layer after another.
      </p>

      <h2 className="text-h4">A matrix acting on a vector</h2>
      <Definition term="Matrix">
        <p>
          An <Tex>{"m \\times n"}</Tex> matrix, said &ldquo;m by n&rdquo;, is a grid of numbers with <Tex>{"m"}</Tex>{" "}
          rows and <Tex>{"n"}</Tex> columns. The entry in row <Tex>{"i"}</Tex> and column <Tex>{"j"}</Tex> of{" "}
          <Tex>{"A"}</Tex> is <Tex>{"a_{ij}"}</Tex>, row first. In Python a matrix is a list of its rows, so{" "}
          <Code>a[i][j]</Code> is the entry in row <Code>i</Code> and column <Code>j</Code>, counting from 0.
        </p>
      </Definition>
      <Definition term="A matrix times a vector">
        <p>
          For an <Tex>{"m \\times n"}</Tex> matrix <Tex>{"A"}</Tex> and a vector <Tex>{"x"}</Tex> with <Tex>{"n"}</Tex>{" "}
          entries, <Tex>{"Ax"}</Tex> is the vector with <Tex>{"m"}</Tex> entries whose entry <Tex>{"i"}</Tex> is row{" "}
          <Tex>{"i"}</Tex> of <Tex>{"A"}</Tex> dotted with <Tex>{"x"}</Tex>:
        </p>
        <TexBlock>
          {
            "\\begin{pmatrix} 1 & 2 & 0 \\\\ 3 & -1 & 4 \\end{pmatrix} \\begin{pmatrix} 2 \\\\ 1 \\\\ 1 \\end{pmatrix} = \\begin{pmatrix} 1 \\cdot 2 + 2 \\cdot 1 + 0 \\cdot 1 \\\\ 3 \\cdot 2 - 1 \\cdot 1 + 4 \\cdot 1 \\end{pmatrix} = \\begin{pmatrix} 4 \\\\ 9 \\end{pmatrix}."
          }
        </TexBlock>
        <p>
          Vectors are written as columns when a matrix acts on them. The product makes sense only when <Tex>{"x"}</Tex>{" "}
          has as many entries as <Tex>{"A"}</Tex> has columns.
        </p>
      </Definition>
      <Principle name="A combination of the columns">
        <p>
          The same product, read down the columns: <Tex>{"Ax = x_1 a_1 + x_2 a_2 + \\cdots + x_n a_n"}</Tex>, where{" "}
          <Tex>{"a_j"}</Tex> is column <Tex>{"j"}</Tex> of <Tex>{"A"}</Tex>. Above, that is{" "}
          <Tex>{"2(1, 3) + 1(2, -1) + 1(0, 4) = (4, 9)"}</Tex>. So the vectors <Tex>{"Ax"}</Tex> can reach are exactly
          the linear combinations of the columns, and putting in <Tex>{"x = (1, 0, \\dots, 0)"}</Tex> picks out the
          first column: each column is where its own unit vector lands.
        </p>
      </Principle>
      <Interactive name="A matrix as a map of the plane">
        <p className="text-body text-ink-secondary">
          Choose a matrix and a vector x. The shaded shape is where the unit square goes, its sides the two columns, and
          the dashed arrows build Ax from the columns, tip to tail.
        </p>
        <MatrixMap />
      </Interactive>
      <Check>
        <p>
          Which 2 by 2 matrix sends <Tex>{"(1, 0)"}</Tex> to <Tex>{"(3, 1)"}</Tex> and <Tex>{"(0, 1)"}</Tex> to{" "}
          <Tex>{"(-2, 5)"}</Tex>?
        </p>
        <Answer>
          <p>
            The columns are where the two unit vectors land, so it is{" "}
            <Tex>{"\\begin{pmatrix} 3 & -2 \\\\ 1 & 5 \\end{pmatrix}"}</Tex>. Reading a matrix by its columns turns
            &ldquo;where does it send things&rdquo; into &ldquo;write the answers down side by side&rdquo;.
          </p>
        </Answer>
      </Check>
      <Slot id="mx-act" />

      <Principle name="Linearity">
        <p>
          For any vectors <Tex>{"u"}</Tex> and <Tex>{"v"}</Tex> and numbers <Tex>{"a"}</Tex> and <Tex>{"b"}</Tex>,{" "}
          <Tex>{"A(au + bv) = aAu + bAv"}</Tex>, since every entry of the product is a dot product and dot products obey
          the same rule. A map with this property is called <em>linear</em>. Conversely, every linear map from{" "}
          <Tex>{"\\mathbb{R}^n"}</Tex> to <Tex>{"\\mathbb{R}^m"}</Tex> is a matrix: write down where it sends each unit
          vector, and those are the columns.
        </p>
      </Principle>
      <Example name="Turning the plane">
        <p>
          Turning by an angle <Tex>{"\\theta"}</Tex> about the origin is linear, and the unit circle says where it sends{" "}
          <Tex>{"(1, 0)"}</Tex> and <Tex>{"(0, 1)"}</Tex>: to <Tex>{"(\\cos\\theta, \\sin\\theta)"}</Tex> and{" "}
          <Tex>{"(-\\sin\\theta, \\cos\\theta)"}</Tex>. So it is the matrix{" "}
          <Tex>{"\\begin{pmatrix} \\cos\\theta & -\\sin\\theta \\\\ \\sin\\theta & \\cos\\theta \\end{pmatrix}"}</Tex>.
        </p>
      </Example>
      <Example name="Calculus is linear">
        <p>
          Write the polynomial <Tex>{"a + bx + cx^2"}</Tex> as the vector <Tex>{"(a, b, c)"}</Tex>. Its derivative is{" "}
          <Tex>{"b + 2cx"}</Tex>, the vector <Tex>{"(b, 2c, 0)"}</Tex>, and the rules for derivatives say the derivative
          of a sum is the sum of the derivatives, so differentiation is linear, and a matrix:
        </p>
        <TexBlock>
          {
            "D = \\begin{pmatrix} 0 & 1 & 0 \\\\ 0 & 0 & 2 \\\\ 0 & 0 & 0 \\end{pmatrix}, \\qquad D \\begin{pmatrix} a \\\\ b \\\\ c \\end{pmatrix} = \\begin{pmatrix} b \\\\ 2c \\\\ 0 \\end{pmatrix}."
          }
        </TexBlock>
        <p>
          The definite integral is linear too:{" "}
          <Tex>{"\\int_0^1 (a + bx + cx^2) \\, dx = a + \\frac{b}{2} + \\frac{c}{3}"}</Tex> by the fundamental theorem,
          which is the <Tex>{"1 \\times 3"}</Tex> matrix{" "}
          <Tex>{"\\begin{pmatrix} 1 & \\frac{1}{2} & \\frac{1}{3} \\end{pmatrix}"}</Tex> times <Tex>{"(a, b, c)"}</Tex>.
        </p>
      </Example>
      <Slot id="mx-linear" />

      <h2 className="text-h4">Multiplying matrices</h2>
      <Definition term="Matrix product">
        <p>
          For an <Tex>{"m \\times n"}</Tex> matrix <Tex>{"A"}</Tex> and an <Tex>{"n \\times p"}</Tex> matrix{" "}
          <Tex>{"B"}</Tex>, the product <Tex>{"AB"}</Tex> is the <Tex>{"m \\times p"}</Tex> matrix whose entry in row{" "}
          <Tex>{"i"}</Tex> and column <Tex>{"j"}</Tex> is row <Tex>{"i"}</Tex> of <Tex>{"A"}</Tex> dotted with column{" "}
          <Tex>{"j"}</Tex> of <Tex>{"B"}</Tex>: <Tex>{"(AB)_{ij} = \\sum_{k=1}^{n} a_{ik} b_{kj}"}</Tex>. The inner
          sizes must agree, and the outer ones give the size of the answer. Column <Tex>{"j"}</Tex> of <Tex>{"AB"}</Tex>{" "}
          is <Tex>{"A"}</Tex> times column <Tex>{"j"}</Tex> of <Tex>{"B"}</Tex>.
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
          <Tex>{"A"}</Tex>, and for any three matrices whose products are defined, <Tex>{"(AB)C = A(BC)"}</Tex>.
        </p>
      </Theorem>
      <Proof>
        <p>
          Entry <Tex>{"i"}</Tex> of <Tex>{"(AB)x"}</Tex> is{" "}
          <Tex>{"\\sum_j \\left(\\sum_k a_{ik} b_{kj}\\right) x_j"}</Tex>, and entry <Tex>{"i"}</Tex> of{" "}
          <Tex>{"A(Bx)"}</Tex> is <Tex>{"\\sum_k a_{ik} \\left(\\sum_j b_{kj} x_j\\right)"}</Tex>. Both are the sum of{" "}
          <Tex>{"a_{ik} b_{kj} x_j"}</Tex> over every <Tex>{"k"}</Tex> and <Tex>{"j"}</Tex>, added in a different order,
          so they are equal. Then for every <Tex>{"x"}</Tex>, <Tex>{"((AB)C)x = (AB)(Cx) = A(B(Cx))"}</Tex> and{" "}
          <Tex>{"(A(BC))x = A((BC)x) = A(B(Cx))"}</Tex>. Two matrices that do the same to every vector are equal, since
          putting in each unit vector shows each column is the same.
        </p>
      </Proof>
      <Definition term="The identity">
        <p>
          The <Tex>{"n \\times n"}</Tex> <em>identity</em> <Tex>{"I"}</Tex> has 1s down its diagonal and 0s elsewhere.
          It leaves every vector as it is, so <Tex>{"AI = A"}</Tex> and <Tex>{"IA = A"}</Tex> whenever the sizes fit.
        </p>
      </Definition>
      <Gap>
        <p>
          Order matters. Usually <Tex>{"AB \\ne BA"}</Tex>, even when both are defined: stretching across and then
          turning is not the same as turning and then stretching across. And <Tex>{"AB"}</Tex> can be the zero matrix
          when neither <Tex>{"A"}</Tex> nor <Tex>{"B"}</Tex> is, so <Tex>{"AB = AC"}</Tex> does not let you cancel{" "}
          <Tex>{"A"}</Tex>.
        </p>
      </Gap>
      <Slot id="mm-product" />

      <Principle name="What a product costs">
        <p>
          Each entry of the product of an <Tex>{"m \\times n"}</Tex> and an <Tex>{"n \\times p"}</Tex> matrix is a dot
          product of <Tex>{"n"}</Tex> pairs, and there are <Tex>{"mp"}</Tex> entries, so the usual method takes{" "}
          <Tex>{"mnp"}</Tex> multiplications: <Tex>{"n^3"}</Tex> for two square matrices, which is <Tex>{"O(n^3)"}</Tex>
          , eight times the work when <Tex>{"n"}</Tex> doubles. A matrix times a vector takes only <Tex>{"n^2"}</Tex>.
          Since <Tex>{"(AB)C = A(BC)"}</Tex>, a chain can be multiplied in whichever order is cheaper, and the
          difference can be enormous.
        </p>
      </Principle>
      <TryIt id="mx-try-order">
        <p>
          Run it. Both orders give the same vector, but one multiplies two 50 by 50 matrices first and the other never
          does.
        </p>
      </TryIt>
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
      <Slot id="mm-cost" />

      <h2 className="text-h4">Prove it</h2>
      <Slot id="mm-prove" />

      <Next>
        <NextLesson id="la-elimination">
          Turn the question round: given A and b, which x makes Ax = b? Elimination answers it for any system of linear
          equations, and says when there is no answer or a whole line of them.
        </NextLesson>
        <p>
          <strong className="font-medium">Neural networks.</strong> A layer computes a matrix times a vector, adds a
          vector and bends the result; training runs the products backwards, and choosing the cheap order of a chain of
          products is what makes backpropagation fast.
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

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
import { Slot } from "@/components/lesson/slot";
import { Tex, TexBlock } from "@/components/maths/tex";
import { MatrixMap } from "@/components/viz/lazy";

/** Linear algebra I, lesson 3: a matrix times a vector, and matrices as linear maps. */
export default function Body() {
  return (
    <>
      <p>
        A layer of a neural network takes a vector of numbers and gives back another, and almost all of the work in
        between is one operation: a matrix times a vector. This lesson reads that operation two ways, by rows and by
        columns, and then sees what kind of map it is, and why every map of that kind is a matrix.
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
          has as many entries as <Tex>{"A"}</Tex> has columns, and it takes <Tex>{"mn"}</Tex> multiplications.
        </p>
      </Definition>
      <Principle name="A combination of the columns">
        <p>
          The same product, read down the columns: <Tex>{"Ax = x_1 a_1 + x_2 a_2 + \\cdots + x_n a_n"}</Tex>, where{" "}
          <Tex>{"a_j"}</Tex> is column <Tex>{"j"}</Tex> of <Tex>{"A"}</Tex>. Above, that is{" "}
          <Tex>{"2(1, 3) + 1(2, -1) + 1(0, 4) = (4, 9)"}</Tex>. So the vectors <Tex>{"Ax"}</Tex> can reach are exactly
          the linear combinations of the columns, and putting in the unit vector <Tex>{"e_j"}</Tex>, with 1 in place{" "}
          <Tex>{"j"}</Tex> and 0 elsewhere, picks out column <Tex>{"j"}</Tex>: <Tex>{"Ae_j = a_j"}</Tex>.
        </p>
      </Principle>
      <Example name="Rows or columns">
        <p>
          A program that loops over rows works out each entry as one dot product; one that loops over columns adds up
          scaled columns. They do the same multiplications in a different order, and numerical libraries choose
          whichever walks through memory the faster way.
        </p>
      </Example>
      <Check>
        <p>
          <Tex>{"A"}</Tex> has three columns, <Tex>{"a_1"}</Tex>, <Tex>{"a_2"}</Tex> and <Tex>{"a_3"}</Tex>. Which{" "}
          <Tex>{"x"}</Tex> makes <Tex>{"Ax = a_3 - 2a_1"}</Tex>, whatever the columns are?
        </p>
        <Answer>
          <p>
            <Tex>{"x = (-2, 0, 1)"}</Tex>, since <Tex>{"Ax"}</Tex> is <Tex>{"x_1a_1 + x_2a_2 + x_3a_3"}</Tex>: the
            entries of <Tex>{"x"}</Tex> are the numbers in the combination of the columns.
          </p>
        </Answer>
      </Check>
      <Slot id="mx-act" />

      <h2 className="text-h4">Linear maps</h2>
      <Definition term="Linear map">
        <p>
          A map <Tex>{"T"}</Tex> from <Tex>{"\\mathbb{R}^n"}</Tex> to <Tex>{"\\mathbb{R}^m"}</Tex> is <em>linear</em>{" "}
          when it keeps sums and multiples: <Tex>{"T(u + v) = T(u) + T(v)"}</Tex> and <Tex>{"T(cu) = cT(u)"}</Tex> for
          all vectors <Tex>{"u"}</Tex> and <Tex>{"v"}</Tex> and numbers <Tex>{"c"}</Tex>. Together they say{" "}
          <Tex>{"T(au + bv) = aT(u) + bT(v)"}</Tex>: a linear map sends combinations to the same combinations. Putting
          in <Tex>{"c = 0"}</Tex> shows that <Tex>{"T(0) = 0"}</Tex>.
        </p>
      </Definition>
      <Theorem name="Matrices and linear maps are the same thing">
        <p>
          Every matrix gives a linear map, <Tex>{"x \\mapsto Ax"}</Tex>. And every linear map <Tex>{"T"}</Tex> from{" "}
          <Tex>{"\\mathbb{R}^n"}</Tex> to <Tex>{"\\mathbb{R}^m"}</Tex> is <Tex>{"x \\mapsto Ax"}</Tex> for exactly one
          matrix: the one whose column <Tex>{"j"}</Tex> is <Tex>{"T(e_j)"}</Tex>.
        </p>
      </Theorem>
      <Proof>
        <p>
          Each entry of <Tex>{"A(au + bv)"}</Tex> is a row of <Tex>{"A"}</Tex> dotted with <Tex>{"au + bv"}</Tex>, which
          the rules of the dot product make <Tex>{"a"}</Tex> times that row dotted with <Tex>{"u"}</Tex> plus{" "}
          <Tex>{"b"}</Tex> times it dotted with <Tex>{"v"}</Tex>; so <Tex>{"A(au + bv) = aAu + bAv"}</Tex>. Now let{" "}
          <Tex>{"T"}</Tex> be linear and <Tex>{"A"}</Tex> the matrix with columns <Tex>{"T(e_1), \\dots, T(e_n)"}</Tex>.
          Every <Tex>{"x"}</Tex> is <Tex>{"x_1e_1 + \\cdots + x_ne_n"}</Tex>, so by linearity{" "}
          <Tex>{"T(x) = x_1T(e_1) + \\cdots + x_nT(e_n)"}</Tex>, which is the combination of the columns of{" "}
          <Tex>{"A"}</Tex> with the numbers <Tex>{"x_j"}</Tex>, that is <Tex>{"Ax"}</Tex>. Any matrix that gives{" "}
          <Tex>{"T"}</Tex> must send <Tex>{"e_j"}</Tex> to <Tex>{"T(e_j)"}</Tex>, so its columns are these, and there is
          only one.
        </p>
      </Proof>
      <Interactive name="A matrix as a map of the plane">
        <p className="text-body text-ink-secondary">
          Choose a matrix and a vector x. The shaded shape is where the unit square goes, its sides the two columns, and
          the dashed arrows build Ax from the columns, tip to tail.
        </p>
        <MatrixMap />
      </Interactive>
      <Example name="Turning, reflecting and stretching the plane">
        <p>
          Turning by an angle <Tex>{"\\theta"}</Tex> about the origin is linear, and the unit circle says where it sends{" "}
          <Tex>{"(1, 0)"}</Tex> and <Tex>{"(0, 1)"}</Tex>: to <Tex>{"(\\cos\\theta, \\sin\\theta)"}</Tex> and{" "}
          <Tex>{"(-\\sin\\theta, \\cos\\theta)"}</Tex>. So it is the matrix{" "}
          <Tex>{"\\begin{pmatrix} \\cos\\theta & -\\sin\\theta \\\\ \\sin\\theta & \\cos\\theta \\end{pmatrix}"}</Tex>.
          Reflecting in the <Tex>{"x"}</Tex>-axis keeps <Tex>{"(1, 0)"}</Tex> and flips <Tex>{"(0, 1)"}</Tex>, so it is{" "}
          <Tex>{"\\begin{pmatrix} 1 & 0 \\\\ 0 & -1 \\end{pmatrix}"}</Tex>, and stretching across by 3 is{" "}
          <Tex>{"\\begin{pmatrix} 3 & 0 \\\\ 0 & 1 \\end{pmatrix}"}</Tex>.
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
      <Gap>
        <p>
          Not every map that draws a straight line is linear. Moving every point by <Tex>{"(1, 0)"}</Tex> sends 0 to{" "}
          <Tex>{"(1, 0)"}</Tex>, so it is not linear, and no matrix does it; nor does squaring each entry, which does
          not keep multiples. Linear maps keep the origin where it is and keep straight lines straight and evenly
          spaced.
        </p>
      </Gap>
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
      <Slot id="mx-linear" />

      <h2 className="text-h4">Prove it</h2>
      <Slot id="mx-prove" />

      <Next>
        <NextLesson id="la-matrix-multiply">
          Doing one linear map after another is again a linear map, so it is a matrix: the product of the two matrices,
          which has rules of its own and a cost worth counting.
        </NextLesson>
        <p>
          <strong className="font-medium">Neural networks.</strong> A layer computes a matrix times a vector, adds a
          vector and bends the result. Without the bend, any stack of layers would be one linear map, and so one matrix.
        </p>
        <p>
          <strong className="font-medium">Linear maps between other spaces.</strong> Linear algebra II applies the same
          idea to polynomials, functions and matrices themselves, whenever sums and multiples are kept.
        </p>
      </Next>
    </>
  );
}

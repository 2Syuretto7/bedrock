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
import { EigenDirections } from "@/components/viz/lazy";

/** Linear algebra II, lesson 9: eigenvalues, eigenvectors and the characteristic polynomial. */
export default function Body() {
  return (
    <>
      <p>
        A change of basis turned the reflection in <Tex>{"y = x"}</Tex> into a diagonal matrix, because the new basis
        vectors were directions the reflection only stretched, one by 1 and one by <Tex>{"-1"}</Tex>. Every square
        matrix may have such directions. Finding them is the eigenvalue problem, and it runs through the rest of this
        module.
      </p>

      <h2 className="text-h4">Eigenvectors</h2>
      <Definition term="Eigenvector and eigenvalue">
        <p>
          A nonzero vector <Tex>{"x"}</Tex> with <Tex>{"Ax = \\lambda x"}</Tex> is an <em>eigenvector</em> of the square
          matrix <Tex>{"A"}</Tex>, and the number <Tex>{"\\lambda"}</Tex> is its <em>eigenvalue</em>: <Tex>{"A"}</Tex>{" "}
          stretches <Tex>{"x"}</Tex> by <Tex>{"\\lambda"}</Tex>, flipping it when <Tex>{"\\lambda < 0"}</Tex>. The
          eigenvectors for one <Tex>{"\\lambda"}</Tex>, with 0, make up its <em>eigenspace</em>, the null space of{" "}
          <Tex>{"A - \\lambda I"}</Tex>.
        </p>
      </Definition>
      <Principle name="Eigenvalues of related matrices">
        <p>
          If <Tex>{"Ax = \\lambda x"}</Tex>, the same <Tex>{"x"}</Tex> is an eigenvector of many matrices built from{" "}
          <Tex>{"A"}</Tex>: <Tex>{"A^2x = A(\\lambda x) = \\lambda^2x"}</Tex>, and <Tex>{"A^kx = \\lambda^kx"}</Tex>;{" "}
          <Tex>{"(A + cI)x = (\\lambda + c)x"}</Tex>; and, if <Tex>{"A"}</Tex> is invertible,{" "}
          <Tex>{"A^{-1}x = \\lambda^{-1}x"}</Tex>. And <Tex>{"\\lambda = 0"}</Tex> is an eigenvalue exactly when{" "}
          <Tex>{"Ax = 0"}</Tex> has a nonzero solution, exactly when <Tex>{"A"}</Tex> is singular.
        </p>
      </Principle>
      <Example name="A symmetric 2 by 2">
        <p>
          For <Tex>{"A = \\begin{pmatrix} 2 & 1 \\\\ 1 & 2 \\end{pmatrix}"}</Tex>, <Tex>{"A(1, 1) = (3, 3)"}</Tex> and{" "}
          <Tex>{"A(1, -1) = (1, -1)"}</Tex>. So <Tex>{"(1, 1)"}</Tex> is an eigenvector with eigenvalue 3 and{" "}
          <Tex>{"(1, -1)"}</Tex> one with eigenvalue 1. Any other direction turns: <Tex>{"A(1, 0) = (2, 1)"}</Tex>.
        </p>
      </Example>
      <Gap>
        <p>
          An eigenvector is never 0, since <Tex>{"A0 = \\lambda 0"}</Tex> for every <Tex>{"\\lambda"}</Tex>; an
          eigenvalue can be 0. And elimination changes eigenvalues: <Tex>{"A"}</Tex> and its echelon form share their
          null space, not their eigenvalues.
        </p>
      </Gap>
      <Check>
        <p>
          <Tex>{"P"}</Tex> projects <Tex>{"\\mathbb{R}^3"}</Tex> onto a plane through 0. What are its eigenvalues, and
          which vectors are its eigenvectors?
        </p>
        <Answer>
          <p>
            Every nonzero vector in the plane is kept, <Tex>{"Px = x"}</Tex>, so 1 is an eigenvalue with the plane as
            its eigenspace. Every nonzero vector on the perpendicular line is sent to 0, so 0 is an eigenvalue with that
            line as its eigenspace. No other direction stays put.
          </p>
        </Answer>
      </Check>
      <Slot id="ev-vectors" />

      <h2 className="text-h4">The characteristic polynomial</h2>
      <Theorem name="Eigenvalues from a determinant">
        <p>
          <Tex>{"\\lambda"}</Tex> is an eigenvalue of <Tex>{"A"}</Tex> exactly when{" "}
          <Tex>{"\\det(A - \\lambda I) = 0"}</Tex>.
        </p>
      </Theorem>
      <Proof>
        <p>
          <Tex>{"Ax = \\lambda x"}</Tex> is <Tex>{"(A - \\lambda I)x = 0"}</Tex>. It has a nonzero solution exactly when{" "}
          <Tex>{"A - \\lambda I"}</Tex> is singular, which is exactly when its determinant is 0.
        </p>
      </Proof>
      <Principle name="Finding them">
        <p>
          <Tex>{"\\det(A - \\lambda I)"}</Tex>, expanded by cofactors, is a polynomial of degree <Tex>{"n"}</Tex> in{" "}
          <Tex>{"\\lambda"}</Tex>, the <em>characteristic polynomial</em>. Its roots are the eigenvalues. For each root,
          elimination on <Tex>{"A - \\lambda I"}</Tex> finds the eigenspace as a null space. For a{" "}
          <Tex>{"2 \\times 2"}</Tex> matrix,
        </p>
        <TexBlock>
          {
            "\\det\\begin{pmatrix} a - \\lambda & b \\\\ c & d - \\lambda \\end{pmatrix} = \\lambda^2 - (a + d)\\lambda + (ad - bc)."
          }
        </TexBlock>
      </Principle>
      <Theorem name="Trace and determinant">
        <p>
          When the characteristic polynomial of <Tex>{"A"}</Tex> has <Tex>{"n"}</Tex> real roots, each counted as often
          as it repeats, the eigenvalues add up to the trace <Tex>{"a_{11} + \\dots + a_{nn}"}</Tex> and multiply to{" "}
          <Tex>{"\\det A"}</Tex>.
        </p>
      </Theorem>
      <Proof>
        <p>
          The characteristic polynomial is <Tex>{"(\\lambda_1 - \\lambda)\\cdots(\\lambda_n - \\lambda)"}</Tex>, the
          product of its factors. Putting <Tex>{"\\lambda = 0"}</Tex> gives{" "}
          <Tex>{"\\det A = \\lambda_1 \\cdots \\lambda_n"}</Tex>. The coefficient of <Tex>{"\\lambda^{n-1}"}</Tex> in
          that product is <Tex>{"(-1)^{n-1}(\\lambda_1 + \\dots + \\lambda_n)"}</Tex>; in{" "}
          <Tex>{"\\det(A - \\lambda I)"}</Tex>, only the product of the diagonal entries reaches that power of{" "}
          <Tex>{"\\lambda"}</Tex>, and there the coefficient is <Tex>{"(-1)^{n-1}(a_{11} + \\dots + a_{nn})"}</Tex>.
        </p>
      </Proof>
      <Example name="A full calculation">
        <p>
          <Tex>{"A = \\begin{pmatrix} 4 & 1 \\\\ 2 & 3 \\end{pmatrix}"}</Tex> has trace 7 and determinant 10, so its
          characteristic polynomial is <Tex>{"\\lambda^2 - 7\\lambda + 10 = (\\lambda - 5)(\\lambda - 2)"}</Tex>. For{" "}
          <Tex>{"\\lambda = 5"}</Tex>, <Tex>{"A - 5I"}</Tex> has rows <Tex>{"(-1, 1)"}</Tex> and <Tex>{"(2, -2)"}</Tex>,
          whose null space is the line through <Tex>{"(1, 1)"}</Tex>. For <Tex>{"\\lambda = 2"}</Tex>,{" "}
          <Tex>{"A - 2I"}</Tex> has both rows <Tex>{"(2, 1)"}</Tex>, and the eigenvector is <Tex>{"(1, -2)"}</Tex>.
          Check: <Tex>{"5 + 2 = 7"}</Tex> and <Tex>{"5 \\times 2 = 10"}</Tex>.
        </p>
      </Example>
      <Principle name="When there are too few">
        <p>
          A rotation of the plane by a quarter turn, <Tex>{"\\begin{pmatrix} 0 & -1 \\\\ 1 & 0 \\end{pmatrix}"}</Tex>,
          has characteristic polynomial <Tex>{"\\lambda^2 + 1"}</Tex>, with no real root: no direction is left pointing
          the same way. And the shear <Tex>{"\\begin{pmatrix} 2 & 1 \\\\ 0 & 2 \\end{pmatrix}"}</Tex> has{" "}
          <Tex>{"(\\lambda - 2)^2"}</Tex>, a root counted twice, yet <Tex>{"A - 2I"}</Tex> has rank 1, so its
          eigenvectors fill only one line.
        </p>
      </Principle>
      <Interactive name="Eigen directions">
        <p className="text-body text-ink-secondary">
          Turn a unit vector <Tex>{"x"}</Tex> round the circle and watch <Tex>{"Ax"}</Tex>. Where the two line up,{" "}
          <Tex>{"x"}</Tex> is an eigenvector, and the ratio of their lengths, with its sign, is the eigenvalue.
        </p>
        <EigenDirections />
      </Interactive>
      <Gap>
        <p>
          It is <Tex>{"\\det(A - \\lambda I)"}</Tex>, not <Tex>{"\\det A - \\lambda"}</Tex>: subtract{" "}
          <Tex>{"\\lambda"}</Tex> from each diagonal entry, then take the determinant.
        </p>
      </Gap>
      <Check>
        <p>
          Find the eigenvalues and eigenvectors of <Tex>{"\\begin{pmatrix} 1 & 2 \\\\ 2 & 1 \\end{pmatrix}"}</Tex>.
        </p>
        <Answer>
          <p>
            Trace 2 and determinant <Tex>{"-3"}</Tex> give{" "}
            <Tex>{"\\lambda^2 - 2\\lambda - 3 = (\\lambda - 3)(\\lambda + 1)"}</Tex>. The eigenvalue 3 has eigenvector{" "}
            <Tex>{"(1, 1)"}</Tex>, and <Tex>{"-1"}</Tex> has <Tex>{"(1, -1)"}</Tex>.
          </p>
        </Answer>
      </Check>
      <Slot id="ev-poly" />

      <h2 className="text-h4">Prove it</h2>
      <Slot id="ev-prove" />

      <Next>
        <NextLesson id="la2-diagonalisation">
          A basis of eigenvectors makes a matrix diagonal, <Tex>{"A = X\\Lambda X^{-1}"}</Tex>, and with it come powers
          of a matrix, difference equations and Markov chains.
        </NextLesson>
        <p>
          <strong className="font-medium">Ranking the web.</strong> PageRank scores every page by an eigenvector, the
          one with eigenvalue 1 of the matrix that says where a random surfer clicks next.
        </p>
        <p>
          <strong className="font-medium">How fast training can go.</strong> Near a minimum, gradient descent on a loss
          is stable only when its step size is below 2 divided by the largest eigenvalue of the loss&rsquo;s matrix of
          second derivatives, which is why that eigenvalue is watched during training.
        </p>
      </Next>
    </>
  );
}

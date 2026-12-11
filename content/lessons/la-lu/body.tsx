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
import { LuSteps } from "@/components/viz/lazy";

/** Linear algebra I, lesson 8: A = LU, PA = LU, and solving with L and U. */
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
          Suppose elimination on a square matrix <Tex>{"A"}</Tex> needs no row exchanges. Let <Tex>{"U"}</Tex> be the
          upper triangular matrix it ends with, and <Tex>{"L"}</Tex> the unit lower triangular matrix whose entry{" "}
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
          of <Tex>{"LU"}</Tex>, so every row of <Tex>{"A"}</Tex> is the same row of <Tex>{"LU"}</Tex>. ∎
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
      <Principle name="L undoes the steps">
        <p>
          In matrices, elimination was <Tex>{"E_{32}E_{31}E_{21}A = U"}</Tex>, and that product of steps mixed the
          multipliers, with a 2 in its corner. Undo the steps instead, the last first:{" "}
          <Tex>{"A = E_{21}^{-1}E_{31}^{-1}E_{32}^{-1}U"}</Tex>. In this order nothing mixes. Each <Tex>{"E^{-1}"}</Tex>{" "}
          adds a multiple of one row back to another. Apply them to <Tex>{"I"}</Tex> from the right-hand end, and each
          adds a multiple of a row that is still a row of the identity, so every multiplier drops into its own place:
        </p>
        <TexBlock>
          {
            "E_{21}^{-1}E_{31}^{-1}E_{32}^{-1} = \\begin{pmatrix} 1 & 0 & 0 \\\\ 2 & 1 & 0 \\\\ 0 & 0 & 1 \\end{pmatrix}\\begin{pmatrix} 1 & 0 & 0 \\\\ 0 & 1 & 0 \\\\ 4 & 0 & 1 \\end{pmatrix}\\begin{pmatrix} 1 & 0 & 0 \\\\ 0 & 1 & 0 \\\\ 0 & 3 & 1 \\end{pmatrix} = \\begin{pmatrix} 1 & 0 & 0 \\\\ 2 & 1 & 0 \\\\ 4 & 3 & 1 \\end{pmatrix} = L"
          }
        </TexBlock>
      </Principle>
      <Interactive name="L and U, a step at a time">
        <p className="text-body text-ink-secondary">
          Step through elimination on three matrices, and watch each multiplier land in L as U is worked down. The last
          step multiplies L by U and gets A back.
        </p>
        <LuSteps />
      </Interactive>
      <Gap>
        <p>
          When a pivot place holds 0, <Tex>{"A"}</Tex> may have no <Tex>{"LU"}</Tex> at all, as{" "}
          <Tex>{"\\begin{pmatrix} 0 & 1 \\\\ 1 & 0 \\end{pmatrix}"}</Tex> has none: its top left entry would have to be{" "}
          <Tex>{"l_{11}u_{11} = u_{11}"}</Tex>, so <Tex>{"u_{11} = 0"}</Tex>, and then the entry below it,{" "}
          <Tex>{"l_{21}u_{11}"}</Tex>, would be 0 rather than 1. Exchange the rows first and it works:{" "}
          <Tex>{"PA = LU"}</Tex>, with <Tex>{"P"}</Tex> the permutation matrix of the exchanges. Numerical libraries
          always factor this way, swapping the largest entry into each pivot place.
        </p>
      </Gap>
      <Check>
        <p>
          <Tex>{"A = LU"}</Tex>, where <Tex>{"L"}</Tex> is unit lower triangular and the diagonal of <Tex>{"U"}</Tex> is
          2, −1 and 3. Is <Tex>{"A"}</Tex> invertible?
        </p>
        <Answer>
          <p>
            Yes. <Tex>{"U"}</Tex> has a pivot in every column, so it is invertible, and so is <Tex>{"L"}</Tex>, whose
            pivots are its 1s. A product of invertible matrices is invertible, with <Tex>{"A^{-1} = U^{-1}L^{-1}"}</Tex>
            .
          </p>
        </Answer>
      </Check>
      <Slot id="lu-factor" />

      <h2 className="text-h4">Solving with L and U</h2>
      <Principle name="Down, then up">
        <p>
          <Tex>{"Ax = b"}</Tex> is <Tex>{"L(Ux) = b"}</Tex>. Write <Tex>{"y = Ux"}</Tex>, solve <Tex>{"Ly = b"}</Tex>{" "}
          from the top down, which needs no division as <Tex>{"L"}</Tex> has 1s on its diagonal, then solve{" "}
          <Tex>{"Ux = y"}</Tex> from the bottom up by back substitution. Each takes about <Tex>{"\\frac{n^2}{2}"}</Tex>{" "}
          multiplications. So factor once, at about <Tex>{"\\frac{n^3}{3}"}</Tex>, and every further right-hand side
          costs about <Tex>{"n^2"}</Tex>: for a thousand equations, a million instead of a third of a billion.
        </p>
      </Principle>
      <Example name="One right-hand side">
        <p>
          With <Tex>{"L"}</Tex> and <Tex>{"U"}</Tex> above and <Tex>{"b = (4, 10, 24)"}</Tex>: from the top,{" "}
          <Tex>{"y_1 = 4"}</Tex>, <Tex>{"y_2 = 10 - 2 \\cdot 4 = 2"}</Tex>,{" "}
          <Tex>{"y_3 = 24 - 4 \\cdot 4 - 3 \\cdot 2 = 2"}</Tex>. From the bottom, <Tex>{"2x_3 = 2"}</Tex> gives{" "}
          <Tex>{"x_3 = 1"}</Tex>, <Tex>{"x_2 + 1 = 2"}</Tex> gives <Tex>{"x_2 = 1"}</Tex>, and{" "}
          <Tex>{"2x_1 + 1 + 1 = 4"}</Tex> gives <Tex>{"x_1 = 1"}</Tex>. So <Tex>{"x = (1, 1, 1)"}</Tex>, and indeed the
          rows of <Tex>{"A"}</Tex> add up to 4, 10 and 24.
        </p>
      </Example>
      <Principle name="With exchanges">
        <p>
          When <Tex>{"PA = LU"}</Tex>, multiply <Tex>{"Ax = b"}</Tex> by <Tex>{"P"}</Tex> first: <Tex>{"LUx = Pb"}</Tex>
          . Reorder the entries of <Tex>{"b"}</Tex> as the rows were reordered, then go down and up as before.
          Reordering costs no multiplications at all.
        </p>
      </Principle>
      <TryIt id="lu-try-reuse">
        <p>
          Run it. L and U are found once; each right-hand side then takes two short loops, one down and one up, with no
          elimination at all.
        </p>
      </TryIt>
      <Check>
        <p>
          A program factors a 2,000 by 2,000 matrix once and then solves with it for 500 right-hand sides. Roughly how
          many multiplications is that, and how many would 500 separate eliminations take?
        </p>
        <Answer>
          <p>
            Factoring takes about <Tex>{"\\frac{2000^3}{3} \\approx 2.7 \\times 10^9"}</Tex>, and 500 solves about{" "}
            <Tex>{"500 \\times 2000^2 = 2 \\times 10^9"}</Tex>, so under <Tex>{"5 \\times 10^9"}</Tex> in all. Separate
            eliminations would take about <Tex>{"500 \\times 2.7 \\times 10^9 \\approx 1.3 \\times 10^{12}"}</Tex>, some
            280 times as many.
          </p>
        </Answer>
      </Check>
      <Slot id="lu-solve" />

      <h2 className="text-h4">Prove it</h2>
      <Slot id="lu-prove" />

      <Next>
        <NextLesson id="la-transpose">
          Turn the rows of a matrix into its columns and you get its transpose, which moves a matrix across a dot
          product, undoes a permutation matrix, and makes the symmetric matrices that statistics and optimisation run
          on.
        </NextLesson>
        <p>
          <strong className="font-medium">Determinants.</strong> The product of the pivots on the diagonal of{" "}
          <Tex>{"U"}</Tex> is the determinant of <Tex>{"A"}</Tex>, up to a sign for each exchange: the fast way to
          compute it, and the reason it is 0 exactly when a pivot is missing.
        </p>
        <p>
          <strong className="font-medium">Cholesky factorisation.</strong> When <Tex>{"A"}</Tex> is symmetric with
          positive pivots, <Tex>{"L"}</Tex> and <Tex>{"U"}</Tex> mirror each other and half the work can be saved. It is
          how Gaussian processes and many optimisers solve their systems.
        </p>
      </Next>
    </>
  );
}

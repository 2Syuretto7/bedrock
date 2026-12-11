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
import { ElementaryMatrix } from "@/components/viz/lazy";

/** Linear algebra I, lesson 6: elimination as matrices, with elementary and permutation matrices. */
export default function Body() {
  return (
    <>
      <p>
        Elimination was a list of row operations: take a multiple of one row from another, and now and then exchange two
        rows. Each of those operations is a multiplication on the left by a very simple matrix. Seen that way, the whole
        of elimination is one matrix product, and the algebra of the last lessons can reason about it: what each step
        does, how to undo it, and what all the steps together amount to.
      </p>

      <h2 className="text-h4">Each step is a matrix</h2>
      <Definition term="Elementary matrix">
        <p>
          For rows <Tex>{"i \\ne j"}</Tex> and a number <Tex>{"\\ell"}</Tex>, the elementary matrix{" "}
          <Tex>{"E_{ij}"}</Tex> is the identity with <Tex>{"-\\ell"}</Tex> in row <Tex>{"i"}</Tex>, column{" "}
          <Tex>{"j"}</Tex>. Every other entry is as in <Tex>{"I"}</Tex>: 1 on the diagonal and 0 elsewhere.
        </p>
      </Definition>
      <Theorem name="An elementary matrix does one step">
        <p>
          <Tex>{"E_{ij}A"}</Tex> is <Tex>{"A"}</Tex> with <Tex>{"\\ell"}</Tex> times row <Tex>{"j"}</Tex> taken from row{" "}
          <Tex>{"i"}</Tex>, and every other row unchanged.
        </p>
      </Theorem>
      <Proof>
        <p>
          Row <Tex>{"k"}</Tex> of a product <Tex>{"EA"}</Tex> is row <Tex>{"k"}</Tex> of <Tex>{"E"}</Tex> times{" "}
          <Tex>{"A"}</Tex>: a combination of the rows of <Tex>{"A"}</Tex>, with the entries of that row of{" "}
          <Tex>{"E"}</Tex> as the coefficients. For <Tex>{"k \\ne i"}</Tex>, row <Tex>{"k"}</Tex> of <Tex>{"E"}</Tex> is
          row <Tex>{"k"}</Tex> of the identity, a single 1 in place <Tex>{"k"}</Tex>, so it picks out row{" "}
          <Tex>{"k"}</Tex> of <Tex>{"A"}</Tex> unchanged. Row <Tex>{"i"}</Tex> of <Tex>{"E"}</Tex> has 1 in place{" "}
          <Tex>{"i"}</Tex> and <Tex>{"-\\ell"}</Tex> in place <Tex>{"j"}</Tex>, so it gives row <Tex>{"i"}</Tex> of{" "}
          <Tex>{"A"}</Tex> minus <Tex>{"\\ell"}</Tex> times row <Tex>{"j"}</Tex> of <Tex>{"A"}</Tex>. ∎
        </p>
      </Proof>
      <Example name="The first step">
        <p>
          To clear the 4 under the pivot 2, take 2 times row 1 from row 2. The matrix of that step has <Tex>{"-2"}</Tex>{" "}
          in row 2, column 1:
        </p>
        <TexBlock>
          {
            "\\begin{pmatrix} 1 & 0 & 0 \\\\ -2 & 1 & 0 \\\\ 0 & 0 & 1 \\end{pmatrix} \\begin{pmatrix} 2 & 1 & 1 \\\\ 4 & 3 & 3 \\\\ 8 & 7 & 9 \\end{pmatrix} = \\begin{pmatrix} 2 & 1 & 1 \\\\ 0 & 1 & 1 \\\\ 8 & 7 & 9 \\end{pmatrix}"
          }
        </TexBlock>
      </Example>
      <Principle name="Undoing a step">
        <p>
          The step that takes <Tex>{"\\ell"}</Tex> times row <Tex>{"j"}</Tex> from row <Tex>{"i"}</Tex> is undone by
          adding it back: the identity with <Tex>{"+\\ell"}</Tex> in the same place. Call that matrix{" "}
          <Tex>{"E_{ij}^{-1}"}</Tex>. By the theorem, <Tex>{"E_{ij}^{-1}E_{ij}"}</Tex> is <Tex>{"E_{ij}"}</Tex> with{" "}
          <Tex>{"\\ell"}</Tex> times its row <Tex>{"j"}</Tex> added to its row <Tex>{"i"}</Tex>. Row <Tex>{"j"}</Tex> of{" "}
          <Tex>{"E_{ij}"}</Tex> is row <Tex>{"j"}</Tex> of the identity, so this puts the <Tex>{"-\\ell"}</Tex> back to
          0 and leaves <Tex>{"I"}</Tex>. The same argument gives <Tex>{"E_{ij}E_{ij}^{-1} = I"}</Tex>.
        </p>
      </Principle>
      <Principle name="All of elimination is one matrix">
        <p>
          Elimination applies one step after another, each on the left of what came before, so the first step sits
          nearest <Tex>{"A"}</Tex>. For the matrix above, three steps reach the upper triangular <Tex>{"U"}</Tex>, and
          by associativity their product is one matrix <Tex>{"E"}</Tex> with <Tex>{"EA = U"}</Tex>:
        </p>
        <TexBlock>
          {
            "E_{32}E_{31}E_{21}A = \\begin{pmatrix} 1 & 0 & 0 \\\\ -2 & 1 & 0 \\\\ 2 & -3 & 1 \\end{pmatrix} \\begin{pmatrix} 2 & 1 & 1 \\\\ 4 & 3 & 3 \\\\ 8 & 7 & 9 \\end{pmatrix} = \\begin{pmatrix} 2 & 1 & 1 \\\\ 0 & 1 & 1 \\\\ 0 & 0 & 2 \\end{pmatrix} = U"
          }
        </TexBlock>
        <p>
          The multipliers were 2, 4 and 3, yet <Tex>{"E"}</Tex> holds <Tex>{"-2"}</Tex>, 2 and <Tex>{"-3"}</Tex>: the 2
          in its corner is <Tex>{"-4 + 3 \\times 2"}</Tex>, since the last step takes 3 times a row 2 that already had 2
          times row 1 taken from it. Multiplied in the other order, the matrices that undo the steps keep the
          multipliers unmixed, and the lesson on LU makes that the point.
        </p>
      </Principle>
      <Interactive name="One step as a matrix">
        <p className="text-body text-ink-secondary">
          Pick a row step and see its matrix <Tex>{"E"}</Tex>, what it does to <Tex>{"A"}</Tex>, and the matrix that
          undoes it. The last choice multiplies the three steps of elimination together.
        </p>
        <ElementaryMatrix />
      </Interactive>
      <Gap>
        <p>
          Order matters. On the left, <Tex>{"EA"}</Tex> works on the rows of <Tex>{"A"}</Tex>. On the right,{" "}
          <Tex>{"AE"}</Tex> works on its columns instead: with <Tex>{"-\\ell"}</Tex> in row <Tex>{"i"}</Tex>, column{" "}
          <Tex>{"j"}</Tex>, it takes <Tex>{"\\ell"}</Tex> times column <Tex>{"i"}</Tex> from column <Tex>{"j"}</Tex>,
          the opposite way round.
        </p>
      </Gap>
      <Check>
        <p>Write the 3 by 3 matrix that adds 5 times row 3 to row 1, and the matrix that undoes it.</p>
        <Answer>
          <p>
            The identity with 5 in row 1, column 3, and the identity with <Tex>{"-5"}</Tex> there, which takes 5 times
            row 3 away again:
          </p>
          <TexBlock>
            {
              "\\begin{pmatrix} 1 & 0 & 5 \\\\ 0 & 1 & 0 \\\\ 0 & 0 & 1 \\end{pmatrix}, \\qquad \\begin{pmatrix} 1 & 0 & -5 \\\\ 0 & 1 & 0 \\\\ 0 & 0 & 1 \\end{pmatrix}"
            }
          </TexBlock>
        </Answer>
      </Check>
      <Slot id="em-steps" />

      <h2 className="text-h4">Exchanging rows</h2>
      <Definition term="Permutation matrix">
        <p>
          A permutation matrix is the identity with its rows put in some new order. It has exactly one 1 in every row
          and every column, and 0 everywhere else. Since there are <Tex>{"n!"}</Tex> orders of <Tex>{"n"}</Tex> rows,
          there are <Tex>{"n!"}</Tex> permutation matrices of size <Tex>{"n"}</Tex>, the identity among them.
        </p>
      </Definition>
      <Theorem name="A permutation matrix reorders">
        <p>
          If row <Tex>{"i"}</Tex> of <Tex>{"P"}</Tex> is row <Tex>{"\\sigma(i)"}</Tex> of the identity, then row{" "}
          <Tex>{"i"}</Tex> of <Tex>{"PA"}</Tex> is row <Tex>{"\\sigma(i)"}</Tex> of <Tex>{"A"}</Tex>: <Tex>{"PA"}</Tex>{" "}
          is <Tex>{"A"}</Tex> with its rows reordered just as the rows of <Tex>{"I"}</Tex> were.
        </p>
      </Theorem>
      <Proof>
        <p>
          Row <Tex>{"i"}</Tex> of <Tex>{"PA"}</Tex> is row <Tex>{"i"}</Tex> of <Tex>{"P"}</Tex> times <Tex>{"A"}</Tex>.
          That row has a single 1, in place <Tex>{"\\sigma(i)"}</Tex>, so the combination of the rows of{" "}
          <Tex>{"A"}</Tex> it gives is row <Tex>{"\\sigma(i)"}</Tex> alone. ∎
        </p>
      </Proof>
      <Example name="A cycle of three rows">
        <TexBlock>
          {
            "P = \\begin{pmatrix} 0 & 1 & 0 \\\\ 0 & 0 & 1 \\\\ 1 & 0 & 0 \\end{pmatrix}, \\qquad P \\begin{pmatrix} r_1 \\\\ r_2 \\\\ r_3 \\end{pmatrix} = \\begin{pmatrix} r_2 \\\\ r_3 \\\\ r_1 \\end{pmatrix}"
          }
        </TexBlock>
        <p>
          <Tex>{"P"}</Tex> moves each row up one place and the top row to the bottom. Doing it twice moves each row up
          two places, and three times puts every row back: <Tex>{"P^3 = I"}</Tex>. So <Tex>{"P^2"}</Tex> undoes{" "}
          <Tex>{"P"}</Tex>.
        </p>
      </Example>
      <Principle name="Products of permutations, and undoing them">
        <p>
          Reordering the rows and then reordering them again is one reordering, so the product of two permutation
          matrices is a permutation matrix. Every permutation matrix can be undone, because its order of the rows is a
          bijection of <Tex>{"1, \\dots, n"}</Tex>: the permutation matrix of the inverse bijection puts each row back,
          so it is <Tex>{"P^{-1}"}</Tex>. A single exchange of two rows is undone by exchanging them again, so it is its
          own inverse: <Tex>{"P^2 = I"}</Tex>.
        </p>
      </Principle>
      <Principle name="Exchanges in elimination">
        <p>
          When a pivot place holds 0, elimination exchanges rows, and that step is a permutation matrix like any other.
          For the matrix below, exchange rows 1 and 2, then take row 1 from row 3, then add row 2 to row 3:
        </p>
        <TexBlock>
          {
            "E_{32}E_{31}P_{12}\\begin{pmatrix} 0 & 1 & 1 \\\\ 1 & 2 & 1 \\\\ 1 & 1 & 3 \\end{pmatrix} = \\begin{pmatrix} 1 & 2 & 1 \\\\ 0 & 1 & 1 \\\\ 0 & 0 & 3 \\end{pmatrix}"
          }
        </TexBlock>
        <p>
          On the right, <Tex>{"AP"}</Tex> reorders the columns of <Tex>{"A"}</Tex> instead; for an exchange of two rows
          of <Tex>{"I"}</Tex>, it exchanges the same two columns of <Tex>{"A"}</Tex>.
        </p>
      </Principle>
      <Check>
        <p>How many 4 by 4 permutation matrices are their own inverse?</p>
        <Answer>
          <p>
            Ten. A reordering is its own inverse when doing it twice puts every row back, so it can only exchange rows
            in pairs: the identity, one of the <Tex>{"\\binom{4}{2} = 6"}</Tex> single exchanges, or one of the 3 ways
            to split four rows into two pairs and exchange both. That is <Tex>{"1 + 6 + 3 = 10"}</Tex>.
          </p>
        </Answer>
      </Check>
      <Slot id="em-swaps" />

      <h2 className="text-h4">Prove it</h2>
      <Slot id="em-prove" />

      <Next>
        <NextLesson id="la-inverses">
          Every elementary and permutation matrix can be undone. The next lesson asks which matrices can be, finds the
          one that undoes <Tex>{"A"}</Tex> by elimination, and says what it means when there is none.
        </NextLesson>
        <p>
          <strong className="font-medium">LU factorisation.</strong> Undo the steps of elimination in the other order,
          and the multipliers fall into place below the diagonal of one lower triangular matrix: <Tex>{"A = LU"}</Tex>,
          the form in which a computer keeps a matrix it must solve with again and again.
        </p>
        <p>
          <strong className="font-medium">Groups.</strong> The permutation matrices of one size, with multiplication,
          are a group: closed under products, with the identity, and with an inverse for each. They are the symmetric
          group written as matrices, a first example of representing an abstract structure by matrices.
        </p>
      </Next>
    </>
  );
}

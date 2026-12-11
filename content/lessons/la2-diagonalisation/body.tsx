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
import { PowerSteps } from "@/components/viz/lazy";

/** Linear algebra II, lesson 10: diagonalisation and powers of a matrix. */
export default function Body() {
  return (
    <>
      <p>
        Eigenvectors are directions a matrix only stretches. When there are enough of them to make a basis, write
        the matrix in that basis and every stretch acts alone: the matrix becomes diagonal. This lesson is about when
        that happens and what it buys, above all the power <Tex>{"A^k"}</Tex>, which says where a process ends up.
      </p>

      <h2 className="text-h4">Diagonalisation</h2>
      <Theorem name="A = XΛX⁻¹">
        <p>
          If the <Tex>{"n \\times n"}</Tex> matrix <Tex>{"A"}</Tex> has <Tex>{"n"}</Tex> independent eigenvectors{" "}
          <Tex>{"x_1, \\dots, x_n"}</Tex>, with eigenvalues <Tex>{"\\lambda_1, \\dots, \\lambda_n"}</Tex>, put them in
          the columns of <Tex>{"X"}</Tex> and the eigenvalues down the diagonal of <Tex>{"\\Lambda"}</Tex>. Then
        </p>
        <TexBlock>{"A = X\\Lambda X^{-1} \\qquad\\text{and}\\qquad \\Lambda = X^{-1}AX."}</TexBlock>
      </Theorem>
      <Proof>
        <p>
          Column <Tex>{"i"}</Tex> of <Tex>{"AX"}</Tex> is <Tex>{"Ax_i = \\lambda_ix_i"}</Tex>, which is also column{" "}
          <Tex>{"i"}</Tex> of <Tex>{"X\\Lambda"}</Tex>, since multiplying by <Tex>{"\\Lambda"}</Tex> on the right
          scales column <Tex>{"i"}</Tex> by <Tex>{"\\lambda_i"}</Tex>. So <Tex>{"AX = X\\Lambda"}</Tex>. The columns of{" "}
          <Tex>{"X"}</Tex> are independent, so <Tex>{"X"}</Tex> is invertible, and multiplying by{" "}
          <Tex>{"X^{-1}"}</Tex> on the right or the left gives both forms. ∎
        </p>
      </Proof>
      <Principle name="When it works">
        <p>
          Eigenvectors with different eigenvalues are always independent, so <Tex>{"n"}</Tex> different eigenvalues
          are enough. A repeated eigenvalue needs its eigenspace to have as many dimensions as the eigenvalue has
          repeats. The shear <Tex>{"\\begin{pmatrix} 2 & 1 \\\\ 0 & 2 \\end{pmatrix}"}</Tex> fails: 2 is a double root,
          but its eigenvectors fill only one line, so there is no basis of them. Being diagonalisable has nothing to do
          with being invertible: that shear is invertible, and{" "}
          <Tex>{"\\begin{pmatrix} 1 & 0 \\\\ 0 & 0 \\end{pmatrix}"}</Tex> is diagonal but singular.
        </p>
      </Principle>
      <Example name="Diagonalising a 2 by 2">
        <p>
          <Tex>{"A = \\begin{pmatrix} 4 & 1 \\\\ 2 & 3 \\end{pmatrix}"}</Tex> has eigenvalues 5 and 2, with
          eigenvectors <Tex>{"(1, 1)"}</Tex> and <Tex>{"(1, -2)"}</Tex>. So
        </p>
        <TexBlock>
          {
            "A = \\begin{pmatrix} 1 & 1 \\\\ 1 & -2 \\end{pmatrix}\\begin{pmatrix} 5 & 0 \\\\ 0 & 2 \\end{pmatrix}\\cdot\\frac{1}{3}\\begin{pmatrix} 2 & 1 \\\\ 1 & -1 \\end{pmatrix}."
          }
        </TexBlock>
      </Example>
      <Gap>
        <p>
          The eigenvectors in <Tex>{"X"}</Tex> must come in the same order as their eigenvalues in{" "}
          <Tex>{"\\Lambda"}</Tex>. <Tex>{"X"}</Tex> is not unique, since any nonzero multiple of an eigenvector is
          another, but <Tex>{"\\Lambda"}</Tex> is, up to that order.
        </p>
      </Gap>
      <Check>
        <p>
          Can <Tex>{"\\begin{pmatrix} 3 & 1 \\\\ 0 & 3 \\end{pmatrix}"}</Tex> be diagonalised? Can{" "}
          <Tex>{"\\begin{pmatrix} 3 & 1 \\\\ 0 & 4 \\end{pmatrix}"}</Tex>?
        </p>
        <Answer>
          <p>
            The first cannot: 3 is a double eigenvalue, and <Tex>{"A - 3I"}</Tex> has rank 1, so there is only one
            line of eigenvectors. The second can: its eigenvalues 3 and 4 are different, so its two eigenvectors are
            independent.
          </p>
        </Answer>
      </Check>
      <Slot id="dg-diagonal" />

      <h2 className="text-h4">Powers and difference equations</h2>
      <Principle name="Powers">
        <p>
          <Tex>{"A^2 = X\\Lambda X^{-1}X\\Lambda X^{-1} = X\\Lambda^2X^{-1}"}</Tex>, and in the same way{" "}
          <Tex>{"A^k = X\\Lambda^kX^{-1}"}</Tex>. <Tex>{"\\Lambda^k"}</Tex> is diagonal with entries{" "}
          <Tex>{"\\lambda_i^k"}</Tex>, so a hundredth power costs no more than a second.
        </p>
      </Principle>
      <Principle name="Difference equations">
        <p>
          To follow <Tex>{"u_{k+1} = Au_k"}</Tex> from a start <Tex>{"u_0"}</Tex>, write the start in the basis of
          eigenvectors, <Tex>{"u_0 = c_1x_1 + \\dots + c_nx_n"}</Tex>, that is <Tex>{"c = X^{-1}u_0"}</Tex>. Each piece
          is only stretched, so
        </p>
        <TexBlock>{"u_k = A^ku_0 = c_1\\lambda_1^kx_1 + \\dots + c_n\\lambda_n^kx_n."}</TexBlock>
        <p>
          In the long run the eigenvalue largest in size wins: <Tex>{"u_k"}</Tex> lines up with its eigenvector, and
          if every <Tex>{"|\\lambda_i| < 1"}</Tex>, <Tex>{"u_k"}</Tex> dies away to 0.
        </p>
      </Principle>
      <Example name="Fibonacci numbers">
        <p>
          <Tex>{"F_{k+2} = F_{k+1} + F_k"}</Tex> is <Tex>{"u_{k+1} = Au_k"}</Tex> with{" "}
          <Tex>{"u_k = (F_{k+1}, F_k)"}</Tex> and <Tex>{"A = \\begin{pmatrix} 1 & 1 \\\\ 1 & 0 \\end{pmatrix}"}</Tex>.
          Its eigenvalues solve <Tex>{"\\lambda^2 - \\lambda - 1 = 0"}</Tex>: <Tex>{"\\phi = \\frac{1 + \\sqrt{5}}{2}"}</Tex>{" "}
          and <Tex>{"\\frac{1 - \\sqrt{5}}{2}"}</Tex>, of size below 1. So <Tex>{"F_k"}</Tex> grows like{" "}
          <Tex>{"\\phi^k"}</Tex>, and the ratio of neighbours tends to <Tex>{"\\phi \\approx 1.618"}</Tex>.
        </p>
      </Example>
      <Definition term="Markov matrix">
        <p>
          A <em>Markov matrix</em> has no negative entries and each column adding up to 1: column <Tex>{"j"}</Tex> says
          how what is in state <Tex>{"j"}</Tex> spreads over the states in one step. It always has the eigenvalue 1,
          since its columns adding to 1 says <Tex>{"A^\\mathsf{T}(1, \\dots, 1) = (1, \\dots, 1)"}</Tex>, and{" "}
          <Tex>{"A"}</Tex> and <Tex>{"A^\\mathsf{T}"}</Tex> have the same characteristic polynomial. When every entry is
          positive, every other eigenvalue has size below 1, and <Tex>{"u_k"}</Tex> settles on the eigenvector for 1,
          the <em>steady state</em>, scaled to the starting total.
        </p>
      </Definition>
      <Example name="Two cities">
        <p>
          Each year 20 per cent of one city&rsquo;s people move to the other, and 30 per cent of the other&rsquo;s move
          back:
        </p>
        <TexBlock>
          {
            "A = \\begin{pmatrix} 0.8 & 0.3 \\\\ 0.2 & 0.7 \\end{pmatrix}, \\qquad (A - I)x = 0 \\text{ gives } x = (3, 2)."
          }
        </TexBlock>
        <p>
          The other eigenvalue is the trace minus 1, which is 0.5, so its part halves every year. Whatever the start,
          the cities head for three fifths and two fifths of the total.
        </p>
      </Example>
      <Interactive name="Power steps">
        <p className="text-body text-ink-secondary">
          Choose a process and step <Tex>{"u_{k+1} = Au_k"}</Tex> forward year by year. Watch the part along each
          eigenvector grow or shrink by its eigenvalue, and the direction of <Tex>{"u_k"}</Tex> settle.
        </p>
        <PowerSteps />
      </Interactive>
      <Gap>
        <p>
          <Tex>{"A^k = X\\Lambda^kX^{-1}"}</Tex>, never <Tex>{"X\\Lambda^kX"}</Tex> and never{" "}
          <Tex>{"X^k\\Lambda^k(X^{-1})^k"}</Tex>: only the middle factor is raised to the power, because each{" "}
          <Tex>{"X^{-1}X"}</Tex> in between cancels.
        </p>
      </Gap>
      <Check>
        <p>
          <Tex>{"A"}</Tex> has eigenvalue 1 with eigenvector <Tex>{"(1, 1)"}</Tex> and eigenvalue{" "}
          <Tex>{"\\tfrac{1}{2}"}</Tex> with eigenvector <Tex>{"(1, -1)"}</Tex>. Starting from{" "}
          <Tex>{"u_0 = (5, 1)"}</Tex>, what is <Tex>{"u_k"}</Tex>, and where does it head?
        </p>
        <Answer>
          <p>
            <Tex>{"(5, 1) = 3(1, 1) + 2(1, -1)"}</Tex>, so{" "}
            <Tex>{"u_k = 3(1, 1) + 2(\\tfrac{1}{2})^k(1, -1)"}</Tex>. The second part dies away, and{" "}
            <Tex>{"u_k"}</Tex> tends to <Tex>{"(3, 3)"}</Tex>.
          </p>
        </Answer>
      </Check>
      <Slot id="dg-powers" />

      <h2 className="text-h4">Prove it</h2>
      <Slot id="dg-prove" />

      <Next>
        <NextLesson id="la2-symmetric">
          Symmetric matrices, whose eigenvalues are always real and whose eigenvectors are perpendicular, so that{" "}
          <Tex>{"A = Q\\Lambda Q^\\mathsf{T}"}</Tex>; positive definite matrices; and the bowls and saddles of
          quadratic forms.
        </NextLesson>
        <p>
          <strong className="font-medium">Exploding and vanishing.</strong> A recurrent network applies the same weight
          matrix at every step, so signals passing back through many steps grow or die away with the powers of its
          eigenvalues. That is the trouble with long sequences that gated networks and attention were built to avoid.
        </p>
        <p>
          <strong className="font-medium">Random walks.</strong> A Markov matrix&rsquo;s steady state is where a long
          random walk spends its time. Sampling methods for difficult probability distributions are built on walks
          designed to have the wanted distribution as their steady state.
        </p>
      </Next>
    </>
  );
}

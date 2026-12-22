import {
  Answer,
  Check,
  Definition,
  Example,
  Gap,
  Interactive,
  Next,
  Picture,
  Principle,
  Proof,
  Table,
  Theorem,
} from "@/components/lesson/blocks";
import { TryIt } from "@/components/lesson/code-question";
import { NextLesson } from "@/components/lesson/next-lesson";
import { Slot } from "@/components/lesson/slot";
import { Tex, TexBlock } from "@/components/maths/tex";
import { SolverRace } from "@/components/viz/lazy";

/** Numerical methods and floating point, lesson 7: Jacobi and Gauss–Seidel, conjugate gradients, and preconditioning. */
export default function Body() {
  return (
    <>
      <p>
        Suppose you must solve a system for the temperature at a million points of a solid block, where each equation
        ties a point to its six neighbours. Written out, the matrix has <Tex>{"10^{12}"}</Tex> entries, but only seven
        million are not 0. Elimination would fill in most of those zeros as it goes, and run out of memory. One
        multiplication by the matrix takes only fourteen million operations. So use nothing but multiplications.
      </p>

      <h2 className="text-h4">Solve each equation for its own unknown</h2>
      <Definition term="Jacobi and Gauss–Seidel">
        <p>
          Start from any guess. Solve equation <Tex>{"i"}</Tex> for <Tex>{"x_i"}</Tex>, with the current values in all
          the other places:
        </p>
        <TexBlock>{"x_i \\leftarrow \\frac{1}{a_{ii}}\\Bigl(b_i - \\sum_{j \\ne i} a_{ij}x_j\\Bigr)"}</TexBlock>
        <p>
          <em>Jacobi</em> works out every new value from the old ones, and then replaces them all. <em>Gauss–Seidel</em>{" "}
          puts each new value to use at once.
        </p>
      </Definition>
      <Example name="Two sweeps by hand">
        <p>
          Solve <Tex>{"4x + y = 6"}</Tex> and <Tex>{"x + 2y = 5"}</Tex> from (0, 0). The answer is (1, 2).
        </p>
        <Table
          label="Jacobi and Gauss–Seidel on two equations"
          columns={["Sweep", "Jacobi", "Gauss–Seidel"]}
          rows={[
            ["1", "(1.5, 2.5)", "(1.5, 1.75)"],
            ["2", "(0.875, 1.75)", "(1.0625, 1.9688)"],
            ["3", "(1.0625, 2.0625)", "(1.0078, 1.9961)"],
          ]}
        />
      </Example>
      <p>
        When does this work? Write <Tex>{"D"}</Tex> for the diagonal of <Tex>{"A"}</Tex> and <Tex>{"\\mathbf e"}</Tex>{" "}
        for the error, the guess minus the answer. The answer satisfies every equation exactly. Subtract, and the{" "}
        <Tex>{"b_i"}</Tex> cancel. One step of Jacobi multiplies the error by a fixed matrix:
      </p>
      <TexBlock>{"\\mathbf e_{k+1} = G\\,\\mathbf e_k, \\qquad G = I - D^{-1}A"}</TexBlock>
      <Principle name="Convergence">
        <p>
          After <Tex>{"k"}</Tex> steps the error is <Tex>{"G^k\\mathbf e_0"}</Tex>. It goes to 0 from every start
          exactly when each eigenvalue of <Tex>{"G"}</Tex> has size below 1. The largest of those sizes is the{" "}
          <em>spectral radius</em> <Tex>{"\\rho(G)"}</Tex>, and in the long run each step multiplies the error by about{" "}
          <Tex>{"\\rho(G)"}</Tex>.
        </p>
      </Principle>
      <p>Eigenvalues are dearer than the solve itself. A test that you can read off the matrix is worth more.</p>
      <Theorem name="Strict diagonal dominance">
        <p>
          Suppose that in each row the diagonal entry is larger in size than all the others together:{" "}
          <Tex>{"\\sum_{j \\ne i}|a_{ij}| < |a_{ii}|"}</Tex>. Then Jacobi converges from every start, and each step
          multiplies the largest error by at most
        </p>
        <TexBlock>{"c = \\max_i \\frac{\\sum_{j \\ne i}|a_{ij}|}{|a_{ii}|} < 1."}</TexBlock>
      </Theorem>
      <Proof>
        <p>
          Let <Tex>{"E"}</Tex> be the size of the largest entry of the error before the step. The new error in place{" "}
          <Tex>{"i"}</Tex> is <Tex>{"-\\frac{1}{a_{ii}}\\sum_{j \\ne i}a_{ij}e_j"}</Tex>. By the triangle inequality its
          size is at most
        </p>
        <TexBlock>
          {
            "\\frac{\\sum_{j \\ne i}|a_{ij}||e_j|}{|a_{ii}|} \\le \\frac{\\sum_{j \\ne i}|a_{ij}|}{|a_{ii}|}\\,E \\le cE."
          }
        </TexBlock>
        <p>
          So after <Tex>{"k"}</Tex> steps no entry is off by more than <Tex>{"c^kE_0"}</Tex>, which goes to 0.
        </p>
      </Proof>
      <p>
        You will prove the same for Gauss–Seidel. It also converges for every symmetric positive definite matrix, and
        one sweep is often worth two of Jacobi&apos;s. But Jacobi can work out all its new values at the same moment, on
        as many cores as you have.
      </p>
      <TryIt id="it-try-jacobi">
        <p>
          Both systems have the answer (1, 2, 3). Watch the largest error in each. Then exchange rows of the second one
          until every diagonal entry is a 2, and see whether that is enough.
        </p>
      </TryIt>
      <Check>
        <p>
          Write the two equations of the example in the other order: <Tex>{"x + 2y = 5"}</Tex>, then{" "}
          <Tex>{"4x + y = 6"}</Tex>. What does Jacobi do now?
        </p>
        <Answer>
          <p>
            It runs away. The steps are <Tex>{"x \\leftarrow 5 - 2y"}</Tex> and <Tex>{"y \\leftarrow 6 - 4x"}</Tex>, so{" "}
            <Tex>{"G = \\begin{pmatrix} 0 & -2 \\\\ -4 & 0 \\end{pmatrix}"}</Tex>. Its eigenvalues are{" "}
            <Tex>{"\\pm\\sqrt 8"}</Tex>, and the error nearly triples at each step. As with pivoting, bring the large
            entries to the diagonal first.
          </p>
        </Answer>
      </Check>
      <Slot id="it-split" />

      <h2 className="text-h4">Directions that never undo each other</h2>
      <p>
        From here on let <Tex>{"A"}</Tex> be symmetric and positive definite. Then solving is minimising. The function
      </p>
      <TexBlock>
        {"q(\\mathbf x) = \\tfrac12\\mathbf x^{\\mathsf T}A\\mathbf x - \\mathbf b^{\\mathsf T}\\mathbf x"}
      </TexBlock>
      <p>
        has gradient <Tex>{"A\\mathbf x - \\mathbf b"}</Tex>, so its one minimum is the answer. The <em>residual</em>{" "}
        <Tex>{"\\mathbf r = \\mathbf b - A\\mathbf x"}</Tex> is the direction of steepest descent. But gradient descent
        zigzags across a long valley, and its steps grow in number with <Tex>{"\\kappa = \\kappa(A)"}</Tex>. Each step
        spoils some of what the last one gained.
      </p>
      <Definition term="Conjugate directions">
        <p>
          Two directions <Tex>{"\\mathbf p"}</Tex> and <Tex>{"\\mathbf s"}</Tex> are <em>conjugate</em> when{" "}
          <Tex>{"\\mathbf p^{\\mathsf T}A\\mathbf s = 0"}</Tex>. Moving along <Tex>{"\\mathbf s"}</Tex> then leaves the
          slope of <Tex>{"q"}</Tex> along <Tex>{"\\mathbf p"}</Tex> as it was.
        </p>
      </Definition>
      <Theorem name="Each direction once">
        <p>
          Let <Tex>{"\\mathbf p_0, \\dots, \\mathbf p_{n-1}"}</Tex> be non-zero and conjugate in pairs. Go to the
          minimum of <Tex>{"q"}</Tex> along each one in turn. After <Tex>{"n"}</Tex> steps you are at the answer.
        </p>
      </Theorem>
      <Proof>
        <p>
          Minimising along <Tex>{"\\mathbf p_k"}</Tex> makes the slope along it 0:{" "}
          <Tex>{"\\mathbf p_k^{\\mathsf T}\\mathbf r = 0"}</Tex> just after step <Tex>{"k"}</Tex>. A later step along{" "}
          <Tex>{"\\mathbf p_j"}</Tex> changes <Tex>{"\\mathbf r"}</Tex> by a multiple of <Tex>{"A\\mathbf p_j"}</Tex>,
          and <Tex>{"\\mathbf p_k^{\\mathsf T}A\\mathbf p_j = 0"}</Tex>, so this stays true. At the end{" "}
          <Tex>{"\\mathbf r"}</Tex> is orthogonal to all <Tex>{"n"}</Tex> directions.
        </p>
        <p>
          The directions are independent: if <Tex>{"\\sum_j c_j\\mathbf p_j = \\mathbf 0"}</Tex>, multiply by{" "}
          <Tex>{"\\mathbf p_k^{\\mathsf T}A"}</Tex> to get{" "}
          <Tex>{"c_k\\,\\mathbf p_k^{\\mathsf T}A\\mathbf p_k = 0"}</Tex>, so <Tex>{"c_k = 0"}</Tex>. So they span the
          whole space, and the only vector orthogonal to all of it is <Tex>{"\\mathbf r = \\mathbf 0"}</Tex>.
        </p>
      </Proof>
      <p>
        Conjugate gradients makes such directions as it goes. Each new one is the residual, plus just enough of the last
        direction to be conjugate to it. For symmetric <Tex>{"A"}</Tex> that makes it conjugate to all the earlier ones
        too, so none of them need be kept.
      </p>
      <Definition term="Conjugate gradients">
        <p>
          Start with <Tex>{"\\mathbf x = \\mathbf 0"}</Tex> and <Tex>{"\\mathbf p = \\mathbf r = \\mathbf b"}</Tex>.
          Repeat, until <Tex>{"\\|\\mathbf r\\|"}</Tex> is small enough:
        </p>
        <TexBlock>
          {
            "\\begin{aligned} \\alpha &= \\frac{\\mathbf r^{\\mathsf T}\\mathbf r}{\\mathbf p^{\\mathsf T}A\\mathbf p} \\\\ \\mathbf x &\\leftarrow \\mathbf x + \\alpha\\mathbf p \\\\ \\mathbf r' &= \\mathbf r - \\alpha A\\mathbf p \\\\ \\beta &= \\frac{\\mathbf r'^{\\mathsf T}\\mathbf r'}{\\mathbf r^{\\mathsf T}\\mathbf r} \\\\ \\mathbf p &\\leftarrow \\mathbf r' + \\beta\\mathbf p, \\quad \\mathbf r \\leftarrow \\mathbf r' \\end{aligned}"
          }
        </TexBlock>
        <p>
          Each step needs one multiplication by <Tex>{"A"}</Tex> and two dot products, and four vectors of memory.
        </p>
      </Definition>
      <Example name="Two unknowns, two steps">
        <p>
          <Tex>{"A = \\begin{pmatrix} 2 & 1 \\\\ 1 & 2 \\end{pmatrix}"}</Tex> and <Tex>{"\\mathbf b = (3, 0)"}</Tex>.
          First <Tex>{"A\\mathbf p = (6, 3)"}</Tex> and <Tex>{"\\alpha = \\frac{9}{18} = \\frac12"}</Tex>, so{" "}
          <Tex>{"\\mathbf x = (1.5, 0)"}</Tex> and <Tex>{"\\mathbf r' = (0, -1.5)"}</Tex>.
        </p>
        <p>
          Then <Tex>{"\\beta = \\frac{2.25}{9} = \\frac14"}</Tex> and <Tex>{"\\mathbf p = (0.75, -1.5)"}</Tex>, with{" "}
          <Tex>{"A\\mathbf p = (0, -2.25)"}</Tex> and <Tex>{"\\alpha = \\frac{2.25}{3.375} = \\frac23"}</Tex>. So{" "}
          <Tex>{"\\mathbf x = (2, -1)"}</Tex>, which is the exact answer.
        </p>
      </Example>
      <p>
        A million steps would be no use, though. What matters is how good the answer is long before that. Measured by
        how far <Tex>{"q"}</Tex> is above its minimum, the error after <Tex>{"k"}</Tex> steps satisfies
      </p>
      <TexBlock>
        {
          "\\sqrt{\\frac{q(\\mathbf x_k) - q_{\\min}}{q(\\mathbf x_0) - q_{\\min}}} \\le 2\\left(\\frac{\\sqrt\\kappa - 1}{\\sqrt\\kappa + 1}\\right)^{k}."
        }
      </TexBlock>
      <p>
        So the steps grow with <Tex>{"\\sqrt\\kappa"}</Tex>, as they do with well-tuned momentum. Here nothing has to be
        tuned: <Tex>{"\\alpha"}</Tex> and <Tex>{"\\beta"}</Tex> come out of dot products.
      </p>
      <Gap>
        <p>
          A small residual is not a small error. The relative error can be <Tex>{"\\kappa(A)"}</Tex> times the relative
          residual. And the dot products are long sums: on several machines they change in their last digits from run to
          run, and the number of steps can change with them.
        </p>
      </Gap>
      <Check>
        <p>
          With <Tex>{"\\kappa = 10{,}000"}</Tex>, about how many steps do gradient descent and conjugate gradients need
          to divide the error by <Tex>{"e"}</Tex>?
        </p>
        <Answer>
          <p>
            Gradient descent multiplies it by{" "}
            <Tex>{"\\frac{\\kappa - 1}{\\kappa + 1} \\approx 1 - \\frac{2}{\\kappa}"}</Tex> a step, so it needs about{" "}
            <Tex>{"\\frac\\kappa2 = 5000"}</Tex> steps. Conjugate gradients has <Tex>{"\\sqrt\\kappa = 100"}</Tex> in
            place of <Tex>{"\\kappa"}</Tex>: about 50.
          </p>
        </Answer>
      </Check>
      <Slot id="it-cg" />

      <h2 className="text-h4">Change the system, keep the answer</h2>
      <p>
        If the steps depend on <Tex>{"\\kappa"}</Tex>, make <Tex>{"\\kappa"}</Tex> smaller. Multiply both sides by an
        invertible matrix and the answer does not change.
      </p>
      <Definition term="Preconditioner">
        <p>
          A symmetric positive definite <Tex>{"M"}</Tex> that is close to <Tex>{"A"}</Tex> and easy to solve with. We
          solve <Tex>{"M^{-1}A\\mathbf x = M^{-1}\\mathbf b"}</Tex> in place of <Tex>{"A\\mathbf x = \\mathbf b"}</Tex>.
        </p>
      </Definition>
      <p>
        <Tex>{"M^{-1}A"}</Tex> is not symmetric, but with <Tex>{"M = LL^{\\mathsf T}"}</Tex> it has the same eigenvalues
        as <Tex>{"L^{-1}AL^{-\\mathsf T}"}</Tex>, which is. Their ratio takes the place of <Tex>{"\\kappa"}</Tex> in the
        bound. In the method almost nothing changes: once a step, solve <Tex>{"M\\mathbf z = \\mathbf r"}</Tex>, and use{" "}
        <Tex>{"\\mathbf z"}</Tex> for the direction.
      </p>
      <TexBlock>
        {
          "\\begin{aligned} \\alpha &= \\frac{\\mathbf r^{\\mathsf T}\\mathbf z}{\\mathbf p^{\\mathsf T}A\\mathbf p}, \\qquad \\beta = \\frac{\\mathbf r'^{\\mathsf T}\\mathbf z'}{\\mathbf r^{\\mathsf T}\\mathbf z}, \\\\ \\mathbf p &\\leftarrow \\mathbf z' + \\beta\\mathbf p \\end{aligned}"
        }
      </TexBlock>
      <Example name="Units">
        <p>
          In <Tex>{"A = \\begin{pmatrix} 1 & 5 \\\\ 5 & 100 \\end{pmatrix}"}</Tex> the second unknown is measured in a
          unit ten times too large, and <Tex>{"\\kappa(A) \\approx 134"}</Tex>. Take <Tex>{"M"}</Tex> to be the
          diagonal. With <Tex>{"L = \\operatorname{diag}(1, 10)"}</Tex>,
        </p>
        <TexBlock>{"L^{-1}AL^{-\\mathsf T} = \\begin{pmatrix} 1 & 0.5 \\\\ 0.5 & 1 \\end{pmatrix}."}</TexBlock>
        <p>
          Its eigenvalues are 1.5 and 0.5, so <Tex>{"\\kappa"}</Tex> has gone down to 3, for the price of two divisions.
        </p>
      </Example>
      <Table
        label="Preconditioners"
        columns={["Preconditioner", "What a step costs more", "What it does"]}
        rows={[
          ["The identity", "nothing", "nothing"],
          ["The diagonal of A", "n divisions", "takes away bad units"],
          [
            "An incomplete Cholesky factor, with entries kept only where A has them",
            "two sparse triangular solves",
            "often cuts the steps many times over",
          ],
          ["A itself", "the whole problem", "one step is enough"],
        ]}
      />
      <Picture>
        <p>
          The level curves of <Tex>{"q"}</Tex> are long thin ellipses. Preconditioning looks at them through a lens that
          squeezes the long way until they are nearly round. In a round bowl the steepest way down points straight at
          the bottom.
        </p>
      </Picture>
      <p>
        You have met the idea twice. Loss scaling changed the unit of the gradients and changed it back at the end. Adam
        divides each part of its step by the usual size of that part of the gradient: a diagonal preconditioner,
        estimated on the way.
      </p>
      <Interactive name="Four solvers on one system">
        <p className="text-body text-ink-secondary">
          Forty unknowns, each tied to its neighbours. Count the steps each solver takes to a millionth. Then weaken the
          diagonal, then spoil the units, and see which solvers mind.
        </p>
        <SolverRace />
      </Interactive>
      <Check>
        <p>
          You factor <Tex>{"A"}</Tex> in fp16, quickly and roughly. Of what use are those factors if you want the answer
          in fp64?
        </p>
        <Answer>
          <p>
            Their product <Tex>{"M = LU"}</Tex> is close to <Tex>{"A"}</Tex> and easy to solve with. Repeat{" "}
            <Tex>{"\\mathbf x \\leftarrow \\mathbf x + M^{-1}(\\mathbf b - A\\mathbf x)"}</Tex>, with the residual
            worked out in fp64. Each round adds a few right digits, as long as <Tex>{"\\kappa(A)"}</Tex> is not too
            large for fp16. This is <em>iterative refinement</em>: mixed precision for linear systems. With{" "}
            <Tex>{"M = D"}</Tex> the same line is Jacobi.
          </p>
        </Answer>
      </Check>
      <p>
        One warning from the last lesson holds here too. For least squares you can run conjugate gradients on the normal
        equations without ever forming <Tex>{"A^{\\mathsf T}A"}</Tex>, but the condition number is still squared, and
        the steps then grow with <Tex>{"\\kappa(A)"}</Tex> itself.
      </p>
      <Slot id="it-precondition" />

      <h2 className="text-h4">Prove it</h2>
      <Slot id="it-prove" />

      <Next>
        <NextLesson id="nm-odes">
          So far the answer has been a list of numbers. In the next lesson it is a curve, and all you are told is its
          slope at each point. The question of whether errors shrink or grow from step to step comes back, and it
          decides how long a step may be.
        </NextLesson>
        <p>
          <strong className="font-medium">Newton&apos;s method without the Hessian.</strong> A Newton step solves a
          system with the Hessian of a network, far too large to store. Automatic differentiation can multiply it by a
          vector, and that is all conjugate gradients asks for.
        </p>
        <p>
          <strong className="font-medium">Gaussian processes on a GPU.</strong> For large sets of data, libraries such
          as GPyTorch replace the Cholesky factor by preconditioned conjugate gradients, which is made of matrix
          products and so suits the hardware.
        </p>
      </Next>
    </>
  );
}

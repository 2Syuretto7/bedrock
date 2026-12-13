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
import { LeastSquaresBowl } from "@/components/viz/lazy";

/** Multivariable and matrix calculus, lesson 5: derivatives with respect to vectors and matrices. */
export default function Body() {
  return (
    <>
      <p>
        A network&rsquo;s loss depends on weight matrices with millions of entries. Differentiating it one entry at a
        time, with indices, is slow and error-prone. Matrix calculus keeps the vectors and matrices whole: the answers
        are vectors and matrices too, found by a few rules and checked by their shapes.
      </p>

      <h2 className="text-h4">Shapes and layouts</h2>
      <Definition term="Derivatives of a number">
        <p>
          For a number <Tex>{"f"}</Tex> that depends on a vector <Tex>{"x \\in \\mathbb{R}^n"}</Tex>, the gradient{" "}
          <Tex>{"\\frac{\\partial f}{\\partial x} = \\nabla f"}</Tex> is the column of the <Tex>{"n"}</Tex> partial
          derivatives. For a number that depends on a matrix <Tex>{"X"}</Tex>,{" "}
          <Tex>{"\\frac{\\partial f}{\\partial X}"}</Tex> is the matrix of the same shape as <Tex>{"X"}</Tex>, with
          entries
        </p>
        <TexBlock>
          {"\\left(\\frac{\\partial f}{\\partial X}\\right)_{ij} = \\frac{\\partial f}{\\partial X_{ij}}."}
        </TexBlock>
      </Definition>
      <Principle name="A gradient has the shape of its variable">
        <p>
          This is the convention of machine learning and its libraries, and it is what makes a step of gradient descent,{" "}
          <Tex>{"W \\leftarrow W - \\eta\\, \\frac{\\partial L}{\\partial W}"}</Tex>, make sense: the two sides have the
          same shape. For a vector that depends on a vector, <Tex>{"y = g(x)"}</Tex> with{" "}
          <Tex>{"y \\in \\mathbb{R}^m"}</Tex>, the derivative is the Jacobian, <Tex>{"m \\times n"}</Tex>, a row for
          each output.
        </p>
      </Principle>
      <Example name="Every entry at once">
        <p>
          For <Tex>{"f(X) = X_{11}X_{22} - X_{12}X_{21}"}</Tex>, the determinant of a 2 by 2 matrix,
        </p>
        <TexBlock>
          {"\\frac{\\partial f}{\\partial X} = \\begin{pmatrix} X_{22} & -X_{21} \\\\ -X_{12} & X_{11} \\end{pmatrix}."}
        </TexBlock>
        <p>
          Each entry says how fast the determinant changes as that one entry of <Tex>{"X"}</Tex> moves.
        </p>
      </Example>
      <Principle name="Layouts">
        <p>
          Books disagree on how to lay out <Tex>{"\\frac{\\partial y}{\\partial x}"}</Tex> for vectors. The{" "}
          <em>numerator layout</em> used here gives it a row for each entry of <Tex>{"y"}</Tex>, the Jacobian; the{" "}
          <em>denominator layout</em> gives it a row for each entry of <Tex>{"x"}</Tex>, its transpose. Neither is
          wrong; mixing them is. Before trusting a formula from elsewhere, check which layout it uses by checking its
          shapes.
        </p>
      </Principle>
      <Gap>
        <p>
          The Jacobian of a function to <Tex>{"\\mathbb{R}"}</Tex> is a <Tex>{"1 \\times n"}</Tex> row; the gradient is
          the same numbers as a column. In a chain of products, a shape that fails to match is the surest sign of a
          slip.
        </p>
      </Gap>
      <Check>
        <p>
          <Tex>{"f(x) = x_1x_2 + x_3^2"}</Tex> for <Tex>{"x \\in \\mathbb{R}^3"}</Tex>. Write down{" "}
          <Tex>{"\\nabla f"}</Tex>, and say what shape the Jacobian of <Tex>{"f"}</Tex> is.
        </p>
        <Answer>
          <p>
            <Tex>{"\\nabla f = (x_2, x_1, 2x_3)"}</Tex>, a column of 3 entries, the shape of <Tex>{"x"}</Tex>. The
            Jacobian is the same three numbers as a row, 1 by 3.
          </p>
        </Answer>
      </Check>
      <Slot id="mc-layout" />

      <h2 className="text-h4">Gradients by hand</h2>
      <Theorem name="Linear and quadratic forms">
        <p>
          For a vector <Tex>{"a"}</Tex> and a square matrix <Tex>{"A"}</Tex>,
        </p>
        <TexBlock>
          {"\\nabla(a^{\\mathsf T}x) = a, \\qquad \\nabla(x^{\\mathsf T}Ax) = (A + A^{\\mathsf T})\\,x,"}
        </TexBlock>
        <p>
          which is <Tex>{"2Ax"}</Tex> when <Tex>{"A"}</Tex> is symmetric.
        </p>
      </Theorem>
      <Proof>
        <p>
          <Tex>{"a^{\\mathsf T}x = \\sum_i a_i x_i"}</Tex>, whose derivative in <Tex>{"x_k"}</Tex> is <Tex>{"a_k"}</Tex>
          . And <Tex>{"x^{\\mathsf T}Ax = \\sum_{i,j} A_{ij}x_ix_j"}</Tex>. By the product rule, the derivative of{" "}
          <Tex>{"x_ix_j"}</Tex> in <Tex>{"x_k"}</Tex> is <Tex>{"x_j"}</Tex> when <Tex>{"i = k"}</Tex> plus{" "}
          <Tex>{"x_i"}</Tex> when <Tex>{"j = k"}</Tex> (both, giving <Tex>{"2x_k"}</Tex>, when <Tex>{"i = j = k"}</Tex>
          ). So the derivative in <Tex>{"x_k"}</Tex> is{" "}
          <Tex>{"\\sum_j A_{kj}x_j + \\sum_i A_{ik}x_i = (Ax)_k + (A^{\\mathsf T}x)_k"}</Tex>.
        </p>
      </Proof>
      <Principle name="Least squares">
        <p>
          Multiplying out,{" "}
          <Tex>{"\\|Ax - b\\|^2 = x^{\\mathsf T}A^{\\mathsf T}Ax - 2b^{\\mathsf T}Ax + b^{\\mathsf T}b"}</Tex>. The
          first term is a quadratic form with the symmetric matrix <Tex>{"A^{\\mathsf T}A"}</Tex>, and the second is
          linear, with <Tex>{"a = A^{\\mathsf T}b"}</Tex>. So
        </p>
        <TexBlock>
          {"\\nabla \\|Ax - b\\|^2 = 2A^{\\mathsf T}Ax - 2A^{\\mathsf T}b = 2A^{\\mathsf T}(Ax - b),"}
        </TexBlock>
        <p>
          and its Hessian is <Tex>{"2A^{\\mathsf T}A"}</Tex>. Setting the gradient to 0 gives the normal equations{" "}
          <Tex>{"A^{\\mathsf T}Ax = A^{\\mathsf T}b"}</Tex> again, found this time by calculus.
        </p>
      </Principle>
      <Principle name="Matrix variables">
        <p>
          <Tex>{"a^{\\mathsf T}Xb = \\sum_{i,j} a_iX_{ij}b_j"}</Tex>, whose derivative in <Tex>{"X_{ij}"}</Tex> is{" "}
          <Tex>{"a_ib_j"}</Tex>, so <Tex>{"\\frac{\\partial}{\\partial X}(a^{\\mathsf T}Xb) = ab^{\\mathsf T}"}</Tex>.
          And <Tex>{"\\operatorname{tr}(AX) = \\sum_{i,j} A_{ji}X_{ij}"}</Tex>, so{" "}
          <Tex>{"\\frac{\\partial}{\\partial X}\\operatorname{tr}(AX) = A^{\\mathsf T}"}</Tex>.
        </p>
      </Principle>
      <Example name="Ridge regression">
        <p>
          Adding a penalty, <Tex>{"\\|Ax - b\\|^2 + \\lambda\\|x\\|^2"}</Tex> has gradient{" "}
          <Tex>{"2A^{\\mathsf T}(Ax - b) + 2\\lambda x"}</Tex>, which is 0 when{" "}
          <Tex>{"(A^{\\mathsf T}A + \\lambda I)x = A^{\\mathsf T}b"}</Tex>. For <Tex>{"\\lambda > 0"}</Tex> the matrix
          is positive definite, so there is always exactly one solution.
        </p>
      </Example>
      <Interactive name="The least squares bowl">
        <p className="text-body text-ink-secondary">
          The squared error of a small least squares problem, over its two unknowns. Move the point and watch the
          gradient <Tex>{"2A^{\\mathsf T}(Ax - b)"}</Tex>: at right angles to the level curve, pointing away from the
          minimiser, and 0 only there.
        </p>
        <LeastSquaresBowl />
      </Interactive>
      <Gap>
        <p>
          <Tex>{"\\nabla(x^{\\mathsf T}Ax)"}</Tex> is <Tex>{"2Ax"}</Tex> only when <Tex>{"A"}</Tex> is symmetric. In
          general it is <Tex>{"(A + A^{\\mathsf T})x"}</Tex>: the quadratic form sees only the symmetric part of{" "}
          <Tex>{"A"}</Tex>.
        </p>
      </Gap>
      <Check>
        <p>
          What is <Tex>{"\\nabla(x^{\\mathsf T}x)"}</Tex> at <Tex>{"x = (1, 2, 3)"}</Tex>?
        </p>
        <Answer>
          <p>
            <Tex>{"x^{\\mathsf T}x = x^{\\mathsf T}Ix"}</Tex>, with gradient <Tex>{"2x = (2, 4, 6)"}</Tex>.
          </p>
        </Answer>
      </Check>
      <Slot id="mc-identities" />

      <h2 className="text-h4">Differentials and the trace</h2>
      <Definition term="The differential">
        <p>
          The <em>differential</em> <Tex>{"df"}</Tex> is the linear part of <Tex>{"f(X + dX) - f(X)"}</Tex>: the total
          derivative applied to a small change <Tex>{"dX"}</Tex>. Differentials obey the familiar rules, with the order
          of matrix factors kept:
        </p>
        <TexBlock>
          {"d(X + Y) = dX + dY, \\qquad d(XY) = dX\\,Y + X\\,dY, \\qquad d(X^{\\mathsf T}) = (dX)^{\\mathsf T}."}
        </TexBlock>
      </Definition>
      <Principle name="The trace trick">
        <p>
          <Tex>{"\\operatorname{tr}(G^{\\mathsf T}dX) = \\sum_{i,j} G_{ij}\\,dX_{ij}"}</Tex>. So if the differential of
          a number can be written as <Tex>{"df = \\operatorname{tr}(G^{\\mathsf T}dX)"}</Tex>, then{" "}
          <Tex>{"\\frac{\\partial f}{\\partial X} = G"}</Tex>. To bring it to that form, use that a number is its own
          trace and that the trace is cyclic, <Tex>{"\\operatorname{tr}(ABC) = \\operatorname{tr}(CAB)"}</Tex>.
        </p>
      </Principle>
      <Theorem name="The differential of the inverse">
        <p>
          Where <Tex>{"X"}</Tex> is invertible, <Tex>{"d(X^{-1}) = -X^{-1}\\,dX\\,X^{-1}"}</Tex>.
        </p>
      </Theorem>
      <Proof>
        <p>
          The entries of <Tex>{"X^{-1}"}</Tex> are cofactors divided by <Tex>{"\\det X"}</Tex>, smooth functions of the
          entries of <Tex>{"X"}</Tex> wherever <Tex>{"\\det X \\neq 0"}</Tex>, so <Tex>{"X^{-1}"}</Tex> has a
          differential. Differentiate <Tex>{"XX^{-1} = I"}</Tex> by the product rule:{" "}
          <Tex>{"dX\\,X^{-1} + X\\,d(X^{-1}) = 0"}</Tex>, since <Tex>{"I"}</Tex> is constant. Multiplying on the left by{" "}
          <Tex>{"X^{-1}"}</Tex> gives <Tex>{"d(X^{-1}) = -X^{-1}\\,dX\\,X^{-1}"}</Tex>.
        </p>
      </Proof>
      <Principle name="The log determinant">
        <p>
          To first order <Tex>{"\\det(I + E) = 1 + \\operatorname{tr} E"}</Tex>: every other term of the determinant
          multiplies two or more entries of <Tex>{"E"}</Tex>. So{" "}
          <Tex>
            {"\\det(X + dX) = \\det X \\det(I + X^{-1}dX) \\approx \\det X\\,(1 + \\operatorname{tr}(X^{-1}dX))"}
          </Tex>
          , and where <Tex>{"\\det X > 0"}</Tex>,
        </p>
        <TexBlock>
          {
            "d \\log \\det X = \\operatorname{tr}(X^{-1}dX), \\qquad \\frac{\\partial}{\\partial X} \\log \\det X = X^{-\\mathsf T}."
          }
        </TexBlock>
      </Principle>
      <Example name="A bilinear form in the inverse">
        <p>
          For <Tex>{"f(X) = a^{\\mathsf T}X^{-1}b"}</Tex>,{" "}
          <Tex>
            {"df = -a^{\\mathsf T}X^{-1}\\,dX\\,X^{-1}b = \\operatorname{tr}(-X^{-1}ba^{\\mathsf T}X^{-1}\\,dX)"}
          </Tex>
          , moving the last factor to the front, so{" "}
          <Tex>{"\\frac{\\partial f}{\\partial X} = -X^{-\\mathsf T}ab^{\\mathsf T}X^{-\\mathsf T}"}</Tex>.
        </p>
      </Example>
      <Gap>
        <p>
          Matrices do not commute, so <Tex>{"d(X^2) = dX\\,X + X\\,dX"}</Tex>, not <Tex>{"2X\\,dX"}</Tex>. The trace is
          cyclic but not symmetric: <Tex>{"\\operatorname{tr}(ABC) = \\operatorname{tr}(CAB)"}</Tex>, but not in general{" "}
          <Tex>{"\\operatorname{tr}(ACB)"}</Tex>.
        </p>
      </Gap>
      <Check>
        <p>
          Use the trace trick to find <Tex>{"\\frac{\\partial}{\\partial X}\\operatorname{tr}(X^2)"}</Tex>.
        </p>
        <Answer>
          <p>
            <Tex>{"d\\operatorname{tr}(X^2) = \\operatorname{tr}(dX\\,X + X\\,dX) = 2\\operatorname{tr}(X\\,dX)"}</Tex>{" "}
            by cyclicity, so <Tex>{"G^{\\mathsf T} = 2X"}</Tex> and the gradient is <Tex>{"2X^{\\mathsf T}"}</Tex>.
          </p>
        </Answer>
      </Check>
      <Slot id="mc-differentials" />

      <h2 className="text-h4">Prove it</h2>
      <Slot id="mc-prove" />

      <Next>
        <NextLesson id="mv-backpropagation">
          Backpropagation: a network as a graph of simple steps, the chain rule run backwards through it, and the
          gradients of a layer&rsquo;s input and weights, <Tex>{"W^{\\mathsf T}\\delta"}</Tex> and{" "}
          <Tex>{"\\delta x^{\\mathsf T}"}</Tex>, that this lesson&rsquo;s rules give.
        </NextLesson>
        <p>
          <strong className="font-medium">Gaussian models.</strong> The log likelihood of a Gaussian has a{" "}
          <Tex>{"\\log\\det\\Sigma"}</Tex> and a <Tex>{"\\Sigma^{-1}"}</Tex>, and the rules here find the covariance
          that maximises it: the sample covariance matrix.
        </p>
      </Next>
    </>
  );
}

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
import { GramSchmidtSteps } from "@/components/viz/lazy";

/** Linear algebra II, lesson 8: orthonormal bases, Gram–Schmidt and A = QR. */
export default function Body() {
  return (
    <>
      <p>
        Projection and least squares both ran through <Tex>{"(A^\\mathsf{T}A)^{-1}"}</Tex>: a matrix to form and a
        system to solve. When the columns of <Tex>{"A"}</Tex> are perpendicular unit vectors,{" "}
        <Tex>{"A^\\mathsf{T}A"}</Tex> is the identity and all of that disappears. This lesson is about such bases, and
        about making one from any basis you are given.
      </p>

      <h2 className="text-h4">Orthonormal bases</h2>
      <Definition term="Orthonormal vectors">
        <p>
          Vectors <Tex>{"q_1, \\dots, q_n"}</Tex> are <em>orthonormal</em> when each has length 1 and each pair is
          perpendicular: <Tex>{"q_i^\\mathsf{T}q_j"}</Tex> is 1 when <Tex>{"i = j"}</Tex> and 0 otherwise. Put in the
          columns of a matrix <Tex>{"Q"}</Tex>, that says <Tex>{"Q^\\mathsf{T}Q = I"}</Tex>. A square <Tex>{"Q"}</Tex>{" "}
          with orthonormal columns is an <em>orthogonal matrix</em>, and its inverse is its transpose:{" "}
          <Tex>{"Q^{-1} = Q^\\mathsf{T}"}</Tex>.
        </p>
      </Definition>
      <Theorem name="Orthogonal matrices keep lengths and angles">
        <p>
          If <Tex>{"Q^\\mathsf{T}Q = I"}</Tex>, then <Tex>{"(Qx)^\\mathsf{T}(Qy) = x^\\mathsf{T}y"}</Tex> for all{" "}
          <Tex>{"x"}</Tex> and <Tex>{"y"}</Tex>, and in particular <Tex>{"\\|Qx\\| = \\|x\\|"}</Tex>.
        </p>
      </Theorem>
      <Proof>
        <p>
          <Tex>{"(Qx)^\\mathsf{T}(Qy) = x^\\mathsf{T}Q^\\mathsf{T}Qy = x^\\mathsf{T}Iy = x^\\mathsf{T}y"}</Tex>. Taking{" "}
          <Tex>{"y = x"}</Tex> gives <Tex>{"\\|Qx\\|^2 = \\|x\\|^2"}</Tex>. Dot products and lengths are kept, so the
          angles they fix are kept too.
        </p>
      </Proof>
      <Principle name="Everything is a dot product">
        <p>
          In an orthonormal basis of <Tex>{"\\mathbb{R}^n"}</Tex>, the coordinates of <Tex>{"v"}</Tex> are{" "}
          <Tex>{"q_i^\\mathsf{T}v"}</Tex>: dotting <Tex>{"v = c_1q_1 + \\dots + c_nq_n"}</Tex> with <Tex>{"q_i"}</Tex>{" "}
          leaves <Tex>{"c_i"}</Tex> alone. And when <Tex>{"Q"}</Tex> has orthonormal columns, the normal equations{" "}
          <Tex>{"Q^\\mathsf{T}Q\\hat{x} = Q^\\mathsf{T}b"}</Tex> say <Tex>{"\\hat{x} = Q^\\mathsf{T}b"}</Tex>, and the
          projection onto its column space is <Tex>{"P = QQ^\\mathsf{T}"}</Tex>.
        </p>
      </Principle>
      <Example name="An orthonormal basis of the plane">
        <p>
          <Tex>{"q_1 = (\\tfrac{3}{5}, \\tfrac{4}{5})"}</Tex> and <Tex>{"q_2 = (-\\tfrac{4}{5}, \\tfrac{3}{5})"}</Tex>{" "}
          are unit vectors with dot product 0. The coordinates of <Tex>{"v = (5, 0)"}</Tex> in this basis are{" "}
          <Tex>{"q_1^\\mathsf{T}v = 3"}</Tex> and <Tex>{"q_2^\\mathsf{T}v = -4"}</Tex>, with no system to solve, and
          indeed <Tex>{"3q_1 - 4q_2 = (5, 0)"}</Tex>. The matrix with columns <Tex>{"q_1"}</Tex> and <Tex>{"q_2"}</Tex>{" "}
          is a rotation.
        </p>
      </Example>
      <Gap>
        <p>
          <Tex>{"Q^\\mathsf{T}Q = I"}</Tex> always, but <Tex>{"QQ^\\mathsf{T} = I"}</Tex> only when <Tex>{"Q"}</Tex> is
          square. A tall <Tex>{"Q"}</Tex> with orthonormal columns has <Tex>{"QQ^\\mathsf{T}"}</Tex> equal to the
          projection onto its column space. And an orthogonal matrix has orthonormal columns, not merely perpendicular
          ones.
        </p>
      </Gap>
      <Check>
        <p>
          Is <Tex>{"Q = \\frac{1}{3}\\begin{pmatrix} 1 & 2 & 2 \\\\ 2 & 1 & -2 \\\\ 2 & -2 & 1 \\end{pmatrix}"}</Tex> an
          orthogonal matrix? If so, what is its inverse?
        </p>
        <Answer>
          <p>
            Each column has length <Tex>{"\\sqrt{1 + 4 + 4}/3 = 1"}</Tex>, and each pair of columns has dot product 0,
            for example <Tex>{"(2 + 2 - 4)/9"}</Tex>. So it is orthogonal, and <Tex>{"Q^{-1} = Q^\\mathsf{T}"}</Tex>,
            which here is <Tex>{"Q"}</Tex> itself, since <Tex>{"Q"}</Tex> is symmetric.
          </p>
        </Answer>
      </Check>
      <Slot id="gs-orthonormal" />

      <h2 className="text-h4">Gram–Schmidt and QR</h2>
      <Principle name="Gram–Schmidt">
        <p>
          Start from independent vectors <Tex>{"a_1, \\dots, a_n"}</Tex>. Take each in turn, subtract its projections
          onto the unit vectors already made, and divide what is left by its length:
        </p>
        <TexBlock>
          {
            "A_k = a_k - (q_1^\\mathsf{T}a_k)\\,q_1 - \\dots - (q_{k-1}^\\mathsf{T}a_k)\\,q_{k-1}, \\qquad q_k = \\frac{A_k}{\\|A_k\\|}."
          }
        </TexBlock>
        <p>
          Each <Tex>{"A_k"}</Tex> is perpendicular to the <Tex>{"q"}</Tex>&rsquo;s before it, and the first{" "}
          <Tex>{"k"}</Tex> of the <Tex>{"q"}</Tex>&rsquo;s span the same space as the first <Tex>{"k"}</Tex> of the{" "}
          <Tex>{"a"}</Tex>&rsquo;s. <Tex>{"A_k"}</Tex> is never 0, because <Tex>{"a_k"}</Tex> is not a combination of
          the vectors before it.
        </p>
      </Principle>
      <Example name="Two vectors in three dimensions">
        <p>
          Take <Tex>{"a_1 = (1, 2, 2)"}</Tex>, of length 3, and <Tex>{"a_2 = (3, 3, 0)"}</Tex>. Then{" "}
          <Tex>{"q_1 = \\tfrac{1}{3}(1, 2, 2)"}</Tex>, and <Tex>{"q_1^\\mathsf{T}a_2 = 3"}</Tex>, so
        </p>
        <TexBlock>
          {"A_2 = (3, 3, 0) - 3 \\cdot \\tfrac{1}{3}(1, 2, 2) = (2, 1, -2), \\qquad q_2 = \\tfrac{1}{3}(2, 1, -2)."}
        </TexBlock>
        <p>
          Read backwards, <Tex>{"a_1 = 3q_1"}</Tex> and <Tex>{"a_2 = 3q_1 + 3q_2"}</Tex>:
        </p>
        <TexBlock>
          {
            "\\begin{pmatrix} 1 & 3 \\\\ 2 & 3 \\\\ 2 & 0 \\end{pmatrix} = \\frac{1}{3}\\begin{pmatrix} 1 & 2 \\\\ 2 & 1 \\\\ 2 & -2 \\end{pmatrix}\\begin{pmatrix} 3 & 3 \\\\ 0 & 3 \\end{pmatrix}."
          }
        </TexBlock>
      </Example>
      <Theorem name="A = QR">
        <p>
          Every matrix <Tex>{"A"}</Tex> with independent columns is <Tex>{"A = QR"}</Tex>, where <Tex>{"Q"}</Tex> has
          orthonormal columns and <Tex>{"R"}</Tex> is square, upper triangular, with positive diagonal entries.
        </p>
      </Theorem>
      <Proof>
        <p>
          Run Gram–Schmidt on the columns. Rearranging its formula,{" "}
          <Tex>{"a_k = (q_1^\\mathsf{T}a_k)q_1 + \\dots + (q_{k-1}^\\mathsf{T}a_k)q_{k-1} + \\|A_k\\|\\,q_k"}</Tex>, a
          combination of <Tex>{"q_1, \\dots, q_k"}</Tex> alone. So column <Tex>{"k"}</Tex> of <Tex>{"A"}</Tex> is{" "}
          <Tex>{"Q"}</Tex> times a column with entries <Tex>{"q_i^\\mathsf{T}a_k"}</Tex> above the diagonal,{" "}
          <Tex>{"\\|A_k\\| > 0"}</Tex> on it and 0 below it. Those columns make <Tex>{"R"}</Tex>.
        </p>
      </Proof>
      <Principle name="Least squares by QR">
        <p>
          With <Tex>{"A = QR"}</Tex>, <Tex>{"A^\\mathsf{T}A = R^\\mathsf{T}Q^\\mathsf{T}QR = R^\\mathsf{T}R"}</Tex>, and
          the normal equations <Tex>{"R^\\mathsf{T}R\\hat{x} = R^\\mathsf{T}Q^\\mathsf{T}b"}</Tex> reduce to{" "}
          <Tex>{"R\\hat{x} = Q^\\mathsf{T}b"}</Tex>, solved by back substitution. Forming <Tex>{"A^\\mathsf{T}A"}</Tex>{" "}
          squares any trouble in <Tex>{"A"}</Tex>&rsquo;s numbers; working with <Tex>{"Q"}</Tex> and <Tex>{"R"}</Tex>{" "}
          does not.
        </p>
      </Principle>
      <Interactive name="Gram–Schmidt steps">
        <p className="text-body text-ink-secondary">
          Pick two vectors and step through Gram–Schmidt: normalise the first, subtract the second&rsquo;s projection
          onto it, then normalise what is left. The entries of <Tex>{"R"}</Tex> fill in as you go.
        </p>
        <GramSchmidtSteps />
      </Interactive>
      <Gap>
        <p>
          The coefficient <Tex>{"q_i^\\mathsf{T}a_k"}</Tex> is right only because <Tex>{"q_i"}</Tex> has length 1. If
          you put off normalising, subtract <Tex>{"\\frac{A_i^\\mathsf{T}a_k}{A_i^\\mathsf{T}A_i}A_i"}</Tex> instead,
          dividing by the length squared.
        </p>
      </Gap>
      <Check>
        <p>
          Apply Gram–Schmidt to <Tex>{"a_1 = (0, 2)"}</Tex> and then <Tex>{"a_2 = (1, 1)"}</Tex>, and write down{" "}
          <Tex>{"R"}</Tex>.
        </p>
        <Answer>
          <p>
            <Tex>{"q_1 = (0, 1)"}</Tex> and <Tex>{"\\|a_1\\| = 2"}</Tex>. Then <Tex>{"q_1^\\mathsf{T}a_2 = 1"}</Tex>, so{" "}
            <Tex>{"A_2 = (1, 1) - (0, 1) = (1, 0) = q_2"}</Tex>, of length 1. So{" "}
            <Tex>{"R = \\begin{pmatrix} 2 & 1 \\\\ 0 & 1 \\end{pmatrix}"}</Tex>.
          </p>
        </Answer>
      </Check>
      <Slot id="gs-qr" />

      <h2 className="text-h4">Prove it</h2>
      <Slot id="gs-prove" />

      <Next>
        <NextLesson id="la2-eigenvalues">
          Directions that a matrix only stretches, <Tex>{"Ax = \\lambda x"}</Tex>, and how{" "}
          <Tex>{"\\det(A - \\lambda I) = 0"}</Tex> finds every stretch factor at once.
        </NextLesson>
        <p>
          <strong className="font-medium">How computers do it.</strong> Least squares in numerical libraries runs on QR,
          not on the normal equations, and the standard method for finding eigenvalues repeats a QR factorisation over
          and over.
        </p>
        <p>
          <strong className="font-medium">Deep networks.</strong> Starting a deep network&rsquo;s weight matrices as
          orthogonal matrices keeps the lengths of signals passing through many layers from growing or shrinking at the
          start of training, for the reason in the theorem above.
        </p>
      </Next>
    </>
  );
}

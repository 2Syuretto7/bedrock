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
import { BasisCoordinates } from "@/components/viz/lazy";

/** Linear algebra II, lesson 5: linear maps between vector spaces and change of basis. */
export default function Body() {
  return (
    <>
      <p>
        A matrix turned vectors of <Tex>{"\\mathbb{R}^n"}</Tex> into vectors of <Tex>{"\\mathbb{R}^m"}</Tex>, and every
        map between them that keeps sums and multiples turned out to be a matrix, its columns where the unit vectors
        land. Vector spaces are wider than <Tex>{"\\mathbb{R}^n"}</Tex>, and bases are not only the unit vectors. This
        lesson lets both go: any map between any two spaces, written in any bases.
      </p>

      <h2 className="text-h4">Linear transformations</h2>
      <Definition term="Linear transformation">
        <p>
          A map <Tex>{"T : V \\to W"}</Tex> between vector spaces is a <em>linear transformation</em> when{" "}
          <Tex>{"T(u + v) = T(u) + T(v)"}</Tex> and <Tex>{"T(cv) = c\\,T(v)"}</Tex> for all vectors and numbers. Its{" "}
          <em>kernel</em> is every <Tex>{"v"}</Tex> with <Tex>{"T(v) = 0"}</Tex>, a subspace of <Tex>{"V"}</Tex>; its{" "}
          <em>range</em> is every <Tex>{"T(v)"}</Tex>, a subspace of <Tex>{"W"}</Tex>. For a matrix they are the null
          space and the column space.
        </p>
      </Definition>
      <Principle name="The matrix in chosen bases">
        <p>
          Choose a basis <Tex>{"v_1, \\dots, v_n"}</Tex> of <Tex>{"V"}</Tex> and <Tex>{"w_1, \\dots, w_m"}</Tex> of{" "}
          <Tex>{"W"}</Tex>. Column <Tex>{"j"}</Tex> of the matrix <Tex>{"A"}</Tex> of <Tex>{"T"}</Tex> holds the
          coordinates of <Tex>{"T(v_j)"}</Tex> in the <Tex>{"w"}</Tex>&rsquo;s. Then for every <Tex>{"v"}</Tex>, the
          coordinates of <Tex>{"T(v)"}</Tex> are <Tex>{"A"}</Tex> times the coordinates of <Tex>{"v"}</Tex>, since{" "}
          <Tex>{"v = c_1v_1 + \\dots + c_nv_n"}</Tex> goes to <Tex>{"c_1T(v_1) + \\dots + c_nT(v_n)"}</Tex>.
        </p>
      </Principle>
      <Example name="Shifting a polynomial">
        <p>
          <Tex>{"T(p) = p(x + 1)"}</Tex> on the polynomials of degree at most 2 is linear. In the basis{" "}
          <Tex>{"1, x, x^2"}</Tex>, it sends 1 to 1, <Tex>{"x"}</Tex> to <Tex>{"1 + x"}</Tex>, and{" "}
          <Tex>{"x^2"}</Tex> to <Tex>{"1 + 2x + x^2"}</Tex>, so
        </p>
        <TexBlock>{"A = \\begin{pmatrix} 1 & 1 & 1 \\\\ 0 & 1 & 2 \\\\ 0 & 0 & 1 \\end{pmatrix}."}</TexBlock>
        <p>
          Its kernel is the zero polynomial alone, and its inverse is the shift back, <Tex>{"p(x - 1)"}</Tex>, whose
          matrix is <Tex>{"A^{-1}"}</Tex>.
        </p>
      </Example>
      <Theorem name="Composition is multiplication">
        <p>
          If <Tex>{"T : V \\to W"}</Tex> has matrix <Tex>{"A"}</Tex> and <Tex>{"S : W \\to U"}</Tex> has matrix{" "}
          <Tex>{"B"}</Tex>, in the same basis of <Tex>{"W"}</Tex>, then <Tex>{"S \\circ T"}</Tex>, which applies{" "}
          <Tex>{"T"}</Tex> first, has matrix <Tex>{"BA"}</Tex>.
        </p>
      </Theorem>
      <Proof>
        <p>
          Let <Tex>{"c"}</Tex> be the coordinates of <Tex>{"v"}</Tex>. The coordinates of <Tex>{"T(v)"}</Tex> are{" "}
          <Tex>{"Ac"}</Tex>, so those of <Tex>{"S(T(v))"}</Tex> are <Tex>{"B(Ac) = (BA)c"}</Tex>. Taking{" "}
          <Tex>{"c"}</Tex> to be each unit vector in turn, column <Tex>{"j"}</Tex> of the matrix of{" "}
          <Tex>{"S \\circ T"}</Tex> is column <Tex>{"j"}</Tex> of <Tex>{"BA"}</Tex>. ∎
        </p>
      </Proof>
      <Gap>
        <p>
          The matrix belongs to the map and the bases together. The same map in other bases, or in the same basis
          listed in another order, has another matrix, and the coordinates of each image go down a column, never
          along a row.
        </p>
      </Gap>
      <Check>
        <p>
          Find the matrix of <Tex>{"T(p) = p' + p"}</Tex> on the polynomials <Tex>{"a + bx"}</Tex>, in the basis{" "}
          <Tex>{"1, x"}</Tex>.
        </p>
        <Answer>
          <p>
            <Tex>{"T(1) = 0 + 1 = 1"}</Tex>, with coordinates <Tex>{"(1, 0)"}</Tex>, and{" "}
            <Tex>{"T(x) = 1 + x"}</Tex>, with coordinates <Tex>{"(1, 1)"}</Tex>. These are the columns:{" "}
            <Tex>{"\\begin{pmatrix} 1 & 1 \\\\ 0 & 1 \\end{pmatrix}"}</Tex>.
          </p>
        </Answer>
      </Check>
      <Slot id="cb-maps" />

      <h2 className="text-h4">Change of basis</h2>
      <Definition term="Change of basis matrix">
        <p>
          Put a new basis <Tex>{"b_1, \\dots, b_n"}</Tex> of <Tex>{"\\mathbb{R}^n"}</Tex> in the columns of{" "}
          <Tex>{"M"}</Tex>. A vector with coordinates <Tex>{"c"}</Tex> in the new basis is{" "}
          <Tex>{"v = c_1b_1 + \\dots + c_nb_n = Mc"}</Tex>, so its new coordinates are <Tex>{"c = M^{-1}v"}</Tex>.{" "}
          <Tex>{"M"}</Tex> turns new coordinates into standard ones, and <Tex>{"M^{-1}"}</Tex> turns them back.
        </p>
      </Definition>
      <Theorem name="A map in a new basis">
        <p>
          If <Tex>{"A"}</Tex> is the matrix of <Tex>{"T"}</Tex> in the standard basis, its matrix in the basis of the
          columns of <Tex>{"M"}</Tex> is
        </p>
        <TexBlock>{"B = M^{-1}AM."}</TexBlock>
      </Theorem>
      <Proof>
        <p>
          Start from new coordinates <Tex>{"c"}</Tex>. The vector is <Tex>{"Mc"}</Tex>, <Tex>{"T"}</Tex> sends it to{" "}
          <Tex>{"AMc"}</Tex>, and the new coordinates of that are <Tex>{"M^{-1}AMc"}</Tex>. So the matrix that takes
          new coordinates to new coordinates is <Tex>{"M^{-1}AM"}</Tex>. ∎
        </p>
      </Proof>
      <Definition term="Similar matrices">
        <p>
          <Tex>{"A"}</Tex> and <Tex>{"B"}</Tex> are <em>similar</em> when <Tex>{"B = M^{-1}AM"}</Tex> for some
          invertible <Tex>{"M"}</Tex>: the same map in two bases. Similar matrices share what belongs to the map
          rather than the basis. The determinant, since{" "}
          <Tex>{"\\det(M^{-1}AM) = \\det(M)^{-1}\\det(A)\\det(M) = \\det(A)"}</Tex>; the trace, the sum of the
          diagonal entries, since <Tex>{"\\operatorname{tr}(XY) = \\operatorname{tr}(YX)"}</Tex>; and the rank, since
          invertible factors change neither the kernel&rsquo;s dimension nor the range&rsquo;s.
        </p>
      </Definition>
      <Example name="A reflection made diagonal">
        <p>
          Reflection in the line <Tex>{"y = x"}</Tex> has <Tex>{"A = \\begin{pmatrix} 0 & 1 \\\\ 1 & 0 \\end{pmatrix}"}</Tex>{" "}
          in the standard basis. It keeps <Tex>{"(1, 1)"}</Tex> and turns <Tex>{"(1, -1)"}</Tex> into{" "}
          <Tex>{"(-1, 1)"}</Tex>, minus itself. So in the basis <Tex>{"(1, 1), (1, -1)"}</Tex> its matrix is
        </p>
        <TexBlock>
          {
            "M^{-1}AM = \\tfrac{1}{2}\\begin{pmatrix} 1 & 1 \\\\ 1 & -1 \\end{pmatrix}\\begin{pmatrix} 0 & 1 \\\\ 1 & 0 \\end{pmatrix}\\begin{pmatrix} 1 & 1 \\\\ 1 & -1 \\end{pmatrix} = \\begin{pmatrix} 1 & 0 \\\\ 0 & -1 \\end{pmatrix}."
          }
        </TexBlock>
        <p>
          Both have determinant <Tex>{"-1"}</Tex> and trace 0. The right basis made the map plain: keep one
          direction, flip the other.
        </p>
      </Example>
      <Interactive name="Basis coordinates">
        <p className="text-body text-ink-secondary">
          Choose a basis, drawn as its own slanted grid, and a vector, and read its coordinates in that basis. Below,
          a map&rsquo;s matrix in the standard basis sits beside its matrix in the chosen one.
        </p>
        <BasisCoordinates />
      </Interactive>
      <Gap>
        <p>
          It is <Tex>{"M^{-1}AM"}</Tex>, not <Tex>{"MAM^{-1}"}</Tex>. Read it from the right: <Tex>{"M"}</Tex> acts
          first, turning new coordinates into standard ones so that <Tex>{"A"}</Tex> can act on them, and{" "}
          <Tex>{"M^{-1}"}</Tex> acts last, turning the answer back.
        </p>
      </Gap>
      <Check>
        <p>
          What are the coordinates of <Tex>{"(5, 3)"}</Tex> in the basis <Tex>{"(2, 1), (1, 1)"}</Tex>?
        </p>
        <Answer>
          <p>
            <Tex>{"M = \\begin{pmatrix} 2 & 1 \\\\ 1 & 1 \\end{pmatrix}"}</Tex> has determinant 1, so{" "}
            <Tex>{"M^{-1} = \\begin{pmatrix} 1 & -1 \\\\ -1 & 2 \\end{pmatrix}"}</Tex> and the coordinates are{" "}
            <Tex>{"(2, 1)"}</Tex>. Check: <Tex>{"2(2, 1) + (1, 1) = (5, 3)"}</Tex>.
          </p>
        </Answer>
      </Check>
      <Slot id="cb-change" />

      <h2 className="text-h4">Prove it</h2>
      <Slot id="cb-prove" />

      <Next>
        <NextLesson id="la2-orthogonality">
          Subspaces at right angles: the row space and the null space of a matrix, the orthogonal complement of a
          subspace, and every vector split into two perpendicular parts.
        </NextLesson>
        <p>
          <strong className="font-medium">The best basis.</strong> The reflection above became diagonal in a basis of
          directions it only stretches. Finding such directions for any matrix is the eigenvalue problem, and the
          diagonal matrix it gives turns powers and long-run behaviour into arithmetic.
        </p>
        <p>
          <strong className="font-medium">Features in a model.</strong> The numbers inside a neural network are
          coordinates in one basis among many. Interpretability work looks for a better basis, one whose directions
          each stand for a single feature, and reads the same activations in it.
        </p>
      </Next>
    </>
  );
}

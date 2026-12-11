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
import { SubspaceTest } from "@/components/viz/lazy";

/** Linear algebra II, lesson 1: vector spaces and subspaces. */
export default function Body() {
  return (
    <>
      <p>
        Linear algebra I worked with lists of numbers: added, scaled, multiplied by matrices. Most of what it proved
        used only two operations and a few rules about them. Anything else that obeys those rules gets every theorem
        for free. That is the step this module takes first, and it is why a polynomial, a matrix of weights or a
        function can be treated as a vector.
      </p>

      <h2 className="text-h4">Vector spaces</h2>
      <Definition term="Vector space">
        <p>
          A <em>vector space</em> is a set <Tex>{"V"}</Tex> with an addition <Tex>{"u + v"}</Tex> and a scaling{" "}
          <Tex>{"cv"}</Tex> by real numbers, both giving members of <Tex>{"V"}</Tex>, that obey eight rules for all{" "}
          <Tex>{"u, v, w"}</Tex> in <Tex>{"V"}</Tex> and all numbers <Tex>{"c, d"}</Tex>:
        </p>
        <TexBlock>
          {
            "\\begin{aligned} &u + v = v + u, && (u + v) + w = u + (v + w), \\\\ &\\text{a vector } 0 \\text{ with } v + 0 = v, && \\text{a vector } -v \\text{ with } v + (-v) = 0, \\\\ &1v = v, && (cd)v = c(dv), \\\\ &c(u + v) = cu + cv, && (c + d)v = cv + dv. \\end{aligned}"
          }
        </TexBlock>
      </Definition>
      <Example name="Spaces that are not lists">
        <p>
          The <Tex>{"2 \\times 2"}</Tex> matrices form a space <Tex>{"\\mathbf{M}"}</Tex>, added and scaled entry by
          entry, with the zero matrix as its 0. The polynomials of degree at most <Tex>{"n"}</Tex> form a space{" "}
          <Tex>{"\\mathbf{P}_n"}</Tex>: <Tex>{"(1 + 2x) + (3 - x^2) = 4 + 2x - x^2"}</Tex>. All functions from{" "}
          <Tex>{"\\mathbb{R}"}</Tex> to <Tex>{"\\mathbb{R}"}</Tex> form a space <Tex>{"\\mathbf{F}"}</Tex>, with{" "}
          <Tex>{"(f + g)(x) = f(x) + g(x)"}</Tex> and <Tex>{"(cf)(x) = c\\,f(x)"}</Tex>; its 0 is the function that is
          0 everywhere. The smallest space of all, <Tex>{"\\mathbf{Z}"}</Tex>, holds the zero vector alone.
        </p>
      </Example>
      <Principle name="Only the rules count">
        <p>
          Nothing in the definition says what a vector is, only how vectors combine. A model's weights are a vector in
          a space of millions of dimensions, and an average of two models, <Tex>{"\\tfrac12(w_1 + w_2)"}</Tex>, makes
          sense for the same reason <Tex>{"\\tfrac12(u + v)"}</Tex> does for arrows. Even strange operations can pass:
          on the positive numbers, &ldquo;adding&rdquo; by multiplying and &ldquo;scaling&rdquo; by raising to a power
          obeys all eight rules.
        </p>
      </Principle>
      <Theorem name="Zero times a vector">
        <p>
          In every vector space, <Tex>{"0v = 0"}</Tex> and <Tex>{"(-1)v = -v"}</Tex> for every vector{" "}
          <Tex>{"v"}</Tex>.
        </p>
      </Theorem>
      <Proof>
        <p>
          By the rule <Tex>{"(c + d)v = cv + dv"}</Tex>, <Tex>{"0v = (0 + 0)v = 0v + 0v"}</Tex>. Add{" "}
          <Tex>{"-(0v)"}</Tex> to both sides and regroup: <Tex>{"0 = 0v"}</Tex>. Then{" "}
          <Tex>{"v + (-1)v = 1v + (-1)v = (1 + (-1))v = 0v = 0"}</Tex>, so <Tex>{"(-1)v"}</Tex> is the vector that
          added to <Tex>{"v"}</Tex> gives 0, which is <Tex>{"-v"}</Tex>.
        </p>
      </Proof>
      <Check>
        <p>
          In <Tex>{"\\mathbf{P}_2"}</Tex>, take <Tex>{"p = 1 - x + 2x^2"}</Tex> and <Tex>{"q = x + x^2"}</Tex>. Write{" "}
          <Tex>{"2p - 3q"}</Tex> as a polynomial.
        </p>
        <Answer>
          <p>
            <Tex>{"2p = 2 - 2x + 4x^2"}</Tex> and <Tex>{"3q = 3x + 3x^2"}</Tex>, so{" "}
            <Tex>{"2p - 3q = 2 - 5x + x^2"}</Tex>: coefficient by coefficient, exactly as the vectors{" "}
            <Tex>{"(1, -1, 2)"}</Tex> and <Tex>{"(0, 1, 1)"}</Tex> would combine.
          </p>
        </Answer>
      </Check>
      <Slot id="vs-spaces" />

      <h2 className="text-h4">Subspaces</h2>
      <Definition term="Subspace">
        <p>
          A <em>subspace</em> of <Tex>{"V"}</Tex> is a subset <Tex>{"W"}</Tex> that is a vector space itself, with the
          same addition and scaling.
        </p>
      </Definition>
      <Theorem name="The subspace test">
        <p>
          A subset <Tex>{"W"}</Tex> of a vector space is a subspace exactly when it holds 0, and{" "}
          <Tex>{"u + v"}</Tex> and <Tex>{"cu"}</Tex> are in <Tex>{"W"}</Tex> whenever <Tex>{"u"}</Tex> and{" "}
          <Tex>{"v"}</Tex> are, for every number <Tex>{"c"}</Tex>.
        </p>
      </Theorem>
      <Proof>
        <p>
          A subspace holds its own zero vector, and it is closed under both operations since a vector space must be.
          Conversely, if <Tex>{"W"}</Tex> passes the test, both operations stay inside <Tex>{"W"}</Tex>. The rules
          about sums and multiples hold in <Tex>{"W"}</Tex> because they hold in all of <Tex>{"V"}</Tex>. The 0 of{" "}
          <Tex>{"V"}</Tex> is in <Tex>{"W"}</Tex>, and for <Tex>{"u"}</Tex> in <Tex>{"W"}</Tex>,{" "}
          <Tex>{"-u = (-1)u"}</Tex> is in <Tex>{"W"}</Tex> by closure, using the theorem above.
        </p>
      </Proof>
      <Example name="The subspaces of the plane">
        <p>
          In <Tex>{"\\mathbb{R}^2"}</Tex> the subspaces are <Tex>{"\\{0\\}"}</Tex>, every line through the origin, and
          the whole plane. A line that misses the origin fails at once. So does the pair of axes: it holds{" "}
          <Tex>{"(1, 0)"}</Tex> and <Tex>{"(0, 1)"}</Tex> but not their sum. In <Tex>{"\\mathbb{R}^3"}</Tex>, add the
          planes through the origin.
        </p>
      </Example>
      <Theorem name="The solutions of Ax = 0">
        <p>
          For an <Tex>{"m \\times n"}</Tex> matrix <Tex>{"A"}</Tex>, the solutions of <Tex>{"Ax = 0"}</Tex> form a
          subspace of <Tex>{"\\mathbb{R}^n"}</Tex>.
        </p>
      </Theorem>
      <Proof>
        <p>
          <Tex>{"A0 = 0"}</Tex>. If <Tex>{"Ax = 0"}</Tex> and <Tex>{"Ay = 0"}</Tex>, then{" "}
          <Tex>{"A(x + y) = Ax + Ay = 0"}</Tex> and <Tex>{"A(cx) = c\\,Ax = 0"}</Tex>, by the rules of matrix algebra.
        </p>
      </Proof>
      <Gap>
        <p>
          The solutions of <Tex>{"Ax = b"}</Tex> with <Tex>{"b \\ne 0"}</Tex> are never a subspace: 0 is not one of
          them. Check 0 first; it rules out most sets that fail.
        </p>
      </Gap>
      <Definition term="Span">
        <p>
          The <em>span</em> of vectors <Tex>{"v_1, \\dots, v_k"}</Tex> is the set of all their linear combinations{" "}
          <Tex>{"c_1v_1 + \\dots + c_kv_k"}</Tex>. A sum of two combinations is a combination, and so is a multiple of
          one, so every span is a subspace. It is the smallest subspace holding all of the <Tex>{"v_i"}</Tex>, since a
          subspace holding them holds all their combinations. The span of the columns of <Tex>{"A"}</Tex> is the set of
          all <Tex>{"Ax"}</Tex>.
        </p>
      </Definition>
      <Interactive name="Is it a subspace?">
        <p className="text-body text-ink-secondary">
          Pick a set in the plane and a number <Tex>{"c"}</Tex>. Two vectors of the set are drawn with their sum and{" "}
          <Tex>{"c"}</Tex> times the first; see which checks of the test fail.
        </p>
        <SubspaceTest />
      </Interactive>
      <Check>
        <p>
          Is the set of <Tex>{"2 \\times 2"}</Tex> matrices with trace 0, <Tex>{"a_{11} + a_{22} = 0"}</Tex>, a
          subspace of <Tex>{"\\mathbf{M}"}</Tex>? And the set of invertible <Tex>{"2 \\times 2"}</Tex> matrices?
        </p>
        <Answer>
          <p>
            Trace 0 is a subspace: the zero matrix has trace 0, and traces add and scale, so sums and multiples keep
            trace 0. The invertible matrices are not: the zero matrix is not invertible, and{" "}
            <Tex>{"I + (-I) = 0"}</Tex> is a sum of two invertible matrices that is not.
          </p>
        </Answer>
      </Check>
      <Slot id="vs-subspaces" />

      <h2 className="text-h4">Prove it</h2>
      <Slot id="vs-prove" />

      <Next>
        <NextLesson id="la2-bases">
          How few vectors can span a space: independent vectors, bases and the coordinates they give, and the
          dimension, the one number every basis of a space agrees on.
        </NextLesson>
        <p>
          <strong className="font-medium">The four subspaces.</strong> Every matrix comes with four subspaces: its
          column space, the span of its columns; its null space, the solutions of <Tex>{"Ax = 0"}</Tex>; and the same
          two for its transpose. Their sizes say everything about <Tex>{"Ax = b"}</Tex>.
        </p>
        <p>
          <strong className="font-medium">Function spaces.</strong> Machine learning fits functions, and the functions
          a model can represent often form a subspace, such as all combinations of a fixed set of features. Least
          squares, later in this module, finds the nearest point of such a subspace.
        </p>
      </Next>
    </>
  );
}

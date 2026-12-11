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
import { Tex } from "@/components/maths/tex";
import { ArrowDiagram } from "@/components/viz/lazy";

/** Discrete maths and proof, lesson 2: functions between sets, which can be undone, and the pigeonhole principle. */
export default function Body() {
  return (
    <>
      <p>
        Earlier, a function was a rule such as <Tex>{"f(x) = 2x + 1"}</Tex>. Mathematics makes it exact with sets: a
        function is fixed by where its inputs come from, where its outputs may land, and which output goes with each
        input. With that, questions such as &ldquo;can this be undone?&rdquo; have answers that can be proved, and one
        simple count, the pigeonhole principle, proves that some things must happen however they are arranged.
      </p>

      <h2 className="text-h4">Functions</h2>
      <Definition term="Function">
        <p>
          A function <Tex>{"f : A \\to B"}</Tex> assigns to every element <Tex>{"a"}</Tex> of <Tex>{"A"}</Tex> exactly
          one element <Tex>{"f(a)"}</Tex> of <Tex>{"B"}</Tex>. <Tex>{"A"}</Tex> is its domain and <Tex>{"B"}</Tex> its
          codomain. As a set, <Tex>{"f"}</Tex> is the pairs <Tex>{"(a, f(a))"}</Tex>, a subset of{" "}
          <Tex>{"A \\times B"}</Tex> with exactly one pair for each <Tex>{"a"}</Tex>: no element of the domain left out,
          and none with two outputs. A Python dictionary is a function from its keys.
        </p>
      </Definition>
      <Definition term="Image and preimage">
        <p>
          For <Tex>{"S \\subseteq A"}</Tex>, the image <Tex>{"f(S) = \\{f(a) : a \\in S\\}"}</Tex> is the set of outputs
          of elements of <Tex>{"S"}</Tex>, and the image of <Tex>{"f"}</Tex> itself is <Tex>{"f(A)"}</Tex>, the part of
          the codomain it reaches. For <Tex>{"T \\subseteq B"}</Tex>, the preimage{" "}
          <Tex>{"f^{-1}(T) = \\{a \\in A : f(a) \\in T\\}"}</Tex> is every input whose output lands in <Tex>{"T"}</Tex>.
          The preimage is defined for every function, whether or not it can be undone.
        </p>
      </Definition>
      <Example name="Squares, modulo 5">
        <p>
          Let <Tex>{"f : \\{0, 1, \\dots, 9\\} \\to \\{0, 1, 2, 3, 4\\}"}</Tex> be <Tex>{"f(x) = x^2 \\bmod 5"}</Tex>.
          The outputs are 0, 1, 4, 4, 1, 0, 1, 4, 4, 1, so the image is <Tex>{"\\{0, 1, 4\\}"}</Tex>: 2 and 3 are in the
          codomain but never reached. The preimage of <Tex>{"\\{4\\}"}</Tex> is <Tex>{"\\{2, 3, 7, 8\\}"}</Tex>, and the
          preimage of <Tex>{"\\{2, 3\\}"}</Tex> is empty.
        </p>
      </Example>
      <Principle name="Counting functions">
        <p>
          A function from an <Tex>{"m"}</Tex>-element set to an <Tex>{"n"}</Tex>-element set picks one of{" "}
          <Tex>{"n"}</Tex> images for each of the <Tex>{"m"}</Tex> elements, independently, so there are{" "}
          <Tex>{"n^m"}</Tex>. That is why the set of all functions from <Tex>{"A"}</Tex> to <Tex>{"B"}</Tex> is written{" "}
          <Tex>{"B^A"}</Tex>: a function is a tuple of outputs, one place for each element of <Tex>{"A"}</Tex>.
        </p>
      </Principle>
      <Slot id="fn-define" />
      <Definition term="Composition">
        <p>
          For <Tex>{"f : A \\to B"}</Tex> and <Tex>{"g : B \\to C"}</Tex>, the composite{" "}
          <Tex>{"g \\circ f : A \\to C"}</Tex> is <Tex>{"(g \\circ f)(a) = g(f(a))"}</Tex>: first <Tex>{"f"}</Tex>, then{" "}
          <Tex>{"g"}</Tex>, read from the right. It needs <Tex>{"f"}</Tex>&rsquo;s outputs to lie in <Tex>{"g"}</Tex>
          &rsquo;s domain. Composition is associative, <Tex>{"h \\circ (g \\circ f) = (h \\circ g) \\circ f"}</Tex>, as
          both send <Tex>{"a"}</Tex> to <Tex>{"h(g(f(a)))"}</Tex>, and the identity <Tex>{"\\mathrm{id}_A(a) = a"}</Tex>{" "}
          changes nothing: <Tex>{"f \\circ \\mathrm{id}_A = f = \\mathrm{id}_B \\circ f"}</Tex>.
        </p>
      </Definition>
      <Example name="Order matters">
        <p>
          On the integers, let <Tex>{"f(x) = x + 1"}</Tex> and <Tex>{"g(x) = 2x"}</Tex>. Then{" "}
          <Tex>{"(g \\circ f)(x) = 2(x + 1) = 2x + 2"}</Tex> and <Tex>{"(f \\circ g)(x) = 2x + 1"}</Tex>. They differ
          for every <Tex>{"x"}</Tex>, one even and one odd: composition, unlike adding numbers, is not commutative.
        </p>
      </Example>
      <Slot id="fn-compose" />
      <Check>
        <p>
          <Tex>{"f : \\{1, 2, 3\\} \\to \\{1, 2, 3\\}"}</Tex> sends 1 to 2, 2 to 3 and 3 to 1. What is{" "}
          <Tex>{"f \\circ f \\circ f"}</Tex>?
        </p>
        <Answer>
          <p>
            The identity. Each element moves one place round the cycle with each <Tex>{"f"}</Tex>, so after three it is
            back where it started: <Tex>{"1 \\to 2 \\to 3 \\to 1"}</Tex>, and the same from 2 and from 3.
          </p>
        </Answer>
      </Check>

      <h2 className="text-h4">Injective, surjective and bijective</h2>
      <Definition term="Injective, surjective, bijective">
        <p>
          <Tex>{"f"}</Tex> is injective, or one-to-one, when different inputs give different outputs: if{" "}
          <Tex>{"f(x) = f(y)"}</Tex> then <Tex>{"x = y"}</Tex>. It is surjective, or onto, when its image is all of{" "}
          <Tex>{"B"}</Tex>: every <Tex>{"b \\in B"}</Tex> is <Tex>{"f(a)"}</Tex> for some <Tex>{"a"}</Tex>. It is
          bijective when it is both, so that every element of <Tex>{"B"}</Tex> is reached by exactly one element of{" "}
          <Tex>{"A"}</Tex>.
        </p>
      </Definition>
      <Example name="Three functions on the integers">
        <p>
          On <Tex>{"\\mathbb{Z} \\to \\mathbb{Z}"}</Tex>, <Tex>{"f(n) = 2n"}</Tex> is injective, since{" "}
          <Tex>{"2x = 2y"}</Tex> gives <Tex>{"x = y"}</Tex>, but not surjective, since 3 is not twice an integer.{" "}
          <Tex>{"g(n) = \\lfloor n/2 \\rfloor"}</Tex>, where <Tex>{"\\lfloor x \\rfloor"}</Tex> rounds <Tex>{"x"}</Tex>{" "}
          down to a whole number, as Python&rsquo;s <Tex>{"//"}</Tex> does, is surjective, since{" "}
          <Tex>{"g(2m) = m"}</Tex>, but not injective, since <Tex>{"g(0) = g(1) = 0"}</Tex>. <Tex>{"h(n) = n + 3"}</Tex>{" "}
          is both. Which one a function is depends on its domain and codomain as well as its rule:{" "}
          <Tex>{"f(n) = 2n"}</Tex> as a function onto the even integers is a bijection.
        </p>
        <p>
          Each &ldquo;not&rdquo; here is a negated for all, so one witness proves it. <Tex>{"f"}</Tex> is not injective
          when some <Tex>{"x \\ne y"}</Tex> have <Tex>{"f(x) = f(y)"}</Tex>, as 0 and 1 do for <Tex>{"g"}</Tex>, and not
          surjective when some <Tex>{"b \\in B"}</Tex> is <Tex>{"f(a)"}</Tex> for no <Tex>{"a"}</Tex>, as 3 is for{" "}
          <Tex>{"f"}</Tex>.
        </p>
      </Example>
      <Interactive name="Arrows from A to B">
        <p className="text-body text-ink-secondary">
          Press an element of <Tex>{"A"}</Tex> to send it to the next letter of <Tex>{"B"}</Tex>, and change the size of{" "}
          <Tex>{"B"}</Tex>. The visual says whether the function is injective and surjective, with the evidence when it
          is not, and turns the arrows round when it can.
        </p>
        <ArrowDiagram />
      </Interactive>
      <Principle name="Proving which it is">
        <p>
          To prove <Tex>{"f"}</Tex> injective, suppose <Tex>{"f(x) = f(y)"}</Tex> and deduce <Tex>{"x = y"}</Tex>. To
          prove it surjective, take an arbitrary <Tex>{"b \\in B"}</Tex> and find an <Tex>{"a"}</Tex> with{" "}
          <Tex>{"f(a) = b"}</Tex>. Either fails with one counterexample: two inputs with one output, or one element that
          nothing reaches.
        </p>
      </Principle>
      <Slot id="fn-kinds" />
      <Definition term="Inverse">
        <p>
          A function <Tex>{"f^{-1} : B \\to A"}</Tex> is an inverse of <Tex>{"f"}</Tex> when{" "}
          <Tex>{"f^{-1} \\circ f = \\mathrm{id}_A"}</Tex> and <Tex>{"f \\circ f^{-1} = \\mathrm{id}_B"}</Tex>: it undoes{" "}
          <Tex>{"f"}</Tex>, and <Tex>{"f"}</Tex> undoes it.
        </p>
      </Definition>
      <Theorem name="Inverses are bijections">
        <p>
          <Tex>{"f : A \\to B"}</Tex> has an inverse exactly when it is a bijection, and then the inverse is unique.
        </p>
      </Theorem>
      <Proof>
        <p>
          If <Tex>{"f^{-1}"}</Tex> exists and <Tex>{"f(x) = f(y)"}</Tex>, apply <Tex>{"f^{-1}"}</Tex> to get{" "}
          <Tex>{"x = y"}</Tex>, so <Tex>{"f"}</Tex> is injective; and each <Tex>{"b"}</Tex> is{" "}
          <Tex>{"f(f^{-1}(b))"}</Tex>, so it is surjective. Conversely, if <Tex>{"f"}</Tex> is a bijection, each{" "}
          <Tex>{"b"}</Tex> is <Tex>{"f(a)"}</Tex> for exactly one <Tex>{"a"}</Tex>; setting <Tex>{"f^{-1}(b)"}</Tex> to
          that <Tex>{"a"}</Tex> gives a function that undoes <Tex>{"f"}</Tex> both ways. It is the only one, as{" "}
          <Tex>{"f^{-1}(b)"}</Tex> must be an <Tex>{"a"}</Tex> with <Tex>{"f(a) = b"}</Tex>, and there is just one.
        </p>
      </Proof>
      <Theorem name="Injective after injective">
        <p>
          If <Tex>{"f : A \\to B"}</Tex> and <Tex>{"g : B \\to C"}</Tex> are injective, so is <Tex>{"g \\circ f"}</Tex>.
        </p>
      </Theorem>
      <Proof>
        <p>
          Suppose <Tex>{"(g \\circ f)(x) = (g \\circ f)(y)"}</Tex>, that is <Tex>{"g(f(x)) = g(f(y))"}</Tex>. Since{" "}
          <Tex>{"g"}</Tex> is injective, <Tex>{"f(x) = f(y)"}</Tex>. Since <Tex>{"f"}</Tex> is injective,{" "}
          <Tex>{"x = y"}</Tex>. So <Tex>{"g \\circ f"}</Tex> is injective.
        </p>
      </Proof>
      <Principle name="Counting injections and surjections">
        <p>
          An injective function from an <Tex>{"m"}</Tex>-element set to an <Tex>{"n"}</Tex>-element set picks different
          images in turn, so there are <Tex>{"n(n-1)\\cdots(n-m+1)"}</Tex>. That is <Tex>{"\\frac{n!}{(n-m)!}"}</Tex>{" "}
          when <Tex>{"m \\le n"}</Tex>, and 0 once <Tex>{"m > n"}</Tex>, as one factor is 0. A bijection needs{" "}
          <Tex>{"m = n"}</Tex>, and there are <Tex>{"n!"}</Tex>. Surjections are counted by taking away the functions
          that miss some element, with inclusion&ndash;exclusion.
        </p>
      </Principle>
      <Slot id="fn-count" />
      <Check>
        <p>
          <Tex>{"f : \\{1, 2, 3\\} \\to \\{1, 2, 3\\}"}</Tex> is injective. Must it be surjective? Would the same be
          true for <Tex>{"f : \\mathbb{N} \\to \\mathbb{N}"}</Tex>?
        </p>
        <Answer>
          <p>
            Yes for the finite set: three different images in a set of three are all of it. No for{" "}
            <Tex>{"\\mathbb{N}"}</Tex>: <Tex>{"f(n) = n + 1"}</Tex> is injective but never gives 0. Counting arguments
            like the next one need finite sets.
          </p>
        </Answer>
      </Check>

      <h2 className="text-h4">The pigeonhole principle</h2>
      <Theorem name="The pigeonhole principle">
        <p>
          If <Tex>{"A"}</Tex> and <Tex>{"B"}</Tex> are finite and <Tex>{"|A| > |B|"}</Tex>, no function{" "}
          <Tex>{"f : A \\to B"}</Tex> is injective: some two elements of <Tex>{"A"}</Tex> have the same image.
        </p>
      </Theorem>
      <Proof>
        <p>
          Prove the contrapositive. If <Tex>{"f"}</Tex> is injective, the <Tex>{"|A|"}</Tex> elements of{" "}
          <Tex>{"A"}</Tex> have <Tex>{"|A|"}</Tex> different images, all in <Tex>{"B"}</Tex>, so{" "}
          <Tex>{"|A| \\le |B|"}</Tex>.
        </p>
      </Proof>
      <Example name="Pigeons">
        <p>
          Among any 8 people, two were born on the same day of the week: send each person to their day, 8 into 7. Among
          any five integers, two leave the same remainder on division by 4: five integers, four remainders.
        </p>
      </Example>
      <Theorem name="The general pigeonhole principle">
        <p>
          If <Tex>{"n"}</Tex> things go into <Tex>{"k"}</Tex> boxes, some box holds at least{" "}
          <Tex>{"\\lceil n/k \\rceil"}</Tex> of them, where <Tex>{"\\lceil x \\rceil"}</Tex> rounds <Tex>{"x"}</Tex> up
          to a whole number.
        </p>
      </Theorem>
      <Proof>
        <p>
          Suppose every box held at most <Tex>{"\\lceil n/k \\rceil - 1"}</Tex>, which is less than <Tex>{"n/k"}</Tex>.
          Then the <Tex>{"k"}</Tex> boxes would hold fewer than <Tex>{"k \\cdot n/k = n"}</Tex> things in all, but they
          hold <Tex>{"n"}</Tex>.
        </p>
      </Proof>
      <Principle name="Choosing the boxes">
        <p>
          The art is in the boxes. To show that any 6 numbers from <Tex>{"\\{1, 2, \\dots, 10\\}"}</Tex> include two
          that add to 11, make the boxes the pairs{" "}
          <Tex>{"\\{1, 10\\}, \\{2, 9\\}, \\{3, 8\\}, \\{4, 7\\}, \\{5, 6\\}"}</Tex>: 6 numbers in 5 boxes put two in
          one box, and the two in a box add to 11. And the count is the best possible: 1, 2, 3, 4, 5 are five numbers
          with no such pair.
        </p>
      </Principle>
      <Gap>
        <p>
          The principle says some box is crowded, never which one, and it needs every object to land in a box. When the
          boxes do not cover every case, the count proves nothing.
        </p>
      </Gap>
      <Slot id="ph-boxes" />
      <Check>
        <p>
          Five points are placed anywhere in an equilateral triangle of side 2. Why must two of them be at most 1 apart?
        </p>
        <Answer>
          <p>
            Join the midpoints of the sides to cut the triangle into four equilateral triangles of side 1. Five points
            in four small triangles put two in one of them, and two points in a triangle of side 1 are at most 1 apart.
          </p>
        </Answer>
      </Check>

      <h2 className="text-h4">Prove it</h2>
      <Slot id="fn-prove" />

      <Next>
        <NextLesson id="dm-relations">
          Relations, the sets of pairs that say which elements go together: the equivalence relations that split a set
          into classes, and the partial orders that rank it.
        </NextLesson>
        <p>
          <strong className="font-medium">Tokens and ids.</strong> A tokeniser&rsquo;s vocabulary is a bijection between
          pieces of text and whole numbers, so that every id turns back into exactly one piece. Hashing, by contrast, is
          far from injective, and the pigeonhole principle says it must be: there are more possible inputs than hash
          values.
        </p>
      </Next>
    </>
  );
}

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

/** Discrete maths and proof, lesson 2: functions between sets, and relations on a set. */
export default function Body() {
  return (
    <>
      <p>
        Earlier, a function was a rule such as <Tex>{"f(x) = 2x + 1"}</Tex>. Mathematics makes it exact with sets: a
        function is fixed by where its inputs come from, where its outputs may land, and which output goes with each
        input. With that, questions such as &ldquo;can this be undone?&rdquo; have answers that can be proved.
      </p>

      <h2 className="text-h4">Functions</h2>
      <Definition term="Function">
        <p>
          A function <Tex>{"f : A \\to B"}</Tex> assigns to every element <Tex>{"a"}</Tex> of <Tex>{"A"}</Tex> exactly
          one element <Tex>{"f(a)"}</Tex> of <Tex>{"B"}</Tex>. <Tex>{"A"}</Tex> is its domain and <Tex>{"B"}</Tex> its
          codomain, and its image <Tex>{"f(A) = \\{f(a) : a \\in A\\}"}</Tex> is the part of <Tex>{"B"}</Tex> it
          reaches. As a set, <Tex>{"f"}</Tex> is the pairs <Tex>{"(a, f(a))"}</Tex>, a subset of{" "}
          <Tex>{"A \\times B"}</Tex> with exactly one pair for each <Tex>{"a"}</Tex>. A Python dictionary is a function
          from its keys.
        </p>
      </Definition>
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
      <Definition term="Composition and inverse">
        <p>
          For <Tex>{"f : A \\to B"}</Tex> and <Tex>{"g : B \\to C"}</Tex>, the composite{" "}
          <Tex>{"g \\circ f : A \\to C"}</Tex> is <Tex>{"(g \\circ f)(a) = g(f(a))"}</Tex>: first <Tex>{"f"}</Tex>, then{" "}
          <Tex>{"g"}</Tex>. A function <Tex>{"f^{-1} : B \\to A"}</Tex> is an inverse of <Tex>{"f"}</Tex> when{" "}
          <Tex>{"f^{-1}(f(a)) = a"}</Tex> for every <Tex>{"a"}</Tex> and <Tex>{"f(f^{-1}(b)) = b"}</Tex> for every{" "}
          <Tex>{"b"}</Tex>. A function has an inverse exactly when it is a bijection: the arrows turned round must still
          be a function, with one arrow leaving each element of <Tex>{"B"}</Tex>.
        </p>
      </Definition>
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
          any five integers, two leave the same remainder on division by 4. More generally, <Tex>{"n"}</Tex> things in{" "}
          <Tex>{"k"}</Tex> boxes put at least <Tex>{"\\lceil n/k \\rceil"}</Tex> in some box, where{" "}
          <Tex>{"\\lceil x \\rceil"}</Tex> rounds <Tex>{"x"}</Tex> up to a whole number, as otherwise every box would
          hold fewer and the boxes fewer than <Tex>{"n"}</Tex> in all.
        </p>
      </Example>
      <Principle name="Counting functions">
        <p>
          A function from an <Tex>{"m"}</Tex>-element set to an <Tex>{"n"}</Tex>-element set picks one of{" "}
          <Tex>{"n"}</Tex> images for each of the <Tex>{"m"}</Tex> elements, so there are <Tex>{"n^m"}</Tex>. An
          injective one picks different images in turn, so there are <Tex>{"n(n-1)\\cdots(n-m+1)"}</Tex>. That is{" "}
          <Tex>{"\\frac{n!}{(n-m)!}"}</Tex> when <Tex>{"m \\le n"}</Tex>, and 0 once <Tex>{"m > n"}</Tex>, as one factor
          is 0, which is what the pigeonhole principle says.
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
            like the pigeonhole principle need finite sets.
          </p>
        </Answer>
      </Check>

      <h2 className="text-h4">Relations</h2>
      <Definition term="Relation">
        <p>
          A relation <Tex>{"R"}</Tex> on a set <Tex>{"A"}</Tex> is a subset of <Tex>{"A \\times A"}</Tex>, and{" "}
          <Tex>{"a \\mathrel{R} b"}</Tex> means <Tex>{"(a, b) \\in R"}</Tex>. Equals, less than, &ldquo;divides&rdquo;
          and &ldquo;has the same remainder on division by 3 as&rdquo; are relations on the integers. <Tex>{"R"}</Tex>{" "}
          is reflexive when <Tex>{"a \\mathrel{R} a"}</Tex> for every <Tex>{"a"}</Tex>; symmetric when{" "}
          <Tex>{"a \\mathrel{R} b"}</Tex> always gives <Tex>{"b \\mathrel{R} a"}</Tex>; and transitive when{" "}
          <Tex>{"a \\mathrel{R} b"}</Tex> and <Tex>{"b \\mathrel{R} c"}</Tex> always give{" "}
          <Tex>{"a \\mathrel{R} c"}</Tex>.
        </p>
      </Definition>
      <Example name="Three properties, checked">
        <p>
          On the integers, <Tex>{"<"}</Tex> is transitive but neither reflexive, as <Tex>{"1 < 1"}</Tex> is false, nor
          symmetric. &ldquo;Differs by at most 1&rdquo; is reflexive and symmetric but not transitive: 1 and 2 differ by
          1, 2 and 3 differ by 1, but 1 and 3 differ by 2.
        </p>
      </Example>
      <Slot id="rl-props" />
      <Definition term="Equivalence relation and class">
        <p>
          An equivalence relation is reflexive, symmetric and transitive: it says when two elements count as the same
          for some purpose. The equivalence class of <Tex>{"a"}</Tex> is{" "}
          <Tex>{"[a] = \\{x \\in A : x \\mathrel{R} a\\}"}</Tex>, everything that counts as the same as <Tex>{"a"}</Tex>
          .
        </p>
      </Definition>
      <Theorem name="Classes split the set">
        <p>
          The equivalence classes of an equivalence relation on <Tex>{"A"}</Tex> partition it: every element of{" "}
          <Tex>{"A"}</Tex> is in exactly one class.
        </p>
      </Theorem>
      <Proof>
        <p>
          Every <Tex>{"a"}</Tex> is in its own class, <Tex>{"[a]"}</Tex>, by reflexivity. Suppose some <Tex>{"c"}</Tex>{" "}
          is in both <Tex>{"[a]"}</Tex> and <Tex>{"[b]"}</Tex>, so <Tex>{"c \\mathrel{R} a"}</Tex> and{" "}
          <Tex>{"c \\mathrel{R} b"}</Tex>. Then <Tex>{"a \\mathrel{R} c"}</Tex> by symmetry, and{" "}
          <Tex>{"a \\mathrel{R} b"}</Tex> by transitivity. Now any <Tex>{"x \\in [a]"}</Tex> has{" "}
          <Tex>{"x \\mathrel{R} a"}</Tex> and so <Tex>{"x \\mathrel{R} b"}</Tex>, so <Tex>{"[a] \\subseteq [b]"}</Tex>,
          and the same argument with <Tex>{"a"}</Tex> and <Tex>{"b"}</Tex> swapped gives{" "}
          <Tex>{"[b] \\subseteq [a]"}</Tex>. So two classes that share an element are equal, and no element is in two
          different classes.
        </p>
      </Proof>
      <Example name="Remainders">
        <p>
          &ldquo;Has the same remainder on division by 3&rdquo; is an equivalence relation on the integers. Its classes
          are <Tex>{"[0] = \\{\\dots, -3, 0, 3, 6, \\dots\\}"}</Tex>, <Tex>{"[1]"}</Tex> and <Tex>{"[2]"}</Tex>, and{" "}
          <Tex>{"[7] = [1]"}</Tex>: every integer is in exactly one of the three. Clock arithmetic works with the
          classes as if they were numbers.
        </p>
      </Example>
      <Definition term="Partial order">
        <p>
          A partial order is reflexive, transitive and antisymmetric: <Tex>{"a \\mathrel{R} b"}</Tex> and{" "}
          <Tex>{"b \\mathrel{R} a"}</Tex> together give <Tex>{"a = b"}</Tex>. <Tex>{"\\le"}</Tex> on numbers,{" "}
          <Tex>{"\\subseteq"}</Tex> on sets and &ldquo;divides&rdquo; on the positive integers are partial orders.
          Partial, because two elements may not be comparable at all: neither of 2 and 3 divides the other.
        </p>
      </Definition>
      <Gap>
        <p>
          Symmetric and antisymmetric are not opposites. Equality on a set is both. On <Tex>{"\\{1, 2, 3\\}"}</Tex>, the
          relation <Tex>{"\\{(1, 2), (2, 1), (1, 3)\\}"}</Tex> is neither: it has <Tex>{"(1, 3)"}</Tex> without{" "}
          <Tex>{"(3, 1)"}</Tex>, and both <Tex>{"(1, 2)"}</Tex> and <Tex>{"(2, 1)"}</Tex> with <Tex>{"1 \\ne 2"}</Tex>.
        </p>
      </Gap>
      <Slot id="rl-classes" />
      <Check>
        <p>
          On the set of words, &ldquo;has the same length as&rdquo; is an equivalence relation. What is the class of{" "}
          <Tex>{"\\text{cat}"}</Tex>, and how are its classes like the keys of a dictionary that groups words by length?
        </p>
        <Answer>
          <p>
            The class of <Tex>{"\\text{cat}"}</Tex> is every word of three letters. A dictionary from each length to its
            words has one key for each class, and each word appears under exactly one key, because the classes partition
            the words.
          </p>
        </Answer>
      </Check>

      <h2 className="text-h4">Prove it</h2>
      <Slot id="fn-prove" />

      <Next>
        <NextLesson id="dm-induction">
          The way to prove a statement for every natural number: show it for the first, and show each case carries it to
          the next.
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

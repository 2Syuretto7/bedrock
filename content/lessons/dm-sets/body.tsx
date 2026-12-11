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
import { VennCompare } from "@/components/viz/lazy";

/** Discrete maths and proof, lesson 1: sets, and the operations on them. */
export default function Body() {
  return (
    <>
      <p>
        In Python a set was a tool for keeping values once. In mathematics it is the language everything else is written
        in: a function is a set of pairs, an event in probability is a set of outcomes, a graph is a set of points and a
        set of lines between them. This lesson gives the words, and the one way of proving two sets equal that every
        later proof uses.
      </p>

      <h2 className="text-h4">Sets and subsets</h2>
      <Definition term="Set">
        <p>
          A set is a collection of different objects, its elements. <Tex>{"x \\in A"}</Tex> says <Tex>{"x"}</Tex> is an
          element of <Tex>{"A"}</Tex>, and <Tex>{"x \\notin A"}</Tex> that it is not. A set can be listed, as{" "}
          <Tex>{"\\{1, 2, 3\\}"}</Tex>, where order and repeats do not matter, so{" "}
          <Tex>{"\\{3, 1, 1, 2\\} = \\{1, 2, 3\\}"}</Tex>. Or it can be given by a rule, in set-builder notation:{" "}
          <Tex>{"\\{x \\in \\mathbb{Z} : 0 < x < 5\\}"}</Tex> is the integers <Tex>{"x"}</Tex> such that{" "}
          <Tex>{"0 < x < 5"}</Tex>, which is <Tex>{"\\{1, 2, 3, 4\\}"}</Tex>. The empty set <Tex>{"\\varnothing"}</Tex>{" "}
          has no elements, and <Tex>{"|A|"}</Tex>, the cardinality of a finite set, is how many elements it has.
        </p>
      </Definition>
      <Example name="A set given by a rule">
        <p>
          <Tex>{"\\{n^2 : n \\in \\mathbb{Z},\\ -2 \\le n \\le 2\\}"}</Tex> is the squares of <Tex>{"-2"}</Tex>,{" "}
          <Tex>{"-1"}</Tex>, 0, 1 and 2, which are 4, 1, 0, 1 and 4. As a set that is <Tex>{"\\{0, 1, 4\\}"}</Tex>, so
          its cardinality is 3, not 5: five values of <Tex>{"n"}</Tex> give only three different squares.
        </p>
      </Example>
      <Gap>
        <p>
          A set can be an element of another set. <Tex>{"\\varnothing"}</Tex> has no elements, but{" "}
          <Tex>{"\\{\\varnothing\\}"}</Tex> has one, the empty set, as an empty box inside a box is still something in
          the outer box. Here <Tex>{"\\mathbb{N} = \\{0, 1, 2, \\dots\\}"}</Tex>, as in Python&rsquo;s{" "}
          <Tex>{"\\texttt{range}"}</Tex>; some books start it at 1.
        </p>
      </Gap>
      <Slot id="ds-notation" />
      <Definition term="Subset">
        <p>
          <Tex>{"A \\subseteq B"}</Tex>, <Tex>{"A"}</Tex> is a subset of <Tex>{"B"}</Tex>, when every element of{" "}
          <Tex>{"A"}</Tex> is an element of <Tex>{"B"}</Tex>: <Tex>{"\\forall x\\,(x \\in A \\to x \\in B)"}</Tex>.{" "}
          <Tex>{"A \\subset B"}</Tex>, a proper subset, means <Tex>{"A \\subseteq B"}</Tex> and <Tex>{"A \\ne B"}</Tex>.
          Every set is a subset of itself, and <Tex>{"\\varnothing \\subseteq A"}</Tex> for every <Tex>{"A"}</Tex>,
          since the empty set has no element that could fail to be in <Tex>{"A"}</Tex>.
        </p>
      </Definition>
      <Principle name="Equal by double inclusion">
        <p>
          Two sets are equal when they have the same elements, which is when each is a subset of the other:{" "}
          <Tex>{"A = B"}</Tex> exactly when <Tex>{"A \\subseteq B"}</Tex> and <Tex>{"B \\subseteq A"}</Tex>. To prove{" "}
          <Tex>{"A \\subseteq B"}</Tex>, take an arbitrary element <Tex>{"x"}</Tex> of <Tex>{"A"}</Tex> and show from
          the definitions that <Tex>{"x \\in B"}</Tex>. To prove <Tex>{"A = B"}</Tex>, do that both ways round.
        </p>
      </Principle>
      <Gap>
        <p>
          <Tex>{"\\in"}</Tex> and <Tex>{"\\subseteq"}</Tex> are different questions. <Tex>{"2 \\in \\{1, 2\\}"}</Tex>{" "}
          and <Tex>{"\\{2\\} \\subseteq \\{1, 2\\}"}</Tex> are true, but <Tex>{"\\{2\\} \\in \\{1, 2\\}"}</Tex> is
          false: the set <Tex>{"\\{2\\}"}</Tex> is not one of the two elements, which are numbers.
        </p>
      </Gap>
      <Slot id="ds-subsets" />
      <Check>
        <p>
          Is <Tex>{"\\{x \\in \\mathbb{Z} : x^2 = x\\}"}</Tex> equal to <Tex>{"\\{0, 1\\}"}</Tex>? Say what each of the
          two inclusions needs.
        </p>
        <Answer>
          <p>
            Yes. For <Tex>{"\\supseteq"}</Tex>: <Tex>{"0^2 = 0"}</Tex> and <Tex>{"1^2 = 1"}</Tex>. For{" "}
            <Tex>{"\\subseteq"}</Tex>: if <Tex>{"x^2 = x"}</Tex> then <Tex>{"x(x - 1) = 0"}</Tex>, so{" "}
            <Tex>{"x = 0"}</Tex> or <Tex>{"x = 1"}</Tex>. Each side is a subset of the other.
          </p>
        </Answer>
      </Check>

      <h2 className="text-h4">Operations on sets</h2>
      <Definition term="Union, intersection, difference and complement">
        <p>
          <Tex>{"A \\cup B = \\{x : x \\in A \\text{ or } x \\in B\\}"}</Tex>, the union;{" "}
          <Tex>{"A \\cap B = \\{x : x \\in A \\text{ and } x \\in B\\}"}</Tex>, the intersection; and{" "}
          <Tex>{"A - B = \\{x : x \\in A \\text{ and } x \\notin B\\}"}</Tex>, the difference, also written{" "}
          <Tex>{"A \\setminus B"}</Tex>. When every set in sight lies inside one universe <Tex>{"U"}</Tex>, the
          complement of <Tex>{"A"}</Tex> is <Tex>{"A^c = U - A"}</Tex>. Sets with no element in common,{" "}
          <Tex>{"A \\cap B = \\varnothing"}</Tex>, are disjoint. These are Python&rsquo;s <Tex>{"|"}</Tex>,{" "}
          <Tex>{"\\&"}</Tex> and <Tex>{"-"}</Tex>, with each &ldquo;or&rdquo;, &ldquo;and&rdquo; and &ldquo;not&rdquo;
          read as in logic.
        </p>
      </Definition>
      <Interactive name="Regions of three sets">
        <p className="text-body text-ink-secondary">
          Choose two sets built from <Tex>{"A"}</Tex>, <Tex>{"B"}</Tex> and <Tex>{"C"}</Tex>. Each Venn diagram fills
          the regions its set covers, and lists the numbers from 1 to 20 it holds. Every region holds a number, so two
          sets with the same numbers here have the same regions, and are equal for any three sets at all. Find the pairs
          that are equal, and for the rest the number that tells them apart.
        </p>
        <VennCompare />
      </Interactive>
      <Theorem name="De Morgan's laws for sets">
        <p>
          For sets <Tex>{"A"}</Tex> and <Tex>{"B"}</Tex> in a universe <Tex>{"U"}</Tex>,{" "}
          <Tex>{"(A \\cup B)^c = A^c \\cap B^c"}</Tex> and <Tex>{"(A \\cap B)^c = A^c \\cup B^c"}</Tex>.
        </p>
      </Theorem>
      <Proof>
        <p>
          For any <Tex>{"x"}</Tex> in <Tex>{"U"}</Tex>, <Tex>{"x \\in (A \\cup B)^c"}</Tex> means{" "}
          <Tex>{"\\neg(x \\in A \\lor x \\in B)"}</Tex>, which by De Morgan&rsquo;s law of logic is equivalent to{" "}
          <Tex>{"x \\notin A \\land x \\notin B"}</Tex>, which means <Tex>{"x \\in A^c \\cap B^c"}</Tex>. Each step goes
          both ways, so every element of either set is in the other: both inclusions at once, and the sets are equal.
          The second law is the same with <Tex>{"\\land"}</Tex> and <Tex>{"\\lor"}</Tex> swapped.
        </p>
      </Proof>
      <Principle name="Laws of sets are laws of logic">
        <p>
          Every law of sets comes from a law of logic read element by element. As{" "}
          <Tex>{"P \\land (Q \\lor R) \\equiv (P \\land Q) \\lor (P \\land R)"}</Tex>, so{" "}
          <Tex>{"A \\cap (B \\cup C) = (A \\cap B) \\cup (A \\cap C)"}</Tex>; and a claimed law that fails has a
          counterexample, an element in one side and not the other.
        </p>
      </Principle>
      <Gap>
        <p>
          Taking away a union or an intersection does not share out as it looks. <Tex>{"A - (B \\cap C)"}</Tex> is{" "}
          <Tex>{"(A - B) \\cup (A - C)"}</Tex>: the <Tex>{"\\cap"}</Tex> turns into <Tex>{"\\cup"}</Tex>, as De Morgan
          turns and into or. Put those two side by side in the visual, then put <Tex>{"A - (B \\cap C)"}</Tex> beside{" "}
          <Tex>{"(A - B) \\cap (A - C)"}</Tex>, and find a number in one and not the other.
        </p>
      </Gap>
      <Slot id="so-ops" />
      <Theorem name="Inclusion–exclusion">
        <p>
          For finite sets, <Tex>{"|A \\cup B| = |A| + |B| - |A \\cap B|"}</Tex>, and for three,{" "}
          <Tex>
            {"|A \\cup B \\cup C| = |A| + |B| + |C| - |A \\cap B| - |A \\cap C| - |B \\cap C| + |A \\cap B \\cap C|"}
          </Tex>
          .
        </p>
      </Theorem>
      <Proof>
        <p>
          <Tex>{"A \\cup B"}</Tex> splits into the disjoint sets <Tex>{"A"}</Tex> and <Tex>{"B - A"}</Tex>, so by the
          sum rule <Tex>{"|A \\cup B| = |A| + |B - A|"}</Tex>. And <Tex>{"B"}</Tex> splits into the disjoint sets{" "}
          <Tex>{"B - A"}</Tex> and <Tex>{"A \\cap B"}</Tex>, so <Tex>{"|B - A| = |B| - |A \\cap B|"}</Tex>. Putting the
          second into the first gives the formula. For three sets, an element in exactly <Tex>{"k \\ge 1"}</Tex> of them
          is counted <Tex>{"k - \\binom{k}{2} + \\binom{k}{3}"}</Tex> times on the right, which is 1 for{" "}
          <Tex>{"k"}</Tex> = 1, 2 and 3.
        </p>
      </Proof>
      <Example name="Divisible by 2, 3 or 5">
        <p>
          Of the numbers 1 to 100, 50 are divisible by 2, 33 by 3 and 20 by 5. Those divisible by two of them are
          divisible by their product: 16 by 6, 10 by 10 and 6 by 15; and 3 are divisible by 30. So{" "}
          <Tex>{"50 + 33 + 20 - 16 - 10 - 6 + 3 = 74"}</Tex> are divisible by at least one, and 26 by none.
        </p>
      </Example>
      <Slot id="so-count" />
      <Check>
        <p>
          A set <Tex>{"A"}</Tex> has 5 elements and <Tex>{"B"}</Tex> has 7. What are the smallest and largest that{" "}
          <Tex>{"|A \\cup B|"}</Tex> can be?
        </p>
        <Answer>
          <p>
            7 and 12. The union is smallest when <Tex>{"A \\subseteq B"}</Tex>, so <Tex>{"|A \\cap B| = 5"}</Tex> and{" "}
            <Tex>{"5 + 7 - 5 = 7"}</Tex>; largest when they are disjoint, <Tex>{"5 + 7 - 0 = 12"}</Tex>.
          </p>
        </Answer>
      </Check>

      <h2 className="text-h4">Products and power sets</h2>
      <Definition term="Cartesian product">
        <p>
          <Tex>{"A \\times B = \\{(a, b) : a \\in A,\\ b \\in B\\}"}</Tex>, the set of ordered pairs whose first entry
          is from <Tex>{"A"}</Tex> and second from <Tex>{"B"}</Tex>. By the product rule,{" "}
          <Tex>{"|A \\times B| = |A| \\cdot |B|"}</Tex>. Order matters in a pair, so <Tex>{"(1, 2) \\ne (2, 1)"}</Tex>{" "}
          and <Tex>{"A \\times B"}</Tex> is usually not <Tex>{"B \\times A"}</Tex>. The plane is{" "}
          <Tex>{"\\mathbb{R} \\times \\mathbb{R}"}</Tex>.
        </p>
      </Definition>
      <Definition term="Tuples and powers of a set">
        <p>
          In the same way <Tex>{"A_1 \\times A_2 \\times \\cdots \\times A_k"}</Tex> is the set of ordered{" "}
          <Tex>{"k"}</Tex>-tuples <Tex>{"(a_1, a_2, \\dots, a_k)"}</Tex> with each <Tex>{"a_i \\in A_i"}</Tex>, and it
          has <Tex>{"|A_1| \\cdot |A_2| \\cdots |A_k|"}</Tex> elements. <Tex>{"A^k"}</Tex> is{" "}
          <Tex>{"A \\times A \\times \\cdots \\times A"}</Tex> with <Tex>{"k"}</Tex> factors, so{" "}
          <Tex>{"|A^k| = |A|^k"}</Tex>. Two tuples are equal only when they agree in every place.
        </p>
      </Definition>
      <Example name="Strings are tuples">
        <p>
          A string of 8 bits is an element of <Tex>{"\\{0, 1\\}^8"}</Tex>, so there are <Tex>{"2^8 = 256"}</Tex> of
          them, one for each value a byte can hold. A password of 4 lower-case letters is an element of{" "}
          <Tex>{"L^4"}</Tex>, where <Tex>{"L"}</Tex> is the 26 letters: <Tex>{"26^4 = 456\\,976"}</Tex> passwords.
        </p>
      </Example>
      <Gap>
        <p>
          A product with an empty factor is empty: <Tex>{"A \\times \\varnothing = \\varnothing"}</Tex>, as there is no
          second entry to choose. And <Tex>{"A \\times B = B \\times A"}</Tex> only when <Tex>{"A = B"}</Tex> or one of
          them is empty, since <Tex>{"(a, b)"}</Tex> and <Tex>{"(b, a)"}</Tex> are different pairs when{" "}
          <Tex>{"a \\ne b"}</Tex>.
        </p>
      </Gap>
      <Slot id="pp-product" />
      <Definition term="Power set">
        <p>
          The power set <Tex>{"\\mathcal{P}(A)"}</Tex> is the set of all subsets of <Tex>{"A"}</Tex>. For example,{" "}
          <Tex>{"\\mathcal{P}(\\{a, b\\}) = \\{\\varnothing, \\{a\\}, \\{b\\}, \\{a, b\\}\\}"}</Tex>, four subsets of a
          set of two.
        </p>
      </Definition>
      <Theorem name="Counting subsets">
        <p>
          A set of <Tex>{"n"}</Tex> elements has <Tex>{"2^n"}</Tex> subsets: <Tex>{"|\\mathcal{P}(A)| = 2^{|A|}"}</Tex>.
        </p>
      </Theorem>
      <Proof>
        <p>
          A subset is fixed by deciding, for each element of <Tex>{"A"}</Tex> in turn, whether it is in or out: two
          choices, whatever was decided before. Different decisions give different subsets, and every subset comes from
          one list of decisions. By the product rule there are{" "}
          <Tex>{"2 \\times 2 \\times \\cdots \\times 2 = 2^n"}</Tex> lists of decisions, so <Tex>{"2^n"}</Tex> subsets.
        </p>
      </Proof>
      <p>
        The decisions are bits: the subsets of an <Tex>{"n"}</Tex>-element set match the <Tex>{"n"}</Tex>-bit patterns
        one for one. Counted by size instead, there are <Tex>{"\\binom{n}{k}"}</Tex> subsets with <Tex>{"k"}</Tex>{" "}
        elements, so <Tex>{"\\binom{n}{0} + \\binom{n}{1} + \\cdots + \\binom{n}{n} = 2^n"}</Tex>.
      </p>
      <Example name="Sets of sets">
        <p>
          <Tex>{"\\mathcal{P}(\\varnothing) = \\{\\varnothing\\}"}</Tex>, which has one element, as{" "}
          <Tex>{"2^0 = 1"}</Tex>: the empty set has exactly one subset, itself. Its power set in turn,{" "}
          <Tex>{"\\mathcal{P}(\\{\\varnothing\\}) = \\{\\varnothing, \\{\\varnothing\\}\\}"}</Tex>, has two. Each power
          set is a set whose elements are sets, so <Tex>{"\\in"}</Tex> and <Tex>{"\\subseteq"}</Tex> must be kept apart:{" "}
          <Tex>{"X \\in \\mathcal{P}(A)"}</Tex> says exactly that <Tex>{"X \\subseteq A"}</Tex>.
        </p>
      </Example>
      <Slot id="ds-power" />
      <Check>
        <p>
          How many subsets of <Tex>{"\\{1, 2, 3, 4, 5\\}"}</Tex> contain the element 1?
        </p>
        <Answer>
          <p>
            16, which is half of the 32. Decide about 1 first, then the other four elements freely:{" "}
            <Tex>{"1 \\times 2^4 = 16"}</Tex>. Or pair each subset without 1 with the same subset and 1 added; the pairs
            split the 32 subsets in half.
          </p>
        </Answer>
      </Check>

      <h2 className="text-h4">Prove it</h2>
      <Slot id="ds-prove" />

      <Next>
        <NextLesson id="dm-functions">
          A function as a set of pairs, one for each element of its domain; which functions can be undone; and
          relations, the sets of pairs that say which elements go together.
        </NextLesson>
        <p>
          <strong className="font-medium">Splits that must not meet.</strong> A model is trained on one set of examples
          and tested on another, and the test means nothing if the two share an example. Checking that the training and
          test sets are disjoint, that their intersection is empty, is one of the first things a careful evaluation
          does.
        </p>
      </Next>
    </>
  );
}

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
import { DiagonalArgument } from "@/components/viz/lazy";

/** Discrete maths and proof, lesson 4: countable sets and Cantor's diagonal argument. */
export default function Body() {
  return (
    <>
      <p>
        Counting a finite set pairs its elements off with 1, 2, 3 and so on until they run out. Infinite sets never run
        out, but the pairing still makes sense: two sets are the same size when a bijection matches every element of one
        with exactly one of the other. By that test some infinite sets that look bigger than the natural numbers are
        not, and some really are bigger. A computer scientist meets the second kind as the fact that most functions
        cannot be computed by any program at all.
      </p>

      <h2 className="text-h4">Same size, by bijections</h2>
      <Definition term="Same size, countable">
        <p>
          Sets <Tex>{"A"}</Tex> and <Tex>{"B"}</Tex> have the same size, written <Tex>{"|A| = |B|"}</Tex>, when there is
          a bijection <Tex>{"f : A \\to B"}</Tex>. A set is countably infinite when it has the same size as{" "}
          <Tex>{"\\mathbb{N} = \\{0, 1, 2, \\dots\\}"}</Tex>, and countable when it is finite or countably infinite. A
          bijection <Tex>{"f : \\mathbb{N} \\to A"}</Tex> is a list of <Tex>{"A"}</Tex>:{" "}
          <Tex>{"f(0), f(1), f(2), \\dots"}</Tex>, in which every element appears at exactly one place.
        </p>
      </Definition>
      <Example name="Even numbers and integers">
        <p>
          <Tex>{"n \\mapsto 2n"}</Tex> is a bijection from <Tex>{"\\mathbb{N}"}</Tex> to the even natural numbers, so
          there are exactly as many even numbers as natural numbers, though the evens leave out every other one. The
          integers can be listed by going out from 0 both ways in turn: <Tex>{"0, 1, -1, 2, -2, 3, -3, \\dots"}</Tex>.
          Each integer appears once, at a place that can be worked out, so <Tex>{"\\mathbb{Z}"}</Tex> is countable.
        </p>
      </Example>
      <Gap>
        <p>
          A set can be the same size as a part of itself once it is infinite. Two sets are the same size when some
          bijection exists; a map that misses elements, such as <Tex>{"n \\mapsto 2n"}</Tex> from{" "}
          <Tex>{"\\mathbb{N}"}</Tex> to <Tex>{"\\mathbb{N}"}</Tex>, proves nothing about the sizes, because a better map
          may be found. For finite sets the pigeonhole principle rules this out, and that is what makes infinite sets
          strange.
        </p>
      </Gap>
      <Principle name="Listing is enough">
        <p>
          To prove a set countable, list it so that every element turns up at some finite place. Repeats do no harm:
          striking out each element after its first appearance leaves a list with no repeats, and so a bijection. A part
          of a countable set is countable too, as striking out the elements not in the part leaves a list of it.
        </p>
      </Principle>
      <Slot id="ca-listing" />

      <Theorem name="Pairs of natural numbers are countable">
        <p>
          <Tex>{"\\mathbb{N} \\times \\mathbb{N}"}</Tex> is countable.
        </p>
      </Theorem>
      <Proof>
        <p>
          List the pairs by diagonals, those with <Tex>{"i + j = 0"}</Tex> first, then those with{" "}
          <Tex>{"i + j = 1"}</Tex>, and so on, each diagonal in order of <Tex>{"j"}</Tex>:{" "}
          <Tex>{"(0, 0), (1, 0), (0, 1), (2, 0), (1, 1), (0, 2), \\dots"}</Tex>. The diagonal <Tex>{"i + j = s"}</Tex>{" "}
          has <Tex>{"s + 1"}</Tex> pairs, so the diagonals before it hold{" "}
          <Tex>{"1 + 2 + \\dots + s = \\tfrac{s(s+1)}{2}"}</Tex>, and <Tex>{"(i, j)"}</Tex> is at place{" "}
          <Tex>{"\\tfrac{(i+j)(i+j+1)}{2} + j"}</Tex>, counting from 0. Every pair is on exactly one diagonal, at
          exactly one place in it, so it appears exactly once.
        </p>
      </Proof>
      <Example name="The fractions">
        <p>
          Every positive fraction is <Tex>{"p/q"}</Tex> for a pair <Tex>{"(p, q)"}</Tex> of positive integers, so the
          positive rationals can be listed by running through the pairs in the same way, by <Tex>{"p + q"}</Tex>, and
          skipping any <Tex>{"p/q"}</Tex> not in lowest terms, which has appeared already:{" "}
          <Tex>
            {
              "\\tfrac11, \\tfrac12, \\tfrac21, \\tfrac13, \\tfrac31, \\tfrac14, \\tfrac23, \\tfrac32, \\tfrac41, \\dots"
            }
          </Tex>
          . Putting 0 first and each negative straight after its positive lists all of <Tex>{"\\mathbb{Q}"}</Tex>. The
          rationals are dense, with infinitely many between any two, and still no more numerous than{" "}
          <Tex>{"\\mathbb{N}"}</Tex>.
        </p>
      </Example>
      <Principle name="Finite strings are countable">
        <p>
          The strings over a finite alphabet can be listed by length, and within one length alphabetically: there are
          finitely many of each length, so each string appears at a finite place. Every program is a finite string, so
          there are only countably many programs, in any language.
        </p>
      </Principle>
      <Slot id="ca-pairs" />
      <Check>
        <p>
          Is the set of all finite lists of natural numbers, such as <Tex>{"[3, 0, 7]"}</Tex>, countable?
        </p>
        <Answer>
          <p>
            Yes. Write each list as a string over the twelve symbols <Tex>{"0"}</Tex> to <Tex>{"9"}</Tex>, the comma and
            a bracket, which can be listed by length. Lists of length <Tex>{"k"}</Tex> are <Tex>{"\\mathbb{N}^k"}</Tex>,
            so another way is to list <Tex>{"\\mathbb{N}^k"}</Tex> for each <Tex>{"k"}</Tex> and interleave the lists as
            the pairs were.
          </p>
        </Answer>
      </Check>

      <h2 className="text-h4">The diagonal argument</h2>
      <Theorem name="The 0–1 sequences are uncountable">
        <p>
          The set of infinite sequences <Tex>{"(b_0, b_1, b_2, \\dots)"}</Tex> of 0s and 1s is not countable.
        </p>
      </Theorem>
      <Proof>
        <p>
          Suppose it were, and let <Tex>{"s_0, s_1, s_2, \\dots"}</Tex> be a list of every such sequence, with{" "}
          <Tex>{"s_i(k)"}</Tex> the term at place <Tex>{"k"}</Tex> of <Tex>{"s_i"}</Tex>. Define the sequence{" "}
          <Tex>{"d"}</Tex> by <Tex>{"d(k) = 1 - s_k(k)"}</Tex>, flipping the bits down the diagonal of the list. Then{" "}
          <Tex>{"d"}</Tex> is a 0&ndash;1 sequence, so it is <Tex>{"s_m"}</Tex> for some <Tex>{"m"}</Tex>. But{" "}
          <Tex>{"d(m) = 1 - s_m(m) \\ne s_m(m)"}</Tex>, so <Tex>{"d \\ne s_m"}</Tex>. This contradiction shows that no
          list holds every sequence.
        </p>
      </Proof>
      <Interactive name="Flip the diagonal">
        <p className="text-body text-ink-secondary">
          The start of a list of 0&ndash;1 sequences, each bit a button. Change any bits you like and watch d, the
          diagonal flipped, differ from each row at that row&rsquo;s own place. Then put d at the top of the list: the
          new list has a new diagonal, and a new d that it misses.
        </p>
        <DiagonalArgument />
      </Interactive>
      <Example name="The real numbers">
        <p>
          The same argument shows that the reals in <Tex>{"(0, 1)"}</Tex> cannot be listed. Given a list{" "}
          <Tex>{"r_1, r_2, \\dots"}</Tex> written as decimals, build <Tex>{"d = 0.d_1 d_2 d_3 \\dots"}</Tex> with{" "}
          <Tex>{"d_k = 4"}</Tex> when the <Tex>{"k"}</Tex>-th digit of <Tex>{"r_k"}</Tex> is 5, and{" "}
          <Tex>{"d_k = 5"}</Tex> otherwise. Using only 4 and 5 sidesteps numbers with two decimals, such as{" "}
          <Tex>{"0.5 = 0.4\\dot{9}"}</Tex>: <Tex>{"d"}</Tex> has one decimal, and it differs from every{" "}
          <Tex>{"r_k"}</Tex> in its <Tex>{"k"}</Tex>-th digit. So <Tex>{"(0, 1)"}</Tex>, and with it{" "}
          <Tex>{"\\mathbb{R}"}</Tex>, is uncountable.
        </p>
      </Example>
      <Slot id="dg-sequences" />

      <Theorem name="Cantor's theorem">
        <p>
          For any set <Tex>{"A"}</Tex>, no function <Tex>{"f : A \\to \\mathcal{P}(A)"}</Tex> is surjective. In
          particular, <Tex>{"\\mathcal{P}(\\mathbb{N})"}</Tex> is uncountable.
        </p>
      </Theorem>
      <Proof>
        <p>
          Given <Tex>{"f"}</Tex>, let <Tex>{"D = \\{a \\in A : a \\notin f(a)\\}"}</Tex>, a subset of <Tex>{"A"}</Tex>.
          If <Tex>{"D = f(a)"}</Tex> for some <Tex>{"a"}</Tex>, then <Tex>{"a \\in D"}</Tex> exactly when{" "}
          <Tex>{"a \\notin f(a) = D"}</Tex>, which is impossible either way. So <Tex>{"D"}</Tex> is not in the image,
          and <Tex>{"f"}</Tex> is not surjective. A list of <Tex>{"\\mathcal{P}(\\mathbb{N})"}</Tex> would be a
          surjection from <Tex>{"\\mathbb{N}"}</Tex>, so there is none.
        </p>
      </Proof>
      <Principle name="The same argument, three times">
        <p>
          A subset <Tex>{"S"}</Tex> of <Tex>{"\\mathbb{N}"}</Tex> is the 0&ndash;1 sequence with a 1 at each place in{" "}
          <Tex>{"S"}</Tex>, and <Tex>{"D"}</Tex> is the diagonal flipped: <Tex>{"k \\in D"}</Tex> exactly when{" "}
          <Tex>{"k \\notin f(k)"}</Tex>. The diagonal argument is always the same move: from a list, build something
          that differs from its <Tex>{"k"}</Tex>-th entry at place <Tex>{"k"}</Tex>. Since the finite strings, and so
          the programs, are countable but the functions from <Tex>{"\\mathbb{N}"}</Tex> to <Tex>{"\\{0, 1\\}"}</Tex> are
          not, most such functions are computed by no program.
        </p>
      </Principle>
      <Gap>
        <p>
          The diagonal argument does not show <Tex>{"\\mathbb{Q}"}</Tex> is uncountable. Run on a list of the rationals
          in <Tex>{"(0, 1)"}</Tex>, it builds a number that is missed, but nothing makes that number rational: its
          digits need not repeat. The argument proves a set uncountable only when the thing it builds is certain to be
          in the set.
        </p>
      </Gap>
      <Slot id="dg-cantor" />
      <Check>
        <p>
          The set of 0&ndash;1 sequences that are 0 from some place on is a part of an uncountable set. Is it countable?
        </p>
        <Answer>
          <p>
            Yes. Such a sequence is a finite string of 0s and 1s followed by 0s for ever, so it is fixed by the string
            up to its last 1, and the finite strings are countable. A part of an uncountable set can be small; the
            diagonal sequence <Tex>{"d"}</Tex> built from a list of these need not end in 0s.
          </p>
        </Answer>
      </Check>

      <h2 className="text-h4">Prove it</h2>
      <Slot id="ca-prove" />

      <Next>
        <NextLesson id="dm-induction">
          Induction, the proof that walks up <Tex>{"\\mathbb{N}"}</Tex> one step at a time: a statement true at 0, and
          carried from each number to the next, is true at every place in the list.
        </NextLesson>
        <p>
          Recursive definitions, which build a set or a function in finitely many steps from a start, so that what they
          build can be listed; and the proofs by induction that such definitions, and the programs that follow them, are
          right.
        </p>
      </Next>
    </>
  );
}

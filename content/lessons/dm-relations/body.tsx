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
import { RelationGrid } from "@/components/viz/lazy";

/** Discrete maths and proof, lesson 3: relations, equivalence classes and partial orders. */
export default function Body() {
  return (
    <>
      <p>
        A function pairs each input with exactly one output. A relation is looser: any set of pairs at all. &ldquo;Is
        less than&rdquo;, &ldquo;divides&rdquo;, &ldquo;has the same remainder as&rdquo; and &ldquo;must be taken
        before&rdquo; are relations, and two kinds of them do most of the work in mathematics: those that say when two
        things count as the same, and those that rank things, some above others.
      </p>

      <h2 className="text-h4">Relations and their properties</h2>
      <Definition term="Relation">
        <p>
          A relation <Tex>{"R"}</Tex> on a set <Tex>{"A"}</Tex> is a subset of <Tex>{"A \\times A"}</Tex>, and{" "}
          <Tex>{"a \\mathrel{R} b"}</Tex> means <Tex>{"(a, b) \\in R"}</Tex>. Equals, less than, &ldquo;divides&rdquo;
          and &ldquo;has the same remainder on division by 3 as&rdquo; are relations on the integers. The converse{" "}
          <Tex>{"R^{-1} = \\{(b, a) : (a, b) \\in R\\}"}</Tex> turns every pair round: the converse of <Tex>{"<"}</Tex>{" "}
          is <Tex>{">"}</Tex>. On a finite set, a relation can be drawn as a grid, a mark in row <Tex>{"a"}</Tex> and
          column <Tex>{"b"}</Tex> for each pair, or as dots with an arrow from <Tex>{"a"}</Tex> to <Tex>{"b"}</Tex>.
        </p>
      </Definition>
      <Definition term="Reflexive, symmetric, transitive">
        <p>
          <Tex>{"R"}</Tex> is reflexive when <Tex>{"a \\mathrel{R} a"}</Tex> for every <Tex>{"a \\in A"}</Tex>, the
          whole diagonal of the grid; symmetric when <Tex>{"a \\mathrel{R} b"}</Tex> always gives{" "}
          <Tex>{"b \\mathrel{R} a"}</Tex>, so <Tex>{"R = R^{-1}"}</Tex> and the grid is the same flipped about its
          diagonal; and transitive when <Tex>{"a \\mathrel{R} b"}</Tex> and <Tex>{"b \\mathrel{R} c"}</Tex> always give{" "}
          <Tex>{"a \\mathrel{R} c"}</Tex>, so every two-step path has a one-step short cut.
        </p>
      </Definition>
      <Example name="Three properties, checked">
        <p>
          On the integers, <Tex>{"<"}</Tex> is transitive but neither reflexive, as <Tex>{"1 < 1"}</Tex> is false, nor
          symmetric. &ldquo;Differs by at most 1&rdquo; is reflexive and symmetric but not transitive: 1 and 2 differ by
          1, 2 and 3 differ by 1, but 1 and 3 differ by 2. Each property is a statement about every element, or every
          pair, so one counterexample is enough to break it.
        </p>
      </Example>
      <Interactive name="A relation on four elements">
        <p className="text-body text-ink-secondary">
          Switch pairs on and off, or start from one of the rules below the grid. The visual says which properties the
          relation has, and for each it lacks, the pairs that break it. Make it an equivalence relation, then a partial
          order, and see what it lists for each.
        </p>
        <RelationGrid />
      </Interactive>
      <Principle name="Counting relations">
        <p>
          A relation on an <Tex>{"n"}</Tex>-element set is any subset of the <Tex>{"n^2"}</Tex> pairs, so there are{" "}
          <Tex>{"2^{n^2}"}</Tex> of them. A property that fixes some pairs, or ties pairs together, leaves fewer free
          choices: count the choices that are still free, then raise 2 to that power.
        </p>
      </Principle>
      <Gap>
        <p>
          Symmetric and transitive do not give reflexive. The tempting proof takes <Tex>{"a \\mathrel{R} b"}</Tex>, then{" "}
          <Tex>{"b \\mathrel{R} a"}</Tex> by symmetry, then <Tex>{"a \\mathrel{R} a"}</Tex> by transitivity. But it
          needs some <Tex>{"b"}</Tex> with <Tex>{"a \\mathrel{R} b"}</Tex> to start from, and an element related to
          nothing breaks it: the empty relation is symmetric and transitive, and reflexive on no non-empty set.
        </p>
      </Gap>
      <Slot id="rl-props" />
      <Check>
        <p>On a set of people, is &ldquo;is a sibling of&rdquo; reflexive, symmetric, transitive?</p>
        <Answer>
          <p>
            Symmetric only. No one is their own sibling, so it is not reflexive. And it is not transitive: if Asha and
            Ravi are siblings, Asha is Ravi&rsquo;s sibling and Ravi is Asha&rsquo;s, but Asha is not Asha&rsquo;s own.
          </p>
        </Answer>
      </Check>

      <h2 className="text-h4">Equivalence relations and their classes</h2>
      <Definition term="Equivalence relation and class">
        <p>
          An equivalence relation is reflexive, symmetric and transitive: it says when two elements count as the same
          for some purpose. The equivalence class of <Tex>{"a"}</Tex> is{" "}
          <Tex>{"[a] = \\{x \\in A : x \\mathrel{R} a\\}"}</Tex>, everything that counts as the same as <Tex>{"a"}</Tex>
          , and any element of a class can stand for it.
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
      <Principle name="Partitions are equivalence relations">
        <p>
          The converse holds too. Given any partition of <Tex>{"A"}</Tex> into non-empty parts, &ldquo;is in the same
          part as&rdquo; is reflexive, symmetric and transitive, and its classes are the parts. So an equivalence
          relation and a partition are two descriptions of one thing, and counting the equivalence relations on a set is
          counting the ways to split it into parts.
        </p>
      </Principle>
      <Example name="Remainders">
        <p>
          &ldquo;Has the same remainder on division by 3&rdquo; is an equivalence relation on the integers. Its classes
          are <Tex>{"[0] = \\{\\dots, -3, 0, 3, 6, \\dots\\}"}</Tex>, <Tex>{"[1]"}</Tex> and <Tex>{"[2]"}</Tex>, and{" "}
          <Tex>{"[7] = [1]"}</Tex>: every integer is in exactly one of the three. Clock arithmetic works with the
          classes as if they were numbers.
        </p>
      </Example>
      <Example name="Fractions are classes">
        <p>
          On pairs of integers <Tex>{"(a, b)"}</Tex> with <Tex>{"b \\ne 0"}</Tex>, let{" "}
          <Tex>{"(a, b) \\sim (c, d)"}</Tex> when <Tex>{"ad = bc"}</Tex>. This is an equivalence relation, and the class
          of <Tex>{"(1, 2)"}</Tex> is <Tex>{"\\{(1, 2), (2, 4), (-3, -6), \\dots\\}"}</Tex>: every way of writing one
          half. A rational number is exactly such a class, which is why <Tex>{"\\tfrac{1}{2} = \\tfrac{2}{4}"}</Tex>.
        </p>
      </Example>
      <Gap>
        <p>
          A rule on classes must not depend on which element stands for a class. Adding fractions by adding tops and
          bottoms fails this: <Tex>{"\\tfrac{1}{2}"}</Tex> and <Tex>{"\\tfrac{1}{3}"}</Tex> would give{" "}
          <Tex>{"\\tfrac{2}{5}"}</Tex>, but <Tex>{"\\tfrac{2}{4}"}</Tex> and <Tex>{"\\tfrac{1}{3}"}</Tex>, the same two
          classes, would give <Tex>{"\\tfrac{3}{7}"}</Tex>, a different class.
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

      <h2 className="text-h4">Partial orders</h2>
      <Definition term="Partial order">
        <p>
          A partial order is reflexive, transitive and antisymmetric: <Tex>{"a \\mathrel{R} b"}</Tex> and{" "}
          <Tex>{"b \\mathrel{R} a"}</Tex> together give <Tex>{"a = b"}</Tex>. It is usually written{" "}
          <Tex>{"\\preceq"}</Tex>. <Tex>{"\\le"}</Tex> on numbers, <Tex>{"\\subseteq"}</Tex> on sets and
          &ldquo;divides&rdquo; on the positive integers are partial orders. Partial, because two elements may not be
          comparable at all: neither of 2 and 3 divides the other, and neither of <Tex>{"\\{1\\}"}</Tex> and{" "}
          <Tex>{"\\{2\\}"}</Tex> contains the other. A total order is one in which every two elements are comparable, as{" "}
          <Tex>{"\\le"}</Tex> on the integers is.
        </p>
      </Definition>
      <Definition term="Hasse diagram, minimal and maximal">
        <p>
          <Tex>{"b"}</Tex> covers <Tex>{"a"}</Tex> when <Tex>{"a \\preceq b"}</Tex>, <Tex>{"a \\ne b"}</Tex>, and
          nothing lies strictly between them. The Hasse diagram draws each element as a dot and each covering pair as a
          line, the larger above; every other pair follows by transitivity, so it is left out. An element is minimal
          when nothing is strictly below it, and maximal when nothing is strictly above it. A least element is below
          every element; a set can have several minimal elements but at most one least.
        </p>
      </Definition>
      <Example name="The divisors of 30">
        <p>
          Under divisibility, the divisors of 30 are 1 at the bottom, then 2, 3 and 5, then 6, 10 and 15, then 30 at the
          top. Each line joins a divisor to one a prime times larger: 12 lines, drawn as a cube. It is the same shape as
          the subsets of <Tex>{"\\{2, 3, 5\\}"}</Tex> under <Tex>{"\\subseteq"}</Tex>, with each divisor matched to the
          set of its primes.
        </p>
      </Example>
      <Gap>
        <p>
          Symmetric and antisymmetric are not opposites. Equality on a set is both. On <Tex>{"\\{1, 2, 3\\}"}</Tex>, the
          relation <Tex>{"\\{(1, 2), (2, 1), (1, 3)\\}"}</Tex> is neither: it has <Tex>{"(1, 3)"}</Tex> without{" "}
          <Tex>{"(3, 1)"}</Tex>, and both <Tex>{"(1, 2)"}</Tex> and <Tex>{"(2, 1)"}</Tex> with <Tex>{"1 \\ne 2"}</Tex>.
        </p>
      </Gap>
      <Slot id="po-hasse" />
      <Theorem name="Every finite order can be listed in order">
        <p>
          The elements of a finite partially ordered set can be listed so that whenever <Tex>{"a \\preceq b"}</Tex> and{" "}
          <Tex>{"a \\ne b"}</Tex>, <Tex>{"a"}</Tex> comes before <Tex>{"b"}</Tex>.
        </p>
      </Theorem>
      <Proof>
        <p>
          First, a non-empty finite partial order has a minimal element. Start at any element; while something is
          strictly below the current one, step down to it. The elements visited are all different, since returning to
          one would put it strictly below itself, which antisymmetry and transitivity rule out; so the walk stops, at a
          minimal element. Now induct on the number of elements: list a minimal element <Tex>{"m"}</Tex> first, then the
          rest in order by the hypothesis. Nothing is strictly below <Tex>{"m"}</Tex>, so nothing has to come before it.
        </p>
      </Proof>
      <Example name="Prerequisites">
        <p>
          Courses with &ldquo;must be taken no later than&rdquo; form a partial order, and the theorem says they can be
          taken one at a time in an order that never breaks a prerequisite. Such a listing is called a topological sort,
          and build tools find one every time they decide which file to compile first.
        </p>
      </Example>
      <Slot id="po-order" />
      <Check>
        <p>
          Is <Tex>{"\\subseteq"}</Tex> on <Tex>{"\\mathcal{P}(\\{1, 2, 3\\})"}</Tex> a total order? Which elements are
          minimal and maximal?
        </p>
        <Answer>
          <p>
            Not total: <Tex>{"\\{1\\}"}</Tex> and <Tex>{"\\{2\\}"}</Tex> are not comparable. <Tex>{"\\varnothing"}</Tex>{" "}
            is the only minimal element, and is least, as it is a subset of every set; <Tex>{"\\{1, 2, 3\\}"}</Tex> is
            the only maximal one, and is greatest.
          </p>
        </Answer>
      </Check>

      <h2 className="text-h4">Prove it</h2>
      <Slot id="rl-prove" />

      <Next>
        <NextLesson id="dm-cardinality">
          Sizes of infinite sets: why the natural numbers, the integers and the fractions are the same size, and why the
          real numbers are more.
        </NextLesson>
        <p>
          <strong className="font-medium">Same up to what matters.</strong> Deduplicating a dataset is choosing an
          equivalence relation, such as &ldquo;the same text once spaces and case are ignored&rdquo;, and keeping one
          element of each class. And the steps of a model&rsquo;s computation form a partial order, each needing those
          before it, so a framework can run them in a topological order.
        </p>
      </Next>
    </>
  );
}

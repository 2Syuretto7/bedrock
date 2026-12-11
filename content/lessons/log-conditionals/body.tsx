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
  Table,
  Theorem,
} from "@/components/lesson/blocks";
import { NextLesson } from "@/components/lesson/next-lesson";
import { Code, CodeBlock } from "@/components/lesson/code-block";
import { Slot } from "@/components/lesson/slot";
import { Tex } from "@/components/maths/tex";
import { EquivalenceChecker } from "@/components/viz/lazy";

/** Logic and first proofs, lesson 2: conditionals and equivalence. */
export default function Body() {
  return (
    <>
      <p>
        &ldquo;If a whole number is divisible by 4, it is even&rdquo; is true. &ldquo;If a whole number is even, it is
        divisible by 4&rdquo; is false: 6 is even and not divisible by 4. The two sentences use the same words in the
        other order, and one is true and the other false. If is the connective that reasoning turns on, and the one most
        often misread, so this lesson takes it apart.
      </p>

      <h2 className="text-h4">Converse and contrapositive</h2>
      <Definition term="Converse, inverse and contrapositive">
        <p>
          A conditional <Tex>{"P \\to Q"}</Tex> has three relatives, made by swapping its parts, negating them, or both:
        </p>
      </Definition>
      <Table
        label="The relatives of P → Q"
        columns={["Name", "Sentence", "Says the same as P → Q"]}
        rows={[
          ["Converse", <Tex key="c">{"Q \\to P"}</Tex>, "no"],
          ["Inverse", <Tex key="i">{"\\lnot P \\to \\lnot Q"}</Tex>, "no"],
          ["Contrapositive", <Tex key="k">{"\\lnot Q \\to \\lnot P"}</Tex>, "yes"],
        ]}
      />
      <Theorem name="The contrapositive">
        <p>
          <Tex>{"P \\to Q"}</Tex> and <Tex>{"\\lnot Q \\to \\lnot P"}</Tex> have the same truth value in every row.
        </p>
      </Theorem>
      <Proof>
        <p>
          A conditional is false in one case only, its if part true and its then part false. So <Tex>{"P \\to Q"}</Tex>{" "}
          is false exactly when <Tex>{"P"}</Tex> is true and <Tex>{"Q"}</Tex> false, and{" "}
          <Tex>{"\\lnot Q \\to \\lnot P"}</Tex> is false exactly when <Tex>{"\\lnot Q"}</Tex> is true and{" "}
          <Tex>{"\\lnot P"}</Tex> false, which is again <Tex>{"Q"}</Tex> false and <Tex>{"P"}</Tex> true. They are false
          in the same row and true in the other three. ∎
        </p>
      </Proof>
      <p>
        The inverse is the contrapositive of the converse, so by the same theorem those two agree with each other, and
        neither need agree with the conditional.
      </p>
      <Example name="Divisible by 4">
        <p>
          Take <Tex>{"P"}</Tex> to be &ldquo;<Tex>{"n"}</Tex> is divisible by 4&rdquo; and <Tex>{"Q"}</Tex> &ldquo;
          <Tex>{"n"}</Tex> is even&rdquo;. The contrapositive, &ldquo;if <Tex>{"n"}</Tex> is odd, it is not divisible by
          4&rdquo;, is true, as it must be. The converse, &ldquo;if <Tex>{"n"}</Tex> is even, it is divisible by
          4&rdquo;, fails for <Tex>{"n = 6"}</Tex>, and so does the inverse, &ldquo;if <Tex>{"n"}</Tex> is not divisible
          by 4, it is odd&rdquo;. One case with the if part true and the then part false, a counterexample, is all it
          takes to show a conditional false.
        </p>
      </Example>
      <Gap>
        <p>
          Reading <Tex>{"P \\to Q"}</Tex> as if it also said <Tex>{"Q \\to P"}</Tex> is the commonest slip in reasoning,
          and chance has the same trap: <Tex>{"P(A \\mid B)"}</Tex> and <Tex>{"P(B \\mid A)"}</Tex> can be far apart.
          Nearly everyone with a disease may test positive while most positive tests come from healthy people, when the
          disease is rare, as Bayes&rsquo; theorem showed. Swapping the sides of an if, or of a given, changes what is
          said.
        </p>
      </Gap>
      <Slot id="cv-converse" />

      <h2 className="text-h4">Only if, necessary and sufficient</h2>
      <Definition term="Ways of saying P → Q">
        <p>
          &ldquo;If <Tex>{"P"}</Tex>, then <Tex>{"Q"}</Tex>&rdquo;, &ldquo;<Tex>{"Q"}</Tex> if <Tex>{"P"}</Tex>
          &rdquo;, &ldquo;<Tex>{"P"}</Tex> only if <Tex>{"Q"}</Tex>&rdquo;, &ldquo;<Tex>{"P"}</Tex> is sufficient for{" "}
          <Tex>{"Q"}</Tex>&rdquo; and &ldquo;<Tex>{"Q"}</Tex> is necessary for <Tex>{"P"}</Tex>&rdquo; all mean{" "}
          <Tex>{"P \\to Q"}</Tex>. &ldquo;<Tex>{"P"}</Tex> only if <Tex>{"Q"}</Tex>&rdquo; says <Tex>{"P"}</Tex> cannot
          happen without <Tex>{"Q"}</Tex>, so whenever <Tex>{"P"}</Tex> holds, so does <Tex>{"Q"}</Tex>. &ldquo;
          <Tex>{"P"}</Tex> if and only if <Tex>{"Q"}</Tex>&rdquo; joins the if and the only if:{" "}
          <Tex>{"(P \\to Q) \\land (Q \\to P)"}</Tex>, which is <Tex>{"P \\leftrightarrow Q"}</Tex>. And &ldquo;
          <Tex>{"P"}</Tex> unless <Tex>{"Q"}</Tex>&rdquo; means <Tex>{"\\lnot Q \\to P"}</Tex>: if not <Tex>{"Q"}</Tex>,
          then <Tex>{"P"}</Tex>.
        </p>
      </Definition>
      <Example name="Necessary, not sufficient">
        <p>
          &ldquo;A number is divisible by 6 only if it is even&rdquo; is <Tex>{"S \\to E"}</Tex>, with <Tex>{"S"}</Tex>{" "}
          for divisible by 6 and <Tex>{"E"}</Tex> for even. Being even is necessary for being divisible by 6, but not
          sufficient: 4 is even and not divisible by 6. In prime factors, <Tex>{"6 = 2 \\times 3"}</Tex>, so a multiple
          of 6 needs both a factor 2 and a factor 3; the 2 alone is necessary, and the two together are sufficient.
        </p>
      </Example>
      <Slot id="cv-only-if" />

      <h2 className="text-h4">Equivalence</h2>
      <Definition term="Equivalent sentences">
        <p>
          Two sentences are equivalent, written <Tex>{"A \\equiv B"}</Tex>, when they have the same truth value in every
          row of a table on all their letters. Then either can replace the other anywhere, and a proof of one is a proof
          of the other. <Tex>{"A \\equiv B"}</Tex> holds exactly when <Tex>{"A \\leftrightarrow B"}</Tex> is a
          tautology.
        </p>
      </Definition>
      <Interactive name="Same or different, row by row">
        <p className="text-body text-ink-secondary">
          Pick a pair of sentences and compare their columns row by row. Some pairs are laws; others are the mistakes
          made in their place, and one differing row shows it.
        </p>
        <EquivalenceChecker />
      </Interactive>
      <Slot id="cv-equivalent" />
      <Principle name="Laws worth knowing">
        <p>Each of these is checked by a truth table, and each is used constantly in proofs and in code:</p>
      </Principle>
      <Table
        label="Laws of equivalence"
        columns={["Law", "Equivalence"]}
        rows={[
          ["Double negation", <Tex key="d">{"\\lnot\\lnot P \\equiv P"}</Tex>],
          ["De Morgan", <Tex key="m1">{"\\lnot (P \\land Q) \\equiv \\lnot P \\lor \\lnot Q"}</Tex>],
          ["De Morgan", <Tex key="m2">{"\\lnot (P \\lor Q) \\equiv \\lnot P \\land \\lnot Q"}</Tex>],
          ["If as or", <Tex key="o">{"P \\to Q \\equiv \\lnot P \\lor Q"}</Tex>],
          ["Negated if", <Tex key="n">{"\\lnot (P \\to Q) \\equiv P \\land \\lnot Q"}</Tex>],
          ["Contraposition", <Tex key="c">{"P \\to Q \\equiv \\lnot Q \\to \\lnot P"}</Tex>],
          ["Both ways", <Tex key="b">{"P \\leftrightarrow Q \\equiv (P \\to Q) \\land (Q \\to P)"}</Tex>],
          ["Distribution", <Tex key="x1">{"P \\land (Q \\lor R) \\equiv (P \\land Q) \\lor (P \\land R)"}</Tex>],
          ["Distribution", <Tex key="x2">{"P \\lor (Q \\land R) \\equiv (P \\lor Q) \\land (P \\lor R)"}</Tex>],
        ]}
      />
      <Example name="Negating an if">
        <p>
          &ldquo;If it rains, the match is off&rdquo; is <Tex>{"R \\to F"}</Tex>. Its negation is not &ldquo;if it
          rains, the match is on&rdquo;: by the negated if, <Tex>{"\\lnot (R \\to F) \\equiv R \\land \\lnot F"}</Tex>,
          &ldquo;it rains and the match is on&rdquo;. To deny a promise is to say it was broken, in one case.
        </p>
      </Example>
      <p>
        De Morgan&rsquo;s laws turn up in code whenever a condition is negated. A program that skips a point unless both
        coordinates are positive can test either form:
      </p>
      <CodeBlock label="De Morgan in Python">{`for x, y in [(2, 3), (2, -3), (0, 3)]:
    print(not (x > 0 and y > 0), x <= 0 or y <= 0)`}</CodeBlock>
      <CodeBlock label="Printed">{`False False
True True
True True`}</CodeBlock>
      <p>
        The not of an and becomes an or of nots, and the not of <Code>x {">"} 0</Code> is <Code>x {"<="} 0</Code>, not{" "}
        <Code>x {"<"} 0</Code>.
      </p>
      <Slot id="cv-laws" />
      <Check>
        <p>
          Are <Tex>{"P \\to (Q \\to R)"}</Tex> and <Tex>{"(P \\land Q) \\to R"}</Tex> equivalent?
        </p>
        <Answer>
          <p>
            Yes. <Tex>{"(P \\land Q) \\to R"}</Tex> is false only when <Tex>{"P"}</Tex> and <Tex>{"Q"}</Tex> are true
            and <Tex>{"R"}</Tex> is false. <Tex>{"P \\to (Q \\to R)"}</Tex> is false only when <Tex>{"P"}</Tex> is true
            and <Tex>{"Q \\to R"}</Tex> is false, that is, <Tex>{"Q"}</Tex> true and <Tex>{"R"}</Tex> false: the same
            single row. Two ifs in a row say the same as one if with an and.
          </p>
        </Answer>
      </Check>

      <Next>
        <NextLesson id="log-validity">
          Equivalence says when two sentences always agree. Validity asks when premises force a conclusion: when no row
          makes every premise true and the conclusion false. Some argument forms always pass that test, and the converse
          turns up again among those that fail it.
        </NextLesson>
        <p>
          <strong className="font-medium">Proving the contrapositive.</strong> To prove &ldquo;if <Tex>{"n^2"}</Tex> is
          even, then <Tex>{"n"}</Tex> is even&rdquo;, it is easier to prove &ldquo;if <Tex>{"n"}</Tex> is odd, then{" "}
          <Tex>{"n^2"}</Tex> is odd&rdquo;, which says the same. The last lesson of this module makes that a method.
        </p>
      </Next>
    </>
  );
}

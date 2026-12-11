import {
  Answer,
  Check,
  Definition,
  Example,
  Gap,
  Interactive,
  Next,
  Principle,
  Table,
} from "@/components/lesson/blocks";
import { NextLesson } from "@/components/lesson/next-lesson";
import { Slot } from "@/components/lesson/slot";
import { Tex } from "@/components/maths/tex";
import { ProofStepper } from "@/components/viz/lazy";

/** Logic and first proofs, lesson 4: natural deduction, in Fitch-style proofs. */
export default function Body() {
  return (
    <>
      <p>
        A truth table settles any argument, but it doubles with every letter: 20 letters need over a million rows. A
        proof goes another way. It reaches the conclusion in small steps, each allowed by a rule, and each step can be
        checked on its own, by a reader or by a program, however many letters there are. The proofs here are
        Fitch-style, the kind the questions check line by line.
      </p>

      <h2 className="text-h4">Lines, rules and citations</h2>
      <Definition term="A Fitch proof">
        <p>
          A proof is a list of numbered lines. Each line has a sentence, the rule that allows it, and the earlier lines
          the rule uses, which it cites by number. The premises come first, each with the rule PR. The proof is complete
          when its last line is the goal, outside every subproof.
        </p>
      </Definition>
      <p>The basic rules each take one connective apart, E for elimination, or build one, I for introduction:</p>
      <Table
        label="Rules without subproofs"
        columns={["Rule", "From", "Gives"]}
        rows={[
          ["∧I", <Tex key="ai">{"A,\\ B"}</Tex>, <Tex key="ai2">{"A \\land B"}</Tex>],
          ["∧E", <Tex key="ae">{"A \\land B"}</Tex>, <Tex key="ae2">{"A,\\ \\text{or } B"}</Tex>],
          ["∨I", <Tex key="oi">{"A"}</Tex>, <Tex key="oi2">{"A \\lor B,\\ \\text{or } B \\lor A"}</Tex>],
          ["→E", <Tex key="ie">{"A \\to B,\\ A"}</Tex>, <Tex key="ie2">{"B"}</Tex>],
          [
            "↔E",
            <Tex key="be">{"A \\leftrightarrow B,\\ A"}</Tex>,
            <Tex key="be2">{"B,\\ \\text{and the same from } B"}</Tex>,
          ],
          ["¬E", <Tex key="ne">{"A,\\ \\lnot A"}</Tex>, <Tex key="ne2">{"\\bot,\\ \\text{a contradiction}"}</Tex>],
          ["X", <Tex key="x">{"\\bot"}</Tex>, "any sentence at all"],
          ["R", <Tex key="r">{"A"}</Tex>, <Tex key="r2">{"A,\\ \\text{again}"}</Tex>],
        ]}
      />
      <p>
        Four shortcuts can be built from the basic rules, and the questions allow them unless they say otherwise: MT,
        modus tollens, gives <Tex>{"\\lnot A"}</Tex> from <Tex>{"A \\to B"}</Tex> and <Tex>{"\\lnot B"}</Tex>; DS,
        disjunctive syllogism, gives <Tex>{"B"}</Tex> from <Tex>{"A \\lor B"}</Tex> and <Tex>{"\\lnot A"}</Tex>; DNE
        gives <Tex>{"A"}</Tex> from <Tex>{"\\lnot\\lnot A"}</Tex>; and DeM, De Morgan, swaps{" "}
        <Tex>{"\\lnot(A \\lor B)"}</Tex> with <Tex>{"\\lnot A \\land \\lnot B"}</Tex>, and{" "}
        <Tex>{"\\lnot(A \\land B)"}</Tex> with <Tex>{"\\lnot A \\lor \\lnot B"}</Tex>. Modus ponens is simply →E.
      </p>
      <Example name="Taking apart and building">
        <p>
          From <Tex>{"P \\land Q"}</Tex> and <Tex>{"P \\to R"}</Tex>, prove <Tex>{"R \\land Q"}</Tex>:
        </p>
      </Example>
      <Table
        label="A proof of R ∧ Q"
        columns={["Line", "Sentence", "Rule"]}
        rows={[
          ["1", <Tex key="1">{"P \\land Q"}</Tex>, "PR"],
          ["2", <Tex key="2">{"P \\to R"}</Tex>, "PR"],
          ["3", <Tex key="3">{"P"}</Tex>, "∧E 1"],
          ["4", <Tex key="4">{"R"}</Tex>, "→E 2, 3"],
          ["5", <Tex key="5">{"Q"}</Tex>, "∧E 1"],
          ["6", <Tex key="6">{"R \\land Q"}</Tex>, "∧I 4, 5"],
        ]}
      />
      <Gap>
        <p>
          →E needs the conditional and its if part. Citing <Tex>{"A \\to B"}</Tex> and <Tex>{"B"}</Tex> to get{" "}
          <Tex>{"A"}</Tex> is affirming the consequent, and the checker rejects it. And a rule works on a whole line: ∧E
          takes <Tex>{"P"}</Tex> from <Tex>{"P \\land Q"}</Tex>, but not from <Tex>{"(P \\land Q) \\to R"}</Tex>, whose
          main connective is the arrow.
        </p>
      </Gap>
      <Slot id="dd-rules" />

      <h2 className="text-h4">Subproofs</h2>
      <Definition term="Subproof">
        <p>
          Some sentences cannot be proved by taking premises apart. To prove <Tex>{"A \\to B"}</Tex>, you suppose{" "}
          <Tex>{"A"}</Tex> for a while and show <Tex>{"B"}</Tex>. A subproof does this: its first line is an assumption,
          with the rule AS, indented with a bar down its side, and the lines inside may use it and any earlier line not
          inside a closed subproof. A rule then closes the subproof, citing it as a range of lines such as 3-5. Once
          closed, its lines cannot be cited one by one again.
        </p>
      </Definition>
      <Table
        label="Rules that close subproofs"
        columns={["Rule", "From", "Gives"]}
        rows={[
          ["→I", "a subproof from A to B", <Tex key="ii">{"A \\to B"}</Tex>],
          ["¬I", <span key="ni">a subproof from A to ⊥</span>, <Tex key="ni2">{"\\lnot A"}</Tex>],
          ["IP", <span key="ip">a subproof from ¬A to ⊥</span>, <Tex key="ip2">{"A"}</Tex>],
          ["∨E", <span key="oe">A ∨ B, a subproof from A to C and one from B to C</span>, <Tex key="oe2">{"C"}</Tex>],
          ["↔I", "a subproof from A to B and one from B to A", <Tex key="bi">{"A \\leftrightarrow B"}</Tex>],
        ]}
      />
      <p>
        ¬I is how a contradiction proves a negation: if assuming <Tex>{"A"}</Tex> leads to <Tex>{"\\bot"}</Tex>, then{" "}
        <Tex>{"A"}</Tex> is false. IP, indirect proof, is proof by contradiction: assume the opposite of what you want,
        and when that leads to <Tex>{"\\bot"}</Tex>, what you want follows. ∨E is proof by cases. One more shortcut
        closes subproofs: LEM, excluded middle, gives a sentence from two subproofs that both reach it, one assuming{" "}
        <Tex>{"A"}</Tex> and the other <Tex>{"\\lnot A"}</Tex>.
      </p>
      <Interactive name="A proof, a line at a time">
        <p className="text-body text-ink-secondary">
          Step through a proof and see why each line is allowed, and where each subproof opens and closes.
        </p>
        <ProofStepper />
      </Interactive>
      <Example name="A not from a contradiction">
        <p>
          From <Tex>{"P \\to Q"}</Tex> and <Tex>{"P \\to \\lnot Q"}</Tex>, prove <Tex>{"\\lnot P"}</Tex>:
        </p>
      </Example>
      <Table
        label="A proof of ¬P"
        columns={["Line", "Sentence", "Rule"]}
        rows={[
          ["1", <Tex key="1">{"P \\to Q"}</Tex>, "PR"],
          ["2", <Tex key="2">{"P \\to \\lnot Q"}</Tex>, "PR"],
          ["3", <Tex key="3">{"\\quad P"}</Tex>, "AS, in a subproof"],
          ["4", <Tex key="4">{"\\quad Q"}</Tex>, "→E 1, 3"],
          ["5", <Tex key="5">{"\\quad \\lnot Q"}</Tex>, "→E 2, 3"],
          ["6", <Tex key="6">{"\\quad \\bot"}</Tex>, "¬E 4, 5"],
          ["7", <Tex key="7">{"\\lnot P"}</Tex>, "¬I 3-6"],
        ]}
      />
      <Gap>
        <p>
          After line 7, lines 3 to 6 are out of reach: <Tex>{"Q"}</Tex> was only shown on the supposition that{" "}
          <Tex>{"P"}</Tex>, so citing line 4 later would use a supposition as if it were known. It is like a
          function&rsquo;s local variable, gone once the function returns, except that a closed subproof leaves its
          result behind, cited as the range 3-6.
        </p>
      </Gap>
      <Slot id="dd-subproofs" />

      <h2 className="text-h4">Finding a proof</h2>
      <Principle name="Work back from the goal">
        <p>
          Look at the goal&rsquo;s main connective. An if: assume its if part and aim for its then part, then close with
          →I. A not: assume the sentence without the not and aim for <Tex>{"\\bot"}</Tex>, then ¬I. An and: prove each
          side, then ∧I. A premise that is an or: prove the goal once from each side, then ∨E. Stuck with a letter:
          assume its negation and aim for <Tex>{"\\bot"}</Tex>, then IP. Meanwhile, work forward from the premises with
          the E rules, and write down whatever they give.
        </p>
      </Principle>
      <p>
        In the questions, the proof editor gives each line a sentence, a rule and the lines it cites. Open subproof
        starts an indented assumption and Close subproof steps back out; type <Tex>{"\\to"}</Tex> as -&gt;,{" "}
        <Tex>{"\\land"}</Tex> as &amp;, <Tex>{"\\lor"}</Tex> as |, <Tex>{"\\lnot"}</Tex> as ~,{" "}
        <Tex>{"\\leftrightarrow"}</Tex> as &lt;-&gt; and <Tex>{"\\bot"}</Tex> as _|_. Any correct proof is marked right,
        not only the shortest.
      </p>
      <Slot id="dd-strategy" />
      <Check>
        <p>
          With premises <Tex>{"P \\lor Q"}</Tex> and <Tex>{"\\lnot P"}</Tex>, DS gives <Tex>{"Q"}</Tex> in one step. How
          would you prove it with the basic rules alone?
        </p>
        <Answer>
          <p>
            By cases, with ∨E on <Tex>{"P \\lor Q"}</Tex>. In the case <Tex>{"P"}</Tex>, lines <Tex>{"P"}</Tex> and{" "}
            <Tex>{"\\lnot P"}</Tex> give <Tex>{"\\bot"}</Tex> by ¬E, and <Tex>{"\\bot"}</Tex> gives <Tex>{"Q"}</Tex> by
            X. In the case <Tex>{"Q"}</Tex>, the assumption <Tex>{"Q"}</Tex> is itself the last line of that subproof,
            which is all ∨E needs. Both cases end in <Tex>{"Q"}</Tex>, so ∨E gives <Tex>{"Q"}</Tex>. That is why DS can
            be allowed as a shortcut: it never proves anything the basic rules cannot.
          </p>
        </Answer>
      </Check>

      <Next>
        <NextLesson id="log-quantifiers">
          Letters stand for whole statements, so they cannot say &ldquo;every number&rdquo; or &ldquo;some
          number&rdquo;. The next lesson adds <Tex>{"\\forall"}</Tex> and <Tex>{"\\exists"}</Tex>: what each claims, how
          to negate them, and why their order matters. The lesson after it turns the rules of this one into methods for
          proofs in words: direct proof, the contrapositive, contradiction and cases.
        </NextLesson>
        <p>
          <strong className="font-medium">Proofs a computer checks.</strong> Proof assistants such as Lean check
          mathematics this way, every step against a rule, and research groups train language models to write proofs
          that such a checker accepts, so that a model&rsquo;s reasoning can be verified rather than trusted.
        </p>
      </Next>
    </>
  );
}

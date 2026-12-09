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
import { ValidityTable } from "@/components/viz/lazy";

/** Logic and first proofs, lesson 3: valid arguments and their forms. */
export default function Body() {
  return (
    <>
      <p>
        &ldquo;If the tests pass, the code is merged. The tests passed. So the code was merged.&rdquo; Nobody needs
        convincing that this conclusion follows. &ldquo;If the tests pass, the code is merged. The code was merged. So
        the tests passed.&rdquo; This one sounds almost as good, and it does not follow: the code might have been merged
        by hand. This lesson says exactly what following means, and gives a test that settles it.
      </p>

      <h2 className="text-h4">Validity</h2>
      <Definition term="Argument, validity and counterexample">
        <p>
          An argument is a list of premises and a conclusion, written <Tex>{"P \\to Q,\\ P \\;\\therefore\\; Q"}</Tex>{" "}
          and read &ldquo;so <Tex>{"Q"}</Tex>&rdquo;. It is valid when every row of the truth table that makes all the
          premises true also makes the conclusion true. A row that makes every premise true and the conclusion false is
          a counterexample, and an argument is valid exactly when it has none.
        </p>
      </Definition>
      <Example name="Checking an argument by its table">
        <p>
          For <Tex>{"P \\to Q,\\ P \\;\\therefore\\; Q"}</Tex>, only the top row, <Tex>{"P"}</Tex> and <Tex>{"Q"}</Tex>{" "}
          both true, makes both premises true, and there the conclusion is true: valid. For{" "}
          <Tex>{"P \\to Q,\\ Q \\;\\therefore\\; P"}</Tex>, the premises are both true in two rows, and in one of them,{" "}
          <Tex>{"P"}</Tex> false and <Tex>{"Q"}</Tex> true, the conclusion is false: a counterexample, so invalid. Only
          the rows with every premise true need checking; the rest can be skipped.
        </p>
      </Example>
      <Interactive name="Testing an argument row by row">
        <p className="text-body text-ink-secondary">
          Pick an argument and look for a row with every premise true and the conclusion false. Hide the other rows to
          see how few need checking.
        </p>
        <ValidityTable />
      </Interactive>
      <Principle name="Validity is about form">
        <p>
          Whether an argument is valid depends only on its shape, not on what its letters stand for or whether its
          premises are true. &ldquo;If the moon is made of cheese, 7 is even. The moon is made of cheese. So 7 is
          even&rdquo; is valid, with a false premise and a false conclusion. A valid argument with true premises is
          sound, and the conclusion of a sound argument must be true. When a valid argument&rsquo;s conclusion is false,
          at least one premise is false.
        </p>
      </Principle>
      <Gap>
        <p>
          A true conclusion does not make an argument valid. &ldquo;Some numbers are even. 7 is prime. So 2 is
          prime&rdquo; has true premises and a true conclusion, and the premises give no reason for it at all. Valid
          means the premises could not all be true with the conclusion false, which is a claim about every row, not
          about the facts.
        </p>
      </Gap>
      <Slot id="va-valid" />

      <h2 className="text-h4">Forms worth knowing</h2>
      <p>
        A few shapes of argument come up again and again. The valid ones can be used without drawing a table each time;
        the two fallacies look like them and are not:
      </p>
      <Table
        label="Argument forms"
        columns={["Form", "Argument", "Valid"]}
        rows={[
          ["Modus ponens", <Tex key="mp">{"P \\to Q,\\ P \\;\\therefore\\; Q"}</Tex>, "yes"],
          ["Modus tollens", <Tex key="mt">{"P \\to Q,\\ \\lnot Q \\;\\therefore\\; \\lnot P"}</Tex>, "yes"],
          ["Disjunctive syllogism", <Tex key="ds">{"P \\lor Q,\\ \\lnot P \\;\\therefore\\; Q"}</Tex>, "yes"],
          ["Chain of ifs", <Tex key="hs">{"P \\to Q,\\ Q \\to R \\;\\therefore\\; P \\to R"}</Tex>, "yes"],
          ["Proof by cases", <Tex key="pc">{"P \\lor Q,\\ P \\to R,\\ Q \\to R \\;\\therefore\\; R"}</Tex>, "yes"],
          ["Affirming the consequent", <Tex key="ac">{"P \\to Q,\\ Q \\;\\therefore\\; P"}</Tex>, "no"],
          ["Denying the antecedent", <Tex key="da">{"P \\to Q,\\ \\lnot P \\;\\therefore\\; \\lnot Q"}</Tex>, "no"],
        ]}
      />
      <p>
        The chain of ifs is also called hypothetical syllogism. In <Tex>{"P \\to Q"}</Tex>, <Tex>{"P"}</Tex> is the
        antecedent and <Tex>{"Q"}</Tex> the consequent, which is where the fallacies get their names.
      </p>
      <Example name="The two fallacies, with counterexamples">
        <p>
          &ldquo;If a number is divisible by 6, it is even. 8 is even. So 8 is divisible by 6&rdquo; affirms the
          consequent: knowing the then part tells nothing sure about the if part. &ldquo;If a number is divisible by 6,
          it is even. 10 is not divisible by 6. So 10 is not even&rdquo; denies the antecedent: the if says nothing at
          all about cases where its if part fails. Both conclusions are false while the premises are true, so neither
          form can be valid.
        </p>
      </Example>
      <Slot id="va-forms" />

      <h2 className="text-h4">Setting out an argument, and objecting to one</h2>
      <Definition term="Setting out an argument">
        <p>
          To set out an argument from ordinary writing, number its premises, state its conclusion, and bring to the
          surface any premise it relies on without saying, a hidden premise, so that the conclusion follows by a valid
          form. Read it charitably: of the reasonable ways to fill it in, choose the strongest, not one that is easy to
          knock down.
        </p>
      </Definition>
      <Example name="A model and its test set">
        <p>&ldquo;The model scores 95 per cent on the test set, so it will work well for users.&rdquo; Set out:</p>
        <ol className="list-decimal pl-6">
          <li>The model scores 95 per cent on the test set.</li>
          <li>A score of 95 per cent is scoring well. (hidden)</li>
          <li>The test set is like the questions users will ask. (hidden)</li>
          <li>
            If a model scores well on questions like the ones users will ask, it will work well for users. (hidden)
          </li>
          <li>So the model scores well on questions like the ones users will ask. (from 1, 2 and 3)</li>
          <li>So the model will work well for users. (from 4 and 5, by modus ponens)</li>
        </ol>
      </Example>
      <Principle name="Objections and replies">
        <p>
          An objection aims at one premise or one step and says why it may fail. Here the target is premise 2: the
          questions users ask drift over time, towards topics that did not exist when the test set was written. A reply
          answers that objection, rather than repeating the conclusion: test again, each month, on a fresh sample of
          real questions, so premise 2 is checked rather than assumed. Questions of this kind are graded against a
          rubric. An argument earns its marks for premises stated and numbered, a valid form, hidden premises found and
          a charitable reading; an objection for a specific target and a reply that meets it.
        </p>
      </Principle>
      <Slot id="va-setting-out" />
      <Check>
        <p>
          Is <Tex>{"\\lnot (P \\land Q),\\ \\lnot P \\;\\therefore\\; Q"}</Tex> valid?
        </p>
        <Answer>
          <p>
            No. The row with <Tex>{"P"}</Tex> and <Tex>{"Q"}</Tex> both false makes both premises true and the
            conclusion false. &ldquo;Not both&rdquo; with &ldquo;not P&rdquo; leaves <Tex>{"Q"}</Tex> open: it rules out
            only the row where both are true. Had the first premise been <Tex>{"P \\lor Q"}</Tex>, the argument would be
            disjunctive syllogism, and valid.
          </p>
        </Answer>
      </Check>

      <Next>
        <NextLesson id="log-deduction">
          A truth table on 20 letters has over a million rows. A proof builds the argument instead from small steps,
          each one a valid form, that a computer can check line by line however many letters there are.
        </NextLesson>
        <p>
          <strong className="font-medium">Arguments in research.</strong> A paper&rsquo;s claim rests on premises, many
          of them hidden: that the benchmark was not in the training data, that the gain is more than noise. Reviewers
          object to a premise, and the authors reply. Setting out an argument is how both sides find where to look.
        </p>
      </Next>
    </>
  );
}

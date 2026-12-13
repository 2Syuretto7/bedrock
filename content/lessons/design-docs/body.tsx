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
import { Code, CodeBlock } from "@/components/lesson/code-block";
import { TryIt } from "@/components/lesson/code-question";
import { NextLesson } from "@/components/lesson/next-lesson";
import { Slot } from "@/components/lesson/slot";
import { DoctestRun } from "@/components/viz/lazy";

/** Software design and code review, lesson 8: docstrings and READMEs, design documents and decision records. */
export default function Body() {
  return (
    <>
      <p>
        Code says what it does, to anyone patient enough to read all of it. It cannot say how it is meant to be used, by
        someone who has not read it, or why it is the way it is, rather than one of the ways it might have been. Those
        two are the work of documentation, and both decay unless something keeps them honest.
      </p>

      <h2 className="text-h4">Docstrings</h2>
      <Definition term="Docstring">
        <p>
          A string literal written as the first statement of a module, class or function. Python keeps it as the
          object&rsquo;s <Code>__doc__</Code>, and <Code>help()</Code> shows it. A comment is for whoever reads the
          code; a docstring is for whoever calls it, who may never read the code at all.
        </p>
      </Definition>
      <Principle name="A docstring states the contract">
        <p>
          Its first line is a summary that fits on one line, written as a command, &ldquo;Return the median&rdquo;, not
          &ldquo;Returns the median&rdquo;, and ending in a full stop. After a blank line comes what a caller needs and
          cannot read from the signature: what each argument must be, what comes back, which exceptions are raised and
          when, and any side effect, such as a file written. That is the function&rsquo;s contract, written where{" "}
          <Code>help()</Code> finds it. It never retells the body line by line: the body may change, and the contract
          should not.
        </p>
      </Principle>
      <Example name="A docstring in Google style">
        <CodeBlock>
          {
            'def moving_average(xs, window):\n    """Return the mean of each run of `window` consecutive values.\n\n    Args:\n        xs: A sequence of numbers.\n        window: How many values each mean covers, from 1 to len(xs).\n\n    Returns:\n        A list of len(xs) - window + 1 means, oldest first.\n\n    Raises:\n        ValueError: If window is below 1 or above len(xs).\n    """'
          }
        </CodeBlock>
        <p>
          Google&rsquo;s layout is one of three in common use: NumPy&rsquo;s puts the same sections under underlined
          headings, and Sphinx&rsquo;s marks each with <Code>:param xs:</Code>. A project picks one and keeps to it,
          since the tools that build a documentation site from docstrings read them.
        </p>
      </Example>
      <Principle name="Examples that run">
        <p>
          One example shows a caller how to use a function faster than a paragraph does. Written as the interactive
          prompt shows it, <Code>&gt;&gt;&gt;</Code> before the call and the result on the next line, it is also a test:{" "}
          <Code>python -m doctest stats.py</Code> runs every example in the file and compares what each shows with what
          the docstring says, and <Code>pytest --doctest-modules</Code> runs them with the rest of the tests. A
          docstring whose code has moved on then fails a run, as a broken test does, instead of quietly misleading.
        </p>
      </Principle>
      <TryIt id="dc-try-doctest">
        <p>
          Run it: one example in the docstring is wrong, and doctest reports it. Correct the example, and run it again:
          a run in which every example holds prints nothing at all.
        </p>
      </TryIt>
      <p>
        The visual below gives one docstring four different bodies, as a year of edits might. Choose each body in turn,
        and read what doctest reports.
      </p>
      <Interactive name="Documentation that runs">
        <p className="text-body text-ink-secondary">
          The body is marked and the docstring above it is unchanged; the output is what doctest prints for the whole
          file, which is nothing when every example holds.
        </p>
        <DoctestRun />
      </Interactive>
      <Gap>
        <p>
          doctest compares text, character for character. So an example is fragile when its output can print differently
          for the same answer: a float such as <Code>0.1 + 0.2</Code>, which shows seventeen digits; an object with no{" "}
          <Code>__repr__</Code> of its own, which shows its address in memory, different on every run; a set of strings,
          whose order can change from one run to the next; or a trailing space. Keep doctests for showing how a function
          is called, with results that always print alike, and keep thorough tests in pytest.
        </p>
      </Gap>
      <Slot id="ds-docstrings" />

      <h2 className="text-h4">READMEs</h2>
      <Principle name="A README gets a newcomer running">
        <p>
          The README is the first file anyone opens, and the hosting site shows it on the project&rsquo;s front page. It
          answers, in the order a newcomer asks: what is this, and why would I use it; how do I install it; what is the
          shortest example that does something real, the quickstart; how do I run the tests; and where do I go next, for
          the full documentation, to report a bug or to contribute. Every command in it is one a newcomer can paste and
          run as it stands.
        </p>
      </Principle>
      <Table
        label="A README, section by section"
        columns={["Section", "What it answers"]}
        rows={[
          ["Title and a paragraph", "what the project is, and why it exists"],
          ["Install", "the commands, and the versions it needs"],
          ["Quickstart", "the shortest example that does something real"],
          ["Tests", "how to run them, and what passing looks like"],
          ["Next steps", "the full documentation, issues, how to contribute"],
        ]}
      />
      <Check>
        <p>
          A README&rsquo;s quickstart was written a year ago, and a function it calls has since been renamed, so the
          first thing a newcomer pastes fails. How could the project make sure that never happens again?
        </p>
        <Answer>
          <p>
            Run the quickstart on every pull request: keep it as an example that doctest or a CI step runs. Then the
            rename fails a run, and the README is put right in the same pull request as the rename, before any newcomer
            meets it.
          </p>
        </Answer>
      </Check>
      <Slot id="ds-readme" />

      <h2 className="text-h4">Design documents and decision records</h2>
      <Definition term="Design document">
        <p>
          A document written before a large change is built, and reviewed as code is, because a design is cheapest to
          change while it is still on paper. It sets out the context; the goals, and the non-goals, what it deliberately
          will not do; the proposed design; the alternatives considered, and why each was rejected; the risks; and how
          the change will be tested and rolled out.
        </p>
      </Definition>
      <Principle name="Non-goals and alternatives">
        <p>
          The two sections most often skipped save the most time. Non-goals keep a review from asking for everything: a
          reviewer who wants the new loader to stream from many machines is pointed at the line that rules it out, for
          now. Alternatives show that the other options were weighed, and keep the same argument from starting again a
          year later, when nobody remembers how it ended.
        </p>
      </Principle>
      <Check>
        <p>
          You are about to replace the data loader that three teams&rsquo; training runs depend on. Which parts of your
          design document will its reviewers read hardest, and why?
        </p>
        <Answer>
          <p>
            The risks and the rollout: what could break for each team, and how the change will be tried, on one team or
            behind a switch, before every run depends on it. Then the alternatives, since a reviewer who knows a simpler
            way will ask why it was not taken.
          </p>
        </Answer>
      </Check>
      <Slot id="dr-design" />

      <Definition term="Architecture decision record">
        <p>
          A short, numbered file in the repository, such as{" "}
          <Code>docs/decisions/0007-store-checkpoints-as-safetensors.md</Code>, for one decision that is hard to
          reverse: a storage format, a dependency, a public interface, an evaluation metric. It has a title, a status,
          the context that forced a decision, the decision, and its consequences, good and bad.
        </p>
      </Definition>
      <Example name="A decision record">
        <p>
          <strong className="font-medium">7. Store checkpoints as safetensors.</strong> Status: accepted, superseding
          record 3. Context: checkpoints are pickle files, and loading a pickle runs whatever code it holds, so a
          checkpoint from outside the team is unsafe to open. Decision: save and load model weights with safetensors,
          which holds tensors and nothing else. Consequences: loading is safe, and can read the file lazily; optimiser
          state and other Python objects need a file of their own; checkpoints written before this record need a one-off
          conversion.
        </p>
      </Example>
      <Principle name="Supersede, never edit">
        <p>
          Once accepted, a record is not rewritten, apart from its status. When the team changes its mind, it writes a
          new record that supersedes the old one, and the old one&rsquo;s status becomes &ldquo;superseded by&rdquo; the
          new one&rsquo;s number. So the history of why is kept, in order, in the repository, where <Code>git log</Code>{" "}
          and code review reach it. The decision in force on a question is the accepted record on it that nothing has
          superseded: a proposed record is not in force yet, and a deprecated one no longer is.
        </p>
      </Principle>
      <Check>
        <p>
          Two years ago a record chose accuracy as the metric for a classifier. The classes have since grown badly
          unbalanced, and a new engineer edits the old record to say macro-averaged F1 instead. What is lost, and what
          should they have done?
        </p>
        <Answer>
          <p>
            Lost: why accuracy was chosen, and when and why that changed, so the next reader cannot tell whether results
            from before the edit used the old metric. They should have written a new record, with the imbalance as its
            context, superseding the old one, whose status alone changes.
          </p>
        </Answer>
      </Check>
      <Slot id="dr-records" />

      <Next>
        <NextLesson id="prob-spaces">
          Probability is built on three axioms, from which every rule for chances follows: complements, unions,
          inclusion–exclusion and the union bound.
        </NextLesson>
        <p>
          <strong className="font-medium">The module&rsquo;s capstone.</strong> Every idea of this module meets in one
          piece of work: a small library designed, made hard to misuse, refactored under tests, documented, and given a
          decision record, written as a change that would be quick to review well.
        </p>
        <p>
          <strong className="font-medium">Documentation at a lab.</strong> A released model comes with a model card,
          what it was trained on, what it is for and where it fails, and a dataset with a datasheet; each is a contract
          with whoever uses it. Inside a lab, decision records hold the reasons for a run&rsquo;s configuration, an
          evaluation&rsquo;s metric or a data filter, long after the people who argued for them have moved on.
        </p>
      </Next>
    </>
  );
}

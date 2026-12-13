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
import { RefactorSteps } from "@/components/viz/lazy";

/** Software design and code review, lesson 5: refactoring in small steps under tests, and the smells that call for it. */
export default function Body() {
  return (
    <>
      <p>
        The previous lessons said what well-shaped code looks like. Most code you meet was not written that way, and
        most of what you write will drift from it as it grows. This lesson is about changing the shape of code that
        already works, safely, so that the next change is easy, and about the signs that say a shape needs changing.
      </p>

      <h2 className="text-h4">Refactoring</h2>
      <Definition term="Refactoring">
        <p>
          A change to the structure of code that leaves its behaviour exactly as it was: every call returns what it
          returned, raises what it raised, and prints what it printed. Renaming a variable, extracting a few lines into
          a function, and replacing an <Code>if</Code> chain with a dictionary are refactorings. Fixing a bug is not,
          however small, because the behaviour changes.
        </p>
      </Definition>
      <Principle name="Pin the behaviour down first">
        <p>
          Before changing code that has no tests, write <em>characterisation tests</em>: tests that record what the code
          does now, by calling it and writing down the answers, quirks and bugs included. They are not a claim that the
          answers are right, only that the refactoring must not change them. A bug found on the way is noted and fixed
          afterwards, in a change of its own.
        </p>
      </Principle>
      <TryIt id="rf-try-round">
        <p>
          A colleague wants to replace <Code>legacy_round</Code> with the built-in <Code>round</Code>, calling it a
          tidy-up. Run it. On which inputs would that change what the program does? Those are the cases a
          characterisation test must pin before anyone touches it.
        </p>
      </TryIt>
      <Principle name="Small steps, with the tests run after each">
        <p>
          Take one small step, run the tests, and take the next. Each step is small enough to undo in seconds and to
          check by eye, so that when a test fails, the cause is in the few lines just changed. The visual below takes a
          pricing function through three steps, with five checks after each. Step through it, then take the steps again
          with a slip.
        </p>
      </Principle>
      <Interactive name="Refactoring in steps">
        <p className="text-body text-ink-secondary">
          Lines each step changed are shown in full and the rest faint. The checks below the code are run after every
          step.
        </p>
        <RefactorSteps />
      </Interactive>
      <Gap>
        <p>
          When a step turns a test red, undo it and take it again, more carefully or in two smaller steps, rather than
          debugging forward from a broken state. And keep refactoring and behaviour apart: a commit either changes the
          shape of the code or what it does, never both, so a reviewer can trust that the first kind changes nothing,
          and a bisect that lands on the second finds a small change.
        </p>
      </Gap>
      <Slot id="rf-steps" />

      <Principle name="Make the change easy, then make the easy change">
        <p>
          The best time to refactor is just before a feature. If adding a fifth room type means touching six places,
          first refactor so that it means touching one, with every test still passing, then add the room type in a
          one-line change. Two small, safe changes replace one large, risky one.
        </p>
      </Principle>
      <Check>
        <p>
          A function computes a discount and has a bug for orders of exactly 100 items. You also want to move it into
          another module. In what order would you make the two changes, and in how many commits?
        </p>
        <Answer>
          <p>
            Two commits. Move it first, as a pure refactoring, with the tests unchanged and passing, including one that
            pins the current answer at 100. Then fix the bug in a second commit, changing that test to the right answer,
            so the fix is a small change on its own.
          </p>
        </Answer>
      </Check>
      <Slot id="rf-safety" />

      <h2 className="text-h4">Code smells</h2>
      <Definition term="Code smell">
        <p>
          A surface sign that the shape of some code may be making it hard to change. A smell is a reason to look, not a
          rule to obey: a long function that reads top to bottom as a recipe may be fine. Each smell has a name, so that
          a reviewer can point at it in a word, and a usual cure, the refactoring that removes it.
        </p>
      </Definition>
      <Table
        label="Smells and their usual cures"
        columns={["Smell", "Looks like", "Usual cure"]}
        rows={[
          ["Duplicated code", "the same few lines in several places", "extract a function"],
          ["Long function", "sections marked by comments", "extract each section, named for what it does"],
          [
            "Long parameter list, data clump",
            "the same values always passed together",
            "a parameter object, such as a dataclass",
          ],
          ["Primitive obsession", "a status as a plain string, money as a float", "a small class or an Enum"],
          ["Feature envy", "a function reading another object's data more than its own", "move it to that object"],
          ["Shotgun surgery", "one change touching many files", "gather what changes together into one place"],
          ["Switch on a kind", "an if chain choosing behaviour by type or name", "a lookup or a strategy"],
          ["Magic numbers", "unexplained literals such as 0.9 or 86400", "named constants"],
        ]}
      />
      <Example name="A data clump becomes a parameter object">
        <p>
          The same three values travel together through every function of a data pipeline, in the same order, and a
          caller who swaps two of them gets no error:
        </p>
        <CodeBlock>
          {
            "def window(tokens, start, end, stride): ...\ndef count_windows(tokens, start, end, stride): ...\n\n\n@dataclass\nclass Span:\n    start: int\n    end: int\n    stride: int\n\n\ndef window(tokens, span): ...\ndef count_windows(tokens, span): ..."
          }
        </CodeBlock>
        <p>
          The clump gets a name, a place for its own rules, such as <Code>start &lt;= end</Code>, and a single argument
          that cannot be passed in the wrong order.
        </p>
      </Example>
      <Slot id="sm-smells" />

      <Check>
        <p>
          A <Code>Report</Code> class has a method that reads an invoice&rsquo;s customer, lines, tax rate and currency
          to work out the invoice&rsquo;s total, and uses nothing of the report&rsquo;s own. Which smell is this, and
          where should the method go?
        </p>
        <Answer>
          <p>
            Feature envy: the method wants the invoice&rsquo;s data, not the report&rsquo;s. It belongs on the invoice,
            as a method or a function beside it, and the report calls it.
          </p>
        </Answer>
      </Check>
      <Slot id="sm-cures" />

      <Next>
        <NextLesson id="design-apis">
          API design: making a library&rsquo;s interface small and hard to misuse, and changing it without breaking the
          code that already calls it.
        </NextLesson>
        <p>
          <strong className="font-medium">Refactoring at a lab.</strong> Research code is written fast, to answer a
          question, and the code that answers it well becomes something many people depend on. Turning it into shared
          infrastructure is refactoring under tests: pin what the training run produces, a loss curve to a tolerance,
          then reshape the code in steps, checking the curve after each.
        </p>
      </Next>
    </>
  );
}

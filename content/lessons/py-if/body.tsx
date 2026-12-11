import {
  Answer,
  Check,
  Definition,
  Example,
  Gap,
  Interactive,
  Next,
  Picture,
  Principle,
} from "@/components/lesson/blocks";
import { NextLesson } from "@/components/lesson/next-lesson";
import { Code, CodeBlock } from "@/components/lesson/code-block";
import { TryIt } from "@/components/lesson/code-question";
import { Slot } from "@/components/lesson/slot";
import { BranchPicker } from "@/components/viz/lazy";

/** Conditions and loops, lesson 1: if, else and elif. */
export default function Body() {
  return (
    <>
      <p>
        Every program so far has run each of its lines, top to bottom, every time. That is enough for a calculator, but
        not for a program that reacts: one that warns when the loss stops falling, refuses a password that is too short,
        or charges a child less than an adult. Such a program has to choose. You already have the questions it asks,
        comparisons and logic that give True or False. This lesson lets it act on the answers.
      </p>

      <h2 className="text-h4">if</h2>
      <Definition term="if">
        <p>
          <Code>if condition:</Code> followed by an indented block runs the block only when the condition counts as
          true. When it counts as false, Python skips the whole block. Either way, the lines after the block run as
          usual.
        </p>
      </Definition>
      <Example name="A warning">
        <CodeBlock>{`temperature = 41
if temperature > 40:
    print("Heat warning")
    print("Stay indoors")
print("Reading taken")`}</CodeBlock>
        <p>
          With 41 this prints all three lines. Change the first line to <Code>temperature = 35</Code> and it prints only{" "}
          <Code>Reading taken</Code>: the condition is False, so both indented lines are skipped.
        </p>
      </Example>
      <Principle name="Indentation is the structure">
        <p>
          A block is the run of lines under the colon, each indented by the same amount, four spaces by convention. The
          block ends at the first line that comes back out to the left. Python reads the indentation as part of the
          program, so moving a line in or out changes what it does.
        </p>
      </Principle>
      <Check>
        <p>What does this print?</p>
        <CodeBlock>{`stock = 0
if stock == 0:
    print("Sold out")
print("Order again")
if stock > 0:
    print("In stock")`}</CodeBlock>
        <Answer>
          <p>
            <Code>Sold out</Code>, then <Code>Order again</Code>. The first condition is True, so its block runs. The
            line with no indent sits outside both blocks, so it always runs. The second condition is False, so{" "}
            <Code>In stock</Code> is skipped.
          </p>
        </Answer>
      </Check>
      <Slot id="if-block" />
      <Gap>
        <p>
          The colon and the indent are easy to forget. Leave out the colon and Python stops with a SyntaxError. Leave
          out the indent, or indent the lines of one block by different amounts, and it stops with an IndentationError,
          a kind of SyntaxError about where lines start. Either way nothing runs at all, because Python reads the whole
          program before it runs any of it.
        </p>
      </Gap>
      <TryIt id="if-try-indent">
        <p>Run it and read the error. Then indent the last line by four spaces and run it again.</p>
      </TryIt>
      <Slot id="if-indent" />

      <h2 className="text-h4">else</h2>
      <p>
        Often there are two paths and exactly one of them should run. <Code>else:</Code>, lined up under its{" "}
        <Code>if</Code>, gives the second path: its block runs exactly when the condition counts as false.
      </p>
      <Example name="Even or odd">
        <CodeBlock>{`n = 17
if n % 2 == 1:
    print(n, "is odd")
else:
    print(n, "is even")`}</CodeBlock>
      </Example>
      <Picture>
        <p>
          Think of a fork in a road. The <Code>if</Code> asks its question at the fork, and the program takes one branch
          or the other: never both, and never neither. The two branches meet again at the first line with no indent.
        </p>
      </Picture>
      <Slot id="if-else" />
      <p>
        The condition need not be a comparison. Any value will do, judged by its truthiness: <Code>if name:</Code> runs
        its block when name is not empty, and <Code>if count:</Code> when count is not zero.
      </p>
      <p>
        A condition can carry a guard, too, since <Code>and</Code> stops as soon as its left side is falsy:{" "}
        <Code>if name and name[0] == &quot;A&quot;:</Code> never indexes an empty name, so the program cannot stop with
        an IndexError there. Put the check that keeps the rest safe first.
      </p>
      <Slot id="if-truthy" />

      <h2 className="text-h4">elif</h2>
      <p>
        Some choices have more than two paths. A mark becomes a grade, a temperature becomes a band, a number is
        positive, negative or zero. <Code>elif</Code>, short for &ldquo;else if&rdquo;, adds as many paths as you need.
      </p>
      <Definition term="elif">
        <p>
          In a chain of one <Code>if</Code>, any number of <Code>elif</Code>s and an optional <Code>else</Code>, Python
          checks the conditions from the top. It runs the block of the first one that counts as true, and skips the rest
          of the chain without checking them. If none is true, the <Code>else</Code> block runs; with no{" "}
          <Code>else</Code>, nothing does.
        </p>
      </Definition>
      <Example name="Grades">
        <CodeBlock>{`mark = 72
if mark >= 90:
    grade = "A"
elif mark >= 70:
    grade = "B"
elif mark >= 50:
    grade = "C"
else:
    grade = "D"
print(grade)`}</CodeBlock>
        <p>
          72 fails the first test and passes the second, so grade becomes B. The third condition is true for 72 as well,
          but Python never looks at it: once a branch has run, the chain is finished.
        </p>
      </Example>
      <Slot id="elif-chain" />
      <Principle name="The first true condition wins">
        <p>
          Since only the first true branch runs, the order of a chain matters. Put the narrowest test first: check{" "}
          <Code>mark &gt;= 90</Code> before <Code>mark &gt;= 50</Code>, or every distinction will be reported as a bare
          pass.
        </p>
      </Principle>
      <Interactive name="Which branch runs">
        <p className="text-body text-ink-secondary">
          Move the mark and watch Python work down the chain: each condition it checks, the branch it runs, and the ones
          it never looks at. Then swap the order and see a chain go wrong.
        </p>
        <BranchPicker />
      </Interactive>
      <Slot id="elif-order" />
      <Check>
        <p>
          Separate <Code>if</Code>s are not the same as one chain with <Code>elif</Code>. How many lines does this
          print?
        </p>
        <CodeBlock>{`speed = 130
if speed > 80:
    print("Fast")
if speed > 100:
    print("Very fast")
if speed > 120:
    print("Too fast")`}</CodeBlock>
        <Answer>
          <p>
            Three. Each <Code>if</Code> starts a chain of its own, so each one is checked, and all three conditions hold
            for 130. Joined into one chain with <Code>elif</Code>, only <Code>Fast</Code> would print.
          </p>
        </Answer>
      </Check>

      <h2 className="text-h4">Write it</h2>
      <Slot id="if-write" />

      <Next>
        <NextLesson id="py-while">
          An <Code>if</Code> runs its block once or not at all. A <Code>while</Code> loop asks its question again and
          again, and runs the block each time the answer is True.
        </NextLesson>
      </Next>
    </>
  );
}

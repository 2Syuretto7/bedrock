import { Answer, Check, Definition, Example, Gap, Interactive, Next, Principle } from "@/components/lesson/blocks";
import { NextLesson } from "@/components/lesson/next-lesson";
import { Code, CodeBlock } from "@/components/lesson/code-block";
import { TryIt } from "@/components/lesson/code-question";
import { Slot } from "@/components/lesson/slot";
import { CaseTable } from "@/components/viz/lazy";

/** Testing with pytest, lesson 3: one test over a table of cases, and how to choose the cases. */
export default function Body() {
  return (
    <>
      <p>
        Four tests of one function are often the same test four times, with different numbers in it. Copying it out each
        time is slow, and a copy is easy to get wrong. pytest can run one test over a table of cases instead, and report
        each case as a test of its own. The table then raises a better question: which cases should be in it?
      </p>

      <h2 className="text-h4">One test, a table of cases</h2>
      <Definition term="pytest.mark.parametrize">
        <p>
          A line that starts with <Code>@</Code>, just above a <Code>def</Code>, is a decorator: it changes or marks the
          function below it. <Code>@pytest.mark.parametrize(&quot;x, want&quot;, cases)</Code> marks a test to be run
          once for each case. The first argument names the test&rsquo;s parameters, in one string with commas between
          them; the second is a list of cases, each a tuple of values in the same order. With one name, each case is a
          plain value, not a tuple.
        </p>
        <p>
          Each case runs as a separate test, with its values passed in as arguments, and passes or fails on its own.
          pytest names it after the test and the case&rsquo;s values, joined by hyphens: <Code>test_cube[2-8]</Code>.
        </p>
      </Definition>
      <Example name="Three tests in one">
        <CodeBlock label="test_cube.py">{`import pytest


def cube(x):
    return x * x * 3


@pytest.mark.parametrize("x, want", [
    (0, 0),
    (1, 1),
    (2, 8),
])
def test_cube(x, want):
    assert cube(x) == want`}</CodeBlock>
        <p>
          pytest collects three tests from the one function and prints <Code>.FF</Code>. The first case passes, as 0
          times anything is 0. The report names the failing cases, <Code>test_cube[1-1]</Code> and{" "}
          <Code>test_cube[2-8]</Code>, and shows each one&rsquo;s values before its E lines, as{" "}
          <Code>x = 2, want = 8</Code>, so you can see which case broke without counting.
        </p>
      </Example>
      <Slot id="pp-table" />
      <Gap>
        <p>
          Every case must hold as many values as there are names: <Code>(2,)</Code> under{" "}
          <Code>&quot;x, want&quot;</Code> stops pytest before it runs anything. And two parametrize lines on one test
          multiply: three values of one name under two values of another make six tests, one for each pair, with the
          values of the decorator nearest the <Code>def</Code> first in each name.
        </p>
      </Gap>
      <Definition term="How a case is named">
        <p>
          Numbers, words, <Code>True</Code> and <Code>None</Code> are written into the name as they are:{" "}
          <Code>test_title[hello-Hello]</Code>. A list or a dictionary is not; pytest writes the parameter&rsquo;s name
          and the case&rsquo;s position from 0 instead, as <Code>words2</Code>. Two cases that would get the same name
          get <Code>0</Code> and <Code>1</Code> on the end, with an underscore first when the name already ends in a
          digit: <Code>go-GO0</Code> and <Code>go-GO1</Code>, but <Code>2-8_0</Code> and <Code>2-8_1</Code>.{" "}
          <Code>ids=[&quot;empty&quot;, &quot;one&quot;]</Code>, after the list of cases, names them yourself, one name
          for each case.
        </p>
      </Definition>
      <Slot id="pp-names" />

      <h2 className="text-h4">Choosing the cases</h2>
      <p>
        A table of cases that all pass says only that the function is right on those cases. Whether it says more depends
        on which cases they are. A good table is one that a wrong version of the function could not pass.
      </p>
      <Principle name="Cases that catch bugs">
        <p>
          Group the inputs into kinds that the function should treat alike, such as the marks that get a B, and take one
          case from each kind. Then take the values on each side of every boundary between kinds, where the behaviour
          changes, since that is where <Code>&gt;</Code> written for <Code>&gt;=</Code>, or an off-by-one, lives. Then
          the edges: empty, zero, one, a negative, the largest. Each case should be there because some wrong version
          would fail it.
        </p>
      </Principle>
      <Interactive name="A table of cases">
        <p className="text-body text-ink-secondary">
          grade should give A from 70, B from 50 and C below. Choose a version of it, then add and take away marks from
          the table. Watch which cases fail, and how many of the three wrong versions the table catches; try a table of
          three marks that catches all three.
        </p>
        <CaseTable />
      </Interactive>
      <p>
        With 20, 60 and 85, every wrong version passes: none of the three marks is near a boundary. 50 catches{" "}
        <Code>mark &gt; 50</Code>, 70 catches <Code>mark &gt; 70</Code>, and 45, between 40 and 50, catches B from 40.
        Those three marks alone catch all three, where ten marks far from the boundaries would catch none.
      </p>
      <Slot id="pp-boundary" />
      <TryIt id="pp-try-grade">
        <p>
          Run it: all three cases pass, yet this grade has a bug. 50 should be a B. Add the marks on each side of each
          boundary, 49, 50, 69 and 70, with the grade each should get, run it again to see which case catches the bug,
          then fix grade.
        </p>
      </TryIt>
      <Check>
        <p>
          <Code>delivery(total)</Code> charges 40 when an order comes to less than 800, and nothing from 800 up. Which
          two totals test its boundary, and which wrong version does each catch?
        </p>
        <Answer>
          <p>
            799 and 800. 800 should be free, so it catches <Code>total &gt; 800</Code> written for{" "}
            <Code>total &gt;= 800</Code>. 799 should be charged, so it catches a boundary moved down, as{" "}
            <Code>total &gt;= 799</Code>.
          </p>
        </Answer>
      </Check>
      <Gap>
        <p>
          A case is only as good as the answer written beside it. Work the expected value out from what the function
          should do, never by running the function and copying what it gives, or the table will hold the bug as the
          right answer.
        </p>
      </Gap>
      <Slot id="pp-write" />

      <Next>
        <NextLesson id="py-fixtures">
          The cases so far are numbers and words. A test that needs a file, a list built afresh, or the printed output
          of a call gets them from a fixture, which pytest makes for each test that asks for it.
        </NextLesson>
        <p>
          <strong className="font-medium">Tests first.</strong> A table of cases can be written before the function is:
          each case says what the function must do. Writing it first, then the code that passes it, and checking that it
          catches planted bugs, is the last lesson of the module.
        </p>
      </Next>
    </>
  );
}

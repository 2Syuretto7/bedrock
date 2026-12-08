import { Answer, Check, Definition, Example, Gap, Interactive, Next, Principle } from "@/components/lesson/blocks";
import { Code, CodeBlock } from "@/components/lesson/code-block";
import { TryIt } from "@/components/lesson/code-question";
import { Slot } from "@/components/lesson/slot";
import { PytestReport } from "@/components/viz/lazy";

/** Testing with pytest, lesson 1: tests as functions, and reading pytest's report. */
export default function Body() {
  return (
    <>
      <p>
        Tracing and debugging ended on a habit: check an answer you already know, on a case small enough to work out by
        hand. Done by hand, that check runs once. Written as a test, it runs every time the code changes, in a second,
        with no one having to remember it. This module is about writing tests, and about pytest, the tool nearly every
        Python project uses to run them.
      </p>

      <h2 className="text-h4">A test is a function</h2>
      <Definition term="Test">
        <p>
          A test is a function whose name starts with <Code>test</Code>, usually <Code>test_</Code> and the behaviour it
          checks. It calls the code with an input you chose and asserts what the code should give. It takes no arguments
          and returns nothing. It passes if it runs to the end, and fails if an assert is false or anything inside it
          raises an error.
        </p>
      </Definition>
      <Example name="A first test file">
        <CodeBlock label="test_average.py">{`def average(marks):
    return sum(marks) / len(marks)


def test_whole():
    assert average([2, 4]) == 3


def test_single():
    assert average([7]) == 7`}</CodeBlock>
        <p>
          Each test does three things, in order: it sets up an input, it calls the code once, and it asserts what must
          come back. Arrange, act, assert. Each checks one behaviour, and its name says which, so when one fails its
          name alone tells you what broke.
        </p>
      </Example>
      <Principle name="How pytest finds tests">
        <p>
          Run <Code>pytest</Code> in a folder and it looks in every file whose name starts with <Code>test_</Code> (or
          ends with <Code>_test.py</Code>). In each, it runs every function whose name starts with <Code>test</Code>,
          each on its own, in the order they are written. A failure in one test never stops the others. Any other
          function, a helper such as <Code>make_marks</Code>, is left alone unless a test calls it.
        </p>
        <p>
          In a project, the code lives in a module of its own and the test file imports it, as in{" "}
          <Code>from grades import average</Code>. In Bedrock&rsquo;s editor a file keeps both together: press Run on a
          file named <Code>test_*.py</Code> and Bedrock runs it as <Code>pytest -q</Code> would, the quiet form of the
          report, which appears in the console.
        </p>
      </Principle>
      <Slot id="pt-find" />
      <Gap>
        <p>
          A test can look busy and check nothing. A comparison without <Code>assert</Code>, such as{" "}
          <Code>average([1, 2]) == 1.5</Code> on a line of its own, works out True or False and throws it away, so the
          test passes whatever <Code>average</Code> does. And two tests given the same name are one test: the second{" "}
          <Code>def</Code> replaces the first, as any second <Code>def</Code> of a name does, and pytest never sees the
          first.
        </p>
      </Gap>
      <Check>
        <p>
          A file holds <Code>test_empty</Code>, <Code>test_one</Code>, <Code>check_many</Code>, a second{" "}
          <Code>test_one</Code> and <Code>sample_data</Code>. How many tests does pytest run?
        </p>
        <Answer>
          <p>
            Two. <Code>check_many</Code> and <Code>sample_data</Code> do not start with <Code>test</Code>, and the
            second <Code>test_one</Code> replaces the first, so only <Code>test_empty</Code> and one{" "}
            <Code>test_one</Code> are left.
          </p>
        </Answer>
      </Check>
      <Slot id="pt-assert" />

      <h2 className="text-h4">Reading the report</h2>
      <p>
        Here is the same file with <Code>average</Code> written with <Code>{"//"}</Code>, a bug that raises no error,
        and a third test, and what <Code>pytest -q</Code> prints for it.
      </p>
      <CodeBlock label="test_average.py">{`def average(marks):
    return sum(marks) // len(marks)


def test_whole():
    assert average([2, 4]) == 3


def test_half():
    assert average([1, 2]) == 1.5


def test_single():
    assert average([7]) == 7`}</CodeBlock>
      <CodeBlock label="Console">{`.F.                                                  [100%]
========================= FAILURES =========================
________________________ test_half _________________________

    def test_half():
>       assert average([1, 2]) == 1.5
E       assert 1 == 1.5
E        +  where 1 = average([1, 2])

test_average.py:10: AssertionError
================= short test summary info ==================
FAILED test_average.py::test_half - assert 1 == 1.5
1 failed, 2 passed in 0.01s`}</CodeBlock>
      <Definition term="pytest's report">
        <p>
          The first line has one character for each test, in the order they ran: a dot for a test that passed, F for one
          that failed. Then, for each failure, its code with <Code>&gt;</Code> at the line that failed, and lines marked
          E that say why. For an assert, pytest shows it again with the value each side had,{" "}
          <Code>assert 1 == 1.5</Code>, and where a value came from a call, which call gave it:{" "}
          <Code>where 1 = average([1, 2])</Code>. Below that, the file and line number. The last line counts the
          failures and the passes, and gives the time.
        </p>
      </Definition>
      <p>
        So the report answers the three questions you would otherwise ask with a print: which test failed, what the code
        gave, and what it should have given. Here <Code>average([1, 2])</Code> gave 1, as <Code>{"//"}</Code> drops the
        half. A test that stops with an error inside it, a <Code>TypeError</Code> say, fails in the same way: an F, and
        the error&rsquo;s traceback in place of the assert.
      </p>
      <Interactive name="pytest's report">
        <p className="text-body text-ink-secondary">
          Write <Code>average</Code> three ways and put each test in or take it out. Watch the dots and Fs, the E lines
          that show each failure, and the summary.
        </p>
        <PytestReport />
      </Interactive>
      <Slot id="pt-report" />
      <TryIt id="pt-try-digits">
        <p>
          Run it and read the report: which test fails, what did <Code>last_digit</Code> give, and what should it have
          given? Then fix <Code>last_digit</Code> so all three pass. The digit of a negative number is the digit of the
          number without its sign.
        </p>
      </TryIt>
      <Check>
        <p>
          A report&rsquo;s first line is <Code>F.F.F</Code>. How many tests ran, and what will its last line say,
          leaving out the time?
        </p>
        <Answer>
          <p>
            Five ran: three failed and two passed, so the last line says <Code>3 failed, 2 passed</Code>. pytest names
            the failures first.
          </p>
        </Answer>
      </Check>
      <Slot id="pt-read" />

      <h2 className="text-h4">Write tests</h2>
      <p>
        A test is worth writing only if it can fail. In the next questions Bedrock runs your tests once on the right
        function, where every test must pass, and then once on each of a few wrong ones, where some test of yours must
        fail. Choose inputs a bug would get wrong: an edge, such as an empty list or a value on a boundary, and a case
        that is not the easiest one.
      </p>
      <Slot id="pt-write" />
      <p>
        A failing test means the code and the test disagree, and either can be the one that is wrong. Read the report,
        work the case out by hand, and fix whichever is wrong.
      </p>
      <Slot id="pt-fix" />

      <Next>
        <p>
          <strong className="font-medium">Errors and floats.</strong> Next, tests that check a function raises the right
          error, with <Code>pytest.raises</Code>, and tests of floats, which <Code>==</Code> cannot judge, with{" "}
          <Code>pytest.approx</Code>.
        </p>
        <p>
          <strong className="font-medium">Counting in stages.</strong> Next in maths, counting the ways a choice can be
          made in stages without listing them, the start of probability.
        </p>
        <p>
          <strong className="font-medium">Tests at a lab.</strong> Every change to a training codebase runs its tests
          before it merges, thousands of them, on every commit. A test that would have caught a bug in a loss function
          or a data loader costs a second to run; the bug it misses can cost a week of GPU time.
        </p>
      </Next>
    </>
  );
}

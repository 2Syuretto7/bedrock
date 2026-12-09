import { Answer, Check, Definition, Example, Gap, Interactive, Next, Principle } from "@/components/lesson/blocks";
import { NextLesson } from "@/components/lesson/next-lesson";
import { Code, CodeBlock } from "@/components/lesson/code-block";
import { TryIt } from "@/components/lesson/code-question";
import { Slot } from "@/components/lesson/slot";
import { MutantTable } from "@/components/viz/lazy";

/** Testing with pytest, lesson 5: writing tests first, and checking tests with planted bugs. */
export default function Body() {
  return (
    <>
      <p>
        So far the code came first and its tests after. Turn that round. A test written before the code is a precise
        statement of what the code must do, and running it first shows it can fail. Then the code is written to make it
        pass, and nothing more. This lesson works that way, then asks how to tell whether a file of tests is any good.
      </p>

      <h2 className="text-h4">Red, green, refactor</h2>
      <Definition term="Tests first">
        <p>
          Work in small cycles of three steps. <strong className="font-medium">Red:</strong> write one test for the next
          thing the code should do, and run it: it fails, and for the reason you expect.{" "}
          <strong className="font-medium">Green:</strong> write the least code that makes it pass, with every earlier
          test still passing. <strong className="font-medium">Refactor:</strong> tidy the code, its names and its
          repeats, running the tests after each change, so they stay green. Then the next test.
        </p>
      </Definition>
      <Example name="Building plural, a test at a time">
        <p>
          Red: <Code>assert plural(&quot;cat&quot;, 1) == &quot;1 cat&quot;</Code> fails with <Code>NameError</Code>, as
          there is no <Code>plural</Code> yet. Green: a line that passes is{" "}
          <Code>
            return f&quot;{"{n}"} {"{word}"}&quot;
          </Code>
          . Red again: a second test, <Code>plural(&quot;cat&quot;, 2) == &quot;2 cats&quot;</Code>, fails. Green: a
          branch for 1, and an s for the rest. A third test,{" "}
          <Code>plural(&quot;box&quot;, 3) == &quot;3 boxes&quot;</Code>, is red, and its green adds one more branch:
        </p>
        <CodeBlock label="test_plural.py">{`def plural(word, n):
    if n == 1:
        return f"1 {word}"
    if word.endswith("x"):
        return f"{n} {word}es"
    return f"{n} {word}s"


def test_one():
    assert plural("cat", 1) == "1 cat"


def test_two():
    assert plural("cat", 2) == "2 cats"


def test_box():
    assert plural("box", 3) == "3 boxes"`}</CodeBlock>
        <p>
          Every line of <Code>plural</Code> is there because a test asked for it, and every test was seen to fail before
          it passed.
        </p>
      </Example>
      <Principle name="See it fail first">
        <p>
          A test that has never failed may not test anything: a name that does not start with <Code>test</Code>, a
          comparison with no <Code>assert</Code>, an expected value copied from the code. Running it before the code
          exists, and seeing it fail for the right reason, is what shows it can catch a bug. A test that passes the
          moment it is written deserves a second look.
        </p>
      </Principle>
      <Slot id="td-cycle" />
      <Gap>
        <p>
          &ldquo;The least code&rdquo; means the least. Returning the one right answer for the one test is a fine green:
          the next test is what forces the general rule. What is not fine is code no test asks for, written ahead in
          case it is needed; it goes untested.
        </p>
      </Gap>
      <TryIt id="td-try-shout">
        <p>
          Run it: four tests, all red. Make them pass one at a time, with the least code each time and the earlier ones
          kept green. Then add a test that spaces at the ends go, so <Code>shout(&quot; hi &quot;)</Code> is{" "}
          <Code>&quot;HI!&quot;</Code>, see it fail, and make it pass too.
        </p>
      </TryIt>
      <Slot id="td-green" />

      <h2 className="text-h4">Testing the tests</h2>
      <p>
        Every test passing says the code does what the tests check. It says nothing about what they do not check. One
        way to find out is to break the code on purpose, a little, and see whether any test notices.
      </p>
      <Definition term="Mutant">
        <p>
          A copy of the code with one small change, of the kind a programmer slips into: <Code>&gt;</Code> for{" "}
          <Code>&gt;=</Code>, <Code>and</Code> for <Code>or</Code>, a number one out, a line left out. Run the tests on
          it. If some test fails, the mutant is caught. If every test passes, it survives, and the input where it
          differs from the right code is a case the tests are missing. Tools such as mutmut make and run hundreds of
          mutants; the idea is the same by hand.
        </p>
      </Definition>
      <Interactive name="Planted bugs">
        <p className="text-body text-ink-secondary">
          Five mutants of the leap-year rule: divisible by 4, except centuries, except every 400 years. Choose a mutant,
          then choose the years in the test&rsquo;s table. Find the fewest years that catch all five.
        </p>
        <MutantTable />
      </Interactive>
      <p>
        2024 and 2023 together catch only the mutant that made <Code>or</Code> into <Code>and</Code>: neither is a
        century, and 2023 is a year that every version calls ordinary. Three years catch all five. 1900 catches the rule
        without centuries and the one with <Code>!=</Code>; 2000 catches the rule without the 400 years, the{" "}
        <Code>and</Code> one and the <Code>!=</Code> one too; and 2002, even but not divisible by 4, catches the rule
        that checks for 2.
      </p>
      <Slot id="td-mutants" />
      <Principle name="Some mutants cannot be caught">
        <p>
          A change that alters nothing the code does is an equivalent mutant: <Code>n &lt; 10</Code> for{" "}
          <Code>n &lt;= 9</Code> when n is a whole number, or <Code>x + x</Code> for <Code>x * 2</Code>. Every test
          passes on it, and rightly, since there is no bug to catch. Before writing a test for a survivor, check that
          some input makes the two differ.
        </p>
      </Principle>
      <Check>
        <p>
          <Code>delivery(km)</Code> charges 5 rupees a kilometre, never more than 50: <Code>min(5 * km, 50)</Code>. Its
          tests check <Code>delivery(0) == 0</Code> and <Code>delivery(2) == 10</Code>. Does the mutant{" "}
          <Code>min(5 * km, 500)</Code> survive, and what test would catch it?
        </p>
        <Answer>
          <p>
            It survives: both tests get the same answer from it. Any distance over 10 kilometres catches it, such as{" "}
            <Code>delivery(20) == 50</Code>, where the mutant gives 100.
          </p>
        </Answer>
      </Check>
      <Slot id="td-write" />

      <Next>
        <NextLesson id="cnt-product">
          The maths module on counting and chance starts here: counting the ways a choice can be made in stages, without
          listing them.
        </NextLesson>
        <p>
          <strong className="font-medium">The command line and Git.</strong> After it, the next Python module runs
          pytest from a real terminal on a whole folder of test files, and keeps the code and its tests together in Git.
        </p>
        <p>
          <strong className="font-medium">The mini-capstone.</strong> This module closes with four files of tests,
          written unaided, that must pass on the right code and catch the bugs planted in it; in the last, the tests
          come first and the code after.
        </p>
      </Next>
    </>
  );
}

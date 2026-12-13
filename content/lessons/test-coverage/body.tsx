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
import { CoverageTable } from "@/components/viz/lazy";

/** Testing, profiling and debugging, lesson 3: coverage, then mutation testing, then fuzzing. */
export default function Body() {
  return (
    <>
      <p>
        Green tests say the code did what the tests checked, on the inputs they tried. They say nothing about a line no
        test ran, a bug no assert would notice, or an input nobody thought to try. Three tools measure those gaps:
        coverage finds the code the tests never reach, mutation testing finds the bugs they would never catch, and a
        fuzzer goes looking for the inputs that crash the program.
      </p>

      <h2 className="text-h4">What the tests ran</h2>
      <Definition term="Line coverage">
        <p>
          The share of a program&rsquo;s statements that ran at least once while the tests ran. coverage.py measures it:{" "}
          <Code>coverage run -m pytest</Code> runs the suite and records every line, and <Code>coverage report -m</Code>{" "}
          prints a row for each file: its statements (Stmts), those that never ran (Miss), the share that did (Cover),
          and, with <Code>-m</Code>, the line numbers that never ran (Missing).
        </p>
      </Definition>
      <Example name="A report">
        <CodeBlock label="terminal">{`$ coverage run -m pytest -q
3 passed in 0.02s
$ coverage report -m
Name          Stmts   Miss  Cover   Missing
-------------------------------------------
shipping.py       7      2    71%   4, 6
-------------------------------------------
TOTAL             7      2    71%`}</CodeBlock>
        <p>
          Lines 4 and 6 never ran. Missing joins neighbouring lines into ranges, such as <Code>2-7</Code>. A{" "}
          <Code>def</Code> line counts as a statement and runs when the file is imported, even if no test calls the
          function. <Code>coverage report --fail-under=90</Code> exits with a failure status below 90 per cent, so CI
          can hold a pull request back, and a line marked <Code># pragma: no cover</Code> is left out of the count.
        </p>
      </Example>
      <Slot id="cv-lines" />

      <Principle name="Branch coverage">
        <p>
          An <Code>if</Code> with nothing in its else can be run every time and still only ever go one way.{" "}
          <Code>coverage run --branch</Code> also counts the ways each decision can go, two for an <Code>if</Code>. The
          report gains Branch, the ways there are, and BrPart, the decisions that went only one way, and Missing lists a
          way never taken as an arc: <Code>3-&gt;5</Code> means line 3 never went on to line 5. Cover then counts lines
          and ways together.
        </p>
      </Principle>
      <Interactive name="Lines and branches">
        <p className="text-body text-ink-secondary">
          Choose which tests run. The lines they never reach turn faint, and the two reports beneath count lines alone,
          then lines and branches.
        </p>
        <CoverageTable />
      </Interactive>
      <p>
        One test, <Code>test_heavy_express</Code>, runs every line: 100 per cent line coverage. Yet it never sends a
        light parcel or a slow one, and the branch report says so. Add <Code>test_light</Code> and both ifs go both
        ways.
      </p>
      <Gap>
        <p>
          Coverage counts lines run, not lines checked. Delete every assert from a suite and its coverage does not
          change. And it can only report lines that exist: if <Code>shipping</Code> should refuse a negative weight and
          has no code for it, there is no line to be missed. High coverage is needed for a good suite, but it never
          shows that a suite is good.
        </p>
      </Gap>
      <Check>
        <p>
          A test calls <Code>shipping(8, True)</Code> and asserts only that the result is a number. What are its line
          and branch coverage, and how many wrong answers would it catch?
        </p>
        <Answer>
          <p>
            Line coverage is 100 per cent and branch coverage 82 per cent, exactly as with a proper assert, yet it
            catches almost no wrong answer: any number passes. Coverage measured where the test went, not what it
            checked.
          </p>
        </Answer>
      </Check>
      <Slot id="cv-branches" />

      <h2 className="text-h4">Planted bugs, at scale</h2>
      <Definition term="Mutation testing">
        <p>
          A tool makes many copies of the code, each with one small change from a fixed set of <em>operators</em>:{" "}
          <Code>&lt;</Code> to <Code>&lt;=</Code>, <Code>+</Code> to <Code>-</Code>, <Code>and</Code> to <Code>or</Code>
          , a constant one out, <Code>True</Code> to <Code>False</Code>, a return value replaced by <Code>None</Code>.
          Each copy is a <em>mutant</em>. The suite runs against each; a mutant is <em>killed</em> when some test fails,
          and <em>survives</em> when every test still passes. For Python, <Code>mutmut run</Code> does it and lists the
          survivors.
        </p>
      </Definition>
      <Principle name="The mutation score">
        <p>
          Killed mutants over the mutants that could be killed. A survivor is a bug the suite would let through: usually
          a missing assert or a boundary no test sits on. Where coverage says a line ran, a survivor on that line says
          the tests ran it without checking it.
        </p>
      </Principle>
      <Definition term="Equivalent mutant">
        <p>
          A mutant that behaves exactly as the original on every input, so no test can kill it. In{" "}
          <Code>return a if a &gt; b else b</Code>, changing <Code>&gt;</Code> to <Code>&gt;=</Code> changes nothing:
          when <Code>a == b</Code>, either is the larger. Equivalent mutants are left out of the score, and deciding
          which they are is the slow, human part of the job.
        </p>
      </Definition>
      <Principle name="Keeping it fast">
        <p>
          Every mutant costs a run of the suite, so a thousand mutants of a two-second suite take over half an hour.
          Tools cut it with coverage: a mutant on a line only runs the tests that ran that line, and a mutant on a line
          no test runs survives without running anything. In CI, mutate only the lines a pull request changed.
        </p>
      </Principle>
      <TryIt id="mut-try-boundary">
        <p>
          Run it: the mutant, <Code>&gt;</Code> in place of <Code>&gt;=</Code>, passes both tests. Add the one test that
          kills it, and check that the original still passes.
        </p>
      </TryIt>
      <Slot id="mut-score" />

      <h2 className="text-h4">Fuzzing</h2>
      <Definition term="Fuzzing">
        <p>
          Running a program on a stream of generated inputs, often millions, to find the ones that crash it. It needs no
          expected answers, only a <em>fuzz target</em>: a function that takes bytes and passes them to the code under
          test. Any exception or crash is a finding, saved with the input that caused it.
        </p>
      </Definition>
      <TryIt id="fz-try-blind">
        <p>
          Run it: two thousand random byte strings, fed to a record reader. Each kind of crash is printed with the first
          input that caused it. How would you fix each?
        </p>
      </TryIt>
      <Principle name="Steered by coverage">
        <p>
          Blind random inputs rarely get deep. If a crash needs the input to start with three particular bytes, a blind
          fuzzer needs about 256³, some 16 million, tries. A <em>coverage-guided</em> fuzzer keeps a corpus of inputs,
          makes each new input by mutating one from the corpus, flipping, inserting or deleting a byte, and keeps the
          new input when it reaches code no earlier input reached. Once the first byte is right, a new line runs, so
          that input is kept and built on: about 256 tries a byte, under a thousand in all. libFuzzer, AFL++ and, for
          Python, Atheris all work this way.
        </p>
      </Principle>
      <Example name="Fuzz targets">
        <CodeBlock label="fuzz_record.py">{`import sys

import atheris

with atheris.instrument_imports():
    from records import read_record


def TestOneInput(data):
    read_record(data)


atheris.Setup(sys.argv, TestOneInput)
atheris.Fuzz()`}</CodeBlock>
        <CodeBlock label="fuzz_record.cc">{`#include <cstddef>
#include <cstdint>
#include "records.h"

extern "C" int LLVMFuzzerTestOneInput(const uint8_t *data, size_t size) {
  read_record(data, size);
  return 0;
}

// clang++ -g -O1 -fsanitize=fuzzer,address fuzz_record.cc records.cc -o fuzz_record`}</CodeBlock>
        <p>
          <Code>-fsanitize=fuzzer</Code> links libFuzzer and adds the coverage it steers by; <Code>address</Code> adds
          AddressSanitizer, so a write one byte past an array, which might otherwise corrupt memory silently, stops the
          program at once. <Code>-g</Code> keeps line numbers for the report.
        </p>
      </Example>
      <Gap>
        <p>
          A fuzzer sees only crashes. A parser that returns the wrong record without complaint passes every input. Put
          the checks in the target: parse, write back and parse again, and assert both parses agree, a round trip, so a
          wrong answer becomes a crash too.
        </p>
      </Gap>
      <Picture>
        <p>
          A blind fuzzer throws darts at a dark map. A guided one lights each room as it enters it, and the next dart
          starts from the room just lit.
        </p>
      </Picture>
      <Check>
        <p>
          A crash needs an input that begins with the four bytes <Code>b&quot;%PDF&quot;</Code>. About how many tries
          does a blind fuzzer of random bytes need, and about how many a coverage-guided one that checks the bytes one
          at a time?
        </p>
        <Answer>
          <p>
            Blind: about 256⁴, over four billion. Guided: each right byte runs a new line and is kept, so about 256
            tries a byte, around a thousand. Seeding the corpus with a real PDF does it in one.
          </p>
        </Answer>
      </Check>
      <Slot id="fz-guided" />

      <Next>
        <NextLesson id="test-debuggers">
          Debuggers: stopping a program at a line with pdb, stepping through it and reading its frames, the state left
          by a crash, and what to do when a process hangs rather than crashes.
        </NextLesson>
        <p>
          <strong className="font-medium">Data at a lab.</strong> Tokenisers, file readers and checkpoint loaders take
          bytes from outside, and a crash in one can stop a training run days in. They are fuzzed, and their coverage is
          a gate in CI, with mutation testing run on the lines each change touches.
        </p>
      </Next>
    </>
  );
}

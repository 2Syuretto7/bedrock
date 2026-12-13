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
import { LogLevels } from "@/components/viz/lazy";

/** Testing, profiling and debugging, lesson 7: logging, its levels and its tests, then flaky tests and their causes. */
export default function Body() {
  return (
    <>
      <p>
        Most of a program&rsquo;s life happens where nobody is watching: a training job overnight, a server under load,
        a test suite on a CI machine. When something goes wrong there, what the program wrote down as it ran is all
        there is to go on. This lesson is about writing that record well, and then about a failure that the record often
        reveals: tests that pass one run and fail the next.
      </p>

      <h2 className="text-h4">Logging</h2>
      <Definition term="Logger">
        <p>
          An object a program sends messages to, each with a level. <Code>log = logging.getLogger(__name__)</Code> gives
          each module its own, named after it, and loggers form a tree by their dotted names: <Code>train.data</Code> is
          a child of <Code>train</Code>, and every logger descends from the root. A message goes to the handlers of its
          own logger and then to those of each ancestor in turn; a <em>handler</em> writes it somewhere, a stream or a
          file, in the form its <em>formatter</em> gives it.
        </p>
      </Definition>
      <Table
        label="Logging levels"
        columns={["Level", "Number", "For"]}
        rows={[
          [<Code key="d">DEBUG</Code>, "10", "Detail needed only while debugging"],
          [<Code key="i">INFO</Code>, "20", "Normal progress: a step, its loss, a checkpoint saved"],
          [<Code key="w">WARNING</Code>, "30", "Something unexpected, and the program carries on"],
          [<Code key="e">ERROR</Code>, "40", "Something failed"],
          [<Code key="c">CRITICAL</Code>, "50", "The program cannot go on"],
        ]}
      />
      <Principle name="Which messages are kept">
        <p>
          A message is kept if its level reaches the effective level of the logger it was logged on: that logger&rsquo;s
          own level, or, if it is <Code>NOTSET</Code>, its parent&rsquo;s, and so on up. Then each handler it reaches
          checks the message against its own level. A parent logger&rsquo;s own level is never checked for a message
          that came up from a child. With nothing configured the root is at <Code>WARNING</Code>, so{" "}
          <Code>log.info(...)</Code> prints nothing at all until <Code>logging.basicConfig(level=logging.INFO)</Code>,
          called once at the start of the program, sets the root up with a level, a handler and a format.
        </p>
      </Principle>
      <Interactive name="Log levels">
        <p className="text-body text-ink-secondary">
          Set the level of two loggers and of the handler they share, and see which of six messages are printed and what
          drops each of the others.
        </p>
        <LogLevels />
      </Interactive>
      <TryIt id="lg-try-levels">
        <p>
          Run it: the root at its default level, then one logger turned down to <Code>DEBUG</Code>, then the
          handler&rsquo;s own level raised. Which line does each change let through, and which does it stop?
        </p>
      </TryIt>
      <Principle name="Logs a person can use">
        <p>
          Pass a message&rsquo;s values as arguments, <Code>log.debug(&quot;loaded %d rows&quot;, n)</Code>, rather than
          in an f-string: the message is formatted only if it is kept. Inside an <Code>except</Code> block,{" "}
          <Code>log.exception(&quot;step failed&quot;)</Code> logs at <Code>ERROR</Code> with the traceback, every frame
          of the crash in the log. A long job is better logged <em>structured</em>, one JSON object a line with its
          values as fields, so that a million lines can be searched for every step where the loss was <Code>nan</Code>.
          Never log a secret: logs are copied, kept and read by many people. And a library adds only a{" "}
          <Code>logging.NullHandler()</Code> to its top logger, leaving the application to decide what is printed.
        </p>
      </Principle>
      <Example name="A structured log line">
        <CodeBlock label="train.log">{`{"time": "2026-12-13T03:12:44", "level": "WARNING", "logger": "train.data", "message": "rows had no label", "shard": 3, "rows": 12}`}</CodeBlock>
      </Example>
      <Gap>
        <p>
          A function that adds a handler every time it is called adds one more each call: every message is then printed
          once for each, and the handlers pile up for as long as the program runs. Configure logging once, at the start,
          never inside code that runs again.
        </p>
      </Gap>
      <Example name="Testing what is logged">
        <CodeBlock label="test_loader.py">{`def test_warns_about_unlabelled_rows(caplog):
    caplog.set_level(logging.WARNING, logger="train.data")
    load_shard(rows_without_labels(12))
    assert "12 rows had no label" in caplog.messages


def test_warns_once(monkeypatch):
    warning = mock.Mock()
    monkeypatch.setattr(loader.log, "warning", warning)
    load_shard(rows_without_labels(12))
    warning.assert_called_once()`}</CodeBlock>
        <p>
          pytest&rsquo;s <Code>caplog</Code> fixture captures every record, as <Code>caplog.records</Code>,{" "}
          <Code>caplog.messages</Code> and <Code>caplog.text</Code>. Replacing the logger&rsquo;s method with a mock, as
          in the second test, checks how it was called instead.
        </p>
      </Example>
      <Slot id="lg-logging" />

      <h2 className="text-h4">Flaky tests</h2>
      <Definition term="Flaky test">
        <p>
          A test that passes and fails on the same code. It does more harm than a test that always fails: people learn
          to rerun failures until they pass, and then miss the failure that was real.
        </p>
      </Definition>
      <Principle name="Four causes">
        <p>
          <strong className="font-medium">Timing:</strong> a fixed <Code>time.sleep</Code> waiting for something that is
          usually ready in time, a timeout that a slow CI machine passes, or an assertion on how long code took.{" "}
          <strong className="font-medium">Order:</strong> a test that passes only after another has left something
          behind, which fails when run on its own or in another order.{" "}
          <strong className="font-medium">Shared state:</strong> globals, caches, files at fixed paths and environment
          variables that one test changes and another reads. <strong className="font-medium">Randomness:</strong> an
          unseeded generator; the order of a set of strings, which changes between runs because string hashes are salted
          afresh in each process unless <Code>PYTHONHASHSEED</Code> is set; or a GPU adding numbers in a different order
          each run.
        </p>
      </Principle>
      <TryIt id="lg-try-flaky">
        <p>
          Run it twice: the unseeded samples change between runs, and the seeded ones never do. Why does passing in the
          generator, rather than using the module&rsquo;s, make the second easy to test?
        </p>
      </TryIt>
      <Principle name="Fix the cause">
        <p>
          Seed every source of randomness, best with a generator of its own, <Code>random.Random(seed)</Code>, passed in
          rather than the shared one. Pass in a clock too, so that a test can use a fake one, and wait for a condition
          with a deadline instead of sleeping a fixed time. Give each test its own state: <Code>tmp_path</Code> for
          files, <Code>monkeypatch</Code> for environment variables and globals, both undone after the test. Run tests
          on their own and in a shuffled order, which the pytest-randomly plugin does on every run, printing the seed so
          that a failing order can be repeated. Hypothesis does the same for its examples: a failure it found is saved,
          and replayed first next time.
        </p>
      </Principle>
      <Gap>
        <p>
          Rerunning failures, as the pytest-rerunfailures plugin does, turns a flaky test green without fixing it, and
          hides the day it starts failing for a real reason. Flakiness also corrupts other measures: a mutant
          &ldquo;killed&rdquo; by a test that failed by chance makes the mutation score a lie. Quarantine a flaky test
          only with a note to fix it, and fix it.
        </p>
      </Gap>
      <Check>
        <p>
          A test asserts that <Code>tokenise(book)</Code> takes under 50 ms. It fails about one CI run in ten. What
          would you change?
        </p>
        <Answer>
          <p>
            Take the timing out of the test. The test checks that <Code>tokenise</Code> gives the right tokens; its
            speed belongs in a benchmark, run with warm-up and repeats on a quiet machine, and compared with a saved
            result, not asserted against a fixed limit on whatever machine runs the tests.
          </p>
        </Answer>
      </Check>
      <Slot id="lg-flaky" />

      <Next>
        <NextLesson id="mv-partials">
          Multivariable and matrix calculus begins: functions of many variables, their partial derivatives, and the
          gradient, which points the steepest way up and drives every optimiser in machine learning.
        </NextLesson>
        <p>
          <strong className="font-medium">The module&rsquo;s capstone.</strong> The tools of this module come together
          on one piece of code: tests with doubles and properties, a profile, a benchmark and its logs, each checked by
          tests of its own.
        </p>
        <p>
          <strong className="font-medium">Logging and flaky tests at a lab.</strong> A training run logs a structured
          line for every step, so that a loss spike can be traced to the shard and step that caused it. A test suite run
          thousands of times a day is watched for flaky tests, which are fixed or quarantined the day they appear, and
          training code is tested with every seed fixed so that a failure reproduces.
        </p>
      </Next>
    </>
  );
}

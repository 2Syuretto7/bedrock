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
import { Code } from "@/components/lesson/code-block";
import { TryIt } from "@/components/lesson/code-question";
import { Slot } from "@/components/lesson/slot";
import { PatchTarget } from "@/components/viz/lazy";

/** Testing, profiling and debugging, lesson 1: test levels, fakes and stubs, then mocks and patching. */
export default function Body() {
  return (
    <>
      <p>
        Testing with pytest tested functions that needed nothing but their arguments. Real code reads files, calls
        servers, asks the clock the time and draws random numbers. A test that does all that for real is slow, fails
        when the network does, and cannot ask what happens at midnight. This lesson sorts tests by how much of the
        program they use, then shows how to stand something simpler in for the parts a test should not touch.
      </p>

      <h2 className="text-h4">Three levels of test</h2>
      <Definition term="Unit, integration and end-to-end tests">
        <p>
          A <em>unit test</em> checks one function or class alone, with nothing outside the Python process: it runs in
          milliseconds and, when it fails, points at the few lines that broke. An <em>integration test</em> checks real
          parts working together: your parser with a real file, your code with a real database, two of your modules with
          each other. An <em>end-to-end test</em> drives the whole program as a user would, from its command line or its
          web page through to what it writes or shows.
        </p>
      </Definition>
      <Principle name="What each level catches">
        <p>
          Unit tests catch wrong logic in one place. Integration tests catch parts that disagree about something neither
          checks alone: one sends seconds and the other expects milliseconds, one writes dates day first and the other
          reads them month first, a query the real database refuses. End-to-end tests catch wiring and configuration: a
          missing environment variable, a command never registered, a file written where nobody reads it. Each level up
          is slower, flakier and less precise about where the fault is.
        </p>
      </Principle>
      <Principle name="Many small, few large">
        <p>
          Keep many unit tests, fewer integration tests and a handful of end-to-end ones, a shape often drawn as a
          pyramid. When a large test finds a bug, write a unit test that pins it down too, so the next time it fails
          fast and says where. Mark the slow tests with <Code>@pytest.mark.slow</Code>, register the marker in{" "}
          <Code>pytest.ini</Code>, and run <Code>pytest -m &quot;not slow&quot;</Code> while you work, everything before
          you merge.
        </p>
      </Principle>
      <Example name="A training script at three levels">
        <p>
          A unit test checks the loss function on three hand-worked examples. An integration test runs one real training
          step of the real model on a batch of eight and checks the loss went down; a stronger one trains on that single
          batch for fifty steps and checks the loss nears zero, since a model that cannot memorise eight examples is
          broken. An end-to-end test runs <Code>python train.py --steps 5</Code> and checks it exits with status 0 and
          writes a checkpoint that loads.
        </p>
      </Example>
      <Slot id="dl-levels" />

      <h2 className="text-h4">Stand-ins</h2>
      <Definition term="Test double">
        <p>
          Any object a test puts in place of a real one. A <em>dummy</em> fills a parameter and is never used. A{" "}
          <em>stub</em> returns canned answers: whatever the question, the exchange rate is 83. A <em>fake</em> is a
          simple version that really works: a dictionary in place of a database, a clock that only moves when the test
          moves it. A <em>spy</em> also records how it was called, so the test can check afterwards.
        </p>
      </Definition>
      <Principle name="Pass the dependency in">
        <p>
          Code that calls <Code>time.monotonic()</Code> or a web client directly gives a test no way in. Write it to
          take the clock, the client or the random generator as a parameter, with the real one as the default, as in{" "}
          <Code>def __init__(self, gap, clock=time.monotonic)</Code>. Production code passes nothing and gets the real
          thing; a test passes its double. This is <em>dependency injection</em>, and it is most of what makes code easy
          to test.
        </p>
      </Principle>
      <TryIt id="dl-try-clock">
        <p>
          Run it. The limiter never asks the real clock, so the test can stand at 0.4 seconds and then at 0.5 without
          waiting. Add a test that two calls 10 seconds apart are both allowed, then one that the first call is always
          allowed whatever the time.
        </p>
      </TryIt>
      <Gap>
        <p>
          A fake can be wrong too. If the in-memory store returns keys in sorted order and the real database does not,
          every test passes and production breaks. Run one set of tests, a <em>contract test</em>, against both the fake
          and the real thing, the real one less often, so the two cannot drift apart unnoticed.
        </p>
      </Gap>
      <Check>
        <p>
          <Code>greet()</Code> returns &ldquo;Good morning&rdquo; before noon and &ldquo;Good afternoon&rdquo; after,
          using <Code>datetime.now()</Code> inside. Why can its tests not check both answers reliably, and what change
          fixes that?
        </p>
        <Answer>
          <p>
            Whichever answer it gives depends on when the tests run, so at most one is checked on any run. Give it a
            parameter for the time or a clock, defaulting to the real one; the tests pass 9 o&rsquo;clock and 3
            o&rsquo;clock.
          </p>
        </Answer>
      </Check>
      <Slot id="dl-doubles" />

      <h2 className="text-h4">Mocks and patching</h2>
      <Definition term="Mock">
        <p>
          <Code>unittest.mock.Mock()</Code> is a spy that accepts anything. Calling it returns another Mock, any
          attribute you name is another Mock, and every call is recorded: <Code>m.call_count</Code> is how many,{" "}
          <Code>m.call_args</Code> the arguments of the last, and <Code>m.assert_called_once_with(&quot;hi&quot;)</Code>{" "}
          fails unless there was exactly one call, with exactly those arguments. <Code>return_value</Code> says what a
          call returns. <Code>side_effect</Code> makes a call raise an error, return the items of a list one call at a
          time, or run a function of your own.
        </p>
      </Definition>
      <TryIt id="dl-try-mock">
        <p>
          Run it, then make <Code>flaky</Code> fail twice before it succeeds, and print its <Code>call_args_list</Code>.
          The last line shows why a misspelt method on a Mock never fails: every name is another Mock.
        </p>
      </TryIt>
      <Slot id="dl-mocks" />

      <Principle name="Patch where the name is looked up">
        <p>
          <Code>mock.patch(&quot;module.name&quot;)</Code>, used as a <Code>with</Code> block or as a decorator on a
          test, swaps an attribute of a module for a Mock and puts the original back afterwards. What matters is which
          module the code under test looks the name up in when it runs. <Code>from api import fetch</Code> copies the
          name into the importing module, so a patch of <Code>api.fetch</Code> comes too late: that copy still points at
          the real function. <Code>import api</Code> and then <Code>api.fetch(...)</Code> looks it up in{" "}
          <Code>api</Code> at every call, and there <Code>api.fetch</Code> is the name to patch.
        </p>
      </Principle>
      <Interactive name="Where the patch goes">
        <p className="text-body text-ink-secondary">
          Choose how report.py imports fetch, and which name the test patches. The real fetch raises an error, so the
          output shows at once whether report called the mock or the real thing.
        </p>
        <PatchTarget />
      </Interactive>
      <p>
        With <Code>from api import fetch</Code> only <Code>report.fetch</Code> works; with <Code>import api</Code>,{" "}
        <Code>api.fetch</Code> works and so does <Code>report.api.fetch</Code>, which is the same module reached another
        way. A patch on a name that is not there raises <Code>AttributeError</Code> rather than quietly doing nothing.
      </p>
      <Principle name="monkeypatch">
        <p>
          pytest&rsquo;s <Code>monkeypatch</Code> fixture does the same job with plain values: a test that names it can
          call <Code>monkeypatch.setattr(report, &quot;fetch&quot;, lambda city: 31)</Code>,{" "}
          <Code>monkeypatch.setenv(&quot;API_KEY&quot;, &quot;test&quot;)</Code> or{" "}
          <Code>monkeypatch.delenv(&quot;HOME&quot;)</Code>, and every change is undone when the test ends, pass or
          fail.
        </p>
      </Principle>
      <Gap>
        <p>
          A Mock accepts any name, so a test that calls <Code>client.sned(...)</Code> by mistake still passes.{" "}
          <Code>mock.Mock(spec=Client)</Code> refuses attributes the real class lacks, and{" "}
          <Code>mock.create_autospec(Client)</Code> checks each call&rsquo;s arguments against the real signature too.
          And a test that asserts every call your own function makes breaks at every tidy-up, though nothing a user sees
          has changed. Mock the edges, the network, the clock, randomness and the file system, and test the rest by what
          it returns.
        </p>
      </Gap>
      <Picture>
        <p>
          A stub is an actor reading the same line whatever is said to it. A fake is an understudy who can play the
          whole part, a little simply. A mock is an actor who also keeps a diary of every line said to it, so the test
          can read the diary afterwards.
        </p>
      </Picture>
      <Check>
        <p>
          <Code>shop.py</Code> starts <Code>from bank import debit</Code> and its function <Code>buy</Code> calls{" "}
          <Code>debit(total)</Code>. A test patches <Code>&quot;bank.debit&quot;</Code>. Does <Code>buy</Code> still
          debit a real account, and what should the test patch instead?
        </p>
        <Answer>
          <p>
            It does: <Code>buy</Code> looks <Code>debit</Code> up in <Code>shop</Code>, where the import put a copy that
            still points at the real function. Patch <Code>&quot;shop.debit&quot;</Code>.
          </p>
        </Answer>
      </Check>
      <Slot id="dl-patch" />

      <Next>
        <NextLesson id="test-properties">
          Property-based testing: instead of choosing each test&rsquo;s input by hand, state a fact that must hold for
          every input, and let a library generate hundreds of inputs and shrink any that fails to the simplest.
        </NextLesson>
        <p>
          <strong className="font-medium">Tests at a lab.</strong> A training codebase keeps fast unit tests for its
          layers and losses, integration tests that run a few real steps on a tiny model, and end-to-end runs before a
          large job starts, because a crash after ten hours on a thousand GPUs is the most expensive test there is.
        </p>
      </Next>
    </>
  );
}

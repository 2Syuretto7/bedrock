import { Answer, Check, Definition, Example, Gap, Interactive, Next, Principle } from "@/components/lesson/blocks";
import { NextLesson } from "@/components/lesson/next-lesson";
import { Code, CodeBlock } from "@/components/lesson/code-block";
import { TryIt } from "@/components/lesson/code-question";
import { Slot } from "@/components/lesson/slot";
import { CartTests } from "@/components/viz/lazy";

/** Testing with pytest, lesson 4: fixtures, and pytest's own tmp_path and capsys. */
export default function Body() {
  return (
    <>
      <p>
        Most tests need something to work on before they can check anything: a list, a dictionary of settings, a file.
        Building it inside every test repeats the same lines. Building it once at the top of the file is worse, as
        Tracing and debugging showed of shared state: there is then one of it for every test, and what one test changes,
        the next one sees. pytest&rsquo;s answer is the fixture.
      </p>

      <h2 className="text-h4">Fixtures</h2>
      <Definition term="Fixture">
        <p>
          A function marked with <Code>@pytest.fixture</Code> on the line above it. A test that has a parameter of the
          same name gets what the fixture returns: pytest sees the name, calls the fixture, and passes the result in. It
          calls the fixture again for every test that names it, so each test gets a fresh one, made for it alone. A
          fixture can name other fixtures as its own parameters, and pytest makes those first. Within one test, each
          fixture is made once: if the test and a fixture it uses both name <Code>base</Code>, they get the same object.
        </p>
      </Definition>
      <Example name="A fresh dictionary for each test">
        <CodeBlock label="test_scores.py">{`import pytest


@pytest.fixture
def scores():
    return {"ada": 9, "alan": 7}


def test_remove(scores):
    del scores["ada"]
    assert len(scores) == 1


def test_count(scores):
    assert len(scores) == 2`}</CodeBlock>
        <p>
          Both pass, in either order. <Code>test_remove</Code> deletes from its own dictionary, and{" "}
          <Code>test_count</Code> gets a new one, with both names in it.
        </p>
      </Example>
      <Interactive name="One cart or a fresh one">
        <p className="text-body text-ink-secondary">
          Three tests of a shopping cart. Make the cart once at the top of the file, then try the three orders of the
          tests and watch what each test starts with. Then make it with a fixture instead.
        </p>
        <CartTests />
      </Interactive>
      <Gap>
        <p>
          Tests that share state pass or fail with their order: a test that passes on its own fails in the full run, or
          the other way round, and the report points at the wrong test. If a test changes something, it should change
          its own copy. Give it one with a fixture.
        </p>
      </Gap>
      <Slot id="fx-fresh" />

      <h2 className="text-h4">Tidying up, and errors in fixtures</h2>
      <Definition term="yield in a fixture">
        <p>
          A fixture that writes <Code>yield</Code> where it would <Code>return</Code> does its setting up before the{" "}
          <Code>yield</Code>, gives the test the value after it, and runs the rest once the test is over, whether the
          test passed or failed. That is where it undoes what it did, as a <Code>finally</Code> block would.
        </p>
      </Definition>
      <CodeBlock label="test_prices.py">{`import pytest

settings = {"currency": "INR"}


def price_text(amount):
    return f"{amount} {settings['currency']}"


@pytest.fixture
def dollars():
    settings["currency"] = "USD"
    yield
    settings["currency"] = "INR"


def test_in_dollars(dollars):
    assert price_text(5) == "5 USD"


def test_default():
    assert price_text(5) == "5 INR"`}</CodeBlock>
      <p>
        Both pass. The fixture changes the shared settings for <Code>test_in_dollars</Code> and puts them back after, so{" "}
        <Code>test_default</Code> sees the currency it should.
      </p>
      <Principle name="An error is not a failure">
        <p>
          If a fixture raises, the test that asked for it never runs. pytest does not count that as a failure: it prints{" "}
          <Code>E</Code> in the progress line where a dot or an F would be, reports it under ERRORS as an error at
          setup, and counts it in the summary as <Code>1 error</Code>. So does a parameter that names no fixture at all.
          An F means the code under test gave a wrong answer; an E means the test could not even start.
        </p>
      </Principle>
      <Slot id="fx-errors" />

      <h2 className="text-h4">Two fixtures pytest brings</h2>
      <Definition term="tmp_path">
        <p>
          An empty folder, made for each test that names it and for no other.{" "}
          <Code>tmp_path / &quot;notes.txt&quot;</Code> is the path of a file inside it, which <Code>open</Code> takes
          as it takes a file name. A test can write and read files there without touching any real file, and no test
          sees another&rsquo;s.
        </p>
      </Definition>
      <CodeBlock label="test_names.py">{`def save_names(path, names):
    with open(path, "w") as f:
        for name in names:
            f.write(name + "\\n")


def load_names(path):
    with open(path) as f:
        return [line.strip() for line in f]


def test_round_trip(tmp_path):
    path = tmp_path / "names.txt"
    save_names(path, ["ada", "alan"])
    assert load_names(path) == ["ada", "alan"]`}</CodeBlock>
      <Slot id="fx-tmp" />
      <TryIt id="fx-try-log">
        <p>
          Run it: <Code>test_two_messages</Code> fails. Read its E lines to see what the file held, then fix{" "}
          <Code>log</Code> so each message is added at the end of the file and both tests pass.
        </p>
      </TryIt>
      <Definition term="capsys">
        <p>
          Catches what the code prints while the test runs. <Code>capsys.readouterr().out</Code> is everything printed
          since the test began, as one string, each line ending in <Code>\n</Code>; reading it empties it, so a second
          call gives only what was printed after the first. Without capsys, pytest still catches the printing: it shows
          it only for a test that fails, under <Code>Captured stdout call</Code>.
        </p>
      </Definition>
      <Example name="Testing what a function prints">
        <CodeBlock label="test_greet.py">{`def greet(name):
    print(f"Hello, {name}!")


def test_greet(capsys):
    greet("Ada")
    greet("Alan")
    assert capsys.readouterr().out == "Hello, Ada!\\nHello, Alan!\\n"`}</CodeBlock>
        <p>
          <Code>greet</Code> returns <Code>None</Code>, so an assert on what it returns would test nothing it does. What
          it does is print, and capsys is how a test reads that.
        </p>
      </Example>
      <Slot id="fx-capsys" />
      <Check>
        <p>
          One test writes a file called <Code>notes.txt</Code> into its <Code>tmp_path</Code>. A second test also names{" "}
          <Code>tmp_path</Code>, and its first line is <Code>{`(tmp_path / "notes.txt").read_text()`}</Code>. What
          happens when the second test runs?
        </p>
        <Answer>
          <p>
            It fails with <Code>FileNotFoundError</Code>. Each test gets a new, empty folder of its own, so the first
            test&rsquo;s file is in a different folder, and the second test&rsquo;s holds nothing yet.
          </p>
        </Answer>
      </Check>
      <Slot id="fx-write" />

      <Next>
        <NextLesson id="py-tdd">
          With fixtures for what a test starts with and parametrize for its cases, a test can be written before the code
          it tests, and the code then written, a step at a time, to pass it.
        </NextLesson>
        <p>
          <strong className="font-medium">Planted bugs.</strong> How good are a file&rsquo;s tests? Plant a bug in the
          code and see whether any test fails. The same lesson turns that into a habit.
        </p>
      </Next>
    </>
  );
}

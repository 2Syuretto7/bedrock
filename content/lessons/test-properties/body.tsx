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
import { ShrinkSteps } from "@/components/viz/lazy";

/** Testing, profiling and debugging, lesson 2: properties, then Hypothesis and shrinking. */
export default function Body() {
  return (
    <>
      <p>
        A parametrized test checks the cases someone thought of. The bugs that reach users are usually in the cases
        nobody thought of: the empty list, the run of ten identical letters, the float that is not a number. This lesson
        turns tests round. Instead of an input and its expected output, write a fact that must hold for every input, and
        let a program choose the inputs.
      </p>

      <h2 className="text-h4">Facts for every input</h2>
      <Definition term="Property">
        <p>
          A statement about a function that is true for every valid input, checked on many inputs rather than a few.
          Where an example-based test says <Code>sort([3, 1, 2]) == [1, 2, 3]</Code>, a property says that for every
          list, the output is in order and holds the same items.
        </p>
      </Definition>
      <Principle name="Kinds of property">
        <p>
          A <em>round trip</em>: undoing gives back what went in, as <Code>json.loads(json.dumps(x)) == x</Code> or{" "}
          <Code>decode(encode(x)) == x</Code>. An <em>invariant</em>: something the output always keeps, such as its
          length, its items or its total. <em>Idempotence</em>: doing it twice is the same as once, as{" "}
          <Code>normalise(normalise(s)) == normalise(s)</Code>. An <em>oracle</em>: a slow, obviously right version the
          fast one must agree with, as a fast median against <Code>sorted(xs)[len(xs) // 2]</Code>. A{" "}
          <em>metamorphic relation</em>: how two runs must relate, as <Code>total(shuffled(xs)) == total(xs)</Code>,
          which needs no right answer at all. To tell the last two apart, count the runs of the function under test: an
          invariant runs it once and compares its output with its input; a metamorphic relation runs it on two related
          inputs and compares the results.
        </p>
      </Principle>
      <Principle name="One property is rarely enough">
        <p>
          A function that returns <Code>[]</Code> for every list passes &ldquo;the output is in order&rdquo;. A function
          that returns its input unchanged passes &ldquo;the output holds the same items&rdquo;. Only the two together
          pin a sort down. For each property, ask what wrong function would pass it, and add a property that catches
          that one.
        </p>
      </Principle>
      <Check>
        <p>
          <Code>top(xs, k)</Code> should return the k largest items of a list, largest first. Name a wrong{" "}
          <Code>top</Code> that passes the property <Code>len(top(xs, k)) == min(k, len(xs))</Code>, and a second
          property that catches it.
        </p>
        <Answer>
          <p>
            <Code>return xs[:k]</Code> has the right length but takes the first k, not the largest. The property that no
            item left out is larger than every item kept, <Code>max(rest) &lt;= min(kept)</Code>, catches it.
          </p>
        </Answer>
      </Check>
      <Slot id="pr-kinds" />

      <Principle name="Checking a property by hand">
        <p>
          A loop over random inputs is a property test: make an input, run the function, assert the property, and put
          the input in the assert&rsquo;s message, so a failure says which input broke it. Give the loop its own{" "}
          <Code>random.Random(seed)</Code>, a generator passed in rather than the shared one, so a failure comes back on
          the next run, exactly as before.
        </p>
      </Principle>
      <TryIt id="pr-try-random">
        <p>
          Run it: three properties of <Code>dedupe</Code> on 500 random lists. Then break <Code>dedupe</Code>, say by
          returning <Code>list(set(items))</Code>, and see which property notices. Is the order checked at all?
        </p>
      </TryIt>
      <Slot id="pr-random" />

      <h2 className="text-h4">Hypothesis</h2>
      <Definition term="Hypothesis">
        <p>
          A Python library that generates the inputs for you. <Code>@given</Code> above a test names a <em>strategy</em>{" "}
          for each argument, and Hypothesis calls the test with a hundred examples by default, more with{" "}
          <Code>@settings(max_examples=1000)</Code>. It is installed with pip, and runs under pytest like any other
          test.
        </p>
      </Definition>
      <Example name="A round trip, tested">
        <CodeBlock label="test_codec.py">{`from hypothesis import example, given, strategies as st

from codec import decode, encode


@given(st.text(alphabet="abc"))
@example("")
def test_round_trip(text):
    assert decode(encode(text)) == text


@given(st.lists(st.integers(min_value=0, max_value=99)))
def test_sort_keeps_items(xs):
    out = my_sort(xs)
    assert sorted(out) == sorted(xs)
    assert all(a <= b for a, b in zip(out, out[1:]))`}</CodeBlock>
        <p>
          <Code>st.integers()</Code>, <Code>st.floats()</Code>, <Code>st.text()</Code>, <Code>st.lists(...)</Code>,{" "}
          <Code>st.tuples(...)</Code> and <Code>st.sampled_from([...])</Code> build inputs, with bounds such as{" "}
          <Code>min_value</Code>. <Code>@example(&quot;&quot;)</Code> makes sure one input is always tried. Inside a
          test, <Code>assume(b != 0)</Code> throws the current input away without failing.
        </p>
      </Example>
      <Gap>
        <p>
          <Code>st.floats()</Code> includes infinity and <Code>nan</Code>, the float that is not equal even to itself,
          so <Code>x == x</Code> fails on it. That is usually a real question about your code, not noise: decide what it
          should do with <Code>nan</Code>, or say <Code>st.floats(allow_nan=False)</Code>.
        </p>
      </Gap>
      <Slot id="hy-given" />

      <Definition term="Shrinking">
        <p>
          When a generated input fails, Hypothesis does not report it as it is: it tries smaller and simpler inputs, a
          list with an item deleted, a number moved towards zero, a text with fewer or plainer letters, and keeps each
          change that still fails, until no change does. The input it reports is the simplest that fails, which usually
          shows the bug at a glance. It also saves the failure, and tries it first on the next run.
        </p>
      </Definition>
      <Interactive name="Shrinking a failing text">
        <p className="text-body text-ink-secondary">
          This codec writes each run of a letter as its count and the letter, and its decoder reads one digit of count.
          Choose a failing text a test found, then step through the shrinker&rsquo;s rounds: each tries smaller texts
          until one still fails, and keeps it.
        </p>
        <ShrinkSteps />
      </Interactive>
      <p>
        Every start shrinks to ten of one letter, and the shrinker ends on ten a&rsquo;s, the plainest letter. That says
        the whole bug: a run of ten writes the count 10, two digits, and the decoder reads only one. The letters around
        the run were noise, and so was how much longer than ten it was.
      </p>
      <Picture>
        <p>
          The generator throws a hundred darts at the space of inputs. Shrinking walks from the one that hit towards the
          centre, the empty and the zero, stopping just before the bug would be missed.
        </p>
      </Picture>
      <Check>
        <p>
          A property of <Code>f(n)</Code> fails for every whole number from 700 upwards, and Hypothesis first meets the
          failure at <Code>n = 31415</Code>, with <Code>st.integers(min_value=0)</Code>. Why is 31415 never the number
          it reports?
        </p>
        <Answer>
          <p>
            Shrinking moves the number towards zero while the test still fails, so it reports 700, the smallest that
            fails. 31415 is only where the search first landed.
          </p>
        </Answer>
      </Check>
      <Slot id="hy-shrink" />

      <Next>
        <NextLesson id="test-coverage">
          Coverage, mutants and fuzzing: measuring which lines and branches the tests ran, planting bugs to see which
          the tests catch, and fuzzers that use coverage to steer random inputs towards crashes.
        </NextLesson>
        <p>
          <strong className="font-medium">Testing numerical code.</strong> A fast attention kernel at a lab is checked
          against a slow, plain version on random shapes and values, within a tolerance: an oracle property. Shrinking
          then turns a failing tensor of millions of numbers into the few that show the bug.
        </p>
      </Next>
    </>
  );
}

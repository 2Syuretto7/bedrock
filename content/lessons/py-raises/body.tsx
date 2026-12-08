import { Answer, Check, Definition, Example, Gap, Interactive, Next } from "@/components/lesson/blocks";
import { Code, CodeBlock } from "@/components/lesson/code-block";
import { TryIt } from "@/components/lesson/code-question";
import { Slot } from "@/components/lesson/slot";
import { ApproxBand } from "@/components/viz/lazy";

/** Testing with pytest, lesson 2: pytest.raises for errors, and pytest.approx for floats. */
export default function Body() {
  return (
    <>
      <p>
        An assert compares what code gives with what it should give. Two kinds of answer slip past that. A function that
        refuses bad input gives nothing back at all: it raises an error, and a test must check that it does. And a float
        is rarely exactly what it should be on paper, so <Code>==</Code> fails a sum that is right. pytest has a tool
        for each.
      </p>

      <h2 className="text-h4">Testing that code raises</h2>
      <p>
        Files and errors had you write functions that raise <Code>ValueError</Code> on input they cannot use. That
        refusal is part of what the function promises, as much as its answers are, so it needs tests too.
      </p>
      <Definition term="pytest.raises">
        <p>
          <Code>with pytest.raises(ValueError):</Code> followed by an indented call passes only if the code inside the
          block raises <Code>ValueError</Code>, or a kind of it, such as <Code>KeyError</Code> under{" "}
          <Code>LookupError</Code> or <Code>ZeroDivisionError</Code> under <Code>ArithmeticError</Code>. If nothing is
          raised, the test fails with <Code>DID NOT RAISE</Code>. If a different error is raised, it is not caught: it
          fails the test as any error would.
        </p>
        <p>
          <Code>match=</Code> also checks the message. It is a regular expression, searched for anywhere in the message,
          so <Code>match=&quot;positive&quot;</Code> passes for <Code>amount must be positive</Code>. Case counts, and
          so do the few characters with special meanings, such as <Code>.</Code> and <Code>(</Code>, and <Code>^</Code>{" "}
          at the start, which ties the match to the start of the message; plain words are safe. Write{" "}
          <Code>as excinfo</Code> after <Code>pytest.raises(...)</Code> to keep the error: <Code>excinfo.value</Code> is
          the error itself and <Code>excinfo.type</Code> its class. The text of most errors is their message, but{" "}
          <Code>str()</Code> of a <Code>KeyError</Code> is the missing key in quotes.
        </p>
      </Definition>
      <Example name="A function and its refusals">
        <CodeBlock label="test_withdraw.py">{`import pytest


def withdraw(balance, amount):
    if amount <= 0:
        raise ValueError("amount must be positive")
    if amount > balance:
        raise ValueError("not enough money")
    return balance - amount


def test_plain():
    assert withdraw(500, 200) == 300


def test_negative():
    with pytest.raises(ValueError, match="positive"):
        withdraw(500, -50)


def test_overdrawn():
    with pytest.raises(ValueError) as excinfo:
        withdraw(100, 150)
    assert str(excinfo.value) == "not enough money"`}</CodeBlock>
        <p>
          All three pass. Each refusal has a test of its own, and the match, or the check on <Code>excinfo.value</Code>,
          makes sure the right refusal happened: a <Code>ValueError</Code> for the wrong reason would not do.
        </p>
      </Example>
      <Slot id="pr-raises" />
      <Gap>
        <p>
          Put only the call that should raise inside the block. A line after it never runs, as the error leaves the
          block at once, so an assert there checks nothing. And name the error you mean:{" "}
          <Code>pytest.raises(Exception)</Code> passes for any error at all, a <Code>NameError</Code> from a typo in the
          test included.
        </p>
      </Gap>
      <TryIt id="pr-try-age">
        <p>
          Run it: one test fails with <Code>DID NOT RAISE</Code>. Make <Code>parse_age</Code> refuse a negative age with
          a <Code>ValueError</Code> whose message says the age is negative, so all three tests pass.
        </p>
      </TryIt>
      <Check>
        <p>
          A test holds <Code>with pytest.raises(KeyError):</Code> and inside it <Code>{`{"a": 1}["a"]`}</Code>. Does it
          pass?
        </p>
        <Answer>
          <p>No. The key is there, so the lookup gives 1 and nothing is raised: the test fails with DID NOT RAISE.</p>
        </Answer>
      </Check>
      <Slot id="pr-match" />

      <h2 className="text-h4">Testing floats</h2>
      <p>
        <Code>0.1 + 0.2</Code> is <Code>0.30000000000000004</Code>, as neither number has an exact binary form, so{" "}
        <Code>assert 0.1 + 0.2 == 0.3</Code> fails though the sum is right. Values and types compared floats with{" "}
        <Code>math.isclose</Code>. In a test, pytest&rsquo;s way is to wrap the expected value.
      </p>
      <Definition term="pytest.approx">
        <p>
          <Code>actual == pytest.approx(expected)</Code> is True when the two are within a tolerance of each other. By
          default the tolerance is a millionth of the expected value, or <Code>1e-12</Code> if that is larger.{" "}
          <Code>rel=0.01</Code> makes it a hundredth of the expected value; <Code>abs=0.001</Code> makes it at least
          0.001, and given on its own, without <Code>rel</Code>, it is the whole tolerance. A list or a dictionary of
          floats is compared item by item.
        </p>
      </Definition>
      <CodeBlock label="test_floats.py">{`import pytest


def test_sum():
    assert 0.1 + 0.2 == pytest.approx(0.3)


def test_pair():
    assert [0.1 + 0.2, 0.2 + 0.4] == pytest.approx([0.3, 0.6])


def test_within_a_percent():
    assert 101 == pytest.approx(100, rel=0.01)`}</CodeBlock>
      <p>
        All three pass. When one fails, pytest writes the approx as the value and its tolerance, so the report says how
        close was close enough: <Code>assert 2.5 == 2.4 ± 2.4e-06</Code>.
      </p>
      <Interactive name="pytest.approx">
        <p className="text-body text-ink-secondary">
          Choose the expected value and the tolerances, then move the actual value further off. Watch the tolerance
          pytest writes, and when the assert stops passing; try an expected value of 0.0.
        </p>
        <ApproxBand />
      </Interactive>
      <Gap>
        <p>
          Near zero the default is almost no tolerance: a millionth of 0 is 0, so only <Code>1e-12</Code> is left, and{" "}
          <Code>1e-9 == pytest.approx(0.0)</Code> is False. When the expected value is 0, or close to it, give{" "}
          <Code>abs=</Code>.
        </p>
      </Gap>
      <Slot id="pr-approx" />
      <Check>
        <p>
          What is the smallest <Code>abs=</Code> for which <Code>0.75 == pytest.approx(1.0, abs=...)</Code> holds, and
          would the default tolerance have done?
        </p>
        <Answer>
          <p>
            0.25, as the two are exactly 0.25 apart and the tolerance may equal the gap. The default would not have
            done: a millionth of 1.0 is 0.000001.
          </p>
        </Answer>
      </Check>
      <Slot id="pr-tolerance" />

      <h2 className="text-h4">Write it</h2>
      <p>
        In these questions, as before, your tests must pass on the right function and catch each wrong one. A test of a
        refusal needs the call that should raise inside <Code>pytest.raises</Code>; a test of a float answer needs{" "}
        <Code>pytest.approx</Code>.
      </p>
      <Slot id="pr-write" />

      <Next>
        <p>
          <strong className="font-medium">Many cases, one test.</strong> Next, <Code>@pytest.mark.parametrize</Code>,
          which runs one test on a whole table of inputs, and how to choose the inputs a bug will get wrong.
        </p>
        <p>
          <strong className="font-medium">Arrangements.</strong> Next in maths, how many orders a set of things can be
          put in, and how many ways to pick some of them in order.
        </p>
        <p>
          <strong className="font-medium">Tolerances in machine learning.</strong> A loss, a gradient or a model&rsquo;s
          output never comes out exactly the same on two machines, or on one GPU and another, so their tests compare
          within a tolerance; <Code>torch.testing.assert_close</Code> is pytest.approx for tensors.
        </p>
      </Next>
    </>
  );
}

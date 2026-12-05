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
import { Code, CodeBlock } from "@/components/lesson/code-block";
import { TryIt } from "@/components/lesson/code-question";
import { Slot } from "@/components/lesson/slot";
import { FrameStepper } from "@/components/viz/frame-stepper";

/** Python 4, lesson 3: local and global names, and functions that call functions. */
export default function Body() {
  return (
    <>
      <p>
        When you call <Code>len</Code>, you do not need to know what names it uses inside, and nothing it does inside
        can disturb your variables. Your own functions work the same way. That is what lets a large program be built
        from small functions, each understood on its own.
      </p>

      <h2 className="text-h4">Local names</h2>
      <Definition term="Local name">
        <p>
          A name that a function assigns, its parameters included. Each call makes its own fresh set of local names when
          it starts, and throws them all away when it returns. Code outside the function cannot see them: using one
          there stops the program with <Code>NameError</Code>.
        </p>
      </Definition>
      <Example name="Gone when the call returns">
        <CodeBlock>{`def with_service(bill):
    service = bill // 20
    return bill + service

print(with_service(600))`}</CodeBlock>
        <p>
          The call makes <Code>bill</Code> and <Code>service</Code>, returns 630, and both names vanish. A line{" "}
          <Code>print(service)</Code> after the call would stop with NameError: there is no <Code>service</Code> outside
          the call.
        </p>
      </Example>
      <Picture>
        <p>
          Each call works on a fresh sheet of paper. It writes its names on the sheet, hands back its answer, and the
          sheet goes in the bin. The next call starts on a clean sheet, so nothing carries over from one call to the
          next.
        </p>
      </Picture>
      <Slot id="sc-local" />
      <Definition term="Global name">
        <p>
          A name assigned at the top level of a program, outside every function. Inside a function, Python looks a name
          up in the call&apos;s own local names first and then among the global names, so a function can read a global
          name. It reads the value the name has at the moment of the call.
        </p>
      </Definition>
      <Slot id="sc-global" />
      <Principle name="Assigning makes a name local">
        <p>
          If a function assigns to a name anywhere in its body, that name is local to the function throughout, even when
          a global name is spelt the same. Assigning to it inside changes only the call&apos;s own name; the global one
          is untouched.
        </p>
      </Principle>
      <Interactive name="Watch the frames">
        <p className="text-body text-ink-secondary">
          Step through a program a line at a time. Python keeps a frame of names for the whole program and one more for
          each call in progress; watch frames appear when a call starts and vanish when it returns.
        </p>
        <FrameStepper />
      </Interactive>
      <Slot id="sc-shadow" />
      <Gap>
        <p>
          A function that reads a global name and assigns to it, such as <Code>score = score + 1</Code>, does not work.
          The assignment makes <Code>score</Code> local, so the read on the right looks for a local that has no value
          yet:{" "}
          <Code>
            UnboundLocalError: cannot access local variable &apos;score&apos; where it is not associated with a value
          </Code>
          . Pass the value in as an argument and return the new one instead. (Python has a <Code>global</Code> statement
          to get round this, but programs that use it are harder to follow, so this course does without.)
        </p>
      </Gap>
      <Slot id="sc-unbound" />
      <Check>
        <p>What does this print?</p>
        <CodeBlock>{`level = 1

def raise_level(level):
    level = level + 1
    return level

raise_level(level)
raise_level(level)
print(level)`}</CodeBlock>
        <Answer>
          <p>
            1. Each call works on its own local <Code>level</Code>, which starts as the argument&apos;s value, and the
            returned values are thrown away. The global <Code>level</Code> is never assigned again. To keep the result
            you would write <Code>level = raise_level(level)</Code>.
          </p>
        </Answer>
      </Check>

      <h2 className="text-h4">Functions that call functions</h2>
      <p>
        A function can call any other function that exists when the call runs. Large programs are built this way: each
        function does one job, has a name that says what the job is, and leaves the details to smaller functions.
      </p>
      <Example name="Built from a smaller piece">
        <CodeBlock>{`def is_vowel(ch):
    return ch in "aeiouAEIOU"

def count_vowels(text):
    count = 0
    for ch in text:
        if is_vowel(ch):
            count = count + 1
    return count`}</CodeBlock>
        <p>
          <Code>count_vowels</Code> does not need to know how a vowel is recognised; it asks <Code>is_vowel</Code>. To
          count a y as a vowel too, only <Code>is_vowel</Code> changes.
        </p>
      </Example>
      <Slot id="co-calls" />
      <Principle name="A call waits for the calls it makes">
        <p>
          When one function calls another, it pauses at that line. The inner call runs to its return, with frames of its
          own, and then the outer function carries on from where it paused, with the value it was handed.
        </p>
      </Principle>
      <Slot id="co-build" />
      <TryIt id="sc-try-vowels">
        <p>
          Run it. Then add a function <Code>count_spaces(text)</Code> that counts the spaces in a text with a helper{" "}
          <Code>is_space(ch)</Code> of its own, and print the vowels and the spaces of the same text.
        </p>
      </TryIt>
      <Check>
        <p>
          In <Code>count_vowels</Code>, how many calls of <Code>is_vowel</Code> does{" "}
          <Code>count_vowels(&quot;tea time&quot;)</Code> make?
        </p>
        <Answer>
          <p>
            8, one for each character, the space included. It returns 4: e, a, i and e. Calls are cheap to write, but
            they are made every pass of the loop.
          </p>
        </Answer>
      </Check>

      <h2 className="text-h4">Write it</h2>
      <Slot id="sc-write" />

      <Next>
        <p>
          <strong className="font-medium">Defaults and keywords.</strong> Next in Python: parameters with a value
          already set, and arguments given by name, so that calls say what they mean.
        </p>
        <p>
          <strong className="font-medium">Quadratic graphs.</strong> Next in maths, the curves of functions with an x²,
          where they cross the axis, and their lowest point.
        </p>
        <p>
          <strong className="font-medium">Functions that call themselves.</strong> At the end of this module, a function
          calls itself on a smaller case, and the frames you watched here pile up and come back down.
        </p>
      </Next>
    </>
  );
}

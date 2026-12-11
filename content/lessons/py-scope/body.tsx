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
import { ArgumentMatcher, FrameStepper } from "@/components/viz/lazy";

/** Functions, lesson 3: local and global names, functions that call functions, default values and keyword arguments. */
export default function Body() {
  return (
    <>
      <p>
        When you call <Code>len</Code>, you do not need to know what names it uses inside, and nothing it does inside
        can disturb your variables. Your own functions work the same way. That is what lets a large program be built
        from small functions, each understood on its own. Then the calls themselves: a parameter can carry a value of
        its own for calls that leave it out, and a call can name the parameter each value is for.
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

      <h2 className="text-h4">Default values</h2>
      <p>
        <Code>round(2.5)</Code> and <Code>round(3.14159, 2)</Code> call the same function with one argument and with
        two. <Code>print(&quot;a&quot;, &quot;b&quot;, sep=&quot;-&quot;)</Code> names one of its arguments. Both are
        things your own functions can do, and both make calls shorter and clearer.
      </p>
      <Definition term="Default value">
        <p>
          A value given to a parameter in the def line, as in <Code>def tip(bill, percent=10):</Code>. A call may leave
          that argument out, and the parameter then takes its default. A call that gives the argument overrides the
          default for that call only.
        </p>
      </Definition>
      <Example name="The usual case, and the other one">
        <CodeBlock>{`def tip(bill, percent=10):
    return bill * percent // 100

print(tip(800))
print(tip(800, 15))`}</CodeBlock>
        <p>
          The first call leaves <Code>percent</Code> out, so it is 10 and the tip is 80. The second gives 15, so the tip
          is 120. Most calls want the usual tip, and only the unusual ones need to say so.
        </p>
      </Example>
      <Slot id="ar-default" />
      <Principle name="Parameters with defaults come last">
        <p>
          Every parameter without a default must come before every parameter with one, since a call fills parameters
          from the left. Writing them the other way round is a SyntaxError before anything runs:{" "}
          <Code>parameter without a default follows parameter with a default</Code>.
        </p>
      </Principle>
      <Gap>
        <p>
          A default is worked out once, when the def line runs, not at each call. A default written as a global name
          keeps the value that name had when the function was defined, even if the name changes later.
        </p>
      </Gap>
      <Slot id="ar-default-use" />

      <h2 className="text-h4">Keyword arguments</h2>
      <Definition term="Keyword argument">
        <p>
          An argument written as <Code>name=value</Code> in a call. It goes to the parameter with that name, wherever
          that parameter stands in the def line, so keyword arguments may come in any order. Arguments without names are
          positional.
        </p>
      </Definition>
      <Example name="Saying which is which">
        <CodeBlock>{`tip(percent=15, bill=800)
print("2026", "12", "31", sep="/")`}</CodeBlock>
        <p>
          The first call gives the same values as <Code>tip(800, 15)</Code>, in a different order. The second prints{" "}
          <Code>2026/12/31</Code>: <Code>sep</Code> is a parameter of print with the default <Code>&quot; &quot;</Code>,
          and <Code>end</Code>, with the default of a new line, is another.
        </p>
      </Example>
      <Principle name="How Python matches a call">
        <p>
          First, positional arguments fill parameters from the left. Next, each keyword argument fills the parameter it
          names. Last, every parameter still empty takes its default. A parameter left with no value, or given two, is
          an error, and so is a name the function does not have.
        </p>
      </Principle>
      <Interactive name="Match the arguments">
        <p className="text-body text-ink-secondary">
          Choose a call of <Code>fare</Code>. The readout shows where each parameter&apos;s value came from, by
          position, by keyword or from its default, and what the call returns, or the error Python stops with.
        </p>
        <ArgumentMatcher />
      </Interactive>
      <Slot id="ar-keyword" />
      <p>
        Keywords shine when a function has several defaults and a call wants to change only a later one. Positionally,
        it would have to repeat every default before it; with a keyword it skips straight to the one it means.
      </p>
      <Slot id="ar-mixed" />
      <Gap>
        <p>
          Once a call names an argument, every argument after it must be named too: a positional argument after a
          keyword is a SyntaxError. A keyword for a parameter already filled by position gives{" "}
          <Code>TypeError: … got multiple values for argument</Code>, and a name the function does not have gives{" "}
          <Code>TypeError: … got an unexpected keyword argument</Code>.
        </p>
      </Gap>
      <Slot id="ar-errors" />
      <TryIt id="ar-try-receipt">
        <p>
          Run it. Then add a line for three cups of chai at Rs 15, giving the quantity by keyword, and make the total
          line print with <Code>end</Code> set so that a full stop follows it.
        </p>
      </TryIt>
      <Check>
        <p>What do the three calls at the end return?</p>
        <CodeBlock>{`def stamp(day, month=1, year=2026):
    return f"{day}/{month}/{year}"

stamp(5)
stamp(5, year=2027)
stamp(month=8, day=15)`}</CodeBlock>
        <Answer>
          <p>
            <Code>5/1/2026</Code>, <Code>5/1/2027</Code> and <Code>15/8/2026</Code>. In the second call the keyword
            skips over <Code>month</Code>, which keeps its default, and in the third the keywords may come in any order.
          </p>
        </Answer>
      </Check>

      <h2 className="text-h4">Write it</h2>
      <Slot id="sc-write" />
      <Slot id="ar-write" />

      <Next>
        <NextLesson id="py-recursion">
          The last lesson of the module: a function solves a problem by calling itself on a smaller one, and the frames
          you watched here pile up and come back down.
        </NextLesson>
        <p>
          <strong className="font-medium">Libraries.</strong> Real libraries lean on defaults and keywords: a plotting
          or training call may take dozens of parameters, almost all left at their defaults, and the few you change
          named by keyword.
        </p>
      </Next>
    </>
  );
}

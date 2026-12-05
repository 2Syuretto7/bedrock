import { Answer, Check, Definition, Example, Gap, Interactive, Next, Principle } from "@/components/lesson/blocks";
import { Code, CodeBlock } from "@/components/lesson/code-block";
import { TryIt } from "@/components/lesson/code-question";
import { Slot } from "@/components/lesson/slot";
import { ArgumentMatcher } from "@/components/viz/argument-matcher";

/** Python 4, lesson 4: default values and keyword arguments. */
export default function Body() {
  return (
    <>
      <p>
        <Code>round(2.5)</Code> and <Code>round(3.14159, 2)</Code> call the same function with one argument and with
        two. <Code>print(&quot;a&quot;, &quot;b&quot;, sep=&quot;-&quot;)</Code> names one of its arguments. Both are
        things your own functions can do, and both make calls shorter and clearer.
      </p>

      <h2 className="text-h4">Default values</h2>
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
      <Slot id="ar-write" />

      <Next>
        <p>
          <strong className="font-medium">Functions that call themselves.</strong> Next in Python, the last lesson of
          the module: recursion, where a function solves a problem by calling itself on a smaller one.
        </p>
        <p>
          <strong className="font-medium">Composite and inverse functions.</strong> Next in maths, one function applied
          after another, and the function that undoes a function.
        </p>
        <p>
          <strong className="font-medium">Libraries.</strong> Real libraries lean on defaults and keywords: a plotting
          or training call may take dozens of parameters, almost all left at their defaults, and the few you change
          named by keyword.
        </p>
      </Next>
    </>
  );
}

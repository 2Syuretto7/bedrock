import { Definition, Example, Gap, Picture, Table } from "@/components/lesson/blocks";
import { Code, CodeBlock } from "@/components/lesson/code-block";
import { CodeQuestion, TryIt } from "@/components/lesson/code-question";
import { Question } from "@/components/lesson/question";

/** Python 2, lesson 5: types, type and isinstance, None, and truthiness. */
export default function Body() {
  return (
    <>
      <p>Last time, you cleaned text with methods. Once more:</p>
      <Question id="ty-recall" hints={["Apply the methods left to right.", "Is in exact about capitals?"]}>
        <p>What does this program print?</p>
      </Question>
      <p>
        This module has been about values: numbers that are exact or nearly so, text you can take apart, and the
        answers True and False. Each kind of value is a <em>type</em>, and the type decides everything a value can do:
        which operators work on it, which methods it carries, how it prints. This last lesson of the module looks at
        types themselves, at the strange value that stands for nothing, and at how Python decides what counts as
        true.
      </p>

      <h2 className="text-h4">Every value has a type</h2>
      <Table
        label="The types so far"
        columns={["Type", "Holds", "Examples"]}
        rows={[
          [<Code key="t">int</Code>, "Exact whole numbers, of any size", <Code key="e">7, -3, 10 ** 20</Code>],
          [<Code key="t">float</Code>, "Numbers with about 16 significant figures", <Code key="e">7.0, 0.1, 1e-5</Code>],
          [<Code key="t">str</Code>, "Text: a sequence of characters", <Code key="e">&quot;7&quot;, &quot;&quot;</Code>],
          [<Code key="t">bool</Code>, "True or False", <Code key="e">True, 3 &gt; 2</Code>],
          [<Code key="t">Fraction</Code>, "Exact fractions", <Code key="e">Fraction(7, 2)</Code>],
          [<Code key="t">NoneType</Code>, "Only None: no value", <Code key="e">None</Code>],
        ]}
      />
      <p>
        The built-in <Code>type</Code> tells you the type of any value. You met it in your first module; now it has
        more to report.
      </p>
      <TryIt id="ty-try-types">
        <p>Run it. Even a function such as print is a value with a type.</p>
      </TryIt>
      <Question id="ty-types" hints={["Quotes make a str whatever is inside.", "What type does a comparison give?"]}>
        <p>What does this program print?</p>
      </Question>
      <Definition term="Dynamic typing">
        <p>
          In Python, types belong to values, not to names. A name can refer to an int now and a str later; the name
          has no type of its own. Languages that work this way are called <em>dynamically typed</em>. Others, such as
          C and TypeScript, fix a type for each name in advance, and you will meet them later.
        </p>
      </Definition>
      <Question id="ty-names" hints={["What does x refer to when each type is asked for?"]}>
        <p>What does this program print?</p>
      </Question>
      <p>
        To check a type, use <Code>isinstance(value, type)</Code>, which gives a bool. It is better than comparing{" "}
        <Code>type(value) == int</Code>, because it also says yes to types that are a kind of the one you ask about.
      </p>
      <Question id="ty-isinstance" hints={["Is 3.0 an int or a float?", "A bool is a kind of int."]}>
        <p>What does this program print?</p>
      </Question>
      <Question id="ty-float-check" hints={["What is 0.1 * 3 exactly, as a float?", "isclose allows a billionth of difference."]}>
        <p>What does this program print?</p>
      </Question>

      <h2 className="text-h4">None</h2>
      <p>
        Sometimes there is no value to give: no best score yet, no match found, no result. Python has one value for
        exactly that.
      </p>
      <Definition term="None">
        <p>
          <Code>None</Code> is a value that means &ldquo;nothing here&rdquo;. It is the only value of its type,{" "}
          <Code>NoneType</Code>, it has almost no methods, and it prints as <Code>None</Code>. A function with no
          result to give, such as <Code>print</Code>, gives back None.
        </p>
      </Definition>
      <Question id="ty-print-none" hints={["What does print show?", "What does print give back?"]}>
        <p>What does this program print?</p>
      </Question>
      <Gap>
        <p>
          Storing the result of <Code>print</Code> is a classic slip. The value shows on the screen, so the program
          looks right, but the variable holds None, and the program breaks later, far from the real mistake. Errors that
          mention <Code>NoneType</Code> nearly always mean a None got where a real value was expected.
        </p>
      </Gap>
      <Question id="ty-none-error" hints={["What is shout after the second line?", "Does None have a lower method?"]}>
        <p>What happens when this runs?</p>
      </Question>
      <p>
        To ask whether something is None, write <Code>x is None</Code>. The word <Code>is</Code> asks whether two names
        refer to the very same object, and since there is only one None, it is the exact question to ask.
      </p>
      <Question id="ty-is-none" hints={["Is no value the same as zero?"]}>
        <p>What does this print?</p>
      </Question>

      <h2 className="text-h4">What counts as true</h2>
      <p>
        Python will treat any value as a bool when it needs one, and <Code>bool(value)</Code> shows the verdict. The rule
        is short.
      </p>
      <Definition term="Truthiness">
        <p>
          Values that are zero or empty count as false: <Code>0</Code>, <Code>0.0</Code>, the empty string{" "}
          <Code>&quot;&quot;</Code>, <Code>None</Code> and <Code>False</Code> itself. Everything else counts as true. A
          value that counts as true is called <em>truthy</em>, and one that counts as false <em>falsy</em>.
        </p>
      </Definition>
      <Question id="ty-truthy" hints={["Only zero and empty values are falsy.", "Is a string holding a space empty?"]}>
        <p>What does this program print?</p>
      </Question>
      <p>
        <Code>and</Code> and <Code>or</Code> use truthiness, and they give back one of their two values, not always a
        bool. <Code>a or b</Code> gives a if a is truthy, and b otherwise. That makes <Code>or</Code> a short way to
        supply a default.
      </p>
      <Example name="A default">
        <CodeBlock>{`city = ""
print(city or "Unknown")      # Unknown
city = "Pune"
print(city or "Unknown")      # Pune`}</CodeBlock>
      </Example>
      <Question id="ty-or-default" hints={["Is the empty string truthy?", "Is 0 truthy?"]}>
        <p>What does this program print?</p>
      </Question>
      <Picture>
        <p>
          The last line is a real bug in waiting. If a count of 0 is a genuine answer, <Code>count or 10</Code>{" "}
          silently replaces it. When 0 or the empty string are possible, ask the precise question, such as{" "}
          <Code>count is None</Code>, instead of relying on truthiness.
        </p>
      </Picture>

      <h2 className="text-h4">Write it</h2>
      <CodeQuestion id="ty-fix-print">
        <p>
          This program crashes on its last line. Read the error, then fix it so <Code>clean</Code> holds the tidy title
          and the program prints it and its length.
        </p>
      </CodeQuestion>
      <CodeQuestion id="ty-write-default">
        <p>
          Set <Code>shown</Code> to the nickname, or to the full name when the nickname is empty, in one line with{" "}
          <Code>or</Code>. Then print <Code>Signed in as Ada Lovelace</Code> from it.
        </p>
      </CodeQuestion>
      <CodeQuestion id="ty-write-convert">
        <p>
          Set <Code>looks_whole</Code> to whether the text is all digits, and <Code>value</Code> to the text as an int.
          Then print <Code>2048 is an int: True</Code>, using <Code>isinstance</Code> for the last word.
        </p>
      </CodeQuestion>

      <h2 className="text-h4">What this opens</h2>
      <p>
        That completes Python 2. You know the values Python works with, how exact each is, how to take text apart and
        clean it, and how Python decides what is true. Python 3 brings conditions and loops: <Code>if</Code> will choose
        between paths using exactly these truth values, and loops will repeat work until a condition fails. Next in
        maths: percentages.
      </p>
    </>
  );
}

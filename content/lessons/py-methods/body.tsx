import { Definition, Example, Gap, Table } from "@/components/lesson/blocks";
import { Code, CodeBlock } from "@/components/lesson/code-block";
import { CodeQuestion, TryIt } from "@/components/lesson/code-question";
import { Question } from "@/components/lesson/question";

/** Python 2, lesson 4: methods, the everyday string methods, and in. */
export default function Body() {
  return (
    <>
      <p>Last time, you took strings apart with indexes and slices. Once more:</p>
      <Question id="me-recall" hints={["s[-4:] is the last four characters.", "Reverse the whole word first, then take three characters."]}>
        <p>What does this program print?</p>
      </Question>
      <p>
        Cleaning up text is a huge part of real work. Names arrive with stray spaces, file names in the wrong case,
        datasets with a mess of punctuation; before a model sees any text, a program has tidied it. Python&apos;s
        strings come with dozens of ready-made tools for exactly this, and they are reached in a new way.
      </p>

      <h2 className="text-h4">Methods</h2>
      <p>
        You have reached inside a module with a dot: <Code>math.sqrt</Code> is the <Code>sqrt</Code> that lives in{" "}
        <Code>math</Code>. A dot after a value reaches the tools that live in the value&apos;s type.
      </p>
      <Definition term="Method">
        <p>
          A <em>method</em> is a function that belongs to a type of value. You call it on a value with a dot, the
          method&apos;s name and brackets: <Code>name.upper()</Code> calls the <Code>upper</Code> method of the string{" "}
          <Code>name</Code>. Anything else the method needs goes in the brackets, as with any function.
        </p>
      </Definition>
      <TryIt id="me-try-methods">
        <p>Run it. Then try title.capitalize() and title.swapcase().</p>
      </TryIt>
      <Question id="me-case" hints={["upper and lower change letters only.", "Does replace change s itself?"]}>
        <p>What does this program print?</p>
      </Question>
      <Gap>
        <p>
          Forgetting the brackets does not call the method. Python treats <Code>name.upper</Code> as the method itself,
          a value like any other, and carries on without an error, which makes this slip easy to miss.
        </p>
      </Gap>
      <Question id="me-brackets" hints={["What makes a function run?", "Without brackets, what is name.upper?"]}>
        <p>What happens when this runs?</p>
      </Question>

      <h2 className="text-h4">A toolbox for text</h2>
      <p>These are the string methods you will use most. Each gives back a new value and leaves the string alone.</p>
      <Table
        label="Everyday string methods"
        columns={["Method", "Gives", "Example", "Result"]}
        rows={[
          [<Code key="m">upper(), lower()</Code>, "All capitals, or all small letters", <Code key="e">&quot;Hi&quot;.upper()</Code>, <Code key="r">&quot;HI&quot;</Code>],
          [<Code key="m">title()</Code>, "Each word with a capital first", <Code key="e">&quot;ada lovelace&quot;.title()</Code>, <Code key="r">&quot;Ada Lovelace&quot;</Code>],
          [<Code key="m">strip()</Code>, "Without spaces and new lines at either end", <Code key="e">&quot; hi \n&quot;.strip()</Code>, <Code key="r">&quot;hi&quot;</Code>],
          [<Code key="m">replace(old, new)</Code>, "Every old swapped for new", <Code key="e">&quot;a-b-c&quot;.replace(&quot;-&quot;, &quot;+&quot;)</Code>, <Code key="r">&quot;a+b+c&quot;</Code>],
          [<Code key="m">count(piece)</Code>, "How many times piece appears", <Code key="e">&quot;banana&quot;.count(&quot;an&quot;)</Code>, <Code key="r">2</Code>],
          [<Code key="m">find(piece)</Code>, "The index where piece first starts, or −1", <Code key="e">&quot;banana&quot;.find(&quot;na&quot;)</Code>, <Code key="r">2</Code>],
          [<Code key="m">startswith(p), endswith(p)</Code>, "Whether it starts or ends with p", <Code key="e">&quot;data.csv&quot;.endswith(&quot;.csv&quot;)</Code>, <Code key="r">True</Code>],
          [<Code key="m">isdigit()</Code>, "Whether every character is a digit", <Code key="e">&quot;42&quot;.isdigit()</Code>, <Code key="r">True</Code>],
        ]}
      />
      <Question id="me-strip" hints={["strip removes whitespace from both ends.", "A new line counts as whitespace."]}>
        <p>What does this print?</p>
      </Question>
      <Question id="me-search" hints={["Indexes count from 0.", "What does find give when the piece is missing?"]}>
        <p>What does this program print?</p>
      </Question>

      <h2 className="text-h4">Methods make new strings</h2>
      <p>
        Strings are immutable, so a method such as <Code>upper</Code> cannot change the string it is called on. It
        builds a new string and gives it back. If nothing keeps that new string, it is simply lost.
      </p>
      <Question id="me-unchanged" hints={["Does the second line change word?", "Which line gives word a new value?"]}>
        <p>What does this program print?</p>
      </Question>
      <p>
        Because each method gives back a string, you can call another method straight on the result. A chain like this
        reads left to right, one step at a time, and is how most text cleaning is written.
      </p>
      <Example name="A chain">
        <CodeBlock>{`raw = "  Hello World  "
raw.strip()                     # "Hello World"
raw.strip().lower()             # "hello world"
raw.strip().lower().replace(" ", "_")   # "hello_world"`}</CodeBlock>
      </Example>
      <Question id="me-chain" hints={["Work left to right.", "strip first, then lower, then replace."]}>
        <p>What does this print?</p>
      </Question>

      <h2 className="text-h4">Is it in there?</h2>
      <p>
        Often you only need to know whether one piece of text appears inside another, not where. For that there is
        an operator, not a method.
      </p>
      <Definition term="in">
        <p>
          <Code>piece in text</Code> is True when piece appears anywhere in text, and <Code>piece not in text</Code> is
          its opposite. Like <Code>==</Code>, it is exact about case: <Code>&quot;A&quot; in &quot;cat&quot;</Code> is
          False.
        </p>
      </Definition>
      <Question id="me-in" hints={["Look for each piece in the address.", "The third line searches the address in capitals."]}>
        <p>What does this program print?</p>
      </Question>
      <p>
        Methods that start with <Code>is</Code> ask a question and give a bool. They make good guards: check that text
        is all digits before you <Code>int</Code> it, and a <Code>ValueError</Code> never happens.
      </p>
      <Question id="me-digits" hints={["Is a point a digit?", "Does an empty string have any digits?"]}>
        <p>What does this print?</p>
      </Question>

      <h2 className="text-h4">Write it</h2>
      <CodeQuestion id="me-write-greet">
        <p>
          Set <Code>clean</Code> to the name without the spaces at its ends and with each word capitalised properly,
          then print <Code>Hello, Ada Lovelace!</Code> from it.
        </p>
      </CodeQuestion>
      <CodeQuestion id="me-write-extension">
        <p>
          Set <Code>extension</Code> to everything after the dot, using <Code>find</Code> and a slice, then print{" "}
          <Code>Extension: safetensors</Code>. Another file name with one dot should work too.
        </p>
      </CodeQuestion>
      <CodeQuestion id="me-write-vowels">
        <p>
          Set <Code>vowels</Code> to the number of vowels (a, e, i, o and u) in the title, counting capitals too, then
          print <Code>Vowels: 10</Code> from it.
        </p>
      </CodeQuestion>

      <h2 className="text-h4">What this opens</h2>
      <p>
        Every type in Python has methods: numbers, lists, dictionaries and files all carry their own, and you will
        meet many more. Reading the methods a type offers is how you learn a new library. Next in maths: ratios, the
        fractions that compare one amount with another.
      </p>
    </>
  );
}

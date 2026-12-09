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
import { NextLesson } from "@/components/lesson/next-lesson";
import { Code, CodeBlock } from "@/components/lesson/code-block";
import { TryIt } from "@/components/lesson/code-question";
import { Slot } from "@/components/lesson/slot";
import { MethodChain } from "@/components/viz/lazy";

/** Values and types, lesson 4: methods, the everyday string methods, and in. */
export default function Body() {
  return (
    <>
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
      <Slot id="me-case" />
      <Gap>
        <p>
          Forgetting the brackets does not call the method. Python treats <Code>name.upper</Code> as the method itself,
          a value like any other, and carries on without an error, which makes this slip easy to miss.
        </p>
      </Gap>
      <Slot id="me-brackets" />

      <h2 className="text-h4">A toolbox for text</h2>
      <p>These are the string methods you will use most. Each gives back a new value and leaves the string alone.</p>
      <Table
        label="Everyday string methods"
        columns={["Method", "Gives", "Example", "Result"]}
        rows={[
          [
            <Code key="m">upper(), lower()</Code>,
            "All capitals, or all small letters",
            <Code key="e">&quot;Hi&quot;.upper()</Code>,
            <Code key="r">&quot;HI&quot;</Code>,
          ],
          [
            <Code key="m">title()</Code>,
            "Each word with a capital first",
            <Code key="e">&quot;ada lovelace&quot;.title()</Code>,
            <Code key="r">&quot;Ada Lovelace&quot;</Code>,
          ],
          [
            <Code key="m">strip()</Code>,
            "Without spaces and new lines at either end",
            <Code key="e">&quot; hi \n&quot;.strip()</Code>,
            <Code key="r">&quot;hi&quot;</Code>,
          ],
          [
            <Code key="m">replace(old, new)</Code>,
            "Every old swapped for new",
            <Code key="e">&quot;a-b-c&quot;.replace(&quot;-&quot;, &quot;+&quot;)</Code>,
            <Code key="r">&quot;a+b+c&quot;</Code>,
          ],
          [
            <Code key="m">count(piece)</Code>,
            "How many times piece appears",
            <Code key="e">&quot;banana&quot;.count(&quot;an&quot;)</Code>,
            <Code key="r">2</Code>,
          ],
          [
            <Code key="m">find(piece)</Code>,
            "The index where piece first starts, or −1",
            <Code key="e">&quot;banana&quot;.find(&quot;na&quot;)</Code>,
            <Code key="r">2</Code>,
          ],
          [
            <Code key="m">startswith(p), endswith(p)</Code>,
            "Whether it starts or ends with p",
            <Code key="e">&quot;data.csv&quot;.endswith(&quot;.csv&quot;)</Code>,
            <Code key="r">True</Code>,
          ],
          [
            <Code key="m">isdigit()</Code>,
            "Whether every character is a digit",
            <Code key="e">&quot;42&quot;.isdigit()</Code>,
            <Code key="r">True</Code>,
          ],
        ]}
      />
      <Check>
        <p>What does this line print?</p>
        <CodeBlock>{`print("hello world".title().replace("World", "Bedrock"))`}</CodeBlock>
        <Answer>
          <p>
            <Code>Hello Bedrock</Code>. <Code>title</Code> gives <Code>Hello World</Code>, with a capital W, so{" "}
            <Code>replace</Code> finds <Code>World</Code> and swaps it. Called on the original, with its small w, the
            same <Code>replace</Code> would have found nothing.
          </p>
        </Answer>
      </Check>
      <Slot id="me-strip" />

      <h2 className="text-h4">Methods make new strings</h2>
      <p>
        Strings are immutable, so a method such as <Code>upper</Code> cannot change the string it is called on.
      </p>
      <Principle name="Methods make new strings">
        <p>
          A string method never changes the string it is called on. It builds a new string and gives it back, and if no
          name keeps that new string, it is simply lost.
        </p>
      </Principle>
      <Slot id="me-unchanged" />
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
      <Interactive name="A chain of methods">
        <p className="text-body text-ink-secondary">
          Build a chain a call at a time. Each call works on the string the last one gave back, and raw itself never
          changes.
        </p>
        <MethodChain />
      </Interactive>
      <Slot id="me-chain" />

      <h2 className="text-h4">Is it in there?</h2>
      <p>
        Often you only need to know whether one piece of text appears inside another, not where. For that there is an
        operator, not a method.
      </p>
      <Definition term="in">
        <p>
          <Code>piece in text</Code> is True when piece appears anywhere in text, and <Code>piece not in text</Code> is
          its opposite. Like <Code>==</Code>, it is exact about case: <Code>&quot;A&quot; in &quot;cat&quot;</Code> is
          False.
        </p>
      </Definition>
      <Check>
        <p>What does this line print?</p>
        <CodeBlock>{`print("ai" in "Training", "T" in "training")`}</CodeBlock>
        <Answer>
          <p>
            <Code>True False</Code>. The letters a and i sit side by side in Tr<em>ai</em>ning, so the first is True.
            The second string has a small t, and <Code>in</Code> is exact about case.
          </p>
        </Answer>
      </Check>
      <Slot id="me-in" />
      <p>
        Methods that start with <Code>is</Code> ask a question and give a bool. They make good guards: check that text
        is all digits before you <Code>int</Code> it, and a <Code>ValueError</Code> never happens.
      </p>
      <Slot id="me-digits" />

      <h2 className="text-h4">Write it</h2>
      <Slot id="me-write-greet" />

      <Next>
        <NextLesson id="py-types">
          The types underneath every value, and the value that stands for nothing at all.
        </NextLesson>
        <p>
          <strong className="font-medium">Methods of every type.</strong> Every type in Python has methods: numbers,
          lists, dictionaries and files all carry their own. Reading the methods a type offers is how you learn a new
          library.
        </p>
      </Next>
    </>
  );
}

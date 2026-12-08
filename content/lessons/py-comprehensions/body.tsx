import { Answer, Check, Definition, Example, Gap, Interactive, Next, Principle } from "@/components/lesson/blocks";
import { Code, CodeBlock } from "@/components/lesson/code-block";
import { TryIt } from "@/components/lesson/code-question";
import { Slot } from "@/components/lesson/slot";
import { ComprehensionBuilder } from "@/components/viz/lazy";

/** Lists, dictionaries and strings, lesson 3: split and join, and list comprehensions. */
export default function Body() {
  return (
    <>
      <p>
        Text arrives as one long string, but most work on it goes word by word: count the words, keep the long ones,
        clean each one up. Two string methods pass between text and a list of words. Then a list comprehension builds a
        new list from an old one in a single line, which is how most Python code changes a list of data into another.
      </p>

      <h2 className="text-h4">From text to a list, and back</h2>
      <Definition term="split">
        <p>
          <Code>text.split()</Code> cuts the text wherever there are spaces, tabs or new lines, and returns the pieces
          between them as a list of strings. A run of spaces counts as one cut, and spaces at the ends are dropped, so
          the list never holds an empty string. <Code>text.split(sep)</Code> cuts at every copy of the string{" "}
          <Code>sep</Code> instead, exactly, so two separators side by side leave an empty string between them.
        </p>
      </Definition>
      <Example name="Words and fields">
        <CodeBlock>{`print("  pens and   paper ".split())
print("2026-12-05".split("-"))
print("x;;y".split(";"))`}</CodeBlock>
        <p>
          This prints <Code>[&apos;pens&apos;, &apos;and&apos;, &apos;paper&apos;]</Code>, then{" "}
          <Code>[&apos;2026&apos;, &apos;12&apos;, &apos;05&apos;]</Code>, then{" "}
          <Code>[&apos;x&apos;, &apos;&apos;, &apos;y&apos;]</Code>. The pieces are always strings, even when they look
          like numbers: <Code>int</Code> turns one into a number.
        </p>
      </Example>
      <Slot id="sj-split" />
      <Definition term="join">
        <p>
          <Code>sep.join(words)</Code> glues the strings of a list into one string, with <Code>sep</Code> between each
          pair and nothing at the ends. The separator comes first, and the list goes in the brackets.
        </p>
      </Definition>
      <Example name="Gluing words">
        <CodeBlock>{`parts = ["red", "amber", "green"]
print(" / ".join(parts))
print("".join(parts))`}</CodeBlock>
        <p>
          This prints <Code>red / amber / green</Code>, then <Code>redambergreen</Code>. Joining with the empty string
          puts nothing between the words.
        </p>
      </Example>
      <Slot id="sj-join" />
      <Gap>
        <p>
          join belongs to the separator, not to the list: <Code>parts.join(&quot; &quot;)</Code> stops with an
          AttributeError, because a list has no method called join. And every item must be a string, so joining a list
          of numbers stops with a TypeError until each is turned into a string with <Code>str</Code>.
        </p>
      </Gap>
      <Check>
        <p>
          What is <Code>len(&quot; / &quot;.join([&quot;a&quot;, &quot;b&quot;, &quot;c&quot;]))</Code>?
        </p>
        <Answer>
          <p>
            9. The join makes <Code>&apos;a / b / c&apos;</Code>: three letters, and two separators of three characters
            each.
          </p>
        </Answer>
      </Check>

      <h2 className="text-h4">A new list in one line</h2>
      <Definition term="List comprehension">
        <p>
          <Code>[expression for x in xs]</Code> is a new list holding the value of the expression for each item{" "}
          <Code>x</Code> of <Code>xs</Code>, in order. It does exactly what a loop that starts with an empty list and
          appends the expression on each pass does, in one line. The old list is not changed.
        </p>
      </Definition>
      <Example name="Squares">
        <CodeBlock>{`squares = [k * k for k in range(1, 6)]
print(squares)`}</CodeBlock>
        <p>
          This prints <Code>[1, 4, 9, 16, 25]</Code>: one item for each value of <Code>k</Code> that the range gives.
        </p>
      </Example>
      <Principle name="A filter">
        <p>
          <Code>[expression for x in xs if test]</Code> keeps only the items for which the test is true. The test
          decides which items are used; the expression at the front decides what each one becomes.
        </p>
      </Principle>
      <Interactive name="Build a comprehension">
        <p className="text-body text-ink-secondary">
          Choose a list, what each item becomes and the test that keeps it. The table shows every item, whether it is
          kept and what it becomes, and the loop under it builds the same new list.
        </p>
        <ComprehensionBuilder />
      </Interactive>
      <Slot id="co-map" />
      <Gap>
        <p>
          A test at the front is not a filter. <Code>[k &gt; 3 for k in ks]</Code> keeps every item and turns each into
          True or False, one for each item. To keep the large items, the test goes after <Code>if</Code>, at the end.
        </p>
      </Gap>
      <Slot id="co-filter" />
      <Example name="Split, change, join">
        <CodeBlock>{`line = "4 8 15 16"
numbers = [int(p) for p in line.split()]
print(sum(numbers))
print(", ".join([p.upper() for p in "ab cd".split()]))`}</CodeBlock>
        <p>
          The first comprehension turns each piece of text into a number, so the sum is 43. The second upper-cases each
          word and the join puts them back together: <Code>AB, CD</Code>.
        </p>
      </Example>
      <TryIt id="co-try-words">
        <p>Run it. Then change the comprehension so it keeps the words of exactly three letters, each in capitals.</p>
      </TryIt>
      <Check>
        <p>
          What is <Code>[w for w in &quot;go to the shop&quot;.split() if &quot;o&quot; in w]</Code>?
        </p>
        <Answer>
          <p>
            <Code>[&apos;go&apos;, &apos;to&apos;, &apos;shop&apos;]</Code>. Only the, which has no o, is left out.
          </p>
        </Answer>
      </Check>

      <h2 className="text-h4">Write it</h2>
      <Slot id="co-write" />

      <Next>
        <p>
          <strong className="font-medium">Dictionaries.</strong> Next in Python, a value looked up by a key instead of a
          position, and the classic use for split: counting how often each word comes.
        </p>
        <p>
          <strong className="font-medium">Exponential growth and decay.</strong> Next in maths, quantities that grow or
          shrink by the same factor at every step, and the graph of <Code>2 ** x</Code>.
        </p>
        <p>
          <strong className="font-medium">Tokens.</strong> A language model never sees text as one string. A tokeniser
          first cuts it into pieces, often smaller than words, and turns each piece into a number, much as a
          comprehension turns each piece of a split into an int.
        </p>
      </Next>
    </>
  );
}

import { Definition, Example, Gap, Picture, Table } from "@/components/lesson/blocks";
import { Code, CodeBlock } from "@/components/lesson/code-block";
import { CodeQuestion, TryIt } from "@/components/lesson/code-question";
import { Question } from "@/components/lesson/question";

const WORD = ["p", "y", "t", "h", "o", "n"];

/** Python 2, lesson 3: indexing, slicing and why strings cannot change. */
export default function Body() {
  return (
    <>
      <p>Last time, you met floats as they really are, and exact fractions. Once more:</p>
      <Question id="ix-recall" hints={["6/8 simplifies to 3/4.", "Is 1000.5 a sum of halves?"]}>
        <p>What does this program print?</p>
      </Question>
      <p>
        So far you have treated a string as one whole: printed it, joined it, measured its length. But a file name has
        an extension at the end, a date has a year at the front, and a model reads text as a row of small pieces.
        This lesson takes strings apart: one character at a time, or a piece at a time.
      </p>

      <h2 className="text-h4">Indexing</h2>
      <p>
        A string is a <em>sequence</em>: its characters sit in order, each at a numbered position called its{" "}
        <em>index</em>. Square brackets after a string pick out the character at an index.
      </p>
      <Table
        label="The indexes of python"
        columns={["Index", "Character", "Index from the back"]}
        rows={WORD.map((c, i) => [
          <Code key="i">{String(i)}</Code>,
          <Code key="c">{c}</Code>,
          <Code key="b">{String(i - WORD.length)}</Code>,
        ])}
      />
      <Definition term="Index">
        <p>
          <Code>s[i]</Code> is the character at index i. Indexes count from 0, so the first character is{" "}
          <Code>s[0]</Code> and the last is <Code>s[len(s) - 1]</Code>. Negative indexes count from the end:{" "}
          <Code>s[-1]</Code> is the last character and <Code>s[-2]</Code> the one before it.
        </p>
      </Definition>
      <TryIt id="ix-try-index">
        <p>Run it, then try word[5] and word[-6].</p>
      </TryIt>
      <Question id="ix-index" hints={["Count from 0: p is at 0.", "Index −1 is the last character."]}>
        <p>What does this program print?</p>
      </Question>
      <Picture>
        <p>
          Why count from 0? Think of the index as how many steps from the start: the first character is 0 steps in.
          Then the character i steps in is <Code>s[i]</Code>, and a string of length n has indexes 0 to n − 1. Almost
          every programming language counts this way, and so does the hardware underneath.
        </p>
      </Picture>
      <Gap>
        <p>
          A string of length n has no index n. Asking for one past the end is the classic off-by-one error, and Python
          stops with <Code>IndexError</Code>.
        </p>
      </Gap>
      <Question id="ix-error" hints={["How many characters does data have?", "What are their indexes?"]}>
        <p>What happens when this runs?</p>
      </Question>

      <h2 className="text-h4">Slicing</h2>
      <p>A slice cuts out a whole piece of a string at once.</p>
      <Definition term="Slice">
        <p>
          <Code>s[start:stop]</Code> is the piece from index start up to, but not including, index stop. Leave out
          start to begin at the beginning, and leave out stop to run to the end. A third number,{" "}
          <Code>s[start:stop:step]</Code>, takes every step-th character.
        </p>
      </Definition>
      <Example name="Why stop is left out">
        <CodeBlock>{`s = "bedrock"
s[0:3]   # "bed": indexes 0, 1 and 2
s[3:7]   # "rock": indexes 3 to 6
s[:3] + s[3:] == s   # True: the pieces fit together exactly`}</CodeBlock>
        <p>
          Leaving out the stop index means <Code>s[a:b]</Code> has exactly b − a characters, and slices that meet at
          the same index fit together with no gap and no overlap.
        </p>
      </Example>
      <Question id="ix-slice" hints={["The stop index is not included.", "−4 means 4 from the end; a step of 2 takes every second character."]}>
        <p>What does this program print?</p>
      </Question>
      <p>
        A negative step walks backwards. With start and stop left out, <Code>s[::-1]</Code> walks the whole string from
        the end to the start, which reverses it.
      </p>
      <Question id="ix-reverse" hints={["Read the word from the last letter to the first."]}>
        <p>What does this print?</p>
      </Question>
      <p>
        Slicing is how you tidy text that other functions give you. <Code>bin</Code> and <Code>hex</Code> put{" "}
        <Code>0b</Code> and <Code>0x</Code> at the front; a slice from index 2 takes them off.
      </p>
      <Question id="ix-binary" hints={["Write 13 in binary.", "code[2:] drops the first two characters."]}>
        <p>What does this program print?</p>
      </Question>
      <p>
        Indexes are whole numbers, so arithmetic can choose them. Taking the remainder on division by the length
        wraps an index round from the end back to the start, exactly as a clock does.
      </p>
      <Question id="ix-wrap" hints={["Work out (5 + 10) % 7.", "Which letter is at that index?"]}>
        <p>
          The string holds the first letter of each day, Monday first. What does this print?
        </p>
      </Question>
      <Question id="ix-check" hints={["filename[-3:] is the last three characters.", "Which character is at index 6?"]}>
        <p>What does this program print?</p>
      </Question>

      <h2 className="text-h4">Strings never change</h2>
      <p>
        You can read any character of a string, but you cannot change one. Strings are <em>immutable</em>: once made,
        a string stays exactly as it is. Every operation that seems to change a string, joining, slicing or repeating,
        really makes a new one.
      </p>
      <Question id="ix-immutable" hints={["Can a character of a string be replaced?", "What kind of error is it when an operation does not suit a type?"]}>
        <p>What happens when this runs?</p>
      </Question>
      <p>
        To &ldquo;change&rdquo; a string, build the new one and give the name to it:{" "}
        <Code>name = &quot;B&quot; + name[1:]</Code>. The old string is not altered; the name simply moves to the new one,
        as with any reassignment. That guarantee is useful: a string you hand to another part of a program can never be
        altered behind your back.
      </p>

      <h2 className="text-h4">Write it</h2>
      <CodeQuestion id="ix-write-initials">
        <p>
          Set <Code>initials</Code> to the first letter of each name, each followed by a full stop, then print it. Use
          indexing, so other names work too.
        </p>
      </CodeQuestion>
      <CodeQuestion id="ix-write-date">
        <p>
          Slice the date into <Code>year</Code>, <Code>month</Code> and <Code>day</Code> as ints, then print{" "}
          <Code>Day 2 of month 12, 2026</Code> from them. Converting <Code>&quot;02&quot;</Code> with{" "}
          <Code>int</Code> gives 2.
        </p>
      </CodeQuestion>
      <CodeQuestion id="ix-write-mask">
        <p>
          Set <Code>masked</Code> to the card number with every digit but the last four replaced by{" "}
          <Code>*</Code>, then print it. Work out how many stars from the length, so a card of any length works.
        </p>
      </CodeQuestion>

      <h2 className="text-h4">What this opens</h2>
      <p>
        Indexing and slicing work on every sequence in Python, not just strings: the lists of Python 5 use exactly the
        same brackets, and so do the arrays and tensors that hold a model&apos;s data. Next in maths: fractions as
        decimals, and why some of them never end.
      </p>
    </>
  );
}

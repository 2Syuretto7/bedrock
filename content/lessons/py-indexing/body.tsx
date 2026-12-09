import { Answer, Check, Definition, Example, Gap, Interactive, Next, Picture, Table } from "@/components/lesson/blocks";
import { NextLesson } from "@/components/lesson/next-lesson";
import { Code, CodeBlock } from "@/components/lesson/code-block";
import { TryIt } from "@/components/lesson/code-question";
import { Slot } from "@/components/lesson/slot";
import { StringSlicer } from "@/components/viz/lazy";

const WORD = ["p", "y", "t", "h", "o", "n"];

/** Values and types, lesson 3: indexing, slicing and why strings cannot change. */
export default function Body() {
  return (
    <>
      <p>
        So far you have treated a string as one whole: printed it, joined it, measured its length. But a file name has
        an extension at the end, a date has a year at the front, and a model reads text as a row of small pieces. This
        lesson takes strings apart: one character at a time, or a piece at a time.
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
      <Check>
        <p>What does this program print?</p>
        <CodeBlock>{`s = "machine"
print(s[2], s[-2], s[len(s) // 2])`}</CodeBlock>
        <Answer>
          <p>
            <Code>c n h</Code>. Index 2 is the third character, <Code>c</Code>. Index -2 is the second from the end,{" "}
            <Code>n</Code>. The string has 7 characters, so <Code>len(s) // 2</Code> is 3, the middle one,{" "}
            <Code>h</Code>.
          </p>
        </Answer>
      </Check>
      <Slot id="ix-index" />
      <Picture>
        <p>
          Why count from 0? Think of the index as how many steps from the start: the first character is 0 steps in. Then
          the character i steps in is <Code>s[i]</Code>, and a string of length n has indexes 0 to n − 1. Almost every
          programming language counts this way, and so does the hardware underneath.
        </p>
      </Picture>
      <Gap>
        <p>
          A string of length n has no index n. Asking for one past the end is the classic off-by-one error, and Python
          stops with <Code>IndexError</Code>.
        </p>
      </Gap>
      <Slot id="ix-error" />

      <h2 className="text-h4">Slicing</h2>
      <p>A slice cuts out a whole piece of a string at once.</p>
      <Definition term="Slice">
        <p>
          <Code>s[start:stop]</Code> is the piece from index start up to, but not including, index stop. Leave out start
          to begin at the beginning, and leave out stop to run to the end. A third number,{" "}
          <Code>s[start:stop:step]</Code>, takes every step-th character.
        </p>
      </Definition>
      <Example name="Why stop is left out">
        <CodeBlock>{`s = "bedrock"
s[0:3]   # "bed": indexes 0, 1 and 2
s[3:7]   # "rock": indexes 3 to 6
s[:3] + s[3:] == s   # True: the pieces fit together exactly`}</CodeBlock>
        <p>
          Leaving out the stop index means <Code>s[a:b]</Code> has exactly b − a characters, and slices that meet at the
          same index fit together with no gap and no overlap.
        </p>
      </Example>
      <Check>
        <p>What does this line print?</p>
        <CodeBlock>{`print("learning"[-3:], "learning"[1:6:2])`}</CodeBlock>
        <Answer>
          <p>
            <Code>ing eri</Code>. A slice from -3 to the end takes the last three characters. The second slice starts at
            index 1 and takes every second index before 6: 1, 3 and 5, which hold <Code>e</Code>, <Code>r</Code> and{" "}
            <Code>i</Code>.
          </p>
        </Answer>
      </Check>
      <Interactive name="Indexes and slices">
        <p className="text-body text-ink-secondary">
          Type any string, then pick out one character or a slice. Try a negative step, and an index one past the end.
        </p>
        <StringSlicer />
      </Interactive>
      <Slot id="ix-slice" />
      <p>
        A negative step walks backwards. With start and stop left out, <Code>s[::-1]</Code> walks the whole string from
        the end to the start, which reverses it.
      </p>
      <Slot id="ix-reverse" />
      <p>
        Slicing is how you tidy text that other functions give you. <Code>bin</Code> and <Code>hex</Code> put{" "}
        <Code>0b</Code> and <Code>0x</Code> at the front; a slice from index 2 takes them off.
      </p>
      <Slot id="ix-binary" />
      <p>
        Indexes are whole numbers, so arithmetic can choose them. Taking the remainder on division by the length wraps
        an index round from the end back to the start, exactly as a clock does.
      </p>
      <Slot id="ix-wrap" />

      <h2 className="text-h4">Strings never change</h2>
      <p>
        You can read any character of a string, but you cannot change one. Strings are <em>immutable</em>: once made, a
        string stays exactly as it is. Every operation that seems to change a string, joining, slicing or repeating,
        really makes a new one.
      </p>
      <Slot id="ix-immutable" />
      <p>
        To &ldquo;change&rdquo; a string, build the new one and give the name to it:{" "}
        <Code>name = &quot;B&quot; + name[1:]</Code>. The old string is not altered; the name simply moves to the new
        one, as with any reassignment. That guarantee is useful: a string you hand to another part of a program can
        never be altered behind your back.
      </p>

      <h2 className="text-h4">Write it</h2>
      <Slot id="ix-write-initials" />

      <Next>
        <NextLesson id="py-methods">
          The tools every string carries with it, for changing case, trimming, replacing and searching, called with a
          dot.
        </NextLesson>
        <p>
          <strong className="font-medium">Lists.</strong> Indexing and slicing work on every sequence in Python, not
          just strings: the lists of Lists, dictionaries and strings use exactly the same brackets.
        </p>
        <p>
          <strong className="font-medium">Arrays and tensors.</strong> So do the arrays and tensors that hold a
          model&apos;s data, with an index for each direction.
        </p>
      </Next>
    </>
  );
}

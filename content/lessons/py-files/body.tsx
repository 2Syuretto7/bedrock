import { Answer, Check, Definition, Example, Gap, Interactive, Next, Principle } from "@/components/lesson/blocks";
import { Code, CodeBlock } from "@/components/lesson/code-block";
import { TryIt } from "@/components/lesson/code-question";
import { Slot } from "@/components/lesson/slot";
import { FileWriter } from "@/components/viz/lazy";

/** Files and errors, lesson 1: writing files and reading them back. */
export default function Body() {
  return (
    <>
      <p>
        Everything a program has made so far vanished when it stopped: its names, its lists, its answers. A file keeps
        text on the disk after the program ends, for the next run or another program to read. Datasets arrive as files,
        and a training run writes its loss to a log file as it goes, so that you can read it back and see how the run
        went.
      </p>

      <h2 className="text-h4">Writing a file</h2>
      <Definition term="Opening a file">
        <p>
          <Code>open(name, mode)</Code> opens the file called <Code>name</Code> and gives back a file object. The mode
          says what for. <Code>&quot;w&quot;</Code> writes: it makes the file, or empties it first if it is already
          there. <Code>&quot;a&quot;</Code> appends: it adds to the end of what is there, and makes the file if it is
          not. With no mode, or <Code>&quot;r&quot;</Code>, it reads. <Code>f.write(text)</Code> writes the string{" "}
          <Code>text</Code> to the file, exactly as it is, and nothing else.
        </p>
      </Definition>
      <Principle name="Let with close the file">
        <CodeBlock>{`with open("log.txt", "w") as f:
    f.write("step 1\\n")
    f.write("step 2\\n")`}</CodeBlock>
        <p>
          The with statement opens the file, names it <Code>f</Code> for the indented block, and closes it when the
          block ends, even when an error stops the block part way. What you write is sure to be in the file once it is
          closed, so write inside a with block and read the file after it. Once the block has ended the file is closed,
          and writing to it stops the program with <Code>ValueError: I/O operation on closed file</Code>.
        </p>
      </Principle>
      <Gap>
        <p>
          <Code>print</Code> ends a line for you; <Code>write</Code> does not. Writing <Code>&quot;tea&quot;</Code> and
          then <Code>&quot;milk&quot;</Code> gives one line, <Code>teamilk</Code>. End each line with{" "}
          <Code>&quot;\n&quot;</Code>, the newline character. And <Code>write</Code> takes only a string: write a number
          with <Code>str(n)</Code> or an f-string.
        </p>
      </Gap>
      <Example name="A table in a file">
        <CodeBlock>{`with open("table.txt", "w") as f:
    for n in range(1, 4):
        f.write(f"{n} x 7 = {n * 7}\\n")`}</CodeBlock>
        <p>
          The file now holds three lines, <Code>1 x 7 = 7</Code>, <Code>2 x 7 = 14</Code> and <Code>3 x 7 = 21</Code>,
          each ending in a newline. Run it again and <Code>&quot;w&quot;</Code> empties the file first, so it still
          holds three lines, not six.
        </p>
      </Example>
      <Slot id="fw-write" />
      <Check>
        <p>What does the file hold after this program?</p>
        <CodeBlock>{`with open("a.txt", "w") as f:
    f.write("one")
    f.write("two\\n")
with open("a.txt", "a") as f:
    f.write("three\\n")`}</CodeBlock>
        <Answer>
          <p>
            Two lines, <Code>onetwo</Code> and <Code>three</Code>: the text <Code>&quot;onetwo\nthree\n&quot;</Code>.
            The first two writes join, as nothing between them ends the line, and <Code>&quot;a&quot;</Code> adds the
            third line after them instead of emptying the file.
          </p>
        </Answer>
      </Check>
      <Slot id="fw-modes" />

      <h2 className="text-h4">Reading a file</h2>
      <Definition term="Reading">
        <p>
          <Code>open(name)</Code> opens a file to read. <Code>f.read()</Code> gives the whole file as one string.{" "}
          <Code>f.readlines()</Code> gives a list of its lines, each one ending in <Code>&quot;\n&quot;</Code> except
          perhaps the last. <Code>for line in f:</Code> gives one line at a time, the usual way to read a file, since it
          never holds the whole file at once. To see exactly what a string holds, print <Code>repr(s)</Code>: it shows
          the string as Python writes it, in quotes, with each newline as <Code>\n</Code>.
        </p>
      </Definition>
      <Principle name="Each line keeps its newline">
        <p>
          A line read from a file still ends in <Code>&quot;\n&quot;</Code>. <Code>line.strip()</Code> takes it off,
          with any spaces at either end. <Code>int(line)</Code> and <Code>float(line)</Code> ignore it, so a file of
          numbers can be added up straight away.
        </p>
      </Principle>
      <Example name="Adding up a file of numbers">
        <CodeBlock>{`total = 0
with open("numbers.txt") as f:
    for line in f:
        total += int(line)
print(total)`}</CodeBlock>
        <p>
          If <Code>numbers.txt</Code> holds the lines 5, 8 and 13, the loop meets <Code>&quot;5\n&quot;</Code>,{" "}
          <Code>&quot;8\n&quot;</Code> and <Code>&quot;13\n&quot;</Code>, turns each into a whole number, and prints 26.
        </p>
      </Example>
      <Gap>
        <p>
          A file object reads on from where it stopped. Once <Code>read()</Code> has given the whole file, a second{" "}
          <Code>read()</Code> gives the empty string, <Code>&quot;&quot;</Code>. Open the file again to start from the
          top. And a file that is not there cannot be read: <Code>open(&quot;missing.txt&quot;)</Code> stops with{" "}
          <Code>FileNotFoundError: [Errno 2] No such file or directory: &apos;missing.txt&apos;</Code>.
        </p>
      </Gap>
      <Interactive name="Write, add, read back">
        <p className="text-body text-ink-secondary">
          Run the program a block at a time. Choose whether the second block writes the file afresh or adds to it, and
          how the last block reads it, and watch what the file holds and what reading it gives.
        </p>
        <FileWriter />
      </Interactive>
      <Slot id="rd-read" />
      <TryIt id="fl-try-notes">
        <p>
          Run it. There is a blank line after each word: the line keeps its newline, and <Code>print</Code> adds one
          more. Then print <Code>line.strip()</Code> instead, and the blank lines go.
        </p>
      </TryIt>
      <Check>
        <p>
          A file holds the lines <Code>10</Code>, <Code>20</Code> and <Code>30</Code>, each ending in a newline. How
          many characters does <Code>f.read()</Code> give, and what is <Code>f.readlines()[1]</Code> if the file is
          opened again?
        </p>
        <Answer>
          <p>
            Nine characters: three for each line, two digits and the newline. The second line is{" "}
            <Code>&apos;20\n&apos;</Code>, a string with its newline still on.
          </p>
        </Answer>
      </Check>
      <Slot id="rd-lines" />

      <h2 className="text-h4">Write it</h2>
      <Slot id="fl-write" />

      <Next>
        <p>
          <strong className="font-medium">Catching errors.</strong> Next in Python, what to do when a file is not there
          or a line is not a number: catch the error with try and except, and carry on.
        </p>
        <p>
          <strong className="font-medium">Angles and polygons.</strong> Next in maths, the angles where lines meet, and
          why the angles of every triangle add up to 180 degrees.
        </p>
        <p>
          <strong className="font-medium">Datasets and logs.</strong> Training data arrives as files, often millions of
          lines long, which is why a loop that reads a line at a time matters. A training run appends its step and loss
          to a log file as it goes, so a run that crashes still leaves a record of how far it got.
        </p>
      </Next>
    </>
  );
}

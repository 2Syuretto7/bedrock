import { Answer, Check, Definition, Example, Gap, Interactive, Next, Principle } from "@/components/lesson/blocks";
import { NextLesson } from "@/components/lesson/next-lesson";
import { Code, CodeBlock } from "@/components/lesson/code-block";
import { TryIt } from "@/components/lesson/code-question";
import { Slot } from "@/components/lesson/slot";
import { ArgvSplit } from "@/components/viz/lazy";

/** The command line and Git, lesson 3: sys.argv and argparse. */
export default function Body() {
  return (
    <>
      <p>
        <Code>sort -rn scores.txt</Code> is a program, <Code>sort</Code>, started with two more words that say what to
        do and to what. A Python program is started the same way, <Code>python3 report.py scores.txt</Code>, and can
        read the words after its name too. That is what lets one program work on any file, and take part in a pipeline,
        without editing its code.
      </p>

      <h2 className="text-h4">The words of the command line</h2>
      <Definition term="sys.argv">
        <p>
          A list of the words the program was started with, after <Code>python3</Code>: first the path of the program as
          it was typed, then each word after it, in order. The shell splits the line into words at spaces, and quotes
          keep a word whole, spaces and all; the quotes themselves are not part of it. Every item is a string, even{" "}
          <Code>3</Code>.
        </p>
      </Definition>
      <Example name="What a program is given">
        <CodeBlock label="show.py">{`import sys

print(sys.argv)
print(len(sys.argv))`}</CodeBlock>
        <CodeBlock label="At the terminal">{`python3 show.py "Asha Raja" 7`}</CodeBlock>
        <CodeBlock label="Printed">{`['show.py', 'Asha Raja', '7']
3`}</CodeBlock>
      </Example>
      <Slot id="cl-argv" />
      <Gap>
        <p>
          The arguments start at <Code>sys.argv[1]</Code>, not at 0, and they are strings:{" "}
          <Code>sys.argv[1] + sys.argv[2]</Code> joins <Code>2</Code> and <Code>3</Code> into <Code>23</Code>. Turn a
          number into one with <Code>int</Code> or <Code>float</Code> first. And a program started with too few words
          stops with <Code>IndexError</Code> at the first index past the end, which tells its user nothing about what to
          type.
        </p>
      </Gap>
      <Slot id="cl-strings" />

      <h2 className="text-h4">argparse</h2>
      <p>
        Reading <Code>sys.argv</Code> by hand gets long as soon as some words are optional. The standard library&rsquo;s{" "}
        <Code>argparse</Code> does it from a description of what the program takes.
      </p>
      <Definition term="ArgumentParser">
        <p>
          <Code>parser = argparse.ArgumentParser()</Code> makes a parser, and each <Code>parser.add_argument</Code>{" "}
          describes one argument. A name with no dashes, such as <Code>&quot;name&quot;</Code>, is <em>positional</em>:
          required, and matched to the words without dashes in the order they come. A name that starts with{" "}
          <Code>--</Code> is an <em>option</em>, which may be left out and may come anywhere on the line: it takes the
          word after it, made into <Code>type</Code> if one is given, and is <Code>default</Code> if it is left out, or{" "}
          <Code>None</Code> with no default. <Code>action=&quot;store_true&quot;</Code> makes a flag that takes no word:{" "}
          <Code>True</Code> if it is there, <Code>False</Code> if not. <Code>args = parser.parse_args()</Code> reads{" "}
          <Code>sys.argv[1:]</Code>, and each argument is then an attribute of <Code>args</Code>, with dashes inside a
          name turned into underscores: <Code>--max-lines</Code> is <Code>args.max_lines</Code>. An option may have a
          short name too: <Code>add_argument(&quot;-t&quot;, &quot;--times&quot;)</Code> gives one option two names, as{" "}
          <Code>-h</Code> is short for <Code>--help</Code>, and either name on the command line sets{" "}
          <Code>args.times</Code>.
        </p>
      </Definition>
      <Interactive name="One program, many command lines">
        <p className="text-body text-ink-secondary">
          A program that greets someone, with an option for how many times and a flag to shout. Pick a command line to
          see the words Python is given, what argparse makes of them, and what reaches the screen, including the lines
          argparse rejects.
        </p>
        <ArgvSplit />
      </Interactive>
      <Slot id="cl-argparse" />

      <Principle name="argparse answers a wrong command line for you">
        <p>
          Given <Code>-h</Code> or <Code>--help</Code>, argparse prints the usage line and a line of help for each
          argument, and ends the program with status 0. Given a command line that does not fit, a missing positional
          argument, a word that is not an <Code>int</Code> where one is wanted, or a word it does not expect, it prints
          the usage line and what is wrong to standard error, and ends the program with status 2. It does this by
          raising <Code>SystemExit</Code>, so none of the program&rsquo;s own code after <Code>parse_args</Code> runs.
        </p>
      </Principle>
      <Check>
        <p>
          A program has <Code>parser.add_argument(&quot;--top&quot;, default=3)</Code>, with no type, and prints{" "}
          <Code>args.top * 2</Code>. What does it print when started with <Code>--top 4</Code>, and with no options at
          all?
        </p>
        <Answer>
          <p>
            <Code>44</Code>, then <Code>6</Code>. With no type, the word <Code>4</Code> stays a string, and a string
            times 2 is the string twice. The default is used as it is written, an <Code>int</Code>, so it is doubled as
            a number.
          </p>
        </Answer>
      </Check>
      <Slot id="cl-errors" />

      <h2 className="text-h4">A main you can test</h2>
      <p>
        <Code>parse_args</Code> also takes a list of words to read instead of <Code>sys.argv[1:]</Code>. So put the
        program in a function, <Code>main(argv)</Code>, that builds its parser, reads <Code>argv</Code>, and does the
        work, and start it with <Code>main(sys.argv[1:])</Code> at the bottom of the file. A test can then call{" "}
        <Code>main([&quot;abc&quot;, &quot;--sep&quot;, &quot;,&quot;])</Code> as if from the shell, read what it
        printed with capsys, and check a wrong command line with <Code>pytest.raises(SystemExit)</Code>.
      </p>
      <CodeBlock label="spell.py">{`import argparse
import sys


def main(argv):
    parser = argparse.ArgumentParser()
    parser.add_argument("word")
    parser.add_argument("--sep", default=" ")
    args = parser.parse_args(argv)
    print(args.sep.join(args.word))


if __name__ == "__main__":
    main(sys.argv[1:])`}</CodeBlock>
      <p>
        <Code>main([&quot;abc&quot;, &quot;--sep&quot;, &quot;-&quot;])</Code> prints <Code>a-b-c</Code>, just as{" "}
        <Code>python3 spell.py abc --sep -</Code> would. <Code>__name__</Code> is <Code>&quot;__main__&quot;</Code> only
        when the file is the program being run, so a test file that imports <Code>spell</Code> gets <Code>main</Code>{" "}
        without starting it.
      </p>
      <Slot id="cl-main" />
      <TryIt id="cl-try-main">
        <p>
          Here <Code>main</Code> is called twice, as two command lines would call it. Run it, then add a flag{" "}
          <Code>--upper</Code> that prints the words in capitals, and call <Code>main</Code> a third time with it.
        </p>
      </TryIt>

      <Next>
        <NextLesson id="py-git">
          Git is a program with a command line of exactly this shape:{" "}
          <Code>git commit -m &quot;Fix the parser&quot;</Code> is a command, <Code>commit</Code>, an option and its
          word. It keeps every version of a project.
        </NextLesson>
        <p>
          <strong className="font-medium">Tools for experiments.</strong> A training run is a program started with its
          settings on the command line, <Code>python3 train.py --lr 0.001 --epochs 20</Code>, so that each run can be
          started again exactly as it was.
        </p>
      </Next>
    </>
  );
}

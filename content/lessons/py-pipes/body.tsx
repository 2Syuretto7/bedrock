import { Answer, Check, Definition, Example, Gap, Interactive, Next, Principle } from "@/components/lesson/blocks";
import { NextLesson } from "@/components/lesson/next-lesson";
import { Code, CodeBlock } from "@/components/lesson/code-block";
import { TryIt } from "@/components/lesson/code-question";
import { Slot } from "@/components/lesson/slot";
import { PipeStages } from "@/components/viz/lazy";

/** The command line and Git, lesson 2: standard streams, redirection, exit status and pipes. */
export default function Body() {
  return (
    <>
      <p>
        The last lesson sent what <Code>echo</Code> prints into a file with <Code>&gt;</Code>. That works for every
        command, because every command, and every Python program, reads and writes text through the same three channels.
        Knowing where each one goes turns the shell from a way to start programs into a way to join them up.
      </p>

      <h2 className="text-h4">Three streams</h2>
      <Definition term="Standard output, standard error and standard input">
        <p>
          A running program has three streams of text. It prints its results to <em>standard output</em>; Python&rsquo;s{" "}
          <Code>print</Code> writes there. It prints error messages to <em>standard error</em>, a second stream that
          also reaches the screen but can be sent somewhere else on its own; a Python traceback goes there. It reads
          from <em>standard input</em>, which is what you type unless the shell fills it from somewhere else.
        </p>
      </Definition>
      <p>
        On the command line, <Code>&gt; file</Code> sends standard output to a file, replacing what it held, and{" "}
        <Code>&gt;&gt; file</Code> adds to the end. <Code>2&gt; file</Code> does the same for standard error, stream
        number 2. <Code>&lt; file</Code> fills standard input from a file. A redirection belongs to its command, and the
        shell sets it up, making the file if need be, before the command starts. <Code>/dev/null</Code> is a file that
        throws away everything written to it, so <Code>2&gt; /dev/null</Code> silences errors.
      </p>
      <Example name="Results and errors apart">
        <CodeBlock label="At the terminal">{`touch a.txt
ls a.txt b.txt > found.txt 2> errors.txt
cat found.txt
wc -l < errors.txt`}</CodeBlock>
        <CodeBlock label="Printed">{`a.txt
1`}</CodeBlock>
        <p>
          <Code>ls</Code> lists <Code>a.txt</Code> on standard output, which goes into <Code>found.txt</Code>, and
          complains that <Code>b.txt</Code> is missing on standard error, which goes into <Code>errors.txt</Code>, so
          nothing reaches the screen. <Code>wc -l</Code> counts lines. Given a file name, it prints the count and the
          name; reading standard input, it has no name to print, so just <Code>1</Code>.
        </p>
      </Example>
      <Gap>
        <p>
          The shell makes the file for <Code>&gt;</Code> before the command runs, empty. So{" "}
          <Code>ls &gt; list.txt</Code> lists <Code>list.txt</Code> too, and <Code>sort data.txt &gt; data.txt</Code>{" "}
          sorts an empty file: by the time sort opens it, the shell has already emptied it. Write to a new file, then
          rename it.
        </p>
      </Gap>
      <Slot id="pp-redirect" />

      <h2 className="text-h4">Success and failure</h2>
      <Definition term="Exit status">
        <p>
          A whole number every command hands back when it ends: <Code>0</Code> for success, anything else for failure,
          such as <Code>cat</Code>&rsquo;s <Code>1</Code> for a file that is not there. <Code>echo $?</Code> prints the
          status of the command just before it. A Python program ends with <Code>0</Code>, or <Code>1</Code> if an
          exception stops it, and <Code>sys.exit(n)</Code> ends it with the status <Code>n</Code>.
        </p>
      </Definition>
      <p>
        <Code>a &amp;&amp; b</Code> runs <Code>b</Code> only if <Code>a</Code> succeeded, and <Code>a || b</Code> runs{" "}
        <Code>b</Code> only if <Code>a</Code> failed. Read left to right, each one looks at the status of what ran just
        before it: <Code>pytest &amp;&amp; echo safe to commit</Code> prints its message only when every test passes,
        which is what pytest&rsquo;s status says.
      </p>
      <Check>
        <p>
          In a folder with no file called <Code>x.txt</Code>, what does{" "}
          <Code>cat x.txt 2&gt; /dev/null || echo missing &amp;&amp; echo checked</Code> print?
        </p>
        <Answer>
          <p>
            <Code>missing</Code>, then <Code>checked</Code>. <Code>cat</Code> fails, silently, so <Code>||</Code> runs{" "}
            <Code>echo missing</Code>. That echo succeeds, so <Code>&amp;&amp;</Code> runs <Code>echo checked</Code>.
          </p>
        </Answer>
      </Check>
      <Slot id="pp-status" />

      <h2 className="text-h4">Pipes</h2>
      <Definition term="Pipe">
        <p>
          <Code>a | b</Code> runs both commands at once, with <Code>a</Code>&rsquo;s standard output joined to{" "}
          <Code>b</Code>&rsquo;s standard input: whatever <Code>a</Code> prints, <Code>b</Code> reads, and only what the
          last command prints reaches the screen. Standard error is not piped; it still goes to the screen.
        </p>
      </Definition>
      <p>
        Pipes are for <em>filters</em>: commands that read lines, from a file named after their options or from standard
        input, and print lines. These are the ones used most:
      </p>
      <ul className="flex list-disc flex-col gap-1 pl-6 text-body text-ink">
        <li>
          <Code>grep word</Code> keeps the lines with <Code>word</Code> in them; <Code>-v</Code> keeps the others, and{" "}
          <Code>-c</Code> prints how many lines it would keep.
        </li>
        <li>
          <Code>sort</Code> puts lines in order, character by character, so <Code>10</Code> comes before <Code>9</Code>;{" "}
          <Code>-n</Code> sorts by the number at the start of each line, and <Code>-r</Code> reverses.
        </li>
        <li>
          <Code>uniq</Code> leaves one of each run of equal lines next to each other; <Code>-c</Code> puts the length of
          each run in front, right-aligned in seven places.
        </li>
        <li>
          <Code>wc -l</Code> counts lines; <Code>head -n 3</Code> keeps the first three and <Code>tail -n 3</Code> the
          last three.
        </li>
        <li>
          <Code>cut -d , -f 2</Code> keeps the second field of each line, with fields split at each comma.
        </li>
      </ul>
      <p>
        To make a file of lines quickly, <Code>printf &apos;%s\n&apos; pear apple pear &gt; fruit.txt</Code> writes each
        word after the pattern on a line of its own.
      </p>
      <Interactive name="A pipeline a stage at a time">
        <p className="text-body text-ink-secondary">
          A log of visits to a site, one a line: a date, who, and the page. Each pipeline answers a question about it.
          Switch stages off and on to see what each one does, and what goes wrong without it.
        </p>
        <PipeStages />
      </Interactive>
      <Slot id="pp-filters" />

      <Principle name="Sort before uniq">
        <p>
          <Code>uniq</Code> only merges equal lines that sit next to each other, so it needs sorted input to count
          everything: <Code>sort | uniq -c</Code> counts how often each line comes up, and{" "}
          <Code>sort | uniq -c | sort -rn | head -n 3</Code> gives the three most common. Build a pipeline a stage at a
          time, looking at what each stage prints before adding the next.
        </p>
      </Principle>
      <Example name="How many people visited the map">
        <CodeBlock label="At the terminal">{`grep /map visits.log | cut -d ' ' -f 2 | sort | uniq | wc -l`}</CodeBlock>
        <p>
          Keep the visits to <Code>/map</Code>, keep only who made each, sort the names so that repeats sit together,
          keep one of each, and count them. On the log above, that prints <Code>3</Code>.
        </p>
      </Example>
      <Slot id="pp-pipelines" />
      <TryIt id="pp-try-filter">
        <p>
          A Python filter is a function that reads lines from one stream and writes lines to another.{" "}
          <Code>sys.stdout</Code> is standard output, and <Code>io.StringIO</Code> makes a stream out of a string, as a
          test would. Run it, then change <Code>shout</Code> to write only the lines that start with{" "}
          <Code>warning</Code>, as <Code>grep</Code> would.
        </p>
      </TryIt>

      <Next>
        <NextLesson id="py-cli">
          A Python program can be a filter, or take file names and options of its own, as <Code>sort -rn</Code> does,
          and read them from its command line.
        </NextLesson>
        <p>
          <strong className="font-medium">Git.</strong> Git is a command line program too: its commands print to
          standard output, fail with an exit status, and pipe into the filters met here.
        </p>
      </Next>
    </>
  );
}

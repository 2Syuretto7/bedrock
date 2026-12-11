import { Answer, Check, Definition, Example, Gap, Interactive, Next, Principle } from "@/components/lesson/blocks";
import { NextLesson } from "@/components/lesson/next-lesson";
import { Code, CodeBlock } from "@/components/lesson/code-block";
import { TryIt } from "@/components/lesson/code-question";
import { Slot } from "@/components/lesson/slot";
import { DescriptorTable } from "@/components/viz/lazy";

/** Computer systems, lesson 13: file descriptors and redirection, system calls and buffering, and permissions. */
export default function Body() {
  return (
    <>
      <p>
        A process cannot touch a disk, a terminal or another process directly: it asks the kernel, and the kernel hands
        it small numbers to name what it has open. This lesson follows those numbers, from the three every process
        starts with, through the shell&rsquo;s redirections and the system calls behind every read and write, to the
        permission bits that decide whether the kernel says yes.
      </p>

      <h2 className="text-h4">File descriptors</h2>
      <Definition term="File descriptor">
        <p>
          Each process has a table of the files it has open, and reaches each through its number there, a{" "}
          <em>file descriptor</em>. Every process starts with 0, 1 and 2 open, its standard input, output and error, and
          opening a file takes the lowest number free. Files, pipes, terminals and network connections are all read and
          written this way, and a Python file object wraps one: <Code>f.fileno()</Code> gives its number. A child made
          by fork gets a copy of the whole table, so it writes where its parent wrote.
        </p>
      </Definition>
      <Slot id="fs-fds" />

      <Principle name="Redirection rearranges descriptors">
        <p>
          A redirection is done by the shell in the child, after the fork and before the exec, from left to right.{" "}
          <Code>&gt; out.txt</Code> opens the file, emptied first, at descriptor 1; <Code>&gt;&gt;</Code> opens it to
          add at its end; <Code>&lt; in.txt</Code> opens it at descriptor 0; and <Code>2&gt;&amp;1</Code> makes
          descriptor 2 lead to whatever 1 leads to <em>at that moment</em>. So <Code>cmd &gt; out.txt 2&gt;&amp;1</Code>{" "}
          sends both to the file, while <Code>cmd 2&gt;&amp;1 &gt; out.txt</Code> sends errors to where output went
          before, often the terminal or a pipe. <Code>/dev/null</Code> takes every write and keeps nothing.
        </p>
      </Principle>
      <Interactive name="Redirections, one at a time">
        <p className="text-body text-ink-secondary">
          Choose a command and step through what the shell does before the program starts: the system calls for each
          redirection, the table of descriptors after it, and at the end where the program&rsquo;s output and errors
          went. Two descriptors sharing an open file share one offset, so watch the two opens of one file.
        </p>
        <DescriptorTable />
      </Interactive>
      <Check>
        <p>
          Why must the shell do the redirections in the child, after fork, rather than before it, in the shell itself?
        </p>
        <Answer>
          <p>
            The descriptors would then be changed in the shell, and every later command would write to the file too.
            Done in the child, they change only the process that becomes the command, and the shell keeps its own
            terminal.
          </p>
        </Answer>
      </Check>
      <Slot id="fs-redirect" />

      <h2 className="text-h4">System calls</h2>
      <Definition term="System call">
        <p>
          A program asks the kernel for anything through a <em>system call</em>: a special instruction that switches the
          processor into <em>kernel mode</em>, runs the kernel&rsquo;s code and switches back. The four for files are{" "}
          <Code>open(path, flags)</Code>, which returns a descriptor; <Code>read(fd, buf, n)</Code>, which returns how
          many bytes it read, perhaps fewer than <Code>n</Code>, and 0 at the end of the file;{" "}
          <Code>write(fd, buf, n)</Code>; and <Code>close(fd)</Code>. Python&rsquo;s <Code>os.open</Code>,{" "}
          <Code>os.read</Code> and <Code>os.write</Code> are these calls themselves, and <Code>strace ./prog</Code>{" "}
          lists every call a program makes.
        </p>
      </Definition>
      <Example name="What cat does">
        <CodeBlock label="strace cat notes.txt, shortened">{`openat(AT_FDCWD, "notes.txt", O_RDONLY) = 3
read(3, "buy milk\\ncall home\\n", 131072) = 19
write(1, "buy milk\\ncall home\\n", 19) = 19
read(3, "", 131072)                     = 0
close(3)                                = 0`}</CodeBlock>
        <p>
          cat opens the file, getting 3, reads up to 128 KiB, writes what it got to descriptor 1, and reads again until
          read returns 0. Each call costs hundreds of nanoseconds of switching, whatever its size.
        </p>
      </Example>
      <Slot id="sc-calls" />

      <Principle name="Buffering">
        <p>
          So the C library&rsquo;s <Code>printf</Code> and <Code>fputc</Code>, and Python&rsquo;s file objects and{" "}
          <Code>print</Code>, gather small writes in a <em>buffer</em> in the process&rsquo;s memory and make one system
          call for many of them. To a terminal the buffer is written out at each newline, so you see each line as it is
          printed; to a file or a pipe it is written out only when it fills, a few kilobytes at a time, or when the
          program ends or calls <Code>fflush</Code>. Standard error is not buffered at all.
        </p>
      </Principle>
      <Gap>
        <p>
          A program killed by a signal never empties its buffer, so the last lines it printed to a file are lost. That
          is why a long job&rsquo;s log can stop mid-way when it crashes, and why Python has{" "}
          <Code>print(..., flush=True)</Code> and <Code>python3 -u</Code>.
        </p>
      </Gap>
      <Slot id="sc-buffers" />

      <h2 className="text-h4">Permissions</h2>
      <Definition term="Permissions">
        <p>
          Every file has an owner and a group, and nine permission bits: read, write and execute, <Code>rwx</Code>, for
          its owner, then its group, then everyone else. <Code>ls -l</Code> shows them as <Code>rwxr-x---</Code>, and
          each group of three is one octal digit, with r worth 4, w worth 2 and x worth 1, so that is 750. On a
          directory, r lets you list the names in it, w lets you add or remove them, and x lets you go into it and reach
          what it holds. <Code>chmod 640 notes.txt</Code> sets all nine bits, and <Code>chmod u+x run.sh</Code> or{" "}
          <Code>chmod go-w notes.txt</Code> sets or clears a few. open checks them, and fails if they forbid what is
          asked.
        </p>
      </Definition>
      <Gap>
        <p>
          A script needs its x bit to be run by name: <Code>./train.sh</Code> fails with &ldquo;Permission denied&rdquo;
          until <Code>chmod u+x train.sh</Code>, though <Code>bash train.sh</Code> works, since then bash is the program
          run and the script is only read. And to reach a file you need x on every directory on its path.
        </p>
      </Gap>
      <Principle name="Searching a tree of directories">
        <p>
          <Code>find</Code> walks a tree of directories depth first. It keeps the path it has reached, adds a name to it
          to go down into a directory and takes the name off to come back up: the choose, explore and undo of
          backtracking. A directory without x for you cannot be entered, so <Code>find</Code> prints &ldquo;Permission
          denied&rdquo; and skips everything below it, and <Code>-prune</Code> skips a branch on purpose:{" "}
          <Code>find . -name .git -prune -o -name &apos;*.py&apos; -print</Code> lists the Python files without ever
          walking through <Code>.git</Code>. Cutting a branch before it is searched is pruning, and on a large disk it
          is most of the speed.
        </p>
      </Principle>
      <Slot id="fs-perms" />

      <Principle name="umask">
        <p>
          A new file starts from mode 666 and a new directory from 777, and the bits of the process&rsquo;s{" "}
          <em>umask</em> are cleared from it: the mode is <Code>start &amp; ~umask</Code>. With the usual umask, 022,
          new files are 644 and new directories 755: everyone may read, only the owner may write. With 077 they are 600
          and 700, private to the owner.
        </p>
      </Principle>
      <Check>
        <p>Why can a umask take permissions away from a new file but never add any?</p>
        <Answer>
          <p>
            The mode is the starting mode <Code>&amp; ~umask</Code>, and <Code>&amp;</Code> can only keep or clear a
            bit, never set one. A file starts without any x bits, so no umask makes a new file executable; that takes a{" "}
            <Code>chmod</Code>.
          </p>
        </Answer>
      </Check>
      <TryIt id="fs-try-modes">
        <p>
          Run it. Each mode&rsquo;s three octal digits become three groups of <Code>rwx</Code>, and the last two lines
          are what a new file gets with umask 022 and a new directory with umask 077.
        </p>
      </TryIt>
      <Slot id="fs-umask" />

      <Next>
        <NextLesson id="sys-environment">
          The environment and process tools: the variables every process inherits, how PATH finds a command and #! runs
          a script, and the tools that watch and stop running processes.
        </NextLesson>
      </Next>
    </>
  );
}

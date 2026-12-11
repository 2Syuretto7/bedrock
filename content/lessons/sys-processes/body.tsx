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
import { ProcessTable } from "@/components/viz/lazy";

/** Computer systems, lesson 5: processes, signals, file descriptors and permissions. */
export default function Body() {
  return (
    <>
      <p>
        So far a program has had the machine to itself. In fact Linux runs hundreds of programs at once, your shell,
        your editor, a Python script, a training job, and keeps each one from seeing or spoiling the others. This lesson
        looks at a program as the operating system sees it: a process, which is started by another, can be stopped by a
        signal, reports how it ended, and reaches its files through numbers it was given, if its permissions allow.
      </p>

      <h2 className="text-h4">Processes</h2>
      <Definition term="Process">
        <p>
          A <em>process</em> is a program while it runs: its code, its own memory with its stack and heap, its open
          files, a process ID or <em>PID</em>, and the ID of its <em>parent</em>, the process that started it. The
          kernel switches the processor between processes many times a second, so each seems to run on its own, and it
          gives each its own memory: the same address in two processes holds two different bytes, so one cannot read or
          wreck another&rsquo;s. <Code>ps</Code> lists them.
        </p>
      </Definition>
      <Definition term="fork, exec and wait">
        <p>
          A process starts another in three steps. <Code>fork()</Code> makes a copy of the process that calls it, the{" "}
          <em>child</em>, with a copy of its memory and the same open files; it returns twice, the child&rsquo;s PID in
          the parent and 0 in the child. <Code>exec</Code> replaces the program a process runs with another, keeping its
          PID and its open files. <Code>wait</Code> makes the parent pause until a child ends, and hands it the
          child&rsquo;s <em>exit status</em>. A shell runs every command this way: fork, then exec in the child, then
          wait in the parent. The child also starts with a copy of its parent&rsquo;s environment variables, such as{" "}
          <Code>PATH</Code>, and nothing it changes reaches the parent: which is why a virtual environment&rsquo;s{" "}
          <Code>activate</Code> script is run with <Code>source</Code>, inside the shell, and not as a command.
        </p>
      </Definition>
      <Example name="Two copies of one program">
        <CodeBlock label="In C">{`#include <stdio.h>
#include <sys/wait.h>
#include <unistd.h>

int main(void) {
    int x = 1;
    pid_t pid = fork();
    if (pid == 0) {
        x = 2;
        printf("child: x is %d\\n", x);
        return 0;
    }
    waitpid(pid, NULL, 0);
    printf("parent: x is %d\\n", x);
    return 0;
}`}</CodeBlock>
        <p>
          It prints <Code>child: x is 2</Code>, then <Code>parent: x is 1</Code>. After the fork there are two processes
          running the same code, each with its own <Code>x</Code>; only <Code>pid</Code> tells them apart. The parent
          waits, so the child always prints first.
        </p>
      </Example>
      <Interactive name="The process table">
        <p className="text-body text-ink-secondary">
          Step through what Linux does when a shell runs a command: the processes, their parents, the programs they run,
          their state and where their first three file descriptors lead. Try Ctrl-C, then the pipeline, and watch the
          descriptors change before each child starts its program.
        </p>
        <ProcessTable />
      </Interactive>
      <Check>
        <p>Why does a shell fork before it execs, rather than just exec the command itself?</p>
        <Answer>
          <p>
            exec replaces the program of the process that calls it. If the shell called it, the shell would turn into
            the command, and when the command ended there would be no shell left to read the next one. Forking first
            means the child becomes the command, and the parent stays a shell.
          </p>
        </Answer>
      </Check>
      <Slot id="proc-fork" />

      <Definition term="Exit status and signals">
        <p>
          A process ends by exiting, with a status from 0 to 255, 0 meaning success, or it is stopped by a{" "}
          <em>signal</em>, a numbered message from the kernel. A program can catch most signals and do something first,
          such as saving its work; <Code>SIGKILL</Code> cannot be caught. A shell shows a process killed by signal{" "}
          <Code>n</Code> as the exit status <Code>128 + n</Code>.
        </p>
      </Definition>
      <Table
        label="Some common signals"
        columns={["Signal", "Number", "Sent by", "$? if it kills"]}
        rows={[
          [<Code key="int">SIGINT</Code>, "2", "Ctrl-C at the terminal", "130"],
          [<Code key="kill">SIGKILL</Code>, "9", <Code key="k9">kill -9</Code>, "137"],
          [<Code key="segv">SIGSEGV</Code>, "11", "the kernel, on a bad memory access", "139"],
          [<Code key="term">SIGTERM</Code>, "15", <Code key="kt">kill</Code>, "143"],
        ]}
      />
      <Gap>
        <p>
          <Code>kill</Code> sends <Code>SIGTERM</Code>, a request a program can answer by tidying up first; reach for{" "}
          <Code>kill -9</Code> only when that fails, since nothing gets saved. And an exit status is one byte:{" "}
          <Code>exit(256)</Code> reports 0, success, because only the status modulo 256 is kept.
        </p>
      </Gap>
      <Slot id="proc-signals" />

      <h2 className="text-h4">Files and permissions</h2>
      <Definition term="File descriptors">
        <p>
          Each process has a table of the files it has open, and reaches each through its number there, a{" "}
          <em>file descriptor</em>. Every process starts with 0, 1 and 2 open, its standard input, output and error, and
          opening a file takes the lowest number free. Everything is read and written this way, files, pipes, terminals
          and network connections alike, and a Python file object wraps one: <Code>f.fileno()</Code> gives its number.
        </p>
      </Definition>
      <Principle name="Redirection rearranges descriptors">
        <p>
          A redirection is done by the shell in the child, after the fork and before the exec, from left to right.{" "}
          <Code>&gt; out.txt</Code> opens the file and puts it at descriptor 1, and <Code>2&gt;&amp;1</Code> makes
          descriptor 2 a copy of whatever 1 is <em>at that moment</em>. So <Code>cmd &gt; out.txt 2&gt;&amp;1</Code>{" "}
          sends both to the file, while <Code>cmd 2&gt;&amp;1 &gt; out.txt</Code> sends errors to where output went
          before, often the terminal or a pipe, and only output to the file.
        </p>
      </Principle>
      <Slot id="fs-fds" />

      <Definition term="Permissions">
        <p>
          Every file has an owner and a group, and nine permission bits: read, write and execute, <Code>rwx</Code>, for
          its owner, then its group, then everyone else. <Code>ls -l</Code> shows them as <Code>rwxr-x---</Code>, and
          each group of three is one octal digit, with r worth 4, w worth 2 and x worth 1, so that is 750. On a
          directory, r lets you list the names in it, w lets you add or remove them, and x lets you go into it and reach
          what it holds. <Code>chmod 640 notes.txt</Code> sets all nine bits, and <Code>chmod u+x run.sh</Code> or{" "}
          <Code>chmod go-w notes.txt</Code> sets or clears a few.
        </p>
      </Definition>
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
      <TryIt id="proc-try-modes">
        <p>
          Run it. Each mode&rsquo;s three octal digits become three groups of <Code>rwx</Code>, and the last two lines
          are what a new file gets with umask 022 and a new directory with umask 077.
        </p>
      </TryIt>
      <Gap>
        <p>
          A script needs its x bit to be run by name: <Code>./train.sh</Code> fails with &ldquo;Permission denied&rdquo;
          until <Code>chmod u+x train.sh</Code>, though <Code>bash train.sh</Code> works, since then bash is the program
          run and the script is only read. And a file&rsquo;s own bits are not the whole story: to reach it you need x
          on every directory on its path.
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

      <Next>
        <NextLesson id="la-vectors">
          Linear algebra begins: vectors, lists of numbers that can be added, scaled and measured, from which every
          model in machine learning is built.
        </NextLesson>
        <p>
          <strong className="font-medium">Concurrency.</strong> Processes share nothing unless they arrange to; the
          threads of one process share all its memory, which makes them quicker to start and to talk to, and much easier
          to get wrong.
        </p>
        <p>
          <strong className="font-medium">Containers and training jobs.</strong> A container is a group of processes
          given their own view of the files, the process IDs and the network. A training job on a cluster runs as many
          processes, one for each GPU, and a well-written one catches <Code>SIGTERM</Code> to save a checkpoint before
          its machine is taken away.
        </p>
      </Next>
    </>
  );
}

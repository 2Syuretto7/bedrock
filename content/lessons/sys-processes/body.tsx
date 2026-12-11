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

/** Computer systems, lesson 12: processes, how they start and end, and the signals that stop them. */
export default function Body() {
  return (
    <>
      <p>
        The last lesson gave every process an address space of its own. Linux runs hundreds of them at once, your shell,
        your editor, a Python script, a training job, and keeps each from seeing or spoiling the others. This lesson
        looks at a program as the operating system sees it: a process, started by another, which reports how it ended,
        and which can be stopped by a signal, or catch one and tidy up first.
      </p>

      <h2 className="text-h4">Processes</h2>
      <Definition term="Process">
        <p>
          A <em>process</em> is a program while it runs: its code, its own memory with its stack and heap, its open
          files, a process ID or <em>PID</em>, and the ID of its <em>parent</em>, the process that started it. The
          kernel switches the processor between processes many times a second, so each seems to run on its own, and each
          has its own address space, so one cannot read or wreck another&rsquo;s memory.
        </p>
      </Definition>
      <Definition term="fork, exec and wait">
        <p>
          A process starts another in three steps. <Code>fork()</Code> makes a copy of the process that calls it, the{" "}
          <em>child</em>, with a copy of its address space and the same open files; it returns twice, the child&rsquo;s
          PID in the parent and 0 in the child. The copy is quick, however large the process: the kernel copies only the
          page table, marks every page read-only in both, and copies a page only when one of them writes to it, which is
          called <em>copy on write</em>. <Code>exec</Code> replaces the program a process runs with another, keeping its
          PID and its open files. <Code>wait</Code> makes the parent pause until a child ends, and hands it the
          child&rsquo;s <em>exit status</em>. A shell runs every command this way: fork, then exec in the child, then
          wait in the parent.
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

      <Definition term="Exit status">
        <p>
          A process that ends by itself, by returning from <Code>main</Code> or calling <Code>exit</Code>, gives an{" "}
          <em>exit status</em> from 0 to 255: 0 for success, anything else for a failure the program numbers as it
          likes. A shell keeps the last one in <Code>$?</Code>, and acts on it: <Code>a &amp;&amp; b</Code> runs{" "}
          <Code>b</Code> only if <Code>a</Code> succeeded, and <Code>a || b</Code> only if it failed, which is how a
          script stops at the first step that goes wrong.
        </p>
      </Definition>
      <Gap>
        <p>
          The status is one byte, so only the number given modulo 256 is kept: <Code>exit(256)</Code> reports 0,
          success, the very opposite of what was meant.
        </p>
      </Gap>
      <Slot id="proc-status" />

      <h2 className="text-h4">Signals</h2>
      <Definition term="Signal">
        <p>
          A <em>signal</em> is a numbered message the kernel delivers to a process, sent by another process, by the
          terminal, or by the kernel itself. Each has a <em>default action</em>, for most of them ending the process at
          once. A shell shows a process killed by signal <Code>n</Code> as the exit status <Code>128 + n</Code>.
        </p>
        <Table
          label="Some common signals"
          columns={["Signal", "Number", "Sent when", "$? if it kills"]}
          rows={[
            [<Code key="hup">SIGHUP</Code>, "1", "the terminal closes", "129"],
            [<Code key="int">SIGINT</Code>, "2", "Ctrl-C is pressed at the terminal", "130"],
            [<Code key="kill">SIGKILL</Code>, "9", <Code key="k9">kill -9</Code>, "137"],
            [<Code key="segv">SIGSEGV</Code>, "11", "the kernel refuses a memory access", "139"],
            [<Code key="pipe">SIGPIPE</Code>, "13", "a process writes to a pipe no process reads", "141"],
            [<Code key="term">SIGTERM</Code>, "15", <Code key="kt">kill</Code>, "143"],
          ]}
        />
      </Definition>
      <Slot id="proc-signals" />

      <Principle name="Handlers">
        <p>
          A process may replace a signal&rsquo;s default action with a <em>handler</em>, a function the kernel runs when
          the signal arrives, or tell the kernel to ignore it. In C, <Code>signal(SIGTERM, on_term)</Code> makes{" "}
          <Code>on_term</Code> the handler and <Code>signal(SIGTERM, SIG_IGN)</Code> ignores it; a shell script uses{" "}
          <Code>trap &apos;commands&apos; TERM</Code>, and <Code>trap &quot;&quot; TERM</Code> ignores it. Python
          installs a handler for <Code>SIGINT</Code> that raises <Code>KeyboardInterrupt</Code>, so Ctrl-C unwinds
          through every <Code>finally</Code>. Two signals can be neither caught nor ignored: <Code>SIGKILL</Code> ends
          the process and <Code>SIGSTOP</Code> pauses it, whatever it wants.
        </p>
      </Principle>
      <Example name="Saving work before stopping">
        <CodeBlock label="In C">{`#include <signal.h>
#include <stdio.h>

static volatile sig_atomic_t stopping = 0;

static void on_term(int sig) {
    stopping = 1;
}

int main(void) {
    signal(SIGTERM, on_term);
    for (int step = 0; !stopping; step++) {
        /* one step of training */
    }
    puts("saving a checkpoint");
    return 0;
}`}</CodeBlock>
        <p>
          The handler only sets a flag, since it may run between any two instructions of the loop; the loop sees the
          flag, finishes its step and saves. A training job on a cluster does exactly this when its machine is about to
          be taken away.
        </p>
      </Example>
      <Gap>
        <p>
          <Code>kill</Code> sends <Code>SIGTERM</Code>, a request a program can answer by tidying up first; reach for{" "}
          <Code>kill -9</Code> only when that fails, since nothing gets saved.
        </p>
      </Gap>
      <TryIt id="proc-try-interrupt">
        <p>
          Run it. The program raises <Code>KeyboardInterrupt</Code> itself, as Python&rsquo;s handler would on Ctrl-C,
          and the <Code>finally</Code> still saves before the exception reaches the caller. Against <Code>SIGKILL</Code>
          , no <Code>finally</Code> would run.
        </p>
      </TryIt>
      <Slot id="proc-handlers" />

      <Next>
        <NextLesson id="sys-files">
          Files and permissions: the descriptors through which a process reaches its files, the system calls behind
          every read and write, and the permission bits that decide who may do what.
        </NextLesson>
        <p>
          <strong className="font-medium">Concurrency.</strong> Processes share nothing unless they arrange to; the
          threads of one process share all its memory, which makes them quicker to start and to talk to, and much easier
          to get wrong.
        </p>
      </Next>
    </>
  );
}

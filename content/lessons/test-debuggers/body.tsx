import {
  Answer,
  Check,
  Definition,
  Example,
  Gap,
  Interactive,
  Next,
  Picture,
  Principle,
} from "@/components/lesson/blocks";
import { NextLesson } from "@/components/lesson/next-lesson";
import { Code, CodeBlock } from "@/components/lesson/code-block";
import { TryIt } from "@/components/lesson/code-question";
import { Slot } from "@/components/lesson/slot";
import { PdbSession } from "@/components/viz/lazy";

/** Testing, profiling and debugging, lesson 4: pdb, then the frames of a crash, then a process that hangs. */
export default function Body() {
  return (
    <>
      <p>
        Printing what a program holds answers one question a run, and the next question needs another edit and another
        run, which hurts when a run takes an hour. A debugger stops the program and lets you ask it anything, there and
        then. This lesson uses three kinds of stop: a line you choose, the moment of a crash, and a process that has
        stopped moving on its own.
      </p>

      <h2 className="text-h4">Stopping and stepping</h2>
      <Definition term="pdb">
        <p>
          Python&rsquo;s own debugger. Put <Code>breakpoint()</Code> on a line and the program stops there with a{" "}
          <Code>(Pdb)</Code> prompt; <Code>python -m pdb prog.py</Code> stops before the first line;{" "}
          <Code>pytest --pdb</Code> opens it where a test fails, and <Code>pytest --trace</Code> at the start of each
          test. Setting <Code>PYTHONBREAKPOINT=0</Code> turns every <Code>breakpoint()</Code> off, so one left in by
          mistake cannot stall a server waiting for a keyboard that is not there.
        </p>
      </Definition>
      <Principle name="The commands">
        <p>
          pdb shows the line it stands on after <Code>-&gt;</Code>, and that line has not run yet. <Code>n</Code> (next)
          runs it, calls and all, and stops at the next line of the same function; <Code>s</Code> (step) goes into a
          call instead; <Code>r</Code> (return) runs on to the end of the function; <Code>c</Code> (continue) runs until
          the next breakpoint. <Code>b 12</Code>, <Code>b train.py:12</Code> or <Code>b load</Code> sets a breakpoint,
          and <Code>b 12, loss &gt; 100</Code> stops there only when the condition holds. <Code>p</Code> and{" "}
          <Code>pp</Code> print any expression, <Code>l</Code> and <Code>ll</Code> list the code, and <Code>w</Code>{" "}
          (where) prints the stack, with <Code>u</Code> and <Code>d</Code> to move up to a caller and back down.
        </p>
      </Principle>
      <Interactive name="A pdb session">
        <p className="text-body text-ink-secondary">
          Step through two sessions on the same program, a command at a time: one stepping from{" "}
          <Code>breakpoint()</Code>, one opened on the frames a crash left. The program marks the line pdb stands on.
        </p>
        <PdbSession />
      </Interactive>
      <Gap>
        <p>
          A name that is also a command is read as the command: typing <Code>n</Code> to see a variable called{" "}
          <Code>n</Code> runs the next line instead. Write <Code>p n</Code>. And <Code>s</Code> on a line with no call
          does what <Code>n</Code> does, so step only where there is a call worth entering.
        </p>
      </Gap>
      <Check>
        <p>
          A loop runs 10,000 times and goes wrong only when <Code>batch</Code> is empty, somewhere past the 9,000th
          pass. What is the quickest way to stop there in pdb?
        </p>
        <Answer>
          <p>
            A conditional breakpoint on a line inside the loop, such as <Code>b 31, len(batch) == 0</Code>, then{" "}
            <Code>c</Code>. Pressing <Code>c</Code> 9,000 times, or stepping, would take all day.
          </p>
        </Answer>
      </Check>
      <Slot id="db-pdb" />

      <h2 className="text-h4">After a crash</h2>
      <Definition term="Post-mortem debugging">
        <p>
          An exception carries its traceback, and the traceback keeps every frame it passed through, each with all its
          variables. A post-mortem debugger opens those frames after the crash: <Code>python -i prog.py</Code> keeps
          Python open when the program dies, and <Code>import pdb; pdb.pm()</Code> opens pdb at the line that raised.{" "}
          <Code>python -m pdb</Code> and <Code>pytest --pdb</Code> do the same on their own. Nothing can run further,
          but <Code>w</Code>, <Code>u</Code>, <Code>d</Code> and <Code>p</Code> read everything.
        </p>
      </Definition>
      <TryIt id="db-try-frames">
        <p>
          Run it: the frames of a crash, outermost first, each with its line and its variables. Which frame tells you
          which row was bad, and which tells you how far loading got?
        </p>
      </TryIt>
      <Principle name="Core dumps">
        <p>
          A crash in native code, a C++ extension or a CUDA kernel, kills the whole process with a signal such as{" "}
          <Code>SIGSEGV</Code>, and leaves no Python traceback. If <Code>ulimit -c unlimited</Code> allows it, the
          operating system writes the process&rsquo;s memory to a <em>core dump</em>, and <Code>gdb ./prog core</Code>{" "}
          opens it: <Code>bt</Code> prints the backtrace, <Code>frame 3</Code> moves to a frame, and{" "}
          <Code>info locals</Code> and <Code>p</Code> read it. Names and line numbers come from debug information,
          compiled in with <Code>-g</Code>; a CMake build with <Code>-DCMAKE_BUILD_TYPE=RelWithDebInfo</Code> keeps{" "}
          <Code>-O2</Code> and adds <Code>-g</Code>. For the Python half, <Code>python -X faulthandler</Code> prints the
          Python stack of every thread when the interpreter is killed this way.
        </p>
      </Principle>
      <Example name="A core dump in gdb">
        <CodeBlock label="terminal">{`$ ulimit -c unlimited
$ ./resize big.png
Segmentation fault (core dumped)
$ gdb ./resize core
(gdb) bt
#0  copy_row (dst=0x7f3a10000000, src=0x0, width=4096) at image.cc:41
#1  0x000055d1c2a0130e in resize (img=..., scale=2) at image.cc:88
#2  0x000055d1c2a01502 in main (argc=2, argv=0x7ffd6b7c1e48) at main.cc:17
(gdb) frame 1
(gdb) info locals`}</CodeBlock>
        <p>
          Frame 0 is where it died: <Code>src</Code> is a null pointer. Frame 1 is the caller, which passed it.
        </p>
      </Example>
      <Slot id="db-post" />

      <h2 className="text-h4">When it hangs</h2>
      <Principle name="A hang prints nothing">
        <p>
          A process stuck waiting, on a lock, a network peer or a queue that will never fill, raises nothing, so nothing
          prints a traceback. Ask it for its stack while it waits. <Code>py-spy dump --pid 1234</Code> reads the Python
          stack of every thread of a running process from outside, without stopping it or changing it.{" "}
          <Code>gdb -p 1234</Code> attaches and stops it while you look, and <Code>thread apply all bt</Code> shows
          every thread&rsquo;s native frames; <Code>python -m pdb -p 1234</Code>, new in Python 3.14, attaches pdb
          itself.
        </p>
      </Principle>
      <Definition term="faulthandler">
        <p>
          A standard-library module that prints Python stacks from inside the process, even when it is stuck.{" "}
          <Code>faulthandler.dump_traceback_later(600)</Code> is a watchdog: if the program is still running 600 seconds
          later, it prints every thread&rsquo;s stack, and calling it again at each step moves the deadline on.{" "}
          <Code>faulthandler.register(signal.SIGUSR1)</Code> prints them whenever the process gets that signal, from{" "}
          <Code>kill -USR1 1234</Code>, and lets it carry on.
        </p>
      </Definition>
      <TryIt id="db-try-dump">
        <p>
          Run it: the stack faulthandler prints, most recent call first. Here it is asked at once; a watchdog would ask
          only once a step had taken too long.
        </p>
      </TryIt>
      <Picture>
        <p>
          A crash is a car in a ditch: the skid marks, the traceback, say how it got there. A hang is a car stopped at a
          green light with the engine running. Nothing is broken that you can see, so you have to look inside and ask
          the driver what they are waiting for.
        </p>
      </Picture>
      <Check>
        <p>
          A training job on 64 processes stops making progress. py-spy shows 63 of them in <Code>all_reduce</Code> and
          one in <Code>read_shard</Code>. Which process do you look at, and why?
        </p>
        <Answer>
          <p>
            The one in <Code>read_shard</Code>. An all-reduce finishes only when every process joins it, so 63 waiting
            in it is the symptom; the one that never arrived is the cause.
          </p>
        </Answer>
      </Check>
      <Slot id="db-hangs" />

      <Next>
        <NextLesson id="test-profiling">
          Profiling time and memory: where a program spends its time, from cProfile&rsquo;s exact counts and from
          sampling profilers and flame graphs, and where its memory goes, with tracemalloc and the reference cycles that
          keep objects alive.
        </NextLesson>
        <p>
          <strong className="font-medium">Debugging at a lab.</strong> A training run that dies at step 80,000 is
          restarted from its last checkpoint with a breakpoint just before, or its crash dump is read in gdb. A run that
          hangs across hundreds of GPUs is diagnosed with py-spy dump on every process, looking for the straggler.
        </p>
      </Next>
    </>
  );
}

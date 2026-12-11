import { Answer, Check, Definition, Example, Gap, Interactive, Next, Principle } from "@/components/lesson/blocks";
import { NextLesson } from "@/components/lesson/next-lesson";
import { Code, CodeBlock } from "@/components/lesson/code-block";
import { TryIt } from "@/components/lesson/code-question";
import { Slot } from "@/components/lesson/slot";
import { PathSearch } from "@/components/viz/lazy";

/** Computer systems, lesson 14: the environment a process inherits, how a command is found, and the tools that watch processes. */
export default function Body() {
  return (
    <>
      <p>
        Two things are left to see about a running program: what it is told when it starts, and how you watch it and
        stop it once it is running. Both come down to what the last three lessons built: processes that fork and exec,
        each with its own copy of what its parent had.
      </p>

      <h2 className="text-h4">The environment</h2>
      <Definition term="Environment">
        <p>
          Every process has an <em>environment</em>: a list of <Code>NAME=value</Code> strings such as{" "}
          <Code>HOME=/home/arnav</Code> and <Code>PATH=/usr/local/bin:/usr/bin:/bin</Code>. fork copies it and exec
          keeps it, so a child starts with a copy of its parent&rsquo;s, and nothing the child changes reaches the
          parent. In a shell, <Code>X=1</Code> makes a shell variable that only the shell sees, <Code>export X</Code>{" "}
          puts it in the environment its children inherit, and <Code>X=1 cmd</Code> puts it in one command&rsquo;s
          environment alone. Python reads and changes its own as the dictionary <Code>os.environ</Code>.
        </p>
      </Definition>
      <Gap>
        <p>
          This is why a virtual environment&rsquo;s <Code>activate</Code> script is run with <Code>source</Code>, inside
          the shell, and not as a command: it changes <Code>PATH</Code>, and as a child process its change would vanish
          when it ended.
        </p>
      </Gap>
      <Slot id="env-vars" />

      <Principle name="How a command is found">
        <p>
          A command with a slash in its name, such as <Code>./train</Code>, is run from that path. Any other name is
          looked for in each folder of <Code>PATH</Code>, from left to right, and the first file of that name with its x
          bit set runs; <Code>command -v train</Code> shows which. The current folder is not searched unless it is on{" "}
          <Code>PATH</Code>. No match at all is <Code>command not found</Code>, status 127; a match without its x bit is{" "}
          <Code>Permission denied</Code>, status 126.
        </p>
      </Principle>
      <Interactive name="Finding a command">
        <p className="text-body text-ink-secondary">
          Choose a PATH and a command, and follow bash from folder to folder: what it finds in each, which program runs,
          or the error and the exit status when none can.
        </p>
        <PathSearch />
      </Interactive>
      <Principle name="Scripts and #!">
        <p>
          When exec is given a file that starts with <Code>#!</Code>, the <em>shebang</em>, the kernel runs the program
          named on that line with the file&rsquo;s path as its argument. <Code>#!/bin/sh</Code> runs a script with sh,
          and <Code>#!/usr/bin/env python3</Code> runs env, which finds <Code>python3</Code> on <Code>PATH</Code>, so
          the script uses whichever Python is active, a virtual environment&rsquo;s included.
        </p>
      </Principle>
      <Check>
        <p>
          Why might a script start with <Code>#!/usr/bin/env python3</Code> rather than <Code>#!/usr/bin/python3</Code>?
        </p>
        <Answer>
          <p>
            Python is not installed at the same place on every computer, and with a virtual environment active the right
            one is not in <Code>/usr/bin</Code> at all. env looks <Code>python3</Code> up on <Code>PATH</Code>, as the
            shell would, so the script runs with the Python you would get by typing <Code>python3</Code>.
          </p>
        </Answer>
      </Check>
      <Slot id="env-path" />

      <h2 className="text-h4">Process tools</h2>
      <Definition term="ps and top">
        <p>
          <Code>ps</Code> prints a snapshot of processes, and <Code>ps -ef</Code> lists every one on the computer;{" "}
          <Code>top</Code> shows them refreshed every few seconds, busiest first. Each row gives a PID, the
          parent&rsquo;s PID, the memory in use and a state: <Code>R</Code> running or ready, <Code>S</Code> sleeping,{" "}
          <Code>T</Code> stopped and <Code>Z</Code> a <em>zombie</em>, a process that has exited but whose parent has
          not yet called <Code>wait</Code> to collect its status.
        </p>
        <CodeBlock label="ps -o pid,ppid,stat,rss,comm">{`    PID    PPID STAT   RSS COMMAND
   4087    4001 Ss    5120 bash
   4120    4087 Sl  786432 python3
   4140    4087 R+    3968 ps`}</CodeBlock>
      </Definition>
      <Slot id="pt-watch" />

      <Principle name="/proc">
        <p>
          ps and top read everything from <Code>/proc</Code>, a folder the kernel makes up as it is read. In{" "}
          <Code>/proc/4120/</Code>, <Code>status</Code> lists the process&rsquo;s name, state, parent and memory,{" "}
          <Code>cmdline</Code> its command line, <Code>environ</Code> its environment, <Code>fd/</Code> its open
          descriptors and <Code>maps</Code> its regions. VmSize in <Code>status</Code> counts all it has mapped, and
          VmRSS only the pages in real memory, often far less.
        </p>
      </Principle>
      <Example name="What a process has open">
        <CodeBlock label="ls -l /proc/4120/fd, shortened">{`0 -> /dev/pts/0
1 -> /home/arnav/work/train.log
2 -> /dev/pts/0
3 -> /home/arnav/data/shard-07.bin`}</CodeBlock>
        <p>
          This job was started with its output sent to a log, and has a data file open at descriptor 3, the lowest
          number free when it opened it.
        </p>
      </Example>
      <Slot id="pt-proc" />

      <Principle name="Stopping processes">
        <p>
          <Code>kill 4120</Code> sends <Code>SIGTERM</Code>, which a program can catch to save its work;{" "}
          <Code>kill -9 4120</Code> sends <Code>SIGKILL</Code>, which nothing survives, for when that fails.{" "}
          <Code>pgrep python</Code> prints the PIDs of processes by name and <Code>pkill python</Code> signals them. In
          a shell, <Code>$!</Code> is the PID of the last command started with <Code>&amp;</Code>, and <Code>wait</Code>{" "}
          collects its status.
        </p>
      </Principle>
      <TryIt id="env-try-environ">
        <p>
          Run it. The editor&rsquo;s Python has an environment of its own, with a PATH; a variable set in{" "}
          <Code>os.environ</Code> is there until it is deleted, and would be passed to any process it started.
        </p>
      </TryIt>
      <Slot id="pt-stop" />

      <Next>
        <NextLesson id="la-vectors">
          Linear algebra begins: vectors, lists of numbers that can be added, scaled and measured, from which every
          model in machine learning is built.
        </NextLesson>
        <p>
          <strong className="font-medium">Containers and training jobs.</strong> A container is a group of processes
          given their own view of the files, the process IDs and the network, with an environment of their own. A
          training job on a cluster is many processes, one for each GPU, watched and stopped with exactly these tools.
        </p>
      </Next>
    </>
  );
}

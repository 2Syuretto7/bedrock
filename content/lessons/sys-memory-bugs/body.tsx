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
import { SanitiserReport } from "@/components/viz/lazy";

/** Computer systems, lesson 9: the four memory bugs, and the tools that find them. */
export default function Body() {
  return (
    <>
      <p>
        The stack and the heap left one rule to the programmer: give back every block from <Code>malloc</Code>, once,
        and touch none of it afterwards. C checks none of this, nor any index, so a mistake raises no error. This lesson
        names the four bugs that follow, sees why they are so hard to find by testing alone, and then turns on the tools
        that stop a program at the very line where one happens.
      </p>

      <h2 className="text-h4">Four memory bugs</h2>
      <Definition term="Memory bugs">
        <p>
          A <em>memory leak</em> is a block never freed: once nothing points to it, it can never be used or given back.
          A <em>double free</em> frees a block a second time. A <em>use after free</em> reads or writes a block after it
          is freed, through a pointer that still holds its address, which is said to <em>dangle</em>. A{" "}
          <em>buffer overflow</em> reads or writes past the end of a block on the heap, or of an array on the stack.
        </p>
      </Definition>
      <Principle name="Why they hide">
        <p>
          Each of the last three is undefined behaviour, so nothing promises what happens. A freed block often still
          holds its old bytes, so a use after free may print the right answer for months, until the allocator hands the
          block to something else. A double free can corrupt the allocator&rsquo;s own records and crash the program far
          from the bug. An overflow quietly changes whatever lies next in memory, which in a frame may be the address
          the function returns to: for decades, overflows of this kind let attackers run code of their own on other
          people&rsquo;s machines.
        </p>
      </Principle>
      <Check>
        <p>
          <Code>int *a = malloc(40); int *b = a; free(a);</Code> Is it safe to read <Code>b[0]</Code> now?
        </p>
        <Answer>
          <p>
            No. <Code>b</Code> holds the same address as <Code>a</Code>, so it points at the freed block too. Freeing a
            block makes every pointer to it dangle, however many there are, and a read through any of them is a use
            after free.
          </p>
        </Answer>
      </Check>
      <Slot id="mb-bugs" />

      <Principle name="Ownership">
        <p>
          The cure is a rule the program keeps for every block: one part of it <em>owns</em> the block, and only the
          owner frees it, once, after the last use by anyone. A function that returns a block from <Code>malloc</Code>{" "}
          hands ownership to its caller, and says so; a function given a pointer only borrows the block, and frees
          nothing. Setting a pointer to <Code>NULL</Code> once its block is freed means a later mistake follows NULL,
          which stops the program at once, and <Code>free(NULL)</Code> does nothing, so freeing it again is harmless.
        </p>
      </Principle>
      <Gap>
        <p>
          <Code>realloc</Code> may move a block: when it cannot grow in place it copies the bytes to a new block and
          frees the old one. Every other pointer into the old block now dangles, so after{" "}
          <Code>xs = realloc(xs, m)</Code> only <Code>xs</Code> may be used.
        </p>
      </Gap>
      <Picture>
        <p>
          A block is a hired room with one key-holder. Others may borrow the key to look in, but only the key-holder
          hands the room back, once, and after that nobody may walk in, however many copies of the key are still in
          their pockets.
        </p>
      </Picture>
      <Slot id="mb-ownership" />

      <h2 className="text-h4">Sanitisers</h2>
      <Definition term="AddressSanitizer">
        <p>
          Compiled with <Code>gcc -g -fsanitize=address prog.c</Code>, a program checks itself. Every block gets a zone
          of <em>poisoned</em> bytes around it, freed blocks stay poisoned for a while before they are handed out again,
          and every read and write first checks that its bytes are not poisoned. The first bad access stops the program
          with a report: the error&rsquo;s name, whether it was a read or a write and of how many bytes, the line it was
          on, where the address lies, and where the block was allocated and freed. <Code>-g</Code> gives the report its
          line numbers. The program runs about twice as slowly, which is fine for tests.
        </p>
      </Definition>
      <Example name="Reading a report">
        <CodeBlock label="AddressSanitizer's report, shortened">{`ERROR: AddressSanitizer: heap-buffer-overflow on address 0x502000000020
WRITE of size 4 at 0x502000000020 thread T0
    #0 0x55c8 in main prog.c:7
0x502000000020 is located 0 bytes after 16-byte region
allocated by thread T0 here:
    #0 0x7f11 in malloc
    #1 0x55c8 in main prog.c:5`}</CodeBlock>
        <p>
          Read it from the top: a write of an int on line 7, just past the end of a 16-byte block, which{" "}
          <Code>malloc</Code> gave out on line 5. Each list of frames is the call stack at that moment, innermost first,
          so frame #0 may be inside the library and the first line of your own file is the one to look at. A report on a
          local array says <Code>stack-buffer-overflow</Code> instead, and one on a freed block{" "}
          <Code>heap-use-after-free</Code>, with a third list saying where it was freed.
        </p>
      </Example>
      <Interactive name="A bug, caught">
        <p className="text-body text-ink-secondary">
          Choose a program and step through it, watching the heap&rsquo;s blocks, each in use or freed. At the bad step
          the program stops, and the report shows what AddressSanitizer prints, with the lines it points to.
        </p>
        <SanitiserReport />
      </Interactive>
      <Slot id="sn-asan" />

      <Principle name="Leaks, and Valgrind">
        <p>
          A leak breaks no access, so it is found when the program ends: LeakSanitizer, part of AddressSanitizer, then
          lists every block that nothing points to, as <Code>Direct leak of 300 byte(s) in 3 object(s)</Code> with the
          line that allocated them. <em>Valgrind</em> finds the same bugs another way: <Code>valgrind ./prog</Code> runs
          the program as it is, with no need to compile it again, on a simulated processor that checks every access.
          That makes it twenty or more times slower, but it works on a program whose source you cannot rebuild.
        </p>
      </Principle>
      <Gap>
        <p>
          A sanitiser only sees the accesses a run makes. A bug on a path the tests never take stays hidden, so
          sanitisers belong in the test suite, run on every change, where many runs take many paths. Every C program in
          Bedrock&rsquo;s own questions is compiled with them on, so none can lean on a bug that happens to work.
        </p>
      </Gap>
      <TryIt id="mb-try-checked">
        <p>
          Run it. Python checks for you what C leaves to the programmer: deleting a name does not free the list while
          another name refers to it, and an index past the end raises <Code>IndexError</Code> at once, where C would
          read or write whatever lies there.
        </p>
      </TryIt>
      <Slot id="sn-tools" />

      <Next>
        <NextLesson id="sys-compilation">
          Compiling and linking: what gcc does between a source file and a program that runs, in four steps, and how
          programs are put together from pieces compiled apart and from libraries.
        </NextLesson>
        <p>
          <strong className="font-medium">Ownership in the language.</strong> Rust and modern C++ make the compiler
          track which part of a program owns each block, so that leaks, double frees and use after free are refused
          before the program ever runs.
        </p>
      </Next>
    </>
  );
}

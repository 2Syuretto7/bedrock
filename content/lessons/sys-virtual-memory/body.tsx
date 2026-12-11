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
  Table,
} from "@/components/lesson/blocks";
import { NextLesson } from "@/components/lesson/next-lesson";
import { Code, CodeBlock } from "@/components/lesson/code-block";
import { TryIt } from "@/components/lesson/code-question";
import { Slot } from "@/components/lesson/slot";
import { PageTable } from "@/components/viz/lazy";

/** Computer systems, lesson 11: what a process's addresses hold, and how they become real memory. */
export default function Body() {
  return (
    <>
      <p>
        Since the lesson on pointers, an address has been a number for a byte in one long row of memory. Yet every
        process on a computer uses addresses in the same vast range, far beyond the memory the computer has, and none
        can see another&rsquo;s. The addresses a program uses are <em>virtual</em>: this lesson looks first at what a
        process keeps where, and then at how the processor and the kernel turn each address into a byte of real memory.
      </p>

      <h2 className="text-h4">The address space</h2>
      <Definition term="Address space">
        <p>
          A process&rsquo;s <em>address space</em> is the range of addresses it may use: on x86-64 Linux, 0 up to 2⁴⁷,
          128 TiB. Only a few <em>regions</em> of it are mapped, each a run of whole pages of 4096 bytes with its own
          permissions: <Code>r</Code> to read, <Code>w</Code> to write and <Code>x</Code> to run as code. From low
          addresses to high:
        </p>
        <Table
          label="The regions of a process's address space, from low addresses to high"
          columns={["Region", "Holds", "Allows"]}
          rows={[
            ["Code", "the program's machine code, its text section", <Code key="c">r-x</Code>],
            ["Read-only data", "string literals and constants", <Code key="r">r--</Code>],
            [
              "Data",
              "globals and statics: those with a value, and those starting at zero (bss)",
              <Code key="d">rw-</Code>,
            ],
            ["Heap", "blocks from malloc, growing upwards", <Code key="h">rw-</Code>],
            ["Mappings", "shared libraries such as libc, and large blocks from malloc", <Code key="m">r-x, rw-</Code>],
            ["Stack", "a frame for each call, near the top, growing down", <Code key="s">rw-</Code>],
          ]}
        />
        <p>
          Nothing is mapped at address 0, which is what makes <Code>NULL</Code> safe to use as &ldquo;no address&rdquo;.
          The letters nm printed in the last lesson say where each symbol goes: <Code>T</Code> into code, <Code>D</Code>{" "}
          and <Code>B</Code> into data.
        </p>
      </Definition>
      <Example name="Reading a process's maps">
        <CodeBlock label="cat /proc/self/maps, shortened">{`555d26f3e000-555d26f3f000 r-xp 00001000 fe:00 713491   /usr/bin/cat
555d26f41000-555d26f42000 rw-p 00003000 fe:00 713491   /usr/bin/cat
555d41cd4000-555d41d16000 rw-p 00000000 00:00 0        [heap]
7fa2aae28000-7fa2aafb1000 r-xp 00028000 fe:00 44       /usr/lib/x86_64-linux-gnu/libc.so.6
7ffcfe591000-7ffcfe5b5000 rw-p 00000000 00:00 0        [stack]`}</CodeBlock>
        <p>
          Each line is a region: its start and end in hex, the end being the first address past it, then its
          permissions, <Code>p</Code> for private to this process, and the file it maps, if any.{" "}
          <Code>/proc/&lt;pid&gt;/maps</Code> lists any process&rsquo;s regions, and <Code>/proc/self</Code> is always
          the process reading it. The heap here runs for <Code>0x42000</Code> bytes, 66 pages.
        </p>
      </Example>
      <Principle name="Every process has its own">
        <p>
          Two processes may use the very same address for different things, and nothing one writes there can change the
          other&rsquo;s. Each run also places its regions at new random addresses, called{" "}
          <em>address space layout randomisation</em> or <em>ASLR</em>, so an attack that needs to know where libc or
          the stack lies has to guess.
        </p>
      </Principle>
      <Check>
        <p>Why are string literals kept in a region that cannot be written?</p>
        <Answer>
          <p>
            A literal is part of the program, the same each time the line runs, and the compiler may let two equal
            literals share their bytes. If a write could change one, every later use would see the change, so the page
            is mapped <Code>r--</Code> and a write to it is stopped at once.
          </p>
        </Answer>
      </Check>
      <Slot id="as-regions" />

      <Principle name="Segmentation faults">
        <p>
          An access outside every region, or one its region forbids, such as reading through <Code>NULL</Code>, writing
          to code or running the stack, is refused: the kernel sends the process <Code>SIGSEGV</Code>, a{" "}
          <em>segmentation fault</em>. A page left unmapped just below the stack turns runaway recursion into one too.
        </p>
      </Principle>
      <Gap>
        <p>
          Permissions guard whole regions, never single blocks. Writing one byte past a heap block lands in the next
          block, inside the same <Code>rw-</Code> region, so nothing stops it: that is why Memory bugs needed
          sanitisers.
        </p>
      </Gap>
      <Slot id="as-maps" />

      <h2 className="text-h4">Pages and page tables</h2>
      <Definition term="Virtual memory">
        <p>
          Real memory is cut into <em>frames</em> of 4096 bytes, and each process&rsquo;s address space into{" "}
          <em>pages</em> of the same size. Each process has a <em>page table</em>, kept by the kernel, that maps each of
          its pages to a frame, with the page&rsquo;s permissions and whether it is in memory at all. Because a page is
          2¹² bytes, an address splits in two: its low twelve bits, <Code>address &amp; 0xfff</Code>, are the{" "}
          <em>offset</em> within its page, and the rest, <Code>address &gt;&gt; 12</Code>, is the <em>page number</em>.
          Translation replaces the page number with the frame&rsquo;s and keeps the offset.
        </p>
      </Definition>
      <Example name="One translation">
        <p>
          A heap address <Code>0x5561c2a1d2a0</Code> is page <Code>0x5561c2a1d</Code>, offset <Code>0x2a0</Code>. If the
          page table puts that page in frame <Code>0x3b7c2</Code>, the byte is at the physical address{" "}
          <Code>0x3b7c22a0</Code>: the frame&rsquo;s number, then the same three hex digits of offset.
        </p>
      </Example>
      <Principle name="The MMU and the TLB">
        <p>
          The processor&rsquo;s <em>memory management unit</em>, the MMU, translates every access in hardware, reading
          the page table the kernel wrote. On x86-64 the table is a tree four levels deep, so a translation costs four
          reads of memory; the <em>TLB</em>, a small cache of recent translations, saves almost all of them. Code that
          leaps about a large array misses the TLB often, and runs slowly for it.
        </p>
      </Principle>
      <Interactive name="Addresses, translated">
        <p className="text-body text-ink-secondary">
          Choose a process, the address of something in it, and an access. The address splits into a page and an offset,
          the page table gives the page&rsquo;s frame, and the access goes ahead, brings a page in, or stops with a
          segmentation fault. Both processes run the same program: compare where each keeps its things, and which frames
          they share.
        </p>
        <PageTable />
      </Interactive>
      <Slot id="vm-pages" />

      <Principle name="Page faults">
        <p>
          When the page table has no frame for a page, or forbids the access, the MMU raises a <em>page fault</em> and
          the kernel takes over. If the page belongs to a region and the access is allowed, the kernel brings the page
          in, a frame of zeros for the heap or stack, or the page&rsquo;s bytes read from its file, records the frame in
          the page table, and runs the access again; the program never knows. Otherwise it sends <Code>SIGSEGV</Code>.
          So memory is given only when touched: a <Code>malloc</Code> of a gigabyte costs nothing until its pages are
          written. When real memory runs short, the kernel writes pages that have not been used for a while to a{" "}
          <em>swap</em> area on disk and reuses their frames, and a later touch faults them back in, a thousand times
          more slowly.
        </p>
      </Principle>
      <Principle name="mmap">
        <p>
          The system call <Code>mmap</Code> adds a region to the address space: fresh zeroed memory, as{" "}
          <Code>malloc</Code> asks for a large block, or the bytes of a file, read by ordinary loads as their pages are
          touched. Shared libraries are files mapped this way. Their code is never written, so every process&rsquo;s
          page table points at the same frames: one copy of libc serves every program on the computer.
        </p>
      </Principle>
      <Picture>
        <p>
          A page table is a hotel&rsquo;s register. Every guest is told they are in room 12, and every guest&rsquo;s
          room 12 is a different real room; a room is made up only when a guest first walks in, and the register says
          which doors are locked to them.
        </p>
      </Picture>
      <TryIt id="vm-try-split">
        <p>
          Run it. Shifting right by twelve and masking the low twelve bits split each address exactly as{" "}
          <Code>divmod</Code> by 4096 does, and in hex the offset is always the last three digits.
        </p>
      </TryIt>
      <Slot id="vm-faults" />

      <Next>
        <NextLesson id="sys-processes">
          Processes and signals: how one process starts another, with fork giving the child a copy of the whole address
          space, shared page by page until either writes, and how processes are stopped and report how they ended.
        </NextLesson>
        <p>
          <strong className="font-medium">Memory and the GPU.</strong> A GPU has its own memory and its own page tables,
          and training a large model is often a matter of moving pages of weights between it and the computer&rsquo;s
          memory at the right moments.
        </p>
      </Next>
    </>
  );
}

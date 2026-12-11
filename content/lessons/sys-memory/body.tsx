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
import { StackHeap } from "@/components/viz/lazy";

/** Computer systems, lesson 4: the stack and the heap. */
export default function Body() {
  return (
    <>
      <p>
        Every variable of a running program lives somewhere in memory, and C makes you decide how long it lives. A
        function&rsquo;s own variables are kept on the <em>stack</em> and vanish when it returns. Anything that must
        outlast the function, or whose size is known only once the program runs, goes on the <em>heap</em>, and stays
        there until the program gives it back. Most of the worst bugs in C come from mixing the two up, and the same two
        regions are at work, out of sight, under every Python program.
      </p>

      <h2 className="text-h4">The stack</h2>
      <Definition term="Stack frames">
        <p>
          When a function is called, a <em>frame</em> is pushed onto the stack: a block of memory holding its
          parameters, its local variables and the address of the instruction to go back to when it returns. When it
          returns, its frame is popped and the memory is used again by the next call. Calls finish in the reverse of the
          order they started, last in, first out, which is exactly how a stack works, and the frames of the calls still
          running are the call stack a traceback lists.
        </p>
      </Definition>
      <Principle name="A local variable lasts as long as its call">
        <p>
          A local variable exists only while its call is running. Each call has its own copy, so two calls of the same
          function, one inside the other, never share their locals, and a recursive function can have many frames at
          once, each with its own <Code>n</Code>. Pushing and popping a frame is just moving one pointer, the stack
          pointer, so it costs almost nothing.
        </p>
      </Principle>
      <Interactive name="Frames and blocks">
        <p className="text-body text-ink-secondary">
          Step through each program and watch the frames come and go on the stack, the newest on top, and the blocks on
          the heap. In the first, notice which memory survives when <Code>make</Code> returns; in the second, how deep
          the stack gets.
        </p>
        <StackHeap />
      </Interactive>
      <Check>
        <p>
          <Code>main</Code> calls <Code>f</Code>, which calls <Code>g</Code>, and <Code>g</Code> returns. Then{" "}
          <Code>f</Code> calls <Code>h</Code>. Can <Code>h</Code>&rsquo;s frame use the same memory <Code>g</Code>
          &rsquo;s did?
        </p>
        <Answer>
          <p>
            Yes. When <Code>g</Code> returned its frame was popped, so the top of the stack went back to just above{" "}
            <Code>f</Code>&rsquo;s frame, and <Code>h</Code>&rsquo;s frame is pushed in the same place. That is why a
            local variable starts with no value of its own: it holds whatever an earlier call left in those bytes.
          </p>
        </Answer>
      </Check>
      <Gap>
        <p>
          A pointer to a local variable is only good while its call runs. A function that returns <Code>&amp;x</Code>{" "}
          for one of its own locals returns the address of memory that the next call will reuse; gcc warns about it, and
          reading through that pointer later is undefined behaviour.
        </p>
      </Gap>
      <Slot id="mem-frames" />

      <Principle name="The stack is small">
        <p>
          The stack has a fixed size, 8 MiB by default on Linux, set when the program starts. Recursion that goes too
          deep, or a huge local array, runs past its end: a <em>stack overflow</em>, and the program is stopped with a
          segmentation fault. Python guards its own stack by counting calls, and raises <Code>RecursionError</Code> at
          about a thousand.
        </p>
      </Principle>
      <TryIt id="mem-try-depth">
        <p>
          Run it. Python&rsquo;s limit on the depth of calls prints first; 500 calls deep is well within it, and 5000 is
          not, so Python stops the recursion with an error rather than letting the stack overflow.
        </p>
      </TryIt>
      <Slot id="mem-depth" />

      <h2 className="text-h4">The heap</h2>
      <Definition term="malloc and free">
        <p>
          <Code>malloc(n)</Code>, from <Code>&lt;stdlib.h&gt;</Code>, finds <Code>n</Code> bytes on the heap that
          nothing else is using and returns their address, or <Code>NULL</Code> if there are none. The block stays
          yours, whichever function is running, until you pass its address to <Code>free</Code>, which gives it back.
          Ask for room by elements, not bytes: <Code>malloc(n * sizeof(int))</Code> is room for <Code>n</Code> ints.{" "}
          <Code>realloc(p, m)</Code> resizes a block, moving it if it must.
        </p>
      </Definition>
      <Example name="A list that grows">
        <CodeBlock label="In C">{`int cap = 4, n = 0;
int *xs = malloc(cap * sizeof(int));
for (int i = 0; i < 100; i++) {
    if (n == cap) {
        cap = cap * 2;
        xs = realloc(xs, cap * sizeof(int));
    }
    xs[n] = i * i;
    n++;
}
printf("%d %d %d\\n", n, cap, xs[99]);   // 100 128 9801
free(xs);`}</CodeBlock>
        <p>
          Doubling the room each time it runs out means the copies <Code>realloc</Code> makes add up to less than twice
          the final size, so appending stays fast on average. A Python list grows the same way underneath.
        </p>
      </Example>
      <Principle name="Every block freed exactly once">
        <p>
          C never frees a block for you. Each one must be freed exactly once, after its last use. Forget, and the block
          stays taken for as long as the program runs, a <em>memory leak</em>; a program that leaks a little on every
          request grows until it is stopped. Free it twice, a <em>double free</em>, or read it after freeing it, a{" "}
          <em>use after free</em>, and the program may crash at once, much later, or never, while quietly reading memory
          that now belongs to something else.
        </p>
      </Principle>
      <Check>
        <p>
          <Code>int *a = malloc(40); int *b = a; free(a);</Code> Is it safe to read <Code>b[0]</Code> now?
        </p>
        <Answer>
          <p>
            No. <Code>b</Code> holds the same address as <Code>a</Code>, so it points at the freed block too. Freeing a
            block makes every pointer to it dangle, however many there are, which is why ownership, knowing which part
            of a program is responsible for freeing each block, matters so much in C.
          </p>
        </Answer>
      </Check>
      <Picture>
        <p>
          Think of the stack as a pile of trays: each call puts one on top and takes it off again when it is done, and
          only the top tray is ever added or taken. The heap is a car park: you can take any free space, keep it for as
          long as you like and leave in any order, but someone has to keep track of which spaces are taken.
        </p>
      </Picture>
      <Slot id="mem-heap" />

      <Principle name="Python's heap">
        <p>
          Every Python object, every number, list and function, lives on the heap; a variable is a pointer to one.
          CPython keeps a count of the references to each object, and the moment the count falls to zero, the object is
          freed. A separate collector now and then finds groups of objects that refer only to one another. So Python has
          no leaks of the C kind and no use after free, at the cost of the counting and of every value being reached
          through a pointer.
        </p>
      </Principle>
      <Gap>
        <p>
          A Python program can still hold on to memory it no longer needs: a list or dictionary that only ever grows,
          such as a cache with no limit, keeps everything in it alive. The memory is not lost, since something still
          refers to it, but it is never given back.
        </p>
      </Gap>
      <Slot id="mem-python" />

      <Next>
        <NextLesson id="sys-processes">
          Processes and Linux: a running program as the operating system sees it, with its own memory, its open files
          and its permissions, and how one program starts another.
        </NextLesson>
        <p>
          <strong className="font-medium">GPU memory.</strong> Training a model is often limited by memory on the GPU,
          where PyTorch keeps its own heap of blocks, a caching allocator, so that the tensors made and freed on every
          step do not each cost a call to the device.
        </p>
        <p>
          <strong className="font-medium">Ownership.</strong> Rust and modern C++ make the compiler track which part of
          a program owns each block on the heap, so that leaks, double frees and use after free are caught before the
          program ever runs.
        </p>
      </Next>
    </>
  );
}

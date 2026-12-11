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
import { Tex } from "@/components/maths/tex";
import { PointerMemory } from "@/components/viz/lazy";

/** Computer systems, lesson 3: reading C, with its types, arrays, strings and pointers. */
export default function Body() {
  return (
    <>
      <p>
        Python runs a program by reading it a line at a time. C works the other way: a <em>compiler</em>, such as gcc,
        turns the whole program into the processor&rsquo;s own instructions before it runs, and checks every type on the
        way. Python itself is a C program, and so are Linux and the numerical code under NumPy and PyTorch. C lets you
        see memory as the last two lessons described it, bytes at addresses, and work on it directly. This lesson
        teaches you to read C and say what it does; writing and compiling it comes in the module on C and C++ for
        performance, and the programs you write here model C&rsquo;s memory in Python.
      </p>

      <h2 className="text-h4">A first C program</h2>
      <CodeBlock label="In C">{`#include <stdio.h>

int main(void) {
    int n = 7;
    long big = 3000000000;
    printf("%d %ld\\n", n * 6, big * 2);
    return 0;
}`}</CodeBlock>
      <Definition term="A C program">
        <p>
          A C program starts at its function <Code>main</Code>. Every variable is declared with its type before it is
          used, every statement ends with a semicolon, and braces mark out blocks where Python uses indenting.{" "}
          <Code>#include &lt;stdio.h&gt;</Code> brings in <Code>printf</Code>: unlike Python&rsquo;s <Code>import</Code>
          , which runs a module once and names the module, it pastes the text of a header file into the program before
          it is compiled. <Code>printf</Code> prints a <em>format</em> with each code in it replaced by the next value:{" "}
          <Code>%d</Code> an int, <Code>%ld</Code> a long, <Code>%u</Code> an unsigned int, <Code>%c</Code> a char as
          its character, <Code>%s</Code> a string, <Code>%x</Code> hex and <Code>%zu</Code> a size. Nothing ends the
          line unless the format has <Code>\n</Code>. The number <Code>main</Code> returns becomes the program&rsquo;s
          exit status, 0 for success. This one prints <Code>42 6000000000</Code>.
        </p>
      </Definition>
      <Definition term="Types of fixed width">
        <p>Every C type has a size in bytes, the same for every value of it. On 64-bit Linux:</p>
        <Table
          label="C's integer types on 64-bit Linux"
          columns={["Type", "Bytes", "Holds"]}
          rows={[
            [<Code key="c">char</Code>, "1", "−128 to 127, or a character's code"],
            [<Code key="s">short</Code>, "2", "−32768 to 32767"],
            [<Code key="i">int</Code>, "4", "about −2.1 billion to 2.1 billion"],
            [<Code key="l">long</Code>, "8", "about −9.2 × 10¹⁸ to 9.2 × 10¹⁸"],
            [<Code key="d">double</Code>, "8", "a float, as Python's float is"],
          ]}
        />
        <p>
          <Code>unsigned</Code> before a type gives the same size with no negative values, and its arithmetic wraps
          round modulo <Tex>{"2^n"}</Tex>, as in Bits and integers. A signed type that overflows is worse: C calls it{" "}
          <em>undefined behaviour</em>, which means the compiler may assume it never happens and the program may then do
          anything at all, so a correct program never lets it happen.
        </p>
      </Definition>
      <Principle name="Integer division truncates">
        <p>
          When both sides of <Code>/</Code> are integers, C gives an integer, dropping the fraction towards zero:{" "}
          <Code>7 / 2</Code> is 3 and <Code>-7 / 2</Code> is <Tex>{"-3"}</Tex>. <Code>%</Code> gives what is left over,
          with the sign of the left side, so <Code>-7 % 2</Code> is <Tex>{"-1"}</Tex> and{" "}
          <Code>(a / b) * b + a % b</Code> is always <Code>a</Code>. If either side is a <Code>double</Code>, the
          division is exact: <Code>7 / 2.0</Code> is 3.5.
        </p>
      </Principle>
      <Check>
        <p>
          Why does <Code>printf(&quot;%d\n&quot;, 7 / 2 * 2);</Code> print 6?
        </p>
        <Answer>
          <p>
            <Code>/</Code> and <Code>*</Code> work from left to right, and <Code>7 / 2</Code> is 3 between two ints, the
            half dropped. Then <Tex>{"3 \\times 2 = 6"}</Tex>. Python&rsquo;s <Code>7 / 2 * 2</Code> would give 7.0.
          </p>
        </Answer>
      </Check>
      <Gap>
        <p>
          C&rsquo;s <Code>/</Code> on integers is not Python&rsquo;s <Code>{"//"}</Code>. Python rounds down, so{" "}
          <Code>{"-7 // 2"}</Code> is <Tex>{"-4"}</Tex>; C rounds towards zero, giving <Tex>{"-3"}</Tex>. They agree
          only when both numbers have the same sign. And comparing a negative int with an unsigned one turns the int
          unsigned first: <Tex>{"-1"}</Tex> becomes 4294967295, so <Code>-1 &lt; 1u</Code> is false.
        </p>
      </Gap>
      <Slot id="c-types" />

      <h2 className="text-h4">Arrays and strings</h2>
      <Definition term="Arrays">
        <p>
          <Code>int xs[4] = {"{5, 8, 13, 21}"};</Code> sets aside four ints side by side, 16 bytes, and{" "}
          <Code>xs[i]</Code> is the int <Tex>{"4i"}</Tex> bytes after the start. An array&rsquo;s length is fixed when
          it is declared and is not stored anywhere: <Code>sizeof xs</Code> is its size in bytes, 16, so{" "}
          <Code>sizeof xs / sizeof xs[0]</Code> is its length, 4. Nothing checks an index. <Code>xs[4]</Code> is
          whatever lies in the four bytes after the array, and reading or writing it is undefined behaviour.
        </p>
      </Definition>
      <Example name="Adding up an array">
        <CodeBlock label="In C">{`int xs[] = {4, 9, 2, 7};
int n = sizeof xs / sizeof xs[0];
int total = 0;
for (int i = 0; i < n; i++) {
    total += xs[i];
}
printf("%d of %d\\n", total, n);   // 22 of 4`}</CodeBlock>
        <p>
          C&rsquo;s <Code>for</Code> has three parts in its brackets: what to do first, the condition to go on, and what
          to do after each pass. This one counts <Code>i</Code> from 0 while it is below <Code>n</Code>, as{" "}
          <Code>for i in range(n)</Code> would. <Code>while</Code>, <Code>if</Code> and <Code>else</Code> are as in
          Python, with brackets round the condition and braces round the block, and <Code>i++</Code> adds 1 to{" "}
          <Code>i</Code>.
        </p>
      </Example>
      <Definition term="Strings">
        <p>
          C has no string type. A string is an array of <Code>char</Code> holding a text&rsquo;s bytes, with a zero
          byte, written <Code>&apos;\0&apos;</Code>, after the last of them to mark the end, so{" "}
          <Code>char s[] = &quot;hello&quot;;</Code> takes 6 bytes. <Code>printf</Code> with <Code>%s</Code>, and the
          library&rsquo;s <Code>strlen</Code>, walk along the bytes until they meet the zero. A <Code>char</Code> is a
          small integer: <Code>&apos;a&apos;</Code> is 97, and <Code>&apos;a&apos; + 1</Code> printed with{" "}
          <Code>%c</Code> is b.
        </p>
      </Definition>
      <Gap>
        <p>
          Writing past the end of an array is C&rsquo;s most famous bug. With no check on the index, a loop that runs
          once too often, or a string copied into an array too short for it, overwrites whatever comes next in memory,
          which may be another variable or the place a function returns to. Such buffer overflows have been behind a
          great many security holes. The questions here are compiled with checks that stop a program at the first step
          out of bounds, so none of them leans on one.
        </p>
      </Gap>
      <Slot id="c-arrays" />

      <h2 className="text-h4">Pointers</h2>
      <Definition term="Pointers">
        <p>
          A <em>pointer</em> is a variable that holds an address. <Code>int *p = &amp;x;</Code> declares <Code>p</Code>{" "}
          as a pointer to an int and gives it <Code>&amp;x</Code>, the address of <Code>x</Code>. Then <Code>*p</Code>{" "}
          is the int at that address, so <Code>*p = 10;</Code> sets <Code>x</Code> to 10 without naming it, and{" "}
          <Code>*p</Code> in an expression reads <Code>x</Code>. On a 64-bit machine every address, and so every
          pointer, takes 8 bytes.
        </p>
      </Definition>
      <Interactive name="Memory, a line at a time">
        <p className="text-body text-ink-secondary">
          Step through each program and watch its memory: each variable at its address, with its size and what it holds
          after the line. A pointer holds an address; the table says whose. Try the string, and see where its zero byte
          goes.
        </p>
        <PointerMemory />
      </Interactive>
      <Principle name="Pointer arithmetic">
        <p>
          Adding a whole number to a pointer moves it by that many <em>elements</em>, not bytes: if <Code>p</Code>{" "}
          points to an int, <Code>p + 1</Code> is 4 bytes further on, the next int. An array&rsquo;s name, used as a
          value, is the address of its first element, and <Code>a[i]</Code> is defined to mean <Code>*(a + i)</Code>.
          That is why indexes start at 0: the first element is zero elements from the start. Subtracting two pointers
          into the same array gives how many elements apart they are.
        </p>
      </Principle>
      <Check>
        <p>
          An array of <Code>double</Code> starts at address 5000. At what address does <Code>xs[3]</Code> start?
        </p>
        <Answer>
          <p>
            A double takes 8 bytes, and <Code>xs[3]</Code> is three elements on:{" "}
            <Tex>{"5000 + 3 \\times 8 = 5024"}</Tex>.
          </p>
        </Answer>
      </Check>
      <Slot id="c-pointers" />

      <Principle name="Passing addresses">
        <p>
          C passes every argument by value: a function gets copies, and changing a parameter changes only the copy. To
          let a function change its caller&rsquo;s variables, pass their addresses. Python is the same underneath:
          assigning to a parameter never changes the caller&rsquo;s name, and only a change to a shared object, such as
          a list, is seen by both.
        </p>
      </Principle>
      <Example name="Two answers from one function">
        <CodeBlock label="In C">{`void divide(int a, int b, int *q, int *r) {
    *q = a / b;
    *r = a % b;
}

int main(void) {
    int q, r;
    divide(17, 5, &q, &r);
    printf("%d %d\\n", q, r);   // 3 2
    return 0;
}`}</CodeBlock>
        <p>
          <Code>void</Code> means the function returns nothing. <Code>divide</Code> is given where <Code>q</Code> and{" "}
          <Code>r</Code> live, and writes its two answers there.
        </p>
      </Example>
      <Principle name="An array passed to a function">
        <p>
          An array passed to a function arrives as a pointer to its first element, so the function can change the
          caller&rsquo;s elements, but it cannot tell how many there are: <Code>sizeof</Code> of the parameter is 8, a
          pointer&rsquo;s size. That is why C functions on arrays take the length as well, as in{" "}
          <Code>int sum(int *xs, int n)</Code>. Strings need no length, since their zero byte marks the end.
        </p>
      </Principle>
      <TryIt id="c-try-strlen">
        <p>
          Run it. Memory is a <Code>bytearray</Code>, an address is an index into it, and <Code>strlen</Code> walks from
          an address to the next zero byte. Starting two bytes later gives a shorter string, and one new zero byte cuts
          the string short, as <Code>&apos;\0&apos;</Code> did in the visual.
        </p>
      </TryIt>
      <Gap>
        <p>
          A pointer must point at something before <Code>*</Code> follows it. <Code>NULL</Code> is the pointer that
          points nowhere, used to mean &ldquo;no value&rdquo;, and following it, or a pointer never given a value, makes
          Linux stop the program with a <em>segmentation fault</em>. The next lesson meets a subtler case: a pointer to
          a variable that no longer exists.
        </p>
      </Gap>
      <Slot id="c-calls" />

      <Next>
        <NextLesson id="sys-memory">
          The stack and the heap: where a C program&rsquo;s variables live and for how long, and memory a program asks
          for, and must give back, itself.
        </NextLesson>
        <p>
          <strong className="font-medium">C and C++ for performance.</strong> A later module writes C and C++ and
          compiles them, and measures why code that walks memory in order runs many times faster than code that jumps
          about.
        </p>
        <p>
          <strong className="font-medium">Tensors.</strong> A NumPy array or a PyTorch tensor is a pointer to one block
          of memory, with a shape and a stride for each dimension. Indexing it works out an address exactly as{" "}
          <Code>a[i]</Code> does here: the start, plus each index times its stride.
        </p>
      </Next>
    </>
  );
}

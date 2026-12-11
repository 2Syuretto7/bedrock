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

/** Computer systems, lesson 5: reading C, with its types, arrays and strings. */
export default function Body() {
  return (
    <>
      <p>
        Python runs a program by reading it a line at a time. C works the other way: a <em>compiler</em>, such as gcc,
        turns the whole program into the processor&rsquo;s own instructions before it runs, and checks every type on the
        way. Python itself is a C program, and so are Linux and the numerical code under NumPy and PyTorch. C lets you
        see memory as the last few lessons described it, bytes at addresses holding integers of fixed width, and work on
        it directly. This lesson and the next few teach you to read C and say what it does; writing and compiling it for
        speed comes in the module on C and C++ for performance, and the programs you write here model C&rsquo;s memory
        in Python.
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
          round modulo <Tex>{"2^n"}</Tex>, as in Fixed-width integers. A signed type that overflows is worse: C calls it{" "}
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
      <Interactive name="Memory, a line at a time">
        <p className="text-body text-ink-secondary">
          Step through each program and watch its memory: each variable at its address, with its size and what it holds
          after the line. Watch where a char&rsquo;s code goes, which bytes an array&rsquo;s elements take, and where a
          string&rsquo;s zero byte sits.
        </p>
        <PointerMemory kind="values" />
      </Interactive>
      <Slot id="c-arrays" />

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
          A <Code>char</Code> is a byte, not a character. Text in C is the bytes of its UTF-8, so <Code>strlen</Code> of{" "}
          <Code>&quot;café&quot;</Code> is 5, one for each of c, a and f and two for é, and indexing a string reaches a
          single byte, perhaps half of a character.
        </p>
      </Gap>
      <Gap>
        <p>
          Writing past the end of an array is C&rsquo;s most famous bug. With no check on the index, a loop that runs
          once too often, or a string copied into an array too short for it, overwrites whatever comes next in memory,
          which may be another variable or the place a function returns to. Such buffer overflows have been behind a
          great many security holes. The questions here are compiled with checks that stop a program at the first step
          out of bounds, so none of them leans on one; a lesson soon turns those checks on bugs of this kind.
        </p>
      </Gap>
      <TryIt id="c-try-overflow">
        <p>
          Run it. Memory is a <Code>bytearray</Code>, with a two-element array and then an int <Code>n</Code>, and{" "}
          <Code>store</Code> writes an int the way C does, with no check on where. The loop runs once too often, and its
          third store lands on <Code>n</Code>, which no line of the program names.
        </p>
      </TryIt>
      <Check>
        <p>
          A function given only a C string can find where it ends, but a function given only an array of ints cannot
          tell how long it is. Why the difference?
        </p>
        <Answer>
          <p>
            A string carries its own end: the zero byte after its last character, which a function can walk to. An array
            of ints has no such mark, since 0 is an ordinary int, and its length is stored nowhere, so a function on an
            int array must be given the length as well.
          </p>
        </Answer>
      </Check>
      <Slot id="c-strings" />

      <Next>
        <NextLesson id="sys-pointers">
          Pointers: variables that hold addresses. With them a function can change its caller&rsquo;s variables, and a
          program can walk along an array an element at a time, which is what <Code>xs[i]</Code> has meant all along.
        </NextLesson>
        <p>
          <strong className="font-medium">C and C++ for performance.</strong> A later module writes C and C++ and
          compiles them for speed, where knowing exactly how many bytes each value takes, and where, is the whole game.
        </p>
      </Next>
    </>
  );
}

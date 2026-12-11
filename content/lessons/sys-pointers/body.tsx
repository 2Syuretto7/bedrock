import { Answer, Check, Definition, Example, Gap, Interactive, Next, Principle } from "@/components/lesson/blocks";
import { NextLesson } from "@/components/lesson/next-lesson";
import { Code, CodeBlock } from "@/components/lesson/code-block";
import { TryIt } from "@/components/lesson/code-question";
import { Slot } from "@/components/lesson/slot";
import { Tex } from "@/components/maths/tex";
import { PointerMemory } from "@/components/viz/lazy";

/** Computer systems, lesson 6: pointers, the addresses they hold, and arithmetic on them. */
export default function Body() {
  return (
    <>
      <p>
        C: types and arrays laid out a program&rsquo;s variables at addresses. This lesson gives the addresses
        themselves a type. A pointer holds an address, and with pointers a function can change its caller&rsquo;s
        variables, and a program can walk along an array an element at a time. Every data structure in C, and every
        tensor in PyTorch underneath, is built from them.
      </p>

      <h2 className="text-h4">Addresses</h2>
      <Definition term="Pointers">
        <p>
          A <em>pointer</em> is a variable that holds an address. <Code>int *p = &amp;x;</Code> declares <Code>p</Code>{" "}
          as a pointer to an int and gives it <Code>&amp;x</Code>, the address of <Code>x</Code>. Then <Code>*p</Code>{" "}
          is the int at that address, so <Code>*p = 10;</Code> sets <Code>x</Code> to 10 without naming it, and{" "}
          <Code>*p</Code> in an expression reads <Code>x</Code>. On a 64-bit machine every address, and so every
          pointer, takes 8 bytes.
        </p>
      </Definition>
      <Example name="Following a pointer">
        <CodeBlock label="In C">{`int x = 4;
int *p = &x;
printf("%d\\n", *p);   // 4
*p = *p * 10;
printf("%d\\n", x);    // 40`}</CodeBlock>
        <p>
          The <Code>*</Code> in <Code>int *p</Code> says that <Code>p</Code> is a pointer; the <Code>*</Code> in{" "}
          <Code>*p</Code> elsewhere follows it. Printed with <Code>%p</Code>, <Code>p</Code> itself shows the address, a
          large hex number that changes from run to run.
        </p>
      </Example>
      <Slot id="ptr-basics" />

      <h2 className="text-h4">Changing the caller&rsquo;s variables</h2>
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
      <Check>
        <p>
          A function <Code>void reset(int *p)</Code> runs <Code>p = NULL;</Code> as its only line. After{" "}
          <Code>reset(&amp;x)</Code>, has anything changed for the caller?
        </p>
        <Answer>
          <p>
            No. <Code>p</Code> is the function&rsquo;s own copy of the address, and setting the copy to NULL changes
            neither the caller&rsquo;s variable <Code>x</Code> nor anything the caller holds. Only writing through the
            pointer, as <Code>*p = 0;</Code> would, reaches <Code>x</Code>.
          </p>
        </Answer>
      </Check>
      <Gap>
        <p>
          A pointer must point at something before <Code>*</Code> follows it. <Code>NULL</Code> is the pointer that
          points nowhere, used to mean &ldquo;no value&rdquo;, and following it, or a pointer never given a value, makes
          Linux stop the program with a <em>segmentation fault</em>. A later lesson meets a subtler case: a pointer to a
          variable that no longer exists.
        </p>
      </Gap>
      <Slot id="ptr-calls" />

      <h2 className="text-h4">Pointer arithmetic</h2>
      <Principle name="Pointer arithmetic">
        <p>
          Adding a whole number to a pointer moves it by that many <em>elements</em>, not bytes: if <Code>p</Code>{" "}
          points to an int, <Code>p + 1</Code> is 4 bytes further on, the next int. An array&rsquo;s name, used as a
          value, is the address of its first element, and <Code>a[i]</Code> is defined to mean <Code>*(a + i)</Code>.
          That is why indexes start at 0: the first element is zero elements from the start. Subtracting two pointers
          into the same array gives how many elements apart they are.
        </p>
      </Principle>
      <Interactive name="Pointers, a line at a time">
        <p className="text-body text-ink-secondary">
          Step through each program and watch its memory. A pointer holds an address, and the table says whose; watch
          how far it moves when a number is added to it, and which variable changes when the program writes through it.
        </p>
        <PointerMemory kind="pointers" />
      </Interactive>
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
      <Slot id="ptr-arith" />

      <Principle name="An array passed to a function">
        <p>
          An array passed to a function arrives as a pointer to its first element, so the function can change the
          caller&rsquo;s elements, but it cannot tell how many there are: <Code>sizeof</Code> of the parameter is 8, a
          pointer&rsquo;s size. That is why C functions on arrays take the length as well, as in{" "}
          <Code>int sum(int *xs, int n)</Code>. Strings need no length, since their zero byte marks the end.
        </p>
      </Principle>
      <TryIt id="ptr-try-strlen">
        <p>
          Run it. Memory is a <Code>bytearray</Code>, an address is an index into it, and <Code>strlen</Code> walks from
          an address to the next zero byte. Starting two bytes later gives a shorter string, and one new zero byte cuts
          the string short, as a zero byte did in the visual of C: types and arrays.
        </p>
      </TryIt>
      <Slot id="ptr-arrays" />

      <Next>
        <NextLesson id="sys-structs">
          Structs and memory layout: values of several fields kept together, reached through pointers with{" "}
          <Code>-&gt;</Code>, and the gaps C leaves between fields so that each starts where the processor wants it.
        </NextLesson>
        <p>
          <strong className="font-medium">Tensors.</strong> A NumPy array or a PyTorch tensor is a pointer to one block
          of memory, with a shape and a stride for each dimension. Indexing it works out an address exactly as{" "}
          <Code>a[i]</Code> does here: the start, plus each index times its stride.
        </p>
      </Next>
    </>
  );
}

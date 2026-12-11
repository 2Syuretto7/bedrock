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
import { AsmLevels } from "@/components/viz/lazy";

/** C and C++ for performance, lesson 6: optimisation levels, inlining and assembly, then auto-vectorisation and SIMD. */
export default function Body() {
  return (
    <>
      <p>
        Data layout decided which bytes reach the processor. What it does with them is decided by the compiler, which
        rewrites a program far more boldly than its source suggests: it keeps values in registers, deletes work whose
        result nobody sees, pastes small functions into their callers and turns loops over floats into instructions that
        handle eight at a time. This lesson shows how to see what it did.
      </p>

      <h2 className="text-h4">Optimisation levels</h2>
      <Definition term="Optimisation levels">
        <p>
          g++ takes a level with <Code>-O</Code>. <Code>-O0</Code>, the default, translates each line on its own and
          keeps every variable in memory, so a debugger can stop anywhere and find everything. <Code>-O1</Code> keeps
          values in registers and does the cheap, safe improvements. <Code>-O2</Code>, the usual level for a release,
          adds nearly every optimisation that does not make the program much bigger. <Code>-O3</Code> adds the
          aggressive ones, chief among them vectorising loops. <Code>-Os</Code> optimises for size and <Code>-Og</Code>{" "}
          for a program that is still pleasant to debug.
        </p>
      </Definition>
      <Principle name="The as-if rule">
        <p>
          The standard lets a compiler change a program in any way at all, provided the program behaves <em>as if</em>{" "}
          it had been run line by line: the same output, the same reads and writes of <Code>volatile</Code> memory. So{" "}
          <Code>int x = 6; return x * 7;</Code> becomes <Code>mov eax, 42</Code>, worked out at compile time, which is{" "}
          <em>constant folding</em>; a calculation whose result is never used disappears, which is{" "}
          <em>dead code elimination</em>; and a value that cannot change inside a loop is worked out once before it,
          which is <em>loop-invariant code motion</em>.
        </p>
      </Principle>
      <Gap>
        <p>
          A benchmark that times a loop and never uses its result times nothing: at <Code>-O2</Code> the compiler sees
          that no output depends on the loop and deletes it. Print the result, or pass it to something the compiler
          cannot see through, so that the work has to happen.
        </p>
      </Gap>
      <Slot id="opt-levels" />

      <Definition term="Reading x86-64 assembly">
        <p>
          Assembly is the processor&rsquo;s instructions written as text, one per line. In Intel syntax an instruction
          is <Code>op destination, source</Code>: <Code>add eax, edi</Code> adds <Code>edi</Code> into <Code>eax</Code>.
          On Linux the first integer or pointer arguments arrive in <Code>rdi</Code>, <Code>rsi</Code>, <Code>rdx</Code>{" "}
          and <Code>rcx</Code>, whose low 32 bits are <Code>edi</Code>, <Code>esi</Code>, <Code>edx</Code> and{" "}
          <Code>ecx</Code>; an <Code>int</Code> is returned in <Code>eax</Code> and a <Code>float</Code> in{" "}
          <Code>xmm0</Code>. <Code>mov</Code> copies, <Code>lea</Code> works out an address without reading it,{" "}
          <Code>DWORD PTR [rdi]</Code> is the four bytes at the address in <Code>rdi</Code>, <Code>cmp</Code> compares,
          a jump such as <Code>jne .L3</Code> goes to label <Code>.L3</Code> if they were not equal, and{" "}
          <Code>ret</Code> returns. <Code>g++ -O2 -S -masm=intel f.cpp</Code> writes the assembly to <Code>f.s</Code>;
          Compiler Explorer shows it beside the source as you type.
        </p>
      </Definition>
      <Example name="A square at -O2">
        <CodeBlock label="In C++">{`int square(int x) { return x * x; }

// g++ -O2:
//   imul edi, edi      x arrived in edi: multiply it by itself
//   mov  eax, edi      the result goes where an int is returned
//   ret`}</CodeBlock>
      </Example>
      <Principle name="Inlining">
        <p>
          <em>Inlining</em> replaces a call with a copy of the called function&rsquo;s body. It saves the call itself,
          but the real gain is what follows: with the body in place, the caller&rsquo;s constants flow into it, so{" "}
          <Code>square(5)</Code> folds to <Code>25</Code> and a loop that calls a small function every pass becomes one
          tight loop. Templates, functions defined in headers and lambdas passed to algorithms are all visible to the
          compiler where they are called, which is why they inline so well. <Code>-O0</Code> inlines nothing.
        </p>
      </Principle>
      <Check>
        <p>
          A loop at <Code>-O2</Code> calls <Code>std::sqrt(k)</Code> every pass, with <Code>k</Code> unchanged inside
          the loop. What can the compiler do with that call, and what is it called?
        </p>
        <Answer>
          <p>
            Work it out once, before the loop, and reuse the result: loop-invariant code motion. The result of every
            pass would be the same, so as far as anyone can tell, nothing has changed.
          </p>
        </Answer>
      </Check>
      <Slot id="opt-inline" />

      <h2 className="text-h4">SIMD and vectorisation</h2>
      <Definition term="SIMD">
        <p>
          <em>SIMD</em>, single instruction, multiple data, means one instruction working on several values at once.
          Every x86-64 processor has sixteen 128-bit <Code>xmm</Code> registers, each holding four floats, four ints or
          two doubles; with AVX2 they widen to 256-bit <Code>ymm</Code> registers of eight floats. A <em>packed</em>{" "}
          instruction such as <Code>addps</Code>, add packed singles, adds four pairs of floats at once, and{" "}
          <Code>paddd</Code> four pairs of ints; a <em>scalar</em> one such as <Code>addss</Code> adds just one.
        </p>
      </Definition>
      <Principle name="What a loop needs to be vectorised">
        <p>
          At <Code>-O3</Code> GCC tries to rewrite each loop to work four or eight elements at a time. It can when the
          number of passes is known as the loop begins, the elements are contiguous, no pass needs a result from an
          earlier one, and writes cannot change what later reads see. A loop like <Code>a[i] = a[i - 1] * 2</Code>{" "}
          carries a <em>dependence</em> from each pass to the next and stays scalar. Two pointer parameters might point
          into the same array, so GCC either adds a check before the loop or gives up; marking them{" "}
          <Code>__restrict</Code> promises they do not overlap. The vector loop handles as many whole groups as fit, and
          a scalar <em>tail</em> finishes the rest.
        </p>
      </Principle>
      <Interactive name="Assembly by level">
        <p className="text-body text-ink-secondary">
          Choose a function and g++&rsquo;s flags. See the assembly it makes, how many instructions, and whether any of
          them are packed, working on several values at once.
        </p>
        <AsmLevels />
      </Interactive>
      <Slot id="vec-simd" />

      <Principle name="Reductions and -ffast-math">
        <p>
          A sum is a <em>reduction</em>: one running total. To vectorise it, the compiler keeps four totals, one per
          lane, adds each fourth element into each, and adds the four together at the end. For ints the order makes no
          difference. Every float addition rounds, though, so <Code>(a + b) + c</Code> and <Code>a + (b + c)</Code> can
          differ, and adding in lanes changes the answer. GCC therefore keeps a float sum scalar unless told it may
          reorder, with <Code>-ffast-math</Code> or the narrower <Code>-fassociative-math</Code>.{" "}
          <Code>-fopt-info-vec</Code> makes g++ report each loop it vectorised, and <Code>-march=native</Code> lets it
          use every instruction the build machine has, AVX2 included.
        </p>
      </Principle>
      <Gap>
        <p>
          <Code>-ffast-math</Code> does more than reorder sums. It also lets the compiler assume no value is ever NaN or
          infinite, so a check such as <Code>std::isnan(x)</Code> may be compiled away to <Code>false</Code>. Use it
          where you have measured the gain and can bear slightly different answers, not as a default.
        </p>
      </Gap>
      <Picture>
        <p>
          A scalar loop is one cashier serving a queue. A vectorised loop is four tills side by side, each taking every
          fourth customer, with the four takings added up at closing time.
        </p>
      </Picture>
      <TryIt id="co-try-order">
        <p>
          Run it. Added left to right, each <Code>1.0</Code> meets <Code>1e16</Code>, where doubles are 2 apart, and
          vanishes. Added in two lanes, the two big numbers cancel first and both ones survive. Same numbers, different
          sums, which is why reordering floats needs your permission.
        </p>
      </TryIt>
      <Check>
        <p>
          Why can GCC vectorise <Code>for (i) c[i] = a[i] + b[i];</Code> with <Code>__restrict</Code> pointers, but not{" "}
          <Code>for (i) a[i + 1] = a[i] + 1;</Code>?
        </p>
        <Answer>
          <p>
            In the first, each pass reads and writes its own elements, so four passes can run at once. In the second,
            each pass reads the value the pass before it wrote, a dependence carried round the loop, so the passes must
            run one after another.
          </p>
        </Answer>
      </Check>
      <Slot id="vec-reduce" />

      <Next>
        <NextLesson id="cpp-undefined">
          Undefined behaviour: the promises the optimiser assumes a program keeps, what it does when one is broken, and
          the sanitisers and warnings that catch it.
        </NextLesson>
        <p>
          <strong className="font-medium">Kernels.</strong> PyTorch&rsquo;s CPU kernels are written over a{" "}
          <Code>Vectorized&lt;T&gt;</Code> class that wraps SIMD registers, and built several times, for AVX2 and
          AVX-512 among others, so each machine runs the widest version it supports.
        </p>
      </Next>
    </>
  );
}

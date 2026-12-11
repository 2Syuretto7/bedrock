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
import { UbBuilds } from "@/components/viz/lazy";

/** C and C++ for performance, lesson 7: undefined behaviour and what the compiler assumes, then UBSan and warnings. */
export default function Body() {
  return (
    <>
      <p>
        The optimiser rewrites a program boldly because it may assume the program follows the rules. This lesson is
        about the rules: the operations C++ gives no meaning, why the optimiser is allowed to assume they never happen,
        and the tools that catch a program breaking them. Most of the strangest bugs in fast C++ come from here.
      </p>

      <h2 className="text-h4">What the standard leaves undefined</h2>
      <Definition term="Undefined behaviour">
        <p>
          <em>Undefined behaviour</em>, or UB for short, is what the standard says of an operation it gives no meaning:
          the program may do anything at all, from the result you expected to a crash to something else entirely, and
          may do something different with other flags or another compiler. The commonest kinds are signed integer
          overflow, reading or writing outside an array, dereferencing a null or freed pointer, reading a variable that
          was never given a value, shifting by the width of the type or more, dividing by zero, falling off the end of a
          function that returns a value, and reading an object through a pointer to an unrelated type.
        </p>
      </Definition>
      <Principle name="Three kinds of freedom">
        <p>
          <em>Implementation-defined</em> behaviour is a choice each compiler must make and document, such as the size
          of <Code>int</Code>. <em>Unspecified</em> behaviour is one of a few allowed outcomes, not documented, such as
          whether <Code>f()</Code> or <Code>g()</Code> runs first in <Code>f() + g()</Code>. <em>Undefined</em>{" "}
          behaviour places no limit at all. Unsigned arithmetic, by contrast, is fully defined: it wraps round modulo{" "}
          <Code>2^32</Code> for a 32-bit <Code>unsigned</Code>, so <Code>0u - 1</Code> is 4,294,967,295.
        </p>
      </Principle>
      <TryIt id="cu-try-wrap">
        <p>
          Run it. Python&rsquo;s ints never overflow, and <Code>ctypes.c_int32</Code> shows the 32-bit value a C++{" "}
          <Code>int</Code> would wrap to on most hardware. In C++ that wrap is not promised: signed overflow is
          undefined, and the next part shows what the optimiser makes of that.
        </p>
      </TryIt>
      <Slot id="ub-what" />

      <Principle name="The compiler assumes it never happens">
        <p>
          A correct program never performs undefined behaviour, so the optimiser may reason as if it cannot happen. If{" "}
          <Code>x</Code> is a signed <Code>int</Code>, <Code>x + 1 &gt; x</Code> is always true, because the only
          exception would be an overflow. After <Code>int v = *p;</Code>, <Code>p</Code> cannot be null, so a later{" "}
          <Code>if (p == nullptr)</Code> is deleted. A loop that reads <Code>a[i]</Code> must stop before <Code>i</Code>{" "}
          leaves the array. None of this is malice: these deductions are what make loops fast in correct code, and they
          are exactly why broken code misbehaves so strangely.
        </p>
      </Principle>
      <Interactive name="Undefined behaviour by build">
        <p className="text-body text-ink-secondary">
          Choose a program with undefined behaviour and a build. See what g++ unoptimised, optimised and with
          UndefinedBehaviorSanitizer each make of it: different answers, a loop that never ends, and the sanitiser
          naming the bug.
        </p>
        <UbBuilds />
      </Interactive>
      <Gap>
        <p>
          Undefined behaviour need not misbehave. A program can overflow today and print what you expected at every
          level, then break years later under a new compiler, a new flag or an unrelated change that lets the optimiser
          see more. Passing tests is not evidence that there is none.
        </p>
      </Gap>
      <Principle name="Defined alternatives">
        <p>
          Use <Code>unsigned</Code> types where wrapping is what you mean, as in hashes. Check before arithmetic that
          might overflow, or use g++&rsquo;s <Code>__builtin_add_overflow(a, b, &amp;out)</Code>, which reports an
          overflow instead of performing one. Index with <Code>.at(i)</Code> where speed matters less than safety. To
          read a <Code>float</Code>&rsquo;s bits as an integer, use <Code>std::bit_cast&lt;std::uint32_t&gt;(f)</Code>{" "}
          from C++20 or <Code>std::memcpy</Code>, never a <Code>reinterpret_cast</Code> pointer.
        </p>
      </Principle>
      <Check>
        <p>
          In the visual&rsquo;s first program, why does the <Code>-O2</Code> build say that <Code>table</Code> contains
          99?
        </p>
        <Answer>
          <p>
            The loop runs to <Code>i &lt;= 4</Code> and so reads <Code>table[4]</Code>, past the end, which is
            undefined. The optimiser may assume that never happens, so the loop must return true at some <Code>i</Code>{" "}
            below 4; the false at the end can never be reached, and the function is compiled to return true.
          </p>
        </Answer>
      </Check>
      <Slot id="ub-assume" />

      <h2 className="text-h4">Catching it</h2>
      <Definition term="UndefinedBehaviorSanitizer">
        <p>
          <em>UBSan</em>, turned on with <Code>-fsanitize=undefined</Code>, adds a check before each operation that
          could be undefined: every signed addition and multiplication, every shift, every index into an array whose
          size is known, every dereference of a pointer that might be null, and the end of every function that must
          return a value. When a check fails it prints the file, line and column with the error, as{" "}
          <Code>prog.cpp:5:30: runtime error: signed integer overflow</Code>. It pairs with AddressSanitizer as{" "}
          <Code>-fsanitize=address,undefined</Code>, and costs about a doubling of run time, so it belongs in test and
          debug builds.
        </p>
      </Definition>
      <Example name="Stopping at the first report">
        <CodeBlock label="At the terminal">{`$ g++ -O1 -g -fsanitize=address,undefined -fno-sanitize-recover=all prog.cpp -o prog
$ UBSAN_OPTIONS=print_stacktrace=1 ./prog
prog.cpp:5:30: runtime error: signed integer overflow: 1073741824 * 2 cannot be represented in type 'int'
    #0 0x55d1c2a4f1b9 in main prog.cpp:5`}</CodeBlock>
        <p>
          By default UBSan reports and carries on; <Code>-fno-sanitize-recover=all</Code> makes it stop at the first
          report with a failing exit status, so a test run cannot miss it. Its options come from the environment
          variable <Code>UBSAN_OPTIONS</Code>, as AddressSanitizer&rsquo;s come from <Code>ASAN_OPTIONS</Code>.
        </p>
      </Example>
      <Gap>
        <p>
          A sanitiser checks only the code that runs, with the values it runs with. An overflow on a path the tests
          never take is never reported, so sanitisers are only as good as the tests run under them.
        </p>
      </Gap>
      <Slot id="san-ubsan" />

      <Principle name="Warnings">
        <p>
          The compiler finds some undefined behaviour before the program runs. <Code>-Wall -Wextra</Code> turn on the
          warnings worth having, among them <Code>-Wreturn-type</Code> for a function that can fall off its end,{" "}
          <Code>-Wuninitialized</Code>, <Code>-Wshift-count-overflow</Code> for a constant shift that is too far, and{" "}
          <Code>-Warray-bounds</Code>, which needs <Code>-O2</Code> to see far enough. <Code>-Werror</Code> makes every
          warning stop the build, so none is ignored. Warnings see only what the compiler can prove at compile time;
          sanitisers see what actually happens. Use both.
        </p>
      </Principle>
      <Gap>
        <p>
          An optimised build stuck in a loop that should have ended shows in <Code>top</Code> or <Code>ps</Code> as a
          process in state <Code>R</Code>, running, at full use of a core. Stop it with Ctrl-C or <Code>kill</Code>,
          then rebuild with UBSan to find out why.
        </p>
      </Gap>
      <Picture>
        <p>
          Undefined behaviour is a contract the program signs without reading. The optimiser holds it to every word,
          warnings read the contract before signing, and the sanitiser watches the program keep it.
        </p>
      </Picture>
      <Check>
        <p>
          A function computes <Code>a * b</Code> for ints from a file. It passes every test under UBSan. Can it still
          overflow in use?
        </p>
        <Answer>
          <p>
            Yes. UBSan reported nothing because no test gave values whose product overflows. A larger pair in a real
            file would still be undefined; test the edges, or check before multiplying.
          </p>
        </Answer>
      </Check>
      <Slot id="san-warnings" />

      <Next>
        <NextLesson id="cpp-bindings">
          Binding C++ to Python: calling compiled code from Python, first through ctypes and then with pybind11, and
          handing NumPy arrays across without copying them.
        </NextLesson>
        <p>
          <strong className="font-medium">Native extensions.</strong> PyTorch, NumPy and every fast Python library run C
          and C++ underneath, and their test suites run under the sanitisers, because a single overflow in a kernel can
          corrupt a model&rsquo;s weights without an error.
        </p>
      </Next>
    </>
  );
}

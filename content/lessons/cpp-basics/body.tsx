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
import { VectorGrowth } from "@/components/viz/lazy";

/** C and C++ for performance, lesson 1: references, const and namespaces, and std::string and std::vector. */
export default function Body() {
  return (
    <>
      <p>
        C gave you the machine as it is: bytes, addresses and memory you ask for and give back. Almost everything in it
        is still in C++, which compiles to the same machine code just as fast. What C++ adds is help the compiler can
        check: a way to name a variable twice without a pointer, rules it enforces about what may change, and library
        types that look after their own memory. Programs that need speed, from PyTorch&rsquo;s kernels to the servers
        that run models, are written in it. This lesson covers the parts of C++ every later lesson uses.
      </p>
      <p>
        A C++ file ends in <Code>.cpp</Code> and is compiled by <Code>g++</Code> in place of <Code>gcc</Code>:{" "}
        <Code>g++ -std=c++20 -Wall -o prog prog.cpp</Code>. C&rsquo;s headers come with a <Code>c</Code> in front and no{" "}
        <Code>.h</Code>, so <Code>{"#include <cstdio>"}</Code> brings <Code>std::printf</Code>, which prints as{" "}
        <Code>printf</Code> did. C++ also has <Code>std::cout &lt;&lt; x</Code> for printing, but this module keeps to
        printf, which you know. And <Code>main</Code> may end without <Code>return 0;</Code>: reaching its end returns
        0.
      </p>

      <h2 className="text-h4">References</h2>
      <Definition term="References">
        <p>
          <Code>int&amp; r = x;</Code> makes <Code>r</Code> a <em>reference</em> to <Code>x</Code>: a second name for
          the same variable, not a copy and not a variable of its own. Reading <Code>r</Code> reads <Code>x</Code>, and
          assigning to <Code>r</Code> assigns to <Code>x</Code>. A reference is bound once, when it is made, so it must
          be given a variable then; it can never be made to name another, and it is never null.
        </p>
      </Definition>
      <Example name="Swapping, with references">
        <CodeBlock label="In C++">{`void swap(int& a, int& b) {
    int t = a;
    a = b;
    b = t;
}

int x = 3, y = 8;
swap(x, y);              // x is 8, y is 3`}</CodeBlock>
        <p>
          In C, <Code>swap</Code> took two pointers and the call passed <Code>&amp;x</Code> and <Code>&amp;y</Code>.
          Here <Code>a</Code> and <Code>b</Code> are references, bound to <Code>x</Code> and <Code>y</Code> when the
          call starts, so the function changes the caller&rsquo;s variables and the call looks like any other. Under the
          hood the compiler passes the addresses, exactly as the C version did, so it costs nothing more.
        </p>
      </Example>
      <Principle name="By value, or by reference">
        <p>
          A parameter written <Code>int n</Code> is a copy: the function may change it and the caller never sees. A
          parameter written <Code>int&amp; n</Code> is the caller&rsquo;s variable under a new name. So the parameter
          list says which arguments a function may change, and the call site looks the same either way.
        </p>
      </Principle>
      <Gap>
        <p>
          After <Code>int&amp; r = a;</Code>, the line <Code>r = b;</Code> does not make <Code>r</Code> name{" "}
          <Code>b</Code>. It copies <Code>b</Code>&rsquo;s value into <Code>a</Code>, since <Code>r</Code> is{" "}
          <Code>a</Code>. Nothing can rebind a reference.
        </p>
      </Gap>
      <Check>
        <p>
          A function returns <Code>int&amp;</Code>, a reference to one of its own local variables. Why is the reference
          the caller gets no use?
        </p>
        <Answer>
          <p>
            The local variable lives in the function&rsquo;s stack frame, which is gone once the function returns. The
            reference names a variable that no longer exists, so reading it is undefined behaviour, exactly as with a
            pointer to a dead local in C. g++ warns about it with <Code>-Wall</Code>.
          </p>
        </Answer>
      </Check>
      <Slot id="ref-basics" />

      <h2 className="text-h4">const and namespaces</h2>
      <Principle name="const">
        <p>
          <Code>const int limit = 10;</Code> can never be assigned again, and the compiler refuses any line that tries.
          The most common use is a <em>const reference</em> parameter:{" "}
          <Code>int total(const std::vector&lt;int&gt;&amp; xs)</Code> passes the vector without copying a single
          element, as a reference does, and promises that <Code>total</Code> will not change it. Passing a large value
          by <Code>const&amp;</Code> is the C++ habit for anything bigger than a few numbers. A const reference may also
          be bound to a temporary value, such as <Code>const int&amp; r = 5;</Code>, which a plain reference may not.
        </p>
      </Principle>
      <Principle name="const and pointers, right to left">
        <p>
          With pointers there are two things that might be const: the pointer and what it points at. Read the
          declaration from the name leftwards. <Code>const int* p</Code> is &ldquo;p is a pointer to an int that is
          const&rdquo;: <Code>*p = 1</Code> is refused, but <Code>p</Code> may point elsewhere.{" "}
          <Code>int* const q</Code> is &ldquo;q is a const pointer to an int&rdquo;: <Code>*q = 1</Code> is fine, but{" "}
          <Code>q</Code> may never point elsewhere. <Code>const int* const r</Code> is both. <Code>int const*</Code>{" "}
          means the same as <Code>const int*</Code>: a const to the left of the star belongs to the int.
        </p>
      </Principle>
      <Definition term="Namespaces">
        <p>
          A <em>namespace</em> is a named family of declarations, so two libraries can each have a function called{" "}
          <Code>parse</Code>. Everything in the standard library is in the namespace <Code>std</Code>, and{" "}
          <Code>::</Code> reaches into one: <Code>std::vector</Code>, <Code>geo::area</Code>.{" "}
          <Code>using std::vector;</Code> lets one name be written without its prefix, and{" "}
          <Code>using namespace std;</Code> lets every name be, which is fine in a short program but never in a header,
          where it would leak into every file that includes it.
        </p>
        <CodeBlock label="In C++">{`namespace geo {
int area(int w, int h) { return w * h; }
}

int area = geo::area(3, 4);   // a variable called area, and geo's function: no clash`}</CodeBlock>
      </Definition>
      <Slot id="ref-const" />

      <h2 className="text-h4">std::string and std::vector</h2>
      <Definition term="std::string">
        <p>
          <Code>std::string</Code>, from <Code>{"<string>"}</Code>, is text that owns its characters. It knows its
          length, <Code>s.size()</Code>; it grows as you add to it with <Code>+</Code> or <Code>+=</Code>; and{" "}
          <Code>==</Code> compares the characters, not addresses as <Code>==</Code> on two <Code>char*</Code> did.
          Assigning one string to another copies the characters, so the two are independent afterwards.{" "}
          <Code>s.c_str()</Code> gives a <Code>const char*</Code> ending in a zero byte, for C functions such as{" "}
          <Code>printf</Code>&rsquo;s <Code>%s</Code>.
        </p>
      </Definition>
      <Definition term="std::vector">
        <p>
          <Code>std::vector&lt;int&gt;</Code>, from <Code>{"<vector>"}</Code>, is an array of ints that owns a block of
          memory on the heap and frees it when the vector itself goes away. <Code>v.push_back(7)</Code> adds 7 at the
          end, <Code>v.size()</Code> is how many elements it holds, and <Code>v[i]</Code> is element <Code>i</Code>, as
          in an array. Assigning a vector copies every element. The type in angle brackets says what it holds:{" "}
          <Code>std::vector&lt;std::string&gt;</Code> is a vector of strings.
        </p>
        <CodeBlock label="In C++">{`std::vector<int> v{4, 1, 7};   // three elements
v.push_back(2);                  // four
int sum = 0;
for (int x : v) sum += x;        // each element in turn: sum is 14
for (int& x : v) x *= 10;        // a reference to each: v is now 40 10 70 20`}</CodeBlock>
      </Definition>
      <Principle name="[] and at()">
        <p>
          <Code>v[i]</Code> does no check, exactly like an array in C: an index past the end reads or writes whatever
          memory is there, and AddressSanitizer catches it as a <Code>heap-buffer-overflow</Code>. <Code>v.at(i)</Code>{" "}
          checks the index and throws <Code>std::out_of_range</Code> if it is not less than <Code>v.size()</Code>, which
          stops the program unless something catches it. Inner loops use <Code>[]</Code> with indexes they know are
          good; <Code>at</Code> is for an index that came from outside.
        </p>
      </Principle>
      <Check>
        <p>
          <Code>std::string a = &quot;cat&quot;; std::string b = a; b += &quot;s&quot;;</Code> What is <Code>a</Code>{" "}
          now, and how does that differ from two Python names for one list?
        </p>
        <Answer>
          <p>
            <Code>a</Code> is still <Code>cat</Code>. <Code>b = a</Code> copied the characters into <Code>b</Code>
            &rsquo;s own memory, so changing <Code>b</Code> leaves <Code>a</Code> alone. Two Python names for one list
            share it, and appending through one changes what the other sees.
          </p>
        </Answer>
      </Check>
      <Slot id="vec-string" />

      <Definition term="Size and capacity">
        <p>
          A vector&rsquo;s block has room for <Code>v.capacity()</Code> elements, of which the first{" "}
          <Code>v.size()</Code> are in use. <Code>push_back</Code> on a vector with room to spare writes into the next
          free slot. On a full one it must <em>reallocate</em>: ask for a bigger block, move every element across, free
          the old block, then add the new element. g++&rsquo;s library makes the new capacity twice the old size, or 1
          for an empty vector, so capacities go 1, 2, 4, 8, 16.
        </p>
      </Definition>
      <Interactive name="A vector growing">
        <p className="text-body text-ink-secondary">
          Push elements onto a vector and watch its block: a filled cell is an element in use, an empty one is capacity
          to spare. When the block is full, the next push moves everything to a block twice the size.
        </p>
        <VectorGrowth />
      </Interactive>
      <Principle name="Doubling makes push_back cheap on average">
        <p>
          Pushing <Code>n</Code> elements onto an empty vector moves elements only at the pushes that find it full, when
          it holds 1, 2, 4, and so on up to fewer than <Code>n</Code>, so fewer than <Code>2n</Code> moves in all. Each
          push costs amortised constant time, as the dynamic array in the lesson on running time did. When you know the
          final size, <Code>v.reserve(n)</Code> asks for a block of exactly <Code>n</Code> at once, and no push up to{" "}
          <Code>n</Code> reallocates. <Code>v.clear()</Code> makes the size 0 and keeps the block.
        </p>
      </Principle>
      <Gap>
        <p>
          A pointer, a reference or an iterator to an element is an address in the vector&rsquo;s block. When a push
          reallocates, the block is freed and the address dangles: <Code>int&amp; first = v[0]; v.push_back(9);</Code>{" "}
          then reading <Code>first</Code> is a use after free, which AddressSanitizer reports as{" "}
          <Code>heap-use-after-free</Code>. Take addresses into a vector only once it has stopped growing, or reserve
          first.
        </p>
      </Gap>
      <Picture>
        <p>
          A vector is a car park with a fixed number of bays. Cars park in the next free bay until it is full; then
          every car is driven to a car park twice the size and the old one is closed. Anyone who wrote down a bay number
          in the old car park now has the number of a closed bay.
        </p>
      </Picture>
      <TryIt id="cb-try-growth">
        <p>
          Run it. A Python list grows the same way, by more than one slot when it runs out, so its size in bytes jumps
          only now and then. Python&rsquo;s steps are about an eighth larger each time rather than double, but the
          reasoning is the same: rare big moves, so appends are cheap on average.
        </p>
      </TryIt>
      <Slot id="vec-growth" />

      <Next>
        <NextLesson id="cpp-raii">
          Resources and ownership: how a vector knows when to free its block. Constructors and destructors run at fixed
          points in a program, and C++ ties every resource, memory, files and locks, to an object&rsquo;s lifetime.
        </NextLesson>
        <p>
          <strong className="font-medium">Copies and moves.</strong> Assigning a vector copies every element. Later
          lessons show when C++ copies, when it can move the block across instead for almost nothing, and why that
          matters for speed.
        </p>
      </Next>
    </>
  );
}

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
import { CopyOrMove } from "@/components/viz/lazy";

/** C and C++ for performance, lesson 3: copy constructors and assignment, then moves, rvalue references and the rule of five. */
export default function Body() {
  return (
    <>
      <p>
        In Resources and ownership a unique_ptr could be moved but not copied, and a vector freed its block when it
        went. Both rest on what this lesson is about: the four member functions that say what happens when one object is
        made from another, or assigned another. Getting them wrong frees a block twice; getting them right lets a
        program pass tensors of gigabytes around for the cost of a pointer.
      </p>

      <h2 className="text-h4">Copies</h2>
      <Definition term="Copy constructor and copy assignment">
        <p>
          The <em>copy constructor</em>, <Code>T(const T&amp; other)</Code>, makes a new object as a copy of another. It
          runs for <Code>T b = a;</Code> and <Code>T b(a);</Code>, when an argument is passed by value, and when a
          function returns a named local by value and the copy is not elided. <em>Copy assignment</em>,{" "}
          <Code>T&amp; operator=(const T&amp; other)</Code>, copies into an object that already exists, and runs for{" "}
          <Code>b = a;</Code>. The rule for telling them apart: a declaration makes a new object, so it runs a
          constructor, even though it is written with <Code>=</Code>.
        </p>
      </Definition>
      <Principle name="The copies the compiler writes">
        <p>
          A class that declares neither gets both from the compiler, which copies each field in turn. For ints, strings
          and vectors that is right, since each field copies itself properly. For a raw pointer that owns a block it is
          wrong: copying the pointer copies the address, not the block, so two objects now point at one block, and the
          second destructor to run frees it again.
        </p>
      </Principle>
      <Example name="A shallow copy">
        <CodeBlock label="In C++">{`struct Raw {
    int* data;
    explicit Raw(int n) : data(new int[n]()) {}
    ~Raw() { delete[] data; }
};

Raw a(4);
Raw b = a;     // b.data == a.data: one block, two owners
}              // b's destructor frees it; a's frees it again`}</CodeBlock>
        <p>
          AddressSanitizer stops this program with <Code>attempting double-free</Code>. Any write through{" "}
          <Code>b.data</Code> also changes <Code>a</Code>&rsquo;s numbers, which is just as wrong.
        </p>
      </Example>
      <Principle name="A deep copy">
        <p>
          The fix is to write the copy constructor so that it asks for a new block and copies the elements into it. Copy
          assignment does the same for an object that already holds a block: make the new block and copy, free the old
          one, then take the new one. Doing it in that order makes <Code>a = a;</Code> safe, since nothing is freed
          before it has been copied; many classes also start with <Code>if (this == &amp;other) return *this;</Code>.
        </p>
      </Principle>
      <Check>
        <p>
          A copy assignment frees its own old block first, then copies <Code>other</Code>&rsquo;s elements into a new
          one. What goes wrong with <Code>a = a;</Code>?
        </p>
        <Answer>
          <p>
            <Code>other</Code> is <Code>a</Code> itself, so freeing the old block frees the very elements it is about to
            copy. It then reads freed memory, a use after free. Copying first and freeing last, or checking for
            self-assignment, avoids it.
          </p>
        </Answer>
      </Check>
      <Slot id="copy-ctor" />

      <Principle name="The rule of three">
        <p>
          A class that needs a destructor of its own is managing something by hand, and then it needs its own copy
          constructor and copy assignment too: the three come together. Or copying makes no sense for it, as for a
          unique_ptr, and it forbids copies by declaring them <Code>= delete</Code>, so that any copy is a compile error
          rather than a double free.
        </p>
      </Principle>
      <Gap>
        <p>
          Passing a <Code>std::vector</Code> by value copies every element, at every call. A function that only reads it
          should take <Code>const std::vector&lt;T&gt;&amp;</Code>. Copies that nobody asked for are the commonest way a
          correct C++ program is slow.
        </p>
      </Gap>
      <TryIt id="cm-try-copy">
        <p>
          Run it. In Python <Code>b = a</Code> copies nothing; <Code>copy.copy</Code> makes a new outer list sharing the
          inner ones, the shallow copy that bit <Code>Raw</Code>; and <Code>copy.deepcopy</Code> copies all the way
          down. A C++ copy constructor decides which of these its class does.
        </p>
      </TryIt>
      <Slot id="copy-rule" />

      <h2 className="text-h4">Moves</h2>
      <Definition term="lvalues, rvalues and rvalue references">
        <p>
          An <em>lvalue</em> is something with a name or an address the program can use again, such as <Code>a</Code> or{" "}
          <Code>v[2]</Code>. An <em>rvalue</em> is a temporary about to vanish, such as <Code>make(3)</Code> or{" "}
          <Code>a + b</Code>. An <em>rvalue reference</em>, <Code>T&amp;&amp;</Code>, binds only to an rvalue. So a
          function with one overload taking <Code>const T&amp;</Code> and another taking <Code>T&amp;&amp;</Code> can
          tell, at compile time, whether its argument will be used again.
        </p>
      </Definition>
      <Definition term="Move constructor and move assignment">
        <p>
          The <em>move constructor</em>, <Code>T(T&amp;&amp; other)</Code>, makes a new object from an rvalue by taking
          its resources: it copies the pointer and the size, then sets <Code>other</Code>&rsquo;s pointer to{" "}
          <Code>nullptr</Code> and its size to 0, so that <Code>other</Code>&rsquo;s destructor frees nothing.{" "}
          <em>Move assignment</em>, <Code>T&amp; operator=(T&amp;&amp; other)</Code>, frees its own block and takes{" "}
          <Code>other</Code>&rsquo;s. Either costs the same for a block of 4 bytes or 4 gigabytes. The source is left{" "}
          <em>valid but unspecified</em>: it may be destroyed or assigned a new value, and a moved-from vector is empty.
        </p>
      </Definition>
      <Principle name="std::move is only a cast">
        <p>
          <Code>std::move(a)</Code>, from <Code>{"<utility>"}</Code>, moves nothing. It turns the name <Code>a</Code>{" "}
          into an rvalue, so that whatever it is passed to may choose a move: <Code>T b = std::move(a);</Code> runs the
          move constructor. It is a promise that you will not use <Code>a</Code>&rsquo;s value again. On a{" "}
          <Code>const</Code> object it gives a <Code>const T&amp;&amp;</Code>, which a move constructor cannot take, so
          the copy constructor runs instead, without a word.
        </p>
      </Principle>
      <Interactive name="Copy or move">
        <p className="text-body text-ink-secondary">
          Choose a line, run on a Buffer that owns a block of ints and prints which special member runs. See whether it
          copies the block, moves it or does neither, and each Buffer&rsquo;s size afterwards.
        </p>
        <CopyOrMove />
      </Interactive>
      <Slot id="move-basics" />

      <Principle name="Returning by value is cheap">
        <p>
          <Code>return Buffer(n);</Code> builds the result straight into the caller&rsquo;s variable: C++17 promises
          this <em>copy elision</em>, so nothing is copied or moved. Returning a named local is usually elided too, and
          at worst moved. So <Code>return std::move(local);</Code> only gets in the way, and g++&rsquo;s{" "}
          <Code>-Wall</Code> warns that it prevents copy elision.
        </p>
      </Principle>
      <Principle name="noexcept moves">
        <p>
          When a vector grows, it builds its elements in the new block from the old ones. If building one threw an
          exception halfway, moved elements would already have been taken from the old block, and the vector could not
          be put back as it was. So a vector moves its elements only if their move constructor is marked{" "}
          <Code>noexcept</Code>, a promise that it cannot throw; otherwise it copies them. A move constructor that only
          takes pointers cannot throw, so mark it <Code>noexcept</Code>, or every growth copies everything.
        </p>
      </Principle>
      <Principle name="The rule of five, and of zero">
        <p>
          A class that manages a resource by hand writes all five: the destructor, the copy constructor and copy
          assignment, and the move constructor and move assignment. Declaring any of the first three stops the compiler
          writing the moves, so a class that writes only a destructor is silently copied where it could have been moved.
          Better still is the <em>rule of zero</em>: hold resources in members that manage themselves, a{" "}
          <Code>std::vector</Code> or a <Code>std::unique_ptr</Code>, and write none of the five. The compiler&rsquo;s
          own then copy and move each member properly.
        </p>
      </Principle>
      <Picture>
        <p>
          Copying a house is building a second house with the same furniture. Moving is handing over the keys: the
          furniture stays where it is, the new owner has it, and the old owner has an empty key ring.
        </p>
      </Picture>
      <Check>
        <p>
          A class holds a <Code>std::vector&lt;float&gt;</Code> and a <Code>std::string</Code> and declares none of the
          five special members. Is <Code>T b = std::move(a);</Code> a move or a copy?
        </p>
        <Answer>
          <p>
            A move. With none of the five declared, the compiler writes a move constructor that moves each member in
            turn, so the vector and the string hand their blocks to <Code>b</Code>. That is the rule of zero at work.
          </p>
        </Answer>
      </Check>
      <Slot id="move-five" />

      <Next>
        <NextLesson id="cpp-templates">
          Templates and the standard library: how one definition of a vector serves ints, strings and Buffers alike, and
          the containers and algorithms built that way.
        </NextLesson>
        <p>
          <strong className="font-medium">Tensors.</strong> A PyTorch tensor is a small object pointing at a shared
          block of storage. Slicing or transposing it makes a new view of the same block, neither a copy nor a move, and
          only <Code>.clone()</Code> copies the numbers.
        </p>
      </Next>
    </>
  );
}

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
import { LifetimeStepper } from "@/components/viz/lazy";

/** C and C++ for performance, lesson 2: constructors, destructors and RAII, and the smart pointers built on them. */
export default function Body() {
  return (
    <>
      <p>
        In C, a function that calls <Code>malloc</Code> must call <Code>free</Code> on every way out: at the end, at
        each early <Code>return</Code>, and after each error. Miss one and memory leaks; reach one twice and the heap is
        corrupted. The vector in C++ from C never had that trouble, because it frees its block itself at a moment C++
        fixes. This lesson shows that moment, and the idiom that hangs every resource on it.
      </p>

      <h2 className="text-h4">Constructors and destructors</h2>
      <Definition term="Classes in C++">
        <p>
          A C++ <Code>struct</Code> or <Code>class</Code> is a C struct that may also have <em>member functions</em>,
          which are called on an object as <Code>obj.f()</Code> and see its fields directly. Members of a{" "}
          <Code>class</Code> are private unless marked <Code>public:</Code>, so only its own functions can touch them; a{" "}
          <Code>struct</Code>&rsquo;s are public. Two member functions are special. A <em>constructor</em>, named after
          the class, runs when an object is made and sets up its fields, usually in an initialiser list after a colon. A{" "}
          <em>destructor</em>, named after the class with a <Code>~</Code> in front, runs when the object goes away.
        </p>
        <CodeBlock label="In C++">{`class Counter {
public:
    explicit Counter(int start) : n(start) {}   // the constructor: n begins at start
    ~Counter() { std::printf("done at %d\\n", n); }   // the destructor
    void add(int k) { n += k; }
    int value() const { return n; }   // const: value() does not change the object
private:
    int n;
};`}</CodeBlock>
      </Definition>
      <Principle name="When a local object is made and dropped">
        <p>
          A local object is constructed at the line that declares it and destroyed at the closing brace of the block
          that holds it. Objects in one block are destroyed in the reverse order of their construction, the last made
          first, so an object made later, which may lean on an earlier one, is gone before it. A class&rsquo;s own
          fields are made in the order they are declared, before its constructor&rsquo;s body runs, and dropped in
          reverse after its destructor&rsquo;s body.
        </p>
      </Principle>
      <Definition term="new and delete">
        <p>
          <Code>new Counter(5)</Code> makes a <Code>Counter</Code> on the heap, runs its constructor and returns a
          pointer to it; <Code>delete p</Code> runs the destructor and gives the memory back. They are C++&rsquo;s{" "}
          <Code>malloc</Code> and <Code>free</Code>, with the constructor and destructor added. An object made with{" "}
          <Code>new</Code> lives until something deletes it, whatever scope ends, so it can leak exactly as a{" "}
          <Code>malloc</Code> block can.
        </p>
      </Definition>
      <Check>
        <p>
          <Code>{"{ Counter a(1); Counter b(2); }"}</Code> Which destructor prints first at the closing brace, and why
          that order?
        </p>
        <Answer>
          <p>
            b&rsquo;s, printing <Code>done at 2</Code>, then a&rsquo;s. Objects are dropped in the reverse order they
            were made, so anything made later, which might hold a reference to an earlier object, goes before the object
            it might use.
          </p>
        </Answer>
      </Check>
      <Slot id="raii-lifetimes" />

      <h2 className="text-h4">Resource acquisition is initialisation</h2>
      <Definition term="RAII">
        <p>
          <em>Resource acquisition is initialisation</em>: a class takes a resource in its constructor and gives it back
          in its destructor, and the program holds the resource only through an object of that class. The resource is
          then given back exactly when the object goes out of scope, once, on every way out. Memory, open files, locks
          and network connections are all held this way in C++. <Code>std::vector</Code> is RAII for its block of
          memory.
        </p>
      </Definition>
      <Example name="A file that closes itself">
        <CodeBlock label="In C++">{`class File {
public:
    explicit File(const char* path) : f(std::fopen(path, "w")) {
        if (!f) throw std::runtime_error("cannot open");
    }
    ~File() { std::fclose(f); }
    void write(const char* text) { std::fputs(text, f); }
private:
    std::FILE* f;
};

void save() {
    File out("log.txt");
    out.write("started\\n");
    if (std::rand() % 2) return;     // closed here
    out.write("finished\\n");
}                                    // or here`}</CodeBlock>
        <p>
          <Code>save</Code> never calls <Code>fclose</Code>, and cannot forget to: the destructor runs at the early
          return and at the end alike.
        </p>
      </Example>
      <Principle name="Exceptions unwind the stack">
        <p>
          <Code>throw std::runtime_error(&quot;disk full&quot;)</Code>, from <Code>{"<stdexcept>"}</Code>, stops the
          function at once and leaves every function on the way up until a <Code>try</Code> block whose{" "}
          <Code>catch</Code> matches, as Python&rsquo;s <Code>raise</Code> did. On the way, every local object already
          made in each function it leaves is destroyed, in reverse order. This is <em>stack unwinding</em>, and it is
          why RAII is safe with exceptions: no resource held by an object is left behind, however far the exception
          travels.
        </p>
      </Principle>
      <Interactive name="Lifetimes, a line at a time">
        <p className="text-body text-ink-secondary">
          Choose a program and step through it. Each object prints when it is made and when it is dropped; watch which
          objects are alive after each line, through blocks, early returns, an exception and two smart pointers.
        </p>
        <LifetimeStepper />
      </Interactive>
      <Gap>
        <p>
          RAII works for objects that go out of scope. A raw pointer from <Code>new</Code> is not such an object: when
          the pointer goes out of scope, the pointer is dropped and the heap object it pointed at is not. That is why
          modern C++ almost never writes <Code>new</Code> and <Code>delete</Code> by hand, and uses the smart pointers
          below.
        </p>
      </Gap>
      <TryIt id="rp-try-with">
        <p>
          Run it. Python&rsquo;s <Code>with</Code> gives the same guarantee for the objects it names, closing b then a
          as the exception passes, even before the <Code>except</Code> runs. The difference is that in C++ every object
          behaves this way, with no <Code>with</Code> to write.
        </p>
      </TryIt>
      <Slot id="raii-paths" />

      <h2 className="text-h4">Smart pointers</h2>
      <Definition term="std::unique_ptr">
        <p>
          <Code>std::unique_ptr&lt;T&gt;</Code>, from <Code>{"<memory>"}</Code>, holds a pointer to a heap object and is
          its only owner: its destructor deletes the object. <Code>auto p = std::make_unique&lt;T&gt;(args)</Code> makes
          the object and the owner in one step, with no <Code>new</Code> in sight. <Code>p-&gt;f()</Code> and{" "}
          <Code>*p</Code> work as with a raw pointer. A unique_ptr cannot be copied, since two owners would delete the
          object twice, and g++ refuses the copy. It can be <em>moved</em>: <Code>auto q = std::move(p);</Code> makes q
          the owner and leaves p empty, equal to <Code>nullptr</Code>. The next lesson shows what moving is.
        </p>
      </Definition>
      <Principle name="Ownership in the type">
        <p>
          A function that takes <Code>std::unique_ptr&lt;T&gt;</Code> by value takes ownership: the caller must move it
          in and has nothing afterwards. A function that only uses the object takes <Code>T&amp;</Code> or{" "}
          <Code>T*</Code>, a view that owns nothing, and the caller passes <Code>*p</Code> or <Code>p.get()</Code>. So
          the signature says who will delete the object, and the compiler holds everyone to it.
        </p>
      </Principle>
      <Slot id="sp-unique" />

      <Definition term="std::shared_ptr">
        <p>
          Sometimes no one part of a program is the natural owner, as when two caches hold the same tensor.{" "}
          <Code>std::shared_ptr&lt;T&gt;</Code> keeps a count of its owners beside the object. Copying a shared_ptr adds
          one to the count; destroying or resetting one takes one away; the owner that brings the count to 0 deletes the
          object. <Code>std::make_shared&lt;T&gt;(args)</Code> makes one, and <Code>p.use_count()</Code> reads the
          count. The count is changed with atomic instructions, so that threads can share it, which makes copying a
          shared_ptr cost far more than copying a raw pointer.
        </p>
      </Definition>
      <Example name="Counting owners">
        <CodeBlock label="In C++">{`auto a = std::make_shared<int>(7);   // count 1
auto b = a;                            // count 2
{
    auto c = b;                        // count 3
}                                      // c goes: count 2
a.reset();                             // count 1: b still owns the 7
b.reset();                             // count 0: the int is deleted`}</CodeBlock>
      </Example>
      <Gap>
        <p>
          Two objects that hold shared_ptrs to each other keep each other&rsquo;s count above 0 for ever, so neither is
          deleted, even when nothing else can reach them: a leak that LeakSanitizer reports as{" "}
          <Code>detected memory leaks</Code>. Make one direction a <Code>std::weak_ptr</Code>, which refers to the
          object without being an owner; <Code>w.lock()</Code> gives a shared_ptr if the object is still alive, or an
          empty one if it is not.
        </p>
      </Gap>
      <Picture>
        <p>
          A unique_ptr is a house with one set of keys: hand the keys over and they are no longer yours. A shared_ptr is
          a flat whose tenants share the rent; the last to move out hands the flat back. A weak_ptr is a friend who
          knows the address but pays nothing, and must check that someone still lives there before visiting.
        </p>
      </Picture>
      <Check>
        <p>
          Python keeps a count of the references to every object and frees it when the count reaches 0. Which C++ smart
          pointer does that resemble, and what does Python need that C++ does not, for a cycle?
        </p>
        <Answer>
          <p>
            shared_ptr: every Python reference is like an owner that adds to the count. A cycle of Python objects would
            leak in the same way, so CPython also runs a cycle collector from time to time that finds groups of objects
            only reachable from each other. C++ has none; you break the cycle yourself with weak_ptr.
          </p>
        </Answer>
      </Check>
      <Slot id="sp-shared" />

      <Next>
        <NextLesson id="cpp-move">
          Copies and moves: why a unique_ptr can be moved but not copied, what copying an object really does, and how
          moving hands a block of memory from one object to another without copying a byte of it.
        </NextLesson>
        <p>
          <strong className="font-medium">Locks.</strong> In the Concurrency module, <Code>std::lock_guard</Code> is
          RAII for a lock: made, it locks a mutex; dropped, it unlocks it, so no exception can leave a lock held.
        </p>
      </Next>
    </>
  );
}

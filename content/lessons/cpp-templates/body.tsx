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
import { Tex } from "@/components/maths/tex";
import { TemplateInstances } from "@/components/viz/lazy";

/** C and C++ for performance, lesson 4: function and class templates, then the standard library's containers, iterators and algorithms. */
export default function Body() {
  return (
    <>
      <p>
        <Code>std::vector&lt;int&gt;</Code>, <Code>std::vector&lt;std::string&gt;</Code> and a vector of the Buffers in
        Copies and moves are three different classes, yet nobody wrote three. They come from one definition, a template,
        which the compiler fills in for each type a program uses. The whole standard library is built that way, and it
        is the reason generic C++ can be as fast as code written by hand for one type.
      </p>

      <h2 className="text-h4">Function templates</h2>
      <Definition term="Function template">
        <p>
          A <em>function template</em> is a function with a type left open. <Code>template &lt;typename T&gt;</Code>{" "}
          before it names the open type, and the body uses <Code>T</Code> as if it were a type. A call either names{" "}
          <Code>T</Code>, as in <Code>biggest&lt;double&gt;(3, 4.5)</Code>, or leaves the compiler to <em>deduce</em> it
          from the arguments. Deduction matches types exactly and never converts: in <Code>biggest(3, 4.5)</Code> one
          argument says <Code>int</Code> and the other <Code>double</Code>, so the call matches nothing and fails to
          compile.
        </p>
      </Definition>
      <CodeBlock label="In C++">{`template <typename T>
T biggest(T a, T b) {
    return a < b ? b : a;   // needs only that T has <
}

biggest(3, 4);              // T is int: 4
biggest(2.5, 1.5);          // T is double: 2.5
biggest<double>(3, 4.5);    // T named, so 3 becomes 3.0: 4.5`}</CodeBlock>
      <Principle name="Instantiation">
        <p>
          A template is not code until it is used. For each type a program calls it with, the compiler writes a copy, an{" "}
          <em>instance</em>, with that type in place of <Code>T</Code>, and compiles the copy like any other function.
          This happens at compile time, so the copy for <Code>int</Code> compares ints with one machine instruction and
          nothing is decided as the program runs. It also means a template&rsquo;s demands are checked only when a copy
          is written: <Code>biggest</Code> of two structs with no <Code>&lt;</Code> fails to compile at the call, with
          an error pointing inside the template.
        </p>
      </Principle>
      <Check>
        <p>
          A program calls <Code>biggest(1, 2)</Code>, <Code>biggest(5, 3)</Code>, <Code>biggest(1.0, 2.0)</Code> and{" "}
          <Code>biggest&lt;int&gt;(7, 8)</Code>. How many copies of <Code>biggest</Code> does the compiler write?
        </p>
        <Answer>
          <p>
            Two. The first, second and fourth calls all have <Code>T</Code> as <Code>int</Code> and share one instance;
            the third has <Code>T</Code> as <Code>double</Code> and gets the other.
          </p>
        </Answer>
      </Check>
      <Slot id="tpl-functions" />

      <h2 className="text-h4">Class templates</h2>
      <Definition term="Class template">
        <p>
          A <em>class template</em> leaves a type open in a whole class:{" "}
          <Code>template &lt;typename T&gt; class Stack</Code> holds a <Code>std::vector&lt;T&gt;</Code> and has{" "}
          <Code>push(const T&amp;)</Code> and <Code>T pop()</Code>. Each use names its arguments, as in{" "}
          <Code>Stack&lt;int&gt;</Code>, and each different list of arguments is a different class. A template may also
          take a value known at compile time: <Code>std::array&lt;int, 4&gt;</Code> is four ints held inside the object
          itself, with no heap block, and <Code>std::array&lt;int, 5&gt;</Code> is another type altogether.
        </p>
      </Definition>
      <Principle name="Why std::sort beats qsort">
        <p>
          C&rsquo;s <Code>qsort</Code> is written once and takes the comparison as a function pointer, so every one of
          its comparisons is an indirect call the compiler cannot see through. <Code>std::sort</Code> is a template over
          the type and the comparison, so each copy has its comparison written in, where the optimiser can inline it
          into a single instruction. On a million ints the template is commonly several times faster, for the same
          algorithm.
        </p>
      </Principle>
      <Gap>
        <p>
          The compiler must see a template&rsquo;s whole definition wherever it writes a copy, so templates are written
          in headers, not in a <Code>.cpp</Code> file of their own. Every copy is more machine code to compile and to
          keep in the instruction cache, so a template used with dozens of types makes builds slower and programs
          larger.
        </p>
      </Gap>
      <Interactive name="Template instances">
        <p className="text-body text-ink-secondary">
          Switch calls to <Code>biggest</Code> on and off. See the copies of the template the compiler writes for them,
          as <Code>nm -C</Code> lists them in g++&rsquo;s object file, what the program prints, and the error when a
          call&rsquo;s arguments disagree on <Code>T</Code>.
        </p>
        <TemplateInstances />
      </Interactive>
      <Slot id="tpl-classes" />

      <h2 className="text-h4">Containers and iterators</h2>
      <Definition term="The standard containers">
        <p>
          <Code>std::vector&lt;T&gt;</Code> is the default: one contiguous block, indexing in constant time, adding at
          the end in amortised constant time. <Code>std::array&lt;T, N&gt;</Code> is a fixed number held in place.{" "}
          <Code>std::map&lt;K, V&gt;</Code> and <Code>std::set&lt;K&gt;</Code> keep their keys sorted in a balanced
          binary search tree, so finding, adding and removing take <Tex>O(\log n)</Tex> and a loop visits keys in order.{" "}
          <Code>std::unordered_map</Code> and <Code>std::unordered_set</Code> hash their keys instead, for constant time
          on average and no order at all. Indexing a map with <Code>m[k]</Code> inserts <Code>k</Code> with a default
          value, such as 0, if it is missing; <Code>m.count(k)</Code> or <Code>m.find(k)</Code> only look.
        </p>
      </Definition>
      <Definition term="Iterators and half-open ranges">
        <p>
          An <em>iterator</em> marks a position in a container: <Code>*it</Code> is the element there and{" "}
          <Code>++it</Code> moves to the next. <Code>v.begin()</Code> is the first position and <Code>v.end()</Code> the
          position <em>one past the last</em>, which may be compared with but never read. A range is a pair{" "}
          <Code>[first, last)</Code>, half-open as Python&rsquo;s slices are, so <Code>end() - begin()</Code> is the
          number of elements and an empty range has <Code>first == last</Code>. A range-based <Code>for</Code> loop is
          this pair, written for you.
        </p>
      </Definition>
      <Gap>
        <p>
          When a vector grows past its capacity it moves to a new block, as in C++ from C, and every iterator, pointer
          and reference into the old block now points at freed memory. Never hold an iterator across a{" "}
          <Code>push_back</Code>; AddressSanitizer reports a <Code>heap-use-after-free</Code> if you do.
        </p>
      </Gap>
      <Slot id="stl-containers" />

      <h2 className="text-h4">Algorithms</h2>
      <Principle name="Algorithms take ranges">
        <p>
          The algorithms in <Code>{"<algorithm>"}</Code> and <Code>{"<numeric>"}</Code> work on any range, from any
          container: <Code>std::sort(v.begin(), v.end())</Code> sorts in <Tex>O(n \log n)</Tex>; <Code>std::find</Code>{" "}
          returns an iterator to the first match, or the range&rsquo;s end if there is none; <Code>std::count</Code>{" "}
          counts matches; <Code>std::max_element</Code> returns an iterator to the largest; <Code>std::reverse</Code>{" "}
          reverses in place; and <Code>std::accumulate(first, last, init)</Code> adds them up, starting from{" "}
          <Code>init</Code> and in <Code>init</Code>&rsquo;s type. On a sorted range, <Code>std::lower_bound</Code>{" "}
          finds by binary search the first position whose element is not less than a value, in <Tex>O(\log n)</Tex>.
        </p>
      </Principle>
      <Definition term="Lambdas">
        <p>
          A <em>lambda</em> is a function written where it is needed, as Python&rsquo;s <Code>lambda</Code> is but with
          a body of statements: <Code>[](int a, int b) {"{ return a > b; }"}</Code> compares backwards, so{" "}
          <Code>std::sort(v.begin(), v.end(), cmp)</Code> with it sorts largest first. The square brackets say which
          local variables it may use: <Code>[k]</Code> copies <Code>k</Code> in, <Code>[&amp;k]</Code> refers to it, and{" "}
          <Code>[&amp;]</Code> refers to every one it uses. Each lambda has a type of its own, so a template given one
          writes a copy with its body inlined.
        </p>
      </Definition>
      <Example name="Removing every odd number">
        <CodeBlock label="In C++">{`std::vector<int> v{4, 7, 2, 9, 6};
auto odd = [](int x) { return x % 2 == 1; };
auto keep_end = std::remove_if(v.begin(), v.end(), odd);
v.erase(keep_end, v.end());   // v is {4, 2, 6}`}</CodeBlock>
        <p>
          <Code>std::remove_if</Code> cannot shrink a vector, since it sees only a range. It moves the elements to keep
          to the front, in order, and returns where they end; <Code>erase</Code> then cuts off the rest. Forgetting the{" "}
          <Code>erase</Code> leaves the size unchanged, with leftovers at the end.
        </p>
      </Example>
      <Picture>
        <p>
          A container is a bookshelf, an iterator a finger on one spine, and <Code>end()</Code> the empty space just
          past the last book. An algorithm is told where to start and where to stop, and never needs to know whose shelf
          it is.
        </p>
      </Picture>
      <TryIt id="ct-try-bisect">
        <p>
          Run it. <Code>bisect_left</Code> is <Code>std::lower_bound</Code> and <Code>bisect_right</Code> is{" "}
          <Code>std::upper_bound</Code>, both as positions. Sorting by <Code>key=len</Code> is a comparison by length,
          which in C++ is a lambda comparing <Code>a.size()</Code> with <Code>b.size()</Code>.
        </p>
      </TryIt>
      <Check>
        <p>
          <Code>std::vector&lt;int&gt; v{"{5, 2, 8}"};</Code>. Is <Code>*v.end()</Code> the last element, 8?
        </p>
        <Answer>
          <p>
            No. <Code>v.end()</Code> is the position one past the last element, where there is no element, so reading it
            is undefined. The last element is <Code>*(v.end() - 1)</Code>, or more simply <Code>v.back()</Code>.
          </p>
        </Answer>
      </Check>
      <Slot id="stl-algorithms" />

      <Next>
        <NextLesson id="cpp-layout">
          Data layout: why a vector beats a linked list by far more than its big O says, and how laying fields out by
          column rather than by record makes loops faster still.
        </NextLesson>
        <p>
          <strong className="font-medium">Kernels for every type.</strong> PyTorch writes each of its operations once,
          as a C++ template, and instantiates it for float, double, half precision and the integer types, so one
          addition kernel serves every dtype at full speed.
        </p>
      </Next>
    </>
  );
}

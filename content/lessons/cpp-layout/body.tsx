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
  Table,
} from "@/components/lesson/blocks";
import { NextLesson } from "@/components/lesson/next-lesson";
import { Code, CodeBlock } from "@/components/lesson/code-block";
import { TryIt } from "@/components/lesson/code-question";
import { Slot } from "@/components/lesson/slot";
import { Tex } from "@/components/maths/tex";
import { CacheLines } from "@/components/viz/lazy";

/** C and C++ for performance, lesson 5: contiguous memory and cache lines, then arrays of structs against structs of arrays. */
export default function Body() {
  return (
    <>
      <p>
        Every algorithm so far was judged by counting its steps. On a real machine a step that reads memory can cost one
        nanosecond or a hundred, depending on where the bytes are, and a program that keeps its data in the wrong shape
        spends most of its time waiting. This lesson is about that shape: which bytes sit next to which, and why it
        matters as much as the algorithm.
      </p>

      <h2 className="text-h4">Caches and lines</h2>
      <Definition term="The memory hierarchy">
        <p>
          Main memory is far from the processor: fetching from it takes about 100 nanoseconds, time for hundreds of
          instructions. So the processor keeps copies of recently used memory in <em>caches</em>, small and fast
          memories close to it: about 32 KB of L1, a nanosecond away; a megabyte or two of L2; and tens of megabytes of
          L3 shared between cores. A read found in a cache is a <em>hit</em>; one that must go further out is a{" "}
          <em>miss</em>.
        </p>
      </Definition>
      <Table
        label="Where memory is read from"
        columns={["Where", "Typical size", "Time to read"]}
        rows={[
          ["L1 cache", "32 to 48 KB per core", "about 1 ns"],
          ["L2 cache", "1 to 2 MB per core", "about 4 ns"],
          ["L3 cache", "tens of MB, shared", "about 15 ns"],
          ["Main memory", "gigabytes", "about 100 ns"],
        ]}
      />
      <Principle name="Memory moves a line at a time">
        <p>
          Caches never fetch a single byte. They fetch a <em>cache line</em>, 64 aligned bytes on x86-64 and most ARM
          processors, so reading one <Code>int</Code> brings in the fifteen beside it. A loop that goes on to read those
          neighbours finds them already there: this is <em>spatial locality</em>. Reading the same bytes again soon,
          before they are pushed out, is <em>temporal locality</em>. A loop that walks memory in order gets a third
          gift: the hardware <em>prefetcher</em> notices the pattern and fetches lines before the loop asks.
        </p>
      </Principle>
      <Example name="Counting lines">
        <p>
          A <Code>std::vector&lt;double&gt;</Code> of 1,000 values starting on a line boundary takes 8,000 bytes, so a
          loop over it fetches <Code>8000 / 64 = 125</Code> lines, eight values in each. Read every eighth value instead
          and the loop still fetches all 125 lines, using one value of each: a stride of a line or more costs as much
          memory traffic as reading everything.
        </p>
      </Example>
      <Principle name="Loop order in a row-major array">
        <p>
          C and C++ store a two-dimensional array <em>row-major</em>: <Code>a[i][j]</Code> sits at element{" "}
          <Code>i * columns + j</Code>, so each row is contiguous. Looping with <Code>j</Code> innermost walks along a
          row, one line per sixteen floats. Swapping the loops walks down a column, a whole row&rsquo;s length per step,
          and on a large matrix every access is a fresh line and probably a miss. Same arithmetic, often five to ten
          times slower.
        </p>
      </Principle>
      <Check>
        <p>
          A <Code>float m[1024][1024]</Code> is summed with <Code>i</Code> as the inner loop and <Code>j</Code> as the
          outer. How many floats apart are two accesses in a row?
        </p>
        <Answer>
          <p>
            1,024. Changing <Code>i</Code> by one moves a whole row, 1,024 floats or 4 KB, so each access lands on a
            different cache line from the last.
          </p>
        </Answer>
      </Check>
      <Slot id="lines-hierarchy" />

      <Principle name="Why a vector beats a linked list">
        <p>
          A <Code>std::vector</Code> is one contiguous block: a loop over it uses every byte of every line and the
          prefetcher streams the block in. A <Code>std::list</Code> allocates each node separately, so nodes lie
          wherever the heap put them, each with two pointers beside its value. Walking it is <em>pointer chasing</em>:
          the address of the next node is unknown until this one has arrived, so the misses come one after another and
          nothing can be fetched ahead. Inserting into the middle of a list is <Tex>O(1)</Tex> on paper, but finding the
          middle first costs a miss per node, and a vector&rsquo;s shift of contiguous memory usually wins below many
          thousands of elements.
        </p>
      </Principle>
      <Gap>
        <p>
          A <Code>std::vector&lt;Particle*&gt;</Code> or <Code>std::vector&lt;std::unique_ptr&lt;Particle&gt;&gt;</Code>{" "}
          is contiguous only in its pointers: the Particles themselves are scattered over the heap, and a loop over them
          chases pointers as a list does. Keep the objects themselves in the vector where you can.
        </p>
      </Gap>
      <Slot id="lines-list" />

      <h2 className="text-h4">Arrays of structs and structs of arrays</h2>
      <Definition term="Array of structs, struct of arrays">
        <p>
          An <em>array of structs</em>, AoS, stores records one after another, each with all its fields:{" "}
          <Code>std::vector&lt;Particle&gt;</Code>, where a Particle holds <Code>x</Code>, <Code>y</Code>,{" "}
          <Code>z</Code> and <Code>mass</Code>. A <em>struct of arrays</em>, SoA, stores each field in an array of its
          own: a <Code>Particles</Code> struct holding <Code>std::vector&lt;float&gt; x, y, z, mass</Code>, where
          particle <Code>i</Code> is <Code>x[i]</Code>, <Code>y[i]</Code> and so on.
        </p>
      </Definition>
      <CodeBlock label="In C++">{`struct Particle { float x, y, z, mass; };   // 16 bytes
std::vector<Particle> aos(n);                  // x y z m x y z m ...

struct Particles { std::vector<float> x, y, z, mass; };
Particles soa;                                 // x x x ... y y y ...`}</CodeBlock>
      <Principle name="Fetch only what the loop reads">
        <p>
          A loop that reads only <Code>x</Code> from an AoS fetches whole Particles, 16 bytes each, to use 4: three
          quarters of every line is wasted, and the loop needs four times the memory traffic. In an SoA the{" "}
          <Code>x</Code> values are packed together, every byte fetched is used, and consecutive floats are ready for
          the processor to work on several at once, as The optimiser will show. AoS wins when each step uses a whole
          record, or picks records at random, since one line then brings in everything about one record.
        </p>
      </Principle>
      <Interactive name="Cache lines">
        <p className="text-body text-ink-secondary">
          Choose a record, a layout and the fields a loop over sixteen records reads. See the 64-byte lines the records
          fill, which ones the loop must fetch, and how many of the bytes fetched it uses.
        </p>
        <CacheLines />
      </Interactive>
      <Slot id="aos-fetch" />

      <Principle name="Padding is paid per record">
        <p>
          As Structs and memory layout showed, a struct is padded so each field sits at a multiple of its size. In an
          AoS that padding repeats in every element and rides along in every line. A struct of a <Code>bool</Code>, a{" "}
          <Code>double</Code> and an <Code>int</Code> takes 24 bytes in that order, 13 of them data; ordering the fields
          largest first, <Code>double</Code> then <Code>int</Code> then <Code>bool</Code>, takes 16. An SoA has no
          padding between values at all.
        </p>
      </Principle>
      <Principle name="Hot and cold fields">
        <p>
          Often a few fields are read in every pass, the <em>hot</em> ones, and the rest, names and timestamps, rarely.
          Moving the cold fields into a separate array, or behind a pointer, shrinks the hot records so that more of
          them fit in each line and in the cache: a halfway house between AoS and SoA.
        </p>
      </Principle>
      <Picture>
        <p>
          A filing cabinet with one folder per customer is an array of structs: perfect for pulling out everything about
          one customer. A ledger with one column per kind of figure is a struct of arrays: perfect for adding up one
          column for everyone.
        </p>
      </Picture>
      <TryIt id="cl-try-columns">
        <p>
          Run it. The same three records packed as rows and as columns take the same bytes, here with no padding.
          Reading every <Code>x</Code> is one contiguous read from the columns, but three reads 12 bytes apart from the
          rows.
        </p>
      </TryIt>
      <Check>
        <p>
          A loop reads <Code>price</Code> from a million orders, each a 32-byte struct holding an 8-byte{" "}
          <Code>price</Code> among other fields. Roughly how many bytes come from memory with an array of structs, and
          with a struct of arrays?
        </p>
        <Answer>
          <p>
            About 32 MB with the array of structs, since every line of the array is fetched, and about 8 MB with the
            struct of arrays, which fetches only the prices: four times less.
          </p>
        </Answer>
      </Check>
      <Slot id="aos-padding" />

      <Next>
        <NextLesson id="cpp-optimiser">
          The optimiser: what -O0 to -O3 do to a loop, how to read the assembly they produce, and how packed floats let
          one instruction add eight at a time.
        </NextLesson>
        <p>
          <strong className="font-medium">Tensors and columns.</strong> A NumPy array or a PyTorch tensor is a struct of
          arrays at heart: each array is one contiguous block of one type, and its strides say how to step through it.
          Data frames and formats such as Arrow and Parquet store tables by column for the same reason.
        </p>
      </Next>
    </>
  );
}

import { Answer, Check, Definition, Example, Gap, Interactive, Next, Principle } from "@/components/lesson/blocks";
import { NextLesson } from "@/components/lesson/next-lesson";
import { Code, CodeBlock } from "@/components/lesson/code-block";
import { TryIt } from "@/components/lesson/code-question";
import { Slot } from "@/components/lesson/slot";
import { GridReader } from "@/components/viz/lazy";

/** Lists, dictionaries and strings, lesson 5: tuples, and lists and dictionaries inside one another. */
export default function Body() {
  return (
    <>
      <p>
        Real data comes in groups. A point on a screen is two numbers that belong together; a table is rows, each a row
        of values; a file of results is a list of records, each with a name and a mark. Python keeps a fixed group in a
        tuple, and builds larger shapes by putting lists and dictionaries inside one another.
      </p>

      <h2 className="text-h4">Tuples</h2>
      <Definition term="Tuple">
        <p>
          A tuple is values separated by commas, usually in round brackets: <Code>(3, 4)</Code> or{" "}
          <Code>(&quot;Asha&quot;, 91)</Code>. It is indexed, sliced, measured with <Code>len</Code> and searched with{" "}
          <Code>in</Code> as a list is, but it can never be changed: assigning to an item stops with a TypeError, and it
          has no append. A tuple of one item needs its comma, <Code>(5,)</Code>, since <Code>(5)</Code> is just 5 in
          brackets.
        </p>
      </Definition>
      <Example name="A point">
        <CodeBlock>{`point = (3, 4)
print(point[0], len(point))
point[0] = 5`}</CodeBlock>
        <p>
          This prints <Code>3 2</Code>, then stops with{" "}
          <Code>TypeError: &apos;tuple&apos; object does not support item assignment</Code>. To move the point, make a
          new tuple.
        </p>
      </Example>
      <Slot id="tp-basics" />
      <Principle name="Packing and unpacking">
        <p>
          <Code>a, b = (1, 2)</Code> gives each name one value of the tuple, in order, and the counts must match, or
          Python stops with a ValueError. Unpacking works on any sequence, a list or a string too. So{" "}
          <Code>a, b = b, a</Code> swaps two values in one line, and a function can return several values at once:{" "}
          <Code>return low, high</Code> returns one tuple, which the caller unpacks.
        </p>
      </Principle>
      <Example name="Two answers from one function">
        <CodeBlock>{`def spread(values):
    return min(values), max(values)

low, high = spread([7, 2, 9, 4])
print(high - low)`}</CodeBlock>
        <p>
          <Code>spread</Code> returns the tuple <Code>(2, 9)</Code>, and the line that calls it unpacks it into two
          names. This prints 7.
        </p>
      </Example>
      <Slot id="tp-unpack" />
      <Principle name="Pairs in a loop">
        <p>
          <Code>enumerate(xs)</Code> gives each item of <Code>xs</Code> with its index, as pairs{" "}
          <Code>(0, first), (1, second), …</Code>, and <Code>zip(xs, ys)</Code> pairs the items of two lists, or a list
          and a string, in step, stopping at the end of the shorter; <Code>list(zip(xs, ys))</Code> shows the pairs as a
          list of tuples. A loop unpacks each pair, as in <Code>for i, x in enumerate(xs):</Code>. The items of a
          dictionary are pairs too, which is why <Code>for k, v in d.items():</Code> works.
        </p>
      </Principle>
      <Slot id="tp-pairs" />
      <Check>
        <p>
          After <Code>a, b, c = &quot;xyz&quot;</Code>, what is <Code>b</Code>?
        </p>
        <Answer>
          <p>
            <Code>&apos;y&apos;</Code>. A string is a sequence of characters, so it unpacks into three names, one
            character each.
          </p>
        </Answer>
      </Check>

      <h2 className="text-h4">Data inside data</h2>
      <Definition term="Nested list">
        <p>
          A list can hold lists. A table is a list of rows: <Code>grid[r]</Code> is row <Code>r</Code>, itself a list,
          and <Code>grid[r][c]</Code> is the item in column <Code>c</Code> of it. A column is not one of the lists, so
          it is gathered from the rows: <Code>[row[c] for row in grid]</Code>.
        </p>
      </Definition>
      <Interactive name="Index a table twice">
        <p className="text-body text-ink-secondary">
          Choose a row and a column, negative ones included. The first index picks a row; the second picks an item of
          that row.
        </p>
        <GridReader />
      </Interactive>
      <Slot id="ns-index" />
      <Gap>
        <p>
          <Code>[[0] * 3] * 3</Code> does not make three rows. It makes one row and three names for it, so a change to{" "}
          <Code>table[0][0]</Code> shows in every row. Make each row afresh with a comprehension:{" "}
          <Code>[[0] * 3 for _ in range(3)]</Code>, where the name <Code>_</Code> says the loop&rsquo;s value is not
          used.
        </p>
      </Gap>
      <Slot id="ns-alias" />
      <Example name="A list of records">
        <CodeBlock>{`people = [
    {"name": "Asha", "age": 31},
    {"name": "Kabir", "age": 24},
]
print([p["name"] for p in people if p["age"] > 30])`}</CodeBlock>
        <p>
          Each record is a dictionary, so <Code>p[&quot;age&quot;]</Code> reads a field of one record, and the
          comprehension keeps the names of those over 30: <Code>[&apos;Asha&apos;]</Code>.
        </p>
      </Example>
      <Slot id="ns-records" />
      <Example name="Nested to any depth">
        <p>
          A list may hold lists that hold lists, to any depth, like the folders on a computer. A recursive function
          follows the shape: to add up everything in a nested list, add each item that is a number, and for each item
          that is a list, call the function on it. The call stack grows one call deeper for each level of nesting.
        </p>
      </Example>
      <Slot id="ns-deep" />
      <TryIt id="tp-try-table">
        <p>
          Run it. Then make it print only the names of those with 80 or more, using a comprehension over{" "}
          <Code>rows</Code>.
        </p>
      </TryIt>

      <h2 className="text-h4">Write it</h2>
      <Slot id="tp-write" />

      <Next>
        <NextLesson id="ex-powers">
          The maths module on exponents starts here: repeated multiplication written as a power, and the laws that make
          powers easy to combine.
        </NextLesson>
        <p>
          <strong className="font-medium">Files and errors.</strong> After it, the next Python module reads lines from a
          file into lists and tuples like these, and handles the errors that real files bring.
        </p>
        <p>
          <strong className="font-medium">Shapes of tensors.</strong> A batch of 32 colour images is nested four deep:
          images, then colour channels, then rows, then pixels. PyTorch writes its shape as a tuple,{" "}
          <Code>(32, 3, 224, 224)</Code>, and indexes it as you indexed the table here, one index for each level.
        </p>
      </Next>
    </>
  );
}

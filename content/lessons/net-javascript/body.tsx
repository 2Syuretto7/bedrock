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
import { Code, CodeBlock } from "@/components/lesson/code-block";
import { TryIt } from "@/components/lesson/code-question";
import { NextLesson } from "@/components/lesson/next-lesson";
import { Slot } from "@/components/lesson/slot";
import { SameLine } from "@/components/viz/lazy";

/** Networking and web APIs, lesson 3: JavaScript for someone who knows Python. */
export default function Body() {
  return (
    <>
      <p>
        A web page&rsquo;s own programs are written in JavaScript, the one language every browser runs, and Node.js runs
        it on servers. Its values, functions and closures work much as Python&rsquo;s do, so this lesson spends its time
        on the places where they do not. The editor beside it runs <Code>.ts</Code> files: TypeScript, which is
        JavaScript with types. A parameter there says its type after a colon, as in <Code>name: string</Code>, and the
        next lesson is about nothing else.
      </p>

      <h2 className="text-h4">The same things, written differently</h2>
      <Table
        label="Python and JavaScript side by side"
        columns={["Python", "JavaScript"]}
        rows={[
          [<Code key="p">x = 3</Code>, <Code key="j">let x = 3;</Code>],
          [<Code key="p">f&quot;{"{n}"} kites&quot;</Code>, <Code key="j">{"`${n} kites`"}</Code>],
          [<Code key="p">if x &gt; 2 and not done:</Code>, <Code key="j">{"if (x > 2 && !done) { }"}</Code>],
          [<Code key="p">for item in items:</Code>, <Code key="j">{"for (const item of items) { }"}</Code>],
          [<Code key="p">for i in range(3):</Code>, <Code key="j">{"for (let i = 0; i < 3; i++) { }"}</Code>],
          [
            <Code key="p">def add(a, b): return a + b</Code>,
            <Code key="j">{"function add(a, b) { return a + b; }"}</Code>,
          ],
          [<Code key="p">lambda x: x * 2</Code>, <Code key="j">{"(x) => x * 2"}</Code>],
          [<Code key="p">None</Code>, <Code key="j">null, undefined</Code>],
          [
            <Code key="p">raise ValueError(&quot;no&quot;)</Code>,
            <Code key="j">throw new Error(&quot;no&quot;);</Code>,
          ],
        ]}
      />
      <Definition term="const and let">
        <p>
          <Code>const</Code> makes a name that is never given another value, and <Code>let</Code> one that may be. Both
          last until the end of the block, the braces, they are made in. Use <Code>const</Code> unless the name must
          change. The old <Code>var</Code> ignores blocks and is not worth using.
        </p>
      </Definition>

      <h2 className="text-h4">Numbers and text</h2>
      <Principle name="One kind of number">
        <p>
          Every number is a 64-bit float, the same as Python&rsquo;s <Code>float</Code>. <Code>7 / 2</Code> is{" "}
          <Code>3.5</Code> and <Code>6 / 2</Code> prints as <Code>3</Code>; <Code>Math.floor</Code> rounds down. Whole
          numbers are exact up to 2 to the 53, about nine quadrillion, so a 64-bit id read as a number may lose its last
          digits. Dividing by zero gives <Code>Infinity</Code> and a sum that makes no sense gives <Code>NaN</Code>, and
          neither stops the program.
        </p>
      </Principle>
      <TryIt id="nj-try-values">
        <p>
          Run it. The second line prints <Code>-1</Code> where Python&rsquo;s <Code>-7 % 3</Code> is 2: the remainder
          takes the sign of its left side. Add the last two sums up from the left to see where the text begins.
        </p>
      </TryIt>
      <Gap>
        <p>
          <Code>+</Code> joins as soon as either side is text, so a number that arrives as text, from a form or a query,
          gives <Code>&quot;5&quot; + 1</Code>, which is <Code>&quot;51&quot;</Code>. Turn it into a number where it
          comes in, with <Code>Number(text)</Code>, which gives <Code>NaN</Code> for text that is not one.
        </p>
      </Gap>
      <Slot id="va-numbers" />

      <h2 className="text-h4">Equality, nothing and truth</h2>
      <Principle name="Always three equals signs">
        <p>
          <Code>===</Code> is true when both sides have the same type and the same value. <Code>==</Code> first turns
          one side into the other&rsquo;s type, by rules few remember: <Code>0 == &quot;&quot;</Code> and{" "}
          <Code>null == undefined</Code> are true. Write <Code>===</Code> and <Code>!==</Code>. <Code>NaN</Code> equals
          nothing, itself included, so test for it with <Code>Number.isNaN(x)</Code>.
        </p>
      </Principle>
      <Definition term="undefined and null">
        <p>
          Two kinds of nothing. <Code>undefined</Code> is what you get where nothing was given: a parameter not passed,
          a property that is not there, a function with no <Code>return</Code>. <Code>null</Code> is put there on
          purpose, and is what JSON&rsquo;s <Code>null</Code> becomes.
        </p>
      </Definition>
      <Principle name="What counts as false">
        <p>
          <Code>false</Code>, <Code>0</Code>, <Code>&quot;&quot;</Code>, <Code>null</Code>, <Code>undefined</Code> and{" "}
          <Code>NaN</Code> count as false. Everything else counts as true, an empty array and an empty object included.
          Ask <Code>items.length === 0</Code>, not <Code>!items</Code>.
        </p>
      </Principle>
      <Principle name="A default for nothing">
        <p>
          <Code>a || b</Code> gives <Code>b</Code> whenever <Code>a</Code> counts as false, so <Code>count || 10</Code>{" "}
          turns a genuine 0 into 10. <Code>a ?? b</Code> gives <Code>b</Code> only when <Code>a</Code> is{" "}
          <Code>null</Code> or <Code>undefined</Code>, which is nearly always what you mean.
        </p>
      </Principle>
      <p>
        The visual below gives the same two values and operator to Python and to JavaScript. Start with text and a
        number, then try <Code>[] + []</Code>, <Code>null + 1</Code> and <Code>[] == 0</Code>.
      </p>
      <Interactive name="The same line, two languages">
        <p className="text-body text-ink-secondary">
          Find a pair where <Code>==</Code> and <Code>===</Code> disagree, and one where Python stops with an error and
          JavaScript goes on.
        </p>
        <SameLine />
      </Interactive>
      <Slot id="va-truth" />

      <h2 className="text-h4">Objects</h2>
      <Definition term="Object">
        <p>
          Values under names: <Code>{'const kite = { colour: "red", price: 250 };'}</Code> is read with{" "}
          <Code>kite.colour</Code>, or with <Code>kite[key]</Code> when the name is in a variable. When a variable has
          the property&rsquo;s own name, <Code>{"{ price }"}</Code> is short for <Code>{"{ price: price }"}</Code>.
        </p>
      </Definition>
      <Principle name="A missing name gives undefined">
        <p>
          <Code>kite.size</Code> is <Code>undefined</Code>, not an error, so a misspelt name goes unnoticed until
          something uses the result, unless TypeScript is there to catch it. Reading a property of{" "}
          <Code>undefined</Code> is an error: <Code>kite.maker.name</Code> throws a <Code>TypeError</Code>, and{" "}
          <Code>kite.maker?.name</Code> stops at the missing part and gives <Code>undefined</Code>.
        </p>
      </Principle>
      <Example name="Taking apart and copying">
        <CodeBlock label="kite.ts">{`const kite = { colour: "red", price: 250, tags: ["new"] };

const { colour, tags } = kite;
const { price, ...rest } = kite;
const dearer = { ...kite, price: price + 50 };

console.log(colour, tags, rest, dearer.price);`}</CodeBlock>
        <p>
          It prints <Code>{"red [ 'new' ] { colour: 'red', tags: [ 'new' ] } 300"}</Code>. Destructuring takes
          properties out into names, and <Code>...rest</Code> gathers the others. A name may have a default for a
          property that is missing, as in <Code>{'{ size = "small" }'}</Code>. Spread copies an object into a new one,
          where a later name wins over an earlier.
        </p>
      </Example>
      <Principle name="Names share objects">
        <p>
          As in Python, a second name for an object is not a copy, and <Code>const</Code> does not stop the object from
          changing. Spread copies one level: <Code>dearer.tags</Code> is the same array as <Code>kite.tags</Code>.{" "}
          <Code>===</Code> on two objects asks whether they are the same one, as Python&rsquo;s <Code>is</Code> does, so{" "}
          <Code>{"{ a: 1 } === { a: 1 }"}</Code> is false.
        </p>
      </Principle>
      <Slot id="ob-objects" />

      <h2 className="text-h4">Arrays</h2>
      <p>
        An array is Python&rsquo;s list: <Code>items[0]</Code>, <Code>items.length</Code>, <Code>items.push(x)</Code>.
        An index out of range gives <Code>undefined</Code>, and so does <Code>items[-1]</Code>; the last item is{" "}
        <Code>items.at(-1)</Code>. Where Python has comprehensions, JavaScript has methods that take a function.
      </p>
      <Table
        label="An array's methods, and what Python writes"
        columns={["JavaScript", "Python"]}
        rows={[
          [<Code key="j">{"xs.map((x) => x * 2)"}</Code>, <Code key="p">[x * 2 for x in xs]</Code>],
          [<Code key="j">{"xs.filter((x) => x > 0)"}</Code>, <Code key="p">[x for x in xs if x &gt; 0]</Code>],
          [<Code key="j">{"xs.some((x) => x > 0)"}</Code>, <Code key="p">any(x &gt; 0 for x in xs)</Code>],
          [<Code key="j">{"xs.every((x) => x > 0)"}</Code>, <Code key="p">all(x &gt; 0 for x in xs)</Code>],
          [
            <Code key="j">{"xs.find((x) => x > 0)"}</Code>,
            <Code key="p">next((x for x in xs if x &gt; 0), None)</Code>,
          ],
          [<Code key="j">{"xs.reduce((sum, x) => sum + x, 0)"}</Code>, <Code key="p">sum(xs)</Code>],
          [<Code key="j">xs.slice(1, 3)</Code>, <Code key="p">xs[1:3]</Code>],
          [<Code key="j">[...xs, ...ys]</Code>, <Code key="p">xs + ys</Code>],
        ]}
      />
      <TryIt id="nj-try-arrays">
        <p>
          The first sort puts 1000 before 250 and 40 last, because with no comparison <Code>sort</Code> compares as
          text. Give it <Code>{"(a, b) => a - b"}</Code>, which is negative when <Code>a</Code> goes first, and it sorts
          numbers.
        </p>
      </TryIt>
      <Gap>
        <p>
          <Code>xs.sort()</Code> changes <Code>xs</Code> itself, and returns it. <Code>xs.toSorted()</Code> leaves it
          alone and gives a new array, as Python&rsquo;s <Code>sorted</Code> does. And use{" "}
          <Code>for (const x of xs)</Code>: <Code>for (const i in xs)</Code> goes through the indices, as text.
        </p>
      </Gap>
      <Principle name="JSON">
        <p>
          JSON is JavaScript&rsquo;s own way of writing objects, so <Code>JSON.parse(text)</Code> gives an object ready
          to use and <Code>JSON.stringify(value)</Code> gives the text. A property that is <Code>undefined</Code> is
          left out of the text, and text that is not JSON throws a <Code>SyntaxError</Code>.
        </p>
      </Principle>
      <Check>
        <p>
          A page shows a stock count with <Code>{'const shown = item.stock || "unknown";'}</Code>, and items that have
          sold out say &ldquo;unknown&rdquo;. What happened, and what would you write?
        </p>
        <Answer>
          <p>
            A stock of 0 counts as false, so <Code>||</Code> passes it over. <Code>{'item.stock ?? "unknown"'}</Code>{" "}
            replaces only a stock that is <Code>null</Code> or <Code>undefined</Code>, and shows 0 as 0.
          </p>
        </Answer>
      </Check>
      <Slot id="ob-arrays" />

      <Next>
        <NextLesson id="net-typescript">
          TypeScript&rsquo;s types: how the mistakes of this lesson, a misspelt property, text where a number belongs, a
          value that may be missing, are caught before the program runs.
        </NextLesson>
        <p>
          <strong className="font-medium">Both sides of an API.</strong> A server in Python and a page in JavaScript
          meet in JSON. Knowing what each makes of an id with 19 digits, a missing field or an empty list is what keeps
          them from misunderstanding each other.
        </p>
      </Next>
    </>
  );
}

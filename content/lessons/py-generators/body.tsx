import { Answer, Check, Definition, Example, Gap, Interactive, Next, Principle } from "@/components/lesson/blocks";
import { NextLesson } from "@/components/lesson/next-lesson";
import { Code, CodeBlock } from "@/components/lesson/code-block";
import { TryIt } from "@/components/lesson/code-question";
import { Slot } from "@/components/lesson/slot";
import { LazyPipeline } from "@/components/viz/lazy";

/** Python in depth, lesson 8: iterators, the generators that make them, and itertools. */
export default function Body() {
  return (
    <>
      <p>
        A <Code>for</Code> loop goes over a list, a string, a dictionary, a file or a range alike. Underneath, it asks
        each of them for the same thing: an iterator, which hands out one item each time it is asked. Generators are the
        easy way to write your own, as functions that pause between items. Together they let a program work through data
        far bigger than its memory, one item at a time.
      </p>

      <h2 className="text-h4">Iterators</h2>
      <Definition term="Iterable and iterator">
        <p>
          An iterable is anything a <Code>for</Code> loop can go over. <Code>iter(x)</Code> asks an iterable for an
          iterator, and <Code>next(it)</Code> asks an iterator for its next item; when it has none left,{" "}
          <Code>next</Code> raises StopIteration, unless it was given a default to return instead, as{" "}
          <Code>next(it, None)</Code>. An iterator is itself iterable: <Code>iter(it)</Code> returns <Code>it</Code>.
        </p>
      </Definition>
      <Example name="Asking by hand">
        <CodeBlock>{`it = iter([10, 20])
print(next(it), next(it))
next(it)`}</CodeBlock>
        <p>
          This prints <Code>10 20</Code>, then stops with StopIteration on the third <Code>next</Code>: the iterator has
          handed out both items, and an iterator never starts again.
        </p>
      </Example>
      <Principle name="What a for loop does">
        <p>
          <Code>for x in xs:</Code> calls <Code>iter(xs)</Code> once, then <Code>next</Code> on what it got, running the
          body for each item, until StopIteration, which the loop catches and takes as the end. So a list can be looped
          over again and again, as each loop asks it for a fresh iterator, but an iterator can be looped over once: the
          second loop gets the same iterator back, already at its end.
        </p>
      </Principle>
      <Example name="An iterator of your own">
        <CodeBlock>{`class Countdown:
    def __init__(self, start):
        self.current = start

    def __iter__(self):
        return self

    def __next__(self):
        if self.current <= 0:
            raise StopIteration
        self.current -= 1
        return self.current + 1

print(list(Countdown(3)))`}</CodeBlock>
        <p>
          This prints <Code>[3, 2, 1]</Code>. <Code>iter</Code> and <Code>next</Code> call the special methods{" "}
          <Code>__iter__</Code> and <Code>__next__</Code>, so a class with both is an iterator, and <Code>list</Code>,{" "}
          <Code>for</Code>, <Code>sum</Code> and the rest work with it.
        </p>
      </Example>
      <Slot id="it-protocol" />
      <Principle name="Lazy iterators">
        <p>
          <Code>zip</Code>, <Code>map</Code>, <Code>filter</Code>, <Code>enumerate</Code> and <Code>reversed</Code>{" "}
          return iterators, which work out each item only when it is asked for. <Code>map(f, xs)</Code> calls{" "}
          <Code>f</Code> on nothing until something takes its items, and <Code>zip</Code> of two million-line files
          holds one pair at a time. <Code>range</Code> is lazy too, but it is not an iterator: like a list, it hands a
          fresh iterator to every loop. A file is lazy too, and is its own iterator: looping over an open file reads it
          a line at a time, and a second loop gets nothing.
        </p>
      </Principle>
      <Gap>
        <p>
          An iterator is used up by whatever reads it, and silently gives nothing after.{" "}
          <Code>pairs = zip(&quot;ab&quot;, [1, 2])</Code> then <Code>list(pairs)</Code> twice gives{" "}
          <Code>[(&apos;a&apos;, 1), (&apos;b&apos;, 2)]</Code> and then <Code>[]</Code>. Even <Code>x in pairs</Code>{" "}
          reads it as far as it has to. When the items are needed twice, keep them in a list:{" "}
          <Code>pairs = list(zip(…))</Code>. And <Code>zip</Code> asks its arguments for an item in order, for each
          pair, so when a later one runs out, the item already taken from an earlier iterator is lost.
        </p>
      </Gap>
      <Slot id="it-lazy" />
      <Check>
        <p>
          <Code>words = map(str.upper, [&quot;a&quot;, &quot;b&quot;, &quot;c&quot;])</Code>, then{" "}
          <Code>first = next(words)</Code>. What is <Code>list(words)</Code> now?
        </p>
        <Answer>
          <p>
            <Code>[&apos;B&apos;, &apos;C&apos;]</Code>. <Code>map</Code> returned an iterator, and <Code>next</Code>{" "}
            took its first item, so <Code>list</Code> gets only what is left.
          </p>
        </Answer>
      </Check>

      <h2 className="text-h4">Generators</h2>
      <Definition term="Generator">
        <p>
          A function with <Code>yield</Code> in its body is a generator function. Calling it runs none of the body: it
          returns a generator, which is an iterator. Each <Code>next</Code> runs the body from where it last stopped to
          the next <Code>yield</Code>, hands out that value, and pauses there with its local names kept. When the body
          ends, or meets <Code>return</Code>, the generator raises StopIteration.
        </p>
      </Definition>
      <Example name="Countdown, again">
        <CodeBlock>{`def countdown(n):
    while n > 0:
        yield n
        n -= 1

print(list(countdown(3)))`}</CodeBlock>
        <p>
          This prints <Code>[3, 2, 1]</Code>, as the class did, in four lines instead of ten. Python writes{" "}
          <Code>__iter__</Code> and <Code>__next__</Code>, keeps <Code>n</Code> between items, and raises StopIteration
          when the loop ends.
        </p>
      </Example>
      <Principle name="Generator expressions">
        <p>
          A comprehension in round brackets, <Code>(x * x for x in xs)</Code>, is a generator expression: the same items
          as the list comprehension, made one at a time and never all kept. Given as the only argument to a function, it
          needs no brackets of its own: <Code>sum(x * x for x in range(1_000_000))</Code> adds a million squares without
          making a list of them.
        </p>
      </Principle>
      <Interactive name="A lazy pipeline">
        <p className="text-body text-ink-secondary">
          Three generators, each feeding the next, each printing what it does. Ask the pipeline for values one at a time
          with <Code>next</Code>, and choose what the last stage keeps. Watch which stage runs, and when.
        </p>
        <LazyPipeline />
      </Interactive>
      <Slot id="gn-yield" />
      <Principle name="Endless sequences">
        <p>
          A generator may never end, as <Code>numbers</Code> above does not: that is safe as long as only finitely many
          of its items are asked for, by <Code>next</Code>, or by a loop that breaks. Its local names stay put between
          items, so a generator can carry state from one item to the next, such as the last two numbers of a sequence.
        </p>
      </Principle>
      <Gap>
        <p>
          Nothing in a generator&rsquo;s body runs until the first <Code>next</Code>, so an error in it appears there,
          not where the generator was made. And a generator, like any iterator, is used up after one pass: a function
          that loops over its argument twice works with a list and quietly does the second loop on nothing when given a
          generator.
        </p>
      </Gap>
      <Slot id="gn-pipeline" />
      <Check>
        <p>
          With <Code>def halves(xs): for x in xs: yield 6 / x</Code>, a program runs <Code>g = halves([3, 0])</Code>,
          then <Code>a = next(g)</Code>, then <Code>b = next(g)</Code>. Which of the three lines stops with
          ZeroDivisionError?
        </p>
        <Answer>
          <p>
            <Code>b = next(g)</Code>. Making <Code>g</Code> runs none of the body, and the first <Code>next</Code> runs
            it only as far as the first <Code>yield</Code>, giving 2.0. The second <Code>next</Code> carries on to{" "}
            <Code>6 / 0</Code>.
          </p>
        </Answer>
      </Check>

      <h2 className="text-h4">Tools from itertools</h2>
      <Definition term="itertools">
        <p>
          The <Code>itertools</Code> module holds tools that take iterators and give back iterators, all of them lazy,
          so they work on endless sequences as well as long files. <Code>count(start, step)</Code> counts up from{" "}
          <Code>start</Code> for ever, in steps of <Code>step</Code>, 1 if not given. <Code>islice(it, n)</Code> takes
          the first <Code>n</Code> items of an iterator, and <Code>islice(it, start, stop)</Code> the items from{" "}
          <Code>start</Code> up to <Code>stop</Code>, as a slice would. <Code>chain(a, b)</Code> goes through{" "}
          <Code>a</Code> and then <Code>b</Code>.
        </p>
      </Definition>
      <TryIt id="gn-try-fibonacci">
        <p>
          Run it: <Code>fibonacci</Code> never ends, and <Code>islice</Code> takes ten of its numbers. Then print the
          first five Fibonacci numbers over 1,000 instead, with a generator expression that skips the smaller ones.
        </p>
      </TryIt>
      <Principle name="groupby">
        <p>
          <Code>groupby(it, key=f)</Code> hands out pairs: a key, and an iterator over the run of items next to each
          other that share it. It only ever looks at neighbours, so an item whose key comes back later starts a new
          group; sort by the same key first to get one group per key. Each group is used up as <Code>groupby</Code>{" "}
          moves on, so read it, with <Code>list(g)</Code>, before asking for the next.
        </p>
      </Principle>
      <Example name="Runs of a letter">
        <CodeBlock>{`from itertools import groupby

word = "bookkeeper"
print([k + str(len(list(g))) for k, g in groupby(word)])`}</CodeBlock>
        <p>
          This prints{" "}
          <Code>
            [&apos;b1&apos;, &apos;o2&apos;, &apos;k2&apos;, &apos;e2&apos;, &apos;p1&apos;, &apos;e1&apos;,
            &apos;r1&apos;]
          </Code>
          . With no key, each character is its own key. The last <Code>e</Code> is a group of its own, as a{" "}
          <Code>p</Code> stands between it and the others.
        </p>
      </Example>
      <Principle name="product, accumulate and takewhile">
        <p>
          <Code>product(a, b)</Code> gives every pair of an item of <Code>a</Code> and an item of <Code>b</Code>, as
          tuples, the last place changing fastest: the nested loops of a grid, in one line, and{" "}
          <Code>product(a, repeat=3)</Code> takes from <Code>a</Code> three times. <Code>accumulate(xs)</Code> gives the
          running totals, or running results of any function of two values, such as <Code>max</Code>.{" "}
          <Code>takewhile(test, it)</Code> stops for good at the first item that fails the test, unlike a filter.
        </p>
      </Principle>
      <Slot id="itx-tools" />
      <Check>
        <p>
          A log has one line per request, already in time order, each starting with the hour. How would you count the
          requests in each hour without building a list of every line?
        </p>
        <Answer>
          <p>
            <Code>groupby(lines, key=hour)</Code>, where <Code>hour</Code> takes the hour from a line, and{" "}
            <Code>sum(1 for _ in g)</Code> for each group. The lines are already in order, so each hour is one run, and
            only one line is held at a time.
          </p>
        </Answer>
      </Check>

      <h2 className="text-h4">Write it</h2>
      <Slot id="gn-write" />

      <Next>
        <NextLesson id="py-context-managers">
          <Code>with</Code>, which makes sure a file is closed or a lock released however a block ends, the protocol
          behind it, and exceptions of your own, raised in families.
        </NextLesson>
        <p>
          <strong className="font-medium">Data loaders.</strong> Training data is far bigger than memory. A PyTorch{" "}
          <Code>DataLoader</Code> is an iterable: each pass over it is a fresh iterator that reads, shuffles and batches
          examples only as the training loop asks for them, an epoch at a time.
        </p>
        <p>
          <strong className="font-medium">Streaming replies.</strong> A language model&rsquo;s reply arrives a token at
          a time, and the code that shows it is a loop over a generator of tokens, printing each as it comes rather than
          waiting for the whole answer.
        </p>
      </Next>
    </>
  );
}

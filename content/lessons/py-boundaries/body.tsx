import { Answer, Check, Definition, Example, Gap, Interactive, Next, Principle } from "@/components/lesson/blocks";
import { Code, CodeBlock } from "@/components/lesson/code-block";
import { TryIt } from "@/components/lesson/code-question";
import { Slot } from "@/components/lesson/slot";
import { LoopBounds } from "@/components/viz/lazy";

/** Tracing and debugging, lesson 2: off-by-one errors, and the edge cases where bugs hide. */
export default function Body() {
  return (
    <>
      <p>
        Most loops that go wrong do not go badly wrong. They run one pass too many or one too few, start at 1 where they
        should start at 0, or treat a value sitting exactly on a boundary as if it were on the other side. Such a bug is
        quiet on ordinary inputs and shows itself only at the ends. This lesson is about those ends: how to place them
        right, and which inputs to try so that a wrong one cannot hide.
      </p>

      <h2 className="text-h4">One step too far</h2>
      <Definition term="Off-by-one error">
        <p>
          A loop, a range or a slice whose start or stop is one place from where it should be, so that it does one step
          too many or one too few. The program usually runs, and gives an answer that is nearly right, or it reaches one
          index past the end of a list and stops with an IndexError.
        </p>
      </Definition>
      <Principle name="A range stops before its stop">
        <p>
          <Code>range(a, b)</Code> gives a, a + 1, and so on up to b − 1, never b itself, so it holds b − a numbers. A
          list of n items has indexes 0 to n − 1, which is exactly <Code>range(len(xs))</Code>. Index n is one past the
          end, and asking for it raises an IndexError, while a slice such as <Code>xs[a:b]</Code> follows the same rule
          as range and stops before b without any error.
        </p>
      </Principle>
      <Interactive name="Where a loop starts and stops">
        <p className="text-body text-ink-secondary">
          Choose the range a loop walks over a list of five, and see which indexes it visits, which items it misses, and
          where it runs off the end.
        </p>
        <LoopBounds />
      </Interactive>
      <Gap>
        <p>
          The two kinds of mistake fail differently. A loop that stops too late reaches past the end, and the IndexError
          points straight at it. A loop that stops too soon, or starts too late, raises nothing at all: it leaves an
          item out, and the total or the count is quietly short by that one item.
        </p>
      </Gap>
      <Slot id="ob-range" />
      <Check>
        <p>
          A list holds the twelve months. Which indexes does <Code>range(1, 12)</Code> visit, and which month does a
          loop over it leave out?
        </p>
        <Answer>
          <p>
            It visits 1 to 11, eleven indexes. Index 0, the first month, January, is never reached, and nothing raises
            an error to say so.
          </p>
        </Answer>
      </Check>

      <h2 className="text-h4">Fenceposts</h2>
      <Principle name="Count the posts, not the gaps">
        <p>
          A fence 10 metres long with a post every metre has 11 posts, not 10: there is one more post than gap. In the
          same way the whole numbers from a to b, both included, number b − a + 1, and a loop that must reach b itself
          needs <Code>range(a, b + 1)</Code>. Stepping by s from a to b, when s divides b − a, visits (b − a) ÷ s + 1
          numbers.
        </p>
      </Principle>
      <Example name="Pages 14 to 20">
        <CodeBlock>{`pages = 0
for p in range(14, 20):
    pages += 1
print(pages)`}</CodeBlock>
        <p>
          A reader is told to read pages 14 to 20, and this program counts 6 of them. There are 7: 20 − 14 = 6 counts
          the gaps between pages, and the pages are one more. The fix is <Code>range(14, 21)</Code>.
        </p>
      </Example>
      <Example name="While loops">
        <CodeBlock>{`n = 0
while n < 5:
    n += 1
    print(n)`}</CodeBlock>
        <p>
          This prints 1 to 5. Swap the two lines in the body and it prints 0 to 4; change <Code>&lt;</Code> to{" "}
          <Code>&lt;=</Code> and it prints 1 to 6. With a <Code>while</Code> loop there are three places to be one out,
          the starting value, the comparison and where the change comes in the body, so check the first pass and the
          last pass by hand.
        </p>
      </Example>
      <Gap>
        <p>
          The cure for an off-by-one bug is never to add or take 1 at random until the output looks right. Decide what
          the first and the last value should be, then check that the loop really visits each of them, as the invariant
          does at its first arrival and its last.
        </p>
      </Gap>
      <Slot id="ob-fence" />
      <Check>
        <p>
          Posts stand every 4 metres round a circular track 36 metres long, one of them at the start. Give the number of
          posts, and the range a loop would use to visit each post&rsquo;s distance from the start in metres.
        </p>
        <Answer>
          <p>
            36 ÷ 4 = 9 gaps, and on a closed track the post at 36 metres is the one at the start, so there are 9 posts,
            as many as gaps, at 0, 4, 8 and so on to 32. The range is <Code>range(0, 36, 4)</Code>: a stop of 37 would
            count the post at the start twice.
          </p>
        </Answer>
      </Check>

      <h2 className="text-h4">Where bugs hide</h2>
      <Definition term="Edge case">
        <p>
          An input at the limit of what a program must handle: nothing at all, such as an empty list or empty text; a
          single item; a value exactly on a boundary the program tests; values that are equal where the program expects
          them to differ; the first and the last item. Ordinary inputs rarely meet the ends of a loop or the edge of a
          condition, so bugs that live there go unseen until an edge case arrives.
        </p>
      </Definition>
      <Example name="Nothing to average">
        <CodeBlock>{`def mean(xs):
    return sum(xs) / len(xs)`}</CodeBlock>
        <p>
          Right for any list with something in it. For the empty list, <Code>sum([])</Code> is 0 and{" "}
          <Code>len([])</Code> is 0, and 0 / 0 raises a ZeroDivisionError. In the same way <Code>max([])</Code> raises a
          ValueError and <Code>xs[0]</Code> an IndexError. The function must decide what an empty list means, and say
          so: return None, or raise an error with a clear message.
        </p>
      </Example>
      <Example name="On the boundary">
        <CodeBlock>{`def passed(mark):
    return mark > 40`}</CodeBlock>
        <p>
          If a mark of 40 passes, this is wrong, but only for 40: every other mark gets the right answer. Testing 39, 40
          and 41 finds it at once; testing 25 and 80 never will. Where a rule says &ldquo;or more&rdquo; the comparison
          is <Code>&gt;=</Code>, and where it says &ldquo;more than&rdquo; it is <Code>&gt;</Code>.
        </p>
      </Example>
      <Principle name="Test the edges">
        <p>
          For any function, try the empty input, a single item, values on each side of every boundary and on it, equal
          values, and a case where the answer is the first item and one where it is the last. A handful of such tests
          finds more bugs than a hundred ordinary ones.
        </p>
      </Principle>
      <Slot id="ec-empty" />
      <TryIt id="bd-try-ends">
        <p>
          Run it: the first two cases are fine and the empty list stops the loop with an error. Change <Code>mean</Code>{" "}
          so that it returns None for an empty list, and run it again.
        </p>
      </TryIt>
      <Check>
        <p>
          A function returns the position of the largest number in a list, and its loop replaces the best when{" "}
          <Code>xs[i] &gt; xs[best]</Code>. Which edge case shows whether it reports the first or the last of two equal
          largest numbers, and what does it report?
        </p>
        <Answer>
          <p>
            A list where the largest value appears twice, such as <Code>[4, 9, 2, 9]</Code>. With &gt; a later equal
            value never replaces the best, so it reports the first, index 1; with &gt;= it would report the last, index
            3.
          </p>
        </Answer>
      </Check>
      <Slot id="ec-ends" />

      <h2 className="text-h4">Write it</h2>
      <Slot id="bd-write" />

      <Next>
        <p>
          <strong className="font-medium">Looking inside a program.</strong> Next in Python, ways to see what a running
          program holds without a debugger: prints that show a value&rsquo;s type and quotes, and checks that stop the
          program the moment something it relies on is false.
        </p>
        <p>
          <strong className="font-medium">Arithmetic sequences.</strong> Next in maths, sequences that go up by the same
          step each time, as a range does, with the fencepost count of their terms and a quick way to add them all.
        </p>
        <p>
          <strong className="font-medium">Off by one in a language model.</strong> A model learns to predict the next
          token, so its inputs are the tokens <Code>x[:-1]</Code> and its targets the same tokens shifted by one,{" "}
          <Code>x[1:]</Code>. Shift them by zero and the model learns only to copy its input; shift them by two and it
          learns the wrong task. Neither raises an error: the loss simply falls, or stalls, for the wrong reason.
        </p>
      </Next>
    </>
  );
}

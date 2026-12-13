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
import { FunctionShapes } from "@/components/viz/lazy";

/** Software design and code review, lesson 2: names, small functions, and comments that say why. */
export default function Body() {
  return (
    <>
      <p>
        Abstraction and modules drew the walls between the parts of a program. This lesson is about what sits inside
        them. Code is read many more times than it is written: by reviewers, by whoever fixes it at two in the morning,
        and by you, later, with none of today&rsquo;s context. Three habits do most of the work of making it readable:
        good names, small functions, and comments that say what the code cannot.
      </p>

      <h2 className="text-h4">Names</h2>
      <Principle name="A name says what a thing is">
        <p>
          A variable&rsquo;s name says what its value means, not what type it is: <Code>examples_seen</Code>, not{" "}
          <Code>n</Code> or <Code>int_value</Code>. Where a number has a unit, the name carries it:{" "}
          <Code>timeout_seconds</Code>, <Code>size_bytes</Code>, <Code>lr_per_step</Code>; a unit left out is how
          seconds end up added to milliseconds. A function&rsquo;s name says what it does or what it returns:{" "}
          <Code>load_checkpoint</Code>, <Code>mean_loss</Code>. A boolean, or a function returning one, reads as a
          question: <Code>is_ready</Code>, <Code>has_labels</Code>, <Code>can_retry</Code>.
        </p>
      </Principle>
      <Principle name="Scope sets length">
        <p>
          The further a name travels from where it is made, the more it must say. A loop index used on the next line can
          be <Code>i</Code>; a module-level constant read in ten files cannot. Short names in a small scope are easier
          to read than long ones, so the rule is about distance, not about length for its own sake.
        </p>
      </Principle>
      <Table
        label="PEP 8's naming conventions"
        columns={["Written", "For", "Example"]}
        rows={[
          ["snake_case", "functions, variables, methods, modules", <Code key="a">load_batch</Code>],
          ["CapWords", "classes, and exceptions, ending in Error", <Code key="b">TokenCounter</Code>],
          ["UPPER_CASE", "constants at module level", <Code key="c">MAX_LEN</Code>],
          ["_leading", "internal names, not part of the interface", <Code key="d">_cache</Code>],
          ["__leading", "names Python mangles inside a class", <Code key="e">__secret</Code>],
          ["__both__", "names with a meaning to Python itself", <Code key="f">__len__</Code>],
          ["trailing_", "a name that would clash with a keyword", <Code key="g">class_</Code>],
        ]}
      />
      <Example name="The same loop, renamed">
        <CodeBlock>
          {
            "for x in d:\n    if d[x][1] > t:\n        r.append(x)\n\n\nfor run_id in results:\n    if results[run_id].loss > loss_threshold:\n        diverged_runs.append(run_id)"
          }
        </CodeBlock>
        <p>The two loops do the same thing. Only the second can be checked by reading it.</p>
      </Example>
      <Gap>
        <p>
          A name that lies is worse than a dull one. <Code>get_user</Code> that also writes the time of the visit, or{" "}
          <Code>is_valid</Code> that returns an error message, will be called by someone who believes the name. And a
          name that shadows a built-in, such as <Code>list</Code>, <Code>max</Code> or <Code>input</Code>, hides the
          built-in for the rest of its scope.
        </p>
      </Gap>
      <Slot id="rd-naming" />

      <h2 className="text-h4">Functions with one job</h2>
      <Principle name="One job, one level">
        <p>
          A function does one thing at one level of detail, so that its name can say all of it. One that needs an{" "}
          <em>and</em> in its name, <Code>parse_and_save</Code>, is two functions. One that mixes levels, a line about
          the training schedule next to a line that slices bytes, makes the reader keep both in mind at once. A{" "}
          <em>flag argument</em>, a boolean that switches a function between two jobs, as in{" "}
          <Code>render(page, as_pdf=True)</Code>, is two functions sharing a name: write <Code>render_html</Code> and{" "}
          <Code>render_pdf</Code>.
        </p>
      </Principle>
      <Principle name="Command-query separation">
        <p>
          A function either changes something, a <em>command</em>, or answers a question, a <em>query</em>, and never
          both. A query can be called twice, in a test, a log line or a condition, and give the same answer both times.
          A function that both removes an item and returns it is sometimes worth it, as <Code>list.pop</Code> is, but
          then its name must say so.
        </p>
      </Principle>
      <Check>
        <p>
          <Code>def total(cart): cart.sort(); return sum(cart)</Code>. A caller prints <Code>total(prices)</Code> and
          then <Code>prices[0]</Code>, expecting the first price added. What goes wrong, and which principle does{" "}
          <Code>total</Code> break?
        </p>
        <Answer>
          <p>
            <Code>total</Code> sorted the caller&rsquo;s list as a side effect, so <Code>prices[0]</Code> is now the
            smallest price. A query changed state: command-query separation. <Code>sum(cart)</Code> alone needs no sort.
          </p>
        </Answer>
      </Check>
      <Slot id="rd-functions" />

      <Definition term="Cyclomatic complexity">
        <p>
          The number of independent paths through a function: one, plus one for each <Code>if</Code>, <Code>elif</Code>,{" "}
          <Code>for</Code>, <Code>while</Code> and <Code>except</Code>, each conditional expression, and each{" "}
          <Code>and</Code> and <Code>or</Code>. An <Code>else</Code> adds nothing, since it is the other side of a
          decision already counted. It counts the paths a test suite has to exercise, so a function of complexity 15 has
          fifteen independent paths to test. Tools such as radon and ruff report it, and many teams split any function
          above 10.
        </p>
      </Definition>
      <Principle name="Guard clauses">
        <p>
          Deal with the odd cases first, each with an <Code>if</Code> that returns or raises at once, and the main path
          runs to the end of the function without nesting. The complexity is the same, but the deepest line is far
          shallower, and each odd case is read once, next to its condition, instead of an <Code>else</Code> ten lines
          below.
        </p>
      </Principle>
      <p>
        The visual below holds one function steady in behaviour and changes its shape. Choose a shape, then compare the
        complexity, how deep the deepest line sits, and the results of the same five calls.
      </p>
      <Interactive name="Untangle a function">
        <p className="text-body text-ink-secondary">
          Nested, with guard clauses, or split in two: the five results never change, and the numbers say what each
          shape costs a reader.
        </p>
        <FunctionShapes />
      </Interactive>
      <p>
        Splitting in two did not lower the total, 2 + 3 against 4 before, but each half can be read and tested alone,
        and <Code>spare_mb</Code> has a name that says what its arithmetic is for.
      </p>
      <Slot id="rd-complexity" />

      <h2 className="text-h4">Comments</h2>
      <Principle name="Say why, not what">
        <p>
          The code already says what it does. A comment earns its place by saying what the code cannot: why it is
          written this way, what a reader would not guess, what must not be changed and why. A comment that repeats its
          line, <Code># add one to i</Code>, costs a line to read and gives nothing back. Worse, the code changes and
          the comment does not, and the next reader believes the comment.
        </p>
      </Principle>
      <Example name="What and why">
        <CodeBlock>
          {
            "# Loop over the shards.\nfor shard in shards:\n    ...\n\n# Shards are read in a fixed order so that a resumed run\n# sees the same examples it would have seen without stopping.\nfor shard in sorted(shards):\n    ..."
          }
        </CodeBlock>
        <p>
          The first comment says what the line already says. The second says why the shards are sorted, and so stops
          someone removing <Code>sorted</Code> to save a moment.
        </p>
      </Example>
      <Principle name="Replace a comment with a name">
        <p>
          <Code>wait = 7 * 86400 # a week</Code> becomes <Code>wait = 7 * SECONDS_PER_DAY</Code>. A block of five lines
          under <Code># check the batch is well formed</Code> becomes a function named <Code>check_batch</Code>. The
          name goes everywhere the value or the function goes; the comment stays where it was written.
        </p>
      </Principle>
      <Gap>
        <p>
          Delete commented-out code: version control keeps every old version, and nobody dares delete a block they do
          not understand, so it stays for years. A <Code>TODO</Code> names who owns it or the issue that tracks it, so
          it can be found and finished. And a comment is not kept by Python at all: the tokenizer drops it as it reads
          the file. A string literal as the first statement of a function, a docstring, is kept as its{" "}
          <Code>__doc__</Code>, which Documentation takes up.
        </p>
      </Gap>
      <TryIt id="rd-try-tokens">
        <p>
          Run it to see which comments Python&rsquo;s tokenizer finds, and on which lines. The <Code>#</Code> inside the
          string is not one. Add a line with code and a comment after it, and one with a <Code>#</Code> in an f-string,
          and see what changes.
        </p>
      </TryIt>
      <Slot id="rd-comments" />

      <Next>
        <NextLesson id="design-contracts">
          Errors and contracts: what a function asks of its callers and promises in return, what a class keeps true
          between calls, and where to check input and raise, so that a fault is caught where it starts.
        </NextLesson>
        <p>
          <strong className="font-medium">Readable code at a lab.</strong> Research code is read by the next person who
          tries to reproduce a result. A tensor named <Code>x</Code> with a comment saying its shape is the classic
          hazard; names such as <Code>logits_bt_v</Code>, carrying batch, time and vocabulary dimensions, and small
          functions with one job each are how a large training codebase stays possible to change.
        </p>
      </Next>
    </>
  );
}

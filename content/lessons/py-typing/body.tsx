import { Answer, Check, Definition, Example, Gap, Interactive, Next, Principle } from "@/components/lesson/blocks";
import { NextLesson } from "@/components/lesson/next-lesson";
import { Code, CodeBlock } from "@/components/lesson/code-block";
import { TryIt } from "@/components/lesson/code-question";
import { Slot } from "@/components/lesson/slot";
import { TypeCheck } from "@/components/viz/lazy";

/** Python in depth, lesson 10: type hints, and reading what a type checker reports. */
export default function Body() {
  return (
    <>
      <p>
        Python finds out a value&rsquo;s type only when a line runs. A mistake on a line that runs once a month, such as
        a None where a string was expected, waits a month to be found. Type hints write down what each name holds and
        what each function takes and gives, and a type checker reads them and the code together, without running
        anything, and points at the lines that cannot be right.
      </p>

      <h2 className="text-h4">Type hints</h2>
      <Definition term="Type hint">
        <p>
          A type hint, or annotation, follows a parameter after a colon, and a function&rsquo;s return after{" "}
          <Code>-&gt;</Code>: <Code>def greet(name: str, times: int = 1) -&gt; str:</Code>. A variable can carry one
          where it is first given a value, as in <Code>count: int = 0</Code>. Python keeps a function&rsquo;s hints in a
          dictionary, its <Code>__annotations__</Code>, and otherwise ignores them: a call that breaks a hint runs as if
          there were none.
        </p>
      </Definition>
      <TryIt id="th-try-hints">
        <p>
          Run it, and see the hints kept in a dictionary. Then add a call <Code>greet(5)</Code>: nothing checks the
          hint, and the error comes from inside the body, where a string meets an int.
        </p>
      </TryIt>
      <Principle name="Containers, None and unions">
        <p>
          A container&rsquo;s hint names what it holds in square brackets: <Code>list[int]</Code>, <Code>set[str]</Code>
          , <Code>dict[str, float]</Code> from keys to values, and <Code>tuple[str, int]</Code>, one type for each
          place. <Code>int | str</Code> is a union, a value of either type. <Code>str | None</Code> says a value may be
          missing; older code writes it <Code>Optional[str]</Code>, imported from <Code>typing</Code>. A function that
          returns nothing is hinted <Code>-&gt; None</Code>.
        </p>
      </Principle>
      <Example name="Narrowing">
        <CodeBlock>{`def label(score: int | None) -> str:
    if score is None:
        return "absent"
    return f"{score} marks"`}</CodeBlock>
        <p>
          On the last line score cannot be None, since the function has already returned if it was, and a type checker
          follows that reasoning: there it treats score as an int. <Code>isinstance(x, str)</Code> narrows in the same
          way, and so does <Code>if score:</Code>, which rules out None along with 0.
        </p>
      </Example>
      <Principle name="Generic functions">
        <p>
          Some functions work for any type but tie their types together: whatever a list holds, its first item has that
          type. A type variable says so. <Code>def first[T](xs: list[T]) -&gt; T:</Code> introduces T, and a call on a{" "}
          <Code>list[str]</Code> gives a <Code>str</Code>. A generator function is hinted with what it yields, as{" "}
          <Code>Iterator[int]</Code>, from <Code>collections.abc</Code>, and a function passed as a value as{" "}
          <Code>Callable[[int], str]</Code>: one int in, a str out. A dataclass&rsquo;s fields are hinted in its class
          body, and the checker reads them as it reads any other hint.
        </p>
      </Principle>
      <Gap>
        <p>
          A hint is a promise that only a checker holds the program to. <Code>list[int]</Code> does not stop a string
          being appended at run time, and a dataclass field hinted <Code>int</Code> takes <Code>&quot;3&quot;</Code>{" "}
          without complaint. The mistakes that hints describe are caught only if a checker is run.
        </p>
      </Gap>
      <Slot id="th-hints" />
      <Check>
        <p>
          A function takes a dictionary from students&rsquo; names to their lists of marks, and returns the name with
          the highest mark, or None when the dictionary is empty. Write its first line, with hints.
        </p>
        <Answer>
          <p>
            <Code>def best(marks: dict[str, list[int]]) -&gt; str | None:</Code>. The keys are names, each value is a
            list of whole marks, and the answer may be missing, so the return is a str or None.
          </p>
        </Answer>
      </Check>

      <h2 className="text-h4">Static checking</h2>
      <Definition term="Type checker">
        <p>
          A type checker, such as mypy, reads a program without running it. It works out the type of every expression
          from the hints and from the values it can see, and reports each line where a type cannot fit: a value passed
          where its parameter&rsquo;s hint rules it out, an attribute a type does not have, a return that breaks the
          promise. Each report is one line, <Code>file:line: error: message [code]</Code>, and the code in square
          brackets names the kind of mistake. <Code>reveal_type(x)</Code>, written in the file, asks the checker to say
          what type it worked out for x.
        </p>
      </Definition>
      <p>
        The visual below calls one hinted function in five ways, and shows what a checker says about each call beside
        what Python does when it runs it.
      </p>
      <Interactive name="A type checker and Python, side by side">
        <p className="text-body text-ink-secondary">
          Choose a call. Compare what mypy reports, before anything runs, with what Python prints when it runs the file.
        </p>
        <TypeCheck />
      </Interactive>
      <Principle name="Reading a report">
        <p>
          The commonest codes are <Code>arg-type</Code>, an argument of the wrong type; <Code>call-arg</Code>, too many
          or too few arguments; <Code>assignment</Code>, a value that does not fit a variable&rsquo;s hint;{" "}
          <Code>return-value</Code>, a value returned of the wrong type; <Code>return</Code>, a path that falls off the
          end with no return at all; <Code>attr-defined</Code>, a method a type does not have; and{" "}
          <Code>union-attr</Code>, one that some member of a union lacks, most often None. An int is accepted where a
          float is asked for, and a bool where an int is.
        </p>
      </Principle>
      <Principle name="Fix the cause">
        <p>
          Check for None before using a value that may be None, convert text before passing it on as a number, and add
          the return that a path is missing. Change a hint only when the hint was wrong.{" "}
          <Code># type: ignore[code]</Code> at the end of a line silences one report: it is the last resort, for when
          the checker is wrong, and naming the code silences nothing else on the line.
        </p>
      </Principle>
      <Example name="A report, and its fix">
        <CodeBlock>{`def ratio(part: int, whole: int) -> float:
    if whole:
        return part / whole`}</CodeBlock>
        <p>
          mypy reports <Code>Missing return statement [return]</Code>: when whole is 0, the function returns None, which
          is not a float. Hinting the return <Code>float | None</Code> would hand the problem to every caller. Better to
          decide what a whole of 0 means, and say it: raise a ValueError with a message after the <Code>if</Code>, or
          return <Code>0.0</Code> if that is what callers want.
        </p>
      </Example>
      <Principle name="Protocols, checked">
        <p>
          A protocol, as in Inheritance and protocols, is where a checker earns its keep. A function hinted to take a{" "}
          <Code>typing.Protocol</Code> accepts any class with the methods it names, and a class without one is reported
          at the call, as <Code>arg-type</Code>, long before the missing method would be called.
        </p>
      </Principle>
      <Slot id="sc-check" />
      <Check>
        <p>
          mypy reports no issues on a program, and running it still stops with a TypeError. Give two ways this can
          happen.
        </p>
        <Answer>
          <p>
            mypy skips the body of a function that has no hints at all, unless told otherwise, so mistakes there go
            unreported. And a value from outside, such as what <Code>json.loads</Code> returns, has the type Any, which
            the checker lets through everywhere. A <Code># type: ignore</Code> can also hide the very line.
          </p>
        </Answer>
      </Check>

      <h2 className="text-h4">Write it</h2>
      <Slot id="th-write" />

      <Next>
        <NextLesson id="py-packages">
          Modules, packages and environments: how <Code>import</Code> finds code, how a program is split across files
          and folders, and how each project keeps its own installed libraries.
        </NextLesson>
        <p>
          <strong className="font-medium">Typed research code.</strong> Large codebases at AI labs run a type checker on
          every change. A mixed-up argument in a training script, found by the checker in a second, would otherwise be
          found hours into a run, and tools such as jaxtyping go further, writing the shape of each array into its hint.
        </p>
      </Next>
    </>
  );
}

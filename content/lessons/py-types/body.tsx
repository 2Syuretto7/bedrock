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
import { NextLesson } from "@/components/lesson/next-lesson";
import { Code, CodeBlock } from "@/components/lesson/code-block";
import { TryIt } from "@/components/lesson/code-question";
import { Slot } from "@/components/lesson/slot";
import { Truthiness } from "@/components/viz/lazy";

/** Values and types, lesson 5: types, type and isinstance, None, truthiness, and what and and or give back. */
export default function Body() {
  return (
    <>
      <p>
        This module has been about values: numbers that are exact or nearly so, text you can take apart, and the answers
        True and False. Each kind of value is a <em>type</em>, and the type decides everything a value can do: which
        operators work on it, which methods it carries, how it prints. This last lesson of the module looks at types
        themselves, at the strange value that stands for nothing, at how Python decides what counts as true, and at what{" "}
        <Code>and</Code> and <Code>or</Code> really give back.
      </p>

      <h2 className="text-h4">Every value has a type</h2>
      <Table
        label="The types so far"
        columns={["Type", "Holds", "Examples"]}
        rows={[
          [<Code key="t">int</Code>, "Exact whole numbers, of any size", <Code key="e">7, -3, 10 ** 20</Code>],
          [
            <Code key="t">float</Code>,
            "Numbers with about 16 significant figures",
            <Code key="e">7.0, 0.1, 1e-5</Code>,
          ],
          [
            <Code key="t">str</Code>,
            "Text: a sequence of characters",
            <Code key="e">&quot;7&quot;, &quot;&quot;</Code>,
          ],
          [<Code key="t">bool</Code>, "True or False", <Code key="e">True, 3 &gt; 2</Code>],
          [<Code key="t">Fraction</Code>, "Exact fractions", <Code key="e">Fraction(7, 2)</Code>],
          [<Code key="t">NoneType</Code>, "Only None: no value", <Code key="e">None</Code>],
        ]}
      />
      <p>
        The built-in <Code>type</Code> tells you the type of any value. You met it in your first module; now it has more
        to report.
      </p>
      <TryIt id="ty-try-types">
        <p>Run it. Even a function such as print is a value with a type.</p>
      </TryIt>
      <Check>
        <p>What does this line print?</p>
        <CodeBlock>{`print(type(3 + 4.0), type(7 // 2), type(7 / 7))`}</CodeBlock>
        <Answer>
          <p>
            <Code>{"<class 'float'> <class 'int'> <class 'float'>"}</Code>. An int plus a float gives a float.{" "}
            <Code>{"//"}</Code> on two ints gives an int, and <Code>/</Code> always gives a float, even when the
            division is exact.
          </p>
        </Answer>
      </Check>
      <Slot id="ty-types" />
      <Definition term="Dynamic typing">
        <p>
          In Python, types belong to values, not to names. A name can refer to an int now and a str later; the name has
          no type of its own. Languages that work this way are called <em>dynamically typed</em>. Others, such as C and
          TypeScript, fix a type for each name in advance, and you will meet them later.
        </p>
      </Definition>
      <Slot id="ty-names" />
      <p>
        To check a type, use <Code>isinstance(value, type)</Code>, which gives a bool. It is better than comparing{" "}
        <Code>type(value) == int</Code>, because it also says yes to types that are a kind of the one you ask about.
      </p>
      <Slot id="ty-isinstance" />

      <h2 className="text-h4">None</h2>
      <p>
        Sometimes there is no value to give: no best score yet, no match found, no result. Python has one value for
        exactly that.
      </p>
      <Definition term="None">
        <p>
          <Code>None</Code> is a value that means &ldquo;nothing here&rdquo;. It is the only value of its type,{" "}
          <Code>NoneType</Code>, it has almost no methods, and it prints as <Code>None</Code>. A function with no result
          to give, such as <Code>print</Code>, gives back None.
        </p>
      </Definition>
      <Slot id="ty-print-none" />
      <Gap>
        <p>
          Storing the result of <Code>print</Code> is a classic slip. The value shows on the screen, so the program
          looks right, but the variable holds None, and the program breaks later, far from the real mistake. Errors that
          mention <Code>NoneType</Code> nearly always mean a None got where a real value was expected.
        </p>
      </Gap>
      <Slot id="ty-none-error" />
      <p>
        To ask whether something is None, write <Code>x is None</Code>. The word <Code>is</Code> asks whether two names
        refer to the very same object, and since there is only one None, it is the exact question to ask.
      </p>
      <Slot id="ty-is-none" />

      <h2 className="text-h4">What counts as true</h2>
      <p>
        Python will treat any value as a bool when it needs one, and <Code>bool(value)</Code> shows the verdict. The
        rule is short.
      </p>
      <Definition term="Truthiness">
        <p>
          Values that are zero or empty count as false: <Code>0</Code>, <Code>0.0</Code>, the empty string{" "}
          <Code>&quot;&quot;</Code>, <Code>None</Code> and <Code>False</Code> itself. Everything else counts as true. A
          value that counts as true is called <em>truthy</em>, and one that counts as false <em>falsy</em>.
        </p>
      </Definition>
      <Check>
        <p>What does this line print?</p>
        <CodeBlock>{`print(bool("False"), bool(-0.5), bool(10 - 10))`}</CodeBlock>
        <Answer>
          <p>
            <Code>True True False</Code>. <Code>&quot;False&quot;</Code> is a string of five characters, not empty, so
            it counts as true, whatever it says. -0.5 is not zero. <Code>10 - 10</Code> is 0, which counts as false.
          </p>
        </Answer>
      </Check>
      <Slot id="ty-truthy" />

      <h2 className="text-h4">What and and or give back</h2>
      <p>
        In True or false you met <Code>and</Code> and <Code>or</Code> with bools on both sides, and saw that Python
        stops as soon as it knows the answer. Now that every value counts as true or false, the whole truth can be told:
        they work on any values, and the value they give back is not always a bool. It is one of the two values they
        were given.
      </p>
      <Definition term="What and and or give back">
        <p>
          <Code>a and b</Code> gives back <Code>a</Code> if <Code>a</Code> is falsy, without looking at <Code>b</Code>,
          and <Code>b</Code> otherwise. <Code>a or b</Code> gives back <Code>a</Code> if <Code>a</Code> is truthy,
          without looking at <Code>b</Code>, and <Code>b</Code> otherwise. Stopping before the right-hand side is called{" "}
          <em>short-circuiting</em>. <Code>not</Code> is different: it always gives a bool.
        </p>
      </Definition>
      <p>
        Think of each as asking the least it can. <Code>and</Code> needs both sides to be true, so the first falsy value
        settles it, and that value is the answer. <Code>or</Code> needs only one, so the first truthy value settles it.
        If nothing settles it early, the last value is the answer. With bools this is exactly the table from True or
        false; with other values it hands you something useful.
      </p>
      <Check>
        <p>What does this line print?</p>
        <CodeBlock>{`print("" or 0 or None)`}</CodeBlock>
        <Answer>
          <p>
            <Code>None</Code>. Each <Code>or</Code> looks for a truthy value and finds none: the empty string, 0 and
            None are all falsy. When nothing settles a chain early, the last value is the answer, and here that is None.
          </p>
        </Answer>
      </Check>
      <Slot id="sc-value" />
      <p>
        That makes <Code>or</Code> a short way to supply a default.
      </p>
      <Example name="A default">
        <CodeBlock>{`city = ""
print(city or "Unknown")      # Unknown
city = "Pune"
print(city or "Unknown")      # Pune`}</CodeBlock>
      </Example>
      <Interactive name="True or false">
        <p className="text-body text-ink-secondary">
          Pick a value to see its type, whether it counts as true, and what or does with it.
        </p>
        <Truthiness />
      </Interactive>
      <Slot id="ty-or-default" />

      <Principle name="Stop as soon as the answer is known">
        <p>
          Python works out the left-hand side first. If that settles the answer, the right-hand side is never worked out
          at all: not its arithmetic, not its methods, not its errors.
        </p>
      </Principle>
      <p>
        You can watch this happen, because <Code>print</Code> gives back None after printing. In{" "}
        <Code>True or print(&quot;looked&quot;)</Code> nothing is printed, since True settles the <Code>or</Code>. In{" "}
        <Code>0 and print(&quot;looked&quot;)</Code> nothing is printed either. Only when the left fails to settle it,
        as in <Code>1 and print(&quot;looked&quot;)</Code>, does the word appear, and the whole gives back None.
      </p>
      <Slot id="sc-stop" />
      <Example name="A guard">
        <p>
          The left-hand side can protect the right. Indexing empty text stops with an IndexError, and calling a method
          on None stops with an AttributeError, but a guard in front means the risky part only runs when it is safe:
        </p>
        <CodeBlock>{`word = ""
print(word and word[0])           # blank
name = None
print(name and name.strip())      # None
sides = 0
print(sides > 0 and 360 / sides)  # False`}</CodeBlock>
        <p>
          Each left-hand side settles the answer, so the right is never reached. The first print shows the empty word
          itself, a blank line, without ever indexing it; the second never calls <Code>strip</Code> on None; and the
          third never divides by zero. Order matters. Swap the two sides of any of these and the risky part runs first,
          and the program stops.
        </p>
      </Example>
      <p>
        When <Code>and</Code> and <Code>or</Code> are mixed, <Code>and</Code> goes first, as the precedence rule in True
        or false said. So <Code>a and b or c</Code> means <Code>(a and b) or c</Code>: <Code>b</Code> when{" "}
        <Code>a</Code> and <Code>b</Code> are both truthy, and <Code>c</Code> otherwise.
      </p>
      <Slot id="sc-guard" />
      <Gap>
        <p>
          <Code>or</Code> cannot tell a missing value from a falsy one. If 0 is a genuine count,{" "}
          <Code>count or 10</Code> silently replaces it with 10, and an empty string that someone meant to type is
          replaced in the same way. When 0 or empty text are real answers, ask the precise question, such as{" "}
          <Code>count is None</Code>, instead of relying on truthiness.
        </p>
      </Gap>
      <Slot id="sc-zero" />

      <h2 className="text-h4">Write it</h2>
      <Slot id="ty-fix-print" />

      <Next>
        <p>
          That completes Values and types. You know the values Python works with, how exact each is, how to take text
          apart and clean it, how Python decides what is true, and what <Code>and</Code> and <Code>or</Code> give back.
        </p>
        <NextLesson id="num-fractions">
          The maths module on fractions starts here: the numbers between the whole ones, written as equal shares, in
          their simplest form with the gcd.
        </NextLesson>
        <p>
          <strong className="font-medium">Conditions and loops.</strong> After it, the next Python module brings
          conditions and loops: <Code>if</Code> will choose between paths using exactly these truth values, and loops
          will repeat work until a condition fails.
        </p>
      </Next>
    </>
  );
}

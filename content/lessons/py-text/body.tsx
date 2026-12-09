import {
  Answer,
  Check,
  Definition,
  Example,
  Gap,
  Interactive,
  Next,
  Picture,
  WideTable,
} from "@/components/lesson/blocks";
import { NextLesson } from "@/components/lesson/next-lesson";
import { Code, CodeBlock } from "@/components/lesson/code-block";
import { TryIt } from "@/components/lesson/code-question";
import { Slot } from "@/components/lesson/slot";
import { TextOrNumber } from "@/components/viz/lazy";

function FormatRow({ spec, value, shows, means }: { spec: string; value: string; shows: string; means: string }) {
  return (
    <tr className="border-b border-hairline last:border-b-0">
      <td className="py-2 pr-4 font-mono text-small text-ink">{spec}</td>
      <td className="py-2 pr-4 font-mono text-small text-ink">{value}</td>
      <td className="py-2 pr-4 font-mono text-small text-ink">{shows}</td>
      <td className="py-2 text-small text-ink-secondary">{means}</td>
    </tr>
  );
}

/** First programs, lesson 4: strings, conversion and f-strings. */
export default function Body() {
  return (
    <>
      <p>
        Every training run prints a log, a line every few hundred steps, something like{" "}
        <Code>step 1200 | loss 2.314 | lr 3.0e-04</Code>. Those lines are how you watch a model learn, and how you
        notice when it stops. Building them means mixing text and numbers, and the obvious way fails:
      </p>
      <CodeBlock>{`loss = 2.31
print("Loss: " + loss)`}</CodeBlock>
      <p>
        stops with an error. By the end of the lesson you will know why, and how to print any number exactly as you want
        it.
      </p>

      <h2 className="text-h4">Strings, closer up</h2>
      <p>
        A string can be written with double quotes or single ones, <Code>&quot;cat&quot;</Code> or{" "}
        <Code>&apos;cat&apos;</Code>. Having both lets you put one kind inside the other:{" "}
        <Code>&quot;It&apos;s late&quot;</Code>. For characters you cannot type directly, a backslash starts an{" "}
        <em>escape</em>: <Code>\n</Code> is a new line, <Code>\t</Code> a tab, <Code>\&quot;</Code> a double quote and{" "}
        <Code>\\</Code> a backslash itself. Each escape is a single character in the string.
      </p>
      <Check>
        <p>What does this line print?</p>
        <CodeBlock>{`print(len("a\\tb\\n"))`}</CodeBlock>
        <Answer>
          <p>
            <Code>4</Code>. The string holds four characters: <Code>a</Code>, a tab, <Code>b</Code> and a new line. Each
            escape is written with two characters but stands for one.
          </p>
        </Answer>
      </Check>
      <Slot id="tx-escape" />
      <p>
        Two operators work on strings. <Code>+</Code> joins two strings end to end, which programmers call{" "}
        <em>concatenation</em>, and <Code>*</Code> repeats a string a whole number of times. The built-in{" "}
        <Code>len</Code> counts the characters in a string, spaces included.
      </p>
      <Example name="Joining and repeating">
        <CodeBlock>{`name = "Bedrock"
print("Hello, " + name + "!")   # Hello, Bedrock!
print("-" * 12)                  # ------------
print(len(name))                 # 7`}</CodeBlock>
      </Example>
      <Slot id="tx-join" />

      <h2 className="text-h4">Text is not a number</h2>
      <p>
        <Code>&quot;42&quot;</Code> and <Code>42</Code> look alike and are completely different values: one is two
        characters, the other a quantity. <Code>&quot;42&quot; + &quot;1&quot;</Code> is <Code>&quot;421&quot;</Code>,
        and <Code>42 + 1</Code> is 43. When <Code>+</Code> meets a string and a number, Python cannot know which you
        meant, joining or adding, and it will not guess. It stops with a <Code>TypeError</Code>: the types do not fit
        the operation. That is the error in the log line above.
      </p>
      <Slot id="tx-type-error" />
      <p>
        The cure is to convert. <Code>str(x)</Code> turns any value into text; <Code>int(s)</Code> and{" "}
        <Code>float(s)</Code> read text as a number. Conversion matters most at the edges of a program, because
        everything read from a file, a web page or a keyboard arrives as text, even when it looks like a number.
      </p>
      <Definition term="Conversions">
        <p>
          <Code>str(x)</Code> gives the text Python would print for x. <Code>int(s)</Code> reads a whole number written
          as text, and stops with <Code>ValueError</Code> if s is not one. <Code>float(s)</Code> reads any number. And{" "}
          <Code>int(x)</Code> of a float drops everything after the point, which moves the number towards zero.
        </p>
      </Definition>
      <Gap>
        <p>
          <Code>int(-3.99)</Code> is <Code>-3</Code>, towards zero, but <Code>-7 // 2</Code> is <Code>-4</Code>, which
          is down, away from zero. For positive numbers the two agree, which is why the difference catches people out
          only when a negative number turns up. On the number line: int moves towards 0, and // moves left.
        </p>
      </Gap>
      <Interactive name="Text or number">
        <p className="text-body text-ink-secondary">
          Put two values either side of + or *, converting either one first if you like. Find the pairs that work, and
          read the errors of the ones that do not.
        </p>
        <TextOrNumber />
      </Interactive>
      <Slot id="tx-convert" />

      <h2 className="text-h4">f-strings</h2>
      <p>
        Converting and joining every piece by hand is clumsy. An <em>f-string</em>, a string with an <Code>f</Code> just
        before its opening quote, lets you write the line as it should look and put any expression inside curly braces.
        Python works out each expression and puts its value in place.
      </p>
      <TryIt id="tx-try-log">
        <p>Run it, then change the 3 to a 1 and run it again.</p>
      </TryIt>
      <p>
        The part after a colon inside the braces is a <em>format</em>: how to show the value. The ones you will use
        most:
      </p>
      <WideTable label="Number formats">
        <table className="w-full min-w-[480px] border-y border-hairline text-left">
          <thead>
            <tr className="border-b border-hairline">
              {["Format", "Value", "Shows", "Means"].map((heading) => (
                <th
                  key={heading}
                  scope="col"
                  className="py-2 pr-4 font-mono text-mono-label font-normal text-ink-faint uppercase"
                >
                  {heading}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            <FormatRow spec="{x:.2f}" value="3.14159" shows="3.14" means="2 digits after the point" />
            <FormatRow spec="{x:.1e}" value="0.0003" shows="3.0e-04" means="scientific notation" />
            <FormatRow spec="{x:.0%}" value="0.873" shows="87%" means="as a percentage" />
            <FormatRow spec="{n:,}" value="1234567" shows="1,234,567" means="commas between thousands" />
            <FormatRow spec="{x:,.2f}" value="4498.5" shows="4,498.50" means="both at once" />
          </tbody>
        </table>
      </WideTable>
      <p>Formatting changes only how a value is shown, never the value itself. The variable still holds every digit.</p>
      <Check>
        <p>What does this line print?</p>
        <CodeBlock>{`print(f"{2 / 3:.2f} or {2 / 3:.0%}")`}</CodeBlock>
        <Answer>
          <p>
            <Code>0.67 or 67%</Code>. <Code>2 / 3</Code> is 0.666 and so on; <Code>.2f</Code> rounds it to two places
            after the point, and <Code>.0%</Code> multiplies by 100 and shows no places after the point.
          </p>
        </Answer>
      </Check>
      <Slot id="tx-fstring" />
      <Picture>
        <p>
          The <Code>e-04</Code> in <Code>3.0e-04</Code> means &ldquo;times ten to the minus four&rdquo;, so it is
          0.0003. The maths lesson on estimation explains why scientists and training logs write small and large numbers
          this way.
        </p>
      </Picture>

      <h2 className="text-h4">Write it</h2>
      <Slot id="tx-write-banner" />

      <Next>
        <NextLesson id="py-errors">
          When a program crashes, Python says what went wrong and where. Reading that message from the bottom up tells
          you what to fix.
        </NextLesson>
        <p>
          <strong className="font-medium">Indexing and string methods.</strong> Strings have many more tools, such as
          cutting out pieces, searching and splitting, which arrive with lists.
        </p>
        <p>
          <strong className="font-medium">Tokenisers.</strong> Text is how programs talk to people and to each other:
          logs, files, web pages, and in the end the training data of language models, which is text turned into numbers
          by a tokeniser you will one day build.
        </p>
      </Next>
    </>
  );
}

import { Definition, Example, Gap, Picture, WideTable } from "@/components/lesson/blocks";
import { Code, CodeBlock } from "@/components/lesson/code-block";
import { CodeQuestion, TryIt } from "@/components/lesson/code-question";
import { Question } from "@/components/lesson/question";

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

/** Python 1, lesson 4: strings, conversion and f-strings. */
export default function Body() {
  return (
    <>
      <p>Last time, names were tied to values. Check that the picture still holds:</p>
      <Question id="tx-recall" hints={["Trace x and y after each line.", "Does y change when x is given a new value?"]}>
        <p>What does this print?</p>
      </Question>
      <p>
        Every training run prints a log, a line every few hundred steps, something like{" "}
        <Code>step 1200 | loss 2.314 | lr 3.0e-04</Code>. Those lines are how you watch a model learn, and how you
        notice when it stops. Building them means mixing text and numbers, and the obvious way fails:
      </p>
      <CodeBlock>{`loss = 2.31
print("Loss: " + loss)`}</CodeBlock>
      <p>stops with an error. By the end of the lesson you will know why, and how to print any number exactly as you want it.</p>

      <h2 className="text-h4">Strings, closer up</h2>
      <p>
        A string can be written with double quotes or single ones, <Code>&quot;cat&quot;</Code> or{" "}
        <Code>&apos;cat&apos;</Code>. Having both lets you put one kind inside the other:{" "}
        <Code>&quot;It&apos;s late&quot;</Code>. For characters you cannot type directly, a backslash starts an{" "}
        <em>escape</em>: <Code>\n</Code> is a new line, <Code>\t</Code> a tab, <Code>\&quot;</Code> a double quote and{" "}
        <Code>\\</Code> a backslash itself. Each escape is a single character in the string.
      </p>
      <Question id="tx-escape" hints={["\\n is a single character: a line break.", "Single quotes inside double quotes are just characters."]}>
        <p>What does this program print?</p>
      </Question>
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
      <Question id="tx-join" hints={["+ joins, * repeats.", "How many characters are in a + b?"]}>
        <p>What does this program print?</p>
      </Question>

      <h2 className="text-h4">Text is not a number</h2>
      <p>
        <Code>&quot;42&quot;</Code> and <Code>42</Code> look alike and are completely different values: one is two
        characters, the other a quantity. <Code>&quot;42&quot; + &quot;1&quot;</Code> is <Code>&quot;421&quot;</Code>,
        and <Code>42 + 1</Code> is 43. When <Code>+</Code> meets a string and a number, Python cannot know which you
        meant, joining or adding, and it will not guess. It stops with a <Code>TypeError</Code>: the types do not fit
        the operation. That is the error in the log line above.
      </p>
      <Question id="tx-type-error" hints={["What is the type of loss?", "Can + join text to a number?"]}>
        <p>What happens when this runs?</p>
      </Question>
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
      <Question id="tx-convert" hints={["int() of a float moves towards zero.", "str(7) is text, so + joins."]}>
        <p>What does this program print?</p>
      </Question>
      <Question id="tx-value-error" hints={["Is \"2.5\" written as a whole number?"]}>
        <p>What happens when this runs?</p>
      </Question>

      <h2 className="text-h4">f-strings</h2>
      <p>
        Converting and joining every piece by hand is clumsy. An <em>f-string</em>, a string with an{" "}
        <Code>f</Code> just before its opening quote, lets you write the line as it should look and put any expression
        inside curly braces. Python works out each expression and puts its value in place.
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
                <th key={heading} scope="col" className="py-2 pr-4 font-mono text-mono-label font-normal text-ink-faint uppercase">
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
      <p>
        Formatting changes only how a value is shown, never the value itself. The variable still holds every digit.
      </p>
      <Question id="tx-fstring" hints={[".3f rounds to 3 digits after the point.", ", groups the digits in threes."]}>
        <p>What does this program print?</p>
      </Question>
      <Picture>
        <p>
          The <Code>e-04</Code> in <Code>3.0e-04</Code> means &ldquo;times ten to the minus four&rdquo;, so it is 0.0003.
          The maths lesson on estimation explains why scientists and training logs write small and large numbers this
          way.
        </p>
      </Picture>

      <h2 className="text-h4">Write it</h2>
      <CodeQuestion id="tx-write-banner">
        <p>
          Print a banner: a line of exactly 20 equals signs, then <Code>Training report</Code>, then another line of 20.
          Do not type twenty signs: let <Code>*</Code> do it.
        </p>
      </CodeQuestion>
      <CodeQuestion id="tx-write-log">
        <p>
          Print the log line <Code>step 300 | loss 1.988 | lr 3.0e-04</Code> with a single f-string, built from the
          variables. Keep the variables as they are.
        </p>
      </CodeQuestion>
      <CodeQuestion id="tx-write-receipt">
        <p>
          Set <Code>total</Code> to the price times the quantity, then print <Code>Total: ₹4,498.50</Code>, formatted
          from <Code>total</Code> with commas and two decimal places.
        </p>
      </CodeQuestion>
      <CodeQuestion id="tx-write-parse">
        <p>
          The two settings arrived as text. Set <Code>result</Code> to the count times the rate, as a number. It should
          be a float.
        </p>
      </CodeQuestion>

      <h2 className="text-h4">What this opens</h2>
      <p>
        Text is how programs talk to people and to each other: logs, files, web pages, and in the end the training data
        of language models, which is text turned into numbers by a tokeniser you will one day build. Strings have many
        more tools, such as cutting out pieces, searching and splitting, which arrive with lists. Next in maths:
        division with remainders, where <Code>{"//"}</Code> and <Code>%</Code> get their proof.
      </p>
    </>
  );
}

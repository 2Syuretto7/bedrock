import { Answer, Check, Definition, Example, Gap, Interactive, Next, Principle } from "@/components/lesson/blocks";
import { Code, CodeBlock } from "@/components/lesson/code-block";
import { TryIt } from "@/components/lesson/code-question";
import { Slot } from "@/components/lesson/slot";
import { LineParser } from "@/components/viz/lazy";

/** Files and errors, lesson 4: reading records from a file, and dealing with bad lines. */
export default function Body() {
  return (
    <>
      <p>
        Data seldom arrives as a Python list. It arrives as text: a line for each record, with commas between its
        fields. The format is called CSV, for comma-separated values, and a class&rsquo;s marks, a city&rsquo;s daily
        temperatures and a model&rsquo;s results all come in it. Reading such a file means taking each line apart, and
        some lines will be wrong.
      </p>

      <h2 className="text-h4">From lines to records</h2>
      <Definition term="Fields and records">
        <p>
          <Code>line.split(&quot;,&quot;)</Code> cuts a line at each comma and gives its fields, a list of strings:{" "}
          <Code>&quot;Asha,72&quot;</Code> gives <Code>[&apos;Asha&apos;, &apos;72&apos;]</Code>. A field stays text
          until it is converted with <Code>int</Code> or <Code>float</Code>. A record, one line&rsquo;s fields once
          converted, is kept as a tuple, and the records as a list of tuples, such as{" "}
          <Code>[(&apos;Asha&apos;, 72), (&apos;Ravi&apos;, 64)]</Code>.
        </p>
      </Definition>
      <Principle name="Skip the header">
        <p>
          The first line of a CSV file usually names its columns, such as <Code>name,mark</Code>. Read the lines with{" "}
          <Code>f.read().splitlines()</Code>, which splits the text at its line breaks and leaves the newlines out, and
          loop over <Code>rows[1:]</Code> to leave the header behind.
        </p>
      </Principle>
      <Example name="Marks into records">
        <CodeBlock>{`with open("marks.csv") as f:
    rows = f.read().splitlines()
records = []
for row in rows[1:]:
    name, mark = row.split(",")
    records.append((name, int(mark)))
print(records)`}</CodeBlock>
        <p>
          For a file holding <Code>name,mark</Code>, <Code>Asha,72</Code> and <Code>Ravi,64</Code>, this prints{" "}
          <Code>[(&apos;Asha&apos;, 72), (&apos;Ravi&apos;, 64)]</Code>. From there the work is work you know:{" "}
          <Code>sum([m for name, m in records]) / len(records)</Code> is the mean mark.
        </p>
      </Example>
      <Gap>
        <p>
          split keeps everything between the commas, spaces too: <Code>&quot;Asha, 72&quot;.split(&quot;,&quot;)</Code>{" "}
          gives <Code>[&apos;Asha&apos;, &apos; 72&apos;]</Code>. <Code>int</Code> ignores the space, but a name would
          keep it, so strip text fields. And split cuts at every comma, so a field that holds a comma itself, such as an
          address, would be cut in two. Real CSV files put such fields in quotes, and Python&rsquo;s <Code>csv</Code>{" "}
          module reads them; a plain split is for files whose fields hold no commas.
        </p>
      </Gap>
      <Slot id="pa-split" />
      <Check>
        <p>
          What does <Code>&quot; Meera ,88\n&quot;.strip().split(&quot;,&quot;)</Code> give, and what is{" "}
          <Code>int</Code> of its second field?
        </p>
        <Answer>
          <p>
            <Code>[&apos;Meera &apos;, &apos;88&apos;]</Code>, and 88. strip takes the space and the newline off the
            ends of the whole line only, so the space after the name stays inside the first field.
          </p>
        </Answer>
      </Check>
      <Slot id="pa-records" />

      <h2 className="text-h4">Bad lines</h2>
      <Principle name="A bad line raises ValueError">
        <p>
          A line with too few fields or too many cannot be unpacked into <Code>name, mark</Code>, and Python raises
          ValueError: not enough values to unpack, or too many. A field that is not a whole number makes{" "}
          <Code>int</Code> raise ValueError too, and a blank line splits into one empty field. So one{" "}
          <Code>except ValueError</Code> catches every kind of bad line.
        </p>
      </Principle>
      <Principle name="Count, number, carry on">
        <p>
          Catch the error for each line inside the loop, so one bad line does not stop the rest. Count the bad lines, or
          keep their line numbers to report. <Code>enumerate(rows, 1)</Code> numbers the lines from 1, as an editor
          does, so the header is line 1.
        </p>
      </Principle>
      <Interactive name="Read a file line by line">
        <p className="text-body text-ink-secondary">
          Choose a file and read it a line at a time. Each line is split into its fields, then kept as a record, or
          counted as bad with the error it raised.
        </p>
        <LineParser />
      </Interactive>
      <Slot id="pa-bad" />
      <Gap>
        <p>
          Catch only what a bad line raises. With <Code>except ValueError</Code>, a mistake of your own, such as a
          misspelt name, still stops the program where you can see it; <Code>except Exception</Code> would count it as
          one more bad line and hide it.
        </p>
      </Gap>
      <TryIt id="pa-try-csv">
        <p>
          Run it. Wednesday&rsquo;s high is missing, so <Code>float(&quot;&quot;)</Code> raises and line 4 is reported.
          Then add a line with three fields, and see it reported too.
        </p>
      </TryIt>
      <Check>
        <p>
          A file holds the lines <Code>x,y</Code>, <Code>1,2</Code>, <Code>3</Code>, <Code>4,5,6</Code> and{" "}
          <Code>7,8</Code>. Read as above, skipping the header, how many records are kept and how many lines are bad,
          and what are the bad lines&rsquo; numbers?
        </p>
        <Answer>
          <p>
            Two records, from <Code>1,2</Code> and <Code>7,8</Code>, and two bad lines, numbers 3 and 4: one field is
            too few and three are too many.
          </p>
        </Answer>
      </Check>
      <Slot id="pa-report" />

      <h2 className="text-h4">Write it</h2>
      <Slot id="pa-write" />

      <Next>
        <p>
          <strong className="font-medium">JSON.</strong> Next in Python, saving whole lists and dictionaries to a file
          and reading them back exactly, with the json module, and logs with one record a line.
        </p>
        <p>
          <strong className="font-medium">Sine, cosine and tangent.</strong> Next in maths, the ratios of the sides of a
          right-angled triangle, which turn an angle into a length.
        </p>
        <p>
          <strong className="font-medium">Loading a dataset.</strong> pandas&rsquo; <Code>read_csv</Code> loads a CSV of
          a million rows into a table in one line, with each column&rsquo;s type and its missing values worked out.
          Underneath it does what you did here: split each line into fields, convert them, and decide what to do with
          the lines that are wrong.
        </p>
      </Next>
    </>
  );
}

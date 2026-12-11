import { Answer, Check, Definition, Example, Gap, Interactive, Next, Principle } from "@/components/lesson/blocks";
import { NextLesson } from "@/components/lesson/next-lesson";
import { Code, CodeBlock } from "@/components/lesson/code-block";
import { TryIt } from "@/components/lesson/code-question";
import { Slot } from "@/components/lesson/slot";
import { LineParser } from "@/components/viz/lazy";

/** Files and errors, lesson 4: reading records from a file, dealing with bad lines, and the csv module. */
export default function Body() {
  return (
    <>
      <p>
        Data seldom arrives as a Python list. It arrives as text: a line for each record, with commas between its
        fields. The format is called CSV, for comma-separated values, and a class&rsquo;s marks, a city&rsquo;s daily
        temperatures and a model&rsquo;s results all come in it. Reading such a file means taking each line apart, and
        some lines will be wrong. Some fields will hold commas of their own, and Python&rsquo;s csv module is made for
        those.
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
          module, at the end of this lesson, reads them; a plain split is for files whose fields hold no commas.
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

      <h2 className="text-h4">Fields with commas: the csv module</h2>
      <p>
        A shop&rsquo;s address, <Code>Shop 4, MG Road</Code>, holds a comma. A file that keeps it in one field writes it
        in double quotes, <Code>Asha,&quot;Shop 4, MG Road&quot;,72</Code>, and split, which knows nothing of quotes,
        cuts it into four fields. The <Code>csv</Code> module, part of Python, reads and writes such files by the rules
        of the format.
      </p>
      <Definition term="csv.reader">
        <p>
          After <Code>import csv</Code>, <Code>csv.reader(lines)</Code> takes a file opened for reading, or any list of
          lines, and gives each line as a list of its fields, all strings. A field in double quotes may hold commas, and
          the quotes are not part of it; a quote inside such a field is written twice, <Code>&quot;&quot;</Code>, and
          read as one. A blank line gives an empty list.
        </p>
      </Definition>
      <Example name="One line, read two ways">
        <CodeBlock>{`import csv

line = 'Asha,"Shop 4, MG Road",72'
print(line.split(","))
print(next(csv.reader([line])))`}</CodeBlock>
        <p>
          The first print gives four fields,{" "}
          <Code>[&apos;Asha&apos;, &apos;&quot;Shop 4&apos;, &apos; MG Road&quot;&apos;, &apos;72&apos;]</Code>, quotes
          and all. The second gives the three the file meant,{" "}
          <Code>[&apos;Asha&apos;, &apos;Shop 4, MG Road&apos;, &apos;72&apos;]</Code>. <Code>next</Code> takes the
          first row the reader gives; a loop, <Code>for row in csv.reader(f):</Code>, takes them all. The 72 is still
          text, to be converted as before.
        </p>
      </Example>
      <Slot id="cv-read" />
      <Definition term="csv.DictReader">
        <p>
          <Code>csv.DictReader(f)</Code> reads the first line as the header and gives every other line as a dictionary
          from the header&rsquo;s names to that line&rsquo;s fields, so a field is found by its name,{" "}
          <Code>row[&quot;mark&quot;]</Code>, not its place. The header is never a record, so nothing needs skipping.
        </p>
      </Definition>
      <Gap>
        <p>
          DictReader does not raise for a short line. A field the line lacks is <Code>None</Code> in its dictionary, so
          the error comes later, when <Code>int(row[&quot;mark&quot;])</Code> meets None and raises TypeError, not
          ValueError. Check for None, or catch both, when lines may be short.
        </p>
      </Gap>
      <Slot id="cv-dict" />
      <Definition term="csv.writer">
        <p>
          <Code>csv.writer(f)</Code>, for a file opened for writing, has <Code>writerow(fields)</Code>, which writes one
          line from a list. Each field is written as <Code>str</Code> writes it, and a field that holds a comma or a
          quote is put in quotes, its quotes doubled, so that a reader gets back exactly what was written.
        </p>
      </Definition>
      <Principle name='Open CSV files with newline=""'>
        <p>
          The csv module ends each line it writes with <Code>\r\n</Code>, as the format asks, and handles line endings
          itself when it reads, since a quoted field may even hold a line break. So open a CSV file with{" "}
          <Code>newline=&quot;&quot;</Code>, as in{" "}
          <Code>open(&quot;out.csv&quot;, &quot;w&quot;, newline=&quot;&quot;)</Code>, which tells Python to leave the
          line endings to it.
        </p>
      </Principle>
      <Example name="Written, and read back the same">
        <CodeBlock>{`import csv

path = "shops.csv"
with open(path, "w", newline="") as f:
    w = csv.writer(f)
    w.writerow(["name", "address"])
    w.writerow(["Asha", "Shop 4, MG Road"])

with open(path, newline="") as f:
    for shop in csv.DictReader(f):
        print(shop["address"])`}</CodeBlock>
        <p>
          The file holds <Code>Asha,&quot;Shop 4, MG Road&quot;</Code> under its header, and the program prints{" "}
          <Code>Shop 4, MG Road</Code>: the quotes went in for the comma and came out again.
        </p>
      </Example>
      <Slot id="cv-write" />
      <Check>
        <p>
          How many fields does <Code>csv.reader</Code> find in the line{" "}
          <Code>&quot;Hello, world&quot;,&quot;&quot;,3</Code>, and what are they?
        </p>
        <Answer>
          <p>
            Three: <Code>Hello, world</Code>, an empty string, and <Code>3</Code>. The first pair of quotes holds a
            comma, and the second pair holds nothing at all, so that field is empty.
          </p>
        </Answer>
      </Check>

      <h2 className="text-h4">Write it</h2>
      <Slot id="pa-write" />

      <Next>
        <NextLesson id="py-json">
          Saving whole lists and dictionaries to a file and reading them back exactly, with the json module, and logs
          with one record a line.
        </NextLesson>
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

import { Answer, Check, Definition, Example, Gap, Interactive, Next, Principle } from "@/components/lesson/blocks";
import { NextLesson } from "@/components/lesson/next-lesson";
import { Code, CodeBlock } from "@/components/lesson/code-block";
import { TryIt } from "@/components/lesson/code-question";
import { Slot } from "@/components/lesson/slot";
import { JsonMirror } from "@/components/viz/lazy";

/** Files and errors, lesson 5: saving data as JSON, and logs of one JSON record a line. */
export default function Body() {
  return (
    <>
      <p>
        A CSV line holds only text: even <Code>csv.DictReader</Code> gives every field as a string, to be converted by
        hand, and a table has no room for a list inside a field. The settings of a training run, a list of lists of
        results, a dictionary of counts: these are easier to save whole and get back as they were. JSON, JavaScript
        Object Notation, is a text format for exactly such data, read by nearly every language, and Python&rsquo;s{" "}
        <Code>json</Code> module writes and reads it.
      </p>

      <h2 className="text-h4">Writing and reading JSON</h2>
      <Definition term="dumps and loads">
        <p>
          <Code>json.dumps(value)</Code> gives the JSON text for a value, as a string, and <Code>json.loads(text)</Code>{" "}
          turns JSON text back into a value. JSON writes strings in double quotes, numbers as they are,{" "}
          <Code>true</Code>, <Code>false</Code> and <Code>null</Code> for True, False and None, lists as arrays in
          square brackets, and dictionaries as objects in curly brackets.
        </p>
      </Definition>
      <Example name="The settings of a run">
        <CodeBlock>{`import json

run = {"lr": 0.001, "layers": [64, 64], "done": False, "note": None}
text = json.dumps(run)
print(text)
print(json.loads(text) == run)`}</CodeBlock>
        <p>
          This prints <Code>{`{"lr": 0.001, "layers": [64, 64], "done": false, "note": null}`}</Code>, then{" "}
          <Code>True</Code>: the text reads back as the same dictionary.
        </p>
      </Example>
      <Principle name="Files: dump and load">
        <p>
          <Code>json.dump(value, f)</Code>, without the s, writes the JSON text to an open file, and{" "}
          <Code>json.load(f)</Code> reads a file of JSON back into a value. <Code>indent=2</Code> lays the text out an
          item a line, indented, for people to read.
        </p>
        <CodeBlock>{`with open("run.json", "w") as f:
    json.dump(run, f, indent=2)
with open("run.json") as f:
    same = json.load(f)`}</CodeBlock>
      </Principle>
      <Gap>
        <p>
          JSON has no tuples, so a tuple is written as an array and comes back as a list. Its keys are always strings,
          so a dictionary with the key <Code>1</Code> comes back with the key <Code>&quot;1&quot;</Code>. A value JSON
          has no form for, such as a set, makes <Code>json.dumps</Code> raise TypeError. And text that is not good JSON,
          such as a string in single quotes, makes <Code>json.loads</Code> raise <Code>json.JSONDecodeError</Code>,
          which is a kind of ValueError.
        </p>
      </Gap>
      <Interactive name="Through JSON and back">
        <p className="text-body text-ink-secondary">
          Choose a value and see the JSON text it becomes, and what comes back when that text is read. Some values come
          back as they went, and some come back changed.
        </p>
        <JsonMirror />
      </Interactive>
      <Slot id="js-dumps" />
      <Check>
        <p>
          Which of these come back from <Code>json.loads(json.dumps(value))</Code> equal to the value that went in:{" "}
          <Code>{`[1, 2.5, "a"]`}</Code>, <Code>(1, 2)</Code>, <Code>{`{"n": None}`}</Code> and{" "}
          <Code>{`{3: "c"}`}</Code>?
        </p>
        <Answer>
          <p>
            The list and <Code>{`{"n": None}`}</Code>: numbers, strings and None go and come back as they were. The
            tuple comes back as the list <Code>[1, 2]</Code>, and the key 3 comes back as the string{" "}
            <Code>&quot;3&quot;</Code>, so neither is equal to what went in.
          </p>
        </Answer>
      </Check>
      <Slot id="js-changes" />

      <h2 className="text-h4">Logs with one record a line</h2>
      <Definition term="JSON lines">
        <p>
          A log that grows as a program runs keeps one JSON record a line, a format called JSON lines. Each step appends{" "}
          <Code>json.dumps(record) + &quot;\n&quot;</Code> to the file; reading it back, each line is a whole record for{" "}
          <Code>json.loads</Code>. A run that stops part way leaves every line it finished.
        </p>
      </Definition>
      <Example name="The best step of a run">
        <CodeBlock>{`import json

with open("log.jsonl", "w") as f:
    for step, loss in [(1, 2.5), (2, 1.9), (3, 1.4)]:
        f.write(json.dumps({"step": step, "loss": loss}) + "\\n")

best = None
with open("log.jsonl") as f:
    for line in f:
        record = json.loads(line)
        if best is None or record["loss"] < best["loss"]:
            best = record
print(best)`}</CodeBlock>
        <p>
          Each line reads back as its own dictionary, and the loop keeps the one with the lowest loss. This prints{" "}
          <Code>{`{'step': 3, 'loss': 1.4}`}</Code>.
        </p>
      </Example>
      <Principle name="A broken line is a bad line">
        <p>
          The last line of a log from a run that was stopped may be cut short. <Code>json.loads</Code> raises
          JSONDecodeError for it, a ValueError, so catch it as you would a bad line of a CSV file, and keep the records
          that read.
        </p>
      </Principle>
      <Slot id="jl-log" />
      <TryIt id="js-try-log">
        <p>
          Run it. The last line was cut off part way, and it alone is reported as broken. Then write the log without the{" "}
          <Code>&quot;\n&quot;</Code>, and see every record run together on one line.
        </p>
      </TryIt>
      <Check>
        <p>
          A log holds three lines: <Code>{`{"step": 1, "loss": 2.0}`}</Code>, <Code>{`{"step": 2, "loss": 1.5}`}</Code>{" "}
          and <Code>{`{"step": 3, "lo`}</Code>. Reading it as above with the broken line caught, how many records are
          read, and what is the lowest loss?
        </p>
        <Answer>
          <p>
            Two records, as the third line is cut short and raises JSONDecodeError. The lowest loss is 1.5, at step 2.
          </p>
        </Answer>
      </Check>
      <Slot id="jl-read" />

      <h2 className="text-h4">Write it</h2>
      <Slot id="js-write" />

      <Next>
        <NextLesson id="geo-angles">
          The maths module on geometry starts here: the angles where lines meet, and why the angles of every triangle
          add up to 180 degrees.
        </NextLesson>
        <p>
          <strong className="font-medium">Tracing and debugging.</strong> After it, the next Python module finds out why
          a program does what it does: reading it step by step, printing what it holds, and narrowing a bug down.
        </p>
        <p>
          <strong className="font-medium">Configs and metrics.</strong> Training scripts save their settings as JSON,
          and many log their metrics as JSON lines, a record a step. This module&rsquo;s capstone reads such a log,
          broken lines and all.
        </p>
      </Next>
    </>
  );
}

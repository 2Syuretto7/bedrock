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
import { Code } from "@/components/lesson/code-block";
import { TryIt } from "@/components/lesson/code-question";
import { NextLesson } from "@/components/lesson/next-lesson";
import { Slot } from "@/components/lesson/slot";
import { Anomalies } from "@/components/viz/lazy";

/** Databases and SQL, lesson 6: Schema design. */
export default function Body() {
  return (
    <>
      <p>
        You could keep everything about your runs in one wide table, the owner&rsquo;s email beside every run. Every
        query would be shorter, with nothing to join. Then somebody&rsquo;s address changes.
      </p>

      <h2 className="text-h4">One fact, one place</h2>
      <Interactive name="One table or two">
        <p className="text-body text-ink-secondary">
          Make each of the changes to the wide table and read what became of the facts. Then do the same with two
          tables. Which three things go wrong in the first and cannot in the second?
        </p>
        <Anomalies />
      </Interactive>
      <Definition term="Determines">
        <p>
          One column determines another when any two rows with the same value in the first have the same value in the
          second. The pairs are a function. <Code>owner</Code> determines <Code>email</Code>, and <Code>id</Code>{" "}
          determines everything. <Code>model</Code> does not determine <Code>owner</Code>: two people train the small
          one.
        </p>
      </Definition>
      <Principle name="The key, the whole key and nothing but the key">
        <p>
          Every column that is not part of a key should depend on the key, on all of it, and on nothing else. In the
          wide table <Code>email</Code> depends on <Code>owner</Code>, which is no key. That is the fault, and it tells
          you where to cut: a table for each thing that determines something.
        </p>
      </Principle>
      <Table
        label="The first three normal forms"
        columns={["Form", "It asks", "Broken by"]}
        rows={[
          ["First", "one value in each cell", "tags holding 'nlp, vision'"],
          [
            "Second",
            "no column depends on part of the key",
            "key (run_id, test), and a column with the test's description",
          ],
          ["Third", "no column depends on one that is not a key", "owner beside the owner's email"],
        ]}
      />
      <Slot id="nf-spot" />

      <TryIt id="sd-try-split">
        <p>
          The split is a query: <Code>INSERT</Code> takes its rows from a <Code>SELECT</Code>, and <Code>DISTINCT</Code>{" "}
          writes each fact once. Joining puts back what was there. Now give Asha another address in run 3 and run it.
          The key refuses to hold both, so the contradiction shows itself at last.
        </p>
      </TryIt>
      <Principle name="Many to many is a table of pairs">
        <p>
          A model has many tags and a tag many models. Neither table can hold the other&rsquo;s key, since a cell holds
          one value. So a third holds the pairs, <Code>(model_id, tag_id)</Code>, and the pair is its key. Anything true
          of the pair, such as who added the tag, goes there.
        </p>
      </Principle>
      <Example name="When a copy is not a copy">
        <p>
          An order line keeps the price beside the item, though the item has a price of its own. That is right. The one
          is what the item costs today, and the other what this customer was charged in March. A <Code>balance</Code>{" "}
          kept beside the entries it sums is a true copy: a window function could work it out. Keep one only when you
          have measured that you need to, and decide who keeps it right.
        </p>
      </Example>
      <Slot id="nf-split" />

      <h2 className="text-h4">Rules nobody can break</h2>
      <Table
        label="Constraints"
        columns={["Constraint", "Refuses a row when"]}
        rows={[
          [<Code key="c">NOT NULL</Code>, "the value is missing"],
          [<Code key="c">UNIQUE (a, b)</Code>, "another row has the same pair"],
          [<Code key="c">PRIMARY KEY</Code>, "either of those is so for the key"],
          [<Code key="c">CHECK (condition)</Code>, "the condition is false"],
          [<Code key="c">REFERENCES people (id)</Code>, "there is no such person"],
        ]}
      />
      <TryIt id="sd-try-refuse">
        <p>
          The last row is refused, and the message names the rule. Put it right, then break each of the others in turn.
          The second run gave no status, so it got the <Code>DEFAULT</Code>. It gave no epochs either. Why was that let
          through?
        </p>
      </TryIt>
      <Gap>
        <p>
          <Code>CHECK</Code> refuses only what is false. With NULL in <Code>epochs</Code>, <Code>epochs &gt; 0</Code> is
          unknown, and the row goes in. <Code>UNIQUE</Code> is as lenient: NULL is not equal to NULL, so any number of
          rows may have it. If a value must be there, say <Code>NOT NULL</Code> as well.
        </p>
      </Gap>
      <Slot id="cn-refuse" />

      <Principle name="Why not check it in the program?">
        <p>
          Do, for the sake of a kind message. But two requests can both look, both see that the name is free, and both
          insert it: the race you know from threads, now between servers. The database decides one row at a time, for
          every program that will ever write to it, so the rule belongs there.
        </p>
      </Principle>
      <Table
        label="When the row pointed at is deleted"
        columns={["After REFERENCES", "The rows that point at it"]}
        rows={[
          ["nothing", "stop it: the DELETE is refused"],
          [<Code key="c">ON DELETE CASCADE</Code>, "are deleted with it"],
          [<Code key="c">ON DELETE SET NULL</Code>, "stay, and point at nothing"],
        ]}
      />
      <p>
        Scores mean nothing without their run, so they go with it. Runs mean a good deal without the person who started
        them, so there you would refuse, or set NULL. A cascade is quiet, and can go on from table to table. Choose it
        on purpose.
      </p>
      <Slot id="cn-choose" />

      <h2 className="text-h4">Changing rows</h2>
      <Definition term="UPDATE and DELETE">
        <p>
          <Code>UPDATE runs SET status = &apos;done&apos; WHERE id = 3</Code> sets columns in the rows for which the
          condition is true, and <Code>DELETE FROM runs WHERE id = 3</Code> removes them. What stands to the right of{" "}
          <Code>SET</Code> is read from the row as it was before. Add <Code>RETURNING id, status</Code> and the
          statement gives back the rows it touched.
        </p>
      </Definition>
      <Gap>
        <p>
          Leave out <Code>WHERE</Code> and every row is changed. Nothing asks whether you are sure. Write the statement
          as a <Code>SELECT</Code> first, look at the rows, and only then turn it into the change.
        </p>
      </Gap>
      <Slot id="ch-change" />

      <p>
        Often you do not know whether the row is there. Looking first and then choosing between <Code>INSERT</Code> and{" "}
        <Code>UPDATE</Code> is that race again. One statement does both.
      </p>
      <Definition term="Upsert">
        <p>
          <Code>INSERT ... ON CONFLICT (key) DO UPDATE SET ...</Code> puts the row in, and if a row with that key is
          there already, updates it instead. <Code>excluded</Code> is the row that could not go in.{" "}
          <Code>DO NOTHING</Code> leaves the old row as it is. The key must be one that a constraint keeps unique.
        </p>
      </Definition>
      <TryIt id="sd-try-upsert">
        <p>
          Asha is added to, Ravi is put in. Change the last <Code>SET</Code> to <Code>hours = excluded.hours</Code> and
          the new figure replaces the old one.
        </p>
      </TryIt>
      <Check>
        <p>
          A worker reports <Code>(&apos;Asha&apos;, 3)</Code>, hears nothing back and sends it again. The network lost
          the reply, not the request. Which of the two <Code>SET</Code>s leaves the right number of hours, and how would
          you make the other safe?
        </p>
        <Answer>
          <p>
            Replacing is idempotent: twice is the same as once. Adding counts the 3 hours twice. To add safely, give
            each report an id, keep the ids in a table where they are unique, insert with{" "}
            <Code>ON CONFLICT DO NOTHING</Code>, and add only when a row went in, or sum the reports instead of keeping
            a total.
          </p>
        </Answer>
      </Check>
      <Slot id="ch-upsert" />

      <Next>
        <NextLesson id="sql-indexes">
          Every row you insert into a table with a <Code>UNIQUE</Code> column has to be compared with all the rows
          already there. With ten million of them it still takes no time at all. Next you see how.
        </NextLesson>
        <p>
          <strong className="font-medium">Changes that belong together.</strong> A balance and the entry it comes from
          must both be written or neither. One statement does that by itself. Several need a transaction.
        </p>
      </Next>
    </>
  );
}

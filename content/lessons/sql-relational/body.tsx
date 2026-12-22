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
import { QuerySteps } from "@/components/viz/lazy";

/** Databases and SQL, lesson 1: Tables and queries. */
export default function Body() {
  return (
    <>
      <p>
        The server you wrote kept its orders in a dict, and lost them all when it stopped. A file would keep them, but
        then two processes write to it at once, and every question means reading it from the top. A database is a
        program whose whole job is this: it keeps facts safe, lets many use them together, and answers questions about
        them. You ask in SQL, a language from the 1970s that every one of them still speaks.
      </p>

      <h2 className="text-h4">Tables</h2>
      <Definition term="Table">
        <p>
          A name and a fixed list of <strong className="font-medium">columns</strong>, each with a name and a type. Each{" "}
          <strong className="font-medium">row</strong> is one fact, with one value in every column. The rows have no
          order of their own: a table is a collection, not a list.
        </p>
      </Definition>
      <p>
        Through this module we keep the records of a small lab that trains language models. Here are its training runs,
        and a first question about them. Press Run.
      </p>
      <TryIt id="sr-try-first">
        <p>
          <Code>CREATE TABLE</Code> makes the table, <Code>INSERT INTO</Code> fills it and <Code>SELECT</Code> asks.
          Each statement ends with a semicolon. Ask for Meera&rsquo;s runs instead, and then for the <Code>id</Code> as
          well.
        </p>
      </TryIt>
      <p>
        The editor runs SQLite, a database small enough to live inside another program, as it does in your phone and
        your browser. It makes a new, empty database for each run, which is why the script starts by making its table. A
        big service would use Postgres or something like it. Nearly all the SQL here is the same in both, and the lesson
        says so where it is not.
      </p>
      <Table
        label="Types you will use"
        columns={["Type", "Holds", "Note"]}
        rows={[
          [<Code key="t">INTEGER</Code>, "whole numbers", "7 / 2 is 3, as both are whole"],
          [<Code key="t">REAL</Code>, "floats", "Postgres also has NUMERIC, exact decimals, for money"],
          [<Code key="t">TEXT</Code>, "text of any length", "in single quotes; write ' as '' inside them"],
          [<Code key="t">BOOLEAN</Code>, "true or false", "SQLite shows them as 1 and 0"],
          [<Code key="t">TIMESTAMP</Code>, "a date and time", "SQLite has none, and keeps text such as '2026-12-22'"],
        ]}
      />
      <Gap>
        <p>
          Quotes are not a matter of taste. <Code>&apos;Ravi&apos;</Code> is a piece of text, and{" "}
          <Code>&quot;Ravi&quot;</Code> is the column called Ravi, so <Code>WHERE owner = &quot;Ravi&quot;</Code> fails
          with <Code>no such column: Ravi</Code>. Keywords can be in any case. Text is compared as it is, so{" "}
          <Code>&apos;ravi&apos;</Code> is not <Code>&apos;Ravi&apos;</Code>.
        </p>
      </Gap>
      <Slot id="tb-tables" />

      <h2 className="text-h4">Keys say which row</h2>
      <p>Two runs may have the same model, owner and loss, and still be two runs. Something has to tell them apart.</p>
      <Definition term="Primary key">
        <p>
          A column, or several together, whose value names one row. No two rows share it, and it is never missing. The
          database checks every new row, and refuses one whose key is taken.
        </p>
      </Definition>
      <Principle name="Make an id up">
        <p>
          A name or an email looks like a key until two people share a name, or someone changes their address, and every
          record that pointed at the old one is lost. Give each row a number that means nothing. It never needs to
          change, because it never said anything.
        </p>
      </Principle>
      <Definition term="Foreign key">
        <p>
          A column that holds the key of a row in another table: <Code>owner_id INTEGER REFERENCES people (id)</Code>.
          It says whose run this is. The database refuses an <Code>owner_id</Code> that is nobody&rsquo;s, so nothing
          ever points at a row that is not there.
        </p>
      </Definition>
      <TryIt id="sr-try-keys">
        <p>
          The last statement is refused, and the runs before it stay. Give run 3 to Ravi and it goes in. Then give it
          the id 2 and read the new complaint.
        </p>
      </TryIt>
      <Example name="Which side holds the key?">
        <p>
          One person has many runs, and each run has one owner, so the key goes on the run: <Code>runs.owner_id</Code>.
          A person could not hold a list of runs, as a cell holds one value. When both sides have many, as when a run
          uses many datasets and a dataset serves many runs, neither can hold the other&rsquo;s key. A third table does,
          with a row for each pair:
        </p>
        <CodeBlock label="In SQL">{`CREATE TABLE run_datasets (
  run_id INTEGER REFERENCES runs (id),
  dataset_id INTEGER REFERENCES datasets (id),
  PRIMARY KEY (run_id, dataset_id)
);`}</CodeBlock>
        <p>
          Its primary key is the two columns together. Run 1 may appear many times and dataset 4 many times, but run 1
          with dataset 4 only once. This is the relation you met in discrete mathematics: a set of pairs.
        </p>
      </Example>
      <Slot id="ky-keys" />

      <h2 className="text-h4">Say what, not how</h2>
      <p>
        A Python program loops over rows, tests each and collects the ones it wants. A query only describes the result.
        How to find it is the database&rsquo;s affair, and two lessons near the end of this module are about what it
        does.
      </p>
      <Principle name="The order it is done in">
        <p>
          A query is written SELECT, FROM, WHERE, ORDER BY, LIMIT. It means: take the table (<Code>FROM</Code>), keep
          the rows whose condition is true (<Code>WHERE</Code>), work out the columns (<Code>SELECT</Code>), drop
          repeats if it says <Code>DISTINCT</Code>, sort (<Code>ORDER BY</Code>) and stop (<Code>LIMIT</Code>). So{" "}
          <Code>WHERE</Code> cannot use a name that <Code>SELECT</Code> gives a column with <Code>AS</Code>, which does
          not exist yet, and <Code>ORDER BY</Code> can. SQLite lets the first pass. Postgres does not.
        </p>
      </Principle>
      <p>
        The visual below does one query a step at a time. One run has not finished, so its loss is <Code>NULL</Code>.
        Keep an eye on it.
      </p>
      <Interactive name="A query, clause by clause">
        <p className="text-body text-ink-secondary">
          Try <Code>loss &lt; 2</Code> and then <Code>NOT loss &lt; 2</Code>. Between them you might expect all six
          runs. Which one is in neither?
        </p>
        <QuerySteps />
      </Interactive>
      <Table
        label="Conditions"
        columns={["Condition", "True when"]}
        rows={[
          [<Code key="c">model = &apos;base&apos;</Code>, "they are equal; <> is not equal"],
          [<Code key="c">loss BETWEEN 1.7 AND 1.9</Code>, "it is from 1.7 to 1.9, both ends included"],
          [<Code key="c">owner IN (&apos;Asha&apos;, &apos;Ravi&apos;)</Code>, "it is one of these"],
          [
            <Code key="c">model LIKE &apos;b%&apos;</Code>,
            "it begins with b; % stands for any text, _ for one character",
          ],
        ]}
      />
      <Gap>
        <p>
          <Code>AND</Code> binds tighter than <Code>OR</Code>, as in Python.{" "}
          <Code>owner = &apos;Asha&apos; OR owner = &apos;Ravi&apos; AND loss &lt; 2</Code> gives every run of
          Asha&rsquo;s, good or bad. Write the brackets, or use <Code>IN</Code>.
        </p>
      </Gap>
      <Slot id="se-where" />

      <Principle name="No ORDER BY, no order">
        <p>
          Without <Code>ORDER BY</Code> the rows come as the database happens to find them. Today that may be by id.
          After an update, or with a bigger table, it may not, and a program that relied on it breaks for no reason
          anyone can see. <Code>LIMIT 3</Code> without an order means any three.
        </p>
      </Principle>
      <p>
        Sort by several columns by listing them: <Code>ORDER BY model, loss DESC</Code> sorts by model and, within one
        model, from the highest loss down. <Code>DESC</Code> belongs to the column before it alone. End the list with
        the key and two rows can never tie, so the order is the same every time.
      </p>
      <Slot id="se-order" />

      <h2 className="text-h4">Nobody knows</h2>
      <Definition term="NULL">
        <p>
          The mark for a value that is missing: not known, not yet, or does not apply. It is not zero and not empty
          text. Run 4 has no loss because it is still running, which is a different thing from a loss of 0.
        </p>
      </Definition>
      <Principle name="A third truth value">
        <p>
          Is an unknown number equal to 2? Nobody can say, so SQL answers <Code>NULL</Code>, read here as unknown. Is
          one unknown number equal to another? Unknown again. Every comparison and every sum with a NULL in it gives
          NULL, and <Code>WHERE</Code> keeps a row only when its condition is{" "}
          <strong className="font-medium">true</strong>.
        </p>
      </Principle>
      <TryIt id="sr-try-null">
        <p>
          The first line has four answers, two of them NULL. Then <Code>loss = NULL</Code> finds nothing, for any table
          at all, and <Code>loss IS NULL</Code> finds the run.
        </p>
      </TryIt>
      <Table
        label="AND, OR and NOT with unknown"
        columns={["a", "b", "a AND b", "a OR b", "NOT b"]}
        rows={[
          ["true", "unknown", "unknown", "true", "unknown"],
          ["false", "unknown", "false", "unknown", "unknown"],
          ["unknown", "unknown", "unknown", "unknown", "unknown"],
        ]}
      />
      <p>
        There is nothing to learn by heart. Put true in place of the unknown, then false. If the answer is the same both
        times, that is the answer, and otherwise it is unknown.
      </p>
      <Slot id="nl-unknown" />

      <p>
        <Code>COALESCE(loss, 0)</Code> gives the first of its values that is not NULL, so it fills the gap where you do
        have something to say. <Code>a IS DISTINCT FROM b</Code> is a comparison that treats NULL as a plain value and
        is always true or false. Sorting has to put the NULLs somewhere: going up, Postgres puts them last and SQLite
        first, so say <Code>NULLS LAST</Code> when it matters.
      </p>
      <Gap>
        <p>
          <Code>owner_id NOT IN (1, 2, NULL)</Code> is never true. It means not 1, and not 2, and not equal to something
          unknown, and that last part is never better than unknown. One NULL in the list and the query quietly gives
          nothing.
        </p>
      </Gap>
      <Check>
        <p>
          A colleague wants every run that is not a clear success, and writes <Code>WHERE NOT (loss &lt; 2)</Code>. The
          run still in progress is missing from the list. Why, and what would you write?
        </p>
        <Answer>
          <p>
            Its loss is NULL, so <Code>loss &lt; 2</Code> is unknown and so is its opposite, and unknown rows go. Say
            what should happen to them: <Code>WHERE loss &gt;= 2 OR loss IS NULL</Code>.
          </p>
        </Answer>
      </Check>
      <Slot id="nl-care" />

      <Next>
        <NextLesson id="sql-joins">
          The owner of a run is now a number in one table and a name in another. A join puts them back together.
        </NextLesson>
        <p>
          <strong className="font-medium">Finding rows fast.</strong> To answer{" "}
          <Code>WHERE owner = &apos;Ravi&apos;</Code> the database may read the whole table. The lesson on indexes
          builds the tree that lets it read three pages instead of ten thousand.
        </p>
      </Next>
    </>
  );
}

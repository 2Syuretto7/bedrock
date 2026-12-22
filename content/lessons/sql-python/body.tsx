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
import { Injection, RoundTrips } from "@/components/viz/lazy";

/** Databases and SQL, lesson 10: SQL from Python. */
export default function Body() {
  return (
    <>
      <p>
        A form asks for a name and a code. A program puts what was typed into a query and sends it. One evening somebody
        types <Code>Asha&rsquo; --</Code> as the name and nothing as the code, and is let in as Asha. The database did
        exactly what it was asked. The question is who was asking.
      </p>

      <h2 className="text-h4">Ask from a program</h2>
      <Definition term="Driver">
        <p>
          The library through which a program speaks to a database: <Code>sqlite3</Code>, which comes with Python, or{" "}
          <Code>psycopg</Code> for Postgres. It opens a <strong className="font-medium">connection</strong>, sends SQL
          over it, and gives rows back as tuples.
        </p>
      </Definition>
      <Table
        label="What a connection does"
        columns={["Call", "Gives"]}
        rows={[
          [<Code key="c">db.execute(sql, values)</Code>, "a cursor, from which the rows are read"],
          [<Code key="c">cursor.fetchone()</Code>, "the next row, or None when there is none"],
          [<Code key="c">cursor.fetchall()</Code>, "a list of all that are left, perhaps empty"],
          [<Code key="c">db.executemany(sql, rows)</Code>, "nothing to read: it runs once for each row of values"],
          [<Code key="c">with db:</Code>, "COMMIT if the block ends, ROLLBACK if it raises"],
        ]}
      />
      <TryIt id="sy-try-driver">
        <p>
          Asha is already there, so the second block raises, and Meera goes with it. Look for a name that nobody has and
          print <Code>row</Code>. Then take the comma out of <Code>(name,)</Code> and read the error: brackets alone
          make no tuple, so the driver counts the letters of the text as values.
        </p>
      </TryIt>
      <Gap>
        <p>
          <Code>with db:</Code> ends the transaction and leaves the connection open. Python&rsquo;s <Code>sqlite3</Code>{" "}
          begins one for you before an <Code>INSERT</Code>, <Code>UPDATE</Code> or <Code>DELETE</Code>, but not before a{" "}
          <Code>CREATE</Code> or an <Code>ALTER</Code>. For those, send <Code>BEGIN</Code> yourself.
        </p>
      </Gap>
      <Slot id="dr-use" />

      <h2 className="text-h4">Values go apart from the SQL</h2>
      <Definition term="Parameter">
        <p>
          A place in the query for a value, written <Code>?</Code> in <Code>sqlite3</Code> and <Code>%s</Code> in{" "}
          <Code>psycopg</Code>, with no quotes around it. The values are handed over beside the SQL, in a tuple. The
          database reads the query first and puts them in afterwards, so whatever a value holds, it is only a value.
        </p>
      </Definition>
      <Interactive name="What is sent">
        <p className="text-body text-ink-secondary">
          The code typed is always wrong, so nobody should get in. Try each name with the query glued together, and then
          with parameters. Which of them is an attack, and which is only a surname?
        </p>
        <Injection />
      </Interactive>
      <Principle name="Never glue a value into SQL">
        <p>
          Text that was meant as a value and is read as SQL is called{" "}
          <strong className="font-medium">SQL injection</strong>. It has emptied and copied more databases than any
          clever trick. Doubling the quotes yourself is no cure, for you will forget once. Not with an f-string, not
          with <Code>+</Code>, not even when you are sure of the value.
        </p>
      </Principle>
      <Example name="What cannot be a parameter">
        <p>
          The name of a table or a column is part of the query itself, and so are <Code>DESC</Code> and the like. With{" "}
          <Code>ORDER BY ?</Code> and the value <Code>name</Code>, every row is sorted by the same text, which is no
          sorting at all. When a user may choose a column, look the choice up in a list of your own and refuse whatever
          is not in it. A list of values needs a mark for each:
        </p>
        <CodeBlock label="In Python">{`wanted = [3, 5, 8]
marks = ", ".join("?" for _ in wanted)      # ?, ?, ?
db.execute(f"SELECT id FROM jobs WHERE id IN ({marks})", wanted)`}</CodeBlock>
        <p>The f-string adds only question marks, which you wrote. What came from outside still goes beside it.</p>
      </Example>
      <Slot id="dr-glue" />

      <h2 className="text-h4">The way there and back</h2>
      <p>
        SQLite runs inside your program. Most databases are servers, and every query is a message sent and an answer
        waited for: a <strong className="font-medium">round trip</strong>. In one building it takes half a millisecond.
        That is little, until a loop makes a thousand of them.
      </p>
      <TryIt id="sy-try-trips">
        <p>
          Five runs, and six queries: one for the list, and one more for each row&rsquo;s owner. Add a sixth run, and
          count again. How many would a page of 200 send, and how many with the join?
        </p>
      </TryIt>
      <Definition term="N + 1 queries">
        <p>
          One query for a list of <Code>N</Code> things and one for each of them. It is a nested loop with an index, and
          a good one, only that every step of it crosses the network. No single query is slow, so none stands out in a
          list of slow ones.
        </p>
      </Definition>
      <Interactive name="Three ways to ask">
        <p className="text-body text-ink-secondary">
          The same rows are found each time. Move the database further away, and see which of the three can bear it.
        </p>
        <RoundTrips />
      </Interactive>
      <Table
        label="Fewer trips"
        columns={["You have", "Send"]}
        rows={[
          ["a list and what belongs to it", "one join"],
          ["ids from elsewhere", "one query with IN, a few hundred ids at a time"],
          ["many rows to write", "one INSERT with many rows, or COPY in Postgres"],
          ["the same question again and again", "nothing: keep the answer in a cache, if it may be a little old"],
        ]}
      />
      <Slot id="rt-count" />

      <Definition term="Connection pool">
        <p>
          To open a connection takes several round trips and a password check, and Postgres starts a process for it. So
          a program opens some, say ten, and lends them out. Whoever asks when all are lent waits until one comes back,
          as at a semaphore of ten.
        </p>
      </Definition>
      <Principle name="Give it back soon">
        <p>
          Ten connections, each held for 20 ms, serve 10 &divide; 0.02 = 500 transactions a second. Hold each for 200 ms
          and it is 50, with a database that has nothing to do. So fetch what you need from other services first, and
          only then begin. When too many wait, refuse some at the door with a 429 or a 503. A larger pool only moves the
          queue into the database.
        </p>
      </Principle>
      <Slot id="rt-pool" />

      <h2 className="text-h4">Change the tables under a running program</h2>
      <Definition term="Migration">
        <p>
          A numbered script that changes the tables, kept with the code. A table in the database itself records which
          have run there. On every start or release those that have not are run, in order, each in one transaction with
          its record. So the laptop, the test database and the real one all come to the same tables by the same steps.
        </p>
      </Definition>
      <TryIt id="sy-try-migrate">
        <p>
          The second call finds nothing to do. Add a fourth that puts an index on <Code>status</Code>. Then put{" "}
          <Code>1 / 0</Code> between the change and its record, as if the power had failed there, and call it twice.
          What does the second call try to do? That is why the two belong in one transaction.
        </p>
      </TryIt>
      <Principle name="One that has run is never edited">
        <p>
          Databases that ran it will not run it again, and new ones would run the new text, and from then on they
          differ. A mistake is put right by another migration after it.
        </p>
      </Principle>
      <Slot id="mg-order" />

      <p>
        A release is not one moment. For a minute, or a day, old and new copies of your program run side by side on the
        same tables. Rename a column, and every old copy fails at once. The way round it is called{" "}
        <strong className="font-medium">expand, then contract</strong>.
      </p>
      <Table
        label="From one name column to two, without a pause"
        columns={["Step", "What", "Who still works"]}
        rows={[
          ["1", "add first_name and last_name, empty", "the old code, which never looks at them"],
          ["2", "release code that writes the old and the new", "both"],
          ["3", "fill in the old rows, some thousands at a time", "both"],
          ["4", "release code that reads only the new", "both, and you can still go back"],
          ["5", "drop the old column", "only the new code, so make sure the old is gone"],
        ]}
      />
      <Gap>
        <p>
          One <Code>UPDATE</Code> of ten million rows holds ten million row locks until it commits, and everybody who
          wants one of them waits. Go in batches, each its own transaction. An <Code>ALTER TABLE</Code> needs the whole
          table to itself, if only for a moment: it waits behind the longest query on it, and all later ones wait behind
          it. Set a short <Code>lock_timeout</Code> and try again.
        </p>
      </Gap>
      <Example name="A column that may not be empty">
        <p>
          <Code>ADD COLUMN lang TEXT NOT NULL</Code> is refused where there are rows, as it would leave them without a
          value. Give it a <Code>DEFAULT</Code>. Then old rows have it at once, and old code that does not know the
          column can still insert.
        </p>
      </Example>
      <Check>
        <p>
          <Code>jobs</Code> has the owner&rsquo;s name and city in every row. You want an <Code>owners</Code> table and
          only its key in <Code>jobs</Code>, on a site that never closes. Which migrations and releases, in which order?
        </p>
        <Answer>
          <p>
            Make <Code>owners</Code>, and add <Code>owner_id</Code> to <Code>jobs</Code>, which may be <Code>NULL</Code>{" "}
            for now. Release code that writes both. Fill <Code>owners</Code> from the distinct names, and then{" "}
            <Code>owner_id</Code>, in batches. Now it can be made <Code>NOT NULL</Code> and a foreign key. Release code
            that reads through the join. Last, when no old copy runs, drop the name and the city. That is a normal form
            reached under a running program.
          </p>
        </Answer>
      </Check>
      <Slot id="mg-change" />

      <Next>
        <NextLesson id="info-entropy">
          A row tells you something, and how much depends on what you expected. Say exactly what surprise is, and you
          have a measure of information, and the loss that language models are trained on.
        </NextLesson>
        <p>
          <strong className="font-medium">Pipelines and warehouses.</strong> Where a program asks for a few rows, an
          analyst asks for all of them. Tables made for that are kept by column, and are filled by jobs that may be run
          twice without counting twice.
        </p>
        <p>
          <strong className="font-medium">An API with a database.</strong> A server that checks its input, asks once,
          keeps its transactions short and changes its tables without a pause is the frame that most AI products stand
          in. The mini-capstone builds the database side of one.
        </p>
        <p>
          <strong className="font-medium">Models that write SQL.</strong> A query written by a model is text from
          outside, as a form&rsquo;s is. Give it a role that may only read, and a limit on time.
        </p>
      </Next>
    </>
  );
}

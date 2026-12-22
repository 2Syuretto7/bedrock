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
import { TwoSessions } from "@/components/viz/lazy";

/** Databases and SQL, lesson 9: Transactions. */
export default function Body() {
  return (
    <>
      <p>
        To move 300 rupees from Asha to Ravi takes two statements: take it from the one and give it to the other.
        Between them the server may lose power. Then the money has left and has not arrived. No constraint is broken and
        no error is shown. It is simply gone.
      </p>

      <h2 className="text-h4">All of it or none</h2>
      <Definition term="Transaction">
        <p>
          Statements between <Code>BEGIN</Code> and <Code>COMMIT</Code> that count as one. At <Code>COMMIT</Code> all
          their changes are made, and until then none are. <Code>ROLLBACK</Code> gives them up. So does a crash, a lost
          connection or a program that stops.
        </p>
      </Definition>
      <TryIt id="st-try-rollback">
        <p>
          Inside the transaction Asha has 200. After <Code>ROLLBACK</Code> it is as if nothing had been done. Make it{" "}
          <Code>COMMIT</Code> and run it again. Then take 600 in place of 300: which rule stops it, and what would you
          want to become of the rest?
        </p>
      </TryIt>
      <Table
        label="ACID, the four promises"
        columns={["Promise", "Means"]}
        rows={[
          ["Atomic", "all the changes or none of them"],
          ["Consistent", "no constraint is broken when it ends"],
          ["Isolated", "others never see it half done"],
          ["Durable", "once COMMIT has answered, a crash cannot undo it"],
        ]}
      />
      <Principle name="Written to a log first">
        <p>
          How can it be sure? Before <Code>COMMIT</Code> answers, the changes are added to the end of a log file, and
          the database waits until the disk has them. The table&rsquo;s own pages are written later. After a crash it
          reads the log, does again what was committed and leaves out what was not. One wait for the disk is most of
          what a small transaction costs, so a thousand rows in one transaction go in far faster than in a thousand.
        </p>
      </Principle>
      <Slot id="tx-atomic" />

      <Gap>
        <p>
          In Postgres, once a statement in a transaction has been refused, every one after it is refused too:{" "}
          <Code>current transaction is aborted, commands ignored until end of transaction block</Code>. Send{" "}
          <Code>ROLLBACK</Code>, and begin again. The error worth reading is the first.
        </p>
      </Gap>
      <Example name="When COMMIT does not answer">
        <p>
          The connection breaks while you wait. Was it committed? It may have been, and the answer lost on the way, or
          it may not. From here nobody can tell. So make it safe to send again: a key for the request in a{" "}
          <Code>UNIQUE</Code> column, written in the same transaction as the change.
        </p>
      </Example>
      <Slot id="tx-acid" />

      <h2 className="text-h4">What you see of the others</h2>
      <p>
        Hundreds of transactions run at once. To make them take turns would be right and very slow. So a database lets
        them overlap and promises something about it, and you choose how much.
      </p>
      <Principle name="Old versions are kept">
        <p>
          In Postgres an <Code>UPDATE</Code> writes a new version of the row and leaves the old one for those who may
          still need it. So a reader never waits for a writer, nor a writer for a reader. What is not committed is seen
          by nobody else, at any level.
        </p>
      </Principle>
      <Table
        label="Isolation levels in Postgres"
        columns={["Level", "You see", "Can still go wrong"]}
        rows={[
          ["Read committed, the default", "what was committed when each statement began", "two looks may differ"],
          ["Repeatable read", "one snapshot, from your first statement on", "write skew"],
          ["Serializable", "the same, and the result is as if they had taken turns", "nothing, but you must try again"],
        ]}
      />
      <Interactive name="Two sessions">
        <p className="text-body text-ink-secondary">
          Step through each story at each level, and watch what A and B are told. At which level is the last kite sold
          twice? At which is somebody still on call?
        </p>
        <TwoSessions />
      </Interactive>
      <Slot id="is-read" />

      <Definition term="Phantom, and write skew">
        <p>
          A row that was not there when you first looked, and is when you look again, is a{" "}
          <strong className="font-medium">phantom</strong>. A snapshot keeps them out.{" "}
          <strong className="font-medium">Write skew</strong> it does not keep out: two transactions read the same rows,
          each changes a different one, and each was right only as long as the other did nothing.
        </p>
      </Definition>
      <p>
        At the two higher levels a transaction may be refused with a{" "}
        <strong className="font-medium">serialization failure</strong>: <Code>could not serialize access</Code>. It is
        not a fault in your SQL. Roll back and run the whole transaction again from its first read, since what it had
        read is out of date. A few tries with a short wait between them will do, as with any request that may be tried
        again.
      </p>
      <Slot id="is-skew" />

      <h2 className="text-h4">Two want the same row</h2>
      <Definition term="Row lock">
        <p>
          A transaction that changes a row holds a lock on it until it commits or rolls back. Another that wants to
          change the same row waits. Reading does not wait, and neither do other rows.
        </p>
      </Definition>
      <p>
        That is not enough by itself. A program reads 10, takes one off and writes 9. Another did the same a moment
        before. Each write waited its turn, and an update is lost, because the 9 was worked out from a number that was
        no longer so. There are three ways out.
      </p>
      <Table
        label="Against lost updates"
        columns={["Way", "How", "Good when"]}
        rows={[
          ["One statement", <Code key="c">SET n = n - 1 WHERE n &gt; 0</Code>, "SQL can work it out"],
          ["Lock as you read", <Code key="c">SELECT ... FOR UPDATE</Code>, "the program must work it out, and soon"],
          [
            "Check as you write",
            <Code key="c">... WHERE version = 4</Code>,
            "a person takes minutes over it, or it seldom clashes",
          ],
        ]}
      />
      <TryIt id="st-try-version">
        <p>
          The second save changes no row, so <Code>RETURNING</Code> gives none, and the program knows to read the new
          text and ask again. Without the condition on the version, the first person&rsquo;s words would have been lost
          and nobody told.
        </p>
      </TryIt>
      <Slot id="lk-lost" />

      <Principle name="Lock in one order, and not for long">
        <p>
          A moves money from Asha to Ravi and B from Ravi to Asha. Each has locked one row and waits for the
          other&rsquo;s: a deadlock. Postgres looks for the circle after a second, refuses one of them with{" "}
          <Code>deadlock detected</Code>, and the other goes on. Change the rows in the order of their key, whichever
          way the money goes, and there is no circle. And never call another service in the middle of a transaction, for
          everyone behind you waits for its answer too.
        </p>
      </Principle>
      <Example name="A queue in a table">
        <p>
          Ten workers want the next job each. With a plain <Code>FOR UPDATE</Code> nine would wait for the one who has
          the first. <Code>SKIP LOCKED</Code> passes over rows that others hold, so each gets a job of its own, and if a
          worker dies its lock goes with it.
        </p>
        <CodeBlock label="In Postgres">{`SELECT id FROM jobs
WHERE done_at IS NULL
ORDER BY id
LIMIT 1
FOR UPDATE SKIP LOCKED;`}</CodeBlock>
      </Example>
      <Check>
        <p>
          Seats in a hall: a program counts the bookings, sees 99 of 100 and inserts one. Two do so at once, and there
          are 101. No row was changed by both, so no lock made either wait. Name two ways to stop it.
        </p>
        <Answer>
          <p>
            It is write skew, so <Code>SERIALIZABLE</Code> refuses one of them. Or give them a row to fight over: keep
            one row for the hall, and take it with <Code>FOR UPDATE</Code> before you count, or keep the seats left in
            it with a <Code>CHECK</Code> and take one off. Or make a row for each seat, and let <Code>UNIQUE</Code>{" "}
            refuse the second to claim it.
          </p>
        </Answer>
      </Check>
      <Slot id="lk-wait" />

      <Next>
        <NextLesson id="sql-python">
          You have written SQL by hand. A program writes it, sends it over a network and may be told to try again. Next
          you do that from Python, without opening a door to whoever types into your form.
        </NextLesson>
        <p>
          <strong className="font-medium">Many machines.</strong> When the rows are on two servers, one of them may
          commit and the other fail. Making that all or nothing takes agreement between machines, which is a subject of
          its own.
        </p>
      </Next>
    </>
  );
}

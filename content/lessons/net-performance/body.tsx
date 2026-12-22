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
import { RetryWaves, TokenBucket } from "@/components/viz/lazy";

/** Networking and web APIs, lesson 9: latency and limits. */
export default function Body() {
  return (
    <>
      <p>
        Everything in this module works for one user on a quiet afternoon. This lesson is about the evening on which
        everyone comes at once: what slow means, where the time goes, and how the two sides of an API behave so that a
        bad minute stays a minute.
      </p>

      <h2 className="text-h4">How long, and how many</h2>
      <Definition term="Latency and throughput">
        <p>
          <strong className="font-medium">Latency</strong> is how long one request takes.{" "}
          <strong className="font-medium">Throughput</strong> is how many are finished in a second. Handling requests in
          batches, as a GPU does, raises the second and usually the first as well.
        </p>
      </Definition>
      <Principle name="How many are in progress">
        <p>
          Requests in progress, on average, are the rate times the latency. A server that gets 200 requests a second and
          takes 0.05 seconds over each has 10 in hand at any moment. If the latency goes up to 2 seconds, it has 400,
          each holding a connection and some memory, with not one user more.
        </p>
      </Principle>
      <Principle name="Say percentiles, not a mean">
        <p>
          Most replies are quick and a few are very slow, so a mean describes nobody. The{" "}
          <strong className="font-medium">p50</strong> is the latency that half the requests beat, and the{" "}
          <strong className="font-medium">p99</strong> the one that 99 in a hundred beat. Percentiles of two servers
          cannot be averaged either: put the requests together and take the percentile of all.
        </p>
      </Principle>
      <TryIt id="nf-try-tail">
        <p>
          One reply in a hundred is slow. A page made of one part hardly notices, but a page that waits for a hundred
          parts meets a slow one 63 times in a hundred, since 1 − 0.99<sup>100</sup> = 0.63. The rare case has become
          the usual one.
        </p>
      </TryIt>
      <Slot id="la-tail" />

      <Principle name="What bandwidth cannot buy">
        <p>
          Light in glass takes about 5 ms for 1,000 km, so Mumbai to Virginia and back is some 200 ms, on any
          connection. A small reply is all round trips and hardly any bytes. So make fewer trips: keep connections open,
          ask for several things at once, and put the answer nearer to the reader.
        </p>
      </Principle>
      <Principle name="A queue near its limit">
        <p>
          Requests do not come evenly. A server that is busy half the time makes a request wait about as long as the
          work itself takes; at 90 per cent it waits nine times that, and at 99 per cent ninety-nine times. A machine
          with nothing to spare is slow, and the last few per cent of use are the dearest.
        </p>
      </Principle>
      <Slot id="la-load" />

      <h2 className="text-h4">Answering from a copy</h2>
      <Definition term="Cache">
        <p>
          A place that keeps replies and gives them out again: the browser&rsquo;s own, a shared one near the reader, or
          a table in the server&rsquo;s memory. The fastest request is the one that is not made. The reply itself says
          whether it may be kept, in <Code>Cache-Control</Code>.
        </p>
      </Definition>
      <Table
        label="What Cache-Control says"
        columns={["Word", "A cache then"]}
        rows={[
          [<Code key="w">max-age=600</Code>, "gives the copy out for ten minutes without asking"],
          [<Code key="w">no-cache</Code>, "may keep it, but asks each time whether it is still good"],
          [<Code key="w">no-store</Code>, "does not keep it at all"],
          [<Code key="w">private</Code>, "keeps it only in the user's own browser"],
          [<Code key="w">immutable</Code>, "never asks again while it is fresh, even when the page is reloaded"],
        ]}
      />
      <TryIt id="nf-try-etag">
        <p>
          The reply carries an <Code>ETag</Code>, the name of this version. When the copy has grown old, the client asks
          with <Code>If-None-Match</Code>, and a <Code>304</Code> says that it is still good, in a reply with no body.
          It still costs a round trip, but not the 1,051 bytes.
        </p>
      </TryIt>
      <Slot id="ca-fresh" />

      <Principle name="Everything the reply depends on is in the key">
        <p>
          A cache finds a reply by its method and address. If the reply also depends on who is asking, the language or
          the origin, the key must say so, through <Code>Vary</Code>, or the reply must be <Code>private</Code>. A
          signed-in page kept in a shared cache under its address alone is shown to the next person who asks.
        </p>
      </Principle>
      <Principle name="A copy may be out of date">
        <p>
          It is the trouble of two threads and one variable again: a reader sees an old value until something brings the
          new one. Here nothing does, until <Code>max-age</Code> is over. So a file whose address holds a hash of its
          contents, <Code>app.3f9c.js</Code>, can be kept for a year, since a new version has a new address, and the
          page that names it is kept for no time at all.
        </p>
      </Principle>
      <Gap>
        <p>
          When a popular entry runs out, every request that comes in the next moment finds it missing, and all of them
          go to the database at once. Let the first one fetch it while the others wait for the same promise, or give out
          the old copy meanwhile, which is <Code>stale-while-revalidate</Code>.
        </p>
      </Gap>
      <Slot id="ca-key" />

      <h2 className="text-h4">Saying no</h2>
      <p>
        One client with a loop in the wrong place can take a whole server. A limit for each key, user or address
        protects the rest, and a <Code>429</Code> with <Code>Retry-After: 3</Code> tells the client when to come back.
      </p>
      <Definition term="Token bucket">
        <p>
          A bucket for each client that holds up to a certain number of tokens and gains them at a steady rate. A
          request takes one, or is refused if there is none. A full bucket allows a short burst, and in the long run no
          more gets through than the rate. It takes two numbers for each client: the tokens, and when they were last
          counted.
        </p>
      </Definition>
      <Interactive name="A bucket of tokens">
        <p className="text-body text-ink-secondary">
          Let the burst through whole with the smallest bucket you can. Then find which of the two sliders helps the
          requests that come one after another.
        </p>
        <TokenBucket />
      </Interactive>
      <Gap>
        <p>
          Counting requests in each minute by the clock is simpler, and has a hole: a client may send its whole limit in
          the last second of one minute and again in the first of the next. And four servers that each count for
          themselves allow four times the limit, so the count lives in something they share.
        </p>
      </Gap>
      <Principle name="Refuse early">
        <p>
          A server with more work than it can do gets slower for everyone, until clients give up on answers it is still
          working on, and it does nothing useful at all. Refusing some requests at once, before any work is done on
          them, keeps it quick for the others.
        </p>
      </Principle>
      <Slot id="rl-bucket" />

      <h2 className="text-h4">Trying again</h2>
      <Principle name="Every call has a time limit">
        <p>
          Without one, a server that has stopped answering stops its callers too, one after another. Set it a little
          above the p99, not at the mean. And pass on how much time is left, as a gRPC deadline does, so that nobody
          further down goes on working for a caller who has gone.
        </p>
      </Principle>
      <Principle name="Longer pauses, and never in step">
        <p>
          Try again what may pass: no reply, a 429, a 5xx. Not a 400, which will be a 400 again, and not a POST without
          an idempotency key. Double the pause each time, up to a limit, and wait a random part of it. The random part
          is called <strong className="font-medium">jitter</strong>, and the visual shows what it is for.
        </p>
      </Principle>
      <Interactive name="A crowd that comes back">
        <p className="text-body text-ink-secondary">
          The server goes down with a hundred clients waiting. For each of the three ways to wait, look at the first
          second after it is back.
        </p>
        <RetryWaves />
      </Interactive>
      <Slot id="rt-pauses" />

      <TryIt id="nf-try-pauses">
        <p>
          Three clients, five tries each, in seconds. Run it twice. Then take <Code>Math.random() *</Code> out, and the
          three lines are the same.
        </p>
      </TryIt>
      <Principle name="Few tries, in one place">
        <p>
          If a page tries three times, and the server it calls tries the next three times, and that one the database
          three times, one click makes 27 queries, at the very moment the database is struggling. Retry at one layer,
          usually the one nearest the user, and stop after two or three.
        </p>
      </Principle>
      <Example name="Giving up for a while">
        <CodeBlock label="breaker.txt">{`closed      calls go through; five failures in a row open it
open        every call fails at once, for 30 seconds
half open   one call is let through: a success closes it, a failure opens it again`}</CodeBlock>
        <p>
          This is a <strong className="font-medium">circuit breaker</strong>. A client that knows the server is down
          does not ask, answers from an old copy or says so at once, and gives the server the quiet it needs.
        </p>
      </Example>
      <Check>
        <p>
          A service calls another with a timeout of 1 second and three tries. Its own callers give up after 2 seconds.
          What happens when the other service hangs?
        </p>
        <Answer>
          <p>
            The three tries take 3 seconds and more with the pauses, but the callers have gone after 2, so the last try
            is for nobody, and the callers may already be trying again themselves. The tries have to fit into the time
            the caller waits: pass that time on, and begin no try that cannot finish within it.
          </p>
        </Answer>
      </Check>
      <Slot id="rt-care" />

      <Next>
        <NextLesson id="opt-convexity">
          Maximum likelihood and least squares both choose the point that makes a function largest or smallest.
          Optimisation studies such problems in their own right, beginning with convexity, which says when a local
          minimum can be trusted to be the global one.
        </NextLesson>
        <p>
          <strong className="font-medium">Networking and web APIs, put together.</strong> The module closes with its
          mini-capstone: a small API with its limits and its keys, and a client in TypeScript that uses it well when the
          network does not.
        </p>
        <p>
          <strong className="font-medium">Databases.</strong> Almost every handler you will write asks a database for
          something. What an index does to its latency, and what two transactions may see of each other, have a module
          of their own.
        </p>
        <p>
          <strong className="font-medium">Serving a model.</strong> The time to the first token, requests handled in
          batches, a queue near its limit and a cache of what has been worked out already: this lesson&rsquo;s words are
          the ones an inference team uses every day.
        </p>
      </Next>
    </>
  );
}

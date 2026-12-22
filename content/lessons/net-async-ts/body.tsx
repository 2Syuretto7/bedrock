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
import { PromiseWaiting } from "@/components/viz/lazy";

/** Networking and web APIs, lesson 5: async TypeScript. */
export default function Body() {
  return (
    <>
      <p>
        A page has one thread for everything: drawing, clicks and your program. If it stopped for the 200 ms a server
        takes to reply, the page would freeze. So JavaScript never waits in the way that stops the thread. It is the
        event loop you met in asyncio, except that here it is always running and there is nothing to start.
      </p>

      <h2 className="text-h4">A value that is still to come</h2>
      <Definition term="Promise">
        <p>
          An object that stands for a value that will arrive. It is <strong className="font-medium">pending</strong>{" "}
          until it is either <strong className="font-medium">fulfilled</strong> with a value or{" "}
          <strong className="font-medium">rejected</strong> with an error. That happens once, and never changes
          afterwards. Its type says what will come: <Code>{"Promise<string>"}</Code>.
        </p>
      </Definition>
      <Definition term="async and await">
        <p>
          An <Code>async</Code> function always returns a promise: of the value it returns, or rejected with the error
          it throws. Inside one, <Code>await p</Code> puts the function aside until <Code>p</Code> settles, and then
          gives the value or throws the error. Everything else goes on meanwhile. A file may also use <Code>await</Code>{" "}
          at its top level.
        </p>
      </Definition>
      <TryIt id="na-try-order">
        <p>
          <Code>start tea</Code> comes first, because a call to an async function runs it straight away, as far as its
          first <Code>await</Code>. Then the caller goes on with a promise that is still pending. Take the{" "}
          <Code>await</Code> out of the last line and see what is printed in place of <Code>tea</Code>.
        </p>
      </TryIt>
      <Principle name="Who goes first">
        <p>
          The line that is running always finishes first, with every line after it up to an <Code>await</Code> or the
          end. Then come the functions whose promises have settled, in the order they settled. Only when none is left
          does the loop take a timer, a click or a reply. So <Code>setTimeout(f, 0)</Code> runs after everything that is
          ready now, not at once.
        </p>
      </Principle>
      <Slot id="pr-promises" />

      <h2 className="text-h4">When a promise fails</h2>
      <Example name="Catching what await throws">
        <CodeBlock label="menu.ts">{`async function menu(): Promise<string[]> {
  throw new Error("the kitchen is closed");
}

try {
  const dishes = await menu();
  console.log(dishes.length);
} catch (error) {
  console.log(error instanceof Error ? error.message : error);
} finally {
  console.log("asked");
}`}</CodeBlock>
        <p>
          A <Code>try</Code> catches the error of a promise only if the <Code>await</Code> is inside it. Anything at all
          can be thrown in JavaScript, so what <Code>catch</Code> gives you is <Code>unknown</Code>, and is narrowed
          before use. Older code says the same with functions: <Code>menu().then(show).catch(report)</Code>.
        </p>
      </Example>
      <Gap>
        <p>
          Without <Code>await</Code> you have the promise and not the value. TypeScript refuses <Code>price() + 2</Code>
          , but <Code>save(order);</Code> alone on a line looks fine to it, and the program goes on before the order is
          saved. If it then fails, nobody is there to catch the error: an unhandled rejection, which ends a Node.js
          program.
        </p>
      </Gap>
      <Slot id="pr-errors" />

      <h2 className="text-h4">Several at once</h2>
      <Principle name="Start them all, then wait">
        <p>
          <Code>await a(); await b();</Code> does not call <Code>b</Code> until <Code>a</Code> is done, so the times add
          up. If <Code>b</Code> does not need what <Code>a</Code> gives, make both calls first:{" "}
          <Code>await Promise.all([a(), b()])</Code> takes as long as the slower of the two.
        </p>
      </Principle>
      <TryIt id="na-try-several">
        <p>
          The same three calls take 600 ms and then 200. Add <Code>&quot;cloud&quot;</Code> to the items: the first loop
          stops there. Take the loop out, and <Code>Promise.all</Code> throws the same error, though the other prices
          had arrived.
        </p>
      </TryIt>
      <Table
        label="Waiting for several promises"
        columns={["", "Goes on when", "With"]}
        rows={[
          [
            <Code key="n">Promise.all</Code>,
            "all have worked, or one has failed",
            "every value, in order, or that error",
          ],
          [<Code key="n">Promise.allSettled</Code>, "all have settled", "how each went, in order, and never an error"],
          [<Code key="n">Promise.race</Code>, "one has settled", "its value or its error"],
          [<Code key="n">Promise.any</Code>, "one has worked", "its value, or an error if none did"],
        ]}
      />
      <p>
        The visual below makes the same three calls and waits for them in five ways. Watch the dashed line, where the
        caller goes on, and what is still running past it.
      </p>
      <Interactive name="Five ways to wait">
        <p className="text-body text-ink-secondary">
          Make <Code>prices</Code> fail and go through the five. Which of them still give you the user and the orders?
        </p>
        <PromiseWaiting />
      </Interactive>
      <Slot id="co-several" />

      <h2 className="text-h4">A long list of calls</h2>
      <Example name="map gives promises">
        <CodeBlock label="prices.ts">{`const prices = await Promise.all(items.map(async (item) => await priceOf(item)));`}</CodeBlock>
        <p>
          An <Code>async</Code> arrow function returns a promise, as any async function does, so <Code>map</Code> gives
          an array of promises and <Code>Promise.all</Code> turns it into one promise of an array. <Code>forEach</Code>{" "}
          throws the promises away: nothing waits for them, and the line after it runs first.
        </p>
      </Example>
      <Principle name="Only a few at a time">
        <p>
          A thousand calls at once will be refused by most servers and slow down the rest. Start a few workers that
          share one list, each taking the next item when it has finished its last, and wait for the workers. It is the
          job a semaphore did in Python.
        </p>
      </Principle>
      <Example name="Three workers and one list">
        <CodeBlock label="workers.ts">{`const queue = [...items];
async function worker() {
  while (queue.length > 0) {
    const item = queue.shift()!;
    await send(item);
  }
}
await Promise.all([worker(), worker(), worker()]);`}</CodeBlock>
        <p>
          No lock is needed round the queue. Between one <Code>await</Code> and the next nothing else can run, so no two
          workers can take the same item. The <Code>!</Code> tells the checker that <Code>shift</Code> will not give{" "}
          <Code>undefined</Code>, which the line above has made sure of.
        </p>
      </Example>
      <Check>
        <p>
          A page fetches a user, then that user&rsquo;s orders, and also today&rsquo;s prices, one after another, each
          in 100 ms. How fast can it be, and how is it written?
        </p>
        <Answer>
          <p>
            200 ms. The orders need the user&rsquo;s id, so those two must follow each other, but the prices need
            nothing. Start the prices first without waiting, <Code>const prices = getPrices();</Code>, then await the
            user and the orders, and then <Code>await prices</Code>. If the user may fail, put both into one{" "}
            <Code>Promise.all</Code>, so that no rejection is left alone.
          </p>
        </Answer>
      </Check>
      <Slot id="co-limits" />

      <h2 className="text-h4">Calling an API</h2>
      <Definition term="fetch">
        <p>
          The function that makes an HTTP request, in every browser and in Node.js. It returns a promise of a{" "}
          <Code>Response</Code>, which is fulfilled as soon as the status and the headers have come. The body may still
          be on its way, so reading it is a second wait: <Code>await response.json()</Code> or{" "}
          <Code>await response.text()</Code>, once.
        </p>
      </Definition>
      <Example name="Sending an order">
        <CodeBlock label="order.ts">{`const response = await fetch("https://shop.example/orders", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ item: "kite", count: 2 }),
  signal: AbortSignal.timeout(5000),
});`}</CodeBlock>
        <p>
          Without options it is a GET. The body is text, so an object has to be written as JSON, and the header says
          that it is. The signal gives up after five seconds; without one, a server that never answers keeps you waiting
          for minutes.
        </p>
      </Example>
      <Principle name="A 404 is not an error to fetch">
        <p>
          The promise is rejected only when no reply came: no such host, no connection, or a browser&rsquo;s refusal. A
          404 or a 500 is a reply, so <Code>fetch</Code> is fulfilled, and it is for you to ask <Code>response.ok</Code>
          , which is true for statuses from 200 to 299.
        </p>
      </Principle>
      <Slot id="fe-fetch" />

      <TryIt id="na-try-fetch">
        <p>
          There is no network here, so the program has a stand-in for <Code>fetch</Code>. Four addresses go four ways: a
          kite, a status, a page that is not JSON, and no reply. Take the line with <Code>response.ok</Code> out and
          look at what becomes of the 503.
        </p>
      </TryIt>
      <Table
        label="How a call fails, and what is thrown"
        columns={["What went wrong", "What you see", "Try again?"]}
        rows={[
          ["No reply: no host, no connection", <Code key="e">TypeError</Code>, "Yes, after a pause"],
          ["Too slow for the signal", <Code key="e">TimeoutError</Code>, "Yes, if doing it twice is safe"],
          ["A status from 500", "response.ok is false", "Yes, after a pause"],
          ["A status from 400 to 499", "response.ok is false", "No: the request is wrong, except for 429"],
          ["The body is not JSON", <Code key="e">SyntaxError</Code>, "No"],
          ["JSON of another shape", "nothing, until you check", "No"],
        ]}
      />
      <Gap>
        <p>
          The last row is the quiet one. <Code>response.json()</Code> has the type <Code>any</Code>, so{" "}
          <Code>{"Promise<Kite>"}</Code> on the function is a promise you make, and nobody checks it. Give the value{" "}
          <Code>unknown</Code> and check it, or have a library such as Zod do so from one description of the shape.
        </p>
      </Gap>
      <Slot id="fe-errors" />

      <Next>
        <NextLesson id="net-server">
          The other side of the call: what the addresses, methods and statuses of an API ought to mean, and a server in
          Python that checks every request.
        </NextLesson>
        <p>
          <strong className="font-medium">Trying again.</strong> Which failures to try again, how long to wait and when
          to stop is a design of its own, and the last lesson of this module builds it on what <Code>fetch</Code> tells
          you here.
        </p>
      </Next>
    </>
  );
}

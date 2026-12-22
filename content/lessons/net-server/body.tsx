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
import { SentTwice } from "@/components/viz/lazy";

/** Networking and web APIs, lesson 6: REST APIs and a server. */
export default function Body() {
  return (
    <>
      <p>
        HTTP gives you methods, addresses and statuses, and says little about how to use them. An API whose every action
        is a POST to <Code>/do</Code> would work, and nobody could use it without a manual. REST is a set of habits that
        most APIs share, so that someone who has met one can guess the next.
      </p>

      <h2 className="text-h4">Things have addresses</h2>
      <Definition term="Resource">
        <p>
          A thing the API deals in, with an address of its own. <Code>/orders</Code> is a collection and{" "}
          <Code>/orders/7</Code> one of its members; <Code>/orders/7/items</Code> is a collection that belongs to it.
          Addresses are nouns. The verb is the method.
        </p>
      </Definition>
      <Table
        label="What each method means"
        columns={["Request", "Asks for", "Usual reply"]}
        rows={[
          [<Code key="r">GET /orders?paid=no</Code>, "the orders that are not paid", "200 and a list, maybe empty"],
          [<Code key="r">POST /orders</Code>, "a new order; the server picks its address", "201 and a Location header"],
          [<Code key="r">GET /orders/7</Code>, "one order", "200, or 404"],
          [<Code key="r">PUT /orders/7</Code>, "this whole order at this address", "200, or 201 if it is new"],
          [<Code key="r">PATCH /orders/7</Code>, "some of its fields changed, the rest left", "200"],
          [<Code key="r">DELETE /orders/7</Code>, "the order gone", "204 and no body"],
        ]}
      />
      <Principle name="The query asks about a collection">
        <p>
          What is after the <Code>?</Code> chooses among the members, sorts them or asks for a page of them:{" "}
          <Code>/orders?sort=date&amp;limit=20</Code>. No collection should be sent whole once it can grow. Asking for
          an order that does not exist is a 404, but a search that finds nothing has worked, and is a 200 with an empty
          list.
        </p>
      </Principle>
      <Slot id="re-resources" />

      <h2 className="text-h4">The status says how it went</h2>
      <Table
        label="Statuses worth knowing"
        columns={["Status", "Says"]}
        rows={[
          ["400, 422", "the request makes no sense: not JSON, a field missing, a count below zero"],
          ["401", "I do not know who you are"],
          ["403", "I know who you are, and you may not"],
          ["404", "there is nothing at this address"],
          ["405", "there is, but it does not take this method"],
          ["409", "it clashes with what is there, such as a name already taken"],
          ["429", "too many requests: wait"],
          ["500, 503", "my fault: a bug, or too busy just now"],
        ]}
      />
      <Gap>
        <p>
          A 200 with <Code>{'{"error": "no such order"}'}</Code> in it misleads everything that reads statuses and not
          your body: <Code>response.ok</Code>, caches, monitors and code that tries again. Put the kind of failure in
          the status and the details in the body.
        </p>
      </Gap>
      <Slot id="re-statuses" />

      <h2 className="text-h4">Asking twice</h2>
      <p>
        A client sends an order and hears nothing for five seconds. Either the request was lost and there is no order,
        or the reply was lost and there is one. The client cannot tell. It can only ask again, so the question for the
        API is what happens then.
      </p>
      <Definition term="Safe and idempotent">
        <p>
          A request is <strong className="font-medium">safe</strong> if it changes nothing, and{" "}
          <strong className="font-medium">idempotent</strong> if making it twice leaves the server as making it once
          does. GET is both. PUT and DELETE are idempotent: the address says which thing, so the second finds the work
          done. POST is neither.
        </p>
      </Definition>
      <p>
        The visual below sends one request and loses what you choose. The client tries again after a pause, as it
        should.
      </p>
      <Interactive name="The same request, sent twice">
        <p className="text-body text-ink-secondary">
          Lose the reply to each kind of request in turn. After which of them does the shop have an order too many?
        </p>
        <SentTwice />
      </Interactive>
      <Slot id="id-twice" />

      <Principle name="A key makes a POST safe to repeat">
        <p>
          The client makes up a random text for each new order and sends it in an <Code>Idempotency-Key</Code> header,
          the same one on every try. The server saves the reply under the key, and a key it has seen gets the saved
          reply and no new order. Payment APIs insist on it.
        </p>
      </Principle>
      <Principle name="Change it only if nobody else has">
        <p>
          Two people open the same page, both edit, and the second to save wipes out the first: a lost update, the race
          you met between threads. The remedy is the same too. The server sends each version with an <Code>ETag</Code>,
          the client sends it back in <Code>If-Match</Code>, and if the page has moved on the server answers 412 and
          changes nothing. That is compare-and-swap, with a network in between.
        </p>
      </Principle>
      <TryIt id="ns-try-etag">
        <p>
          Asha and Ravi both read version 1. Asha saves, and Ravi is refused. Have Ravi read the page again just before
          saving, and it goes through.
        </p>
      </TryIt>
      <Slot id="id-keys" />

      <h2 className="text-h4">A server in Python</h2>
      <Definition term="Route and handler">
        <p>
          A web framework reads the HTTP and calls your function. A <strong className="font-medium">route</strong> joins
          a method and a path to a function, its <strong className="font-medium">handler</strong>. In FastAPI a
          decorator makes one: <Code>@app.get(&quot;/kites/{"{kite_id}"}&quot;)</Code>. A name in braces is a part of
          the path, and arrives as the argument of that name.
        </p>
      </Definition>
      <TryIt id="ns-try-server">
        <p>
          <Code>TestClient</Code> calls the server without a network, which is how its tests do it. The type hints work
          here: <Code>kite_id: int</Code> turns <Code>&quot;2&quot;</Code> into 2, and refuses <Code>two</Code> with a
          422 before the function runs. <Code>under</Code> is not in the path, so it is read from the query.
        </p>
      </TryIt>
      <Principle name="What goes in and what comes out">
        <p>
          A parameter named in the path comes from there, one whose type is a model from the body, and any other from
          the query. What the function returns is sent as JSON with status 200, or with the status the route names, as
          in <Code>@app.post(&quot;/kites&quot;, status_code=201)</Code>. For any other reply raise{" "}
          <Code>HTTPException(status_code=404, detail=...)</Code>, from however deep inside.
        </p>
      </Principle>
      <Gap>
        <p>
          Routes are tried in the order they were added, and the first that fits is taken. With{" "}
          <Code>/users/{"{user_id}"}</Code> before <Code>/users/me</Code>, a request for <Code>/users/me</Code> goes to
          the first with <Code>&quot;me&quot;</Code> for an id. Put the fixed path first.
        </p>
      </Gap>
      <Slot id="se-routes" />

      <Example name="Work that many handlers share">
        <CodeBlock label="paging.py">{`class Page:
    def __init__(self, page: int = 1, size: int = 20):
        self.start = (page - 1) * size
        self.end = self.start + size

@app.get("/orders")
def list_orders(page: Page = Depends(Page)):
    return orders[page.start : page.end]`}</CodeBlock>
        <p>
          <Code>Depends</Code> tells FastAPI to call <Code>Page</Code> first, with its own parameters taken from the
          request, and to pass on what it gives. Paging, a database connection and finding out who is asking are all
          written once like this.
        </p>
      </Example>
      <Principle name="A server keeps nothing in memory that matters">
        <p>
          A dict of orders in the process is fine for a lesson. A real server restarts at any time and runs as several
          processes, each with its own copy of that dict, so what must last goes into a database. An error that a
          handler does not catch becomes a 500, and the server carries on with the next request.
        </p>
      </Principle>
      <Slot id="se-handlers" />

      <h2 className="text-h4">Check everything at the door</h2>
      <p>
        Anyone can send your server anything, whatever your own page does. Say once what a request must look like, check
        it where it comes in, and the rest of the program can rely on it.
      </p>
      <TryIt id="ns-try-model">
        <p>
          The first leaves the count out and gets the default. In the second, <Code>&quot;3&quot;</Code> becomes 3 and
          the price nobody asked for is dropped. The third has two things wrong, and both are reported. Add{" "}
          <Code>{'model_config = {"extra": "forbid"}'}</Code> to the class and the second is refused.
        </p>
      </TryIt>
      <Definition term="Pydantic model">
        <p>
          A class whose annotations are checked when an object is made. It looks like a dataclass, but a dataclass takes
          whatever it is given. Give a handler a parameter of that type, <Code>order: NewOrder</Code>, and FastAPI reads
          the body as JSON, checks it, and answers 422 with a list of what is wrong if it does not fit.
        </p>
      </Definition>
      <Slot id="vl-models" />

      <Principle name="Leave out what is not theirs to say">
        <p>
          A price, an owner or an <Code>is_admin</Code> sent by the client is a wish. If the model has no such field, it
          cannot slip in; look the price up and take the owner from who is signed in.
        </p>
      </Principle>
      <Principle name="Check what goes out as well">
        <p>
          <Code>response_model=PublicUser</Code> on a route sends only the fields that <Code>PublicUser</Code> has. The
          row from the database may hold a password hash, and will gain more columns one day; this way none of them
          leaves by accident.
        </p>
      </Principle>
      <Check>
        <p>
          A handler takes <Code>body: dict</Code> and does{" "}
          <Code>{'order = {**body, "id": new_id, "paid": False}'}</Code>. What can a client do, and what would you
          change?
        </p>
        <Answer>
          <p>
            It cannot set <Code>id</Code> or <Code>paid</Code>, since those come later and win, but anything else goes
            straight in: <Code>{'{"price": 0}'}</Code>, a count of -5, a megabyte of text. Use a model that lists the
            item and the count with their limits, and look the price up on the server.
          </p>
        </Answer>
      </Check>
      <Slot id="vl-boundary" />

      <Next>
        <NextLesson id="net-streaming">
          Replies that arrive in pieces, as a language model&rsquo;s do, and connections on which the server may speak
          first.
        </NextLesson>
        <p>
          <strong className="font-medium">Who is asking.</strong> This server answers anyone. The lesson on
          authentication gives it a <Code>Depends</Code> that finds out who sent a request, and the statuses 401 and 403
          their work.
        </p>
      </Next>
    </>
  );
}

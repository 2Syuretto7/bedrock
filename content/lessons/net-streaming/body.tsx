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
import { EventStream } from "@/components/viz/lazy";

/** Networking and web APIs, lesson 7: streaming. */
export default function Body() {
  return (
    <>
      <p>
        So far a reply came whole. But a model that writes 500 words at 50 a second has the first of them ready after a
        fiftieth of a second, and a price that changes, or a friend who is typing, has no last word at all. There are
        three ways to keep talking, and the simplest is still plain HTTP.
      </p>

      <h2 className="text-h4">A response that stays open</h2>
      <Definition term="Server-sent events">
        <p>
          A response of the type <Code>text/event-stream</Code> to which the server goes on writing. Each event is a few
          lines, <Code>data: hello</Code> and perhaps <Code>event: word</Code> or <Code>id: 7</Code>, and a{" "}
          <strong className="font-medium">blank line ends it</strong>. Several <Code>data:</Code> lines are one text of
          several lines.
        </p>
      </Definition>
      <TryIt id="nr-try-server">
        <p>
          The handler gives <Code>StreamingResponse</Code> a generator, and each <Code>yield</Code> is sent as it is
          made. Every event is followed by an empty line. Take one <Code>\n</Code> out of the first <Code>yield</Code>,
          and the blank lines are gone: a client would see one event with everything in it.
        </p>
      </TryIt>
      <Principle name="The first word sooner, the last no sooner">
        <p>
          Streaming does not make anything faster. It changes how long a reader waits for something to read, from the
          whole time to the time of the first piece. For a model&rsquo;s reply that is the difference between ten
          seconds and half of one, and is measured on its own, as the time to first token.
        </p>
      </Principle>
      <Slot id="ss-events" />

      <h2 className="text-h4">Reading it in pieces</h2>
      <Example name="A client in TypeScript">
        <CodeBlock label="read.ts">{`const response = await fetch("/say", { method: "POST", body });
const decoder = new TextDecoder();
let held = "";
for await (const chunk of response.body!) {
  held += decoder.decode(chunk, { stream: true });
  const blocks = held.split("\\n\\n");
  held = blocks.pop()!;
  for (const block of blocks) show(block);
}`}</CodeBlock>
        <p>
          A chunk is whatever the network had ready. It may hold half an event, or three and a bit. So what has come is
          kept until a blank line ends it, and whatever is left after the last one waits for more. The decoder does the
          same for a character of several bytes that is cut in two.
        </p>
      </Example>
      <p>The visual below cuts one stream into chunks of any size and shows two clients reading it.</p>
      <Interactive name="Events, whatever the chunks">
        <p className="text-body text-ink-secondary">
          Step through the stream, then change the size of a chunk. Then let the client take each chunk as it is, and
          find what goes wrong first.
        </p>
        <EventStream />
      </Interactive>
      <Principle name="EventSource, when a GET will do">
        <p>
          In a browser, <Code>new EventSource(url)</Code> does all this and calls a function for each event. If the
          connection drops it connects again by itself, and sends the last <Code>id</Code> it saw in a{" "}
          <Code>Last-Event-ID</Code> header, so the server can go on from there. It cannot send a POST or a header of
          yours, which is why the APIs of language models are read with <Code>fetch</Code>.
        </p>
      </Principle>
      <Gap>
        <p>
          A proxy that collects a response before it passes it on turns a stream back into one long wait, and one with a
          time limit cuts it off. Test through the real path. Servers send a comment now and then, a line that begins
          with a colon, only to show that they are still there.
        </p>
      </Gap>
      <Slot id="ss-reading" />

      <h2 className="text-h4">Both sides may speak</h2>
      <Definition term="WebSocket">
        <p>
          A connection that begins as an HTTP request with <Code>Upgrade: websocket</Code>. The server answers{" "}
          <Code>101 Switching Protocols</Code>, and from then on it carries messages both ways, at any time, each
          delivered whole. Its addresses begin with <Code>wss://</Code>, and a message costs a few bytes on top of its
          text, where a request costs hundreds.
        </p>
      </Definition>
      <TryIt id="nr-try-chat">
        <p>
          The handler is a loop that lasts as long as the connection, and <Code>total</Code> is remembered between
          messages with no cookie or id. When the client leaves, the next <Code>receive</Code> raises an error, which is
          how the server finds out. <Code>async for text in socket.iter_text():</Code> is the same loop, and ends by
          itself.
        </p>
      </TryIt>
      <Table
        label="Which one to use"
        columns={["You need", "Use"]}
        rows={[
          ["An answer to a question", "a plain request"],
          ["News now and then, and a minute late is fine", "a plain request every minute"],
          ["A reply that is made piece by piece, or news as it happens", "server-sent events"],
          ["Both sides speaking often: a game, a shared document, a voice call", "a WebSocket"],
        ]}
      />
      <Slot id="ws-both" />

      <Principle name="What HTTP did for you">
        <p>
          A connection can die without a word: a phone goes into a tunnel, and neither side is told. So each side sends
          a <strong className="font-medium">ping</strong> every half minute or so and gives up when no answer comes. The
          client connects again after a pause, and says what it saw last, because messages sent meanwhile are lost. None
          of this comes with the protocol.
        </p>
      </Principle>
      <Principle name="Each connection lives in one process">
        <p>
          Any server can answer any request, but a WebSocket is held by the process that accepted it. In a chat room
          spread over four processes, each knows a quarter of the people, so a message for all of them goes through
          something the four share, such as Redis, and each passes it on to its own.
        </p>
      </Principle>
      <Slot id="ws-care" />

      <h2 className="text-h4">Between your own machines</h2>
      <Definition term="gRPC">
        <p>
          A way to call a function on another machine. A <Code>.proto</Code> file describes the messages and the calls,
          and a tool writes the client and the server&rsquo;s skeleton from it, in Python, Go, C++ and more. Both sides
          are then checked against the same description before they run.
        </p>
      </Definition>
      <Example name="A service that writes text">
        <CodeBlock label="model.proto">{`message Prompt {
  string text = 1;
  int32 max_tokens = 2;
}

message Token {
  string text = 1;
}

service Model {
  rpc Generate(Prompt) returns (stream Token);
}`}</CodeBlock>
        <p>
          The word <Code>stream</Code> makes the reply many messages in place of one. It may stand before the request
          too, or both. All of it runs over HTTP/2, one stream for each call, so many calls share a connection.
        </p>
      </Example>
      <Definition term="Protocol Buffers">
        <p>
          How the messages are written: in binary, each field as its number, its wire type and its value. The names stay
          in the file. A whole number takes seven bits to a byte, smallest first, and the top bit of each byte says
          whether another follows, so 1 takes one byte and 300 takes two.
        </p>
      </Definition>
      <TryIt id="nr-try-varint">
        <p>
          Nine bytes against 30 of JSON. The first, <Code>0a</Code>, is field 1 with wire type 2, which means that a
          length follows. Then come 4 and the four letters, <Code>10</Code> for field 2 as a number, and{" "}
          <Code>ac 02</Code> for 300.
        </p>
      </TryIt>
      <Principle name="A field's number is for ever">
        <p>
          An old client that meets a number it does not know skips it, and a field that is missing reads as zero or
          empty, so new fields may be added at any time. But a number must never change its meaning or be used again:
          old programs would read the new field as the old one, and nothing would say so.
        </p>
      </Principle>
      <Gap>
        <p>
          A browser cannot make a gRPC call: its <Code>fetch</Code> gives a page too little say over HTTP/2. And a
          binary message cannot be read in a terminal. So the usual shape is JSON over HTTP for the public, and gRPC
          behind it, where both ends are yours and there are millions of calls.
        </p>
      </Gap>
      <Check>
        <p>
          A page shows the progress of a training run: a number every few seconds, and a button that stops the run. A
          colleague proposes a WebSocket, since the page must both listen and speak. What would you say?
        </p>
        <Answer>
          <p>
            The page speaks once, if at all, and that is an ordinary <Code>POST /runs/7/stop</Code>, which has a status
            to say whether it worked. The numbers go one way, so an event stream carries them, and it reconnects by
            itself. A WebSocket would work, but you would write the reconnecting, the pings and the replies yourself.
          </p>
        </Answer>
      </Check>
      <Slot id="gr-calls" />

      <Next>
        <NextLesson id="net-auth">
          Who is asking: passwords, cookies, tokens and signing in with another service, and why one site may not read
          another&rsquo;s replies.
        </NextLesson>
        <p>
          <strong className="font-medium">Serving a model.</strong> Token streams, long connections and calls between
          machines are what an inference server is made of. You will meet them again there, with a GPU at the far end.
        </p>
      </Next>
    </>
  );
}

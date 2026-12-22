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
import { FirstRequest, VersionWaterfall } from "@/components/viz/lazy";

/** Networking and web APIs, lesson 2: names, requests and responses, TLS, and the versions of HTTP. */
export default function Body() {
  return (
    <>
      <p>
        A connection carries bytes to an address. The web needs three things more: names instead of numbers, a language
        for asking and answering, and a way to know that the machine at the other end is who it says it is. Each was
        added as a layer of its own, and each costs time before the first byte of a page arrives.
      </p>

      <h2 className="text-h4">DNS</h2>
      <Definition term="DNS">
        <p>
          The domain name system: a database spread over the world that turns a name into records about it. A name is
          read from its right. The root servers know who runs <Code>com</Code>, the servers for <Code>com</Code> know
          who runs <Code>example.com</Code>, and the servers for <Code>example.com</Code> give the answer for{" "}
          <Code>api.example.com</Code>.
        </p>
      </Definition>
      <Table
        label="The records you will meet"
        columns={["Record", "Holds"]}
        rows={[
          [<Code key="a">A</Code>, "an IPv4 address"],
          [<Code key="aaaa">AAAA</Code>, "an IPv6 address"],
          [<Code key="c">CNAME</Code>, "another name, to look up instead"],
          [<Code key="mx">MX</Code>, "the servers that take the domain's mail"],
          [<Code key="txt">TXT</Code>, "text, often to prove that you own the domain"],
        ]}
      />
      <Principle name="Most answers come from a cache">
        <p>
          Your machine does not walk that path itself. It asks a <strong className="font-medium">resolver</strong>, run
          by your network or by a public service, which walks it once and keeps every answer. Each record says for how
          many seconds it may be kept, its <strong className="font-medium">time to live</strong>. A long one makes
          lookups cheap. A short one lets a change take effect soon, since a resolver goes on giving the old answer
          until it expires.
        </p>
      </Principle>
      <Gap>
        <p>
          Moving a site to a new address takes as long as the old record&rsquo;s time to live, not the new one&rsquo;s.
          Lower it a day before the move, and keep the old server running until the last cached answer has gone.
        </p>
      </Gap>
      <Slot id="dn-lookup" />

      <h2 className="text-h4">HTTP</h2>
      <Example name="A request and its response">
        <CodeBlock label="Request">{`GET /search?q=kite HTTP/1.1
Host: api.example.com
Accept: application/json
`}</CodeBlock>
        <CodeBlock label="Response">{`HTTP/1.1 200 OK
Content-Type: application/json
Content-Length: 18

{"found": ["red"]}`}</CodeBlock>
        <p>
          The request&rsquo;s first line has a method, a path and a version; the response&rsquo;s has a status code.
          Then come headers, one to a line, an empty line, and the body, if there is one. Every line ends with a
          carriage return and a newline, <Code>\r\n</Code>.
        </p>
      </Example>
      <Principle name="A header says where the body ends">
        <p>
          The connection stays open for the next request, so the client must know when this body is over.{" "}
          <Code>Content-Length</Code> gives its size in bytes. When the server does not know the size yet, it sends the
          body in chunks, each with its own length before it, and a chunk of length 0 to finish.
        </p>
      </Principle>
      <Table
        label="Status codes, by their first digit"
        columns={["Code", "Means", "Often met"]}
        rows={[
          ["2xx", "It worked", "200 OK, 201 Created, 204 No Content"],
          ["3xx", "Look elsewhere", "301 Moved Permanently, 304 Not Modified"],
          ["4xx", "The request is wrong", "400 Bad Request, 401, 403, 404 Not Found, 429 Too Many Requests"],
          ["5xx", "The server failed", "500 Internal Server Error, 502, 503 Service Unavailable"],
        ]}
      />
      <Principle name="Every request stands alone">
        <p>
          HTTP keeps no memory between requests. Whatever the server must know, such as who is asking, goes in every one
          of them, usually in a header. So any of a hundred servers can answer the next request, and one that restarts
          loses nothing the client relied on.
        </p>
      </Principle>
      <Slot id="ht-messages" />

      <Definition term="URL">
        <p>
          In <Code>https://api.example.com:8443/search?q=kite#top</Code>, the scheme is <Code>https</Code>, the host{" "}
          <Code>api.example.com</Code>, the port <Code>8443</Code> (443 when left out, or 80 for <Code>http</Code>), the
          path <Code>/search</Code> and the query <Code>q=kite</Code>. The part after <Code>#</Code> stays in the
          browser and is never sent.
        </p>
      </Definition>
      <Principle name="Percent-encoding">
        <p>
          A character that would be read as part of the URL&rsquo;s own punctuation, or that is not plain ASCII, is
          written as <Code>%</Code> and two hexadecimal digits for each of its UTF-8 bytes: a space is <Code>%20</Code>,{" "}
          <Code>&amp;</Code> is <Code>%26</Code> and <Code>é</Code> is <Code>%C3%A9</Code>. Let a library build URLs, or
          a search for <Code>cats &amp; dogs</Code> becomes two parameters.
        </p>
      </Principle>
      <TryIt id="nh-try-url">
        <p>
          Run it, then put <Code>&amp;admin=1</Code> into the text given to <Code>quote</Code> and see that it can no
          longer pass for a second parameter.
        </p>
      </TryIt>
      <Slot id="ht-urls" />

      <h2 className="text-h4">TLS</h2>
      <p>
        Every router on the way can read a plain HTTP request and change its reply. HTTPS is the same HTTP inside TLS,
        which answers two questions: who is at the other end, and how can we talk so that nobody else follows?
      </p>
      <Definition term="Certificate">
        <p>
          A server&rsquo;s name and its public key, signed by a certificate authority. Your system comes with a list of
          authorities it trusts. The client checks the signature, the dates, and that the name is the one it asked for,
          and the server proves that it holds the matching private key by signing something fresh with it.
        </p>
      </Definition>
      <Principle name="Agreeing a secret in public">
        <p>
          Both sides know a prime <Code>p</Code> and a number <Code>g</Code>. The client picks a secret <Code>a</Code>{" "}
          and sends <Code>g</Code> to the power <Code>a</Code>, modulo <Code>p</Code>; the server does the same with its
          own secret <Code>b</Code>. Each raises what it was sent to its own secret, and both arrive at <Code>g</Code>{" "}
          to the power <Code>ab</Code>. A listener has seen both powers, and with a large prime has no practical way
          back to either secret. TLS uses a faster cousin of this on elliptic curves, with fresh secrets for every
          connection, and encrypts everything after with the key it gives.
        </p>
      </Principle>
      <TryIt id="nh-try-key">
        <p>
          The last two lines agree, though neither secret was ever sent. Run it again: the numbers in public change, and
          the two sides still agree.
        </p>
      </TryIt>
      <Slot id="tl-key" />

      <p>
        The visual below follows one page from pressing Enter to its first byte. Step through the messages with a server
        across the world, 200 ms away and back, and see how much of the wait is spent before anything is asked.
      </p>
      <Interactive name="Before the first byte">
        <p className="text-body text-ink-secondary">
          Compare TLS 1.2, TLS 1.3 and QUIC. Then put the name in the cache: which saves more?
        </p>
        <FirstRequest />
      </Interactive>
      <Gap>
        <p>
          <Code>verify=False</Code>, or its like in another library, makes a certificate error go away by not checking
          the certificate. The connection is still encrypted, but to whoever answered, which may be the very machine in
          the middle you meant to keep out. Fix the certificate instead.
        </p>
      </Gap>
      <Principle name="What TLS leaves in view">
        <p>
          A listener cannot read the path, the headers or the body. It can still see the addresses at both ends, the
          server&rsquo;s name, which usually goes unencrypted in the first message, and how much is sent and when.
        </p>
      </Principle>
      <Slot id="tl-trust" />

      <h2 className="text-h4">HTTP/2 and HTTP/3</h2>
      <Principle name="One at a time, in HTTP/1.1">
        <p>
          A connection is kept open for the next request, but the replies come one after another, so a slow one holds up
          the rest. Browsers open up to six connections to a server to get round it, each with its own handshake.
        </p>
      </Principle>
      <Definition term="Stream">
        <p>
          In HTTP/2, one request and its response. Everything is cut into frames, each marked with its stream&rsquo;s
          number, so frames of many streams mix on one connection and each side sorts them out. Headers, which repeat
          from request to request, are compressed.
        </p>
      </Definition>
      <Principle name="One loss, and who waits">
        <p>
          HTTP/2 runs on one TCP connection, and TCP hands over nothing that comes after a gap. A single lost packet
          stalls every stream until it is sent again. HTTP/3 replaces TCP with{" "}
          <strong className="font-medium">QUIC</strong>, which runs over UDP and keeps an order for each stream of its
          own, so a loss delays only the stream it belongs to. QUIC also opens the connection and agrees the key in the
          same round trip.
        </p>
      </Principle>
      <Interactive name="Many files, three versions">
        <p className="text-body text-ink-secondary">
          Fetch the same small files by each version, then lose one packet of the first file and see which files wait
          for it.
        </p>
        <VersionWaterfall />
      </Interactive>
      <Check>
        <p>
          A page loads 40 small images over HTTP/1.1, and someone once joined them into one large image to make it
          faster. The server now speaks HTTP/2. Why did joining them help, and does it still?
        </p>
        <Answer>
          <p>
            Over HTTP/1.1 each connection gave one image per round trip, so 40 images on six connections took seven
            rounds of waiting, and one image took one. HTTP/2 asks for all 40 at once on one connection, so the joining
            saves almost nothing, and it costs something: change one image and every visitor fetches all of them again.
          </p>
        </Answer>
      </Check>
      <Slot id="hv-versions" />

      <Next>
        <NextLesson id="net-javascript">
          JavaScript, from Python: the language every browser speaks, met through what it shares with Python and the few
          places where the same-looking line does something else.
        </NextLesson>
        <p>
          <strong className="font-medium">One connection, kept.</strong> A client that makes a thousand calls to a model
          opens its connection once and keeps it. Making a new one for every call spends two or three round trips each
          time on handshakes alone.
        </p>
      </Next>
    </>
  );
}

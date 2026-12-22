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
import { TransportExchange } from "@/components/viz/lazy";

/** Networking and web APIs, lesson 1: packets and layers, TCP and UDP, and sockets. */
export default function Body() {
  return (
    <>
      <p>
        When a program asks a server for a page, the request leaves as electrical pulses or radio, crosses a dozen
        machines owned by strangers, and comes out as the same bytes on the other side. No one machine arranges this.
        Each layer of software does one job and trusts the layer below to do its own, and knowing which layer promises
        what tells you why a request is slow, why it failed, and what your code must handle itself.
      </p>

      <h2 className="text-h4">Packets and layers</h2>
      <Definition term="Packet">
        <p>
          A small block of bytes, usually at most 1500, that crosses the network on its own, with a header that says
          where it is going. A long message is cut into many packets, which may take different routes.
        </p>
      </Definition>
      <Table
        label="The four layers of the internet"
        columns={["Layer", "Its job", "Its address", "Examples"]}
        rows={[
          ["Application", "Say what the bytes mean", "A name or a URL", "HTTP, DNS"],
          ["Transport", "Give the bytes to the right program", "A port", "TCP, UDP"],
          ["Internet", "Carry a packet across many networks", "An IP address", "IP"],
          ["Link", "Carry a frame to the next machine", "A hardware address", "Ethernet, Wi-Fi"],
        ]}
      />
      <Principle name="Each layer wraps the one above">
        <p>
          A layer puts its own header in front of what the layer above hands it, and never looks inside. An HTTP request
          goes into a TCP segment, the segment into an IP packet, the packet into an Ethernet frame. At the other end
          each layer takes off its own header and passes the rest up. So HTTP works the same over Wi-Fi and over fibre,
          and TCP carries a web page and a database query alike.
        </p>
      </Principle>
      <Slot id="ly-layers" />

      <Definition term="IP address">
        <p>
          The number of a machine&rsquo;s place on the network. An IPv4 address is 32 bits, written as four bytes from 0
          to 255, such as <Code>93.184.216.34</Code>; an IPv6 address is 128 bits. <Code>127.0.0.1</Code>, also called{" "}
          <Code>localhost</Code>, is always the machine itself.
        </p>
      </Definition>
      <Definition term="Prefix">
        <p>
          A block of addresses that share their first bits. <Code>10.4.0.0/16</Code> is every address whose first 16
          bits are those of <Code>10.4</Code>: the last 16 are free, so it holds 2 to the 16, or 65,536, addresses.
        </p>
      </Definition>
      <TryIt id="nl-try-prefix">
        <p>
          Run it, and compare the bits of the two addresses with those of the network. Then change the prefix to{" "}
          <Code>/15</Code> and see why the second address is now inside.
        </p>
      </TryIt>
      <Principle name="Longest prefix wins">
        <p>
          A router keeps a table of prefixes, each with the neighbour to send its packets to. For each packet it takes
          the entry with the longest prefix that matches the destination, since that one says the most about where it
          lives. <Code>0.0.0.0/0</Code> matches every address with no bits at all, so it is the default route, used only
          when nothing better matches.
        </p>
      </Principle>
      <Principle name="Best effort, and nothing more">
        <p>
          IP forwards each packet and forgets it. A router whose queue is full drops the packet and tells nobody.
          Packets can be lost, arrive twice, or overtake one another. Each carries a count, its time to live, that every
          router lowers by one, and the router that brings it to 0 drops the packet, so none circles for ever.
        </p>
      </Principle>
      <Slot id="ly-packets" />

      <h2 className="text-h4">TCP and UDP</h2>
      <Definition term="Port">
        <p>
          A number from 0 to 65535 that picks a program on a machine. Servers wait on ports everyone knows: 80 for HTTP,
          443 for HTTPS, 22 for SSH, 53 for DNS. A client is given a free one by its operating system. One connection is
          known by four things together: both addresses and both ports.
        </p>
      </Definition>
      <Definition term="UDP">
        <p>
          The thinnest layer over IP: ports, a length and a checksum, in 8 bytes. Each message is one datagram, which
          arrives whole or not at all, perhaps out of order, with no connection to open first. It suits a question that
          fits in one packet, such as a DNS lookup, and speech or video, where a late packet is worth no more than a
          lost one.
        </p>
      </Definition>
      <Definition term="TCP">
        <p>
          A connection that carries a stream of bytes, each exactly once and in order. It opens with a{" "}
          <strong className="font-medium">three-way handshake</strong>: SYN from the client, SYN and ACK back, then ACK,
          with data right behind it. Every byte has a sequence number. The receiver acknowledges the next byte it needs,
          and the sender sends again whatever is not acknowledged in time.
        </p>
      </Definition>
      <p>
        The visual below sends a greeting in three pieces. Step through what crosses the network and what the program at
        the other end has read, with a piece lost and without, by each protocol.
      </p>
      <Interactive name="Three pieces, one of them lost">
        <p className="text-body text-ink-secondary">
          Lose the second piece over TCP: when does the program get to read the third, which arrived safely long before?
        </p>
        <TransportExchange />
      </Interactive>
      <Slot id="tr-tcp" />

      <Principle name="A window per round trip">
        <p>
          The receiver says how many more bytes it has room for, its{" "}
          <strong className="font-medium">receive window</strong>, and the sender never has more than that on its way.
          It also keeps a congestion window, which grows while acknowledgements come back and shrinks when a packet is
          lost, so that TCP does not flood the routers between. A sender with a full window waits a round trip for room,
          so a connection carries at most one window per round trip, however fast the link: 64 KB in 100 ms is 640 KB a
          second.
        </p>
      </Principle>
      <Gap>
        <p>
          TCP carries bytes, not messages. Two calls that send 100 bytes each may arrive as one block of 200, or as 130
          and 70. Nothing in the stream shows where a send ended. UDP keeps each message apart; over TCP, the program
          must.
        </p>
      </Gap>
      <Slot id="tr-stream" />

      <h2 className="text-h4">Sockets</h2>
      <Definition term="Socket">
        <p>
          A program&rsquo;s end of a connection. The operating system keeps the connection and gives the program a file
          descriptor, so sending and receiving are system calls much like writing and reading a file.
        </p>
      </Definition>
      <Example name="A server that shouts back">
        <CodeBlock label="server.py">{`import socket

with socket.create_server(("127.0.0.1", 8000)) as server:
    while True:
        client, address = server.accept()
        with client:
            client.settimeout(5)
            data = client.recv(1024)
            client.sendall(data.upper())`}</CodeBlock>
        <p>
          <Code>create_server</Code> makes a socket, binds it to the port and starts listening. <Code>accept</Code>{" "}
          waits for a client and gives a new socket for that one connection, while <Code>server</Code> stays to accept
          the next. A client does the other half:{" "}
          <Code>socket.create_connection((&quot;127.0.0.1&quot;, 8000), timeout=5)</Code>, then <Code>sendall</Code> and{" "}
          <Code>recv</Code>. The browser gives Python no sockets, so run this pair on your own machine, in two
          terminals.
        </p>
      </Example>
      <Principle name="What the calls promise">
        <p>
          <Code>sendall(data)</Code> returns once the operating system has every byte, not once the other side has read
          them. <Code>recv(n)</Code> waits until something has arrived, then gives what there is, at most <Code>n</Code>{" "}
          bytes and often fewer. An empty result means one thing: the other end has closed, and no more will come.
        </p>
      </Principle>
      <Slot id="so-calls" />

      <Principle name="Mark the messages yourself">
        <p>
          To send messages over a stream, say where each one ends. Put its length in front, as a fixed number of bytes,
          or a separator after it that never appears inside, such as a newline. Then read until a whole message is
          there, whatever sizes the pieces come in. A length is sent most significant byte first, the order called{" "}
          <strong className="font-medium">network byte order</strong>, so that both machines read the same number.
        </p>
      </Principle>
      <TryIt id="nl-try-frames">
        <p>
          Each message goes with its length in four bytes. Run it, then make the reader ask for{" "}
          <Code>stream.read(3)</Code> as the header and see how one wrong count spoils everything after it.
        </p>
      </TryIt>
      <Check>
        <p>
          A chat client calls <Code>sock.recv(4096)</Code> and treats what comes back as one message. It works in every
          test on one machine, and in use it now and then shows two messages run together, or half of one. Why, and what
          would you change?
        </p>
        <Answer>
          <p>
            On one machine each short send tends to arrive alone, so the slip stays hidden. Across a real network TCP
            joins and splits sends as it likes. Give each message a length or a separator, keep what has arrived in a
            buffer, and take a message out of it only once all of it is there.
          </p>
        </Answer>
      </Check>
      <Gap>
        <p>
          A server that vanishes, with its cable pulled, sends nothing to say so, and a <Code>recv</Code> with no
          timeout waits for it for ever. A server that is up with nothing on the port answers at once, and Python raises{" "}
          <Code>ConnectionRefusedError</Code>. Set a timeout on every socket, and expect both.
        </p>
      </Gap>
      <Slot id="so-framing" />

      <Next>
        <NextLesson id="net-http">
          DNS, HTTP and TLS: how a name becomes an address, what a browser and a server say to each other over the
          connection, and how they keep it private from every machine in between.
        </NextLesson>
        <p>
          <strong className="font-medium">Talking to models.</strong> Each token a hosted model streams back crosses
          these layers. When replies stall, the questions are the ones above: is the connection open, is a window full,
          was a packet lost, or is the program holding half a message?
        </p>
      </Next>
    </>
  );
}

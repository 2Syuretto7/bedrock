import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "net-layers",
  title: "The network stack",
  dek: "Every request a program makes, to a website or to a model, crosses a network that may lose, repeat or reorder any packet. Learn how layers divide the work: IP carries each packet as best it can, TCP makes a reliable stream of bytes out of packets, UDP leaves them bare, and a socket is how a program holds its end.",
  minutes: 50,
  teaches: [
    {
      id: "net.layers",
      title:
        "Layers and packets: data crosses a network in packets, each carrying a header for every layer: the link layer moves a frame to the next machine, IP moves a packet from one address to another across many networks, the transport layer gives its bytes to the right program, and the application layer says what they mean; each layer wraps the one above in its own header and never looks inside it; an IPv4 address is 32 bits, written as four bytes, and a prefix such as 10.4.0.0/16 names every address that shares its first 16 bits; a router sends each packet on by the longest prefix in its table that matches; and IP promises only its best effort, so a packet may be lost, repeated or overtaken, and nobody says so",
    },
    {
      id: "net.transport",
      title:
        "TCP and UDP: a 16-bit port number picks the program on a machine, and a connection is known by both addresses and both ports; UDP sends each message as one datagram, whole or not at all, in any order, with no connection and no wait; TCP opens a connection with a three-way handshake, one round trip, then numbers every byte, acknowledges what arrives, sends again what does not, and gives the program every byte once and in order, holding back what comes after a gap; its receive window and congestion control limit how much may be on its way, so one connection carries at most a window per round trip; and what it carries is a stream of bytes with no trace of where one send ended and the next began",
    },
    {
      id: "net.sockets",
      title:
        "Sockets: a socket is a program's end of a connection, a file descriptor to send bytes to and receive them from; a server binds a port, listens, and accepts, which gives a new socket for each client, while a client connects; sendall sends every byte, and recv(n) waits for data and gives up to n bytes, often fewer, or an empty bytes object once the other end has closed; since the stream has no boundaries, a program marks its messages itself, with a length before each or a separator after it, and reads until it has a whole one; and a refused connection, a reset and a silence that never ends are ordinary, so every socket has a timeout",
    },
  ],
  requires: ["sys.files", "sys.byte-order", "py.else-finally"],
  revisits: ["sys.syscalls", "sys.masks", "conc.event-loop", "conc.threads", "sys.bytes"],
  links: [
    {
      type: "applies",
      from: "sys.files",
      to: "net.sockets",
      note: "A socket is a file descriptor, so a process reads and writes a connection with the calls it uses for a file or a pipe.",
    },
    {
      type: "applies",
      from: "sys.masks",
      to: "net.layers",
      note: "A prefix such as /16 is a mask of 16 ones: an address belongs to it when the address and the mask, taken bit by bit, give the network's own address.",
    },
    {
      type: "applies",
      from: "sys.byte-order",
      to: "net.sockets",
      note: "Two machines that store integers in different orders must agree on one for a message's length, and network protocols send the most significant byte first.",
    },
    {
      type: "applies",
      from: "conc.event-loop",
      to: "net.sockets",
      note: "Receiving from a socket is what most coroutines await: the operating system tells the event loop which of its thousands of sockets has data.",
    },
  ],
  tries: [
    {
      id: "nl-try-prefix",
      fileName: "prefixes.py",
      code: 'import ipaddress\n\nnetwork = ipaddress.ip_network("10.4.0.0/16")\nprint(network.num_addresses, "addresses, from", network[0], "to", network[-1])\n\nfor text in ["10.4.200.9", "10.5.0.1"]:\n    address = ipaddress.ip_address(text)\n    print(text, address in network, f"{int(address):032b}")\n',
    },
    {
      id: "nl-try-frames",
      fileName: "frames.py",
      code: 'import io\nimport struct\n\n\ndef frame(text):\n    data = text.encode()\n    return struct.pack(">I", len(data)) + data\n\n\n# What two sends leave in the stream: bytes, and no sign of where one ends.\nwire = frame("hello") + frame("how are you?")\nprint(wire)\n\nstream = io.BytesIO(wire)\nwhile header := stream.read(4):\n    (length,) = struct.unpack(">I", header)\n    print(length, stream.read(length).decode())\n',
    },
  ],
});
